import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { SponsorForm } from "@/components/sponsor/sponsor-form";
import { seatsUsed } from "@/lib/server/sponsors";
import { paymentsEnabled } from "@/lib/server/dodo";
import { getSectionCounts } from "@/lib/server/published";
import { env } from "@/lib/server/env";
import { PRICES, SPONSOR_SEATS, SPONSOR_WEEKS_AHEAD, addDays, mondayOnOrAfter, today, usd, type SponsorSpot } from "@/lib/launch-rules";

export const metadata: Metadata = {
  title: "Sponsor UIArchives — reach designers and frontend developers",
  description: `Put your product in front of people who make interfaces. A Spotlight week on the home page, Launches and every section sidebar for ${usd(PRICES.home)}, or a page sponsor week on every resource, launch and Journal page for ${usd(PRICES.page)}.`,
  alternates: { canonical: "/sponsor" },
};

type Props = { searchParams: Promise<{ spot?: string }> };

export default async function Page({ searchParams }: Props) {
  const { spot } = await searchParams;
  const first = mondayOnOrAfter(addDays(today(), 1));
  const all = Array.from({ length: SPONSOR_WEEKS_AHEAD }, (_, i) => addDays(first, i * 7));
  const [home, page] = await Promise.all([seatsUsed("home"), seatsUsed("page")]);
  const weeks: Record<SponsorSpot, { week: string; left: number }[]> = {
    home: all.map((w) => ({ week: w, left: Math.max(0, SPONSOR_SEATS.home - (home.get(w) ?? 0)) })),
    page: all.map((w) => ({ week: w, left: Math.max(0, SPONSOR_SEATS.page - (page.get(w) ?? 0)) })),
  };
  const counts = await getSectionCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <Header />
      <main className="mx-auto grid max-w-[1080px] gap-14 px-4 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-20">
        <div className="max-w-[400px]">
          <h1 className="font-medium">Sponsor UIArchives</h1>
          <p className="mt-3 text-fg-2">
            UIArchives is where designers and frontend developers look for their next tool. Sponsor a week and your product
            sits in front of them, marked clearly as sponsored.
          </p>
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t pt-6">
            <div>
              <dt className="text-fg-3">In the archive</dt>
              <dd className="text-[22px] font-medium tabular-nums">{total}</dd>
            </div>
            <div>
              <dt className="text-fg-3">Sponsors a week</dt>
              <dd className="text-[22px] font-medium tabular-nums">{SPONSOR_SEATS.home + SPONSOR_SEATS.page}</dd>
            </div>
          </dl>
          <p className="mt-10 text-fg-2">
            Launching something new instead? <Link href="/launches/submit" className="link text-fg">Launch it</Link>, free or Featured.
          </p>
          <p className="mt-3 text-fg-2">
            Questions: <Link href="/pricing" className="link text-fg">pricing</Link> · <Link href="/refunds" className="link text-fg">refunds</Link>
          </p>
        </div>
        <SponsorForm weeks={weeks} initial={spot === "page" ? "page" : "home"} ready={paymentsEnabled() && !!env.DODO_PRODUCT_SPONSOR_HOME && !!env.DODO_PRODUCT_SPONSOR_PAGE} />
      </main>
      <Footer />
    </>
  );
}
