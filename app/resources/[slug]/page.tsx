import type { Metadata } from "next";
import { notFound } from "next/navigation";
import siteMeta from "@/data/site-meta.json";
import snapshots from "@/data/snapshots.json";
import { resourcesWithSlugs, findBySlug, itemPath, alsoInFor } from "@/lib/server/items";
import { domainOf } from "@/lib/similar";
import { ItemPage, tagList, externalButton } from "@/components/seo/item-page";
import { Logo } from "@/components/directory/logo";
import { VerifiedMark } from "@/components/badge/verified-mark";
import { isVerified } from "@/lib/server/verified";
import { BadgeEmbed } from "@/components/badge/badge-embed";
import { SponsorSlot } from "@/components/sponsor/sponsor-slot";
import { Glow, SPOTLIGHT, Spark } from "@/components/site/spotlight";
import { JsonLd, abs, breadcrumbs, SITE_NAME } from "@/lib/seo";
import {
  alternativesFor,
  alternativesPath,
  hasAlternativesPage,
  priceLabel,
  categoryPath,
  clip,
  curatedSeo,
  firstSentence,
  isCategoryName,
  resourceDescription,
  resourceFaqs,
  resourceTitle,
} from "@/lib/resource-seo";
import {
  categoriesOf,
  isSocial,
  linkLabel,
  logoKey,
  primaryCategory,
  outboundHref,
  primaryHref,
  tagsOf,
  type UiCardData,
} from "@/types/resource";

type Meta = { title: string; description: string; headline: string; checked: string };
type Snap = { src: string; width: number; height: number };
const META = siteMeta as Record<string, Meta>;
const SNAPS = snapshots as Record<string, Snap>;

type Props = { params: Promise<{ slug: string }> };

/** Scraped marketing copy often carries emoji; the quote reads cleaner without them. */
const noEmoji = (s: string) => s.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, "").replace(/\s{2,}/g, " ").trim();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const all = await resourcesWithSlugs();
  const hit = all.find((x) => x.slug === slug);
  if (!hit) return { title: "Not found — UIArchives", robots: { index: false } };
  const r = hit.item;
  const path = itemPath.resources(slug);
  const snap = SNAPS[logoKey(r)];
  const alts = alternativesFor(hit, all).map((x) => x.item.title);
  const description = resourceDescription(r, slug, alts);
  return {
    // Google shows the site name above the title already; the suffix only costs title space.
    title: { absolute: resourceTitle(r, slug, alts.length) },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: resourceTitle(r, slug, alts.length),
      description,
      ...(snap ? { images: [{ url: snap.src, width: snap.width, height: snap.height, alt: `${r.title} website` }] } : {}),
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const all = await resourcesWithSlugs();
  const hit = all.find((x) => x.slug === slug);
  if (!hit) notFound();
  const r = hit.item;
  const key = logoKey(r);
  const also = (await alsoInFor("resources"))[domainOf(r.links?.website)] ?? [];
  const meta =
    (META[key] && { ...META[key] }) ??
    (r.headline || r.metaDescription
      ? { title: r.headline ?? "", description: r.metaDescription ?? "", headline: r.headline ?? "", checked: "" }
      : undefined);
  // A scraped headline that is only the brand name, or junk, says nothing; drop it.
  if (meta?.headline) {
    const h = meta.headline.trim();
    const brandOnly = h.toLowerCase().replace(/[^a-z0-9]/g, "") === r.title.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (brandOnly || new Set(h.replace(/\s/g, "").toLowerCase()).size < 5) meta.headline = "";
  }
  // Built-in entries have a landing-page snapshot; approved ones use the site's preview image.
  const snap = SNAPS[key] ?? (r.image ? { src: r.image, width: 1200, height: 630 } : undefined);
  const social = isSocial(r);
  const primary = primaryCategory(r);
  const cats = categoriesOf(r);
  // Drop scraped noise ("40,726 stars") from the visible tags.
  const tags = tagsOf(r).filter((t) => !(cats as string[]).includes(t) && !/\d[\d,.]*k?\s*stars?$/i.test(t));
  const href = primaryHref(r);
  const path = itemPath.resources(slug);
  const verified = await isVerified(path);

  const seo = curatedSeo(slug);
  const altList = alternativesFor(hit, all);
  const display = (x: { item: UiCardData; slug: string }) => curatedSeo(x.slug)?.name ?? x.item.title;
  const altNames = altList.map(display);
  const related = altList.map((x) => ({
    name: display(x),
    path: itemPath.resources(x.slug),
    meta: social
      ? linkLabel(x.item)
      : [priceLabel(x.item, x.slug), clip(firstSentence(x.item.description), 80)].filter(Boolean).join(" · "),
  }));
  const altPage = hasAlternativesPage(slug) ? alternativesPath(slug) : undefined;
  const price = social ? undefined : priceLabel(r, slug);
  // Only real tech names; free-form tags ("Stock Photos", "40,726 stars") don't answer "will it work with my stack?".
  const stack = tagsOf(r).filter((t) =>
    /^(react( native)?|next\.js|vue|svelte|solid(js)?|angular|tailwind css|shadcn\/ui|radix ui|motion|framer motion|gsap|css|javascript|typescript|figma|framer|webflow|webgl|three\.js|flutter|swiftui|ios|android)$/i.test(t),
  );
  // With a checked verdict, the price sits in the answer box instead of repeating in the facts.
  const verdict = !social && seo?.pricing && seo.priceShort ? seo.priceShort : undefined;
  const answer = verdict ? (
    <>
      <span className="font-medium">{verdict}.</span>{" "}
      {altPage ? (
        <a href={altPage} className="link font-medium">
          See the best {r.title} alternatives
        </a>
      ) : altList.length >= 2 ? (
        <a href="#alternatives" className="link font-medium">
          See {r.title} alternatives
        </a>
      ) : null}
    </>
  ) : undefined;
  const glance = social
    ? []
    : [
        ...(price && !verdict ? [{ label: "Price", value: seo?.pricing ? <a href="#faq" className="hover:text-fg">{seo.priceShort ?? price}</a> : price }] : []),
        ...(seo?.bestFor ? [{ label: "Best for", value: seo.bestFor }] : []),
        ...(stack.length ? [{ label: "Works with", value: stack.slice(0, 5).join(", ") }] : []),
        ...(altList.length >= 2
          ? [
              {
                label: "Alternatives",
                value: altPage ? (
                  <a href={altPage} className="link hover:text-fg">
                    {altNames.slice(0, 3).join(", ")} and more, compared
                  </a>
                ) : (
                  <a href="#alternatives" className="link hover:text-fg">
                    {altNames.slice(0, 3).join(", ")}
                  </a>
                ),
              },
            ]
          : []),
      ];
  const freeAlts = altList
    .filter((x) => /^free(, open source)?$/i.test(priceLabel(x.item, x.slug) ?? ""))
    .map(display);
  const faqs = resourceFaqs(r, slug, altNames, freeAlts, altList.filter((x) => priceLabel(x.item, x.slug)).length);
  const hub = isCategoryName(primary) ? { name: primary, href: categoryPath(primary) } : undefined;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: r.title,
      description: r.description,
      url: abs(path),
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: abs("/") },
      about: social
        ? { "@type": "Person", name: r.title, sameAs: [href] }
        : { "@type": "WebSite", name: r.title, url: href, ...(meta?.description ? { description: meta.description } : {}) },
      ...(snap ? { primaryImageOfPage: abs(snap.src) } : {}),
      ...(seo?.checked ? { dateModified: seo.checked } : meta?.checked ? { dateModified: meta.checked } : {}),
    },
    breadcrumbs([
      { name: SITE_NAME, path: "/" },
      { name: "Resources", path: "/" },
      ...(hub ? [{ name: hub.name, path: hub.href }] : []),
      { name: r.title, path },
    ]),
    // Offers only where the checked pricing line says it's free, and for software (not galleries or font sites).
    ...(!social && /^yes\b/i.test(seo?.pricing ?? "") && price && /^free(, open source)?$/i.test(price) && ["Components", "Frameworks", "Animation", "Dev Tools"].includes(primary)
      ? [
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: r.title,
            url: href,
            description: r.description,
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          },
        ]
      : []),
    ...(faqs.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <ItemPage
        section="resources"
        crumb={hub}
        title={r.title}
        titleMark={verified ? <VerifiedMark className="size-[18px]" /> : undefined}
        subtitle={`${primary} · ${linkLabel(r)}`}
        visual={<Logo resource={r} className="size-10" />}
        lead={seo?.whatIs ?? r.description}
        answer={answer}
        glance={glance}
        actions={
          <>
            {externalButton(outboundHref(r), social ? `Follow on X` : `Visit ${linkLabel(r)}`)}
            {!social && (
              <a href="#badge" className="press inline-flex h-8 items-center rounded-md px-3 text-fg-2 transition-colors hover:bg-hover hover:text-fg">
                Made {r.title}? Get your badge
              </a>
            )}
          </>
        }
        media={
          snap ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={snap.src}
              width={snap.width}
              height={snap.height}
              alt={`${r.title} website, landing page`}
              className={`block w-full rounded-lg shadow-[0_0_0_1px_var(--line)] ${
                SNAPS[key] ? "aspect-[16/10] object-cover object-top" : "h-auto" /* share image: whole, never cropped */
              }`}
            />
          ) : null
        }
        details={[
          { label: "Category", value: hub ? <a href={hub.href} className="link hover:text-fg">{primary}</a> : primary },
          ...(cats.length > 1 ? [{ label: "Also in", value: tagList(cats.filter((c) => c !== primary)) }] : []),
          ...(tags.length ? [{ label: "Tags", value: tagList(tags) }] : []),
          { label: social ? "X profile" : "Website", value: <a href={outboundHref(r)} target="_blank" rel="noopener" className="link hover:text-fg">{linkLabel(r)}</a> },
          ...(also.length ? [{ label: "Also on UIArchives", value: <>{also.map((a, i) => <span key={a.href}>{i > 0 && " · "}<a href={a.href} className="link hover:text-fg">{r.title} {a.label}</a></span>)}</> }] : []),
        ]}
        related={related}
        relatedTitle={social ? "More people to follow" : `${r.title} alternatives`}
      >
        {meta && (meta.headline || meta.description) && (
          <section className="mt-10">
            <h2 className="mb-3 text-fg-3">In their words</h2>
            <blockquote className="border-l-2 pl-4 text-[15px] leading-[1.75] text-fg-2">
              {meta.headline && <p className="font-medium text-fg">{noEmoji(meta.headline)}</p>}
              {meta.description && <p className={meta.headline ? "mt-1" : ""}>{noEmoji(meta.description)}</p>}
            </blockquote>
          </section>
        )}
        {altPage && (
          <p className="mt-10 text-[15px] text-fg-2">
            Choosing between them:{" "}
            <a href={altPage} className="link font-medium text-fg">
              Best {r.title} alternatives, compared by price and use case
            </a>
          </p>
        )}
        {seo?.guide && (
          <p className={`${altPage ? "mt-3" : "mt-10"} text-[15px] text-fg-2`}>
            Compare in depth:{" "}
            <a href={seo.guide.href} className="link font-medium text-fg">
              {seo.guide.title}
            </a>
          </p>
        )}
        {seo?.learn && seo.learn.length > 0 && (
          <section id="learn" className="mt-10 scroll-mt-20">
            <h2 className="mb-3 text-fg-3">{seo.learnTitle ?? `Learn ${seo.name ?? r.title} free`}</h2>
            <ol className="max-w-[62ch] list-decimal space-y-2 pl-5 text-[15px] leading-[1.75] text-fg-2">
              {seo.learn.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </section>
        )}
        {faqs.length > 0 && (
          <section id="faq" className="mt-10 scroll-mt-20">
            <h2 className="mb-3 text-fg-3">Questions</h2>
            <div className="border-t">
              {faqs.map((f) => (
                <div key={f.q} className="border-b py-4">
                  <h3 className="font-medium text-fg">{f.q}</h3>
                  <p className="mt-1.5 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{f.a}</p>
                </div>
              ))}
            </div>
            {seo?.checked && (
              <p className="mt-3 text-[13px] text-fg-3">
                Last checked {new Date(`${seo.checked}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}.
              </p>
            )}
          </section>
        )}
        <div className="mt-10">
          <SponsorSlot spot="page" rotate={path} />
        </div>
        {!social && (
          <section id="badge" className={`group mt-10 scroll-mt-20 p-5 sm:p-6 ${SPOTLIGHT}`}>
            <Glow />
            <h2 className="mb-2 flex items-center gap-2 font-medium text-[var(--tint)]">
              <Spark className="size-4" />
              Show you&apos;re featured on UIArchives
            </h2>
            <p className="mb-4 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">
              Made {r.title}? Add this badge to your site&apos;s footer to show it&apos;s featured. It&apos;s optional, and your listing stays the same either way.{" "}
              <a href="/badge" className="link hover:text-fg">About the badge</a>
            </p>
            <BadgeEmbed pageUrl={abs(path)} verify={{ path, verified }} />
          </section>
        )}
      </ItemPage>
    </>
  );
}
