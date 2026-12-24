import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Clause, Mail } from "@/components/site/legal-page";
import { PLANS, SPONSOR_SPOTS, type Plan } from "@/lib/legal";
import { CheckGlyph18 } from "@/components/icons";
import { Glow, SPOTLIGHT, Spark } from "@/components/site/spotlight";
import { SpotPreview } from "@/components/sponsor/spot-preview";

export const metadata: Metadata = {
  title: "Pricing — launch your product on UIArchives",
  description:
    "Launch on UIArchives for free with the badge, or get a Featured launch for $9 one-time. Spotlight sponsorship from $19 a week, or a page sponsor spot for $9 a week.",
  alternates: { canonical: "/pricing" },
  openGraph: { url: "/pricing", title: "UIArchives pricing" },
};

function PlanCard({ plan, highlight, preview }: { plan: Plan; highlight?: boolean; preview?: React.ReactNode }) {
  return (
    <div className={`group flex flex-col p-5 ${highlight ? SPOTLIGHT : "rounded-xl shadow-[0_0_0_1px_var(--line-strong)]"}`}>
      {highlight && <Glow />}
      {preview && <div className="mb-5">{preview}</div>}
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-medium whitespace-nowrap">{plan.name}</h3>
        {highlight && <Spark className="size-5" />}
      </div>
      <p className="mt-3">
        <span className="text-[26px] font-medium tracking-[-0.02em]">{plan.price}</span>
        {plan.period && <span className="ml-1.5 text-fg-3">{plan.period}</span>}
      </p>
      <p className="mt-1 text-fg-2">{plan.summary}</p>
      <ul className="mt-4 flex flex-col gap-2 border-t pt-4">
        {plan.points.map((p) => (
          <li key={p} className="flex gap-2 text-fg-2">
            <CheckGlyph18 aria-hidden="true" className="mt-1 size-3 shrink-0 text-fg" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Page() {
  return (
    <LegalPage
      path="/pricing"
      title="Pricing"
      lead={
        <>
          Launching is free with our badge on your site. Pay only if you want to skip the badge or be seen first. Either way your product gets its
          own page and a launch day. Prices are in US dollars and paid once: no subscriptions.
        </>
      }
    >
      <section className="mt-10">
        <h2 className="mb-4 text-fg-3">Launch</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PLANS.map((p) => (
            <PlanCard key={p.name} plan={p} highlight={p.name === "Featured launch"} />
          ))}
        </div>
        <p className="mt-4">
          <Link href="/launches/submit" className="press inline-flex h-8 items-center rounded-md bg-fg px-3 font-medium text-bg transition-opacity hover:opacity-85">
            Launch your product
          </Link>
        </p>
      </section>

      <section className="mt-14">
        <h2 className="mb-4 text-fg-3">Sponsor</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {SPONSOR_SPOTS.map((p) => (
            <PlanCard
              key={p.name}
              plan={p}
              highlight={p.name === "Spotlight sponsor"}
              preview={<SpotPreview spot={p.name === "Spotlight sponsor" ? "home" : "page"} name="Your product" />}
            />
          ))}
        </div>
      </section>

      <Clause title="How paying works">
        <p>
          Prices include any sales tax or VAT, so what you see here is what you pay. Checkout is secure and handled by our payment provider, which may show the price in your local currency.
          UIArchives never sees your card details.
        </p>
        <p>
          A person reviews every launch and sponsor before it goes live. All purchases are final: you&apos;re refunded only
          if we don&apos;t approve or can&apos;t run what you paid for. See the <Link href="/refunds">refund policy</Link>.
        </p>
        <p>
          Paid placements are labelled Featured or Sponsored, and their links are marked as sponsored for search engines.
          Paying never changes what we say about a product.
        </p>
        <p>
          Questions: <Mail />
        </p>
      </Clause>
    </LegalPage>
  );
}
