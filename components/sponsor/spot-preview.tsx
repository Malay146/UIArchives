import type { SponsorSpot } from "@/lib/launch-rules";

/** Grey placeholder bar for the wireframes. */
const Bar = ({ className = "" }: { className?: string }) => <span className={`block rounded-[2px] bg-fg-3/20 ${className}`} />;

/** The sponsor's logo in a wireframe: their initial on the accent colour. */
const Mark = ({ name, className = "size-3" }: { name: string; className?: string }) => (
  <span className={`grid shrink-0 place-items-center rounded-[3px] bg-[var(--tint)] text-[7px] leading-none font-semibold text-white dark:text-black ${className}`}>
    {name.slice(0, 1).toUpperCase()}
  </span>
);

/** The sponsor's card in a wireframe: logo, name, and a line for the tagline. */
const YouCard = ({ name, className = "" }: { name: string; className?: string }) => (
  <span
    className={`flex flex-col gap-1 rounded-[4px] bg-[color-mix(in_oklab,var(--tint)_12%,var(--bg))] p-1 shadow-[0_0_0_1px_var(--tint)] ${className}`}
  >
    <span className="flex min-w-0 items-center gap-1">
      <Mark name={name} />
      <span className="truncate text-[7px] leading-none font-medium text-fg">{name}</span>
    </span>
    <span className="block h-[3px] w-4/5 rounded-[1px] bg-[color-mix(in_oklab,var(--tint)_35%,transparent)]" />
  </span>
);

/** Another sponsor's card, so it's clear the Spotlight row is shared. */
const OtherCard = () => (
  <span className="flex flex-col gap-1 rounded-[4px] p-1 shadow-[0_0_0_1px_var(--line-strong)]">
    <span className="flex items-center gap-1">
      <span className="size-3 shrink-0 rounded-[3px] bg-fg-3/25" />
      <Bar className="h-[3px] w-2/3" />
    </span>
    <Bar className="h-[3px] w-4/5" />
  </span>
);

/** Browser chrome for a wireframe, with the site's header and, for the Spotlight, the nav pill. */
const Chrome = ({ name, pill }: { name: string; pill: boolean }) => (
  <span className="flex h-5 items-center gap-1.5 border-b px-1.5">
    <span className="flex gap-0.5">
      <span className="size-1 rounded-full bg-fg-3/30" />
      <span className="size-1 rounded-full bg-fg-3/30" />
      <span className="size-1 rounded-full bg-fg-3/30" />
    </span>
    <span className="ml-1 text-[7px] leading-none font-medium text-fg-2">UIArchives</span>
    <span className="ml-auto flex items-center gap-1">
      {pill && (
        <span className="flex h-3 items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--tint)_12%,var(--bg))] pr-1 pl-0.5 shadow-[0_0_0_1px_var(--tint)]">
          <Mark name={name} className="size-2 rounded-full text-[5px]" />
          <span className="max-w-[40px] truncate text-[6px] leading-none font-medium text-fg">{name}</span>
          <span className="size-2 rounded-full bg-fg-3/30" />
          <span className="size-2 rounded-full bg-fg-3/30" />
          <span className="text-[7px] leading-none text-fg-3">+</span>
        </span>
      )}
      <Bar className="h-1.5 w-5" />
      <span className="h-2 w-6 rounded-[2px] bg-fg-3/40" />
    </span>
  </span>
);

/**
 * A skeleton of the site showing every place a spot appears, with the
 * sponsor's own name and initial filled in as they type.
 */
export function SpotPreview({ spot, name }: { spot: SponsorSpot; name: string }) {
  return (
    <span aria-hidden="true" className="tint-launches block overflow-hidden rounded-md bg-bg shadow-[0_0_0_1px_var(--line)]">
      <Chrome name={name} pill={spot === "home"} />
      {spot === "home" ? (
        <span className="grid h-[118px] grid-cols-[24%_1fr]">
          <span className="flex flex-col gap-1 border-r p-1.5">
            <Bar className="h-1 w-3/4" />
            <Bar className="h-1 w-2/3" />
            <Bar className="h-1 w-3/4" />
            <Bar className="h-1 w-1/2" />
            <YouCard name={name} className="mt-auto" />
          </span>
          <span className="flex flex-col gap-1.5 p-2">
            <Bar className="h-1.5 w-1/3" />
            <Bar className="h-1 w-1/2" />
            <span className="grid grid-cols-3 gap-1">
              <YouCard name={name} />
              <OtherCard />
              <OtherCard />
            </span>
            <span className="flex flex-1 flex-col justify-around">
              {Array.from({ length: 4 }, (_, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className="size-1.5 rounded-[2px] bg-fg-3/20" />
                  <Bar className="h-[3px] w-1/4" />
                  <Bar className="ml-auto h-[3px] w-1/3" />
                </span>
              ))}
            </span>
          </span>
        </span>
      ) : (
        <span className="flex h-[118px] flex-col gap-1.5 p-2">
          <span className="flex items-center gap-1.5">
            <span className="size-4 rounded-[3px] bg-fg-3/20" />
            <span className="flex flex-1 flex-col gap-1">
              <Bar className="h-1.5 w-1/3" />
              <Bar className="h-1 w-1/4" />
            </span>
          </span>
          <Bar className="h-1 w-2/3" />
          <span className="h-9 rounded-[2px] bg-fg-3/10" />
          <YouCard name={name} />
          <Bar className="h-1 w-full" />
          <Bar className="h-1 w-5/6" />
        </span>
      )}
    </span>
  );
}

