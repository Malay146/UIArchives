import { getAppIcons, getDesigns, getOgImages, getResources, getSkills } from "./published";
import { withSlugs } from "@/lib/slug";
import { logoKey } from "@/types/resource";
import { shortAppName } from "@/lib/app-name";
import { domainOf, type AlsoIn } from "@/lib/similar";

/**
 * Every archive item with its own page: one slug per item, per section.
 * The same functions back the item pages, the sitemap and llms.txt, so links
 * always agree.
 */
export const itemPath = {
  resources: (slug: string) => `/resources/${slug}`,
  designs: (slug: string) => `/designs/${slug}`,
  "og-images": (slug: string) => `/og-images/${slug}`,
  "app-icons": (slug: string) => `/app-icons/${slug}`,
  skills: (slug: string) => `/skills/${slug}`,
};

export const resourcesWithSlugs = async () => withSlugs(await getResources(), (r) => logoKey(r));
export const designsWithSlugs = async () => withSlugs(await getDesigns(), (d) => d.title);
export const ogImagesWithSlugs = async () => withSlugs(await getOgImages(), (o) => o.title);
export const appIconsWithSlugs = async () => withSlugs(await getAppIcons(), (a) => shortAppName(a.name));
export const skillsWithSlugs = async () => withSlugs(await getSkills(), (s) => s.id.startsWith("sk-") ? s.name : s.id);

export async function findBySlug<T>(list: Promise<{ item: T; slug: string }[]>, slug: string) {
  return (await list).find((x) => x.slug === slug) ?? null;
}

/**
 * The same product in the other section, keyed by domain: a resource's OG
 * image, or an OG image's resource page. Lets a panel link across sections.
 */
export async function alsoInFor(section: "resources" | "og-images"): Promise<AlsoIn> {
  const out: AlsoIn = {};
  const add = (domain: string, label: string, href: string) => {
    if (domain) (out[domain] ??= []).push({ label, href });
  };
  if (section === "resources") {
    for (const o of await ogImagesWithSlugs()) add(domainOf(o.item.url), "OG image", itemPath["og-images"](o.slug));
  } else {
    for (const r of await resourcesWithSlugs()) add(domainOf(r.item.links?.website), "Resource page", itemPath.resources(r.slug));
  }
  return out;
}

/** A collection's resources, in archive order, with their page slugs. */
export async function collectionItems(match: (r: import("@/types/resource").UiCardData) => boolean) {
  return (await resourcesWithSlugs()).filter((x) => match(x.item));
}
