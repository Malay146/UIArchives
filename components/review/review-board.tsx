"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { identifyReviewer, track } from "@/lib/analytics";
import { Sheet, SheetRow, SheetSection } from "@/components/ui/sheet";
import { FilterBar } from "@/components/collection/filter-bar";
import { Button } from "@/components/ui/button";
import { ArrowUpRightGlyph18 } from "@/components/icons";
import {
  type Field as FieldDef,
  type ItemData,
  SECTION_SCHEMAS,
  type SectionKey,
} from "@/lib/section-schemas";

/** Mirrors lib/server/db.ts Item (client-safe copy). */
type Item = {
  id: string;
  section: SectionKey;
  status: "pending" | "approved" | "rejected";
  source: "submission" | "automation";
  origin: string | null;
  data: ItemData;
  submitter_name: string | null;
  submitter_email: string | null;
  review_note: string | null;
  created_at: number;
  /** Launches only: plan, day, payment, badge and link (lib/server/launches.ts LaunchInfo). */
  launch?: LaunchInfo;
};

/** Client-safe copy of lib/server/launches.ts LaunchInfo. */
type LaunchInfo = {
  plan: "list" | "free" | "featured";
  planLabel: string;
  slug: string;
  day: string | null;
  seats: { used: number; total: number | null } | null;
  payment: "none" | "pending" | "paid" | "refunded";
  amount: number | null;
  paidAt: number | null;
  paymentId: string | null;
  badge: "found" | "missing" | null;
  badgeCheckedAt: number | null;
  badgeMisses: number;
  link: string;
  manage: string;
  summary: string;
};

const dayText = (d: string) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const when = (t: number) => new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Plan tag: Featured stands out, free launches are tinted, listings stay quiet. */
function PlanPill({ l }: { l: LaunchInfo }) {
  const tone =
    l.plan === "featured"
      ? "bg-[color-mix(in_oklab,#e5484d_14%,transparent)] text-[#c4373c] dark:text-[#ff8a8d]"
      : l.plan === "free"
        ? "bg-[color-mix(in_oklab,#30a46c_14%,transparent)] text-[#23875a] dark:text-[#6bd9a2]"
        : "bg-hover text-fg-2";
  return (
    <span className={`shrink-0 rounded-[4px] px-1.5 py-px text-[12px] font-medium ${tone}`}>
      {l.planLabel}
      {l.day ? ` · ${dayText(l.day)}` : l.plan === "list" ? "" : " · no day"}
      {l.plan === "featured" && l.payment === "paid" ? " · paid" : ""}
    </span>
  );
}
type Status = Item["status"];

const ago = (t: number) => {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
};

/** Section filter order; a section shows once someone has submitted to it. */
const SECTION_ORDER: SectionKey[] = ["launches", "app-icons", "resources", "designs", "og-images", "skills"];

const titleOf = (it: Item) => String(it.data[SECTION_SCHEMAS[it.section].titleField] ?? "Untitled");
const linkOf = (it: Item) => String(it.data[SECTION_SCHEMAS[it.section].dedupeField] ?? "");

/** Mail providers anyone can sign up to: their domain says nothing about the site. */
const FREE_MAIL = /^(gmail|googlemail|outlook|hotmail|live|yahoo|icloud|me|proton|protonmail|pm|aol|gmx|mail|yandex|zoho|qq|163|126)\./;
/**
 * Does the submitter's email sit on the same domain as the site (e.g.
 * jo@resizedeck.com for resizedeck.com)? A strong hint they own it.
 */
const makerMatches = (it: Item) => {
  const mail = it.submitter_email?.split("@")[1]?.toLowerCase();
  if (!mail || FREE_MAIL.test(mail)) return false;
  let host = "";
  try {
    host = new URL(linkOf(it)).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return false;
  }
  const base = (h: string) => h.split(".").slice(-2).join(".");
  return host === mail || host.endsWith(`.${mail}`) || mail.endsWith(`.${host}`) || base(host) === base(mail);
};

function MakerPill() {
  return (
    <span
      title="The submitter's email is on the same domain as the site"
      className="shrink-0 rounded-[4px] bg-[color-mix(in_oklab,#1d72f2_12%,transparent)] px-1.5 py-px text-[12px] font-medium text-[#1d5fd6] dark:text-[#8ec0ff]"
    >
      Maker email
    </span>
  );
}
const hostOf = (u: string) => {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return u;
  }
};

/**
 * The private review queue. Pending first; open an item to fix any field,
 * preview its media, add a note for the submitter, and approve or reject.
 * Approved items appear on the site immediately; submitters are emailed.
 */
export function ReviewBoard({
  admin,
  initial,
  counts,
  unfinished,
}: {
  admin: string;
  initial: Record<Status, Item[]>;
  counts: Record<string, number>;
  /** Launches started but not booked or paid yet: counted, not listed. */
  unfinished: number;
}) {
  const [items, setItems] = useState(initial);
  const [status, setStatus] = useState<Status>("pending");
  const [section, setSection] = useState<SectionKey | "all">("all");
  const [open, setOpen] = useState<Item | null>(null);
  const [frozen, setFrozen] = useState<Item[]>([]);

  // Only a signed-in reviewer sees this board: flag the browser as internal.
  useEffect(() => identifyReviewer(), []);

  const list = useMemo(
    () => items[status].filter((i) => section === "all" || i.section === section),
    [items, status, section],
  );

  const sectionCounts = useMemo(() => {
    const c: Record<string, number> = { all: items[status].length };
    for (const k of SECTION_ORDER) c[k] = items[status].filter((i) => i.section === k).length;
    return c;
  }, [items, status]);

  const shownSections = useMemo(
    () => SECTION_ORDER.filter((k) => (["pending", "approved", "rejected"] as Status[]).some((s) => items[s].some((i) => i.section === k))),
    [items],
  );

  const openItem = useCallback(
    (it: Item) => {
      setFrozen((f) => (open && f.includes(it) ? f : list));
      setOpen(it);
    },
    [list, open],
  );

  /**
   * After a decision: move the item to its new list (removing it from every
   * other list, so it can only ever be in one state).
   *  - Working through Pending → advance to the next pending item.
   *  - Changing a decided item → stay on it, showing its new state.
   */
  const decided = (updated: Item, from: Status) => {
    setItems((s) => {
      const next = { ...s } as typeof s;
      for (const k of ["pending", "approved", "rejected"] as Status[]) next[k] = s[k].filter((i) => i.id !== updated.id);
      next[updated.status as Status] = [updated, ...next[updated.status as Status]];
      return next;
    });
    if (from === "pending") {
      const idx = frozen.findIndex((i) => i.id === updated.id);
      const nextItem = frozen.filter((i) => i.id !== updated.id)[idx] ?? null;
      setFrozen((f) => f.filter((i) => i.id !== updated.id));
      setOpen(nextItem);
    } else {
      setFrozen((f) => f.map((i) => (i.id === updated.id ? updated : i)));
      setOpen(updated);
    }
  };

  return (
    <div className="mx-auto max-w-[1920px]">
      {/* Header row */}
      <section className="grid gap-8 border-b px-4 pt-10 pb-8 sm:px-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div>
          <h1 className="font-medium">Review</h1>
          <p className="mt-1 text-fg-2">
            What people send through the submit form. Launches arrive once a free day is booked or Featured is paid. Approve or reject each one; the submitter is emailed either way.
            {unfinished > 0 && ` ${unfinished} ${unfinished === 1 ? "launch is" : "launches are"} started but not finished yet.`}
          </p>
        </div>
        <dl className="flex gap-8">
          {(["pending", "approved", "rejected"] as Status[]).map((s) => (
            <div key={s} className="flex flex-col">
              <dt className="text-fg-3 capitalize">{s}</dt>
              <dd className="tabular-nums">{items[s].length}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Filters */}
      <FilterBar
        groups={[
          {
            key: "status",
            label: "Status",
            options: (["pending", "approved", "rejected"] as Status[]).map((s) => ({
              value: s,
              label: s[0].toUpperCase() + s.slice(1),
              count: items[s].length,
              active: s === status,
            })),
          },
          {
            key: "section",
            label: "Section",
            options: [
              { value: "all", label: "All", count: sectionCounts.all, active: section === "all" },
              ...shownSections.map((k) => ({
                value: k,
                label: SECTION_SCHEMAS[k].label,
                count: sectionCounts[k],
                active: section === k,
                disabled: section !== k && sectionCounts[k] === 0,
              })),
            ],
          },
        ]}
        onToggle={(key, value) => (key === "status" ? setStatus(value as Status) : setSection(value as SectionKey | "all"))}
      />

      {/* Queue */}
      {list.length === 0 ? (
        <div className="px-4 py-16 sm:px-6">
          <p>{status === "pending" ? "All caught up." : `Nothing ${status} yet.`}</p>
          <p className="mt-1 text-fg-2">
            {status === "pending" ? "New submissions will appear here." : ""}
          </p>
        </div>
      ) : (
        <ul>
          {list.map((it) => (
            <li key={it.id} className="group relative border-b transition-colors hover:bg-hover">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => openItem(it)}
                className="absolute inset-0 outline-none focus-visible:outline focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-fg"
              >
                <span className="sr-only">Review {titleOf(it)}</span>
              </button>
              <div className="grid grid-cols-[48px_minmax(0,1fr)] items-center gap-4 px-4 py-3 sm:px-6 md:grid-cols-[48px_minmax(0,1fr)_9rem_12rem_6rem]">
                <Thumb item={it} />
                <div className="min-w-0">
                  <p className="truncate font-medium">{titleOf(it)}</p>
                  <p className="truncate text-[13px] text-fg-3">
                    {it.launch && <><PlanPill l={it.launch} />{" "}</>}
                    {hostOf(linkOf(it))}
                    {makerMatches(it) && <> <MakerPill /></>}
                  </p>
                </div>
                <span className="hidden text-fg-2 md:block">{SECTION_SCHEMAS[it.section].label}</span>
                <span className="hidden truncate text-fg-2 md:block">
                  {it.source === "submission" ? (it.submitter_name ?? "Submission") : `Auto · ${it.origin ?? "—"}`}
                </span>
                <span className="hidden text-right text-fg-3 tabular-nums md:block">{ago(it.created_at)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Sheet item={open} list={frozen} onSelect={openItem} onClose={() => setOpen(null)}>
        {(it) => <Editor key={it.id} item={it} onDecided={decided} />}
      </Sheet>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Thumb({ item }: { item: Item }) {
  const img = (item.data.image ?? item.data.poster) as string | undefined;
  const round = item.section === "app-icons" ? "rounded-[22%]" : "rounded-md";
  if (img)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img} alt="" loading="lazy" className={`size-12 object-cover ${round} bg-hover shadow-[0_0_0_1px_var(--line)]`} />;
  return (
    <span className="grid size-12 place-items-center rounded-md bg-hover text-[11px] text-fg-3">
      {SECTION_SCHEMAS[item.section].label.slice(0, 2)}
    </span>
  );
}

function StatusPill({ status }: { status: Status }) {
  const tone =
    status === "approved"
      ? "bg-[color-mix(in_oklab,#16a34a_14%,transparent)] text-[#15803d] dark:text-[#4ade80]"
      : status === "rejected"
        ? "bg-[color-mix(in_oklab,#dc2626_12%,transparent)] text-[#b91c1c] dark:text-[#f87171]"
        : "bg-hover text-fg-2";
  return <span className={`shrink-0 rounded-[4px] px-1.5 py-px text-[12px] font-medium capitalize ${tone}`}>{status}</span>;
}

function Editor({ item, onDecided }: { item: Item; onDecided: (updated: Item, from: Status) => void }) {
  const schema = SECTION_SCHEMAS[item.section];
  const [data, setData] = useState<ItemData>(item.data);
  const [note, setNote] = useState(item.review_note ?? "");
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = (k: string, v: string | string[]) => setData((d) => ({ ...d, [k]: v }));

  const decide = async (action: "approve" | "reject") => {
    setBusy(action);
    setError(null);
    const res = await fetch("/api/review", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: item.id, action, data, note }),
    });
    const body = (await res.json().catch(() => ({}))) as { error?: string; item?: Item; warning?: string };
    setBusy(null);
    if (!res.ok || !body.item) return setError(body.error ?? "Something went wrong.");
    // The item leaves the queue next, so an inline message would vanish with it.
    if (body.warning) window.alert(body.warning);
    track("review_decision", { action, section: item.section, source: item.source, origin: item.origin ?? undefined, was: item.status });
    onDecided(body.item, item.status);
  };

  const link = linkOf({ ...item, data });
  const video = data.video as string | undefined;
  const image = data.image as string | undefined;

  return (
    <article className="px-4 pt-8 pb-16 sm:px-8">
      <p className="text-[12px] text-fg-3">
        {schema.label} · {item.source === "submission" ? "Submitted" : `Found by ${item.origin ?? "automation"}`} · {ago(item.created_at)}
      </p>
      <h2 id="sheet-title" className="mt-1 text-[17px] font-medium tracking-[-0.01em]">
        {titleOf({ ...item, data })}
      </h2>
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-fg-2 hover:text-fg">
          {hostOf(link)} <ArrowUpRightGlyph18 aria-hidden="true" className="size-2.5" />
        </a>
      )}

      {/* Media preview */}
      {(video || image) && (
        <div className="mt-6 overflow-hidden rounded-lg bg-hover shadow-[0_0_0_1px_var(--line-strong)]">
          {video ? (
            <video src={video} poster={data.poster as string | undefined} controls muted loop playsInline className="block w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt=""
              className={item.section === "app-icons" ? "mx-auto my-8 block size-40 rounded-[22%]" : "block w-full"}
            />
          )}
        </div>
      )}

      {item.launch && <LaunchDetails l={item.launch} />}

      {item.source === "submission" && (
        <SheetSection title="From">
          <p>
            {item.submitter_name} <span className="text-fg-3">· {item.submitter_email}</span>
          </p>
          <p className="mt-1 text-[13px] text-fg-3">
            {makerMatches(item) ? (
              <span className="inline-flex items-center gap-2">
                <MakerPill /> Their email is on the site&apos;s own domain, a good sign they made it.
              </span>
            ) : (
              "Their email isn't on the site's domain, so ownership isn't shown here. Free launches still need the badge on the site."
            )}
          </p>
        </SheetSection>
      )}

      <SheetSection title="Details">
        <div className="flex flex-col gap-5">
          {schema.fields
            .filter((f) => f.type !== "file")
            .map((f) => (
              <EditField key={f.key} field={f} value={data[f.key]} onChange={(v) => set(f.key, v)} />
            ))}
        </div>
      </SheetSection>

      <SheetSection title={item.submitter_email ? "Note to submitter" : "Note"}>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder={item.submitter_email ? "Optional — included in the email" : "Optional"}
          className="field-sizing-content min-h-16 w-full resize-none border-0 border-b border-line-strong bg-transparent py-2 outline-none placeholder:text-fg-3 focus:border-fg"
        />
      </SheetSection>

      <div className="sticky bottom-0 -mx-4 mt-10 flex items-center justify-between gap-4 border-t bg-bg px-4 py-4 sm:-mx-8 sm:px-8">
        <p className="flex min-w-0 items-center gap-2 text-[13px]" aria-live="polite">
          {error ? (
            `× ${error}`
          ) : (
            <>
              <StatusPill status={item.status} />
              <span className="truncate text-fg-3">
                {item.status === "pending" ? "Not live yet." : item.status === "approved" ? "Live on the site." : "Not on the site."}
              </span>
            </>
          )}
        </p>
        <div className="flex shrink-0 gap-2">
          {/* Only the actions that change something: one state at a time. */}
          {item.status !== "rejected" && (
            <Button variant="secondary" data-sound="toggle-off" disabled={!!busy} onClick={() => decide("reject")}>
              {busy === "reject" ? "Rejecting…" : item.status === "approved" ? "Unpublish" : "Reject"}
            </Button>
          )}
          {item.status !== "approved" && (
            <Button data-sound="toggle-on" disabled={!!busy} onClick={() => decide("approve")}>
              {busy === "approve" ? "Approving…" : item.status === "rejected" ? "Approve instead" : "Approve"}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}

function EditField({
  field: f,
  value,
  onChange,
}: {
  field: FieldDef;
  value: ItemData[string];
  onChange: (v: string | string[]) => void;
}) {
  const label = (
    <span className="flex justify-between text-fg-2">
      <span>{f.label}</span>
      {f.required && !value?.length && <span className="text-fg">Needed to approve</span>}
    </span>
  );

  if (f.type === "select" || f.type === "multiselect") {
    const cur = Array.isArray(value) ? value : value ? [String(value)] : [];
    return (
      <div className="flex flex-col gap-2">
        {label}
        <div className="flex flex-wrap gap-1.5">
          {f.options!.map((o) => {
            const on = cur.includes(o);
            return (
              <button
                key={o}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  onChange(f.type === "select" ? o : on ? cur.filter((v) => v !== o) : [...cur, o])
                }
                className={`press h-7 rounded-md px-2.5 transition-colors duration-150 ${
                  on ? "bg-fg text-bg" : "text-fg-2 shadow-[inset_0_0_0_1px_var(--line-strong)] hover:text-fg"
                }`}
              >
                {o}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const text = Array.isArray(value) ? value.join(", ") : String(value ?? "");
  const common =
    "w-full border-0 border-b border-line-strong bg-transparent py-1.5 outline-none placeholder:text-fg-3 focus:border-fg";
  return (
    <label className="flex flex-col gap-1">
      {label}
      {f.type === "textarea" ? (
        <textarea value={text} onChange={(e) => onChange(e.target.value)} rows={2} className={`field-sizing-content min-h-12 resize-none ${common}`} />
      ) : (
        <input
          value={text}
          onChange={(e) => onChange(f.type === "tags" ? e.target.value.split(",").map((s) => s.trim()) : e.target.value)}
          className={common}
          placeholder={f.placeholder}
        />
      )}
    </label>
  );
}

/** The launch's plan, day, payment, badge and link, for the review sheet. */
function LaunchDetails({ l }: { l: LaunchInfo }) {
  return (
    <SheetSection title="Launch">
      <dl>
        <SheetRow label="Plan"><PlanPill l={l} /></SheetRow>
        <SheetRow label="Day">{l.day ? `${dayText(l.day)} (UTC)` : <span className="text-fg-2">Not picked yet</span>}</SheetRow>
        {l.seats && (
          <SheetRow label="Booked that day">
            {l.seats.total
              ? `${l.seats.used} of ${l.seats.total} Featured`
              : `${l.seats.used} free launches (no limit)`}
          </SheetRow>
        )}
        {l.plan === "featured" && (
          <SheetRow label="Payment">
            {l.payment === "paid"
              ? `Paid $${((l.amount ?? 0) / 100).toFixed(2)}${l.paidAt ? ` · ${when(l.paidAt)}` : ""}`
              : l.payment === "refunded"
                ? "Refunded"
                : l.payment === "pending"
                  ? "Checkout opened, not paid"
                  : "Not paid"}
            {l.paymentId && <span className="block text-[12px] text-fg-3">{l.paymentId}</span>}
          </SheetRow>
        )}
        {l.badge && (
          <SheetRow label="Badge">
            {l.badge === "found" ? "Found on their site" : "Not found"}
            {l.badgeCheckedAt && (
              <span className="block text-[12px] text-fg-3">
                Checked {when(l.badgeCheckedAt)}
                {l.badgeMisses ? ` · ${l.badgeMisses} miss${l.badgeMisses > 1 ? "es" : ""}` : ""}
              </span>
            )}
          </SheetRow>
        )}
        <SheetRow label="Link to their site">{l.link}</SheetRow>
        <SheetRow label="Page">
          <a href={`/launches/${l.slug}`} target="_blank" rel="noopener" className="link">/launches/{l.slug}</a>
        </SheetRow>
        <SheetRow label="Maker's booking link">
          <a href={l.manage} target="_blank" rel="noopener" className="link">Open</a>
        </SheetRow>
      </dl>
      {l.payment === "paid" && <p className="mt-2 text-[13px] text-fg-3">Rejecting refunds the payment in full, automatically.</p>}
    </SheetSection>
  );
}
