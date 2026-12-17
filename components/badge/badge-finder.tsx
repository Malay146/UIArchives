"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BadgeEmbed } from "@/components/badge/badge-embed";
import { VerifiedMark } from "@/components/badge/verified-mark";
import { VerifyBadge } from "@/components/badge/verify-badge";
import { ArrowUpRightGlyph18 } from "@/components/icons";

/** A listing a badge can point to: a resource or a launch, by its page path. */
export type BadgeListing = { title: string; path: string; domain: string; verified: boolean };

const ORIGIN = "https://uiarchives.com";
const norm = (s: string) => s.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").trim();

/**
 * Find your resource, then copy a badge that links to its page.
 * Matches on name or domain, so a maker can paste their site's address.
 */
export function BadgeFinder({ listings, initial }: { listings: BadgeListing[]; initial?: string }) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<BadgeListing | undefined>(() => listings.find((l) => l.path === initial || l.path.endsWith(`/${initial}`)));

  const results = useMemo(() => {
    const q = norm(query);
    if (!q) return [];
    return listings
      .filter((l) => l.title.toLowerCase().includes(q) || l.domain.includes(q))
      .sort((a, b) => Number(b.title.toLowerCase().startsWith(q)) - Number(a.title.toLowerCase().startsWith(q)))
      .slice(0, 6);
  }, [query, listings]);

  const pageUrl = picked ? `${ORIGIN}${picked.path}` : ORIGIN;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <label htmlFor="badge-search" className="mb-2 flex justify-between text-fg-2">
          <span>1. Find your product</span>
          <span className="text-fg-3">Name or website</span>
        </label>
        <input
          id="badge-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. uibrik or uibrik.com"
          autoComplete="off"
          className="h-10 w-full rounded-md bg-bg px-3 text-fg shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none placeholder:text-fg-3 focus:shadow-[inset_0_0_0_1px_var(--fg-3)]"
        />
        {query && (
          <ul className="mt-2 overflow-hidden rounded-lg shadow-[0_0_0_1px_var(--line)]" aria-label="Matching listings">
            {results.map((l) => (
              <li key={l.path} className="border-b last:border-b-0">
                <button
                  type="button"
                  onClick={() => {
                    setPicked(l);
                    setQuery("");
                  }}
                  className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors hover:bg-hover"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate font-medium">{l.title}</span>
                    {l.verified && <VerifiedMark className="size-3.5" />}
                  </span>
                  <span className="shrink-0 text-[13px] text-fg-3">{l.domain}</span>
                </button>
              </li>
            ))}
            {results.length === 0 && (
              <li className="px-4 py-3 text-fg-2">
                Not listed yet.{" "}
                <Link href="/launches/submit" className="link font-medium text-fg">
                  Launch it
                </Link>{" "}
                and you&apos;ll get your badge when it&apos;s approved.
              </li>
            )}
          </ul>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-baseline justify-between gap-4 text-fg-2">
          <span>2. Copy your badge</span>
          {picked ? (
            <Link href={picked.path} className="link inline-flex items-center gap-1 text-[13px] hover:text-fg">
              Links to {picked.title} on UIArchives <ArrowUpRightGlyph18 aria-hidden="true" className="size-2.5" />
            </Link>
          ) : (
            <span className="text-[13px] text-fg-3">Links to the UIArchives home page until you pick one</span>
          )}
        </div>
        <BadgeEmbed pageUrl={pageUrl} />
      </div>

      <div className="space-y-3">
        <p className="text-fg-2">3. Paste it into your site&apos;s footer, then verify it to get the Verified mark on your listing.</p>
        {picked && <VerifyBadge key={picked.path} path={picked.path} verified={picked.verified} />}
      </div>
    </div>
  );
}
