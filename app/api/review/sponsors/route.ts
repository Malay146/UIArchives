import { env } from "@/lib/server/env";
import { getAdmin, sameOrigin } from "@/lib/server/auth";
import { getSponsor } from "@/lib/server/sponsors";
import { refund } from "@/lib/server/dodo";
import { resourceMedia } from "@/lib/server/enrich";
import { layout, sendMailLater } from "@/lib/server/email";
import { SPONSOR_LABEL, dayLabel } from "@/lib/launch-rules";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** Approve a paid sponsor (fetching its logo) or reject it with a full refund. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Bad origin.", 403);
  if (!(await getAdmin())) return fail("Sign in first.", 401);
  const body = (await req.json().catch(() => ({}))) as { id?: string; action?: "approve" | "reject"; note?: string };
  const sp = body.id ? await getSponsor(body.id) : null;
  if (!sp) return fail("Not found.", 404);
  if (sp.status !== "paid") return fail("Only paid bookings can be reviewed.");
  const note = body.note?.trim().slice(0, 600) || null;
  const week = dayLabel(sp.week_start, { month: "long", day: "numeric" });

  if (body.action === "approve") {
    const media = await resourceMedia({ url: sp.url }, `sponsor-${sp.id}`).catch(() => ({}) as { logo?: string });
    await env.DB.prepare("UPDATE sponsors SET status = 'approved', logo = COALESCE(?, logo), review_note = ?, reviewed_at = ? WHERE id = ?")
      .bind(typeof media.logo === "string" ? media.logo : null, note, Date.now(), sp.id)
      .run();
    sendMailLater({
      to: sp.email,
      subject: `Approved: ${sp.title} as ${SPONSOR_LABEL[sp.spot].toLowerCase()}`,
      text: `Hi ${sp.name},\n\n“${sp.title}” is approved and runs as ${SPONSOR_LABEL[sp.spot].toLowerCase()} for the week of ${week} (Monday to Sunday, UTC).${note ? `\n\nNote: ${note}` : ""}\n\n— UIArchives`,
      html: layout(`“${sp.title}” is approved.`, [`It runs as ${SPONSOR_LABEL[sp.spot].toLowerCase()} for the week of ${week} (Monday to Sunday, UTC).`, ...(note ? [note] : [])]),
    });
    return Response.json({ ok: true });
  }

  if (body.action === "reject") {
    let refunded = false;
    if (sp.payment_id) {
      try {
        await refund(sp.payment_id, "Sponsor not approved");
        refunded = true;
      } catch (e) {
        console.error(e);
      }
    }
    await env.DB.prepare("UPDATE sponsors SET status = ?, review_note = ?, reviewed_at = ? WHERE id = ?")
      .bind(refunded ? "refunded" : "rejected", note, Date.now(), sp.id)
      .run();
    sendMailLater({
      to: sp.email,
      subject: `About your sponsor booking: “${sp.title}”`,
      text: `Hi ${sp.name},\n\nThanks for booking. We can't run “${sp.title}” as a sponsor.${note ? `\n\nWhy: ${note}` : ""}${refunded ? "\n\nYour payment has been refunded in full. It usually arrives in 5 to 10 business days." : ""}\n\n— UIArchives`,
      html: layout(`About your sponsor booking`, [
        `We can't run “${sp.title}” as a sponsor.`,
        ...(note ? [`Why: ${note}`] : []),
        ...(refunded ? ["Your payment has been refunded in full. It usually arrives in 5 to 10 business days."] : []),
      ]),
    });
    return Response.json({ ok: true, refunded, ...(refunded ? {} : { warning: "Rejected, but the refund failed. Refund it in the Dodo dashboard." }) });
  }
  return fail("Bad request.");
}
