import Link from "next/link";
import { Mark } from "./logo";
import { BadgeMarquee } from "./badge-marquee";

export function Footer() {
  return (
    <footer className="mt-32 border-t">
      <div className="mx-auto flex max-w-[1920px] flex-col gap-6 px-4 py-10 text-fg-2 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col items-start gap-3">
          <div className="flex items-center gap-1.5">
            <Mark className="size-4 text-fg" />
            <span>
              UIArchives — an open index, maintained by hand.
            </span>
          </div>
          <BadgeMarquee />
          <p className="flex gap-4 text-[13px] text-fg-3">
            <Link href="/terms" className="hover:text-fg">Terms</Link>
            <Link href="/privacy" className="hover:text-fg">Privacy</Link>
            <Link href="/refunds" className="hover:text-fg">Refunds</Link>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/new" className="link hover:text-fg">
            New
          </Link>
          <Link href="/collections" className="link hover:text-fg">
            Collections
          </Link>
          <Link href="/about" className="link hover:text-fg">
            About
          </Link>
          <Link href="/launches/submit" className="link hover:text-fg">
            Launch
          </Link>
          <Link href="/sponsor" className="link hover:text-fg">
            Sponsor
          </Link>
          <Link href="/pricing" className="link hover:text-fg">
            Pricing
          </Link>
          <Link href="/badge" className="link hover:text-fg">
            Badge
          </Link>
        </div>
      </div>
    </footer>
  );
}
