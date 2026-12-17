import Link from "next/link";
import { Logo } from "@/components/directory/logo";
import { Glow, IconTile, SPOTLIGHT as SURFACE, Spark } from "@/components/site/spotlight";
import { currentSponsors, forClient, linkFor, pickFor, startFor, type Sponsor } from "@/lib/server/sponsors";
import { SidebarSponsors } from "./sponsor-rotator";
import { PRICES, SPONSOR_SEATS, usd, type SponsorSpot } from "@/lib/launch-rules";
import { ArrowUpRightGlyph18 } from "@/components/icons";

const COPY: Record<SponsorSpot, { eyebrow: string; title: string; body: string }> = {
  home: {
    eyebrow: "Spotlight",
    title: "Put your product in front of every visitor",
    body: "Top of the home page, top of Launches, every section's sidebar and the top bar, for a full week.",
  },
  page: {
    eyebrow: "Page sponsor",
    title: "Your product here, on every page people read",
    body: "Every resource page, launch page and Journal post, for a full week.",
  },
};

/** Green dot that says the spot can be booked right now. */
const Open = () => (
  <span aria-hidden="true" className="relative flex size-1.5">
    <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
    <span className="relative size-1.5 rounded-full bg-emerald-500" />
  </span>
);

/** One Spotlight sponsor in the row at the top of Home and Launches. */
function RowCard({ sp }: { sp: Sponsor }) {
  return (
    <a href={linkFor(sp)} target="_blank" rel="sponsored noopener" className={`group flex flex-col gap-3 p-4 ${SURFACE}`}>
      <Glow />
      <span className="flex items-center gap-3">
        <Logo resource={{ title: sp.title, logo: sp.logo ?? undefined }} className="size-9" />
        <span className="min-w-0 flex-1 truncate font-medium text-fg">{sp.title}</span>
        <ArrowUpRightGlyph18 aria-hidden="true" className="size-3 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
      <span className="line-clamp-2 text-fg-2">{sp.tagline}</span>
      <span className="mt-auto flex items-center gap-1.5 text-[12px] text-fg-3">
        <Spark className="size-3.5" />
        Sponsored
      </span>
    </a>
  );
}

/**
 * A sponsor spot: the approved sponsor for this week or, when the spot is
 * open, an invitation to book it. The sponsor's link is marked
 * rel="sponsored", as Google asks for paid links.
 *
 * `compact` is the narrow sidebar version.
 */
export async function SponsorSlot({
  spot,
  compact = false,
  rotate = "",
  className = "",
}: {
  spot: SponsorSpot;
  compact?: boolean;
  /** Key for picking which sponsor shows here, e.g. the page's slug. */
  rotate?: string;
  className?: string;
}) {
  const list = await currentSponsors(spot);
  const sp = list.length ? pickFor(list, rotate || spot) : null;
  const price = usd(spot === "home" ? PRICES.home : PRICES.page);
  const copy = COPY[spot];

  if (!sp) {
    if (compact) {
      return (
        <Link href={`/sponsor?spot=${spot}`} className={`group flex flex-col gap-2 p-3 ${SURFACE} ${className}`}>
          <Glow />
          <span className="flex items-center gap-2">
            <Spark className="size-4" />
            <span className="text-[12px] font-medium text-[var(--tint)]">{copy.eyebrow}</span>
            <span className="ml-auto flex items-center gap-1.5 text-[11px] text-fg-3">
              <Open />
              Open
            </span>
          </span>
          <span className="leading-snug font-medium text-fg">Your product here</span>
          <span className="text-[13px] leading-snug text-fg-2">Seen on every section page, all week.</span>
          <span className="mt-1 flex h-7 items-center justify-center rounded-md bg-fg text-[13px] font-medium text-bg transition-opacity group-hover:opacity-85">
            Book · {price}/week
          </span>
        </Link>
      );
    }
    return (
      <Link
        href={`/sponsor?spot=${spot}`}
        className={`group flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5 ${SURFACE} ${className}`}
      >
        <Glow />
        <IconTile>
          <Spark className="size-6" />
        </IconTile>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[13px]">
            <span className="font-medium text-[var(--tint)]">{copy.eyebrow}</span>
            <span className="flex items-center gap-1.5 text-fg-3">
              <Open />
              Open for booking
            </span>
          </span>
          <span className="mt-1 block font-medium text-fg">{copy.title}</span>
          <span className="mt-0.5 block text-fg-2">{copy.body}</span>
        </span>
        <span className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end sm:gap-1">
          <span className="inline-flex h-9 items-center gap-1.5 rounded-md bg-fg px-4 font-medium text-bg transition-opacity group-hover:opacity-85">
            Book this spot
            <ArrowUpRightGlyph18 aria-hidden="true" className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
          <span className="text-[13px] text-fg-3">{price} per week</span>
        </span>
      </Link>
    );
  }

  if (spot === "home" && !compact) {
    const open = SPONSOR_SEATS.home - list.length;
    return (
      <div className={`grid gap-3 sm:grid-cols-3 ${className}`}>
        {list.map((x) => (
          <RowCard key={x.id} sp={x} />
        ))}
        {open > 0 && (
          <Link
            href="/sponsor?spot=home"
            className={`group flex flex-col justify-center gap-1 p-4 ${SURFACE} ${open === 2 ? "sm:col-span-2" : ""}`}
          >
            <Glow />
            <span className="flex items-center gap-1.5 text-[12px] text-fg-3">
              <Open />
              {open} of {SPONSOR_SEATS.home} spots open
            </span>
            <span className="font-medium text-fg">Your product here</span>
            <span className="text-[13px] font-medium text-[var(--tint)]">Book · {price}/week</span>
          </Link>
        )}
      </div>
    );
  }

  if (compact) {
    return <SidebarSponsors items={list.map(forClient)} start={startFor(list, rotate || spot)} className={className} />;
  }
  const href = linkFor(sp);
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener"
      className={`group flex items-center gap-4 p-4 sm:p-5 ${SURFACE} ${className}`}
    >
      <Glow />
      <Logo resource={{ title: sp.title, logo: sp.logo ?? undefined }} className="size-11" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-[12px] text-fg-3">
          <Spark className="size-3.5" />
          Sponsored
        </span>
        <span className="mt-0.5 block truncate font-medium text-fg">{sp.title}</span>
        <span className="block text-fg-2 sm:truncate">{sp.tagline}</span>
      </span>
      <span className="hidden h-9 shrink-0 items-center gap-1.5 rounded-md px-4 font-medium text-fg shadow-[0_0_0_1px_var(--line-strong)] transition-colors group-hover:bg-bg sm:inline-flex">
        Visit
        <ArrowUpRightGlyph18 aria-hidden="true" className="size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </span>
    </a>
  );
}
