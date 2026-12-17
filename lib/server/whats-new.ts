import { appIconsWithSlugs, designsWithSlugs, itemPath, ogImagesWithSlugs, resourcesWithSlugs, skillsWithSlugs } from "./items";
import { shortAppName } from "@/lib/app-name";
import { linkLabel, primaryCategory, type UiCardData } from "@/types/resource";
import type { SectionSlug } from "@/lib/sections";

export type NewEntry = {
  section: SectionSlug;
  title: string;
  /** One short line: what it is. */
  meta: string;
  path: string;
  added: string;
  thumb:
    | { kind: "logo"; resource: UiCardData }
    | { kind: "image"; src: string; fit: "cover" | "contain" }
    | { kind: "none" };
};

export type NewWeek = { start: string; entries: NewEntry[] };

const SECTION_LABEL: Record<SectionSlug, string> = {
  launches: "Launch",
  resources: "Resource",
  designs: "Design",
  "og-images": "OG image",
  "app-icons": "App icon",
  skills: "Skill",
};
export const sectionLabel = (s: SectionSlug) => SECTION_LABEL[s];

/** Monday of the week a YYYY-MM-DD date falls in, as YYYY-MM-DD (UTC). */
function weekStart(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/**
 * Everything added to the archive, newest first, grouped by week. Only
 * entries with a real added date count — the hand-curated launch set has
 * none, so it never floods the page.
 */
export async function whatsNew(weeks = 6): Promise<NewWeek[]> {
  const [resources, designs, ogImages, appIcons, skills] = await Promise.all([
    resourcesWithSlugs(),
    designsWithSlugs(),
    ogImagesWithSlugs(),
    appIconsWithSlugs(),
    skillsWithSlugs(),
  ]);

  const all: NewEntry[] = [
    ...resources
      .filter((x) => x.item.added)
      .map((x): NewEntry => ({
        section: "resources",
        title: x.item.title,
        meta: `${primaryCategory(x.item)} · ${linkLabel(x.item)}`,
        path: itemPath.resources(x.slug),
        added: x.item.added!,
        thumb: { kind: "logo", resource: x.item },
      })),
    ...designs.map((x): NewEntry => ({
      section: "designs",
      title: x.item.title,
      meta: `${x.item.kind[0] ?? "Design"} · @${x.item.author.handle}`,
      path: itemPath.designs(x.slug),
      added: x.item.added,
      thumb: { kind: "image", src: x.item.poster, fit: "cover" },
    })),
    ...ogImages.map((x): NewEntry => ({
      section: "og-images",
      title: x.item.title,
      meta: `${x.item.theme} · ${x.item.style.join(", ")}`,
      path: itemPath["og-images"](x.slug),
      added: x.item.added,
      thumb: { kind: "image", src: x.item.image, fit: "cover" },
    })),
    ...appIcons.map((x): NewEntry => ({
      section: "app-icons",
      title: shortAppName(x.item.name),
      meta: `${x.item.category} · ${x.item.platform.join(", ")}`,
      path: itemPath["app-icons"](x.slug),
      added: x.item.added,
      thumb: { kind: "image", src: x.item.image, fit: "contain" },
    })),
    ...skills
      .filter((x) => x.item.added)
      .map((x): NewEntry => ({
        section: "skills",
        title: x.item.name,
        meta: `${x.item.skills.length} ${x.item.skills.length === 1 ? "skill" : "skills"} · ${x.item.author.name}`,
        path: itemPath.skills(x.slug),
        added: x.item.added!,
        thumb: { kind: "none" },
      })),
  ];

  const byWeek = new Map<string, NewEntry[]>();
  for (const e of all.sort((a, b) => b.added.localeCompare(a.added))) {
    const w = weekStart(e.added);
    (byWeek.get(w) ?? byWeek.set(w, []).get(w)!).push(e);
  }
  return [...byWeek.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, weeks)
    .map(([start, entries]) => ({ start, entries }));
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Archive entries a piece of writing actually mentions: linked to (their page
 * or their website), or named as a link, bold term or heading. Plain-text
 * matches are skipped on purpose — "Recent" or "Cap" would match everywhere.
 */
export async function mentionedIn(content: string, max = 8): Promise<NewEntry[]> {
  const [resources, skills] = await Promise.all([resourcesWithSlugs(), skillsWithSlugs()]);
  const named = (title: string) =>
    title.length >= 3 && new RegExp(`(\\[${esc(title)}\\]|\\*\\*${esc(title)}\\*\\*|^#{2,4}\\s+(\\d+\\.\\s*)?${esc(title)}\\s*$)`, "mi").test(content);
  const site = (url?: string) => {
    if (!url) return false;
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, "");
      // A bare github.com or x.com says nothing about which entry it is.
      const key = /^(github\.com|x\.com|twitter\.com)$/.test(host) ? `${host}${u.pathname.replace(/\/$/, "")}` : host;
      return key.length > 4 && content.toLowerCase().includes(key.toLowerCase());
    } catch {
      return false;
    }
  };

  const hits: NewEntry[] = [
    ...resources
      .filter((x) => content.includes(itemPath.resources(x.slug)) || site(x.item.links?.website) || named(x.item.title))
      .map((x): NewEntry => ({
        section: "resources",
        title: x.item.title,
        meta: `${primaryCategory(x.item)} · ${linkLabel(x.item)}`,
        path: itemPath.resources(x.slug),
        added: x.item.added ?? "",
        thumb: { kind: "logo", resource: x.item },
      })),
    ...skills
      .filter((x) => content.includes(itemPath.skills(x.slug)) || site(x.item.repo))
      .map((x): NewEntry => ({
        section: "skills",
        title: x.item.name,
        meta: `${x.item.skills.length} ${x.item.skills.length === 1 ? "skill" : "skills"} · ${x.item.author.name}`,
        path: itemPath.skills(x.slug),
        added: x.item.added ?? "",
        thumb: { kind: "none" },
      })),
  ];
  return hits.slice(0, max);
}
