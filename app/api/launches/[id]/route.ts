import { markFound } from "@/lib/server/verified";
import { env } from "@/lib/server/env";
import { blockedMessage, checkBadge, getOwnLaunch, hasFeaturedSeat, isFinished, isOldListing, updateLaunch } from "@/lib/server/launches";
import { createCheckout, paymentsEnabled } from "@/lib/server/dodo";
import { layout, sendMailLater } from "@/lib/server/email";
import { captureServer } from "@/lib/server/analytics";
import { BOOK_AHEAD_DAYS, addDays, dayLabel, isDay, today, type BookablePlan } from "@/lib/launch-rules";
import { sameOrigin } from "@/lib/server/auth";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

type Body = { token?: string; action?: "plan" | "badge" | "checkout"; plan?: BookablePlan; day?: string };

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
    const { found, blocked } = await checkBadge(url, `/launches/${launch.slug}`);
    await updateLaunch(id, found ? { badge_found_at: Date.now(), badge_checked_at: Date.now(), badge_misses: 0 } : { badge_checked_at: Date.now() });
    // Shown as Verified once the launch is public.
    if (found && launch.item.status === "approved") await markFound(`/launches/${launch.slug}`, url, id);
    await captureServer("launch_badge_checked", { found, launch: launch.slug });
    return Response.json({ found, ...(blocked === undefined ? {} : { blocked: blockedMessage(blocked) }) });
  }

  const day = body.day;
  const plan = body.plan;
  if (plan !== "free" && plan !== "featured") return fail("Choose a plan.");
  if (launch.payment_status === "paid" && plan !== "featured") return fail("This launch is already paid for. Write to us if you want a refund instead.");

  // Both plans pick a day.
  if (!isDay(day) || day <= today() || day > addDays(today(), BOOK_AHEAD_DAYS)) return fail("Pick a day from tomorrow on.");
  if (plan === "featured" && !(await hasFeaturedSeat(day, id))) return fail("That day just filled up. Pick another one.", 409);

  if (body.action === "plan") {
    if (plan === "featured" && launch.payment_status !== "paid") return fail("Featured launches are paid at checkout.");
    if (plan === "free") {
      // The badge must be on their site now; the daily check keeps it honest.
      // An earlier find doesn't count once a daily check has missed it.
      const known = !!launch.badge_found_at && launch.badge_misses === 0;
      const check = known ? { found: true } : await checkBadge(url, `/launches/${launch.slug}`);
      if (!check.found) {
        await updateLaunch(id, { badge_checked_at: Date.now() });
        if (check.blocked !== undefined) {
          const message = blockedMessage(check.blocked);
          return Response.json({ error: "We couldn't open your site to check the badge. See the note under the badge code.", blocked: message }, { status: 400 });
        }
        return Response.json({ error: "We couldn't find the badge on your site yet. Add it, publish, then try again.", badge: "missing" }, { status: 400 });
      }
      if (!known) await updateLaunch(id, { badge_found_at: Date.now(), badge_checked_at: Date.now(), badge_misses: 0 });
      if (launch.item.status === "approved") await markFound(`/launches/${launch.slug}`, url, id);
    }
    await updateLaunch(id, { plan, launch_date: day! });
    await captureServer("launch_plan_chosen", { plan, launch: launch.slug });
    // The last step of a free launch: now it goes to review. Moving the day later sends nothing.
    if (plan === "free" && !isFinished(launch)) {
      const title = String(launch.item.data.title ?? "your product");
      const when = dayLabel(day!, { weekday: "long", month: "long", day: "numeric" });
      const manage = `${env.SITE_URL}/launches/plan/${id}?t=${launch.token}`;
      const waiting = launch.item.status === "pending";
      const name = launch.item.submitter_name ?? "there";
      const review = waiting ? "A person reviews every launch, and we'll email you once it's been looked at." : "It's already approved, so there's nothing left to do.";
      const keep = "Keep the badge on your site: we check it daily, and your link is followed from your day while it's there.";
      sendMailLater(
        ...(launch.item.submitter_email
          ? [{
              to: launch.item.submitter_email,
              subject: `Free launch booked: ${title}`,
              text: `Hi ${name},\n\n“${title}” is booked to launch on ${when} (UTC). ${review}\n\n${keep}\n\nChange your day: ${manage}\n\n— UIArchives`,
              html: layout("Free launch booked.", [`“${title}” is booked to launch on ${when} (UTC). ${review}`, keep], { href: manage, label: "Manage your launch" }),
            }]
          : []),
        ...(waiting && env.ADMIN_EMAIL
          ? [{
              to: env.ADMIN_EMAIL,
              ...(launch.item.submitter_email ? { replyTo: launch.item.submitter_email } : {}),
              subject: `Free launch to review: ${title} (${dayLabel(day!)})`,
              text: `${name} <${launch.item.submitter_email ?? ""}> booked a free launch of “${title}” for ${when} (UTC). The badge is on their site.\n\nReview: ${env.SITE_URL}/review`,
              html: layout("New free launch to review", [`${name} booked “${title}” for ${when} (UTC). The badge is on their site.`], { href: `${env.SITE_URL}/review`, label: "Open review" }),
            }]
          : []),
      );
    }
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
    // A booked free launch or an old listing keeps its plan, day and link until
    // the payment succeeds (fulfil sets both), so an abandoned checkout costs
    // it nothing. Anything else holds the seat while they pay (see slotsBetween).
    const standing = isOldListing(launch) || (launch.plan === "free" && !!launch.launch_date);
    await updateLaunch(id, {
      ...(standing ? {} : { plan: "featured" as const, launch_date: day! }),
      payment_status: "pending",
      checkout_id: checkout.sessionId,
    });
    await captureServer("launch_checkout_started", { launch: launch.slug });
    return Response.json({ url: checkout.url });
  }

  return fail("Unknown action.");
}
