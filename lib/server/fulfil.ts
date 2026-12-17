import { env } from "./env";
import { getPayment, usdCents, type Payment } from "./dodo";
import { getLaunch, markLaunchPaid, updateLaunch } from "./launches";
import { getSponsor, markSponsorPaid } from "./sponsors";
import { layout, sendMailLater } from "./email";
import { captureServer } from "./analytics";
import { SPONSOR_LABEL, dayLabel, isDay, usd } from "@/lib/launch-rules";

/**
 * Act on a succeeded payment, once. Called from the webhook and from the
 * return page (whichever comes first); both only ever pass a payment that
 * came from Dodo itself, never from the browser.
 */
export async function fulfil(p: Payment): Promise<"launch" | "sponsor" | null> {
  if (p.status !== "succeeded") return null;
  const m = p.metadata ?? {};

  if (m.kind === "launch" && m.launch_id) {
    const l = await getLaunch(m.launch_id);
    if (!l) return null;
    const first = l.payment_status !== "paid";
    await markLaunchPaid(l.item_id, p.payment_id, usdCents(p));
    await updateLaunch(l.item_id, { plan: "featured", ...(isDay(m.day) ? { launch_date: m.day } : {}) });
    if (first) {
      await captureServer("launch_paid", { launch: l.slug, amount: usdCents(p) });
      const title = String(l.item.data.title ?? "your product");
      const day = isDay(m.day) ? dayLabel(m.day, { weekday: "long", month: "long", day: "numeric" }) : "your chosen day";
      const manage = `${env.SITE_URL}/launches/plan/${l.item_id}?t=${l.token}`;
      sendMailLater(
        ...(l.item.submitter_email
          ? [{
              to: l.item.submitter_email,
              subject: `Featured launch booked: ${title}`,
              text: `Hi ${l.item.submitter_name ?? "there"},\n\nYour Featured launch for “${title}” is booked for ${day} (UTC), pinned first on that day.\n\nA person still reviews every launch. Purchases are final; if it isn't approved, you get a full refund.\n\nManage your launch: ${manage}\n\n— UIArchives`,
              html: layout(`Featured launch booked.`, [
                `“${title}” launches on ${day} (UTC), pinned first on that day.`,
                "A person still reviews every launch. Purchases are final; if it isn't approved, you get a full refund.",
              ], { href: manage, label: "Manage your launch" }),
            }]
          : []),
        ...(env.ADMIN_EMAIL
          ? [{
              to: env.ADMIN_EMAIL,
              subject: `Paid: Featured launch ${title} (${usd(usdCents(p))})`,
              text: `${title} paid for a Featured launch on ${day}.\n\nReview: ${env.SITE_URL}/review`,
              html: layout(`Featured launch paid`, [`${title} — ${day} — ${usd(usdCents(p))}`], { href: `${env.SITE_URL}/review`, label: "Open review" }),
            }]
          : []),
      );
    }
    return "launch";
  }

  if (m.kind === "sponsor" && m.sponsor_id) {
    const sp = await getSponsor(m.sponsor_id);
    if (!sp) return null;
    const first = sp.status === "unpaid";
    await markSponsorPaid(sp.id, p.payment_id, usdCents(p));
    if (first) {
      await captureServer("sponsor_paid", { spot: sp.spot, amount: usdCents(p) });
      const week = dayLabel(sp.week_start, { month: "long", day: "numeric" });
      sendMailLater(
        {
          to: sp.email,
          subject: `${SPONSOR_LABEL[sp.spot]} booked: week of ${week}`,
          text: `Hi ${sp.name},\n\nThanks — “${sp.title}” is booked as ${SPONSOR_LABEL[sp.spot].toLowerCase()} for the week of ${week} (Monday to Sunday, UTC).\n\nWe check every sponsor before it runs. Purchases are final; if we can't approve it, you get a full refund.\n\n— UIArchives`,
          html: layout(`Sponsor spot booked.`, [
            `“${sp.title}” is booked as ${SPONSOR_LABEL[sp.spot].toLowerCase()} for the week of ${week} (Monday to Sunday, UTC).`,
            "We check every sponsor before it runs. Purchases are final; if we can't approve it, you get a full refund.",
          ]),
        },
        ...(env.ADMIN_EMAIL
          ? [{
              to: env.ADMIN_EMAIL,
              subject: `Paid: ${SPONSOR_LABEL[sp.spot]} ${sp.title} (${usd(usdCents(p))})`,
              text: `${sp.title} (${sp.url}) booked the week of ${week}.\n\nReview: ${env.SITE_URL}/review/sponsors`,
              html: layout(`Sponsor paid`, [`${sp.title} — week of ${week} — ${usd(usdCents(p))}`], { href: `${env.SITE_URL}/review/sponsors`, label: "Review sponsors" }),
            }]
          : []),
      );
    }
    return "sponsor";
  }
  return null;
}

/** The return page's check: ask Dodo about the payment, then fulfil. */
export async function fulfilById(paymentId: string | undefined | null) {
  if (!paymentId || !/^[A-Za-z0-9_-]{6,80}$/.test(paymentId)) return null;
  const p = await getPayment(paymentId).catch(() => null);
  return p ? { payment: p, kind: await fulfil(p) } : null;
}
