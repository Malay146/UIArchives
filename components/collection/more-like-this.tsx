import { SheetSection } from "@/components/ui/sheet";

/**
 * The last section of every panel: a few items like this one, opened in
 * place. Same title and spacing in every section, so it reads as one system.
 */
export function MoreLikeThis<T>({
  items,
  getKey,
  open,
  render,
  columns = "grid-cols-2",
}: {
  items: T[];
  getKey: (item: T) => string;
  open: (item: T, via: "related") => void;
  render: (item: T) => React.ReactNode;
  columns?: string;
}) {
  if (!items.length) return null;
  return (
    <SheetSection title="More like this">
      <ul className={`grid gap-3 ${columns}`}>
        {items.map((x) => (
          <li key={getKey(x)}>
            <button type="button" onClick={() => open(x, "related")} className="group block w-full text-left outline-none">
              {render(x)}
            </button>
          </li>
        ))}
      </ul>
    </SheetSection>
  );
}
