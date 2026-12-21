"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDownGlyph18 } from "@/components/icons";
import { addDays, dayLabel, type DaySlots } from "@/lib/launch-rules";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** First day of the month an ISO day falls in. */
const monthOf = (day: string) => `${day.slice(0, 7)}-01`;
const addMonths = (month: string, n: number) => {
  const d = new Date(`${month}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return d.toISOString().slice(0, 10);
};
const monthLabel = (month: string, withYear = true) =>
  new Date(`${month}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" });
/** 0 for Monday … 6 for Sunday. */
const weekday = (day: string) => (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
const daysIn = (month: string) => {
  const d = new Date(`${month}T00:00:00Z`);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
};

function Seats({ left, total, on }: { left: number; total: number; on: boolean }) {
  return (
    <span className="flex gap-[3px]" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`size-[5px] rounded-full ${i < total - left ? (on ? "bg-bg/35" : "bg-fg-3/30") : on ? "bg-bg" : "bg-[var(--tint)]"}`} />
      ))}
    </span>
  );
}

type Props = {
  slots: DaySlots[];
  value: string | null;
  onChange: (day: string) => void;
  /** Seats per day, and how many are taken, for the plan being booked. */
  seats: (s: DaySlots) => { taken: number; total: number };
  disabled?: boolean;
  /** Every day is open and no spots are shown (Just list it has no daily limit). */
  unlimited?: boolean;
};

/**
 * Month calendar for picking a launch day, a year ahead. Two months side by
 * side on wide screens; jump by arrow, by month list, or to the soonest open
 * day. Arrow keys move between days like any date grid.
 */
export function LaunchCalendar({ slots, value, onChange, seats, disabled, unlimited }: Props) {
  const byDay = useMemo(() => new Map(slots.map((s) => [s.day, s])), [slots]);
  const first = slots[0]?.day ?? value ?? "";
  const last = slots[slots.length - 1]?.day ?? first;
  const firstMonth = monthOf(first);
  const lastMonth = monthOf(last);
  const months = useMemo(() => {
    const out: string[] = [];
    for (let m = firstMonth; m <= lastMonth; m = addMonths(m, 1)) out.push(m);
    return out;
  }, [firstMonth, lastMonth]);

  const open = (day: string) => {
    const s = byDay.get(day);
    if (!s) return false;
    if (unlimited) return true;
    const { taken, total } = seats(s);
    return taken < total;
  };
  const soonest = slots.find((s) => open(s.day))?.day ?? null;

  const [month, setMonth] = useState(monthOf(value ?? soonest ?? first));
  const [focusDay, setFocusDay] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // Follow the selection when the plan changes and moves the day elsewhere.
  useEffect(() => {
    if (value && monthOf(value) !== month && monthOf(value) !== addMonths(month, 1)) setMonth(monthOf(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (!focusDay) return;
    root.current?.querySelector<HTMLButtonElement>(`[data-day="${focusDay}"]`)?.focus();
    setFocusDay(null);
  }, [focusDay, month]);

  const canPrev = month > firstMonth;
  const canNext = month < lastMonth;

  const onKey = (e: React.KeyboardEvent, day: string) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = addDays(day, step);
    if (next < first || next > last) return;
    if (monthOf(next) !== month) setMonth(monthOf(next));
    setFocusDay(next);
  };

  const grid = (m: string, extraClass = "") => {
    const lead = weekday(m);
    const n = daysIn(m);
    return (
      <div className={extraClass}>
        <p className="mb-3 text-center font-medium">{monthLabel(m)}</p>
        <div className="grid grid-cols-7 gap-1 text-center text-[12px] text-fg-3" aria-hidden="true">
          {WEEKDAYS.map((w) => (
            <span key={w} className="pb-1">
              {w}
            </span>
          ))}
        </div>
        <div role="grid" aria-label={monthLabel(m)} className="grid grid-cols-7 gap-1">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: n }, (_, i) => {
            const day = `${m.slice(0, 8)}${String(i + 1).padStart(2, "0")}`;
            const s = byDay.get(day);
            const inRange = !!s;
            const { taken, total } = s ? seats(s) : { taken: 0, total: 0 };
            const full = inRange && !unlimited && taken >= total;
            const on = day === value;
            const usable = inRange && !full;
            return (
              <button
                key={day}
                type="button"
                data-day={day}
                disabled={!usable}
                aria-pressed={on}
                tabIndex={on || (!value && day === soonest) ? 0 : -1}
                aria-label={`${dayLabel(day, { weekday: "long", month: "long", day: "numeric" })}${
                  !inRange ? ", not bookable" : full ? ", full" : unlimited ? "" : `, ${total - taken} of ${total} spots left`
                }`}
                onClick={() => onChange(day)}
                onKeyDown={(e) => onKey(e, day)}
                className={`press flex aspect-square min-h-11 flex-col items-center justify-center gap-1 rounded-lg text-[15px] tabular-nums transition-colors duration-150 disabled:cursor-not-allowed ${
                  on
                    ? "bg-fg font-medium text-bg"
                    : !inRange
                      ? "text-fg-3/40"
                      : full
                        ? "text-fg-3/60 line-through"
                        : "shadow-[inset_0_0_0_1px_var(--line)] hover:bg-hover hover:shadow-[inset_0_0_0_1px_var(--line-strong)]"
                }`}
              >
                {i + 1}
                {usable && !unlimited && <Seats left={total - taken} total={total} on={on} />}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div ref={root} inert={disabled || undefined} className={`transition-opacity ${disabled ? "opacity-35" : ""}`}>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, -1))}
            disabled={!canPrev}
            aria-label="Previous month"
            className="press grid size-9 place-items-center rounded-l-md shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover disabled:opacity-35"
          >
            <ChevronDownGlyph18 aria-hidden="true" className="size-3 rotate-90" />
          </button>
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, 1))}
            disabled={!canNext}
            aria-label="Next month"
            className="press -ml-px grid size-9 place-items-center rounded-r-md shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover disabled:opacity-35"
          >
            <ChevronDownGlyph18 aria-hidden="true" className="size-3 -rotate-90" />
          </button>
        </div>
        <label className="relative">
          <span className="sr-only">Jump to month</span>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="h-9 appearance-none rounded-md bg-bg pr-8 pl-3 shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
          <ChevronDownGlyph18 aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 text-fg-3" />
        </label>
        {soonest && (
          <button
            type="button"
            onClick={() => {
              onChange(soonest);
              setMonth(monthOf(soonest));
            }}
            className="press h-9 rounded-md px-3 text-fg-2 shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors hover:bg-hover hover:text-fg"
          >
            Soonest open: {dayLabel(soonest, { month: "short", day: "numeric" })}
          </button>
        )}
        <span className="ml-auto hidden items-center gap-3 text-[12px] text-fg-3 sm:flex">
          <span className="flex items-center gap-1.5">
            <span className="size-[5px] rounded-full bg-[var(--tint)]" /> Spot open
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-[5px] rounded-full bg-fg-3/30" /> Taken
          </span>
        </span>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        {grid(month)}
        {month < lastMonth && grid(addMonths(month, 1), "hidden md:block")}
      </div>
    </div>
  );
}
