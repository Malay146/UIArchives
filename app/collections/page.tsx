import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ArchiveShell } from "@/components/site/archive-shell";
import { Logo } from "@/components/directory/logo";
import { collectionItems } from "@/lib/server/items";
import { COLLECTIONS, MIN_ITEMS, collectionPath } from "@/lib/collections";
import { JsonLd, breadcrumbs, collectionPage, SITE_NAME } from "@/lib/seo";

const TITLE = "Curated Collections of UI Tools & Libraries";
const DESCRIPTION =
  "Short, hand-picked lists for specific jobs: shadcn/ui libraries, Tailwind components, React animation kits, SVG logo libraries and more.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/collections" },
  openGraph: { type: "website", url: "/collections", title: TITLE, description: DESCRIPTION },
};

export default async function Page() {
  const lists = (await Promise.all(COLLECTIONS.map(async (c) => ({ c, items: await collectionItems(c.match) })))).filter(
    (x) => x.items.length >= MIN_ITEMS,
  );

  return (
    <>
      <JsonLd
        data={[
          collectionPage({
            name: "Collections",
            description: DESCRIPTION,
            path: "/collections",
            items: lists.map(({ c }) => ({ name: c.h1, path: collectionPath(c.slug) })),
          }),
          breadcrumbs([
            { name: SITE_NAME, path: "/" },
            { name: "Collections", path: "/collections" },
          ]),
        ]}
      />
      <Header />
      <main>
        <ArchiveShell>
          <article className="max-w-[880px] px-4 pt-8 pb-20 sm:px-6 sm:pt-10">
            <h1 className="text-[22px] leading-tight font-medium tracking-[-0.02em] text-balance">Collections</h1>
            <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">
              Short lists for specific jobs, cut across the archive&apos;s categories. Each one is drawn from entries we&apos;ve opened and
              checked by hand.
            </p>

            <ul className="mt-8 border-t">
              {lists.map(({ c, items }) => (
                <li key={c.slug} className="border-b">
                  <Link href={collectionPath(c.slug)} className="group flex items-center gap-4 py-4 transition-colors hover:bg-hover sm:-mx-2 sm:px-2">
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium group-hover:underline group-hover:underline-offset-4">{c.h1}</span>
                      <span className="mt-0.5 block truncate text-[13px] text-fg-3">
                        {items.length} entries · {items.slice(0, 3).map((x) => x.item.title).join(", ")}
                      </span>
                    </span>
                    <span className="hidden shrink-0 -space-x-1.5 sm:flex" aria-hidden="true">
                      {items.slice(0, 4).map((x) => (
                        <Logo key={x.slug} resource={x.item} className="size-7 ring-2 ring-bg" />
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            <p className="mt-12 text-fg-2">
              See what was added lately on{" "}
              <Link href="/new" className="link text-fg">
                New this week
              </Link>
              .
            </p>
          </article>
        </ArchiveShell>
      </main>
      <Footer />
    </>
  );
}
