"use client";

import { useState } from "react";
import Link from "next/link";
import { BadgeEmbed } from "@/components/badge/badge-embed";
import { LaunchCalendar } from "./launch-calendar";
import { CheckGlyph18 } from "@/components/icons";
import { Glow, Spark } from "@/components/site/spotlight";
import { track } from "@/lib/analytics";
import { FEATURED_PER_DAY, LIST_PER_DAY, PRICES, dayLabel, today, usd, type DaySlots, type LaunchPlan } from "@/lib/launch-rules";

export type PlanPickerProps = {
  id: string;
  token: string;
  title: string;
  pageUrl: string;
  status: "pending" | "approved" | "rejected";
  plan: LaunchPlan;
  day: string | null;
  paid: boolean;
  badgeFound: boolean;
  slots: DaySlots[];
  nextFree: string | null;
  paymentsReady: boolean;
  justPaid: boolean;
};

const PLANS: { key: LaunchPlan; name: string; price: string; points: string[]; note?: string }[] = [
  {
    key: "featured",
    name: "Featured launch",
    price: usd(PRICES.featured),
    points: ["Pinned first on its day, labelled Featured", "Any open day, from tomorrow", "No badge needed", "Your page and a link to your site, marked sponsored"],
    note: "One-time, non-refundable. Refunded only if it isn't approved.",
  },
  {
    key: "free",
    name: "Free launch",
    price: "Free",
    points: ["24 hours on the launch board", "Any day from tomorrow, no daily limit", "A followed link from your launch day, while the badge stays", "Needs our badge on your site"],
  },
  {
    key: "list",
    name: "Just list it",
    price: "Free",
    points: ["Your page in the directory", "A followed link from the day you pick", `Only ${LIST_PER_DAY} listings a day`, "Not on the launch board, no badge"],
  },
];

/** Whole days from today (UTC) to an ISO day. */
const daysAway = (d: string) => Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${today()}T00:00:00Z`)) / 86_400_000);
const away = (d: string) => {
  const n = daysAway(d);
  return n <= 1 ? "tomorrow" : `in ${n} days`;
};


export function PlanPicker(p: PlanPickerProps) {
  const firstOpen = (plan: LaunchPlan) =>
    plan === "free"
      ? (p.slots[0]?.day ?? null)
      : (p.slots.find((s) => (plan === "featured" ? s.featured < FEATURED_PER_DAY : s.list < LIST_PER_DAY))?.day ?? null);

  const [plan, setPlan] = useState<LaunchPlan>(p.paid ? "featured" : p.plan === "list" && !p.day ? "featured" : p.plan);
  const [day, setDay] = useState<string | null>(p.day ?? firstOpen(p.plan === "list" ? "featured" : p.plan));
  const [badge, setBadge] = useState<"unknown" | "checking" | "found" | "missing">(p.badgeFound ? "found" : "unknown");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<null | { plan: LaunchPlan; day: string | null }>(p.justPaid && p.paid ? { plan: "featured", day: p.day } : null);

  const post = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/launches/${p.id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: p.token, ...body }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; url?: string; found?: boolean; paid?: boolean };
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    return data;
  };

  const choose = (k: LaunchPlan) => {
    setPlan(k);
    setError("");
    track("launch_plan_viewed", { plan: k });
    if (k === "free") {
      if (!day) setDay(firstOpen("free"));
      return;
    }
    const full = (d: string | null) => {
      const s = p.slots.find((x) => x.day === d);
      return !s || (k === "featured" ? s.featured >= FEATURED_PER_DAY : s.list >= LIST_PER_DAY);
    };
    if (full(day)) setDay(firstOpen(k));
  };

  const checkBadge = async () => {
    setBadge("checking");
    setError("");
    try {
      const r = await post({ action: "badge" });
      setBadge(r.found ? "found" : "missing");
    } catch (e) {
      setBadge("missing");
      setError((e as Error).message);
    }
  };

  const confirm = async () => {
    setBusy(true);
    setError("");
    try {
      if (plan === "featured" && !p.paid) {
        const r = await post({ action: "checkout", plan, day });
        if (r.url) {
          track("launch_checkout_opened", {});
          window.location.assign(r.url);
          return;
        }
      } else {
        await post({ action: plan === "featured" ? "checkout" : "plan", plan, day });
      }
      setDone({ plan, day });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (p.status === "rejected") {
    return (
      <div className="rounded-xl p-6 shadow-[0_0_0_1px_var(--line-strong)]">
        <p className="font-medium">This launch wasn&apos;t approved.</p>
        <p className="mt-1 text-fg-2">{p.paid ? "Your payment is refunded in full." : "You can launch something else any time."}</p>
        <Link href="/launches/submit" className="link mt-3 inline-block text-fg">Launch another product</Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-xl p-6 shadow-[0_0_0_1px_var(--line-strong)]">
        <span className="grid size-8 place-items-center rounded-full bg-fg text-bg">
          <CheckGlyph18 className="size-3.5" aria-hidden="true" />
        </span>
        <p className="text-[17px] font-medium">
          {done.plan === "list"
            ? `${p.title} is listed from ${dayLabel(done.day!, { weekday: "long", month: "long", day: "numeric" })}.`
            : `${p.title} launches on ${dayLabel(done.day!, { weekday: "long", month: "long", day: "numeric" })}.`}
        </p>
        <p className="max-w-[52ch] text-fg-2">
          {done.plan === "featured"
            ? "Featured and pinned first on its day. "
            : done.plan === "free"
              ? "Keep the badge on your site: we check it daily, and your link is followed from your day while it's there. "
              : "Your page goes up once it's approved; the link to your site is followed from that day. "}
          A person reviews every launch. We&apos;ll email you once it&apos;s been looked at. You can come back to this page from the link in your email to change the day.
        </p>
        <div className="mt-2 flex gap-5">
          <button type="button" className="link text-fg" onClick={() => setDone(null)}>
            Change plan or day
          </button>
          <Link href="/launches" className="link text-fg-2 hover:text-fg">
            See today&apos;s launches
          </Link>
        </div>
      </div>
    );
  }

  const featuredFirst = firstOpen("featured");
  const badgeSection = (
        <section aria-labelledby="badge">
          <h2 id="badge" className="mb-1 font-medium">Step 1 · Add the badge to your site</h2>
          <p className="mb-4 max-w-[62ch] text-fg-2">
            Free launches carry the UIArchives badge. Paste it into your site&apos;s footer, then press Check. It links to your
            launch page, and we check it daily until your day. In a hurry, or rather not add it? Take a Featured launch.
          </p>
          <BadgeEmbed pageUrl={p.pageUrl} />
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={checkBadge}
              disabled={badge === "checking"}
              className="press inline-flex h-9 items-center rounded-md px-4 font-medium text-fg shadow-[0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover disabled:opacity-50"
            >
              {badge === "checking" ? "Checking…" : badge === "found" ? "Check again" : "Check my site"}
            </button>
            <span aria-live="polite" className={badge === "found" ? "text-fg" : "text-fg-2"}>
              {badge === "found" && "Found it. Your free launch is ready to book."}
              {badge === "missing" && "Not found yet. Use the code above as it is: it must link to your launch page, without nofollow, on a published page."}
            </span>
          </div>
        </section>
  );

  const seatsFor = (s: DaySlots) => (plan === "featured" ? { taken: s.featured, total: FEATURED_PER_DAY } : { taken: s.list, total: LIST_PER_DAY });
  const needBadge = plan === "free" && badge !== "found";
  const cta =
    plan === "featured" && !p.paid ? `Pay ${usd(PRICES.featured)} and book` : plan === "free" ? "Book free launch" : plan === "featured" ? "Save day" : "List it";

  return (
    <div className="tint-launches flex flex-col gap-10 pb-28">
      {p.paid && (
        <p className="rounded-lg bg-hover px-4 py-3 text-fg">
          Your Featured launch is paid. You can still move it to another open day.
        </p>
      )}

      <section aria-label="Plan" className="grid gap-3 md:grid-cols-2">
        {PLANS.filter((x) => x.key !== "list").map((pl) => {
          const on = plan === pl.key;
          const locked = p.paid && pl.key !== "featured";
          return (
            <button
              key={pl.key}
              type="button"
              disabled={locked}
              aria-pressed={on}
              onClick={() => choose(pl.key)}
              className={`press relative flex flex-col rounded-xl p-4 text-left transition-[box-shadow,background-color] duration-150 disabled:opacity-40 ${
                on ? "shadow-[0_0_0_1.5px_var(--fg)]" : "shadow-[0_0_0_1px_var(--line-strong)] hover:bg-hover"
              } ${pl.key === "featured" ? "isolate overflow-hidden bg-[linear-gradient(115deg,color-mix(in_oklab,var(--tint)_10%,var(--bg))_0%,var(--bg)_70%)]" : ""}`}
            >
              {pl.key === "featured" && <Glow />}
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-medium">
                  {pl.key === "featured" && <Spark className="size-4" />}
                  {pl.name}
                  {pl.key === "featured" && (
                    <span className="rounded-full bg-[var(--tint)] px-2 py-0.5 text-[11px] font-medium text-white dark:text-black">Recommended</span>
                  )}
                </span>
                <span className={`grid size-4 place-items-center rounded-full ${on ? "bg-fg" : "shadow-[inset_0_0_0_1.5px_var(--line-strong)]"}`}>
                  {on && <span className="size-1.5 rounded-full bg-bg" />}
                </span>
              </span>
              <span className="mt-2 text-[22px] font-medium tracking-[-0.02em]">{pl.price}</span>
              <ul className="mt-3 flex flex-col gap-1.5 text-fg-2">
                {pl.points.map((x) => (
                  <li key={x} className="flex gap-2">
                    <CheckGlyph18 aria-hidden="true" className="mt-1 size-3 shrink-0 text-fg" />
                    {x}
                  </li>
                ))}
              </ul>
              <span className="mt-4 flex items-center justify-between gap-3 border-t pt-3 text-[13px]">
                <span className="text-fg-3">Earliest day</span>
                {pl.key === "featured" ? (
                  <span className="font-medium text-[var(--tint)]">{featuredFirst ? `${dayLabel(featuredFirst)}, ${away(featuredFirst)}` : "Fully booked"}</span>
                ) : (
                  <span className="text-fg-2">{p.nextFree ? `${dayLabel(p.nextFree)}, ${away(p.nextFree)}` : "Fully booked for now"}</span>
                )}
              </span>
              {pl.note && <span className="mt-3 text-[13px] text-fg-3">{pl.note}</span>}
            </button>
          );
        })}
      </section>

      <p className="-mt-6 text-fg-3">
        {plan === "list" ? (
          <>
            Just listing it: your page in the directory, with a followed link from the day you pick. No launch board, no badge.{" "}
            <button type="button" className="link text-fg" onClick={() => choose("featured")}>
              Launch it instead
            </button>
          </>
        ) : (
          <>
            Don&apos;t need a launch day?{" "}
            <button type="button" disabled={p.paid} className="link text-fg-2 hover:text-fg disabled:opacity-40" onClick={() => choose("list")}>
              Just list it in the directory
            </button>
          </>
        )}
      </p>

      {plan === "free" && badgeSection}

      {(
        <section aria-labelledby="day" className="relative">
          <h2 id="day" className="mb-1 font-medium">
            {day ? dayLabel(day, { weekday: "long", month: "long", day: "numeric" }) : "Pick a day"}
          </h2>
          <p className="mb-4 text-fg-2">
            {plan === "list"
              ? `Your link to your site is followed from this day (UTC). Only ${LIST_PER_DAY} listings a day: dots show spots left.`
              : plan === "free"
                ? "Launch days run midnight to midnight UTC. Free launches have no daily limit."
                : "Launch days run midnight to midnight UTC. Dots show Featured spots left."}
          </p>
          {needBadge && (
            <p className="mb-3 rounded-lg bg-hover px-4 py-3 text-fg-2">
              Free days unlock once the badge is on your site. Or{" "}
              <button type="button" className="link text-fg" onClick={() => choose("featured")}>
                take a Featured launch
              </button>{" "}
              and pick a day now.
            </p>
          )}
          <LaunchCalendar slots={p.slots} value={day} onChange={setDay} seats={seatsFor} disabled={needBadge} unlimited={plan === "free"} />
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-[880px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p aria-live="polite" className="min-w-0 truncate text-fg-2">
            {error ? (
              <span className="text-fg">× {error}</span>
            ) : (
              <>
                <span className="font-medium text-fg">{PLANS.find((x) => x.key === plan)!.name}</span>
                {day && ` · ${dayLabel(day)}`}
                {needBadge && " · add the badge first"}
              </>
            )}
          </p>
          <div className="flex shrink-0 items-center gap-3">
            {needBadge && p.paymentsReady && (
              <button
                type="button"
                onClick={() => choose("featured")}
                className="press hidden h-9 items-center rounded-md px-3 font-medium text-fg shadow-[0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover sm:inline-flex"
              >
                Skip the badge: Featured {usd(PRICES.featured)}
              </button>
            )}
            <a href={p.pageUrl.replace("https://uiarchives.com", "")} className="hidden text-fg-2 hover:text-fg sm:inline">
              {p.status === "approved" ? "See your page" : ""}
            </a>
            <button
              type="button"
              onClick={confirm}
              disabled={busy || needBadge || !day || (plan === "featured" && !p.paymentsReady && !p.paid)}
              className="press inline-flex h-9 items-center rounded-md bg-fg px-4 font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40"
            >
              {busy ? "One moment…" : cta}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
