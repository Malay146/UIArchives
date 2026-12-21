import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { SubmitForm } from "@/components/submit/submit-form";
import { ArrowLeftGlyph18 } from "@/components/icons";
import { PlanTeaser } from "@/components/launches/plan-teaser";
import { PRICES, usd } from "@/lib/launch-rules";

export const metadata: Metadata = {
  title: "Launch your product on UIArchives",
  description: `Launch your design or frontend tool on UIArchives. Free with the badge, or a Featured launch for ${usd(PRICES.featured)}. Every launch gets its own page and a followed link from its day.`,
  alternates: { canonical: "/launches/submit" },
};

const STEPS = ["Tell us about your product", "Choose your plan and launch day", "A person reviews it, then it goes live"];

export default function Page() {
  return (
    <>
      <Header />
      <main className="mx-auto grid max-w-[1080px] gap-14 px-4 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-20">
        <div className="max-w-[400px]">
          <Link href="/launches" className="press -ml-1 inline-flex items-center gap-1.5 p-1 text-fg-2 transition-colors hover:text-fg">
            <ArrowLeftGlyph18 aria-hidden="true" className="size-3" /> Launches
          </Link>
          <h1 className="mt-10 font-medium">Launch your product</h1>
          <p className="mt-3 text-fg-2">For tools, libraries, kits, templates and apps made for people who make interfaces.</p>

          <ol className="mt-10 flex flex-col gap-2 border-t pt-6">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className={`tabular-nums ${i === 0 ? "text-fg" : "text-fg-3"}`}>0{i + 1}</span>
                <span className={i === 0 ? "text-fg" : "text-fg-2"}>{s}</span>
              </li>
            ))}
          </ol>

          <div className="mt-10 border-t pt-6">
            <h2 className="mb-3 font-medium">Two ways to launch</h2>
            <PlanTeaser stacked cta={false} />
          </div>
        </div>
        <SubmitForm section="launches" />
      </main>
      <Footer />
    </>
  );
}
