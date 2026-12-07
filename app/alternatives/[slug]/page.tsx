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
import { alternativesPath, curatedSeo, priceLabel } from "@/lib/resource-seo";
import { hostOf, linkLabel, outboundHref } from "@/types/resource";
import { slugify } from "@/lib/slug";
import ALTERNATIVES, { bestForInline } from "@/data/alternatives";

type Props = { params: Promise<{ slug: string }> };

/** Same ?ref=uiarchives tag every outbound resource link carries. */
const withRef = (href: string) => {
  const u = new URL(href);
  if (!u.searchParams.has("ref")) u.searchParams.set("ref", "uiarchives");
  return u.toString();
};

const andList = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

type Resolved = {
  key: string;
  name: string;
  why: string;
  bestFor: string;
  price?: string;
  /** Our page for it, when it's in the archive. */
  path?: string;
  href: string;
  host: string;
  logo: { title: string; logo?: string };
};

/** The target and its picks, resolved against the live archive (archive picks that left it are dropped). */
async function load(slug: string) {
  const page = ALTERNATIVES[slug];
  if (!page) return null;
  const all = await resourcesWithSlugs();
  const target = all.find((x) => x.slug === slug);
  if (!target) return null;
  const picks: Resolved[] = page.picks.flatMap((p): Resolved[] => {
    if (p.slug === undefined)
      return [{ key: slugify(p.name), name: p.name, why: p.why, bestFor: p.bestFor, price: p.price, href: withRef(p.href), host: hostOf(p.href), logo: { title: p.name } }];
    const hit = all.find((x) => x.slug === p.slug);
    if (!hit) return [];
    return [
      {
        key: hit.slug,
        name: curatedSeo(hit.slug)?.name ?? hit.item.title,
        why: p.why,
        bestFor: p.bestFor,
        price: priceLabel(hit.item, hit.slug),
        path: itemPath.resources(hit.slug),
        href: outboundHref(hit.item),
        host: linkLabel(hit.item),
        logo: hit.item,
      },
    ];
  });
  const title = page.title.replace("{n}", String(picks.length));
  return { page, title, target, picks };
}

export async function generateStaticParams() {
  return Object.keys(ALTERNATIVES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) return { title: "Not found — UIArchives", robots: { index: false } };
  const path = alternativesPath(slug);
  return {
    title: { absolute: data.title },
    description: data.page.description,
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, title: data.title, description: data.page.description },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const data = await load(slug);
  if (!data) notFound();
  const { page, title, target, picks } = data;
  const name = curatedSeo(slug)?.name ?? target.item.title;
  const path = alternativesPath(slug);
  const targetPrice = curatedSeo(slug)?.pricing;
  const checked = new Date(`${page.checked}T00:00:00Z`).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  const free = picks.filter((p) => /^free/i.test(p.price ?? "") && !/\+|paid/i.test(p.price ?? ""));
  const faqs = [
    {
      q: `What is the best alternative to ${name}?`,
      a: `Our top pick is ${picks[0].name}. ${picks[0].why}${picks[1] ? ` The runner-up is ${picks[1].name} (best for: ${bestForInline(picks[1].bestFor)}).` : ""}`,
    },
    ...(free.length >= 2
      ? [{ q: `Are there free alternatives to ${name}?`, a: `Yes. ${andList(free.map((p) => p.name))} are free to use.` }]
      : []),
    ...(targetPrice ? [{ q: `Is ${name} free?`, a: targetPrice }] : []),
  ];

  const jsonLd = [
    collectionPage({
      name: title,
      description: page.description,
      path,
      items: picks.map((p) => ({ name: p.name, path: p.path ?? p.href })),
    }),
    breadcrumbs([
      { name: SITE_NAME, path: "/" },
      { name: "Resources", path: "/" },
      { name, path: itemPath.resources(slug) },
      { name: "Alternatives", path },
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
                  <Link href={itemPath.resources(slug)} className="transition-colors hover:text-fg">
                    {name}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-fg-2">
                  Alternatives
                </li>
              </ol>
            </nav>

            <h1 className="mt-8 text-[22px] leading-tight font-medium tracking-[-0.02em] text-balance">
              {picks.length} best {name} alternatives
            </h1>
            {/* Verdict first: the top three picks and what each is best for, before the longer intro. */}
            <p className="mt-4 max-w-[62ch] rounded-lg bg-hover px-4 py-3 text-[15px] leading-[1.6] text-fg text-pretty">
              <span className="font-medium">Short answer:</span>{" "}
              {picks.slice(0, 3).map((p, i) => (
                <span key={p.key}>
                  {i > 0 && (i === Math.min(picks.length, 3) - 1 ? " and " : ", ")}
                  <a href={`#${p.key}`} className="link font-medium">
                    {p.name}
                  </a>{" "}
                  for {bestForInline(p.bestFor)}
                </span>
              ))}
              .
            </p>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{page.intro}</p>
            <p className="mt-3 text-[13px] text-fg-3">
              Each one opened and checked by hand · updated {checked}
            </p>

            {/* Answer first: the whole comparison in one glance. */}
            <section className="mt-8">
              <h2 className="mb-3 text-fg-3">At a glance</h2>
              <div className="overflow-x-auto rounded-lg shadow-[0_0_0_1px_var(--line)]">
                <table className="w-full text-left text-[14px]">
                  <thead className="text-[13px] text-fg-3">
                    <tr className="border-b">
                      <th scope="col" className="px-4 py-2.5 font-normal">Library</th>
                      <th scope="col" className="px-4 py-2.5 font-normal">Price</th>
                      <th scope="col" className="hidden px-4 py-2.5 font-normal sm:table-cell">Best for</th>
                    </tr>
                  </thead>
                  <tbody>
                    {picks.map((p) => (
                      <tr key={p.key} className="border-b">
                        <th scope="row" className="px-4 py-2.5 font-medium">
                          <a href={`#${p.key}`} className="link hover:text-fg">
                            {p.name}
                          </a>
                          <span className="mt-0.5 block text-[13px] font-normal text-fg-3 sm:hidden">{p.bestFor}</span>
                        </th>
                        <td className="px-4 py-2.5 text-fg-2">{p.price ?? "See site"}</td>
                        <td className="hidden px-4 py-2.5 text-fg-2 sm:table-cell">{p.bestFor}</td>
                      </tr>
                    ))}
                    <tr>
                      <th scope="row" className="px-4 py-2.5 font-normal text-fg-3">
                        {name} (for reference)
                      </th>
                      <td className="px-4 py-2.5 text-fg-3">{priceLabel(target.item, slug) ?? "See site"}</td>
                      <td className="hidden px-4 py-2.5 text-fg-3 sm:table-cell">
                        <Link href={itemPath.resources(slug)} className="link hover:text-fg">
                          About {name}
                        </Link>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <ol className="mt-10 border-t">
              {picks.map((p, i) => (
                <li key={p.key} id={p.key} className="flex scroll-mt-20 items-start gap-4 border-b py-5">
                  <span className="w-6 shrink-0 pt-0.5 text-right text-[13px] text-fg-3 tabular-nums">{i + 1}</span>
                  <Logo resource={p.logo} className="size-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-medium">
                      {p.path ? (
                        <Link href={p.path} className="link hover:text-fg">
                          {p.name}
                        </Link>
                      ) : (
                        p.name
                      )}
                      <span className="ml-2 text-[13px] font-normal text-fg-3">{p.bestFor}</span>
                    </h2>
                    <p className="mt-1 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{p.why}</p>
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-fg-3">
                      <span>{p.price ?? "Pricing: see site"}</span>
                      <a href={p.href} target="_blank" rel="noopener" className="inline-flex items-center gap-1 transition-colors hover:text-fg">
                        {p.host} <ArrowUpRightGlyph18 aria-hidden="true" className="size-3" />
                      </a>
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <section className="mt-12">
              <h2 className="mb-3 text-fg-3">How to choose</h2>
              <ul className="max-w-[62ch] list-disc space-y-2 pl-5 text-[15px] leading-[1.75] text-fg-2">
                {page.howToChoose.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </section>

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

            <nav aria-label="Other comparisons" className="mt-12">
              <h2 className="mb-3 text-fg-3">More alternatives</h2>
              <ul className="flex flex-wrap gap-2">
                {Object.keys(ALTERNATIVES)
                  .filter((s) => s !== slug)
                  .map((s) => (
                    <li key={s}>
                      <Link
                        href={alternativesPath(s)}
                        className="inline-flex h-8 items-center rounded-md px-3 text-fg-2 shadow-[0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover hover:text-fg"
                      >
                        {ALTERNATIVES[s].title.replace(/^\{n\} Best /, "").replace(/ Alternatives.*$/, "")} alternatives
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
