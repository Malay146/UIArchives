import { env } from "./env";
import { getItem, type Item } from "./db";
import { slugify } from "@/lib/slug";
import { BOOK_AHEAD_DAYS, FEATURED_PER_DAY, LIST_PER_DAY, PRICES, addDays, today, type DaySlots, type LaunchPlan } from "@/lib/launch-rules";
import type { ItemData } from "@/lib/section-schemas";

/** A launch row joined with its product (the `items` row). */
export type LaunchRow = {
  item_id: string;
  slug: string;
  plan: LaunchPlan;
  launch_date: string | null;
  token: string;
  badge_found_at: number | null;
  badge_checked_at: number | null;
  badge_misses: number;
  payment_status: "none" | "pending" | "paid" | "refunded";
  payment_id: string | null;
  checkout_id: string | null;
  amount: number | null;
  paid_at: number | null;
  created_at: number;
  updated_at: number;
};

export type Launch = LaunchRow & { item: Item };

/** What the public pages need: one approved launch. */
export type PublicLaunch = {
  id: string;
  slug: string;
  title: string;
  url: string;
  tagline: string;
  description: string;
  category: string;
  tags: string[];
  maker: string;
  logo?: string;
  image?: string;
  /** The day it is or was on the launch board; null for a page-only listing. */
  day: string | null;
  featured: boolean;
  /** The maker's site carries our badge, linking to this launch's page. */
  verified: boolean;
  /** rel for links to the maker's site: followed, nofollow, or sponsored (paid). */
  rel: string;
  added: number;
};

/**
 * Listings created before this moment (Dec 21 2026, 12:00 UTC) had no day to
 * pick and keep the followed link they were approved with.
 */
const DAY_REQUIRED_FROM = Date.UTC(2026, 11, 21, 12);

/**
 * When a launch's link is followed. Nothing is followed before its day:
 * - Just list it: followed from the day the maker picked.
 * - Free launch: followed from its launch day, while our badge is on their site.
 * - Featured: paid, so marked sponsored, as Google requires for paid links.
 */
export function linkRel(r: Pick<LaunchRow, "plan" | "launch_date" | "payment_status" | "badge_found_at" | "badge_misses" | "created_at">, verified: boolean): string {
  const followed = "noopener";
  const held = "nofollow noopener";
  if (r.plan === "featured" && r.payment_status === "paid") return "sponsored noopener";
  const started = !!r.launch_date && r.launch_date <= today();
  if (r.plan === "list") {
    if (!r.launch_date) return r.created_at < DAY_REQUIRED_FROM ? followed : held;
    return started ? followed : held;
  }
  if (r.plan === "free") return started && (verified || (!!r.badge_found_at && r.badge_misses < 2)) ? followed : held;
  return held;
}

const s = (d: ItemData, k: string) => (typeof d[k] === "string" ? (d[k] as string) : "");
const a = (d: ItemData, k: string) => (Array.isArray(d[k]) ? (d[k] as string[]) : d[k] ? [String(d[k])] : []);

const token = () => {
  const b = crypto.getRandomValues(new Uint8Array(18));
  return btoa(String.fromCharCode(...b)).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" })[c]!);
};

/** A slug no other launch has: "linear", then "linear-2"… */
async function freeSlug(title: string) {
  let base = slugify(title).slice(0, 60);
  // Never shadow the section's own routes.
  if (["submit", "plan"].includes(base)) base = `${base}-app`;
  const { results } = await env.DB.prepare("SELECT slug FROM launches WHERE slug = ? OR slug LIKE ?").bind(base, `${base}-%`).all<{ slug: string }>();
  const taken = new Set(results.map((r) => r.slug));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

export async function createLaunch(item: Item): Promise<LaunchRow> {
  const now = Date.now();
  const row = { slug: await freeSlug(s(item.data, "title")), token: token() };
  await env.DB.prepare("INSERT INTO launches (item_id, slug, token, created_at, updated_at) VALUES (?, ?, ?, ?, ?)")
    .bind(item.id, row.slug, row.token, now, now)
    .run();
  return (await getLaunchRow(item.id))!;
}

export const getLaunchRow = (id: string) => env.DB.prepare("SELECT * FROM launches WHERE item_id = ?").bind(id).first<LaunchRow>();

export async function getLaunch(id: string): Promise<Launch | null> {
  const row = await getLaunchRow(id);
  const item = row && (await getItem(id));
  return row && item ? { ...row, item } : null;
}

/** The launch, if this token is the maker's. */
export async function getOwnLaunch(id: string, tok: string | null | undefined): Promise<Launch | null> {
  const l = await getLaunch(id);
  if (!l || !tok || l.token.length !== tok.length) return null;
  let diff = 0;
  for (let i = 0; i < tok.length; i++) diff |= tok.charCodeAt(i) ^ l.token.charCodeAt(i);
  return diff === 0 ? l : null;
}

export async function updateLaunch(id: string, patch: Partial<Omit<LaunchRow, "item_id" | "token" | "created_at">>) {
  const keys = Object.keys(patch);
  if (!keys.length) return;
  await env.DB.prepare(`UPDATE launches SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = ? WHERE item_id = ?`)
    .bind(...keys.map((k) => (patch as Record<string, unknown>)[k] ?? null), Date.now(), id)
    .run();
}

/* ---------- Seats per day ---------- */

/**
 * Seats taken per day. A free seat counts once chosen (any review state but
 * rejected); a featured seat counts when paid, or while its checkout is open
 * (held for 2 hours so two buyers can't take the last seat).
 */
export async function slotsBetween(from: string, days: number): Promise<DaySlots[]> {
  const to = addDays(from, days - 1);
  const holdSince = Date.now() - 2 * 3600_000;
  const { results } = await env.DB.prepare(
    `SELECT l.launch_date AS day,
            SUM(CASE WHEN l.plan = 'list' THEN 1 ELSE 0 END) AS list,
            SUM(CASE WHEN l.plan = 'free' THEN 1 ELSE 0 END) AS free,
            SUM(CASE WHEN l.plan = 'featured' AND (l.payment_status = 'paid' OR (l.payment_status = 'pending' AND l.updated_at > ?)) THEN 1 ELSE 0 END) AS featured
     FROM launches l JOIN items i ON i.id = l.item_id
     WHERE l.launch_date BETWEEN ? AND ? AND i.status != 'rejected'
     GROUP BY l.launch_date`,
  )
    .bind(holdSince, from, to)
    .all<DaySlots>();
  const byDay = new Map(results.map((r) => [r.day, r]));
  return Array.from({ length: days }, (_, i) => {
    const day = addDays(from, i);
    return { day, list: byDay.get(day)?.list ?? 0, free: byDay.get(day)?.free ?? 0, featured: byDay.get(day)?.featured ?? 0 };
  });
}

/** Is there a seat on this day for this plan (not counting the launch itself)? */
export async function hasSeat(day: string, plan: "list" | "featured", excludeId: string) {
  const holdSince = Date.now() - 2 * 3600_000;
  const r = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM launches l JOIN items i ON i.id = l.item_id
     WHERE l.launch_date = ? AND l.plan = ? AND l.item_id != ? AND i.status != 'rejected'
       ${plan === "featured" ? "AND (l.payment_status = 'paid' OR (l.payment_status = 'pending' AND l.updated_at > ?))" : ""}`,
  )
    .bind(...(plan === "featured" ? [day, plan, excludeId, holdSince] : [day, plan, excludeId]))
    .first<{ n: number }>();
  return (r?.n ?? 0) < (plan === "list" ? LIST_PER_DAY : FEATURED_PER_DAY);
}

/** The first day from tomorrow with a free seat. */
/** The soonest day with a Featured seat left. */
export async function nextFeaturedDay(): Promise<string | null> {
  const days = await slotsBetween(addDays(today(), 1), BOOK_AHEAD_DAYS);
  return days.find((d) => d.featured < FEATURED_PER_DAY)?.day ?? null;
}

/** Free launches have no daily limit: tomorrow is always open. */
export async function nextFreeDay(): Promise<string | null> {
  return addDays(today(), 1);
}

export async function nextListDay(): Promise<string | null> {
  const days = await slotsBetween(addDays(today(), 1), BOOK_AHEAD_DAYS);
  return days.find((d) => d.list < LIST_PER_DAY)?.day ?? null;
}

/* ---------- Public lists ---------- */

/** Every approved launch. A launch keeps its day only while its plan stands. */
export async function publicLaunches(): Promise<PublicLaunch[]> {
  type Joined = LaunchRow & { data: string; reviewed_at: number | null; verified: number };
  const query = (withVerified: boolean) =>
    env.DB.prepare(
      `SELECT l.*, i.data, i.reviewed_at,
              ${withVerified ? "EXISTS (SELECT 1 FROM badge_verifications v WHERE v.path = '/launches/' || l.slug AND v.verified_at IS NOT NULL)" : "0"} AS verified
       FROM launches l JOIN items i ON i.id = l.item_id
       WHERE i.status = 'approved' ORDER BY COALESCE(l.launch_date, '') DESC, l.created_at DESC`,
    ).all<Joined>();
  let rows: Joined[] = [];
  try {
    rows = (await query(true)).results;
  } catch {
    // Before the verification table exists, launches still show, just unmarked.
    try {
      rows = (await query(false)).results;
    } catch {
      return []; // launches not migrated yet
    }
  }
  return rows.map((r) => {
    const d = JSON.parse(r.data) as ItemData;
    const featured = r.plan === "featured" && r.payment_status === "paid";
    const onBoard = featured || r.plan === "free";
    return {
      id: r.item_id,
      slug: r.slug,
      title: s(d, "title"),
      url: s(d, "url"),
      tagline: s(d, "tagline") || s(d, "headline"),
      description: s(d, "description"),
      category: s(d, "category"),
      tags: a(d, "tags"),
      maker: s(d, "maker").replace(/^@/, ""),
      ...(s(d, "logo") ? { logo: s(d, "logo") } : {}),
      ...(s(d, "image") ? { image: s(d, "image") } : {}),
      day: onBoard ? r.launch_date : null,
      featured,
      verified: !!r.verified,
      rel: linkRel(r, !!r.verified),
      added: r.reviewed_at ?? r.created_at,
    };
  });
}

/** Featured first, then in the order they were approved. */
export const boardOrder = (a: PublicLaunch, b: PublicLaunch) => Number(b.featured) - Number(a.featured) || a.added - b.added;

/* ---------- Badge ---------- */

/**
 * Is our badge on their site, linking to this launch's own page (`ownPath`,
 * e.g. /launches/resizedeck) with a followed link? Only someone who controls
 * the site can put it there, and the page in the link ties it to this launch,
 * so a badge someone else added for another listing doesn't count.
 */
export async function findBadge(url: string, ownPath: string): Promise<boolean> {
  const want = ownPath.replace(/\/+$/, "").toLowerCase();
  const pages = new Set<string>([url]);
  try {
    pages.add(new URL(url).origin + "/");
  } catch {
    return false;
  }
  for (const page of pages) {
    try {
      const res = await fetch(page, {
        headers: { "user-agent": "UIArchivesBadgeCheck/1.0 (+https://uiarchives.com/badge)", accept: "text/html" },
        redirect: "follow",
        signal: AbortSignal.timeout(10_000),
      });
      if (!res.ok) continue;
      const html = (await res.text()).slice(0, 3_000_000);
      for (const tag of html.match(/<a\b[^>]*>/gi) ?? []) {
        const href = tag.match(/\bhref\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? "";
        if (!/^https?:\/\/(www\.)?uiarchives\.com(\/|$|\?|#)/i.test(href)) continue;
        let path = "";
        try {
          path = new URL(href.replace(/&amp;/g, "&")).pathname.replace(/\/+$/, "").toLowerCase();
        } catch {
          continue;
        }
        if (path !== want) continue;
        const rel = (tag.match(/\brel\s*=\s*["']([^"']*)["']/i)?.[1] ?? "").toLowerCase();
        if (/\b(nofollow|ugc|sponsored)\b/.test(rel)) continue;
        return true;
      }
    } catch {
      // unreachable page: try the next
    }
  }
  return false;
}

/* ---------- Payments ---------- */

export const priceFor = (plan: LaunchPlan) => (plan === "featured" ? PRICES.featured : 0);

/** Mark a launch's Featured payment as paid (idempotent). */
export async function markLaunchPaid(id: string, paymentId: string, amount: number) {
  await env.DB.prepare(
    "UPDATE launches SET payment_status = 'paid', payment_id = ?, amount = ?, paid_at = COALESCE(paid_at, ?), updated_at = ? WHERE item_id = ? AND payment_status != 'refunded'",
  )
    .bind(paymentId, amount, Date.now(), Date.now(), id)
    .run();
}

/** Everything the review page shows about a launch. */
export type LaunchInfo = {
  plan: LaunchPlan;
  planLabel: string;
  slug: string;
  day: string | null;
  /** Bookings on that day for this plan, and the limit (null when unlimited). */
  seats: { used: number; total: number | null } | null;
  payment: LaunchRow["payment_status"];
  amount: number | null;
  paidAt: number | null;
  paymentId: string | null;
  /** Free launches only: was our badge found on their site? */
  badge: "found" | "missing" | null;
  badgeCheckedAt: number | null;
  badgeMisses: number;
  /** How the link to their site is marked on the live page, in words. */
  link: string;
  /** The maker's own page to change their plan or day. */
  manage: string;
  summary: string;
};

const PLAN_LABEL = { list: "Just list it", free: "Free launch", featured: "Featured launch" } as const;

export async function launchDetails(ids: string[]): Promise<Record<string, LaunchInfo>> {
  if (!ids.length) return {};
  const { results } = await env.DB.prepare(`SELECT * FROM launches WHERE item_id IN (${ids.map(() => "?").join(",")})`)
    .bind(...ids)
    .all<LaunchRow>();
  // How full each booked day is, per plan.
  const days = [...new Set(results.map((r) => r.launch_date).filter((d): d is string => !!d))];
  const counts = new Map<string, number>();
  if (days.length) {
    const holdSince = Date.now() - 2 * 3600_000;
    const { results: rows } = await env.DB.prepare(
      `SELECT l.launch_date AS day, l.plan, COUNT(*) AS n FROM launches l JOIN items i ON i.id = l.item_id
       WHERE l.launch_date IN (${days.map(() => "?").join(",")}) AND i.status != 'rejected'
         AND (l.plan != 'featured' OR l.payment_status = 'paid' OR (l.payment_status = 'pending' AND l.updated_at > ?))
       GROUP BY l.launch_date, l.plan`,
    )
      .bind(...days, holdSince)
      .all<{ day: string; plan: LaunchPlan; n: number }>();
    for (const r of rows) counts.set(`${r.day}|${r.plan}`, r.n);
  }
  const fmt = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

  return Object.fromEntries(
    results.map((r) => {
      const rel = linkRel(r, false);
      const day = r.launch_date;
      const link = rel.startsWith("sponsored")
        ? "Sponsored (paid)"
        : rel === "noopener"
          ? day
            ? `Followed since ${fmt(day)}`
            : "Followed (listed before days were required)"
          : day
            ? r.plan === "free" && day <= today()
              ? "Nofollow: badge not found"
              : `Nofollow until ${fmt(day)}`
            : "Nofollow: no day picked yet";
      const total = r.plan === "list" ? LIST_PER_DAY : r.plan === "featured" ? FEATURED_PER_DAY : null;
      const parts: string[] = [PLAN_LABEL[r.plan], day ? fmt(day) : "no day yet"];
      if (r.payment_status === "paid") parts.push(`paid $${((r.amount ?? 0) / 100).toFixed(2)}`);
      if (r.payment_status === "refunded") parts.push("refunded");
      if (r.plan === "featured" && r.payment_status !== "paid" && r.payment_status !== "refunded") parts.push("not paid");
      if (r.plan === "free") parts.push(r.badge_found_at ? "badge found" : "no badge");
      const info: LaunchInfo = {
        plan: r.plan,
        planLabel: PLAN_LABEL[r.plan],
        slug: r.slug,
        day,
        seats: day ? { used: counts.get(`${day}|${r.plan}`) ?? 0, total } : null,
        payment: r.payment_status,
        amount: r.amount,
        paidAt: r.paid_at,
        paymentId: r.payment_id,
        badge: r.plan === "free" ? (r.badge_found_at && r.badge_misses < 2 ? "found" : "missing") : null,
        badgeCheckedAt: r.badge_checked_at,
        badgeMisses: r.badge_misses,
        link,
        manage: `${env.SITE_URL}/launches/plan/${r.item_id}?t=${r.token}`,
        summary: parts.join(" · "),
      };
      return [r.item_id, info];
    }),
  );
}
