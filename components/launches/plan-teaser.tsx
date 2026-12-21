import Link from "next/link";
import { CheckGlyph18 } from "@/components/icons";
import { Glow, SPOTLIGHT, Spark } from "@/components/site/spotlight";
import { nextFeaturedDay, nextFreeDay } from "@/lib/server/launches";
import { FEATURED_PER_DAY, LIST_PER_DAY, PRICES, dayLabel, today, usd } from "@/lib/launch-rules";

const away = (d: string) => {
  const n = Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${today()}T00:00:00Z`)) / 86_400_000);
  return n <= 1 ? "tomorrow" : `in ${n} days`;
};

/**
 * The two ways to launch, side by side, with the real earliest day for
 * each, shown wherever a maker might start: so they pick knowingly, before
 * the form, not after.
 *
 * `stacked` puts the cards in one column, for narrow side panels.
 */
export async function PlanTeaser({ stacked = false, cta = true, className = "" }: { stacked?: boolean; cta?: boolean; className?: string }) {
  const [featured, free] = await Promise.all([nextFeaturedDay().catch(() => null), nextFreeDay().catch(() => null)]);
  return (
    <div className={className}>
      <div className={`grid gap-3 ${stacked ? "" : "sm:grid-cols-2"}`}>
        <div className={`group flex flex-col p-4 ${SPOTLIGHT}`}>
          <Glow />
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-medium">
              <Spark className="size-4" />
              Featured launch
            </span>
            <span className="rounded-full bg-[var(--tint)] px-2 py-0.5 text-[11px] font-medium text-white dark:text-black">Recommended</span>
          </div>
          <p className="mt-2">
            <span className="text-[22px] font-medium tracking-[-0.02em]">{usd(PRICES.featured)}</span>
            <span className="ml-1.5 text-fg-3">one-time</span>
          </p>
          <ul className="mt-3 mb-4 flex flex-col gap-1.5 text-fg-2">
            {["Pinned first on its day, labelled Featured", "No badge needed", `Only ${FEATURED_PER_DAY} a day`].map((x) => (
              <li key={x} className="flex gap-2">
                <CheckGlyph18 aria-hidden="true" className="mt-1 size-3 shrink-0 text-fg" />
                {x}
              </li>
            ))}
          </ul>
          <p className="mt-auto flex items-center justify-between gap-3 border-t border-[color-mix(in_oklab,var(--tint)_20%,var(--line))] pt-3 text-[13px]">
            <span className="text-fg-3">Earliest day</span>
            <span className="font-medium text-[var(--tint)]">{featured ? `${dayLabel(featured)}, ${away(featured)}` : "Fully booked"}</span>
          </p>
        </div>

        <div className="flex flex-col rounded-xl p-4 shadow-[0_0_0_1px_var(--line-strong)]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-medium">Free launch</span>
            <span className="text-[12px] text-fg-3">with our badge</span>
          </div>
          <p className="mt-2">
            <span className="text-[22px] font-medium tracking-[-0.02em]">Free</span>
          </p>
          <ul className="mt-3 flex flex-col gap-1.5 text-fg-2">
            {["Any day from tomorrow, no daily limit", "Needs this badge on your site:"].map((x) => (
              <li key={x} className="flex gap-2">
                <CheckGlyph18 aria-hidden="true" className="mt-1 size-3 shrink-0 text-fg" />
                {x}
              </li>
            ))}
          </ul>
          <Link href="/badge" className="mt-2.5 mb-5 ml-5 inline-block w-fit" aria-label="About the badge">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badge/featured-light.svg" alt="Featured on UIArchives badge" width={122} height={41} className="dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/badge/featured-dark.svg" alt="Featured on UIArchives badge" width={122} height={41} className="hidden dark:block" />
          </Link>
          <p className="mt-auto flex items-center justify-between gap-3 border-t pt-3 text-[13px]">
            <span className="text-fg-3">Earliest day</span>
            <span className="text-fg-2">{free ? `${dayLabel(free)}, ${away(free)}` : "Fully booked for now"}</span>
          </p>
        </div>
      </div>
      <p className="mt-3 text-[13px] text-fg-3">
        Or just list it: a page, and a followed link from the day you pick, with only {LIST_PER_DAY} a day. No launch board, no badge. You choose after the first step.{" "}
        <Link href="/pricing" className="link text-fg-2 hover:text-fg">
          Compare plans
        </Link>
      </p>
      {cta && (
        <Link
          href="/launches/submit"
          className="press mt-4 inline-flex h-9 items-center rounded-md bg-fg px-4 font-medium text-bg transition-opacity hover:opacity-85"
        >
          Launch your product
        </Link>
      )}
    </div>
  );
}
