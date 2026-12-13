import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { skillsWithSlugs, findBySlug, itemPath } from "@/lib/server/items";
import { ItemPage, tagList, externalButton } from "@/components/seo/item-page";
import { CommandCopy } from "@/components/collection/command-copy";
import { JsonLd, abs, breadcrumbs, SITE_NAME } from "@/lib/seo";
import SKILL_SEO from "@/data/skill-seo";

type Props = { params: Promise<{ slug: string }> };
const clip = (s: string, n = 155) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const hit = await findBySlug(skillsWithSlugs(), slug);
  if (!hit) return { title: "Not found", robots: { index: false } };
  const s = hit.item;
  const seo = SKILL_SEO[slug];
  return {
    title: { absolute: seo?.title ?? (s.name.length > 30 ? `${s.name} — agent skills` : `${s.name} — agent skills for Claude Code`) },
    description: seo?.description ?? clip(`${s.description} Install command, included skills and what each one does.`),
    alternates: { canonical: itemPath.skills(slug) },
    openGraph: { url: itemPath.skills(slug), title: `${s.name} — agent skills`, description: clip(s.description, 200) },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const all = await skillsWithSlugs();
  const hit = all.find((x) => x.slug === slug);
  if (!hit) notFound();
  const s = hit.item;
  const path = itemPath.skills(slug);
  const related = all
    .filter((x) => x.item !== s)
    .slice(0, 8)
    .map((x) => ({ name: x.item.name, path: itemPath.skills(x.slug), meta: `${x.item.skills.length} skills · ${x.item.author.name}` }));

  // Questions answered from the entry itself, so every claim matches the page.
  const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0] ?? "");
  const faqs = [
    {
      q: `How do I install ${s.name}?`,
      a: s.install.startsWith("/")
        ? `In Claude Code, run ${s.install}. The repository at ${s.repo.replace(/^https:\/\//, "")} lists other ways to install it for other agents.`
        : s.install.startsWith("git clone")
        ? `Clone the repository and copy the skill folder into Claude Code's skills directory: ${s.install}. Start a new Claude Code session and the skill is available.`
        : s.install.startsWith("npx skills")
          ? `Run ${s.install} in your project's terminal. The skills CLI detects the coding agents you use and installs the skill where each one looks for it.`
          : `Run ${s.install} in your project's terminal. It sets the skill up for the coding agents it finds.`,
    },
    ...(s.license
      ? [{ q: `Is ${s.name} free?`, a: `Yes. It's free and open source under the ${s.license} licence, so you can use it in personal and commercial work.` }]
      : []),
    ...(s.agents.length
      ? [{
          q: `Which coding agents does ${s.name} work with?`,
          a: `It's written for ${list(s.agents)}. Skills use the open SKILL.md format, so most also work in other agents that support skills.`,
        }]
      : []),
    ...(s.skills.length > 1
      ? [{ q: `What does ${s.name} include?`, a: `It includes ${list(s.skills.map((k) => k.name))}. Each is described below.` }]
      : []),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      name: s.name,
      description: s.description,
      codeRepository: s.repo,
      author: { "@type": "Person", name: s.author.name },
      ...(s.license ? { license: s.license } : {}),
      keywords: s.topics.join(", "),
      url: abs(path),
    },
    breadcrumbs([
      { name: SITE_NAME, path: "/" },
      { name: "Skills", path: "/skills" },
      { name: s.name, path },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <ItemPage
        section="skills"
        title={s.name}
        subtitle={`by ${s.author.name}`}
        lead={s.description}
        actions={externalButton(s.repo, "View on GitHub")}
        media={
          <div>
            <h2 className="mb-3 text-fg-3">Install</h2>
            <CommandCopy command={s.install} size="md" prompt />
          </div>
        }
        details={[
          { label: "Author", value: s.author.name },
          { label: "Topics", value: tagList(s.topics) },
          ...(s.agents.length ? [{ label: "Works with", value: tagList(s.agents) }] : []),
          ...(s.license ? [{ label: "Licence", value: s.license }] : []),
          { label: "Repository", value: <a href={s.repo} target="_blank" rel="noopener noreferrer" className="link hover:text-fg">{s.repo.replace(/^https:\/\/(www\.)?/, "")}</a> },
        ]}
        related={related}
        relatedTitle="More agent skills"
      >
        <p className="mt-10 text-[15px] text-fg-2">
          Comparing skills for UI work in Claude Code, Codex or Cursor?{" "}
          <a href="/blog/best-agent-skills-for-ui-design" className="link font-medium text-fg">
            The best agent skills for UI design, ranked
          </a>
        </p>
        {s.skills.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-fg-3">Included skills ({s.skills.length})</h2>
            <ul className="border-t">
              {s.skills.map((k) => (
                <li key={k.name} className="border-b py-3">
                  <p className="font-mono text-[13px] text-fg">{k.name}</p>
                  {k.summary && <p className="mt-0.5 text-fg-2">{k.summary}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section id="faq" className="mt-10 scroll-mt-20">
          <h2 className="mb-3 text-fg-3">Questions</h2>
          <div className="border-t">
            {faqs.map((f) => (
              <div key={f.q} className="border-b py-4">
                <h3 className="font-medium text-fg">{f.q}</h3>
                <p className="mt-1.5 max-w-[62ch] text-[15px] leading-[1.75] text-fg-2 text-pretty">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      </ItemPage>
    </>
  );
}
