/**
 * The rules of launching, shared by the pages, the API and the cron job.
 * Client-safe: no server imports.
 */
/** The plans a maker can book. */
export type BookablePlan = "free" | "featured";
/**
 * What the database holds. `list` means no launch day: a launch whose maker
 * hasn't picked a plan yet, or a listing from the old "Just list it" plan
 * (closed December 24, 2026). It can't be chosen any more.
 */
export type LaunchPlan = "list" | BookablePlan;
export type SponsorSpot = "home" | "page";

/** Paid Featured launches a day. Free launches have no daily limit (they need the badge). */
export const FEATURED_PER_DAY = 5;
/** How far ahead a launch day can be booked. */
export const BOOK_AHEAD_DAYS = 365;
/** The days shown at once in the day picker. */
export const PICKER_DAYS = 14;

export const PRICES = { featured: 900, home: 1900, page: 900 } as const;
export const usd = (cents: number) => `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`;

export const SPONSOR_LABEL: Record<SponsorSpot, string> = {
  home: "Spotlight sponsor",
  page: "Page sponsor",
};
/** Sponsors sold per spot per week. Spotlight shows side by side; page sponsors rotate across pages. */
export const SPONSOR_SEATS: Record<SponsorSpot, number> = { home: 3, page: 5 };

/** Where each sponsor spot shows, in plain words. */
export const SPONSOR_WHERE: Record<SponsorSpot, string[]> = {
  home: ["Top of the home page", "Top of Launches", "Sidebar of every section page", "In the top bar of every page"],
  page: ["Every resource page", "Every launch page", "Every Journal post"],
};
/** Sponsor weeks that can be booked ahead. */
export const SPONSOR_WEEKS_AHEAD = 8;

/** YYYY-MM-DD in UTC, the timezone launch days run in. */
export const isoDay = (d: Date) => d.toISOString().slice(0, 10);
export const today = () => isoDay(new Date());
export const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
};
export const isDay = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

/** The Monday on or after a day (sponsor weeks run Monday to Sunday, UTC). */
export function mondayOnOrAfter(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  const add = (8 - d.getUTCDay()) % 7;
  return addDays(day, add);
}

export const dayLabel = (day: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });

/** Launches booked per day. */
export type DaySlots = { day: string; free: number; featured: number };
