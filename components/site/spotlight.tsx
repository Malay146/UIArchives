import { StarSparkleColored24 } from "@/components/icons/glass/StarSparkleColored24";

/**
 * The warm, tinted surface used for everything a maker can act on: sponsor
 * spots, badge blocks, launch calls to action. One look, so they read as
 * one family and stand out from the archive's plain cards.
 */
export const SPOTLIGHT =
  "tint-launches relative isolate overflow-hidden rounded-xl bg-[linear-gradient(115deg,color-mix(in_oklab,var(--tint)_9%,var(--bg))_0%,var(--bg)_70%)] shadow-[0_0_0_1px_color-mix(in_oklab,var(--tint)_28%,var(--line))]";

/** A soft glow in the top-left corner of a spotlight card. */
export const Glow = () => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute -top-16 -left-10 -z-10 size-44 rounded-full bg-[var(--tint)] opacity-[0.12] blur-3xl transition-opacity duration-300 group-hover:opacity-20"
  />
);

export const Spark = ({ className = "size-5" }: { className?: string }) => (
  <StarSparkleColored24
    aria-hidden="true"
    className={`shrink-0 ${className}`}
    style={{ "--nc-gradient-1-color-1": "#FFA48F", "--nc-gradient-1-color-2": "#F2471C" } as React.CSSProperties}
  />
);

/** A spotlight icon tile. */
export const IconTile = ({ children }: { children: React.ReactNode }) => (
  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-bg shadow-[0_0_0_1px_color-mix(in_oklab,var(--tint)_25%,var(--line)),0_4px_14px_-4px_color-mix(in_oklab,var(--tint)_45%,transparent)]">
    {children}
  </span>
);
