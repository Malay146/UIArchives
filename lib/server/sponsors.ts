import { env } from "./env";
import { SPONSOR_SEATS, addDays, today, type SponsorSpot } from "@/lib/launch-rules";

export type Sponsor = {
  id: string;
  spot: SponsorSpot;
  status: "unpaid" | "paid" | "approved" | "rejected" | "refunded";
  week_start: string;
  title: string;
  url: string;
  tagline: string;
  logo: string | null;
  name: string;
  email: string;
  token: string;
  payment_id: string | null;
  checkout_id: string | null;
  amount: number | null;
  paid_at: number | null;
  review_note: string | null;
  created_at: number;
  reviewed_at: number | null;
};

const HOLD_MS = 2 * 3600_000;

/** Seats used per week for a spot: paid or approved, or held by an open checkout. */
export async function seatsUsed(spot: SponsorSpot): Promise<Map<string, number>> {
  try {
    const { results } = await env.DB.prepare(
      `SELECT week_start, COUNT(*) AS n FROM sponsors WHERE spot = ? AND week_start >= ?
       AND (status IN ('paid', 'approved') OR (status = 'unpaid' AND created_at > ?))
       GROUP BY week_start`,
    )
      .bind(spot, addDays(today(), -6), Date.now() - HOLD_MS)
      .all<{ week_start: string; n: number }>();
    return new Map(results.map((r) => [r.week_start, r.n]));
  } catch {
    return new Map();
  }
}

/** The approved sponsors showing in a spot this week, first booked first. */
export async function currentSponsors(spot: SponsorSpot): Promise<Sponsor[]> {
  try {
    const { results } = await env.DB.prepare(
      `SELECT * FROM sponsors WHERE spot = ? AND status = 'approved' AND week_start <= ? AND week_start > ?
       ORDER BY paid_at ASC, created_at ASC LIMIT ?`,
    )
      .bind(spot, today(), addDays(today(), -7), SPONSOR_SEATS[spot])
      .all<Sponsor>();
    return results;
  } catch {
    return [];
  }
}

/** Same sponsor for the same page all day; the order shifts daily so each sponsor gets every page in turn. */
export function pickFor(list: Sponsor[], key: string): Sponsor {
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const day = Math.floor(Date.parse(`${today()}T00:00:00Z`) / 86_400_000);
  return list[(h + day) % list.length];
}

export const linkFor = (sp: Sponsor) => `${sp.url}${sp.url.includes("?") ? "&" : "?"}ref=uiarchives`;

/** Index into `list` that pickFor would choose: where a rotating spot starts. */
export function startFor(list: Sponsor[], key: string): number {
  return list.length ? list.indexOf(pickFor(list, key)) : 0;
}

/** The fields a client-side rotator needs. */
export const forClient = (sp: Sponsor) => ({ id: sp.id, title: sp.title, tagline: sp.tagline, href: linkFor(sp), logo: sp.logo });

export const getSponsor = (id: string) => env.DB.prepare("SELECT * FROM sponsors WHERE id = ?").bind(id).first<Sponsor>();

export async function getOwnSponsor(id: string, tok: string | null | undefined) {
  const sp = await getSponsor(id);
  if (!sp || !tok || sp.token !== tok) return null;
  return sp;
}

export async function listSponsors(): Promise<Sponsor[]> {
  try {
    const { results } = await env.DB.prepare("SELECT * FROM sponsors WHERE status != 'unpaid' ORDER BY week_start DESC, created_at DESC LIMIT 200").all<Sponsor>();
    return results;
  } catch {
    return [];
  }
}

/** Paid sponsors waiting for a decision. */
export async function countSponsorsToReview(): Promise<number> {
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM sponsors WHERE status = 'paid'").first<{ n: number }>().catch(() => null);
  return r?.n ?? 0;
}

export async function markSponsorPaid(id: string, paymentId: string, amount: number) {
  await env.DB.prepare("UPDATE sponsors SET status = 'paid', payment_id = ?, amount = ?, paid_at = COALESCE(paid_at, ?) WHERE id = ? AND status = 'unpaid'")
    .bind(paymentId, amount, Date.now(), id)
    .run();
}
