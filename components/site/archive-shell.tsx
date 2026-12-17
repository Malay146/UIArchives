import Link from "next/link";
import { SECTIONS, type SectionSlug } from "@/lib/sections";
import { getSectionCounts } from "@/lib/server/published";
import { SectionIcon } from "./section-icon";
import { SponsorSlot } from "@/components/sponsor/sponsor-slot";

/**
 * The archive's frame: every section listed on the left, always in the same
 * place, with how much is in each. The current section's content — intro,
 * search, filters, results — fills the rest.
 */
export async function ArchiveShell({
  active,
  sponsor = true,
  children,
}: {
  active?: SectionSlug;
  /** Show the Spotlight sponsor in the sidebar. Off where the page already shows it up top. */
  sponsor?: boolean;
  children: React.ReactNode;
}) {
  const counts = await getSectionCounts();
  return (
    <div className="mx-auto max-w-[1920px] lg:grid lg:grid-cols-[13rem_minmax(0,1fr)]">
      <aside className="hidden border-r lg:block">
        <nav aria-label="Archive" className="scrollbar-none sticky top-[var(--header-h)] max-h-[calc(100dvh-var(--header-h))] overflow-y-auto py-6 pr-4 pl-2 sm:pl-4">
          <p className="mb-2 px-2 text-fg-3">Archive</p>
          <ul>
            {SECTIONS.map((s) => {
              const on = s.slug === active;
              const n = counts[s.slug];
              return (
                <li key={s.slug}>
                  <Link
                    href={s.href}
                    aria-current={on ? "page" : undefined}
                    className={`tint-${s.slug} press flex items-center justify-between gap-3 rounded-md px-2 py-1.5 transition-colors duration-150 ${
                      s.slug === "launches"
                        ? `mb-1 text-[var(--tint)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tint)_28%,transparent)] ${
                            on
                              ? "bg-[color-mix(in_oklab,var(--tint)_13%,transparent)]"
                              : "bg-[color-mix(in_oklab,var(--tint)_6%,transparent)] hover:bg-[color-mix(in_oklab,var(--tint)_10%,transparent)]"
                          }`
                        : on
                          ? "bg-hover text-[var(--tint)]"
                          : "text-[color-mix(in_oklab,var(--tint)_70%,var(--fg-2))] hover:text-[var(--tint)]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <SectionIcon slug={s.slug} />
                      {s.label}
                    </span>
                    {s.slug === "launches" && !n ? (
                      <span className="rounded-full bg-[var(--tint)] px-1.5 py-px text-[11px] font-medium text-white dark:text-black">New</span>
                    ) : (
                      <span className="text-fg-3 tabular-nums">{n || "Soon"}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 border-t pt-4">
            <Link href="/new" className="flex rounded-md px-2 py-1.5 text-fg-2 transition-colors hover:text-fg">
              New this week
            </Link>
            <Link href="/collections" className="flex rounded-md px-2 py-1.5 text-fg-2 transition-colors hover:text-fg">
              Collections
            </Link>
            <Link href="/blog" className="flex rounded-md px-2 py-1.5 text-fg-2 transition-colors hover:text-fg">
              Journal
            </Link>
            <Link href="/about" className="flex rounded-md px-2 py-1.5 text-fg-2 transition-colors hover:text-fg">
              About
            </Link>
          </div>
          <div className="mt-6 border-t pt-4">
            <p className="mb-2 px-2 text-fg-3">For makers</p>
            <Link
              href="/launches/submit"
              className="press tint-launches mx-2 mb-2 flex h-8 items-center justify-center rounded-md bg-fg font-medium text-bg transition-opacity hover:opacity-85"
            >
              Launch your product
            </Link>
            <Link href="/sponsor" className="flex rounded-md px-2 py-1.5 text-fg-2 transition-colors hover:text-fg">
              Sponsor UIArchives
            </Link>
            <Link href="/badge" className="flex rounded-md px-2 py-1.5 text-fg-2 transition-colors hover:text-fg">
              Get the badge
            </Link>
            <Link href="/pricing" className="flex rounded-md px-2 py-1.5 text-fg-2 transition-colors hover:text-fg">
              Pricing
            </Link>
          </div>
          {sponsor && <SponsorSlot spot="home" compact rotate={active ?? "archive"} className="mx-2 mt-6" />}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
