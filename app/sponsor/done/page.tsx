import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CheckGlyph18 } from "@/components/icons";
import { getOwnSponsor } from "@/lib/server/sponsors";
import { fulfilById } from "@/lib/server/fulfil";
import { SPONSOR_LABEL, dayLabel } from "@/lib/launch-rules";

export const metadata: Metadata = { title: "Sponsor booking", robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ s?: string; t?: string; payment_id?: string }> };

export default async function Page({ searchParams }: Props) {
  const { s, t, payment_id } = await searchParams;
  if (s && (await getOwnSponsor(s, t))) await fulfilById(payment_id);
  const sp = s ? await getOwnSponsor(s, t) : null;
  const paid = sp && sp.status !== "unpaid";

  return (
    <>
      <Header />
      <main className="mx-auto max-w-[640px] px-4 pt-16 sm:px-6">
        {paid ? (
          <div className="flex flex-col items-start gap-3">
            <span className="grid size-8 place-items-center rounded-full bg-fg text-bg">
              <CheckGlyph18 className="size-3.5" aria-hidden="true" />
            </span>
            <h1 className="text-[22px] font-medium">You&apos;re booked.</h1>
            <p className="text-fg-2">
              {sp.title} is the {SPONSOR_LABEL[sp.spot].toLowerCase()} for the week of{" "}
              {dayLabel(sp.week_start, { month: "long", day: "numeric" })}. We&apos;ll check it before it runs and email {sp.email}.
              If we can&apos;t approve it, you get a full refund.
            </p>
            <Link href="/" className="link mt-2 text-fg">Back to UIArchives</Link>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-3">
            <h1 className="text-[22px] font-medium">We haven&apos;t received the payment yet.</h1>
            <p className="text-fg-2">
              If you just paid, it can take a minute to arrive: refresh this page shortly. If you closed the checkout, nothing
              was charged and you can book again.
            </p>
            <Link href="/sponsor" className="link mt-2 text-fg">Book a sponsor week</Link>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
