/**
 * Fails the build when search copy would be cut off in results:
 * blog titles over 60 characters, descriptions over 155.
 * Resource and alternatives copy is written for the same limits (see
 * data/resource-seo.ts and data/alternatives.ts).
 */
import fs from "node:fs";
import path from "node:path";
import { load } from "js-yaml";

const TITLE_MAX = 60;
const DESC_MAX = 155;
const dir = "content/blog";
const problems = [];

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"))) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(path.join(dir, file), "utf8"));
  const fm = m ? load(m[1]) : {};
  const desc = fm.description || fm.excerpt || "";
  if (!fm.title || fm.title.length > TITLE_MAX) problems.push(`${file}: title is ${fm.title?.length ?? 0} characters (max ${TITLE_MAX})`);
  if (desc.length > DESC_MAX) problems.push(`${file}: description is ${desc.length} characters (max ${DESC_MAX})`);
}

if (problems.length) {
  console.error(`SEO copy check failed:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log("SEO copy check passed.");
