"use client";

import { useState } from "react";
import { SPONSOR_LABEL, dayLabel, usd, type SponsorSpot } from "@/lib/launch-rules";

export type SponsorRow = {
  id: string;
  spot: SponsorSpot;
  status: string;
  week_start: string;
  title: string;
  url: string;
  tagline: string;
  name: string;
  email: string;
  amount: number | null;
};

/** Paid sponsor bookings: approve to run them, or reject with a full refund. */
export function SponsorReview({ rows }: { rows: SponsorRow[] }) {
  const [list, setList] = useState(rows);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  const decide = async (id: string, action: "approve" | "reject") => {
    const row = list.find((r) => r.id === id);
    if (action === "reject" && !window.confirm(`Reject “${row?.title}” and refund ${row?.amount ? usd(row.amount) : "the payment"} in full?`)) return;
    setBusy(id);
    setMsg("");
    const res = await fetch("/api/review/sponsors", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, action }) });
    const data = (await res.json().catch(() => ({}))) as { error?: string; warning?: string; refunded?: boolean };
    setBusy("");
    if (!res.ok) return setMsg(data.error ?? "Something went wrong.");
    if (data.warning) setMsg(data.warning);
    setList((l) => l.map((r) => (r.id === id ? { ...r, status: action === "approve" ? "approved" : data.refunded ? "refunded" : "rejected" } : r)));
  };

  if (!list.length) return <p className="text-fg-2">No sponsor bookings yet.</p>;
  return (
    <div className="flex flex-col gap-3">
      {msg && <p className="text-fg">{msg}</p>}
      <ul className="divide-y rounded-lg shadow-[0_0_0_1px_var(--line)]">
        {list.map((r) => (
          <li key={r.id} className="grid gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="min-w-0">
              <p className="font-medium">
                {r.title} <span className="font-normal text-fg-3">· {SPONSOR_LABEL[r.spot]} · week of {dayLabel(r.week_start)} · {r.amount ? usd(r.amount) : "—"}</span>
              </p>
              <p className="truncate text-fg-2">{r.tagline}</p>
              <p className="truncate text-[13px] text-fg-3">
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="link">{r.url}</a> · {r.name} · {r.email}
              </p>
            </div>
            {r.status === "paid" ? (
              <div className="flex gap-2">
                <button type="button" disabled={busy === r.id} onClick={() => decide(r.id, "reject")} className="press h-8 rounded-md px-3 text-fg shadow-[0_0_0_1px_var(--line-strong)] hover:bg-hover disabled:opacity-50">
                  Reject and refund
                </button>
                <button type="button" disabled={busy === r.id} onClick={() => decide(r.id, "approve")} className="press h-8 rounded-md bg-fg px-3 font-medium text-bg hover:opacity-85 disabled:opacity-50">
                  Approve
                </button>
              </div>
            ) : (
              <span className="text-fg-3 capitalize">{r.status}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
