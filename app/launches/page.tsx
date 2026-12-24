import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ArchiveShell } from "@/components/site/archive-shell";
import { SectionIntro } from "@/components/collection/section-intro";
import { LaunchList, LaunchSheetProvider } from "@/components/launches/launch-card";
import { SponsorSlot } from "@/components/sponsor/sponsor-slot";
import { PlanTeaser } from "@/components/launches/plan-teaser";
import { boardOrder, publicLaunches, slotsBetween } from "@/lib/server/launches";
import { FEATURED_PER_DAY, PRICES, addDays, dayLabel, today, usd } from "@/lib/launch-rules";
import { JsonLd, collectionPage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Launches — new tools for designers and frontend developers",
  description:
    "New design and frontend tools, launched by their makers on UIArchives every day. Launch yours free with the badge, or get a Featured launch.",
  alternates: { canonical: "/launches" },
  openGraph: { url: "/launches" },
};

export default async function Page() {
  const all = await publicLaunches();
  const day = today();
  const todays = all.filter((l) => l.day === day).sort(boardOrder);
  const upcoming = all.filter((l) => l.day && l.day > day);
  const recent = all.filter((l) => l.day && l.day < day && l.day >= addDays(day, -30));
  const listed = all.filter((l) => !l.day);
  const [tomorrowSeats] = await slotsBetween(addDays(day, 1), 1);
  const featuredLeft = Math.max(0, FEATURED_PER_DAY - (tomorrowSeats?.featured ?? 0));

  // Group upcoming by day, soonest first.
  const days = [...new Set(upcoming.map((l) => l.day!))].sort();
  const pastDays = [...new Set(recent.map((l) => l.day!))].sort().reverse();
  // Everything on the page in the order it's shown, for previous / next in the sheet.
  const ordered = [
    ...todays,
    ...days.flatMap((d) => upcoming.filter((l) => l.day === d).sort(boardOrder)),
    ...pastDays.flatMap((d) => recent.filter((l) => l.day === d).sort(boardOrder)),
    ...listed,
  ];

  return (
    <>
      <JsonLd
        data={collectionPage({
          name: "Launches",
          description: "New tools for people who make interfaces, launched by their makers.",
          path: "/launches",
          items: all.map((l) => ({ name: l.title, path: `/launches/${l.slug}` })),
        })}
      />
      <Header />
      <main>
        <ArchiveShell active="launches" sponsor={false}>
          <SectionIntro
            title="Launches"
            blurb="New tools for people who make interfaces, launched by the people who made them. Every launch gets its own page and a link to its site."
            facts={[
              { label: "Launched", value: all.filter((l) => l.day && l.day <= day).length },
              { label: "Products", value: all.length },
              { label: "Featured spots tomorrow", value: `${featuredLeft} of ${FEATURED_PER_DAY}` },
            ]}
          >
            <Link
              href="/launches/submit"
              className="press inline-flex h-8 items-center rounded-md bg-fg px-3 font-medium text-bg transition-opacity hover:opacity-85"
            >
              Launch your product
            </Link>
            <Link href="/pricing" className="link text-fg-2 hover:text-fg">
              Free or {usd(PRICES.featured)} Featured
            </Link>
          </SectionIntro>

          <div className="grid gap-12 px-4 pt-8 pb-4 sm:px-6 xl:grid-cols-[minmax(0,880px)_340px] xl:gap-10">
          <LaunchSheetProvider all={ordered}>
          <div className="flex min-w-0 flex-col gap-12">
            <SponsorSlot spot="home" />

            <section aria-labelledby="today">
              <h2 id="today" className="mb-3 flex items-baseline justify-between gap-4">
                <span className="font-medium">Launching today</span>
                <span className="text-fg-3">{dayLabel(day, { weekday: "long", month: "long", day: "numeric" })}</span>
              </h2>
              {todays.length ? (
                <LaunchList launches={todays} ranked />
              ) : (
                <div className="rounded-lg px-4 py-8 text-center shadow-[0_0_0_1px_var(--line)]">
                  <p className="font-medium">Nothing has launched today yet.</p>
                  <p className="mt-1 text-fg-2">Launch days are booked from tomorrow on. Yours could be next.</p>
                  <Link href="/launches/submit" className="link mt-3 inline-block font-medium text-fg">
                    Book a launch day
                  </Link>
                </div>
              )}
            </section>

            {days.length > 0 && (
              <section aria-labelledby="upcoming">
                <h2 id="upcoming" className="mb-3 font-medium">Coming up</h2>
                <div className="flex flex-col gap-6">
                  {days.map((d) => (
                    <div key={d}>
                      <h3 className="mb-2 text-fg-3">{dayLabel(d, { weekday: "long", month: "long", day: "numeric" })}</h3>
                      <LaunchList launches={upcoming.filter((l) => l.day === d).sort(boardOrder)} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {pastDays.length > 0 && (
              <section aria-labelledby="recent">
                <h2 id="recent" className="mb-3 font-medium">Recently launched</h2>
                <div className="flex flex-col gap-6">
                  {pastDays.map((d) => (
                    <div key={d}>
                      <h3 className="mb-2 text-fg-3">{dayLabel(d, { weekday: "long", month: "long", day: "numeric" })}</h3>
                      <LaunchList launches={recent.filter((l) => l.day === d).sort(boardOrder)} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {listed.length > 0 && (
              <section aria-labelledby="listed">
                <h2 id="listed" className="mb-3 font-medium">Also on UIArchives</h2>
                <LaunchList launches={listed} />
              </section>
            )}

            <section aria-labelledby="launch-yours" className="xl:hidden">
              <h2 id="launch-yours" className="mb-1 font-medium">Launch yours</h2>
              <p className="mb-4 text-fg-2">Every launch gets its own page and a link to its site. Pick how you want to launch.</p>
              <PlanTeaser />
            </section>
          </div>

          </LaunchSheetProvider>

          {/* Wide screens: the plans sit beside the board and follow the scroll. */}
          <aside aria-labelledby="launch-yours-side" className="hidden xl:block">
            <div className="sticky top-[calc(var(--header-h)+24px)]">
              <h2 id="launch-yours-side" className="mb-1 font-medium">Launch yours</h2>
              <p className="mb-4 text-fg-2">Every launch gets its own page and a link to its site.</p>
              <PlanTeaser stacked />
            </div>
          </aside>
          </div>
        </ArchiveShell>
      </main>
      <Footer />
    </>
  );
}
