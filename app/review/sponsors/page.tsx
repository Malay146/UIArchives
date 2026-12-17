import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/site/header";
import { getAdmin } from "@/lib/server/auth";
import { listSponsors } from "@/lib/server/sponsors";
import { SponsorReview } from "@/components/review/sponsor-review";

export const metadata: Metadata = { title: "Sponsor bookings", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await getAdmin())) redirect("/review");
  const rows = await listSponsors();
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[1080px] px-4 pt-10 pb-20 sm:px-6">
        <Link href="/review" className="link text-fg-2 hover:text-fg">← Review queue</Link>
        <h1 className="mt-6 mb-6 text-[22px] font-medium">Sponsor bookings</h1>
        <SponsorReview
          rows={rows.map((r) => ({ id: r.id, spot: r.spot, status: r.status, week_start: r.week_start, title: r.title, url: r.url, tagline: r.tagline, name: r.name, email: r.email, amount: r.amount }))}
        />
      </main>
    </>
  );
}
