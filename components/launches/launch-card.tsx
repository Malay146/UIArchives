"use client";

import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/directory/logo";
import { VerifiedMark } from "@/components/badge/verified-mark";
import { Sheet, SheetRow, SheetSection, SheetTags } from "@/components/ui/sheet";
import { ArrowUpRightGlyph18 } from "@/components/icons";
import { trackPanelView } from "@/lib/analytics";
import { dayLabel } from "@/lib/launch-rules";
import type { PublicLaunch } from "@/lib/server/launches";

export function FeaturedTag() {
  return <span className="rounded-[4px] bg-[color-mix(in_oklab,var(--tint)_14%,transparent)] px-1.5 py-px text-[12px] font-medium text-[var(--tint)]">Featured</span>;
}

const SheetCtx = createContext<((l: PublicLaunch) => void) | null>(null);

const outbound = (l: PublicLaunch) => `${l.url}${l.url.includes("?") ? "&" : "?"}ref=uiarchives`;
const domain = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/**
 * Lets every launch row on the page open in a side sheet, with previous /
 * next through `all` in board order. Rows stay real links to each launch's
 * own page, so crawlers and new tabs still get the page; only a plain click
 * opens the sheet. The open launch is mirrored in the URL as ?l=<slug>.
 */
export function LaunchSheetProvider({ all, children }: { all: PublicLaunch[]; children: React.ReactNode }) {
  const [open, setOpen] = useState<PublicLaunch | null>(null);
  const bySlug = useMemo(() => new Map(all.map((l) => [l.slug, l])), [all]);

  const select = useCallback((l: PublicLaunch | null) => {
    setOpen(l);
    const url = new URL(window.location.href);
    if (l) url.searchParams.set("l", l.slug);
    else url.searchParams.delete("l");
    window.history.replaceState(window.history.state, "", url);
    if (l) trackPanelView(`/launches/${l.slug}`, { section: "launches", via: "sheet" });
  }, []);

  useEffect(() => {
    const slug = new URL(window.location.href).searchParams.get("l");
    const l = slug && bySlug.get(slug);
    if (l) setOpen(l);
  }, [bySlug]);

  return (
    <SheetCtx.Provider value={select}>
      {children}
      <Sheet item={open} list={all} onSelect={select} onClose={() => select(null)} labelledBy="launch-sheet-title">
        {(l) => <LaunchDetails launch={l} />}
      </Sheet>
    </SheetCtx.Provider>
  );
}

function LaunchDetails({ launch: l }: { launch: PublicLaunch }) {
  return (
    <article className="tint-launches px-4 pt-8 pb-16 sm:px-8">
      <header className="flex items-start gap-4">
        <Logo resource={{ title: l.title, logo: l.logo }} className="size-12" />
        <div className="min-w-0 flex-1">
          <h2 id="launch-sheet-title" className="flex items-center gap-2 text-[17px] leading-tight font-medium tracking-[-0.01em]">
            {l.title}
            {l.verified && <VerifiedMark />}
            {l.featured && <FeaturedTag />}
          </h2>
          <p className="mt-1 text-fg-2">{l.tagline}</p>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <a
          href={outbound(l)}
          target="_blank"
          rel="noopener"
          className="press inline-flex h-8 items-center gap-1.5 rounded-md bg-fg px-3 font-medium text-bg transition-opacity hover:opacity-85"
        >
          Visit {domain(l.url)}
          <ArrowUpRightGlyph18 aria-hidden="true" className="size-3" />
        </a>
        <Link
          href={`/launches/${l.slug}`}
          className="press inline-flex h-8 items-center rounded-md px-3 text-fg shadow-[0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover"
        >
          Open full page
        </Link>
      </div>

      {l.image && (
        <a
          href={outbound(l)}
          target="_blank"
          rel="noopener"
          tabIndex={-1}
          aria-hidden="true"
          className="mt-8 block overflow-hidden rounded-lg bg-bg shadow-[0_0_0_1px_var(--line-strong),0_8px_24px_-12px_rgb(0_0_0/0.18)]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={l.image} src={l.image} alt="" width={1200} height={750} decoding="async" className="block h-auto w-full bg-hover" />
        </a>
      )}

      {l.description && (
        <SheetSection title="Overview">
          <p className="max-w-[62ch] text-[15px] leading-[1.7] text-fg-2">{l.description}</p>
        </SheetSection>
      )}

      <SheetSection title="Details">
        <SheetRow label="Badge">{l.verified ? <span className="inline-flex items-center gap-1.5"><VerifiedMark /> Verified</span> : "Not added yet"}</SheetRow>
        <SheetRow label="Launched">{l.day ? dayLabel(l.day, { weekday: "long", month: "long", day: "numeric" }) : "Listed"}</SheetRow>
        {l.category && <SheetRow label="Category">{l.category}</SheetRow>}
        {l.maker && (
          <SheetRow label="Maker">
            <a href={`https://x.com/${l.maker}`} target="_blank" rel="noopener" className="link hover:text-fg">
              @{l.maker}
            </a>
          </SheetRow>
        )}
        <SheetRow label="Website">
          <a href={outbound(l)} target="_blank" rel="noopener" className="link hover:text-fg">
            {domain(l.url)}
          </a>
        </SheetRow>
      </SheetSection>

      {l.tags.length > 0 && (
        <SheetSection title="Tags">
          <SheetTags tags={l.tags} />
        </SheetSection>
      )}

      <div className="mt-10 rounded-lg bg-hover px-4 py-3 text-fg-2">
        Made {l.title}?{" "}
        <Link href={`/launches/${l.slug}#badge`} className="link text-fg">
          Get your badge
        </Link>{" "}
        or{" "}
        <Link href="/launches/submit" className="link text-fg">
          launch something new
        </Link>
        .
      </div>
    </article>
  );
}

/** One launch in a list: logo, name, tagline, and where it sits. */
export function LaunchRow({ launch, rank }: { launch: PublicLaunch; rank?: number }) {
  const openSheet = useContext(SheetCtx);
  return (
    <li className="bg-bg">
      <Link
        href={`/launches/${launch.slug}`}
        onClick={(e) => {
          // New tab, window or download: let the browser follow the link.
          if (!openSheet || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          openSheet(launch);
        }}
        className={`tint-launches group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-hover ${launch.featured ? "bg-[color-mix(in_oklab,var(--tint)_4%,var(--bg))]" : ""}`}
      >
        {rank !== undefined && <span className="w-4 shrink-0 text-right text-fg-3 tabular-nums">{rank}</span>}
        <Logo resource={{ title: launch.title, logo: launch.logo }} className="size-10" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-medium text-fg">{launch.title}</span>
            {launch.verified && <VerifiedMark className="size-3.5" />}
            {launch.featured && <FeaturedTag />}
          </span>
          <span className="block truncate text-fg-2">{launch.tagline}</span>
        </span>
        <span className="hidden shrink-0 text-[13px] text-fg-3 sm:block">{launch.category}</span>
      </Link>
    </li>
  );
}

export function LaunchList({ launches, ranked = false }: { launches: PublicLaunch[]; ranked?: boolean }) {
  return (
    <ul className="grid gap-px overflow-hidden rounded-lg bg-[var(--line)] shadow-[0_0_0_1px_var(--line)]">
      {launches.map((l, i) => (
        <LaunchRow key={l.id} launch={l} rank={ranked ? i + 1 : undefined} />
      ))}
    </ul>
  );
}
