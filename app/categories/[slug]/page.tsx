import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ArchiveShell } from "@/components/site/archive-shell";
import { Logo } from "@/components/directory/logo";
import { ArrowUpRightGlyph18 } from "@/components/icons";
import { resourcesWithSlugs, itemPath } from "@/lib/server/items";
import { JsonLd, breadcrumbs, collectionPage, SITE_NAME } from "@/lib/seo";
import { HUBS, YEAR, categoryFromSlug, categoryPath, categorySlug, clip, curatedSeo, firstSentence } from "@/lib/resource-seo";
import { CATEGORIES, categoriesOf, linkLabel, outboundHref, primaryCategory, type Category } from "@/types/resource";
import { COLLECTIONS, MIN_ITEMS, collectionPath } from "@/lib/collections";

type Props = { params: Promise<{ slug: string }> };

/** Resources in a category: those whose primary category it is first, then the rest. */
async function itemsIn(cat: Category) {
  const all = await resourcesWithSlugs();
  const inCat = all.filter((x) => (categoriesOf(x.item) as string[]).includes(cat));
  return [...inCat.filter((x) => primaryCategory(x.item) === cat), ...inCat.filter((x) => primaryCategory(x.item) !== cat)];
}

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: categorySlug(c) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cat = categoryFromSlug((await params).slug);
  if (!cat) return { title: "Not found — UIArchives", robots: { index: false } };
  const hub = HUBS[cat];
  const items = await itemsIn(cat);
  const path = categoryPath(cat);
  return {
    title: { absolute: hub.title },
    description: hub.description,
    alternates: { canonical: path },
    // A category with too few entries is thin; keep it out of the index until it grows.
    ...(items.length < 4 ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: "website", url: path, title: hub.title, description: hub.description },
  };
}

export default async function Page({ params }: Props) {
  const cat = categoryFromSlug((await params).slug);
  if (!cat) notFound();
  const hub = HUBS[cat];
  const items = await itemsIn(cat);
  const path = categoryPath(cat);
  const top = items.slice(0, 5).map((x) => x.item.title);
  const free = items.filter((x) => /^yes\b/i.test(curatedSeo(x.slug)?.pricing ?? "")).map((x) => x.item.title);
  const others = CATEGORIES.filter((c) => c !== cat);
  const all = await resourcesWithSlugs();
  const lists = COLLECTIONS.filter((c) => c.category === cat && all.filter((x) => c.match(x.item)).length >= MIN_ITEMS);

  const faqs = [
    {
      q: `What are the best ${cat === "Socials" ? "design accounts to follow" : cat.toLowerCase()} in ${YEAR}?`,
      a: `Our hand-picked list includes ${top.join(", ")}${items.length > top.length ? ` and ${items.length - top.length} more` : ""}. Every entry is opened and checked by hand before it's added.`,
    },
    ...(free.length >= 2
      ? [{ q: `Which of these are free?`, a: `${free.join(", ")} are free to use. Several others have a free tier with paid extras — each resource page notes what's free.` }]
      : []),
    ...(hub.faqs ?? []),
  ];
  const compare = (hub.compare ?? []).flatMap((c) => {
    const hit = all.find((x) => x.slug === c.slug);
    return hit ? [{ ...c, name: hit.item.title }] : [];
  });

  const jsonLd = [
    collectionPage({
      name: hub.h1,
      description: hub.description,
      path,
      items: items.map((x) => ({ name: x.item.title, path: itemPath.resources(x.slug) })),
    }),
    breadcrumbs([
      { name: SITE_NAME, path: "/" },
      { name: "Resources", path: "/" },
      { name: cat, path },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <Header />
      <main>
        <ArchiveShell active="resources">
          <article className="max-w-[880px] px-4 pt-8 pb-20 sm:px-6 sm:pt-10">
            <nav aria-label="Breadcrumb" className="text-[13px] text-fg-3">
              <ol className="flex flex-wrap items-center gap-x-1.5">
                <li>
                  <Link href="/" className="transition-colors hover:text-fg">
                    UIArchives
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/" className="transition-colors hover:text-fg">
                    Resources
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-fg-2">
                  {cat}
                </li>
              </ol>
            </nav>

            <h1 className="mt-8 text-[22px] leading-tight font-medium tracking-[-0.02em] text-balance">{hub.h1}</h1>
            <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{hub.intro}</p>
            {hub.guides && (
              <p className="mt-3 max-w-[62ch] text-[15px] text-fg-2">
                Guides:{" "}
                {hub.guides.map((g, i) => (
                  <span key={g.href}>
                    {i > 0 && " · "}
                    <Link href={g.href} className="link font-medium text-fg">
                      {g.title}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            <p className="mt-3 text-[13px] text-fg-3">
              {items.length} hand-picked {items.length === 1 ? "entry" : "entries"} · updated {new Date().toLocaleString("en-US", { month: "long", year: "numeric" })}
            </p>

            <ol className="mt-8 border-t">
              {items.map((x, i) => {
                const r = x.item;
                return (
                  <li key={x.slug} className="flex items-start gap-4 border-b py-4">
                    <span className="w-6 shrink-0 pt-0.5 text-right text-[13px] text-fg-3 tabular-nums">{i + 1}</span>
                    <Logo resource={r} className="size-8 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-medium">
                        <Link href={itemPath.resources(x.slug)} className="link hover:text-fg">
                          {r.title}
                        </Link>
                      </h2>
                      <p className="mt-1 max-w-[62ch] text-fg-2 text-pretty">{clip(firstSentence(r.description), 200)}</p>
                    </div>
                    <a
                      href={outboundHref(r)}
                      target="_blank"
                      rel="noopener"
                      aria-label={`Visit ${r.title}`}
                      className="hidden shrink-0 items-center gap-1 pt-0.5 text-[13px] text-fg-3 transition-colors hover:text-fg sm:inline-flex"
                    >
                      {linkLabel(r)} <ArrowUpRightGlyph18 aria-hidden="true" className="size-3" />
                    </a>
                  </li>
                );
              })}
            </ol>

            {hub.howToChoose && (
              <section className="mt-12">
                <h2 className="text-[17px] font-medium text-fg">How to choose</h2>
                <div className="mt-3 flex max-w-[62ch] flex-col gap-3 text-[15px] leading-[1.75] text-fg-2 text-pretty">
                  {hub.howToChoose.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            )}

            {compare.length > 0 && (
              <section className="mt-12">
                <h2 className="mb-3 text-fg-3">At a glance</h2>
                <div className="overflow-x-auto rounded-lg shadow-[0_0_0_1px_var(--line)]">
                  <table className="w-full min-w-[560px] text-left text-[14px]">
                    <thead>
                      <tr className="border-b text-[13px] text-fg-3">
                        <th scope="col" className="px-4 py-2.5 font-normal">Library</th>
                        <th scope="col" className="px-4 py-2.5 font-normal">Best for</th>
                        <th scope="col" className="px-4 py-2.5 font-normal">Price</th>
                        <th scope="col" className="px-4 py-2.5 font-normal">Works with</th>
                      </tr>
                    </thead>
                    <tbody>
                      {compare.map((c) => (
                        <tr key={c.slug} className="border-b last:border-b-0">
                          <th scope="row" className="px-4 py-2.5 font-medium">
                            <Link href={itemPath.resources(c.slug)} className="link hover:text-fg">
                              {c.name}
                            </Link>
                          </th>
                          <td className="px-4 py-2.5 text-fg-2">{c.bestFor}</td>
                          <td className="px-4 py-2.5 text-fg-2">{c.price}</td>
                          <td className="px-4 py-2.5 text-fg-2">{c.stack}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <section className="mt-12">
              <h2 className="mb-3 text-fg-3">Questions</h2>
              <div className="border-t">
                {faqs.map((f) => (
                  <div key={f.q} className="border-b py-4">
                    <h3 className="font-medium text-fg">{f.q}</h3>
                    <p className="mt-1.5 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            {lists.length > 0 && (
              <nav aria-label="Collections" className="mt-12">
                <h2 className="mb-3 text-fg-3">Narrower lists</h2>
                <ul className="border-t">
                  {lists.map((c) => (
                    <li key={c.slug} className="border-b">
                      <Link href={collectionPath(c.slug)} className="flex items-center justify-between gap-4 py-3 transition-colors hover:text-fg">
                        <span className="font-medium">{c.h1.charAt(0).toUpperCase() + c.h1.slice(1)}</span>
                        <span aria-hidden="true" className="text-fg-3">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <nav aria-label="Other categories" className="mt-12">
              <h2 className="mb-3 text-fg-3">More categories</h2>
              <ul className="flex flex-wrap gap-2">
                {others.map((c) => (
                  <li key={c}>
                    <Link
                      href={categoryPath(c)}
                      className="inline-flex h-8 items-center rounded-md px-3 text-fg-2 shadow-[0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover hover:text-fg"
                    >
                      {c}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </article>
        </ArchiveShell>
      </main>
      <Footer />
    </>
  );
}
