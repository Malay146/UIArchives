"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { SoundToggle } from "./sound-toggle";
import { CommandTrigger } from "@/components/command/command-menu";
import { SECTIONS } from "@/lib/sections";
import { PlusGlyph18 } from "@/components/icons";
import { SponsorMark, type RotatingSponsor } from "@/components/sponsor/sponsor-rotator";

/** Small tooltip under a header control, shown on hover or keyboard focus. */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-[calc(100%+8px)] left-1/2 z-50 -translate-x-1/2 translate-y-0.5 rounded-md bg-fg px-2 py-1 text-[12px] font-medium whitespace-nowrap text-bg opacity-0 shadow-lg transition-[opacity,transform] duration-150 group-hover/sp:translate-y-0 group-hover/sp:opacity-100 group-focus-visible/sp:translate-y-0 group-focus-visible/sp:opacity-100"
    >
      {children}
    </span>
  );
}

/**
 * Site-wide tools only — the archive's sections live in the sidebar. Below
 * the desktop breakpoint, where there's no sidebar, the sections become a
 * scrolling strip under the bar so nothing hides behind a menu.
 */
export function HeaderClient({ sponsors, start }: { sponsors: RotatingSponsor[]; start: number }) {
  // Everyone shares the pill; who goes first changes daily, so no one is always first.
  const ordered = sponsors.map((_, n) => sponsors[(n + start) % sponsors.length]);
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const sectionLinks = SECTIONS.map((s) => (
    <Link
      key={s.href}
      href={s.href}
      aria-current={isActive(s.href) ? "page" : undefined}
      className={`relative shrink-0 whitespace-nowrap transition-colors ${
        isActive(s.href) ? "text-fg" : "text-fg-2 hover:text-fg"
      }`}
    >
      {s.label}
      {isActive(s.href) && (
        <span aria-hidden="true" className="absolute inset-x-0 -bottom-[11px] h-px bg-fg" />
      )}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-40 border-b bg-bg/85 backdrop-blur-md backdrop-saturate-150">
      <div className="mx-auto flex h-12 max-w-[1920px] items-center gap-8 px-4 sm:px-6">
        <Logo />
        <div className="ml-auto flex items-center gap-3.5 sm:gap-5">
          <div className="tint-launches hidden items-center lg:flex">
            {ordered.length > 0 && (
              <span className="flex h-7 items-center rounded-l-full bg-[color-mix(in_oklab,var(--tint)_9%,var(--bg))] pl-1 shadow-[0_0_0_1px_color-mix(in_oklab,var(--tint)_28%,var(--line))]">
                <span className="mr-0.5 ml-1 rounded-[4px] px-1 py-px text-[10px] leading-none font-semibold tracking-wide text-[var(--tint)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--tint)_40%,transparent)]">
                  AD
                </span>
                {ordered.map((sp, n) => (
                  <a
                    key={sp.id}
                    href={sp.href}
                    target="_blank"
                    rel="sponsored noopener"
                    aria-label={`${sp.title} (sponsored)`}
                    className={`group/sp relative flex h-full min-w-0 items-center gap-1.5 rounded-full pr-1 pl-0.5 transition-colors xl:pr-2.5 hover:bg-[color-mix(in_oklab,var(--tint)_15%,var(--bg))] ${
                      n > 0 ? "before:mr-1.5 before:h-3 before:w-px before:bg-[color-mix(in_oklab,var(--tint)_30%,var(--line))]" : ""
                    }`}
                  >
                    <SponsorMark sp={sp} className="size-5 rounded-full p-0.5" />
                    <span className="hidden max-w-[110px] truncate text-[13px] font-medium text-fg xl:inline">{sp.title}</span>
                    <Tip>Sponsored · Visit {sp.title}</Tip>
                  </a>
                ))}
              </span>
            )}
            <Link
              href="/sponsor?spot=home"
              aria-label="Sponsor UIArchives: put your product here"
              className={`group/sp relative grid h-7 w-7 place-items-center text-fg-2 transition-colors hover:text-[var(--tint)] ${
                ordered.length
                  ? "rounded-r-full border-l border-[color-mix(in_oklab,var(--tint)_28%,var(--line))] bg-[color-mix(in_oklab,var(--tint)_9%,var(--bg))] shadow-[0_0_0_1px_color-mix(in_oklab,var(--tint)_28%,var(--line))] hover:bg-[color-mix(in_oklab,var(--tint)_15%,var(--bg))]"
                  : "rounded-full border border-dashed border-[color-mix(in_oklab,var(--tint)_40%,var(--line-strong))] hover:bg-[color-mix(in_oklab,var(--tint)_9%,var(--bg))]"
              }`}
            >
              <PlusGlyph18 aria-hidden="true" className="size-3" />
              <Tip>{ordered.length ? "Add your product here" : "Your product here · Sponsor"}</Tip>
            </Link>
          </div>
          <Link
            href="/sponsor"
            aria-current={pathname.startsWith("/sponsor") ? "page" : undefined}
            className={`hidden transition-colors md:inline lg:hidden ${pathname.startsWith("/sponsor") ? "text-fg" : "text-fg-2 hover:text-fg"}`}
          >
            Sponsor
          </Link>
          <Link
            href="/blog"
            aria-current={pathname.startsWith("/blog") ? "page" : undefined}
            className={`transition-colors ${pathname.startsWith("/blog") ? "text-fg" : "text-fg-2 hover:text-fg"}`}
          >
            Journal
          </Link>
          <CommandTrigger />
          <Link
            href="/launches/submit"
            className="press inline-flex h-7 items-center rounded-md bg-fg px-2.5 text-[13px] font-medium text-bg transition-opacity hover:opacity-85"
          >
            Launch<span className="hidden sm:inline">&nbsp;a product</span>
          </Link>
          <span className="hidden h-3.5 w-px bg-line-strong sm:block" aria-hidden="true" />
          <div className="flex items-center gap-3.5 sm:gap-4">
            <SoundToggle />
            <ThemeToggle />
          </div>
        </div>
      </div>
      <nav
        aria-label="Sections"
        className="scrollbar-none flex h-10 items-center gap-5 overflow-x-auto border-t px-4 sm:px-6 lg:hidden"
      >
        {sectionLinks}
      </nav>
    </header>
  );
}
