import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { ArchiveShell } from "@/components/site/archive-shell";
import { EntryList } from "@/components/collection/entry-list";
import { whatsNew } from "@/lib/server/whats-new";
import { JsonLd, breadcrumbs, collectionPage, SITE_NAME } from "@/lib/seo";

const TITLE = "New UI Resources & Design Inspiration This Week";
const DESCRIPTION =
  "What's new on UIArchives: the latest hand-picked UI resources, design videos, OG images, app icons and agent skills, added week by week.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/new" },
  openGraph: { type: "website", url: "/new", title: TITLE, description: DESCRIPTION },
};

const long = (day: string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

export default async function Page() {
  const weeks = await whatsNew(6);
  const total = weeks.reduce((n, w) => n + w.entries.length, 0);
  const latest = weeks[0];

  return (
    <>
      <JsonLd
        data={[
          collectionPage({
            name: "New this week on UIArchives",
            description: DESCRIPTION,
            path: "/new",
            items: weeks.flatMap((w) => w.entries).map((e) => ({ name: e.title, path: e.path })),
          }),
          breadcrumbs([
            { name: SITE_NAME, path: "/" },
            { name: "New this week", path: "/new" },
          ]),
        ]}
      />
      <Header />
      <main>
        <ArchiveShell>
          <article className="max-w-[880px] px-4 pt-8 pb-20 sm:px-6 sm:pt-10">
            <h1 className="text-[22px] leading-tight font-medium tracking-[-0.02em] text-balance">New this week</h1>
            <p className="mt-4 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">
              Everything added to the archive lately, newest first. Each entry is opened and checked by hand before it goes in, so this is
              the short list of what&apos;s worth a look, not everything that launched.
            </p>
            <p className="mt-3 text-[13px] text-fg-3">
              {total} {total === 1 ? "addition" : "additions"} in the last {weeks.length} {weeks.length === 1 ? "week" : "weeks"}
              {latest && <> · latest {long(latest.entries[0].added)}</>}
            </p>

            {weeks.map((w) => (
              <section key={w.start} className="mt-12" aria-labelledby={`week-${w.start}`}>
                <h2 id={`week-${w.start}`} className="mb-3 flex items-baseline justify-between gap-4">
                  <span className="font-medium">Week of {long(w.start)}</span>
                  <span className="text-[13px] text-fg-3 tabular-nums">{w.entries.length}</span>
                </h2>
                <EntryList entries={w.entries} />
              </section>
            ))}

            <p className="mt-12 text-fg-2">
              Looking for something specific? Browse the{" "}
              <Link href="/collections" className="link text-fg">
                collections
              </Link>{" "}
              or the{" "}
              <Link href="/" className="link text-fg">
                full index
              </Link>
              .
            </p>
          </article>
        </ArchiveShell>
      </main>
      <Footer />
    </>
  );
}
