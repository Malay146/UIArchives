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
        </div>
        <div className="flex items-center gap-5">
          <Link href="/new" className="link hover:text-fg">
            New
          </Link>
          <Link href="/collections" className="link hover:text-fg">
            Collections
          </Link>
          <Link href="/about" className="link hover:text-fg">
            About
          </Link>
          <Link href="/submit/resources" className="link hover:text-fg">
            Submit
          </Link>
        </div>
      </div>
    </footer>
  );
}
