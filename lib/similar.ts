/**
 * The items most like `item`, drawn from the whole collection (not just what
 * a search left on screen), best match first. Ties keep the collection's own
 * order, so the list is stable between visits. Items that share nothing are
 * left out rather than padded in.
 */
export function similar<T>(item: T, all: T[], score: (a: T, b: T) => number, n = 4): T[] {
  return all
    .map((x, i) => ({ x, i, s: x === item ? 0 : score(item, x) }))
    .filter((e) => e.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, n)
    .map((e) => e.x);
}

/** How many values two lists share. */
export const shared = (a: readonly string[] = [], b: readonly string[] = []) => {
  const set = new Set(a.map((v) => v.toLowerCase()));
  return b.filter((v) => set.has(v.toLowerCase())).length;
};

/** "framer.com" from "https://www.framer.com/x" — the key used to match one product across sections. */
export const domainOf = (url?: string) => {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
};

/** The same product's entries in other sections, keyed by domain: e.g. Framer's OG image from its resource panel. */
export type AlsoIn = Record<string, { label: string; href: string }[]>;
