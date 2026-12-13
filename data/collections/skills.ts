/**
 * Skills — packaged instructions that teach coding agents a craft.
 * Each entry is a repository; `skills` lists what it contains.
 */

export type Skill = {
  id: string;
  name: string;
  author: { name: string; handle?: string };
  repo: string;
  install: string;
  description: string;
  topics: string[];
  /** Agents the skill is written for. */
  agents: string[];
  skills: { name: string; summary: string }[];
  license?: string;
  /** Approved entries: the day it was added (YYYY-MM-DD). */
  added?: string;
};

export const skills: Skill[] = [
  {
    id: "emil-design-eng",
    name: "Emil Kowalski — Design Engineering",
    author: { name: "Emil Kowalski", handle: "emilkowalski" },
    repo: "https://github.com/emilkowalski/skills",
    install: "npx skills add emilkowalski/skills",
    description:
      "Emil Kowalski's design-engineering judgement as agent skills: when to animate and when not to, which easing and duration to use, and the small component details that make an interface feel right.",
    topics: ["Animation", "Interaction", "Components"],
    agents: ["Claude Code", "Cursor", "Codex"],
    skills: [
      { name: "emil-design-eng", summary: "Philosophy on UI polish, component design and animation decisions." },
      { name: "review-animations", summary: "Reviews motion code against a high craft bar." },
      { name: "remove-animations", summary: "Finds and removes animations an interface doesn't need." },
      { name: "prototype", summary: "Builds several genuinely different versions of a UI piece behind a live picker; run it by name." },
      { name: "apple-design", summary: "Apple's approach to fluid, physical motion and interface design from WWDC talks, translated for the web." },
      { name: "animation-vocabulary", summary: "Turns a vague description of a motion effect into its exact name, so you can prompt for it." },
    ],
    license: "MIT",
  },
  {
    id: "anthropic-canvas-design",
    name: "Anthropic — Canvas Design",
    author: { name: "Anthropic", handle: "anthropics" },
    repo: "https://github.com/anthropics/skills",
    install: "npx skills add anthropics/skills --skill canvas-design",
    description:
      "Anthropic's official skill for static visual design: the agent first writes a short design philosophy, then expresses it as an original poster or artwork, exported as PNG or PDF.",
    topics: ["Graphics", "Typography", "Layout"],
    agents: ["Claude Code", "Cursor", "Codex"],
    skills: [
      { name: "canvas-design", summary: "Creates posters and static artwork as PNG or PDF from a written design philosophy." },
    ],
  },
  {
    id: "apple-hig-skills",
    name: "Apple Human Interface Guidelines",
    author: { name: "Raintree Technology", handle: "raintree-technology" },
    repo: "https://github.com/raintree-technology/apple-hig-skills",
    install: "npx skills add raintree-technology/apple-hig-skills",
    description:
      "Apple's Human Interface Guidelines as fourteen agent skills — foundations, patterns, components, inputs and platforms — so agents design with Apple's conventions for colour, type, layout, motion and accessibility.",
    topics: ["Guidelines", "Accessibility", "Typography", "Layout"],
    agents: ["Claude Code", "Cursor", "Codex"],
    skills: [
      { name: "hig-foundations", summary: "Colour, typography, layout, motion, dark mode, accessibility, writing." },
      { name: "hig-patterns", summary: "Onboarding, loading, search, feedback, modality and more." },
      { name: "hig-components-search", summary: "Search fields, page controls and path controls." },
      { name: "hig-components-layout", summary: "Navigation, sidebars, split views and tab bars." },
    ],
  },
  {
    id: "jakubkrehel-skills",
    name: "Jakub Krehel — Interface Skills",
    author: { name: "Jakub Krehel", handle: "jakubkrehel" },
    repo: "https://github.com/jakubkrehel/skills",
    install: "npx skills add jakubkrehel/skills",
    description:
      "Fourteen agent skills from the author of Interfaces magazine for building and reviewing interfaces: UI polish with exact values, typography, colour systems, accessibility, layout and product writing, plus review, stress-test and variant workflows.",
    topics: ["Components", "Typography", "Color", "Accessibility", "Layout", "Writing"],
    agents: ["Claude Code", "Cursor", "Codex", "OpenCode"],
    skills: [
      { name: "better-interface", summary: "Reviews a screen, flow or whole interface and returns one ranked report." },
      { name: "better-ui", summary: "Polishes border radius, optical alignment, shadows, icon states and animation with exact values." },
      { name: "better-typography", summary: "Type scale, spacing, font features, wrapping, truncation and punctuation." },
      { name: "better-colors", summary: "Generates palettes, names semantic tokens, converts formats and measures contrast." },
      { name: "better-accessibility", summary: "Keyboard and focus, ARIA, accessible names, forms, motion and zoom against WCAG 2.2." },
      { name: "better-layout", summary: "Grouping, alignment, reading order, responsive structure and room for translated text." },
      { name: "better-writing", summary: "Labels, errors, empty states and confirmations in the product's voice." },
      { name: "interface-review", summary: "Reviews a branch, pull request or uncommitted change for interface regressions." },
      { name: "explain-interface", summary: "Explains how a site, effect or animation was built from a URL or screenshot." },
      { name: "break", summary: "Stress-tests a component under every scenario that can reach it." },
      { name: "build-design", summary: "Builds UI from a Figma file or design image using the project's tokens and components." },
      { name: "state-machine", summary: "Renders every state of a component on a throwaway page with mock data." },
      { name: "variant", summary: "Builds several variants of a component to iterate on and pick from." },
      { name: "afk", summary: "Works through a project while you're away and leaves a report of improvements." },
    ],
    license: "MIT",
  },
  {
    id: "reanimate",
    name: "reanimate",
    author: { name: "Niaz Morshed", handle: "NiazMorshed2007" },
    repo: "https://github.com/NiazMorshed2007/reanimate",
    install: "npx skills add NiazMorshed2007/reanimate -g",
    description:
      "Reverse-engineers an animation frame by frame — from a live site, screen recording, mp4, gif or Lottie file — rebuilds it in your code with CSS, Framer Motion, GSAP or three.js, then films the copy and compares timing, easing and pixels until it moves the same.",
    topics: ["Animation", "Motion", "WebGL"],
    agents: ["Claude Code"],
    skills: [
      { name: "reanimate", summary: "Captures, specs, builds and verifies a clone of any animation, with frame-by-frame comparison and easing fits." },
    ],
    license: "MIT",
  },
  {
    id: "ui-ux-pro-max",
    name: "UI UX Pro Max",
    author: { name: "Next Level Builder", handle: "nextlevelbuilder" },
    repo: "https://github.com/nextlevelbuilder/ui-ux-pro-max-skill",
    install: "/plugin install ui-ux-pro-max@ui-ux-pro-max-skill",
    description:
      "A searchable design knowledge base for coding agents: 194 reasoning rules that turn a product type into a full design system, with 194 industry colour palettes, 74 font pairings and stack-specific guidance for 22 frameworks, from React and shadcn/ui to SwiftUI and Flutter.",
    topics: ["Design Systems", "Color", "Typography", "Layout"],
    agents: ["Claude Code", "Cursor", "Codex", "Windsurf", "GitHub Copilot"],
    skills: [
      { name: "ui-ux-pro-max", summary: "Generates a design system (style, palette, type pairing, layout pattern) from a description such as \"a fintech dashboard\", then applies it in your stack." },
    ],
    license: "MIT",
    added: "2026-12-13",
  },
  {
    id: "impeccable",
    name: "Impeccable",
    author: { name: "Paul Bakaus", handle: "pbakaus" },
    repo: "https://github.com/pbakaus/impeccable",
    install: "npx impeccable install",
    description:
      "A design vocabulary for coding agents: 24 commands that each load a playbook for one move, such as bolder, quieter, typeset or polish, plus a scored critique, a technical audit and a deterministic detector that flags common AI-design tells before you ship.",
    topics: ["Design Review", "Polish", "Accessibility", "Typography"],
    agents: ["Claude Code", "Cursor", "Codex", "GitHub Copilot"],
    skills: [
      { name: "steer", summary: "bolder, quieter, distill, colorize, typeset, layout, animate, delight and overdrive change one quality of a design." },
      { name: "critique / audit", summary: "A scored UX review and a technical report on accessibility, performance, theming and responsiveness." },
      { name: "polish / harden", summary: "A final pass before shipping, and a pass over errors, overflow, i18n and edge cases." },
      { name: "live", summary: "Pick an element in the running app and cycle through variants in place." },
      { name: "init / document", summary: "Writes PRODUCT.md and DESIGN.md so later commands know the product and its system." },
      { name: "detect", summary: "CLI scanner for source files or a rendered URL that flags AI-slop patterns with no model call." },
    ],
    license: "Apache-2.0",
    added: "2026-12-13",
  },
  {
    id: "anthropic-frontend-design",
    name: "Anthropic — Frontend Design",
    author: { name: "Anthropic", handle: "anthropics" },
    repo: "https://github.com/anthropics/skills",
    install: "npx skills add anthropics/skills --skill frontend-design",
    description:
      "Anthropic's official skill for distinctive visual design when an agent builds new UI or reshapes an existing one: it sets an aesthetic direction from the product and audience, chooses typography on purpose and steers away from the defaults that make generated pages look templated.",
    topics: ["Typography", "Layout", "Color"],
    agents: ["Claude Code", "Cursor", "Codex"],
    skills: [
      { name: "frontend-design", summary: "Aesthetic direction, typography and layout choices for new or reworked interfaces that don't read as templated defaults." },
    ],
    added: "2026-12-13",
  },
  {
    id: "vercel-web-design-guidelines",
    name: "Vercel — Web Design Guidelines",
    author: { name: "Vercel", handle: "vercel-labs" },
    repo: "https://github.com/vercel-labs/agent-skills",
    install: "npx skills add vercel-labs/agent-skills --skill web-design-guidelines",
    description:
      "Vercel's interface-quality review skill: it fetches the latest Web Interface Guidelines and checks your files against every rule, including accessibility, forms, focus states, motion, typography and performance, then reports each finding as file:line so the agent can fix it.",
    topics: ["Design Review", "Accessibility", "Performance"],
    agents: ["Claude Code", "Cursor", "Codex"],
    skills: [
      { name: "web-design-guidelines", summary: "Reviews UI code against the Web Interface Guidelines and lists findings by file and line." },
    ],
    added: "2026-12-13",
  },
  {
    id: "interface-design",
    name: "Interface Design",
    author: { name: "Oyindamola Akinleye", handle: "Dammyjay93" },
    repo: "https://github.com/Dammyjay93/interface-design",
    install: "npx skills add https://github.com/dammyjay93/interface-design --skill interface-design",
    description:
      "A design-engineering skill that keeps an interface consistent across sessions: it sets a design direction for the project and saves the decisions (spacing, type, colour and component rules) to .interface-design/system.md, which every later session reads before building.",
    topics: ["Design Systems", "Consistency", "Components"],
    agents: ["Claude Code", "Codex"],
    skills: [
      { name: "interface-design", summary: "Establishes a design direction, records it in system.md and holds later work to it." },
    ],
    license: "MIT",
    added: "2026-12-13",
  },
  {
    id: "anti-slop",
    name: "antislop",
    author: { name: "Miqdad Badjuber", handle: "miqdadbadjuber" },
    repo: "https://github.com/miqdadbadjuber/anti-slop",
    install: "npx skills add miqdadbadjuber/anti-slop",
    description:
      "A rulebook your coding agent reads whenever it builds or reviews UI, copy or code comments, so the output stops looking AI-generated. It removes generic layouts, decoration, fake stats and filler comments; visual direction comes from your own DESIGN.md.",
    topics: ["Design Review", "Writing", "Accessibility", "Layout"],
    agents: ["Claude Code", "Cursor", "Codex"],
    skills: [
      { name: "antislop", summary: "The core filter: rules, severity tiers and a delivery gate for UI, copy and comments." },
      { name: "antislop-ui", summary: "Layout, colour, components, decoration, motion and structure." },
      { name: "antislop-copywriting", summary: "Headlines, calls to action, tone and fake statistics." },
      { name: "antislop-human", summary: "Contrast, keyboard, focus, states and interaction affordances." },
      { name: "antislop-layoutmobile", summary: "Reflow across screen widths, grids, overflow and tap targets." },
      { name: "antislop-code", summary: "Which AI-style code comments to remove and which to keep." },
      { name: "antislop-pixel", summary: "Measures a screenshot, link or recording into HTML and CSS, or a measured design.md." },
    ],
    license: "MIT",
    added: "2026-12-14",
  },
  {
    id: "apple-design-skill",
    name: "Apple Design Skill",
    author: { name: "dickwu", handle: "dickwu" },
    repo: "https://github.com/dickwu/apple-design-skill",
    install: "npx skills add dickwu/apple-design-skill",
    description:
      "A design reviewer grounded in Apple's Human Interface Guidelines: it audits mobile and desktop UI against 123 HIG pages and translates Apple's guidance for SwiftUI, UIKit, AppKit, Flutter, React Native, Tauri and Electron. An independent project, not affiliated with Apple.",
    topics: ["Guidelines", "Design Review", "Accessibility"],
    agents: ["Claude Code", "Cursor", "Codex"],
    skills: [
      { name: "apple-design", summary: "Reviews and improves UI against Apple's Human Interface Guidelines for the platform and framework you use." },
    ],
    license: "MIT",
    added: "2026-12-14",
  },
  {
    id: "logo-design-skill",
    name: "Logo Design Skill",
    author: { name: "Kaan Kızıltuğ", handle: "kaankiziltug" },
    repo: "https://github.com/kaankiziltug/logo-design-skill",
    install: "/plugin install logo-design@logo-design-skill",
    description:
      "Turns your agent into a disciplined identity designer, from brief to production SVG files: logo principles and process, a searchable library of 1,400+ classified real-world logos, and dependency-free tools that test a mark at 16 px, in one colour and on a competitor shelf.",
    topics: ["Branding", "Graphics", "Typography"],
    agents: ["Claude Code", "Cursor", "Codex", "GitHub Copilot"],
    skills: [
      { name: "logo-design", summary: "Brief, research, three SVG concepts, tests and refinement, then a full kit with lockups, favicons and guidelines once you pick a direction." },
    ],
    license: "MIT",
    added: "2026-12-14",
  },
  {
    id: "nothing-design-skill",
    name: "Nothing Design Skill",
    author: { name: "Dominik Martin", handle: "dominikmartn" },
    repo: "https://github.com/dominikmartn/nothing-design-skill",
    install: "git clone https://github.com/dominikmartn/nothing-design-skill.git && cp -r nothing-design-skill/nothing-design ~/.claude/skills/",
    description:
      "A Claude Code design-system skill inspired by Nothing's visual language: monochrome, typographic and industrial, with Space Grotesk, Space Mono and Doto type, dark and light tokens, segmented progress bars and instrument-style widgets, output as HTML/CSS, SwiftUI or React with Tailwind.",
    topics: ["Design Systems", "Typography", "Components"],
    agents: ["Claude Code"],
    skills: [
      { name: "nothing-design", summary: "Generates UI in the Nothing style when you run /nothing-design or ask for \"Nothing style\"." },
    ],
    license: "MIT",
    added: "2026-12-14",
  },
];
