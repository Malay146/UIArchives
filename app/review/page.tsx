import type { Metadata } from "next";
import { Header } from "@/components/site/header";
import { getAdmin } from "@/lib/server/auth";
import { countByStatus, listReviewable } from "@/lib/server/db";
import { ReviewBoard } from "@/components/review/review-board";
import { headers } from "next/headers";
import { PasskeySignIn } from "@/components/review/passkey-sign-in";
import { maskedAdminEmail } from "@/lib/server/email-code";
import { hasAnyPasskey } from "@/lib/server/passkeys";
import { launchDetails } from "@/lib/server/launches";
import Link from "next/link";

export const metadata: Metadata = { title: "Review", robots: { index: false, follow: false } };

export default async function Page() {
  const admin = await getAdmin();

  if (!admin) {
    const host = (await headers()).get("host") ?? "";
    const hasPasskey = await hasAnyPasskey(host.split(":")[0]).catch(() => false);
    return (
      <>
        <Header />
        <main className="grid min-h-[70dvh] place-items-center px-4">
          <PasskeySignIn hasPasskey={hasPasskey} email={maskedAdminEmail()} />
        </main>
      </>
    );
  }

  const [pending, approved, rejected, counts] = await Promise.all([
    // Only people's submissions; your own links publish directly.
    listReviewable("pending"),
    listReviewable("approved", 100),
    listReviewable("rejected", 100),
    countByStatus(),
  ]);

  // Launches carry their plan, day and payment into the queue.
  const all = [...pending, ...approved, ...rejected];
  const details = await launchDetails(all.filter((i) => i.section === "launches").map((i) => i.id)).catch((e) => {
    console.error("Launch details failed to load", e);
    return {} as Awaited<ReturnType<typeof launchDetails>>;
  });
  const withLaunch = <T extends { id: string }>(list: T[]) => list.map((i) => (details[i.id] ? { ...i, launch: details[i.id] } : i));

  return (
    <>
      <Header />
      <main>
        <p className="mx-auto max-w-[1920px] px-4 pt-6 text-fg-2 sm:px-6">
          <Link href="/review/sponsors" className="link hover:text-fg">Sponsor bookings</Link>
        </p>
        <ReviewBoard admin={admin} initial={{ pending: withLaunch(pending), approved: withLaunch(approved), rejected: withLaunch(rejected) }} counts={counts} />
      </main>
    </>
  );
}
