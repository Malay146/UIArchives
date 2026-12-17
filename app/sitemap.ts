import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/blog";
import {
  appIconsWithSlugs,
  designsWithSlugs,
  itemPath,
  ogImagesWithSlugs,
  resourcesWithSlugs,
  skillsWithSlugs,
} from "@/lib/server/items";
import { SITE_URL } from "@/lib/seo";
import { CATEGORIES, categoriesOf } from "@/types/resource";
import { alternativesPath, alternativesSlugs, categoryPath } from "@/lib/resource-seo";
import ALTERNATIVES from "@/data/alternatives";
import { COLLECTIONS, MIN_ITEMS, collectionPath } from "@/lib/collections";
import { whatsNew } from "@/lib/server/whats-new";
import { publicLaunches } from "@/lib/server/launches";

/**
 * Every indexable page: the sections, each archive item's own page, and the
 * Journal. `lastModified` is only set where we know a real date — Google
 * uses it when it's accurate and ignores changefreq/priority entirely.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${SITE_URL}${path}`;
  const posts = getAllPosts();
  const latestPost = posts[0]?.frontmatter.date;

  const [resources, designs, ogImages, appIcons, skills] = await Promise.all([
    resourcesWithSlugs(),
    designsWithSlugs(),
    ogImagesWithSlugs(),
    appIconsWithSlugs(),
    skillsWithSlugs(),
  ]);

  const latest = (await whatsNew(1))[0]?.entries[0]?.added;
  const launches = await publicLaunches();

  return [
    { url: url("/") },
    { url: url("/new"), ...(latest ? { lastModified: new Date(latest) } : {}) },
    { url: url("/collections") },
    ...COLLECTIONS.filter((c) => resources.filter((r) => c.match(r.item)).length >= MIN_ITEMS).map((c) => ({ url: url(collectionPath(c.slug)) })),
    { url: url("/designs") },
    { url: url("/og-images") },
    { url: url("/app-icons") },
    { url: url("/skills") },
    { url: url("/blog"), ...(latestPost ? { lastModified: new Date(latestPost) } : {}) },
    { url: url("/launches") },
    ...launches.map((l) => ({ url: url(`/launches/${l.slug}`), lastModified: new Date(l.added) })),
    { url: url("/launches/submit") },
    { url: url("/pricing"), lastModified: new Date("2026-12-14") },
    { url: url("/sponsor"), lastModified: new Date("2026-12-14") },
    { url: url("/terms"), lastModified: new Date("2026-12-14") },
    { url: url("/privacy"), lastModified: new Date("2026-12-14") },
    { url: url("/refunds"), lastModified: new Date("2026-12-14") },
    { url: url("/badge"), lastModified: new Date("2026-12-14") },
    { url: url("/about"), lastModified: new Date("2026-11-13") },

    ...posts.map((p) => ({ url: url(`/blog/${p.slug}`), lastModified: new Date(p.frontmatter.updated ?? p.frontmatter.date) })),

    // Category hubs with enough entries to be indexable (see app/categories).
    ...CATEGORIES.filter((c) => resources.filter((r) => (categoriesOf(r.item) as string[]).includes(c)).length >= 4).map((c) => ({
      url: url(categoryPath(c)),
    })),
    ...alternativesSlugs().map((s) => ({ url: url(alternativesPath(s)), lastModified: new Date(ALTERNATIVES[s].checked) })),
    ...resources.map((r) => ({ url: url(itemPath.resources(r.slug)) })),
    ...designs.map((d) => ({ url: url(itemPath.designs(d.slug)), lastModified: new Date(d.item.added) })),
    ...ogImages.map((o) => ({ url: url(itemPath["og-images"](o.slug)), lastModified: new Date(o.item.added) })),
    ...appIcons.map((a) => ({ url: url(itemPath["app-icons"](a.slug)), lastModified: new Date(a.item.added) })),
    ...skills.map((s) => ({ url: url(itemPath.skills(s.slug)) })),
  ];
}
