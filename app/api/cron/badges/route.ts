import { markFound, recheckVerified } from "@/lib/server/verified";
import { env } from "@/lib/server/env";
import { same } from "@/lib/server/auth";
import { checkBadge, updateLaunch, type LaunchRow } from "@/lib/server/launches";
import { layout, sendMailLater } from "@/lib/server/email";
import { dayLabel, today } from "@/lib/launch-rules";

/**
 * Daily badge check for free launches that haven't run yet (and today's).
 * The badge only counts as gone after two misses on two different days; then
 * the launch day is released and the maker is told. Their page stays.
 * Called by the Worker's cron trigger with the session secret.
 */
export async function POST(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  if (!env.SESSION_SECRET || !same(auth, `Bearer ${env.SESSION_SECRET}`)) return new Response("Unauthorized", { status: 401 });

  const { results } = await env.DB.prepare(
    `SELECT l.*, i.status, i.data, i.submitter_email, i.submitter_name FROM launches l JOIN items i ON i.id = l.item_id
     WHERE l.plan = 'free' AND l.launch_date >= ? AND i.status != 'rejected'`,
  )
    .bind(today())
    .all<LaunchRow & { status: string; data: string; submitter_email: string | null; submitter_name: string | null }>();

  let kept = 0;
  let missed = 0;
  let unread = 0;
  let released = 0;
  for (const l of results) {
    const data = JSON.parse(l.data) as { url?: string; title?: string };
    const check = await checkBadge(String(data.url ?? ""), `/launches/${l.slug}`);
    if (check.found) {
      await updateLaunch(l.item_id, { badge_found_at: Date.now(), badge_checked_at: Date.now(), badge_misses: 0 });
      // Public launches show as Verified, and stay checked weekly after their day.
      if (l.status === "approved") await markFound(`/launches/${l.slug}`, String(data.url ?? ""), l.item_id);
      kept++;
      continue;
    }
    // A site we couldn't read says nothing about the badge: never release a day over it.
    if (check.blocked !== undefined) {
      unread++;
      continue;
    }
    // A second miss counts only on a different day from the first.
    const sameDay = l.badge_checked_at && new Date(l.badge_checked_at).toISOString().slice(0, 10) === today() && l.badge_misses > 0;
    const misses = sameDay ? l.badge_misses : l.badge_misses + 1;
    if (misses >= 2 && l.launch_date! > today()) {
      await updateLaunch(l.item_id, { plan: "list", launch_date: null, badge_misses: misses, badge_checked_at: Date.now() });
      released++;
      if (l.submitter_email) {
        const manage = `${env.SITE_URL}/launches/plan/${l.item_id}?t=${l.token}`;
        sendMailLater({
          to: l.submitter_email,
          subject: `Your launch day for ${data.title ?? "your product"} was released`,
          text: `Hi ${l.submitter_name ?? "there"},\n\nWe couldn't find the UIArchives badge on ${data.url} on two different days, so your free launch day (${dayLabel(l.launch_date!)}) was released. Your page on UIArchives stays.\n\nAdd the badge back and pick a new day here: ${manage}\n\n— UIArchives`,
          html: layout("Your launch day was released.", [
            `We couldn't find the UIArchives badge on your site on two different days, so your free launch day (${dayLabel(l.launch_date!)}) was released. Your page on UIArchives stays.`,
            "Add the badge back and pick a new day whenever you like.",
          ], { href: manage, label: "Pick a new day" }),
        });
      }
    } else {
      await updateLaunch(l.item_id, { badge_misses: misses, badge_checked_at: Date.now() });
      missed++;
    }
  }
  // Weekly re-check of Verified marks on every listing.
  const verified = await recheckVerified();
  return Response.json({ checked: results.length, kept, missed, unread, released, verified });
}
