import type { Metadata } from "next";
import { notFound } from "next/navigation";
import siteMeta from "@/data/site-meta.json";
import snapshots from "@/data/snapshots.json";
import { resourcesWithSlugs, findBySlug, itemPath } from "@/lib/server/items";
import { ItemPage, tagList, externalButton } from "@/components/seo/item-page";
import { Logo } from "@/components/directory/logo";
import { JsonLd, abs, breadcrumbs, SITE_NAME } from "@/lib/seo";
import {
  alternativesFor,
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

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const all = await resourcesWithSlugs();
  const hit = all.find((x) => x.slug === slug);
  if (!hit) return { title: "Not found — UIArchives", robots: { index: false } };
  const r = hit.item;
  const path = itemPath.resources(slug);
  const snap = SNAPS[logoKey(r)];
  const alts = alternativesFor(hit, all).map((x) => x.item.title);
  return {
    title: resourceTitle(r, slug, alts.length),
    description: resourceDescription(r, slug, alts),
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: resourceTitle(r, slug, alts.length),
      description: clip(r.description, 200),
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
  const meta =
    META[key] ??
    (r.headline || r.metaDescription
      ? { title: r.headline ?? "", description: r.metaDescription ?? "", headline: r.headline ?? "", checked: "" }
      : undefined);
  // Built-in entries have a landing-page snapshot; approved ones use the site's preview image.
  const snap = SNAPS[key] ?? (r.image ? { src: r.image, width: 1200, height: 630 } : undefined);
  const social = isSocial(r);
  const primary = primaryCategory(r);
  const cats = categoriesOf(r);
  const tags = tagsOf(r).filter((t) => !(cats as string[]).includes(t));
  const href = primaryHref(r);
  const path = itemPath.resources(slug);

  const seo = curatedSeo(slug);
  const altList = alternativesFor(hit, all);
  const altNames = altList.map((x) => x.item.title);
  const related = altList.map((x) => ({
    name: x.item.title,
    path: itemPath.resources(x.slug),
    meta: social ? linkLabel(x.item) : clip(firstSentence(x.item.description), 90),
  }));
  const faqs = resourceFaqs(r, slug, altNames);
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
        subtitle={`${primary} · ${linkLabel(r)}`}
        visual={<Logo resource={r} className="size-10" />}
        lead={seo?.whatIs ?? r.description}
        actions={externalButton(outboundHref(r), social ? `Follow on X` : `Visit ${linkLabel(r)}`)}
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
        ]}
        related={related}
        relatedTitle={social ? "More people to follow" : `${r.title} alternatives`}
      >
        {meta && (meta.headline || meta.description) && (
          <section className="mt-10">
            <h2 className="mb-3 text-fg-3">In their words</h2>
            <blockquote className="border-l-2 pl-4 text-[15px] leading-[1.75] text-fg-2">
              {meta.headline && <p className="font-medium text-fg">{meta.headline}</p>}
              {meta.description && <p className={meta.headline ? "mt-1" : ""}>{meta.description}</p>}
            </blockquote>
          </section>
        )}
        {seo?.guide && (
          <p className="mt-10 text-[15px] text-fg-2">
            Compare in depth:{" "}
            <a href={seo.guide.href} className="link font-medium text-fg">
              {seo.guide.title}
            </a>
          </p>
        )}
        {faqs.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-fg-3">Questions</h2>
            <div className="border-t">
              {faqs.map((f) => (
                <div key={f.q} className="border-b py-4">
                  <h3 className="font-medium text-fg">{f.q}</h3>
                  <p className="mt-1.5 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{f.a}</p>
                </div>
              ))}
            </div>
            {seo?.checked && <p className="mt-3 text-[13px] text-fg-3">Last checked {seo.checked}.</p>}
          </section>
        )}
      </ItemPage>
    </>
  );
}
