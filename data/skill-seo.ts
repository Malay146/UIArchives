/**
 * Hand-written search titles and descriptions for agent-skill pages with
 * real search demand (from Search Console). Keys are /skills/<slug>.
 */
const SKILL_SEO: Record<string, { title?: string; description?: string }> = {
  "jakubkrehel-skills": {
    title: "Jakub Krehel Skills: 14 Interface Skills for Claude Code",
    description:
      "Jakub Krehel's 14 agent skills for building and reviewing interfaces: UI polish, typography, colour, accessibility and layout. Install command included.",
  },
  "emil-design-eng": {
    title: "Emil Kowalski Design Engineering Skill for Claude Code",
    description:
      "Emil Kowalski's design-engineering skill: when to animate, which easing and duration to use, and the component details that make UI feel right. Install and usage.",
  },
  reanimate: {
    title: "reanimate Skill: Recreate Any Web Animation With AI",
    description:
      "The reanimate agent skill rebuilds an animation from a live site, video, GIF or Lottie file in CSS, Motion, GSAP or three.js, then compares it frame by frame. How to install it.",
  },
  "apple-hig-skills": {
    title: "Apple Human Interface Guidelines Skills for AI Agents",
    description:
      "Apple's Human Interface Guidelines as 14 agent skills for Claude Code and other agents: colour, type, layout, motion, components and accessibility. Install command inside.",
  },
  "ui-ux-pro-max": {
    title: "UI UX Pro Max Skill: What It Does & How to Install It",
    description:
      "UI UX Pro Max turns a product description into a design system: 194 reasoning rules, 194 palettes, 74 font pairings, 22 stacks. Install for Claude Code, Cursor, Codex.",
  },
  impeccable: {
    title: "Impeccable Skill: 24 Design Commands for Claude Code",
    description:
      "Impeccable gives your coding agent 24 design commands (bolder, polish, critique, audit) and an AI-slop detector. What each does and how to install it.",
  },
  "anthropic-frontend-design": {
    title: "Frontend Design Skill (Anthropic): Install & What It Does",
    description:
      "Anthropic's official frontend-design skill stops Claude from building templated-looking UI: aesthetic direction, deliberate type and layout. Install command inside.",
  },
  "vercel-web-design-guidelines": {
    title: "Vercel web-design-guidelines Skill: UI Review for Agents",
    description:
      "Vercel's web-design-guidelines skill reviews your UI code against the Web Interface Guidelines and reports file:line fixes. Install it for Claude Code, Cursor, Codex.",
  },
  "interface-design": {
    title: "Interface Design Skill for Claude Code: Consistent UI",
    description:
      "The Interface Design skill saves your spacing, type, colour and component rules to system.md so Claude Code and Codex stay consistent across sessions. How to install.",
  },
  "anti-slop": {
    title: "antislop Skill: Stop AI Slop in UI, Copy and Code",
    description:
      "antislop is a free rulebook skill that stops coding agents producing generic AI-looking UI, copy and code comments. Its 7 skills and how to install them.",
  },
  "apple-design-skill": {
    title: "Apple Design Skill: HIG Review for Claude Code & Codex",
    description:
      "An agent skill that reviews your UI against Apple's Human Interface Guidelines, for SwiftUI, Flutter, React Native, Tauri and Electron. Free; install command inside.",
  },
  "logo-design-skill": {
    title: "Logo Design Skill for Claude Code: Brief to SVG Logo",
    description:
      "A free agent skill that designs logos like an identity designer: brief, 3 SVG concepts, 16 px and one-colour tests, then a full brand kit. How to install it.",
  },
  "nothing-design-skill": {
    title: "Nothing Design Skill for Claude Code (Nothing UI Style)",
    description:
      "Generate UI in Nothing's monochrome, typographic style with this free Claude Code skill: Space Grotesk and Doto type, dot-matrix motifs, HTML, SwiftUI or React output.",
  },
  "liquid-glass-widgets": {
    title: "liquid_glass_widgets: Flutter Liquid Glass UI Kit",
    description:
      "liquid_glass_widgets is a Flutter UI kit for Apple's Liquid Glass design: shader-based blur, jelly animations and dynamic lighting on every platform. Install and usage.",
  },
};

export default SKILL_SEO;
