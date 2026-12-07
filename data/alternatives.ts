/**
 * "<Library> alternatives" pages: /alternatives/<resource slug>.
 *
 * Resource pages rank for a library's bare name, where the official site
 * takes almost every click. People searching "<library> alternatives" are
 * still choosing, so a ranked, explained list is what they want — these pages
 * are written for that search.
 *
 * Only libraries with search demand get a page, and only libraries that don't
 * already have a Journal post for the same search (Noun Project and Flaticon
 * do: /blog/noun-project-flaticon-alternatives). Every pick must be a
 * resource slug in the archive; the "why" lines must stay checkable.
 */
export type AlternativesPage = {
  /** <title>, without the site name. "{n}" becomes the number of picks. Aim for ≤ 60 characters. */
  title: string;
  /** Meta description, ≤ 160 characters. */
  description: string;
  /** Why people look for alternatives, answer-first. 2–3 sentences. */
  intro: string;
  /**
   * Ranked picks and why someone would choose each instead. A pick is a
   * resource in the archive (slug), or — for a library people expect to see
   * but we don't list yet — an external one with its own name, link and price.
   */
  picks: Pick[];
  /** How to choose, in plain sentences. */
  howToChoose: string[];
  /** When the facts were last checked (YYYY-MM-DD). */
  checked: string;
};

export type Pick = { why: string; bestFor: string } & (
  | { slug: string }
  | { slug?: undefined; name: string; href: string; price: string }
);

const ALTERNATIVES: Record<string, AlternativesPage> = {
  "aceternity-ui": {
    title: "{n} Best Aceternity UI Alternatives (Free & Paid, 2026)",
    description:
      "Free and paid Aceternity UI alternatives for animated React: Magic UI, Motion Primitives, React Bits, Skiper UI and more, compared by price and style.",
    intro:
      "Aceternity UI is great for bold landing-page effects, but its components look recognisable and the best blocks sit behind the paid All-Access plan. These alternatives give you animated React and Tailwind CSS components with a different look, more subtle motion, or a fully free licence.",
    picks: [
      { slug: "magic-ui", why: "150+ free, open-source animated components that sit next to shadcn/ui. Closest match in scope, with a calmer, more product-like style.", bestFor: "Startup landing pages" },
      { slug: "motion-primitives", why: "Smaller, subtler components built with Motion. Good when you want polish rather than spectacle.", bestFor: "Subtle product motion" },
      { slug: "reactbits", why: "Free, open-source text effects, backgrounds and interactive cards with live demos and copyable source.", bestFor: "Text and background effects" },
      { slug: "skiper-ui", why: "Uncommon, animation-heavy components installed with the shadcn CLI. Some are free; 106+ premium ones cost a one-time $129.", bestFor: "Distinctive portfolio sites" },
      { slug: "animate-ui", why: "Open-source animated versions of everyday components — tabs, dialogs, buttons — installed via the shadcn CLI.", bestFor: "Animated app UI" },
      { slug: "uselayouts", why: "Free, open-source animated components built with Motion and Tailwind CSS, installable with the shadcn CLI.", bestFor: "Animated layouts" },
      { slug: "rare-ui", why: "Free, open-source animated components chosen to avoid the look every landing page already has.", bestFor: "Standing out" },
      { slug: "21st-dev", why: "A community library of 12,000+ React and Tailwind components to explore, copy and remix.", bestFor: "Browsing many styles" },
    ],
    howToChoose: [
      "Want the same wow-factor for a launch page? Start with Magic UI or Skiper UI.",
      "Building an app rather than a landing page? Motion Primitives and Animate UI animate the components you already use, without stealing attention.",
      "Need everything free with no Pro tier? React Bits, useLayouts and Rare UI are open source.",
    ],
    checked: "2026-12-01",
  },
  "magic-ui": {
    title: "{n} Best Magic UI Alternatives for Animated React (2026)",
    description:
      "Magic UI alternatives for animated React and Tailwind: Aceternity UI, Motion Primitives, React Bits and more, with what's free and what each is best for.",
    intro:
      "Magic UI is a strong free option for landing-page animation, but many shadcn/ui sites now use the same marquees and beams. These alternatives offer different effects, subtler motion for apps, or more ready-made blocks.",
    picks: [
      { slug: "aceternity-ui", why: "118+ free copy-paste components with bolder effects — spotlights, 3D cards, beams and parallax heroes. Premium blocks are in the paid All-Access plan.", bestFor: "Bold hero sections" },
      { slug: "motion-primitives", why: "Subtle, well-made Motion components for product UI rather than marketing pages.", bestFor: "Product UI motion" },
      { slug: "reactbits", why: "Free text animations, backgrounds and interactive cards with live demos.", bestFor: "Text effects" },
      { slug: "skiper-ui", why: "Uncommon animated components on top of shadcn/ui: a free set, plus 106+ premium ones for a one-time $129.", bestFor: "Unusual interactions" },
      { slug: "animate-ui", why: "Animated, open-source versions of standard components, installed with the shadcn CLI.", bestFor: "Animated app components" },
      { slug: "cult-ui", why: "150+ free, MIT-licensed animated shadcn/ui components built for design engineers.", bestFor: "Crafted details" },
      { slug: "uselayouts", why: "Free animated React components built with Motion and Tailwind CSS.", bestFor: "Animated layouts" },
      { slug: "21st-dev", why: "12,000+ community React and Tailwind components to explore and copy.", bestFor: "Browsing many styles" },
    ],
    howToChoose: [
      "Want more dramatic effects than Magic UI? Aceternity UI.",
      "Animating an app, not a marketing page? Motion Primitives or Animate UI.",
      "Want something nobody else's site has yet? Skiper UI, Cult UI or React Bits.",
    ],
    checked: "2026-12-01",
  },
  "skiper-ui": {
    title: "{n} Best Skiper UI Alternatives: Free Animated Components",
    description:
      "Skiper UI alternatives with free animated React and shadcn/ui components: Aceternity UI, Magic UI, Motion Primitives, React Bits and more, compared by price.",
    intro:
      "Most of Skiper UI's components are in its paid Premium set ($129 one-time). If you want a fully free option, a bigger catalogue, or a calmer style, these animated React and shadcn/ui libraries are the ones to look at.",
    picks: [
      { slug: "aceternity-ui", why: "118+ free animated Tailwind + Motion components — the biggest free catalogue here — with an optional paid All-Access plan.", bestFor: "Large free catalogue" },
      { slug: "magic-ui", why: "150+ free, open-source animated components designed to sit beside shadcn/ui.", bestFor: "shadcn/ui landing pages" },
      { slug: "motion-primitives", why: "Open-source, subtle Motion components you copy into your project.", bestFor: "Subtle motion" },
      { slug: "reactbits", why: "Free text effects, animated backgrounds and interactive cards.", bestFor: "Text and backgrounds" },
      { slug: "rare-ui", why: "Free, open-source uncommon components — the closest free match to Skiper's 'un-common' idea.", bestFor: "Uncommon, free" },
      { slug: "animate-ui", why: "Open-source animated versions of everyday components via the shadcn CLI.", bestFor: "Animated app UI" },
      { slug: "beui", why: "Free animated React components built with Motion and Tailwind CSS, plus a separate Pro product.", bestFor: "Quick animated blocks" },
      { slug: "cult-ui", why: "150+ free, MIT-licensed animated shadcn/ui components built for design engineers.", bestFor: "Crafted details" },
    ],
    howToChoose: [
      "Closest free match to Skiper's uncommon components: Rare UI or React Bits.",
      "Want the most components without paying: Aceternity UI or Magic UI.",
      "Prefer subtle motion for a product: Motion Primitives.",
    ],
    checked: "2026-12-01",
  },
  "chakra-ui": {
    title: "Chakra UI Alternatives: {n} Best Picks for React (2026)",
    description:
      "Best Chakra UI alternative: Mantine for the closest API, shadcn/ui for Tailwind, MUI for big apps. 7 picks compared with what each is best for.",
    intro:
      "Chakra UI makes theming easy with style props, but teams often move on for Tailwind CSS, a bigger component set, or full control of the code. These are the React UI libraries people switch to most, and why.",
    picks: [
      { name: "Mantine", href: "https://mantine.dev", price: "Free, open source", why: "A free, MIT-licensed React library with 120+ components and 70+ hooks, styled without Tailwind. Its style-props API is the closest to Chakra UI's, which makes it a natural switch.", bestFor: "Closest API to Chakra" },
      { slug: "shadcn", why: "It copies accessible, Tailwind-styled components into your codebase, so you own and edit them. The default choice for many new Next.js apps.", bestFor: "Full control + Tailwind" },
      { slug: "mui", why: "The largest set of production-ready React components, based on Material Design, plus MUI X for data grids and date pickers.", bestFor: "Big apps and dashboards" },
      { slug: "radix-ui", why: "Unstyled, accessible primitives — keyboard, focus and ARIA handled — so you bring your own design system.", bestFor: "Custom design systems" },
      { slug: "daisyui", why: "A Tailwind CSS plugin with semantic component classes and themes, usable with any framework.", bestFor: "Tailwind without React lock-in" },
      { slug: "flyonui", why: "Free, open-source Tailwind CSS components with semantic classes, JS plugins and ready-made blocks.", bestFor: "Tailwind blocks" },
      { slug: "tailwind-css", why: "No component library at all: build your own UI with utility classes.", bestFor: "Building from scratch" },
    ],
    howToChoose: [
      "Want the most Chakra-like experience: Mantine.",
      "Moving to Tailwind CSS and want to own the code: shadcn/ui.",
      "Need lots of complex components (tables, date pickers) fast: MUI.",
      "Have your own design system and need accessible behaviour: Radix UI.",
    ],
    checked: "2026-12-01",
  },
  mui: {
    title: "{n} Best MUI (Material UI) Alternatives for React (2026)",
    description:
      "Looking past Material UI? The best MUI alternatives — shadcn/ui, Chakra UI, Radix UI, daisyUI and more — compared by style, licence and use case.",
    intro:
      "MUI is powerful, but apps built with it tend to look like Google products, and customising Material Design takes work. These alternatives give you a neutral look, Tailwind CSS styling, or unstyled primitives you can design yourself.",
    picks: [
      { slug: "shadcn", why: "Accessible components you copy into your project and style with Tailwind CSS — no Material look to fight.", bestFor: "Owning the code" },
      { slug: "chakra-ui", why: "Free, accessible React components themed with style props. Quicker to make your own than Material UI.", bestFor: "Fast theming" },
      { name: "Mantine", href: "https://mantine.dev", price: "Free, open source", why: "A free, MIT-licensed React library with 120+ components and 70+ hooks — as complete as MUI, without the Material look.", bestFor: "Complete, neutral-looking" },
      { name: "Ant Design", href: "https://ant.design", price: "Free, open source", why: "A free, MIT-licensed enterprise React UI system with dense data components — tables, forms and trees.", bestFor: "Enterprise admin apps" },
      { slug: "radix-ui", why: "Unstyled, accessible primitives for building a custom design system.", bestFor: "Custom design systems" },
      { slug: "daisyui", why: "Tailwind CSS plugin with semantic component classes and themes.", bestFor: "Tailwind projects" },
      { slug: "flyonui", why: "Open-source Tailwind CSS components, plugins and blocks.", bestFor: "Tailwind blocks" },
      { slug: "ionic-framework", why: "Mobile-first UI components for building iOS, Android and web apps from one codebase.", bestFor: "Mobile apps" },
    ],
    howToChoose: [
      "Want to escape the Material look and own your components: shadcn/ui.",
      "Want something as complete as MUI without the Material look: Mantine or Chakra UI.",
      "Building dense enterprise admin screens: Ant Design.",
      "Building a mobile app: Ionic.",
    ],
    checked: "2026-12-01",
  },
  shadcn: {
    title: "{n} Best shadcn/ui Alternatives (Free React UI, 2026)",
    description:
      "The best shadcn/ui alternatives: Radix UI, MUI, Chakra UI, daisyUI and more — when each beats shadcn/ui, what's free, and options for Vue.",
    intro:
      "shadcn/ui is the default for React + Tailwind, but copying components into your codebase means you maintain them, and it targets React only. These alternatives suit teams who want an installed package, a Vue version, or no Tailwind at all.",
    picks: [
      { name: "Mantine", href: "https://mantine.dev", price: "Free, open source", why: "A free, MIT-licensed npm package with 120+ components and 70+ hooks, so there is no copied code to maintain yourself. The most common pick for teams leaving shadcn/ui.", bestFor: "Installed package" },
      { slug: "daisyui", why: "Semantic Tailwind component classes that work with any framework, not just React.", bestFor: "Any framework" },
      { slug: "mui", why: "A full installed component library with advanced pieces like data grids and date pickers.", bestFor: "Complex apps" },
      { slug: "chakra-ui", why: "Installed React components with style-prop theming — no Tailwind required.", bestFor: "No Tailwind" },
      { slug: "radix-ui", why: "Radix is one of the primitive layers shadcn/ui builds on (new shadcn/ui projects now default to Base UI). Use it directly for accessibility with no default styling.", bestFor: "Unstyled primitives" },
      { slug: "shadcn-vue", why: "A Vue port of shadcn/ui with the same copy-into-your-project approach.", bestFor: "Vue projects" },
      { slug: "flyonui", why: "Open-source Tailwind CSS components with JS plugins and blocks.", bestFor: "Tailwind blocks" },
      { slug: "hyperui", why: "Free Tailwind CSS components you copy as plain HTML — no React needed.", bestFor: "Plain HTML" },
    ],
    howToChoose: [
      "Want an installed package instead of copied code: Mantine.",
      "Using Vue: shadcn-vue.",
      "Not using Tailwind CSS: Mantine, Chakra UI or MUI.",
      "Want shadcn's accessibility but your own styles: Radix UI.",
    ],
    checked: "2026-12-01",
  },
  "font-awesome": {
    title: "{n} Best Font Awesome Alternatives: Free Icon Libraries",
    description:
      "Free, open-source Font Awesome alternatives for UI design — Lucide, Tabler Icons, Remix Icon, Iconoir and more — with icon counts, licences and React support.",
    intro:
      "Font Awesome is familiar, but many of its icons and styles are Pro-only and its look is dated for modern product UI. These open-source icon libraries are free for commercial use and fit today's interfaces better.",
    picks: [
      { slug: "lucide", why: "Open-source, consistent stroke icons — the community fork of Feather, and the set most shadcn/ui projects use.", bestFor: "Modern product UI" },
      { slug: "tabler-icons", why: "6,500+ free MIT-licensed SVG icons with adjustable stroke, for React, Vue, SolidJS and Figma.", bestFor: "Huge free set" },
      { name: "Phosphor Icons", href: "https://phosphoricons.com", price: "Free, open source", why: "A free, MIT-licensed family of 1,200+ icons, each in six weights: thin, light, regular, bold, fill and duotone.", bestFor: "Multiple weights" },
      { name: "Heroicons", href: "https://heroicons.com", price: "Free, open source", why: "Free, MIT-licensed outline and solid SVG icons from the makers of Tailwind CSS.", bestFor: "Tailwind projects" },
      { name: "Line Awesome", href: "https://icons8.com/line-awesome", price: "Free", why: "Icons8's free set of 1,500+ line icons whose class names follow Font Awesome, so you can swap the stylesheet and keep your markup.", bestFor: "Drop-in swap" },
      { slug: "remix-icon", why: "Open-source, neutral system icons in line and fill styles.", bestFor: "Line + fill pairs" },
      { slug: "iconoir", why: "1,300+ free MIT-licensed icons, with packages for React, Vue, Flutter and Figma.", bestFor: "Clean minimal UI" },
      { slug: "react-icons", why: "Lets you import icons from many popular open-source packs as React components — Font Awesome included.", bestFor: "Mixing icon sets" },
      { slug: "simple-icons", why: "Free CC0 SVG brand logos with official colours — a replacement for Font Awesome Brands.", bestFor: "Brand logos" },
      { slug: "lineicons", why: "26,000+ icons in SVG, PNG, React, Figma and icon-font formats.", bestFor: "Icon-font users" },
    ],
    howToChoose: [
      "Most React and shadcn/ui projects: Lucide.",
      "Need the largest free set: Tabler Icons.",
      "Want to swap without touching your markup: Line Awesome.",
      "Only used Font Awesome for brand logos: Simple Icons.",
    ],
    checked: "2026-12-01",
  },
};

/** A pick's "best for" label mid-sentence: lowercase the first letter, but keep names like Tailwind or Vue. */
export function bestForInline(s: string) {
  return /^(Tailwind|Vue|React|MUI)\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
}

export default ALTERNATIVES;
