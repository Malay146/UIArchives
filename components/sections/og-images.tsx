"use client";

import { withSlugs } from "@/lib/slug";
import { useMemo } from "react";
import { CollectionView } from "@/components/collection/collection-view";
import { Tile } from "@/components/collection/tile";
import { CopyButton, PrimaryLink } from "@/components/collection/copy-button";
import { SheetRow, SheetSection, SheetTags } from "@/components/ui/sheet";
import { ArrowUpRightGlyph18 } from "@/components/icons";
import type { Facet } from "@/lib/use-collection";
import { OG_STYLES, type OgImage } from "@/data/collections/og-images";
import Link from "next/link";
import { MoreLikeThis } from "@/components/collection/more-like-this";
import { similar, shared, domainOf, type AlsoIn } from "@/lib/similar";
import { track } from "@/lib/analytics";

/** Same industry matters most; shared style and theme refine it. */
const likeness = (a: OgImage, b: OgImage) =>
  (a.industry === b.industry ? 3 : 0) + shared(a.style, b.style) + (a.theme === b.theme ? 1 : 0);

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

const facets: Facet<OgImage>[] = [
  { key: "style", label: "Style", get: (i) => i.style, order: [...OG_STYLES], exclusive: true },
];

const text = (i: OgImage) =>
  `${i.title} ${host(i.url)} ${i.industry} ${i.style.join(" ")} ${i.theme} ${i.pageTitle ?? ""} ${i.pageDescription ?? ""}`;

/** "1.91:1", or a named ratio when it's a common one. */
function ratioLabel(w: number, h: number) {
  const r = w / h;
  const named: [number, string][] = [[1.91, "1.91:1 (Open Graph)"], [2, "2:1"], [16 / 9, "16:9"], [4 / 3, "4:3"], [1, "1:1"]];
  const hit = named.find(([v]) => Math.abs(v - r) < 0.015);
  return hit ? hit[1] : `${r.toFixed(2)}:1`;
}

export function OgImages({ items, alsoIn = {} }: { items: OgImage[]; alsoIn?: AlsoIn }) {
  // Each item's own page (same slugs the server uses for /og-images/[slug]).
  const slugs = useMemo(() => new Map(withSlugs(items, (o) => o.title).map((x) => [x.item, x.slug])), [items]);
  return (
    <CollectionView
      href={(i) => `/og-images/${slugs.get(i)}`}
      items={items}
      facets={facets}
      text={text}
      getKey={(i) => i.id}
      noun={["image", "images"]}
      layout={{
        kind: "grid",
        columns: "grid-cols-1 md:grid-cols-2",
        caption: (i) => ({ title: i.title, link: { href: i.url, label: host(i.url) } }),
        tile: (i) => (
          <Tile
            media={
              // eslint-disable-next-line @next/next/no-img-element
              <img src={i.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
            }
          />
        ),
      }}
      empty={{
        title: "OG images are on their way.",
        body: "Hand-picked Open Graph cards — the image a link becomes when it's shared — filterable by style, theme and industry.",
      }}
      // The image takes the centre stage, as large as fits, at its own ratio.
      stage={(i) => (
        <div className="flex size-full items-center justify-center [container-type:size]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={i.image}
            alt={`Open Graph image for ${i.title}`}
            width={i.width}
            height={i.height}
            style={{ aspectRatio: `${i.width} / ${i.height}`, width: `min(100cqw, ${(100 * i.width) / i.height}cqh)` }}
            className="block rounded-xl bg-black object-cover shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_24px_80px_-20px_rgb(0_0_0/0.6)]"
          />
        </div>
      )}
      detail={(i, { all, open }) => (
        <article className="px-4 pt-6 pb-16 sm:px-6">
          <h2 id="sheet-title" className="text-[17px] font-medium tracking-[-0.01em]">{i.title}</h2>
          <p className="mt-1 text-fg-2">{host(i.url)}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <PrimaryLink href={i.url}>
              Visit website <ArrowUpRightGlyph18 aria-hidden="true" className="size-3" />
            </PrimaryLink>
            <CopyButton value={new URL(i.image, "https://uiarchives.com").href} label="Copy image URL" />
          </div>

          <SheetSection title="Details">
            <dl className="border-t">
              <SheetRow label="Website">
                <a href={i.url} target="_blank" rel="noopener noreferrer" className="link underline-offset-4 transition-colors hover:text-fg hover:underline">
                  {host(i.url)}
                </a>
              </SheetRow>
              {i.pageTitle && <SheetRow label="Shared title">{i.pageTitle}</SheetRow>}
              {i.pageDescription && <SheetRow label="Shared description">{i.pageDescription}</SheetRow>}
              <SheetRow label="Resolution">{i.width} × {i.height}</SheetRow>
              <SheetRow label="Ratio">{ratioLabel(i.width, i.height)}</SheetRow>
              <SheetRow label="Style"><SheetTags tags={i.style} /></SheetRow>
              <SheetRow label="Theme">{i.theme}</SheetRow>
              <SheetRow label="Industry">{i.industry}</SheetRow>
              {(alsoIn[domainOf(i.url)] ?? []).length > 0 && (
                <SheetRow label="Also on UIArchives">
                  <span className="flex flex-wrap justify-end gap-x-3">
                    {alsoIn[domainOf(i.url)].map((a) => (
                      <Link
                        key={a.href}
                        href={a.href}
                        onClick={() => track("related_clicked", { from: "og-images", to: a.href, kind: "also_in" })}
                        className="link text-fg"
                      >
                        {a.label}
                      </Link>
                    ))}
                  </span>
                </SheetRow>
              )}
            </dl>
          </SheetSection>

          <MoreLikeThis
            items={similar(i, all, likeness, 4)}
            getKey={(x) => x.id}
            open={open}
            render={(x) => (
              <Tile
                title={x.title}
                meta={host(x.url)}
                media={
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={x.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
                }
              />
            )}
          />
        </article>
      )}
    />
  );
}
