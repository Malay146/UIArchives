"use client";

import { useEffect, useState } from "react";
import { Glow, SPOTLIGHT, Spark } from "@/components/site/spotlight";
import { ArrowUpRightGlyph18 } from "@/components/icons";

export type RotatingSponsor = { id: string; title: string; tagline: string; href: string; logo: string | null };

const ROTATE_MS = 6000;

/**
 * Index of the sponsor showing now. Moves on every few seconds while the
 * tab is visible and nobody is hovering or focused on it, and never for
 * people who ask for reduced motion.
 */
export function useRotation(count: number, start: number) {
  const [i, setI] = useState(start % Math.max(count, 1));
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") setI((x) => (x + 1) % count);
    }, ROTATE_MS);
    return () => window.clearInterval(t);
  }, [count, paused]);
  const hold = {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };
  return { i, setI, hold };
}

export function SponsorMark({ sp, className = "size-7 rounded-md" }: { sp: Pick<RotatingSponsor, "title" | "logo">; className?: string }) {
  return sp.logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={sp.logo} alt="" width={28} height={28} className={`shrink-0 bg-bg object-contain ${className}`} />
  ) : (
    <span className={`grid shrink-0 place-items-center bg-bg font-medium text-fg-2 ${className}`}>{sp.title.slice(0, 1).toUpperCase()}</span>
  );
}

/** Dots to pick a sponsor; the current one is a short bar. */
export function Dots({ count, i, onPick }: { count: number; i: number; onPick: (n: number) => void }) {
  if (count < 2) return null;
  return (
    <span className="flex items-center gap-1">
      {Array.from({ length: count }, (_, n) => (
        <button
          key={n}
          type="button"
          aria-label={`Show sponsor ${n + 1} of ${count}`}
          aria-current={n === i ? "true" : undefined}
          onClick={() => onPick(n)}
          className={`h-1.5 rounded-full transition-all duration-300 ${n === i ? "w-3.5 bg-[var(--tint)]" : "w-1.5 bg-fg-3/40 hover:bg-fg-3"}`}
        />
      ))}
    </span>
  );
}

/**
 * The Spotlight card in the sidebar. With several sponsors they share it:
 * stacked in one grid cell so the card keeps the tallest one's height, and
 * crossfaded in turn.
 */
export function SidebarSponsors({ items, start, className = "" }: { items: RotatingSponsor[]; start: number; className?: string }) {
  const { i, setI, hold } = useRotation(items.length, start);
  return (
    <div {...hold} className={`group flex flex-col gap-2 p-3 ${SPOTLIGHT} ${className}`}>
      <Glow />
      <div className="grid">
        {items.map((sp, n) => (
          <a
            key={sp.id}
            href={sp.href}
            target="_blank"
            rel="sponsored noopener"
            aria-hidden={n !== i}
            tabIndex={n === i ? undefined : -1}
            className={`col-start-1 row-start-1 flex flex-col gap-2 transition-opacity duration-500 ${n === i ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            <span className="flex items-center gap-2">
              <SponsorMark sp={sp} />
              <span className="min-w-0 flex-1 truncate font-medium text-fg">{sp.title}</span>
              <ArrowUpRightGlyph18 aria-hidden="true" className="size-3 shrink-0 text-fg-3" />
            </span>
            <span className="line-clamp-3 text-[13px] leading-snug text-fg-2">{sp.tagline}</span>
          </a>
        ))}
      </div>
      <div className="flex items-center justify-between text-[11px] text-fg-3">
        <span className="flex items-center gap-1">
          <Spark className="size-3" />
          Sponsored
        </span>
        <Dots count={items.length} i={i} onPick={setI} />
      </div>
    </div>
  );
}
