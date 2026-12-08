import Link from "next/link";
import { Logo } from "@/components/directory/logo";
import { sectionLabel, type NewEntry } from "@/lib/server/whats-new";

/** A compact, numbered-free list of archive entries from any section. */
export function EntryList({ entries, showSection = true }: { entries: NewEntry[]; showSection?: boolean }) {
  return (
    <ul className="border-t">
      {entries.map((e) => (
        <li key={e.path} className="border-b">
          <Link href={e.path} className="group flex items-center gap-4 py-3 transition-colors hover:bg-hover sm:-mx-2 sm:px-2">
            <Thumb entry={e} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium group-hover:underline group-hover:underline-offset-4">{e.title}</span>
              <span className="block truncate text-[13px] text-fg-3">{e.meta}</span>
            </span>
            {showSection && <span className="hidden shrink-0 text-[13px] text-fg-3 sm:block">{sectionLabel(e.section)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Thumb({ entry: e }: { entry: NewEntry }) {
  if (e.thumb.kind === "logo") return <Logo resource={e.thumb.resource} className="size-10 shrink-0" />;
  if (e.thumb.kind === "image") {
    return (
      <span className="relative block h-10 w-[76px] shrink-0 overflow-hidden rounded-[6px] bg-hover shadow-[0_0_0_1px_var(--line)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={e.thumb.src}
          alt=""
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 size-full ${e.thumb.fit === "cover" ? "object-cover" : "object-contain p-1"}`}
        />
      </span>
    );
  }
  return <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-[6px] bg-hover font-mono text-[12px] text-fg-3">/</span>;
}
