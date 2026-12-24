"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeEmbed } from "@/components/badge/badge-embed";
import { LaunchCalendar } from "./launch-calendar";
import { CheckGlyph18 } from "@/components/icons";
import { Glow, Spark } from "@/components/site/spotlight";
import { track } from "@/lib/analytics";
import { FEATURED_PER_DAY, PRICES, dayLabel, today, usd, type BookablePlan, type DaySlots, type LaunchPlan } from "@/lib/launch-rules";

export type PlanPickerProps = {
  id: string;
  token: string;
  title: string;
  pageUrl: string;
  status: "pending" | "approved" | "rejected";
  plan: LaunchPlan;
  day: string | null;
  /** It already holds a launch day (free, or Featured and paid). */
  booked: boolean;
  paid: boolean;
  badgeFound: boolean;
  slots: DaySlots[];
  nextFree: string | null;
  paymentsReady: boolean;
  justPaid: boolean;
};

const PLANS: { key: BookablePlan; name: string; price: string; points: string[]; note?: string }[] = [
  {
    key: "featured",
    name: "Featured launch",
    price: usd(PRICES.featured),
    points: ["24 hours on the launch board, pinned first and labelled Featured", `Only ${FEATURED_PER_DAY} a day, any open day from tomorrow`, "No badge needed", "Your page and a link to your site, marked sponsored"],
    note: "One-time, non-refundable. Refunded only if it isn't approved.",
  },
  {
    key: "free",
    name: "Free launch",
    price: "Free",
    points: ["24 hours on the launch board", "Any day from tomorrow, no daily limit", "A followed link from your launch day, while the badge stays", "Needs our badge on your site"],
  },
];

/** Whole days from today (UTC) to an ISO day. */
const daysAway = (d: string) => Math.round((Date.parse(`${d}T00:00:00Z`) - Date.parse(`${today()}T00:00:00Z`)) / 86_400_000);
const away = (d: string) => {
  const n = daysAway(d);
  return n <= 1 ? "tomorrow" : `in ${n} days`;
};


export function PlanPicker(p: PlanPickerProps) {
  const router = useRouter();
  const firstOpen = (plan: BookablePlan) =>
    (plan === "free" ? p.slots[0] : p.slots.find((s) => s.featured < FEATURED_PER_DAY))?.day ?? null;
  const initial: BookablePlan = !p.paid && p.plan === "free" ? "free" : "featured";

  const [plan, setPlan] = useState<BookablePlan>(initial);
  const [day, setDay] = useState<string | null>(p.day ?? firstOpen(initial));
  const [badge, setBadge] = useState<"unknown" | "checking" | "found" | "missing" | "blocked">(p.badgeFound ? "found" : "unknown");
  /** Why their site couldn't be read, when badge is "blocked". */
  const [blocked, setBlocked] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<null | { plan: BookablePlan; day: string | null }>(p.justPaid && p.paid ? { plan: "featured", day: p.day } : null);

  const post = async (body: Record<string, unknown>) => {
    const res = await fetch(`/api/launches/${p.id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token: p.token, ...body }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; url?: string; found?: boolean; paid?: boolean; badge?: "missing"; blocked?: string };
    if (data.badge === "missing") setBadge("missing");
    if (data.blocked) {
      setBadge("blocked");
      setBlocked(data.blocked);
    }
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    return data;
  };

  const choose = (k: BookablePlan) => {
    setPlan(k);
    setError("");
    track("launch_plan_viewed", { plan: k });
    if (k === "free") {
      if (!day) setDay(firstOpen("free"));
      return;
    }
    const s = p.slots.find((x) => x.day === day);
    if (!s || s.featured >= FEATURED_PER_DAY) setDay(firstOpen(k));
  };

  const checkBadge = async () => {
    setBadge("checking");
    setError("");
    try {
      const r = await post({ action: "badge" });
      setBadge(r.found ? "found" : r.blocked ? "blocked" : "missing");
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
        if (plan === "free") setBadge("found");
      }
      setDone({ plan, day });
      // The page heading switches to "booked".
      router.refresh();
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
          {p.title} launches on {done.day ? dayLabel(done.day, { weekday: "long", month: "long", day: "numeric" }) : "its booked day"}.
        </p>
        <p className="max-w-[52ch] text-fg-2">
          {done.plan === "featured"
            ? "Featured and pinned first on its day. "
            : "Keep the badge on your site: we check it daily, and your link is followed from your day while it's there. "}
          {p.status === "approved" ? "It's approved, so there's nothing left to do. " : "A person reviews every launch, and we'll email you once it's been looked at. "}
          You can come back to this page from the link in your email to change the day.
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
          <h2 id="badge" className="mb-1 font-medium">Add the badge to your site</h2>
          <p className="mb-4 max-w-[62ch] text-fg-2">
            Free launches carry the UIArchives badge. Paste it into your site&apos;s footer and publish, then book your day below: we
            check for the badge as you book, and daily until your day. It links to your launch page, which opens once it&apos;s approved.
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
              {badge === "found" && "Found it. Pick your day and book."}
              {badge === "missing" && "Not found yet. Use the code above as it is: it must link to your launch page, without nofollow, on a published page."}
              {badge === "blocked" && blocked}
            </span>
          </div>
        </section>
  );

  const seatsFor = (s: DaySlots) => ({ taken: s.featured, total: FEATURED_PER_DAY });
  const needBadge = plan === "free" && badge !== "found";
  const cta =
    plan === "featured"
      ? p.paid ? "Save day" : `Pay ${usd(PRICES.featured)} and book`
      : p.booked ? "Save day" : needBadge ? "Check badge and book" : "Book free launch";

  return (
    <div className="tint-launches flex flex-col gap-10 pb-28">
      {p.paid && (
        <p className="rounded-lg bg-hover px-4 py-3 text-fg">
          Your Featured launch is paid. You can still move it to another open day.
        </p>
      )}

      {p.justPaid && !p.paid && (
        <p role="status" className="rounded-lg bg-hover px-4 py-3 text-fg">
          We haven&apos;t received a confirmed payment yet. If you just paid, wait a minute and{" "}
          <button type="button" className="link" onClick={() => window.location.reload()}>check again</button> before paying a second time.
        </p>
      )}

      <section aria-label="Plan" className="grid gap-3 md:grid-cols-2">
        {PLANS.map((pl) => {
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

      {plan === "free" && badgeSection}

      <section aria-labelledby="day" className="relative">
        <h2 id="day" className="mb-1 font-medium">
          {day ? dayLabel(day, { weekday: "long", month: "long", day: "numeric" }) : "Pick a day"}
        </h2>
        <p className="mb-4 text-fg-2">
          {plan === "free"
            ? "Launch days run midnight to midnight UTC. Free launches have no daily limit."
            : "Launch days run midnight to midnight UTC. Dots show Featured spots left."}
        </p>
        <LaunchCalendar slots={p.slots} value={day} onChange={setDay} seats={seatsFor} unlimited={plan === "free"} />
      </section>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-[880px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p aria-live="polite" className={`min-w-0 text-fg-2 ${error ? "text-pretty" : "truncate"}`}>
            {error ? (
              <span className="text-fg">× {error}</span>
            ) : (
              <>
                <span className="font-medium text-fg">{PLANS.find((x) => x.key === plan)!.name}</span>
                {day && ` · ${dayLabel(day)}`}
                {needBadge && " · needs the badge"}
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
              disabled={busy || !day || (plan === "featured" && !p.paymentsReady && !p.paid)}
              className="press inline-flex h-9 items-center rounded-md bg-fg px-4 font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40"
            >
              {busy ? (needBadge ? "Checking your site…" : "One moment…") : cta}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
