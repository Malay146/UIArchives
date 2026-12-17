import type { Metadata } from "next";
import { LegalPage, Clause, Mail } from "@/components/site/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What UIArchives collects when you browse, launch a product or pay, and how it is used.",
  alternates: { canonical: "/privacy" },
};

export default function Page() {
  return (
    <LegalPage
      path="/privacy"
      title="Privacy policy"
      lead={`UIArchives is run by ${LEGAL.operator}, based in ${LEGAL.country}. This page explains what we collect and why. We don't sell personal data.`}
    >
      <Clause title="When you browse">
        <p>
          We use PostHog to understand how the site is used: pages viewed, clicks, page speed, errors, and recordings of
          sessions with text you type masked. PostHog stores an anonymous id in your browser. We don&apos;t create a profile of
          you, and we don&apos;t use advertising cookies.
        </p>
      </Clause>

      <Clause title="When you launch a product">
        <p>
          We keep your name and email with your launch, to tell you the result of the review and about your placement. We
          also store a one-way hash of your IP address for a short time, to stop spam. Your name and email are never shown on
          the site.
        </p>
        <p>
          To check a badge, we load the public pages of the site you listed (the page you gave us and its home page) and look
          for a link to UIArchives. We only read public pages, store only whether the badge was found and when, and re-check
          about once a week while the Verified mark is shown.
        </p>
      </Clause>

      <Clause title="When you pay">
        <p>
          Our payment provider processes the payment and handles your card details under its own privacy policy. We receive your
          name, email, the amount and whether the payment succeeded, and keep them as business records.
        </p>
      </Clause>

      <Clause title="Who else handles data">
        <ul>
          <li>Cloudflare, which hosts the site and its database.</li>
          <li>PostHog, for analytics.</li>
          <li>Our payment provider, for checkout.</li>
          <li>Google (Gmail), which sends our emails.</li>
        </ul>
      </Clause>

      <Clause title="Your choices">
        <p>
          You can ask to see, correct or delete the personal data we hold about you. Write to <Mail /> and we&apos;ll reply
          within 30 days. Payment records we must keep by law are kept for as long as the law requires.
        </p>
      </Clause>
    </LegalPage>
  );
}
