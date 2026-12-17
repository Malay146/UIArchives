"use client";

import { useState } from "react";
import { CheckGlyph18 } from "@/components/icons";
import { Field } from "@/components/ui/field";
import { Glow, SPOTLIGHT, Spark } from "@/components/site/spotlight";
import { SpotPreview } from "./spot-preview";
import { track } from "@/lib/analytics";
import { PRICES, SPONSOR_LABEL, SPONSOR_SEATS, SPONSOR_WHERE, dayLabel, usd, type SponsorSpot } from "@/lib/launch-rules";

const SPOTS: SponsorSpot[] = ["home", "page"];

export function SponsorForm({ weeks, initial, ready }: { weeks: Record<SponsorSpot, { week: string; left: number }[]>; initial: SponsorSpot; ready: boolean }) {
  const [spot, setSpot] = useState<SponsorSpot>(initial);
  const firstOpen = (s: SponsorSpot) => weeks[s].find((w) => w.left > 0)?.week ?? "";
  const [week, setWeek] = useState(firstOpen(initial));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState({ title: "", tagline: "" });

  const pick = (s: SponsorSpot) => {
    setSpot(s);
    if (!weeks[s].find((w) => w.week === week)?.left) setWeek(firstOpen(s));
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/sponsors", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ spot, week, ...Object.fromEntries(fd) }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; url?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Something went wrong.");
      track("sponsor_checkout_opened", { spot });
      window.location.assign(data.url);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  const price = spot === "home" ? PRICES.home : PRICES.page;

  return (
    <form
      onSubmit={submit}
      onChange={(e) => {
        const f = e.currentTarget;
        const v = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? "").trim();
        setDraft({ title: v("title"), tagline: v("tagline") });
      }}
      className="tint-launches flex flex-col gap-10"
      noValidate
    >
      <section aria-label="Spot" className="grid gap-3 sm:grid-cols-2">
        {SPOTS.map((key) => {
          const on = spot === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={on}
              onClick={() => pick(key)}
              className={`press flex flex-col rounded-xl p-4 text-left transition-[box-shadow,background-color] duration-150 ${
                on ? "shadow-[0_0_0_1.5px_var(--fg)]" : "shadow-[0_0_0_1px_var(--line-strong)] hover:bg-hover"
              }`}
            >
              <SpotPreview spot={key} name={draft.title || "Your product"} />
              <span className="mt-4 flex items-center justify-between gap-3">
                <span className="font-medium">{SPONSOR_LABEL[key]}</span>
                <span className={`grid size-4 place-items-center rounded-full ${on ? "bg-fg" : "shadow-[inset_0_0_0_1.5px_var(--line-strong)]"}`}>
                  {on && <span className="size-1.5 rounded-full bg-bg" />}
                </span>
              </span>
              <span className="mt-2">
                <span className="text-[22px] font-medium tracking-[-0.02em]">{usd(key === "home" ? PRICES.home : PRICES.page)}</span>
                <span className="ml-1.5 text-fg-3">per week</span>
              </span>
              <ul className="mt-3 flex flex-col gap-1.5 text-fg-2">
                {[
                  ...SPONSOR_WHERE[key],
                  key === "home" ? `${SPONSOR_SEATS.home} sponsors a week, side by side` : `${SPONSOR_SEATS.page} sponsors a week, rotated across pages`,
                ].map((x) => (
                  <li key={x} className="flex gap-2">
                    <CheckGlyph18 aria-hidden="true" className="mt-1 size-3 shrink-0 text-fg" />
                    {x}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </section>

      <section aria-labelledby="week">
        <h2 id="week" className="mb-1 font-medium">Week</h2>
        <p className="mb-4 text-fg-2">Monday to Sunday, UTC. Only {SPONSOR_SEATS[spot]} sponsors a week; sold-out weeks are greyed out.</p>
        <div className="flex flex-wrap gap-2">
          {weeks[spot].map((w) => {
            const on = w.week === week;
            return (
              <button
                key={w.week}
                type="button"
                disabled={!w.left}
                aria-pressed={on}
                onClick={() => setWeek(w.week)}
                className={`press flex h-12 flex-col items-center justify-center rounded-md px-3 leading-tight transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-35 ${
                  on ? "bg-fg text-bg" : "shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-hover"
                }`}
              >
                <span>{dayLabel(w.week, { month: "short", day: "numeric" })}</span>
                <span className={`text-[11px] ${on ? "text-bg/70" : w.left === 1 ? "text-[var(--tint)]" : "text-fg-3"}`}>
                  {w.left ? `${w.left} left` : "Sold out"}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="details" className="flex flex-col gap-7">
        <h2 id="details" className="font-medium">What to show</h2>
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
          <input name="company" tabIndex={-1} autoComplete="off" />
        </div>
        <Field name="title" label="Product name" placeholder="e.g. Radix UI" required />
        <Field name="url" label="Website" type="url" placeholder="https://" required />
        <Field name="tagline" label="One line" placeholder="What it is, up to 80 characters" maxLength={80} required />
        <div className="grid gap-7 sm:grid-cols-2">
          <Field name="name" label="Your name" autoComplete="name" required />
          <Field name="email" label="Your email" type="email" autoComplete="email" hint="For the receipt" required />
        </div>
        <div>
          <p className="mb-2 text-fg-3">How it will look</p>
          <span className={`flex items-center gap-4 p-4 sm:p-5 ${SPOTLIGHT}`}>
            <Glow />
            <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-hover text-[17px] font-medium text-fg-2">
              {(draft.title || "Y").slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[12px] text-fg-3">
                <Spark className="size-3.5" />
                Sponsored
              </span>
              <span className="mt-0.5 block truncate font-medium">{draft.title || "Your product"}</span>
              <span className="block truncate text-fg-2">{draft.tagline || "Your one line goes here."}</span>
            </span>
            <span className="hidden h-9 shrink-0 items-center rounded-md px-4 font-medium shadow-[0_0_0_1px_var(--line-strong)] sm:inline-flex">Visit</span>
          </span>
          <p className="mt-2 text-[13px] text-fg-3">We use your site&apos;s icon as the logo.</p>
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className={error ? "text-fg" : "text-fg-3"}>
          {error ? `× ${error}` : "Non-refundable once paid, unless we can't approve or run it."}
        </p>
        <button
          type="submit"
          disabled={busy || !week || !ready}
          className="press inline-flex h-9 shrink-0 items-center justify-center rounded-md bg-fg px-4 font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40"
        >
          {busy ? "Opening checkout…" : !ready ? "Payments open soon" : `Pay ${usd(price)} and book`}
        </button>
      </div>
    </form>
  );
}
