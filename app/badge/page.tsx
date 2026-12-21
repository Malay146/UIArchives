import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { BadgeFinder, type BadgeListing } from "@/components/badge/badge-finder";
import { PlanTeaser } from "@/components/launches/plan-teaser";
import { publicLaunches } from "@/lib/server/launches";
import { verifiedPaths } from "@/lib/server/verified";
import { JsonLd, breadcrumbs } from "@/lib/seo";
import { itemPath, resourcesWithSlugs } from "@/lib/server/items";
import { domainOf } from "@/lib/similar";
import { isSocial } from "@/types/resource";

export const metadata: Metadata = {
  title: "Featured on UIArchives badge — add it to your site",
  description:
    "Your resource is featured on UIArchives? Add the free Featured on UIArchives badge to your site's footer. Light and dark versions, copy-paste HTML.",
  alternates: { canonical: "/badge" },
  openGraph: { url: "/badge", title: "The Featured on UIArchives badge" },
};

const FAQS = [
  {
    q: "Do I need the badge to stay listed?",
    a: "No. Resource listings get a followed link with or without the badge. Launches get a followed link from their day: Just list it needs no badge, and a free launch keeps its followed link while the badge is on the maker's site.",
  },
  {
    q: "Where does the badge link to?",
    a: "To your product's own page on UIArchives, once you pick it above. The same code is at the bottom of your page too. Keep that link as it is: it's how we verify the badge is yours.",
  },
  {
    q: "What does Verified mean?",
    a: "Once the badge is on your site, press Verify. We check that your site links to your page on UIArchives with a followed link, which only the site's owner can add. Your listing then shows a Verified mark. We re-check weekly: if the badge comes down the mark lapses, and it comes back when the badge is found again. Your listing and link stay either way.",
  },
  {
    q: "Where should I put it?",
    a: "Your footer is the usual place, because it shows on every page. An about or press page works too. Keep it visible and keep the link as it is.",
  },
  {
    q: "Can I change its size?",
    a: "Yes. Change the width and height together so it keeps its shape. It's an SVG, so it stays sharp at any size.",
  },
  {
    q: "My product isn't listed yet.",
    a: "Launch it. A person reviews every launch, and your page and its badge are ready the moment it's approved.",
  },
];

type Props = { searchParams: Promise<{ r?: string }> };

export default async function Page({ searchParams }: Props) {
  const { r } = await searchParams;
  // Website resources only: X profiles have no site to put a badge on.
  const [resources, launches, verified] = await Promise.all([resourcesWithSlugs(), publicLaunches(), verifiedPaths()]);
  const listings: BadgeListing[] = [
    ...launches.map((l) => ({ title: l.title, path: `/launches/${l.slug}`, domain: domainOf(l.url), verified: l.verified })),
    ...resources
      .filter((x) => !isSocial(x.item) && x.item.links?.website)
      .map((x) => {
        const path = itemPath.resources(x.slug);
        return { title: x.item.title, path, domain: domainOf(x.item.links?.website), verified: verified.has(path) };
      }),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    breadcrumbs([
      { name: "UIArchives", path: "/" },
      { name: "Badge", path: "/badge" },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <Header />
      <main className="mx-auto max-w-[760px] px-4 pt-12 sm:px-6 sm:pt-16">
        <h1 className="text-[22px] leading-tight font-medium tracking-[-0.02em]">The Featured on UIArchives badge</h1>
        <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">
          Every product on UIArchives has its own page with a link to its site. If yours is one of them, show it with this
          badge: find your product, pick light or dark, copy the code, then verify it to get the Verified mark.
        </p>

        <section className="mt-12">
          <h2 className="mb-4 text-fg-3">Get your badge</h2>
          <BadgeFinder listings={listings} initial={r} />
        </section>

        <section className="mt-12" aria-labelledby="launch">
          <h2 id="launch" className="mb-1 text-fg-3">Not listed yet?</h2>
          <p className="mb-4 max-w-[62ch] text-fg-2">
            Launch it. With the badge on your site, a launch day is free. Or skip the badge and the wait with a Featured launch.
          </p>
          <PlanTeaser />
        </section>

        <section className="mt-12">
          <h2 className="mb-3 text-fg-3">Questions</h2>
          <div className="border-t">
            {FAQS.map((f) => (
              <div key={f.q} className="border-b py-4">
                <h3 className="font-medium text-fg">{f.q}</h3>
                <p className="mt-1.5 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">
                  {f.a}
                  {f.q.startsWith("My product") && (
                    <>
                      {" "}
                      <Link href="/launches/submit" className="link font-medium text-fg">
                        Launch your product
                      </Link>
                    </>
                  )}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
