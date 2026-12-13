import type { Metadata } from "next";
import Link from "next/link";
import { skillsWithSlugs, itemPath } from "@/lib/server/items";
import { JsonLd, collectionPage } from "@/lib/seo";
import { getSkills } from "@/lib/server/published";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { SectionIntro } from "@/components/collection/section-intro";
import { ArchiveShell } from "@/components/site/archive-shell";
import { Skills } from "@/components/sections/skills";

export const metadata: Metadata = {
  title: { absolute: "Claude Code Skills for UI Design: Agent Skills Directory" },
  description:
    "Hand-picked agent skills for UI design, animation and design review: UI UX Pro Max, Impeccable, Emil Kowalski, frontend-design and more. Install commands for Claude Code, Cursor and Codex.",
  alternates: { canonical: "/skills" },
  openGraph: { url: "/skills", title: "Agent skills for design — UIArchives" },
};

export default async function Page() {
  const skills = await getSkills();
  const total = skills.reduce((n, s) => n + s.skills.length, 0);
  return (
    <>
      <JsonLd
        data={collectionPage({
          name: "Agent skills for design",
          description: "Agent skills that teach coding agents UI design and frontend craft.",
          path: "/skills",
          items: (await skillsWithSlugs()).map((r) => ({ name: r.item.name, path: itemPath.skills(r.slug) })),
        })}
      />
      <Header />
      <main>
        <ArchiveShell active="skills">
          <SectionIntro
            title="Agent skills for design"
            blurb="Claude Code, Cursor and Codex skills that teach your agent UI design, animation and review — install one and it builds with someone else's hard-won judgement."
            facts={[
              { label: "Skill sets", value: skills.length },
              { label: "Skills", value: total },
            ]}
          >
            <Link href="/blog/best-agent-skills-for-ui-design" className="link text-fg-2 hover:text-fg">
              Which skills to install first →
            </Link>
          </SectionIntro>
          <Skills items={skills} />
        </ArchiveShell>
      </main>
      <Footer />
    </>
  );
}
