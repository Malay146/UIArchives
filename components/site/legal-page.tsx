import Link from "next/link";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { LEGAL, formatDate } from "@/lib/legal";

const POLICIES = [
  { href: "/pricing", label: "Pricing" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refunds", label: "Refunds" },
];

/** The frame for the pricing and policy pages: title, last-updated date, links between them. */
export function LegalPage({ title, lead, path, children }: { title: string; lead?: React.ReactNode; path: string; children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-[760px] px-4 pt-12 sm:px-6 sm:pt-16">
        <nav aria-label="Policies" className="mb-8 flex flex-wrap gap-x-5 gap-y-1 text-[13px]">
          {POLICIES.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              aria-current={p.href === path ? "page" : undefined}
              className={p.href === path ? "text-fg" : "text-fg-3 transition-colors hover:text-fg"}
            >
              {p.label}
            </Link>
          ))}
        </nav>
        <h1 className="text-[22px] leading-tight font-medium tracking-[-0.02em]">{title}</h1>
        <p className="mt-2 text-[13px] text-fg-3">Last updated {formatDate(LEGAL.updated)}</p>
        {lead && <p className="mt-6 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{lead}</p>}
        <div className="legal">{children}</div>
      </main>
      <Footer />
    </>
  );
}

/** One numbered-free section of a policy: a heading and plain paragraphs or lists. */
export function Clause({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-3 font-medium text-fg">{title}</h2>
      <div className="max-w-[62ch] space-y-3 text-[15px] leading-[1.75] text-fg-2 text-pretty [&_a]:link [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export const Mail = () => (
  <a href={`mailto:${LEGAL.email}`} className="link text-fg">
    {LEGAL.email}
  </a>
);
