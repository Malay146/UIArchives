"use client";

import { useState } from "react";
import { CopyButton } from "@/components/collection/copy-button";
import { VerifyBadge } from "./verify-badge";
import { BADGE_HEIGHT, BADGE_THEMES, BADGE_WIDTH, badgeSnippet, type BadgeTheme } from "@/lib/badge";

/**
 * The badge a maker can add to their site: a light/dark choice, a preview on
 * a matching background, and the HTML to copy. `pageUrl` is the page the
 * badge links to, usually the maker's own page on UIArchives.
 */
export function BadgeEmbed({
  pageUrl,
  verify,
  className = "",
}: {
  pageUrl: string;
  /** Show "Verify my badge" for this listing page (e.g. /resources/uibrik). */
  verify?: { path: string; verified: boolean };
  className?: string;
}) {
  const [theme, setTheme] = useState<BadgeTheme>("light");
  const snippet = badgeSnippet(pageUrl, theme);
  return (
    <>
    <div className={`overflow-hidden rounded-lg shadow-[0_0_0_1px_var(--line)] ${className}`}>
      <div
        className={`flex h-32 items-center justify-center transition-colors duration-150 ${theme === "dark" ? "bg-black" : "bg-white"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/badge/featured-${theme}.svg`} alt="Featured on UIArchives" width={BADGE_WIDTH} height={BADGE_HEIGHT} />
      </div>
      <div className="flex flex-col gap-3 border-t p-3">
        <div className="flex items-center justify-between gap-3">
          <div role="group" aria-label="Badge style" className="flex gap-1.5">
            {BADGE_THEMES.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={theme === t}
                onClick={() => setTheme(t)}
                className={`press h-7 rounded-md px-2.5 capitalize transition-colors duration-150 ${
                  theme === t ? "bg-fg text-bg" : "text-fg-2 shadow-[inset_0_0_0_1px_var(--line-strong)] hover:text-fg"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <CopyButton value={snippet} label="Copy HTML" />
        </div>
        <pre className="overflow-x-auto rounded-md bg-hover px-3 py-2.5 font-mono text-[12px] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere] text-fg-2 select-all">
          {snippet}
        </pre>
      </div>
    </div>
    {verify && <VerifyBadge path={verify.path} verified={verify.verified} />}
    </>
  );
}
