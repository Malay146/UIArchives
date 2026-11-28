/**
 * Hand-written search titles and descriptions for agent-skill pages with
 * real search demand (from Search Console). Keys are /skills/<slug>.
 */
const SKILL_SEO: Record<string, { title?: string; description?: string }> = {
  "jakubkrehel-skills": {
    title: "Jakub Krehel Skills: 14 Interface Skills for Claude Code",
    description:
      "Jakub Krehel's 14 agent skills for building and reviewing interfaces — UI polish, typography, colour, accessibility and layout. Install command and what each skill does.",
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
  "liquid-glass-widgets": {
    title: "liquid_glass_widgets: Flutter Liquid Glass UI Kit",
    description:
      "liquid_glass_widgets is a Flutter UI kit for Apple's Liquid Glass design: shader-based blur, jelly animations and dynamic lighting on every platform. Install and usage.",
  },
};

export default SKILL_SEO;
