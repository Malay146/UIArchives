import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { PlanPicker } from "@/components/launches/plan-picker";
import { getOwnLaunch, isOldListing, nextFreeDay, slotsBetween } from "@/lib/server/launches";
import { fulfilById } from "@/lib/server/fulfil";
import { paymentsEnabled } from "@/lib/server/dodo";
import { BOOK_AHEAD_DAYS, addDays, today } from "@/lib/launch-rules";
import { env } from "@/lib/server/env";

export const metadata: Metadata = { title: "Your launch", robots: { index: false, follow: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string; paid?: string; payment_id?: string }> };

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const { t, paid, payment_id } = await searchParams;
  // Back from checkout: confirm with Dodo before showing it as paid.
  if (paid && payment_id && (await getOwnLaunch(id, t))) await fulfilById(payment_id);
  const launch = await getOwnLaunch(id, t);
  const oldListing = !!launch && isOldListing(launch);
  const day = launch?.launch_date && launch.launch_date > today() ? launch.launch_date : null;
  const booked = !!launch && !!day && (launch.plan === "free" || launch.payment_status === "paid");
  const title = String(launch?.item.data.title ?? "Your product");
  // Every bookable day, so the calendar can page through the whole year ahead.
  const nextFree = await nextFreeDay();
  const span = BOOK_AHEAD_DAYS;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[880px] px-4 pt-12 sm:px-6 sm:pt-16">
        {!launch ? (
          <div className="max-w-[52ch]">
            <h1 className="text-[22px] font-medium">This launch link isn&apos;t valid</h1>
            <p className="mt-3 text-fg-2">
              Use the link from the email we sent when you launched. If you can&apos;t find it, write to us and we&apos;ll help.
            </p>
            <Link href="/launches" className="link mt-4 inline-block text-fg">Back to launches</Link>
          </div>
        ) : (
          <>
            {!booked && !oldListing && <p className="mb-2 text-fg-3">Step 2 of 2</p>}
            <h1 className="text-[22px] leading-tight font-medium tracking-[-0.02em]">
              {booked ? `${title} is booked` : "Pick your plan and day"}
            </h1>
            <p className="mt-2 mb-10 max-w-[62ch] text-fg-2">
              {booked
                ? "Move it to another day below, any time before it launches."
                : oldListing
                  ? `${title} is already listed. Its page and link stay as they are unless you book a launch day below.`
                  : `Choose how ${title} launches. We picked the soonest open day; change it if you like.${launch.item.status === "pending" ? " It goes to review once you book." : ""}`}
            </p>
            <PlanPicker
              id={launch.item_id}
              token={launch.token}
              title={title}
              pageUrl={`${env.SITE_URL}/launches/${launch.slug}`}
              status={launch.item.status}
              plan={launch.plan}
              day={oldListing ? null : day}
              booked={booked}
              paid={launch.payment_status === "paid"}
              badgeFound={!!launch.badge_found_at && launch.badge_misses === 0}
              slots={await slotsBetween(addDays(today(), 1), span)}
              nextFree={nextFree}
              paymentsReady={paymentsEnabled() && !!env.DODO_PRODUCT_FEATURED}
              justPaid={!!paid}
            />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
