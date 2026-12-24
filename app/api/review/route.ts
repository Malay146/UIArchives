import { env } from "@/lib/server/env";
import { getAdmin, sameOrigin } from "@/lib/server/auth";
import { findsDuplicate, getItem, reviewItem } from "@/lib/server/db";
import { storeRemote } from "@/lib/server/media";
import { resourceMedia } from "@/lib/server/enrich";
import { layout, sendMailLater } from "@/lib/server/email";
import { SECTION_SCHEMAS, dedupeKey, validate } from "@/lib/section-schemas";
import { itemPath, resourcesWithSlugs } from "@/lib/server/items";
import { getLaunchRow, isFinished, nextFeaturedDay, nextFreeDay, updateLaunch } from "@/lib/server/launches";
import { markFound } from "@/lib/server/verified";
import { badgeSnippet } from "@/lib/badge";
import { refund } from "@/lib/server/dodo";
import { dayLabel, today } from "@/lib/launch-rules";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/**
 * Approve or reject an item. On approval the (possibly edited) data is
 * validated against the section, remote artwork is copied into storage (KV) so it can
 * never break, and the submitter is emailed either way.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Bad origin.", 403);
  if (!(await getAdmin())) return fail("Sign in first.", 401);

  const body = (await req.json().catch(() => null)) as
    | { id?: string; action?: "approve" | "reject"; data?: Record<string, unknown>; note?: string }
    | null;
  if (!body?.id || (body.action !== "approve" && body.action !== "reject")) return fail("Bad request.");

  const item = await getItem(body.id);
  if (!item) return fail("Not found.", 404);
  const schema = SECTION_SCHEMAS[item.section];
  const note = body.note?.trim().slice(0, 600) || null;

  if (body.action === "approve" && item.section === "launches" && item.status === "pending") {
    const row = await getLaunchRow(item.id);
    if (row && !isFinished(row)) return fail("The maker hasn't booked a day or paid yet, so there's nothing to approve. Reload the queue.", 409);
  }

  let data = item.data;
  if (body.action === "approve") {
    const merged = { ...item.data, ...(body.data ?? {}) };
    const hasFile = Object.fromEntries(schema.fields.filter((f) => f.type === "file").map((f) => [f.key, !!merged[f.key]]));
    const { data: clean, errors } = validate(schema, merged, { hasFile });
    if (errors.length) return fail(errors[0]);
    // Keep extra enrichment fields (poster, pageTitle, …) that aren't form fields.
    data = { ...item.data, ...clean };
    // Every published design says why it's worth studying.
    if (item.section === "designs" && !String(data.note ?? "").trim()) {
      return fail("Add “Why it works” before approving — every design shows it.");
    }
    // Never publish the same thing twice: it may have landed in the data files
    // or been approved under another entry since it was queued, or been edited here.
    if (await findsDuplicate(item.section, data, item.id)) {
      return fail(`This ${schema.noun} is already in the archive or another entry in the queue. Reject it instead.`, 409);
    }
    // Resources: make sure the logo and preview were fetched (older or hand-added entries).
    if ((item.section === "resources" || item.section === "launches") && (!data.logo || !data.image)) {
      Object.assign(data, await resourceMedia(data, item.id).catch(() => ({})));
    }
    for (const k of ["image"]) {
      const v = data[k];
      if (typeof v === "string" && /^https?:\/\//.test(v)) {
        data[k] = await storeRemote(`${item.section}/${item.id}`, v).catch(() => v);
      }
    }
  }

  const updated = await reviewItem(item.id, body.action === "approve" ? "approved" : "rejected", data, note);

  // A rejected launch that was paid for is refunded in full, straight away.
  let launch = item.section === "launches" ? await getLaunchRow(item.id) : null;
  // Reviewed after its day had passed: give it the next open day instead of none.
  let moved = false;
  if (launch?.launch_date && body.action === "approve" && item.status === "pending" && launch.launch_date < today()) {
    const next = launch.plan === "featured" ? await nextFeaturedDay() : await nextFreeDay();
    if (next) {
      await updateLaunch(item.id, { launch_date: next });
      launch = await getLaunchRow(item.id);
      moved = true;
    }
  }
  let refunded = false;
  // The badge was found before the page was public: it shows as Verified from now on.
  if (launch && body.action === "approve" && launch.badge_found_at && launch.badge_misses === 0) {
    await markFound(`/launches/${launch.slug}`, String(data.url ?? ""), item.id);
  }
  if (launch && body.action === "reject" && launch.payment_status === "paid" && launch.payment_id) {
    try {
      await refund(launch.payment_id, "Launch not approved");
      await updateLaunch(item.id, { payment_status: "refunded" });
      refunded = true;
    } catch (e) {
      console.error(e);
      return Response.json({ ok: true, item: updated, warning: "Rejected, but the refund failed. Refund it in the Dodo dashboard." });
    }
  }

  // Email the submitter once, on the first decision — not again if it's changed later.
  if (item.submitter_email && item.status === "pending") {
    const title = String(data[schema.titleField] ?? "your submission");
    const name = item.submitter_name ?? "there";
    if (launch && body.action === "approve") {
      const href = `${env.SITE_URL}/launches/${launch.slug}`;
      const manage = `${env.SITE_URL}/launches/plan/${item.id}?t=${launch.token}`;
      // Only finished launches are approved, so there's always a day.
      const when = dayLabel(launch.launch_date!, { weekday: "long", month: "long", day: "numeric" });
      const day = `${moved ? "Its day passed before we reviewed it, so we moved it: it now launches" : "It launches"} on ${when} (UTC)${launch.plan === "featured" ? ", pinned first as Featured" : ""}.`;
      sendMailLater({
        to: item.submitter_email,
        subject: `${title} is approved — launching ${when}`,
        text: `Hi ${name},\n\n“${title}” was approved. ${day}${note ? `\n\nNote: ${note}` : ""}\n\nYour page: ${href}\nChange your day: ${manage}\n\nYour badge (light and dark): ${href}#badge\nOr paste this into your site's footer:\n${badgeSnippet(href, "light")}\n\n— UIArchives`,
        html: layout(`“${title}” is approved.`, [`${day} Your page is ready now.`, ...(note ? [note] : [])], { href, label: "View your page" }, { href: `${href}#badge`, snippet: badgeSnippet(href, "light") }),
      });
    } else if (launch) {
      sendMailLater({
        to: item.submitter_email,
        subject: `About your launch: “${title}”`,
        text: `Hi ${name},\n\nThanks for launching “${title}”. After review, it isn't a fit for UIArchives right now.${note ? `\n\nWhy: ${note}` : ""}${refunded ? "\n\nYour payment has been refunded in full. It usually arrives in 5 to 10 business days." : ""}\n\n— UIArchives`,
        html: layout(`Thanks for launching “${title}”.`, [
          "After review, it isn't a fit for UIArchives right now.",
          ...(note ? [`Why: ${note}`] : []),
          ...(refunded ? ["Your payment has been refunded in full. It usually arrives in 5 to 10 business days."] : []),
        ]),
      });
    } else if (body.action === "approve") {
      // A website resource gets its own page, and the badge on it links back to that page.
      const url = String(data.url ?? "");
      const page =
        schema.key === "resources" && data.category !== "Socials" && url
          ? (await resourcesWithSlugs()).find((x) => x.item.links?.website && dedupeKey(x.item.links.website) === dedupeKey(url))
          : undefined;
      const href = page ? `${env.SITE_URL}${itemPath.resources(page.slug)}` : `${env.SITE_URL}${schema.key === "resources" ? "/" : `/${schema.key}`}`;
      const badge = page
        ? `Your badge (light and dark): ${href}#badge\nOr paste this into your site's footer:\n${badgeSnippet(href, "light")}\n\nOnce it's on your site, press "Verify my badge" on your page to get the blue Verified mark.`
        : "";
      sendMailLater({
        to: item.submitter_email,
        subject: `“${title}” is now in UIArchives`,
        text: `Hi ${name},\n\nGood news — “${title}” was approved and is now live in the ${schema.label} section.${note ? `\n\nNote: ${note}` : ""}\n\n${href}${badge ? `\n\n${badge}` : ""}\n\nThank you for contributing.\n— UIArchives`,
        html: layout(`“${title}” is live.`, [
          page
            ? `Good news — your ${schema.noun} was approved and now has its own page on UIArchives.`
            : `Good news — your ${schema.noun} was approved and is now in the ${schema.label} section.`,
          ...(note ? [note] : []),
          ...(page ? ["Add the free “Featured on UIArchives” badge to your site, then press “Verify my badge” on your page to get the blue Verified mark."] : []),
          "Thank you for contributing.",
        ], { href, label: page ? "View your page" : `View ${schema.label}` }, page ? { href: `${href}#badge`, snippet: badgeSnippet(href, "light") } : undefined),
      });
    } else {
      sendMailLater({
        to: item.submitter_email,
        subject: `About your submission: “${title}”`,
        text: `Hi ${name},\n\nThanks for sending “${title}”. After review, it isn't a fit for UIArchives right now.${note ? `\n\nWhy: ${note}` : ""}\n\nYou're welcome to submit something else any time.\n— UIArchives`,
        html: layout(`Thanks for sending “${title}”.`, [
          "After review, it isn't a fit for the archive right now.",
          ...(note ? [`Why: ${note}`] : []),
          "You're welcome to submit something else any time.",
        ]),
      });
    }
  }

  return Response.json({ ok: true, item: updated });
}
