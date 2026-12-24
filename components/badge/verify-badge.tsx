"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { VerifiedMark } from "./verified-mark";

/**
 * "Verify my badge": asks the server to look for the badge on the maker's
 * site, linking to this listing's page. Found means the listing shows as
 * Verified from now on (re-checked weekly).
 */
export function VerifyBadge({ path, verified }: { path: string; verified: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "checking" | "found" | "missing" | "error">(verified ? "found" : "idle");
  const [error, setError] = useState("");

  const check = async () => {
    setState("checking");
    setError("");
    try {
      const res = await fetch("/api/badge/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ path }),
      });
      const data = (await res.json().catch(() => ({}))) as { found?: boolean; error?: string; blocked?: string };
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      if (data.blocked) throw new Error(data.blocked);
      setState(data.found ? "found" : "missing");
      if (data.found && !verified) router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setState("error");
    }
  };

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        onClick={check}
        disabled={state === "checking"}
        className="press inline-flex h-9 items-center rounded-md bg-fg px-4 font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-50"
      >
        {state === "checking" ? "Checking your site…" : state === "found" ? "Check again" : "Verify my badge"}
      </button>
      <p aria-live="polite" className="text-fg-2">
        {state === "idle" && "Added it? Verify it and your listing shows a Verified mark."}
        {state === "found" && (
          <span className="inline-flex items-center gap-1.5 text-fg">
            <VerifiedMark /> Verified: the badge is on your site. We re-check it weekly.
          </span>
        )}
        {state === "missing" &&
          "Not found yet. Use the code above as it is (it must link to your UIArchives page, without nofollow) on a published page of your site, then try again."}
        {state === "error" && `× ${error}`}
      </p>
    </div>
  );
}
