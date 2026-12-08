import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ArchiveShell } from "@/components/site/archive-shell";
import { Logo } from "@/components/directory/logo";
import { ArrowUpRightGlyph18 } from "@/components/icons";
import { collectionItems, itemPath } from "@/lib/server/items";
import { COLLECTIONS, MIN_ITEMS, collectionPath, findCollection } from "@/lib/collections";
import { YEAR, categoryPath, clip, firstSentence } from "@/lib/resource-seo";
import { JsonLd, breadcrumbs, collectionPage, SITE_NAME } from "@/lib/seo";
import { linkLabel, outboundHref } from "@/types/resource";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = findCollection((await params).slug);
  if (!c) return { title: "Not found", robots: { index: false } };
  const items = await collectionItems(c.match);
  const path = collectionPath(c.slug);
  return {
    title: c.title,
    description: c.description,
    alternates: { canonical: path },
    // Too few entries is a thin page: keep it out of the index until it grows.
    ...(items.length < MIN_ITEMS ? { robots: { index: false, follow: true } } : {}),
    openGraph: { type: "website", url: path, title: c.title, description: c.description },
  };
}

export default async function Page({ params }: Props) {
  const c = findCollection((await params).slug);
  if (!c) notFound();
  const items = await collectionItems(c.match);
  const path = collectionPath(c.slug);
  const top = items.slice(0, 5).map((x) => x.item.title);
  const everything = await collectionItems(() => true);
  const others = COLLECTIONS.filter((x) => x.slug !== c.slug && everything.filter((r) => x.match(r.item)).length >= MIN_ITEMS);

  const faqs = [
    {
      q: `What are the best ${c.h1.charAt(0).toLowerCase()}${c.h1.slice(1)} in ${YEAR}?`,
      a: `Our hand-picked list includes ${top.join(", ")}${items.length > top.length ? ` and ${items.length - top.length} more` : ""}. Every entry is opened and checked by hand before it's added.`,
    },
    { q: "How do I choose between them?", a: c.choosing },
  ];

  return (
    <>
      <JsonLd
        data={[
          collectionPage({ name: c.h1, description: c.description, path, items: items.map((x) => ({ name: x.item.title, path: itemPath.resources(x.slug) })) }),
          breadcrumbs([
            { name: SITE_NAME, path: "/" },
            { name: "Collections", path: "/collections" },
            { name: c.h1, path },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]}
      />
      <Header />
      <main>
        <ArchiveShell>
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
                  <Link href="/collections" className="transition-colors hover:text-fg">
                    Collections
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="truncate text-fg-2">
                  {c.h1}
                </li>
              </ol>
            </nav>

            <h1 className="mt-8 text-[22px] leading-tight font-medium tracking-[-0.02em] text-balance">{c.h1}</h1>
            <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{c.intro}</p>
            {c.guides && (
              <p className="mt-3 max-w-[62ch] text-[15px] text-fg-2">
                Guides:{" "}
                {c.guides.map((g, i) => (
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
              {items.length} hand-picked {items.length === 1 ? "entry" : "entries"} · part of{" "}
              <Link href={categoryPath(c.category)} className="link hover:text-fg">
                {c.category}
              </Link>
            </p>

            <ol className="mt-8 border-t">
              {items.map((x, i) => (
                <li key={x.slug} className="flex items-start gap-4 border-b py-4">
                  <span className="w-6 shrink-0 pt-0.5 text-right text-[13px] text-fg-3 tabular-nums">{i + 1}</span>
                  <Logo resource={x.item} className="size-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-medium">
                      <Link href={itemPath.resources(x.slug)} className="link hover:text-fg">
                        {x.item.title}
                      </Link>
                    </h2>
                    <p className="mt-1 max-w-[62ch] text-fg-2 text-pretty">{clip(firstSentence(x.item.description), 200)}</p>
                  </div>
                  <a
                    href={outboundHref(x.item)}
                    target="_blank"
                    rel="noopener"
                    aria-label={`Visit ${x.item.title}`}
                    className="hidden shrink-0 items-center gap-1 pt-0.5 text-[13px] text-fg-3 transition-colors hover:text-fg sm:inline-flex"
                  >
                    {linkLabel(x.item)} <ArrowUpRightGlyph18 aria-hidden="true" className="size-3" />
                  </a>
                </li>
              ))}
            </ol>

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

            <nav aria-label="Other collections" className="mt-12">
              <h2 className="mb-3 text-fg-3">More collections</h2>
              <ul className="flex flex-wrap gap-2">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={collectionPath(o.slug)}
                      className="inline-flex h-8 items-center rounded-md px-3 text-fg-2 shadow-[0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover hover:text-fg"
                    >
                      {o.h1.charAt(0).toUpperCase() + o.h1.slice(1)}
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
