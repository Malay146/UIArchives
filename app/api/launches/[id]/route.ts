import { markFound } from "@/lib/server/verified";
import { env } from "@/lib/server/env";
import { findBadge, getOwnLaunch, hasSeat, updateLaunch } from "@/lib/server/launches";
import { createCheckout, paymentsEnabled } from "@/lib/server/dodo";
import { captureServer } from "@/lib/server/analytics";
import { BOOK_AHEAD_DAYS, addDays, isDay, today, type LaunchPlan } from "@/lib/launch-rules";
import { sameOrigin } from "@/lib/server/auth";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

type Body = { token?: string; action?: "plan" | "badge" | "checkout"; plan?: LaunchPlan; day?: string };

/**
 * The maker's side of a launch, authorised by the private token they got on
 * submitting: check their badge, pick a plan and day, or pay for Featured.
 */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return fail("Bad origin.", 403);
  const { id } = await params;
  const body = (await req.json().catch(() => ({}))) as Body;
  const launch = await getOwnLaunch(id, body.token);
  if (!launch) return fail("This launch link isn't valid.", 404);
  if (launch.item.status === "rejected") return fail("This launch wasn't approved, so it can't be scheduled.");
  const url = String(launch.item.data.url ?? "");

  if (body.action === "badge") {
    const found = await findBadge(url, `/launches/${launch.slug}`);
    await updateLaunch(id, found ? { badge_found_at: Date.now(), badge_checked_at: Date.now(), badge_misses: 0 } : { badge_checked_at: Date.now() });
    // Shown as Verified once the launch is public.
    if (found && launch.item.status === "approved") await markFound(`/launches/${launch.slug}`, url, id);
    await captureServer("launch_badge_checked", { found, launch: launch.slug });
    return Response.json({ found });
  }

  const day = body.day;
  const plan = body.plan;
  if (plan !== "list" && plan !== "free" && plan !== "featured") return fail("Choose a plan.");
  if (launch.payment_status === "paid" && plan !== "featured") return fail("This launch is already paid for. Write to us if you want a refund instead.");

  // Every plan picks a day: the link to their site is followed from that day on.
  if (!isDay(day) || day <= today() || day > addDays(today(), BOOK_AHEAD_DAYS)) return fail("Pick a day from tomorrow on.");
  if (plan !== "free" && !(await hasSeat(day, plan, id))) return fail("That day just filled up. Pick another one.", 409);

  if (body.action === "plan") {
    if (plan === "featured" && launch.payment_status !== "paid") return fail("Featured launches are paid at checkout.");
    if (plan === "free") {
      // The badge must be on their site now; the daily check keeps it honest.
      const found = launch.badge_found_at || (await findBadge(url, `/launches/${launch.slug}`));
      if (!found) return fail("We couldn't find the badge on your site yet. Add it, then press Check.");
      if (!launch.badge_found_at) await updateLaunch(id, { badge_found_at: Date.now(), badge_checked_at: Date.now(), badge_misses: 0 });
    }
    await updateLaunch(id, { plan, launch_date: day! });
    await captureServer("launch_plan_chosen", { plan, launch: launch.slug });
    return Response.json({ ok: true });
  }

  if (body.action === "checkout") {
    if (plan !== "featured") return fail("Only Featured launches are paid.");
    if (!paymentsEnabled() || !env.DODO_PRODUCT_FEATURED) return fail("Payments are being set up. Please try again soon.", 503);
    if (launch.payment_status === "paid") {
      await updateLaunch(id, { plan: "featured", launch_date: day! });
      return Response.json({ ok: true, paid: true });
    }
    const origin = new URL(req.url).origin;
    const checkout = await createCheckout({
      productId: env.DODO_PRODUCT_FEATURED,
      email: launch.item.submitter_email ?? "",
      name: launch.item.submitter_name ?? "",
      returnUrl: `${origin}/launches/plan/${id}?t=${launch.token}&paid=1`,
      cancelUrl: `${origin}/launches/plan/${id}?t=${launch.token}`,
      metadata: { kind: "launch", launch_id: id, day: day! },
    }).catch((e: Error) => e);
    if (checkout instanceof Error) {
      console.error(checkout);
      return fail("We couldn't open the checkout. Please try again.", 502);
    }
    // Hold the seat while they pay (see slotsBetween).
    await updateLaunch(id, { plan: "featured", launch_date: day!, payment_status: "pending", checkout_id: checkout.sessionId });
    await captureServer("launch_checkout_started", { launch: launch.slug });
    return Response.json({ url: checkout.url });
  }

  return fail("Unknown action.");
}
