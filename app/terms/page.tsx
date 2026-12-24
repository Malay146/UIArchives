import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Clause, Mail } from "@/components/site/legal-page";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The terms for using UIArchives, launching a product and buying a Featured launch or sponsor spot.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return (
    <LegalPage
      path="/terms"
      title="Terms of service"
      lead={`UIArchives (uiarchives.com) is run by ${LEGAL.operator}, based in ${LEGAL.country}. By using the site, launching a product or buying a placement, you agree to these terms.`}
    >
      <Clause title="Using the site">
        <p>
          You can browse UIArchives for free. The resources, launches and links are provided as they are. We check entries by
          hand, but we can&apos;t promise that every third-party site is accurate, safe or still available.
        </p>
      </Clause>

      <Clause title="Launching a product">
        <ul>
          <li>Launch only products you make or are allowed to promote, with accurate information.</li>
          <li>A person reviews every launch. We may decline, edit or remove any launch, for example if it is spam, misleading, unsafe, illegal or not relevant to people who make interfaces.</li>
          <li>Each approved launch gets its own page. On a Free launch, its link to your site is followed from your launch day while the badge is on your site, and marked nofollow before then. Featured launches are paid, so their link is marked sponsored. Products listed under the earlier Just list it plan, closed on December 24, 2026, keep their page and their link.</li>
          <li>A free launch day needs the UIArchives badge on your site. If the badge is removed before your day, the launch day may be moved or cancelled; your page stays.</li>
          <li>The Verified mark means the badge, linking to your own UIArchives page, was found on your site. We check it when you ask and again about once a week. If the badge is gone on two different days, the mark is removed; your page and link stay.</li>
          <li>By submitting, you let us show your product&apos;s name, description, logo and screenshots on UIArchives and when we share UIArchives.</li>
        </ul>
      </Clause>

      <Clause title="Paid placements">
        <ul>
          <li>A Featured launch gives your launch a chosen day, pinned first on that day and labelled Featured. A sponsor spot shows your product for 7 days in the place you bought, labelled Sponsored. Each spot is shared: up to 3 Spotlight sponsors show side by side, and up to 5 page sponsors take turns across pages, so a page sponsor isn&apos;t on every page at once. We don&apos;t promise a number of views or clicks.</li>
          <li>Paid placements still need approval. Paying doesn&apos;t change votes, rankings or what we write about a product.</li>
          <li>Links in paid placements are marked as sponsored for search engines, as Google requires.</li>
          <li>Prices are on the <Link href="/pricing">pricing page</Link> , include any sales tax or VAT, and are paid once. All purchases are final, except as the <Link href="/refunds">refund policy</Link> says: when we don&apos;t approve or can&apos;t run what you paid for.</li>
        </ul>
      </Clause>

      <Clause title="Payments">
        <p>
          Payments are processed by our payment provider, the merchant of record for these sales. Its terms also apply to
          your purchase. We never receive your card details.
        </p>
      </Clause>

      <Clause title="Limits">
        <p>
          We don&apos;t guarantee traffic, clicks, sales or search rankings from a listing or a placement. To the extent the law
          allows, our total liability for any claim is limited to the amount you paid us in the 12 months before it.
        </p>
      </Clause>

      <Clause title="Changes and law">
        <p>
          We may update these terms; the date at the top shows the latest version. These terms are governed by the laws of{" "}
          {LEGAL.country}.
        </p>
        <p>
          Contact: <Mail />
        </p>
      </Clause>
    </LegalPage>
  );
}
