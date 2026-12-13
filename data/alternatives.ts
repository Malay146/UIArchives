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
  "21st-dev": {
    title: "{n} Best 21st.dev Alternatives: Free React Components",
    description:
      "Free 21st.dev alternatives for React and Tailwind components: Magic UI, shadcn/studio, React Bits, Uiverse, Cult UI and more, with what each does best.",
    intro:
      "21st.dev is a huge community library, so quality and style vary from one component to the next, and finding a matching set takes time. These alternatives are smaller and more consistent: one team's components that look like they belong together, most of them free and installable with the shadcn CLI.",
    picks: [
      { slug: "magic-ui", why: "150+ free, open-source animated components from one team, made to sit next to shadcn/ui, so everything matches.", bestFor: "A consistent free set" },
      { slug: "shadcn-studio", why: "1,100+ shadcn/ui blocks, pages and templates with a Figma kit and theme generator. Has a free tier.", bestFor: "Whole pages and blocks" },
      { slug: "reactbits", why: "Free, open-source text effects, backgrounds and interactive cards, with live demos and copyable source.", bestFor: "Eye-catching effects" },
      { slug: "uiverse", why: "A large open-source community library like 21st.dev, but for single elements (buttons, inputs, cards) in plain CSS, Tailwind, React and Figma.", bestFor: "Single elements in CSS" },
      { slug: "cult-ui", why: "150+ free, MIT-licensed animated shadcn/ui components built with Tailwind CSS and Motion.", bestFor: "Crafted details" },
      { slug: "motion-primitives", why: "Open-source animated React components built with Motion and Tailwind CSS. Subtle enough for product UI.", bestFor: "Subtle product motion" },
      { slug: "aceternity-ui", why: "Free copy-paste components with bold effects such as spotlights, 3D cards and beams. Premium blocks are in a paid plan.", bestFor: "Bold landing pages" },
      { slug: "shadcnblocks", why: "Premium shadcn/ui blocks and templates for React and Tailwind, ready to copy or install.", bestFor: "Paid, polished blocks" },
    ],
    howToChoose: [
      "Want components that all match: Magic UI or Cult UI.",
      "Building full pages rather than single components: shadcn/studio or Shadcnblocks.",
      "Need plain CSS, not React: Uiverse.",
      "Want something that grabs attention: React Bits or Aceternity UI.",
    ],
    checked: "2026-12-13",
  },
  uiverse: {
    title: "{n} Best Uiverse Alternatives: Free UI Components",
    description:
      "Uiverse alternatives for free buttons, cards and UI elements: HyperUI, 21st.dev, daisyUI, React Bits, FlyonUI and more, in CSS, Tailwind and React.",
    intro:
      "Uiverse is great for one-off buttons, loaders and cards, but its community elements don't share a style, so a page built from them rarely looks consistent. These alternatives give you matching sets, full sections, or React components you install instead of copying CSS.",
    picks: [
      { slug: "hyperui", why: "Free Tailwind CSS v4 components you copy as plain HTML, with no framework or build step needed.", bestFor: "Plain HTML + Tailwind" },
      { slug: "21st-dev", why: "A community library like Uiverse, but for React and Tailwind CSS components, with thousands to explore and remix.", bestFor: "React components" },
      { slug: "daisyui", why: "A Tailwind CSS plugin with semantic classes (btn, card, modal) and themes, so every element matches.", bestFor: "A matching set" },
      { slug: "reactbits", why: "Free, open-source animated text, backgrounds and interactive cards with live demos.", bestFor: "Animated effects" },
      { slug: "flyonui", why: "Free, open-source Tailwind CSS components with semantic classes, JS plugins and ready-made blocks.", bestFor: "Tailwind blocks" },
      { slug: "magic-ui", why: "150+ free animated React components designed to sit beside shadcn/ui.", bestFor: "Animated React" },
      { slug: "shadcn", why: "Accessible components copied into your project and styled with Tailwind CSS. The base most React apps now start from.", bestFor: "Accessible app UI" },
      { slug: "pattern-craft", why: "100+ copy-paste CSS background patterns and gradients, for when you came to Uiverse for backgrounds.", bestFor: "CSS backgrounds" },
    ],
    howToChoose: [
      "Want plain HTML and CSS like Uiverse, but consistent: HyperUI or daisyUI.",
      "Using React: 21st.dev for variety, shadcn/ui for accessible app UI.",
      "Came for animated buttons and effects: React Bits or Magic UI.",
    ],
    checked: "2026-12-13",
  },
  "google-fonts": {
    title: "{n} Best Google Fonts Alternatives (Free, 2026)",
    description:
      "Free Google Fonts alternatives: Fontshare, Bunny Fonts for GDPR, Fontsource for self-hosting, Uncut and Free Faces for distinctive type. Compared by use.",
    intro:
      "People leave Google Fonts for two reasons: privacy, since loading fonts from Google's servers shares visitors' IP addresses (a German court ruled this breached GDPR in 2022), and sameness, because the most popular families are on millions of sites. These alternatives fix one or the other, and all of them are free.",
    picks: [
      { slug: "fontshare", why: "High-quality modern fonts from the Indian Type Foundry, free for personal and commercial use, and far less common on the web than Google's favourites.", bestFor: "Distinctive free fonts" },
      { name: "Bunny Fonts", href: "https://fonts.bunny.net", price: "Free", why: "Serves the Google Fonts catalogue through an API that matches Google's, so you swap fonts.googleapis.com for fonts.bunny.net. It says it logs no requests and sets no cookies.", bestFor: "GDPR, one-line swap" },
      { name: "Fontsource", href: "https://fontsource.org", price: "Free, open source", why: "Every Google Font (and more) as an npm package, so fonts ship with your app from your own domain.", bestFor: "Self-hosting in JS apps" },
      { slug: "uncut-wtf", why: "A hand-picked catalogue of free contemporary typefaces for expressive, editorial work.", bestFor: "Expressive type" },
      { slug: "free-faces", why: "A curated gallery of free typefaces, sorted by style: serif, sans, slab, mono and display.", bestFor: "Browsing by style" },
      { slug: "pangram-pangram-foundry", why: "Trend-led fonts that are free to try. Buy a licence when the project ships.", bestFor: "Brand work" },
    ],
    howToChoose: [
      "Only need to stop sending visitor data to Google: Bunny Fonts, or Fontsource to self-host.",
      "Want fonts that don't look like every other site, still free: Fontshare, Uncut or Free Faces.",
      "Building a brand with a budget: try Pangram Pangram, then license.",
    ],
    checked: "2026-12-13",
  },
  lucide: {
    title: "{n} Best Lucide Icons Alternatives (Free, Open Source)",
    description:
      "Lucide icon alternatives: Tabler Icons, Phosphor, Heroicons, Iconoir, Remix Icon and more, with icon counts, styles, licences and brand-logo options.",
    intro:
      "Lucide is the default stroke icon set for shadcn/ui projects, so your app's icons look like everyone else's. Lucide 1.0 also removed brand icons. These alternatives give you more icons, more weights or a filled style, and brand logos.",
    picks: [
      { slug: "tabler-icons", why: "6,500+ free MIT-licensed SVG icons with adjustable stroke, for React, Vue, SolidJS and Figma. The closest match to Lucide's look, with far more icons.", bestFor: "More icons, same feel" },
      { name: "Phosphor Icons", href: "https://phosphoricons.com", price: "Free, open source", why: "1,200+ MIT-licensed icons, each in six weights: thin, light, regular, bold, fill and duotone.", bestFor: "Several weights" },
      { name: "Heroicons", href: "https://heroicons.com", price: "Free, open source", why: "MIT-licensed outline and solid SVG icons from the makers of Tailwind CSS.", bestFor: "Tailwind projects" },
      { slug: "iconoir", why: "1,383 free MIT-licensed icons with solid variants, for React, Vue, Flutter, Figma and Framer.", bestFor: "Clean minimal UI" },
      { slug: "remix-icon", why: "Open-source, neutral system icons with a line and a fill version of each.", bestFor: "Line + fill pairs" },
      { slug: "mage-icons", why: "A modern open-source icon library with several styles, built for UI.", bestFor: "Multiple styles" },
      { slug: "nucleo-app", why: "Pixel-perfect icons in one cohesive style, with a free set for commercial use and a desktop app to manage them.", bestFor: "Premium polish" },
      { slug: "simple-icons", why: "Free CC0 brand logos as SVG with official colours. Fills the gap now that Lucide has no brand icons.", bestFor: "Brand logos" },
    ],
    howToChoose: [
      "Keep Lucide's look but get more icons: Tabler Icons.",
      "Need filled or bold versions: Phosphor, Heroicons or Remix Icon.",
      "Want your product to look less default: Nucleo or Iconoir.",
      "Need brand logos: Simple Icons.",
    ],
    checked: "2026-12-13",
  },
  "framer-motion": {
    title: "{n} Best Framer Motion Alternatives for Web Animation",
    description:
      "Framer Motion (now Motion) alternatives: GSAP, React Spring, Anime.js, Rive, Lottie and more, compared by framework, size and what each animates best.",
    intro:
      "Framer Motion is now called Motion, and it's still the default for React. People look elsewhere for complex scroll timelines, a library that isn't tied to React, smaller bundles, or animations designed in a visual tool instead of code.",
    picks: [
      { slug: "gsap", why: "A powerful timeline animation library that works with any framework. Since Webflow bought it, all of GSAP is free, including ScrollTrigger and SplitText.", bestFor: "Scroll and timelines" },
      { name: "React Spring", href: "https://react-spring.dev", price: "Free, open source", why: "Spring-physics animation for React, with hooks for single values, lists and transitions.", bestFor: "Physics-based motion" },
      { name: "Anime.js", href: "https://animejs.com", price: "Free, open source", why: "A light, framework-free JavaScript animation engine for CSS, SVG and DOM properties.", bestFor: "Vanilla JS" },
      { slug: "rive", why: "Design interactive animations in an editor, then run them in web, mobile and game apps with a small runtime.", bestFor: "Interactive, designer-made" },
      { slug: "lottiefiles", why: "Free and premium Lottie animations, plus tools to edit them and drop them into web and mobile apps.", bestFor: "Ready-made animations" },
      { slug: "motion-primitives", why: "Not a replacement library but ready-made animated React components built with Motion, so you write less animation code.", bestFor: "Skipping the animation code" },
      { slug: "three-js", why: "WebGL 3D in the browser, for when animation has to go beyond the DOM.", bestFor: "3D" },
    ],
    howToChoose: [
      "Complex scroll animation or timelines: GSAP.",
      "Not using React: GSAP or Anime.js.",
      "Want natural, springy UI motion in React: React Spring.",
      "Animation designed by a designer, not coded: Rive or Lottie.",
    ],
    checked: "2026-12-13",
  },
  "motion-primitives": {
    title: "{n} Best Motion Primitives Alternatives (Free, 2026)",
    description:
      "Motion Primitives alternatives for animated React components: Animate UI, Magic UI, Cult UI, React Bits, beUI and more, free and installable with shadcn.",
    intro:
      "Motion Primitives is a small, careful set of animated React components. When you need more components, a bolder style, or animated versions of everyday UI like tabs and dialogs, these free libraries are the next place to look.",
    picks: [
      { slug: "animate-ui", why: "Open-source animated versions of everyday components (tabs, dialogs, buttons), installed with the shadcn CLI.", bestFor: "Animated app components" },
      { slug: "magic-ui", why: "150+ free, open-source animated components made to sit beside shadcn/ui. A bigger catalogue with more marketing effects.", bestFor: "Landing pages" },
      { slug: "cult-ui", why: "150+ free, MIT-licensed shadcn/ui components built with Tailwind CSS and Motion, for design engineers.", bestFor: "Crafted details" },
      { slug: "reactbits", why: "Free, open-source text effects, backgrounds and interactive cards with live demos.", bestFor: "Text and backgrounds" },
      { slug: "beui", why: "Free animated React components on Motion and Tailwind CSS. Install with the shadcn CLI or copy the source.", bestFor: "Quick animated blocks" },
      { slug: "uselayouts", why: "Free, open-source animated components built with Motion and Tailwind CSS.", bestFor: "Animated layouts" },
      { slug: "rare-ui", why: "Free animated components chosen to avoid the look every landing page already has.", bestFor: "Standing out" },
      { slug: "aceternity-ui", why: "Bolder effects (spotlights, 3D cards, beams) with a large free set and a paid All-Access plan.", bestFor: "Bold hero sections" },
    ],
    howToChoose: [
      "Animating everyday app UI: Animate UI.",
      "Need more components for a landing page: Magic UI or Aceternity UI.",
      "Want the same restraint with a different set: Cult UI or useLayouts.",
    ],
    checked: "2026-12-13",
  },
};

/** A pick's "best for" label mid-sentence: lowercase the first letter, but keep names like Tailwind or Vue. */
export function bestForInline(s: string) {
  return /^(Tailwind|Vue|React|MUI|[A-Z]{2,})\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);
}

export default ALTERNATIVES;
