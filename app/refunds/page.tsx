import type { Metadata } from "next";
import { LegalPage, Clause, Mail } from "@/components/site/legal-page";

export const metadata: Metadata = {
  title: "Refund policy",
  description: "UIArchives purchases are final. You're refunded only if we don't approve or can't run what you paid for.",
  alternates: { canonical: "/refunds" },
};

export default function Page() {
  return (
    <LegalPage
      path="/refunds"
      title="Refund policy"
      lead="All purchases on UIArchives are final. Please check your details and dates before you pay."
    >
      <Clause title="No refunds">
        <p>
          Featured launches and sponsor spots are not refundable once paid. That includes changing your mind, changes to
          your product, a launch day you no longer want, and results such as traffic, clicks or sales that differ from what
          you hoped for.
        </p>
      </Clause>

      <Clause title="The only exceptions">
        <p>You get a full refund only when we don&apos;t deliver what you paid for:</p>
        <ul>
          <li>We don&apos;t approve your launch or sponsor spot after review.</li>
          <li>We can&apos;t run your placement on the day or week you booked, and can&apos;t offer another one.</li>
          <li>You were charged twice for the same purchase.</li>
        </ul>
        <p>In these cases we refund you ourselves; you don&apos;t need to ask.</p>
      </Clause>

      <Clause title="Moving your date instead">
        <p>
          Before your placement starts, you can move a Featured launch to another open day from your launch link, or ask us
          to move a sponsor week, once, to another open week. Once it has started, it can&apos;t be moved.
        </p>
      </Clause>

      <Clause title="Questions">
        <p>
          Email <Mail /> from the address you paid with. Please write to us before opening a dispute with your bank: we
          answer within 2 business days. Refunds we make go back to your original payment method and
          usually arrive in 5 to 10 business days.
        </p>
      </Clause>
    </LegalPage>
  );
}
