import Link from "next/link";
import type { Metadata } from "next";
import { resourcesWithSlugs, itemPath, alsoInFor } from "@/lib/server/items";
import { verifiedPaths } from "@/lib/server/verified";
import { JsonLd, collectionPage } from "@/lib/seo";
import { getResources } from "@/lib/server/published";
import { CATEGORIES, categoriesOf, logoKey } from "@/types/resource";
import { HUBS, categoryPath } from "@/lib/resource-seo";
import { SectionIntro } from "@/components/collection/section-intro";
import { ArchiveShell } from "@/components/site/archive-shell";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { Directory } from "@/components/directory/directory";
import { SponsorSlot } from "@/components/sponsor/sponsor-slot";
import { COLLECTIONS, MIN_ITEMS, collectionPath } from "@/lib/collections";

export const metadata: Metadata = {
  title: { absolute: "UIArchives — UI Component Libraries, Design Tools & Resources" },
  description:
    "A hand-picked UI archive: the best component libraries, icon sets, free fonts, animation kits and design tools — each checked by hand, with alternatives. For designers and frontend developers.",
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

export default async function Home() {
  const [base, withSlugs, verified] = await Promise.all([getResources(), resourcesWithSlugs(), verifiedPaths()]);
  const slugByKey = new Map(withSlugs.map((x) => [logoKey(x.item), x.slug]));
  const cardData = base.map((r) => (verified.has(itemPath.resources(slugByKey.get(logoKey(r)) ?? "")) ? { ...r, verified: true } : r));
  return (
    <>
      <JsonLd
        data={collectionPage({
          name: "Resources",
          description: "Hand-picked UI component libraries, design tools, fonts, icons and inspiration for designers and frontend developers.",
          path: "/",
          items: (await resourcesWithSlugs()).map((r) => ({ name: r.item.title, path: itemPath.resources(r.slug) })),
        })}
      />
      <Header />
      <main>
        <ArchiveShell active="resources" sponsor={false}>
          <SectionIntro
            title="An archive for people who make interfaces."
            blurb="Resources, design videos, OG images, app icons and agent skills — the things designers and engineers reach for, kept in one quiet place. Every entry is chosen by hand."
            facts={[
              { label: "Resources", value: cardData.length },
              { label: "Categories", value: CATEGORIES.length },
            ]}
          />
          <div className="px-4 pt-6 pb-4 sm:px-6">
            <SponsorSlot spot="home" className="max-w-[880px]" />
          </div>
          <div id="index" className="scroll-mt-[var(--header-h)]">
            <Directory resources={cardData} alsoIn={await alsoInFor("resources")} />
          </div>
          <nav aria-label="Browse by category" className="px-4 pt-16 sm:px-6">
            <h2 className="mb-3 text-fg-3">Browse by category</h2>
            <ul className="grid gap-px overflow-hidden rounded-lg bg-[var(--line)] shadow-[0_0_0_1px_var(--line)] sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((c) => {
                const n = cardData.filter((r) => (categoriesOf(r) as string[]).includes(c)).length;
                return n ? (
                  <li key={c} className="bg-bg">
                    <Link href={categoryPath(c)} className="block px-4 py-3 transition-colors hover:bg-hover">
                      <span className="block font-medium">{HUBS[c].title.replace(/ \(\d{4}\)$/, "")}</span>
                      <span className="block text-[13px] text-fg-3">{n} {c.toLowerCase()}</span>
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </nav>
          <nav aria-label="Collections" className="px-4 pt-12 sm:px-6">
            <h2 className="mb-3 flex items-baseline justify-between text-fg-3">
              Collections
              <Link href="/new" className="text-[13px] transition-colors hover:text-fg">
                New this week →
              </Link>
            </h2>
            <ul className="flex flex-wrap gap-2">
              {COLLECTIONS.filter((c) => cardData.filter(c.match).length >= MIN_ITEMS).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={collectionPath(c.slug)}
                    className="inline-flex h-8 items-center rounded-md px-3 text-fg-2 shadow-[0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover hover:text-fg"
                  >
                    {c.h1.charAt(0).toUpperCase() + c.h1.slice(1)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </ArchiveShell>
      </main>
      <Footer />
    </>
  );
}
