import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ItemPage, tagList, externalButton } from "@/components/seo/item-page";
import { Logo } from "@/components/directory/logo";
import { VerifiedMark } from "@/components/badge/verified-mark";
import { isVerified } from "@/lib/server/verified";
import { BadgeEmbed } from "@/components/badge/badge-embed";
import { FeaturedTag } from "@/components/launches/launch-card";
import { SponsorSlot } from "@/components/sponsor/sponsor-slot";
import { Glow, SPOTLIGHT, Spark } from "@/components/site/spotlight";
import { publicLaunches } from "@/lib/server/launches";
import { JsonLd, abs, breadcrumbs, SITE_NAME } from "@/lib/seo";
import { dayLabel, today } from "@/lib/launch-rules";
import { domainOf } from "@/lib/similar";

type Props = { params: Promise<{ slug: string }> };

async function find(slug: string) {
  const all = await publicLaunches();
  const launch = all.find((l) => l.slug === slug);
  return launch ? { launch, all } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hit = await find(slug);
  if (!hit) return { title: "Not found — UIArchives", robots: { index: false } };
  const l = hit.launch;
  const title = `${l.title} — ${l.tagline}`;
  return {
    title: { absolute: title.length > 65 ? `${l.title}: launched on UIArchives` : title },
    description: (l.description || l.tagline).slice(0, 160),
    alternates: { canonical: `/launches/${l.slug}` },
    openGraph: { type: "article", url: `/launches/${l.slug}`, title, description: l.tagline, ...(l.image ? { images: [{ url: l.image }] } : {}) },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const hit = await find(slug);
  if (!hit) notFound();
  const { launch: l, all } = hit;
  const path = `/launches/${l.slug}`;
  const verified = await isVerified(path);
  const site = domainOf(l.url);
  const href = `${l.url}${l.url.includes("?") ? "&" : "?"}ref=uiarchives`;
  const when = l.day
    ? l.day > today()
      ? `Launches ${dayLabel(l.day, { weekday: "long", month: "long", day: "numeric" })}`
      : `Launched ${dayLabel(l.day, { month: "long", day: "numeric", year: "numeric" })}`
    : "Listed on UIArchives";
  const related = all
    .filter((x) => x.slug !== l.slug && x.category === l.category)
    .slice(0, 6)
    .map((x) => ({ name: x.title, path: `/launches/${x.slug}`, meta: x.tagline }));

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: l.title,
            description: l.description || l.tagline,
            url: abs(path),
            isPartOf: { "@type": "WebSite", name: SITE_NAME, url: abs("/") },
            about: { "@type": "SoftwareApplication", name: l.title, url: l.url, applicationCategory: "DeveloperApplication", description: l.tagline },
          },
          breadcrumbs([
            { name: SITE_NAME, path: "/" },
            { name: "Launches", path: "/launches" },
            { name: l.title, path },
          ]),
        ]}
      />
      <ItemPage
        section="launches"
        title={l.title}
        titleMark={verified ? <VerifiedMark className="size-[18px]" /> : undefined}
        subtitle={
          <span className="tint-launches inline-flex flex-wrap items-center gap-2">
            {l.tagline}
            {l.featured && <FeaturedTag />}
          </span>
        }
        visual={<Logo resource={{ title: l.title, logo: l.logo }} className="size-10" />}
        lead={l.description}
        glance={[
          { label: "When", value: when },
          ...(l.maker ? [{ label: "Maker", value: <a href={`https://x.com/${l.maker}`} target="_blank" rel="noopener" className="link hover:text-fg">@{l.maker}</a> }] : []),
        ]}
        actions={
          <>
            {externalButton(href, `Visit ${site}`, true, l.rel)}
            <a href="#badge" className="press inline-flex h-8 items-center rounded-md px-3 text-fg-2 transition-colors hover:bg-hover hover:text-fg">
              Made {l.title}? Get your badge
            </a>
          </>
        }
        media={
          l.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={l.image} alt={`${l.title} preview`} className="block h-auto w-full rounded-lg shadow-[0_0_0_1px_var(--line)]" />
          ) : null
        }
        details={[
          { label: "Category", value: l.category },
          ...(l.tags.length ? [{ label: "Tags", value: tagList(l.tags) }] : []),
          { label: "Website", value: <a href={href} target="_blank" rel={l.rel} className="link hover:text-fg">{site}</a> },
        ]}
        related={related}
        relatedTitle={`More ${l.category.toLowerCase()} launches`}
      >
        <div className="mt-10">
          <SponsorSlot spot="page" rotate={path} />
        </div>
        <section id="badge" className={`group mt-10 scroll-mt-20 p-5 sm:p-6 ${SPOTLIGHT}`}>
          <Glow />
            <h2 className="mb-2 flex items-center gap-2 font-medium text-[var(--tint)]">
              <Spark className="size-4" />
              Show your launch on your site
            </h2>
          <p className="mb-4 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">
            Made {l.title}? Add this badge to your site&apos;s footer so visitors can find your launch.{" "}
            <a href="/badge" className="link hover:text-fg">About the badge</a>
          </p>
          <BadgeEmbed pageUrl={abs(path)} verify={{ path, verified }} />
        </section>
      </ItemPage>
    </>
  );
}
