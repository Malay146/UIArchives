import { env } from "./env";
import { blockedMessage, checkBadge, getLaunchRow, updateLaunch } from "./launches";
import { getItem } from "./db";
import { resourcesWithSlugs } from "./items";
import { isSocial } from "@/types/resource";

/**
 * Verified listings: the maker's site carries our badge, linking to the
 * listing's own page with a followed link. Checked on demand ("Verify my
 * badge"), and re-checked weekly; the mark lapses after two misses on
 * different days and comes back the next time the badge is found. The
 * listing and its link never depend on it.
 */

type Row = { path: string; site: string; verified_at: number | null; first_verified_at: number | null; checked_at: number; misses: number };

const WEEK = 7 * 86_400_000;
/** Shortest gap between two checks of the same listing, so the button can't be used to hammer a site. */
const COOLDOWN = 30_000;
const PATH_RE = /^\/(resources|launches)\/[a-z0-9-]{1,80}$/;

export const isListingPath = (p: unknown): p is string => typeof p === "string" && PATH_RE.test(p);

const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** Every verified listing page, for marking lists. Empty if the table isn't there yet. */
export async function verifiedPaths(): Promise<Set<string>> {
  try {
    const { results } = await env.DB.prepare("SELECT path FROM badge_verifications WHERE verified_at IS NOT NULL").all<{ path: string }>();
    return new Set(results.map((r) => r.path));
  } catch {
    return new Set();
  }
}

export async function isVerified(path: string): Promise<boolean> {
  try {
    const r = await env.DB.prepare("SELECT 1 FROM badge_verifications WHERE path = ? AND verified_at IS NOT NULL").bind(path).first();
    return !!r;
  } catch {
    return false;
  }
}

/** The site to check for a listing page, or null if there's no such public listing. */
export async function siteFor(path: string): Promise<{ site: string; launchId?: string } | null> {
  if (!isListingPath(path)) return null;
  const [, section, slug] = path.split("/");
  if (section === "resources") {
    const r = (await resourcesWithSlugs()).find((x) => x.slug === slug);
    const site = r && !isSocial(r.item) ? r.item.links?.website : null;
    return site ? { site } : null;
  }
  const row = await env.DB.prepare("SELECT item_id FROM launches WHERE slug = ?").bind(slug).first<{ item_id: string }>();
  const item = row && (await getItem(row.item_id));
  if (!item || item.status !== "approved") return null;
  const site = String(item.data.url ?? "");
  return site ? { site, launchId: row.item_id } : null;
}

/** Record that the badge was found for a listing (also unlocks a launch's free days). */
export async function markFound(path: string, site: string, launchId?: string) {
  const now = Date.now();
  await env.DB.prepare(
    `INSERT INTO badge_verifications (path, site, verified_at, first_verified_at, checked_at, misses)
     VALUES (?, ?, ?, ?, ?, 0)
     ON CONFLICT (path) DO UPDATE SET site = excluded.site, verified_at = excluded.verified_at,
       first_verified_at = COALESCE(badge_verifications.first_verified_at, excluded.first_verified_at),
       checked_at = excluded.checked_at, misses = 0`,
  )
    .bind(path, site, now, now, now)
    .run();
  const id = launchId ?? (path.startsWith("/launches/") ? (await env.DB.prepare("SELECT item_id FROM launches WHERE slug = ?").bind(path.slice(10)).first<{ item_id: string }>())?.item_id : undefined);
  if (id && (await getLaunchRow(id))) await updateLaunch(id, { badge_found_at: now, badge_checked_at: now, badge_misses: 0 });
}

export type VerifyResult = { found: boolean; /** Why the site couldn't be read, in words. */ blocked?: string; cached?: boolean };

/**
 * "Verify my badge": check the listing's site now. A miss here never removes
 * an existing mark (the site may be down for a minute); only the weekly
 * re-check does that.
 */
export async function verifyListing(path: string): Promise<VerifyResult | null> {
  const target = await siteFor(path);
  if (!target) return null;
  const prev = await env.DB.prepare("SELECT * FROM badge_verifications WHERE path = ?").bind(path).first<Row>();
  if (prev && Date.now() - prev.checked_at < COOLDOWN) return { found: prev.verified_at !== null, cached: true };

  const { found, blocked } = await checkBadge(target.site, path);
  if (found) {
    await markFound(path, target.site, target.launchId);
  } else {
    await env.DB.prepare(
      `INSERT INTO badge_verifications (path, site, checked_at) VALUES (?, ?, ?)
       ON CONFLICT (path) DO UPDATE SET site = excluded.site, checked_at = excluded.checked_at`,
    )
      .bind(path, target.site, Date.now())
      .run();
  }
  return { found, ...(blocked === undefined ? {} : { blocked: blockedMessage(blocked) }) };
}

/**
 * Weekly re-check of every verified listing (run from the daily cron, so
 * each listing comes due on its own day). Two misses on different days
 * lapse the mark; finding the badge again restores it.
 */
export async function recheckVerified(limit = 40) {
  const now = Date.now();
  const { results } = await env.DB.prepare(
    `SELECT * FROM badge_verifications
     WHERE verified_at IS NOT NULL AND (checked_at < ? OR (misses > 0 AND checked_at < ?))
     ORDER BY checked_at ASC LIMIT ?`,
  )
    .bind(now - WEEK, now - 20 * 3600_000, limit)
    .all<Row>();

  let kept = 0;
  let lapsed = 0;
  for (const r of results) {
    // A listing that's gone (removed or rejected) stops being checked.
    const target = await siteFor(r.path);
    if (!target) {
      await env.DB.prepare("UPDATE badge_verifications SET verified_at = NULL, checked_at = ? WHERE path = ?").bind(now, r.path).run();
      lapsed++;
      continue;
    }
    const check = await checkBadge(target.site, r.path);
    if (check.found) {
      await markFound(r.path, target.site, target.launchId);
      kept++;
      continue;
    }
    // Bot protection hid the site from us: that isn't a missing badge. Try again next week.
    if (check.blocked === 401 || check.blocked === 403 || check.blocked === 429) {
      await env.DB.prepare("UPDATE badge_verifications SET checked_at = ? WHERE path = ?").bind(now, r.path).run();
      kept++;
      continue;
    }
    // A miss on the same day as the last one doesn't count twice.
    const repeat = r.misses > 0 && day(r.checked_at) === day(now);
    const misses = repeat ? r.misses : r.misses + 1;
    const lapse = misses >= 2;
    await env.DB.prepare("UPDATE badge_verifications SET checked_at = ?, misses = ?, verified_at = ? WHERE path = ?")
      .bind(now, lapse ? 0 : misses, lapse ? null : r.verified_at, r.path)
      .run();
    if (lapse) {
      // A free launch's link is followed only while the badge stays.
      if (target.launchId) await updateLaunch(target.launchId, { badge_misses: 2, badge_checked_at: now });
      lapsed++;
    }
  }
  return { checked: results.length, kept, lapsed };
}
