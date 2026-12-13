/**
 * Hand-written search copy for resource pages with real search demand
 * (picked from Search Console: most impressions, lowest click-through).
 *
 * Keys are resource slugs (/resources/<slug>). Every field is optional and
 * overrides the generated copy in lib/resource-seo.ts. Keep facts checkable:
 * pricing lines describe what each site's own pricing page says, and are
 * worth re-checking every few months.
 */
export type ResourceSeo = {
  /** How the name should read in running text, when the archive title differs (e.g. "shadcn/ui"). */
  name?: string;
  /** <title> text before " | UIArchives". Aim for ≤ 55 characters. */
  title?: string;
  /** Meta description, ≤ 160 characters. */
  description?: string;
  /** Answer-first "What is X?" paragraph (40–70 words). */
  whatIs?: string;
  /** "Is X free?" answer. Only when checked. */
  pricing?: string;
  /** The pricing answer in a few words, for the at-a-glance facts. */
  priceShort?: string;
  /** "Who is X for?" answer. */
  bestFor?: string;
  /** Extra questions people search for. */
  faqs?: { q: string; a: string }[];
  /** Slugs to list first among the alternatives. */
  alternatives?: string[];
  /** A Journal post that covers this resource in depth. */
  guide?: { title: string; href: string };
  /** A short free learning path, shown as numbered steps above the questions. */
  learn?: string[];
  /** Heading for the learn steps; defaults to "Learn <name> free". */
  learnTitle?: string;
  /** When the facts above were last checked (YYYY-MM-DD). */
  checked?: string;
};

const CURATED: Record<string, ResourceSeo> = {
  "chakra-ui": {
    title: "Learn Chakra UI Free: What It Is & Where to Start (2026)",
    description:
      "Chakra UI is a free, MIT-licensed React component library. A free learning path from the official docs, plus how it compares with MUI and shadcn/ui.",
    whatIs:
      "Chakra UI is a free, open-source component library for React. It gives you accessible, themeable building blocks — layout primitives, buttons, forms, modals and more — that you style with props instead of writing CSS by hand. It's a popular choice for dashboards and SaaS apps that need to look consistent without a dedicated design system team.",
    priceShort: "Free, MIT licence · optional paid Pro",
    learn: [
      "Read the official docs at chakra-ui.com: the installation guide gets Chakra running in a React or Next.js app.",
      "Build one small screen, such as a sign-up form or settings page, with the layout primitives (Box, Stack, Flex) and form components.",
      "Learn theming to swap in your own colours, fonts and spacing, then compare it with MUI and shadcn/ui.",
    ],
    pricing:
      "Yes. Chakra UI is free and open source under the MIT licence, so you can use it in personal and commercial projects. The team also sells Chakra UI Pro, an optional paid set of ready-made components and page templates.",
    bestFor:
      "React developers who want accessible components and a consistent theme out of the box — especially for dashboards, admin panels and SaaS products.",
    faqs: [
      {
        q: "How can I learn Chakra UI for free?",
        a: "Start with the official documentation at chakra-ui.com: the installation guide, component pages and examples are all free. Build something small — a sign-up form or a settings page — with its layout primitives (Box, Stack, Flex) and components, then learn theming to apply your own colours and fonts.",
      },
      {
        q: "Chakra UI vs MUI vs shadcn/ui — which should I use?",
        a: "Chakra UI is quickest to theme with style props. MUI follows Google's Material Design and has the largest set of advanced components. shadcn/ui copies Tailwind CSS components into your codebase so you own and edit the code. Pick based on whether you want speed (Chakra), breadth (MUI) or full control (shadcn/ui).",
      },
    ],
    alternatives: ["mui", "shadcn", "mantine", "radix-ui", "hero-ui", "ark-ui"],
    checked: "2026-11-28",
  },
  "the-noun-project": {
    title: "Is Noun Project Free? Yes, With Credit (+ No-Credit Sets)",
    description:
      "Noun Project icons are free only with credit (CC BY); NounPro removes attribution. How the licence works, plus icon sets that need no credit.",
    whatIs:
      "The Noun Project is one of the largest icon libraries on the web, with millions of icons and photos made by a global community of designers. Icons come as SVG and PNG, and the collection covers almost any concept — which makes it a go-to when a UI icon set doesn't have the symbol you need.",
    priceShort: "Free if you credit the creator · NounPro removes attribution",
    pricing:
      "Partly. You can download icons for free if you credit the creator (Creative Commons attribution). A paid NounPro subscription lets you use icons royalty-free without attribution and adds extras like recolouring and app plugins.",
    bestFor:
      "Designers who need a specific or unusual symbol, presentation and editorial work, and teams that can either credit creators or pay for NounPro.",
    faqs: [
      {
        q: "Do I need to credit The Noun Project?",
        a: "For a free download, yes: most icons are under Creative Commons Attribution, so you must credit the creator. A few are public domain and need no credit (check the licence on the icon's page). With NounPro you never need to credit.",
      },
      {
        q: "How do I credit a Noun Project icon?",
        a: "Use the format Noun Project recommends: \"Icon name by Creator name from Noun Project\", with \"Noun Project\" linked to the icon's page. On a website or app, put it on the same page as the icon or on an About or Credits page; in a slide deck, on the same slide or a final credits slide.",
      },
    ],
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    alternatives: ["lucide", "tabler-icons", "flaticon", "iconoir", "icons8", "iconscout", "remix-icon", "3dicons"],
    checked: "2026-12-01",
  },
  "skiper-ui": {
    title: "Skiper UI Free or Paid? $129 One-Time + Alternatives",
    description:
      "Skiper UI mixes free animated shadcn/ui components with 106+ premium ones ($129 one-time, lifetime updates). What's free, and alternatives compared.",
    whatIs:
      "Skiper UI is a collection of uncommon, animation-heavy React components built on top of shadcn/ui for Next.js projects. You install each component with the shadcn CLI, so the code lands in your project and you can edit it like your own.",
    priceShort: "Some free · 106+ premium for $129 one-time",
    pricing:
      "Partly. Some Skiper UI components are free. Its 106+ premium components cost a one-time $129 (Premium) or $549 (Exclusive, adds a Figma file), with lifetime updates and no subscription.",
    bestFor: "Next.js and shadcn/ui developers who want distinctive animated components for landing pages and portfolios.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-12-01",
  },
  "aceternity-ui": {
    title: "Aceternity UI Free? 118+ Components, All-Access Plan",
    description:
      "Aceternity UI's 118+ animated Tailwind + Motion components are free; the paid All-Access plan adds premium blocks and templates. Who it suits.",
    whatIs:
      "Aceternity UI is a library of copy-paste React components built with Tailwind CSS and Motion (Framer Motion), known for eye-catching effects like spotlights, 3D cards, beams and parallax hero sections. It's widely used for landing pages and product launches.",
    priceShort: "118+ free · paid All-Access plan",
    pricing:
      "Yes for the core library: its 118+ components are free to copy and paste. The optional paid All-Access plan adds premium blocks, templates and full landing pages; it has been listed at $169 for one year or $199 lifetime at current sale prices, so check the pricing page.",
    bestFor: "Developers building landing pages, portfolios and launch sites who want bold animated effects without writing them from scratch.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-12-07",
  },
  flaticon: {
    title: "Is Flaticon Free? Attribution Rules + No-Credit Alternatives",
    description:
      "Flaticon is free only if you credit the author and Flaticon; Premium removes that. What attribution looks like, plus free icon sets with no credit.",
    whatIs:
      "Flaticon is a large icon and sticker marketplace from Freepik, with icons in PNG, SVG, EPS, PSD and icon-font formats. It's known for illustrated and colourful icon packs, which suit marketing sites and presentations more than minimal UI.",
    priceShort: "Free if you credit the author · Premium removes attribution",
    pricing:
      "Partly. Free icons can be used if you credit the author and Flaticon. A Premium subscription removes the attribution requirement and unlocks premium icons.",
    bestFor: "Marketing sites, presentations and apps that want illustrated or colourful icons and can credit the author or pay for Premium.",
    faqs: [
      {
        q: "How do I credit Flaticon icons?",
        a: "On the free plan, credit the author and link to Flaticon. Flaticon's rule: write \"Designed by Flaticon\" when Flaticon made the icon, otherwise use the author's name. In an app, the credits screen or the app store description works. Premium, Premium+ and Pro subscribers don't need to credit anyone.",
      },
    ],
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    alternatives: ["the-noun-project", "lucide", "tabler-icons", "icons8", "iconscout", "iconoir", "remix-icon", "3dicons"],
    checked: "2026-12-01",
  },
  "motion-primitives": {
    priceShort: "Free, open source · separate paid Pro",
    title: "Motion Primitives: Free Animation Kit & What Pro Adds",
    description:
      "Motion-Primitives is a free, open-source kit of animated React components (Motion + Tailwind CSS) with an optional Pro. What's in it, and alternatives.",
    whatIs:
      "Motion-Primitives is an open-source UI kit of animated components and effects for React, Next.js and Tailwind CSS, built on the Motion library. You copy each component into your project, so text effects, carousels, dialogs and transitions are ready to customise.",
    pricing:
      "Yes. Motion-Primitives is open source and free to copy into your projects. A separate paid Pro version offers extra components and templates.",
    bestFor: "React developers who want polished, subtle motion — not just flashy effects — that they can copy and adapt.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    alternatives: ["aceternity-ui", "magic-ui", "animate-ui", "reactbits", "uselayouts", "cult-ui", "skiper-ui", "rare-ui"],
    checked: "2026-11-28",
  },
  "font-awesome": {
    title: "Font Awesome: Free vs Pro Icons & Best Alternatives",
    description:
      "Font Awesome Free is free for commercial use (CC BY 4.0 icons); Pro adds thousands more icons. Licence explained, plus 8 free alternatives like Lucide.",
    whatIs:
      "Font Awesome is one of the most widely used icon libraries on the web. It offers icons as SVGs, an icon font and framework packages for React, Vue and Angular, with several styles such as solid, regular and brands.",
    priceShort: "Free set for commercial use · Pro adds icons and styles",
    pricing:
      "Font Awesome Free is open source and free for commercial use (icons under CC BY 4.0, fonts under SIL OFL, code under MIT). Font Awesome Pro is a paid plan with thousands more icons and extra styles.",
    bestFor: "Projects that want a huge, familiar icon set with brand logos and framework support out of the box.",
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    checked: "2026-11-28",
  },
  "magic-ui": {
    title: "Magic UI Free? 150+ Components, What Pro Adds & Alternatives",
    description:
      "Magic UI's 150+ animated React components are free and open source; Pro adds landing-page templates. Who it suits, and alternatives compared by price.",
    whatIs:
      "Magic UI is a collection of 150+ animated components and effects built with React, TypeScript, Tailwind CSS and Motion. It works alongside shadcn/ui, and is mostly used for marketing pages — marquees, animated beams, number tickers and text effects.",
    priceShort: "150+ free, open source · paid Pro templates",
    pricing:
      "Yes, the 150+ components are free and open source. Magic UI Pro is an optional paid collection of blocks and landing-page templates.",
    bestFor: "Developers building startup landing pages who already use shadcn/ui and Tailwind CSS.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  shadcn: {
    name: "shadcn/ui",
    title: "shadcn/ui: What It Is, How It Works & Alternatives",
    description:
      "shadcn/ui isn't a package: it copies accessible React + Tailwind components into your code. How it works, why it's free, and the best alternatives.",
    whatIs:
      "shadcn/ui is a set of accessible React components styled with Tailwind CSS that you copy into your project with a CLI, instead of installing them as a dependency. You own the code, so you can change anything. It has become the default starting point for many React and Next.js apps.",
    pricing: "Yes. shadcn/ui is free and open source under the MIT licence.",
    bestFor: "React and Next.js developers who use Tailwind CSS and want full control over their component code.",
    faqs: [
      {
        q: "Is shadcn/ui the same as Tailwind CSS?",
        a: "No. Tailwind CSS is a utility-first CSS framework; shadcn/ui is a collection of React components that are styled with Tailwind CSS. You use them together rather than choosing one.",
      },
    ],
    guide: { title: "shadcn vs Tailwind: Which Should You Use?", href: "/blog/tailwind-ui-vs-shadcn-ui" },
    checked: "2026-11-28",
  },
  uiverse: {
    priceShort: "Free, including commercial projects",
    title: "Uiverse Free? Copy-Paste CSS & Tailwind UI Elements",
    description:
      "Uiverse is a free, community-made library of CSS and Tailwind UI elements you can copy into any project. How it works and the best alternatives.",
    whatIs:
      "Uiverse is a large, community-made library of open-source UI elements — buttons, loaders, toggles, cards and inputs — written in plain CSS or Tailwind CSS. You copy the HTML and CSS straight into your project, so it works with any framework.",
    pricing: "Yes. Every element on Uiverse is free to copy and use, including in commercial projects.",
    checked: "2026-11-28",
  },
  "free-faces": {
    priceShort: "Gallery is free · check each font's licence",
    title: "Free Faces Gallery: Are the Fonts Free for Commercial Use?",
    description:
      "Free Faces is a curated gallery of free typefaces. How each font's licence works, what to check before commercial use, and similar free font sites.",
    whatIs:
      "Free Faces is a curated gallery of typefaces that are available under free licences somewhere on the web. It shows each font in use with a link to its source, which makes it a quick way to discover distinctive free fonts beyond the usual Google Fonts picks.",
    pricing:
      "The gallery is free to browse and every font listed is free to download — but licences differ from font to font (open-source, custom or personal-use only), so check each font's terms before using it commercially.",
    checked: "2026-11-28",
  },
  "uncut-wtf": {
    title: "UNCUT.wtf Fonts: Free Typefaces, Licences & Alternatives",
    description:
      "UNCUT.wtf is a free catalogue of contemporary typefaces. What it offers, how font licences work there, and similar free font galleries.",
    whatIs:
      "UNCUT.wtf is a free typeface catalogue focused on contemporary, characterful type. Each font links to its designer's source, making it a good place to find display and text faces with more personality than mainstream font libraries.",
    pricing:
      "Yes, the catalogue is free. Each font carries its own licence from its designer, so check the terms before commercial use.",
    checked: "2026-11-28",
  },
  "react-scan": {
    title: "React Scan: Find Slow React Re-renders (Free Tool)",
    description:
      "React Scan highlights the React components that re-render too often and slow your app down. How it works, how to use it, and alternatives.",
    whatIs:
      "React Scan is a free, open-source tool that automatically detects and highlights React components causing performance problems — usually unnecessary re-renders. You add one script or package, and it outlines slow components on the page while you use your app.",
    pricing: "Yes. React Scan is free and open source.",
    bestFor: "React developers chasing sluggish UI, laggy inputs or wasted renders without setting up a full profiler.",
    checked: "2026-11-28",
  },
  "glow-ui": {
    title: "Glow UI: Free vs Pro Figma UI Kit & Alternatives",
    description:
      "Glow UI is a Figma UI kit and design system for SaaS and web apps. What's in the free version vs the full kit, and the best Figma UI kit alternatives.",
    whatIs:
      "Glow UI is a Figma UI kit and design system for SaaS and web apps, with components, variables and ready-made screens that designers can use to build product interfaces faster.",
    pricing: "Partly. There's a free version of the Glow UI kit on Figma Community; the full kit is a paid product.",
    checked: "2026-11-28",
  },
  "evil-charts": {
    title: "Evil Charts: Free Animated shadcn/ui Charts & Alternatives",
    description:
      "Evil Charts is a free, open-source set of animated React chart components for shadcn/ui, built on Recharts. What's included and alternatives.",
    whatIs:
      "Evil Charts is a free, open-source collection of animated React chart components built with Recharts, Apache ECharts, shadcn/ui and Tailwind CSS. You copy the charts into your project and style them with your existing theme.",
    pricing: "Yes. Evil Charts is free and open source.",
    checked: "2026-11-28",
  },
  unlighthouse: {
    title: "Unlighthouse: Free Site-Wide Lighthouse Audits",
    description:
      "Unlighthouse crawls your whole site and runs Google Lighthouse on every page, in one dashboard. How it works and alternatives for site audits.",
    whatIs:
      "Unlighthouse is a free, open-source tool that finds every page on your site and runs Google Lighthouse audits on all of them, showing performance, accessibility and SEO scores in a single dashboard — instead of testing pages one by one.",
    pricing: "Yes. Unlighthouse is free and open source.",
    checked: "2026-11-28",
  },
  "framer-motion": {
    priceShort: "Free, MIT licence · Motion+ is optional and paid",
    title: "Framer Motion Is Now Motion: Free? Alternatives (2026)",
    description:
      "Framer Motion is now called Motion. What the library does, whether it's free, and the best React animation alternatives like GSAP and React Spring.",
    whatIs:
      "Framer Motion — now simply called Motion — is the most popular animation library for React. It lets you animate components with simple props, handle gestures and drag, and build layout and exit animations, and it now also works with plain JavaScript and Vue.",
    pricing:
      "Yes. Motion is free and open source under the MIT licence. Motion+ is an optional paid membership with extra examples and tools.",
    checked: "2026-11-28",
  },
  mui: {
    title: "MUI (Material UI): What's Free, MUI X Cost & Alternatives",
    description:
      "MUI is the React component library based on Material Design. What's free in MUI Core, what MUI X adds, and the best MUI alternatives.",
    whatIs:
      "MUI is a React component library best known for Material UI, its implementation of Google's Material Design. It offers a large set of production-ready components plus MUI X, with advanced pieces like a data grid, date pickers and charts.",
    priceShort: "Core free (MIT) · MUI X Pro and Premium are paid",
    pricing:
      "Material UI (MUI Core) is free and open source under the MIT licence. MUI X has free community components plus paid Pro and Premium tiers for advanced features.",
    checked: "2026-11-28",
  },
  beui: {
    title: "beUI: Free Animated React Components & Alternatives",
    description:
      "beUI is a library of free animated React components built with Motion (Framer Motion) and Tailwind CSS. What's free, what's Pro, and alternatives.",
    pricing: "Its components are free to use; beUI Pro is a separate paid product with its own licence.",
    checked: "2026-11-28",
  },
  "rare-ui": {
    priceShort: "Free, open source",
    title: "Rare UI: Free Animated shadcn/ui Components + Alternatives",
    description:
      "Rare UI is a free, open-source set of uncommon animated React components you install with the shadcn CLI or over MCP. What's inside and alternatives.",
    pricing: "Yes. Rare UI is free and open source.",
    bestFor: "React and shadcn/ui developers who want animated components that don't look like every other landing page.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  "animate-ui": {
    priceShort: "Free, open source",
    title: "Animate UI: Free Animated React Components + Alternatives",
    description:
      "Animate UI is an open-source set of animated React components built with Tailwind CSS and Motion, installed via the shadcn CLI. Features and alternatives.",
    whatIs:
      "Animate UI is an open-source collection of fully animated React components — buttons, tabs, dialogs, text and background effects — built with TypeScript, Tailwind CSS and Motion. Like shadcn/ui, you install each component with the shadcn CLI, so the code lives in your project and you can change it.",
    pricing: "Yes. Animate UI is open source and free to use.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  grainrad: {
    priceShort: "Free in your browser",
    title: "Grainrad: Free ASCII & Dithering Effects in Your Browser",
    description:
      "Grainrad creates ASCII, dithering and retro effects in real time, free in your browser and powered by WebGPU. What it does and similar tools.",
    pricing: "Yes. Grainrad is free to use in the browser.",
    checked: "2026-11-28",
  },
  "react-icons": {
    title: "React Icons: How to Use react-icons (30+ Icon Sets)",
    description:
      "react-icons puts 30+ icon sets (Font Awesome, Material, Lucide, Heroicons, Tabler) in one free npm package. How to install, import and style icons in React.",
    whatIs:
      "React Icons (the react-icons npm package) bundles more than 30 open-source icon sets as React components: Font Awesome, Material Design, Heroicons, Lucide, Tabler, Phosphor, Bootstrap Icons and more, about 48,000 icons in all. You import each icon from its set's subfolder, so only the icons you use end up in your bundle.",
    priceShort: "Free, MIT · each set keeps its licence",
    pricing:
      "Yes. React Icons is free and open source under the MIT licence, and you can use it in commercial projects. Each bundled icon set keeps its own licence (most are MIT, Apache-2.0 or CC BY), so check the set you use if you need attribution rules.",
    bestFor:
      "React developers who want icons from several sets in one install, or who need a specific set (Font Awesome, Material, Heroicons) without adding its own package.",
    learnTitle: "How to use React Icons",
    learn: [
      "Install it: npm install react-icons (or yarn add react-icons / pnpm add react-icons).",
      "Import an icon from its set's folder, for example import { FaBeer } from \"react-icons/fa\" for Font Awesome or import { MdHome } from \"react-icons/md\" for Material Design, then render <FaBeer />.",
      "Style it like text: icons are 1em and take the current colour, so set size and color props, a className, or wrap a section in <IconContext.Provider value={{ size: \"1.25em\" }}> to set defaults.",
    ],
    faqs: [
      {
        q: "How do I use icons in React?",
        a: "Install react-icons, import the icon you need from its set's subfolder (for example import { FiSearch } from \"react-icons/fi\" for Feather) and render it as a component: <FiSearch />. Pass size, color or className as props to style it.",
      },
      {
        q: "Which icon sets does react-icons include?",
        a: "Over 30, including Font Awesome 5 and 6, Material Design, Heroicons 1 and 2, Lucide, Feather, Tabler Icons, Phosphor, Bootstrap Icons, Remix Icon, Ionicons, Ant Design Icons, Simple Icons (brand logos) and VS Code Codicons. The full list with prefixes is on react-icons.github.io.",
      },
      {
        q: "react-icons vs lucide-react: which should I use?",
        a: "Use lucide-react if you only need Lucide, which is the default icon set in shadcn/ui projects: it is the official package and gets new icons first. Use react-icons when you want to mix sets, or need one that has no React package of its own.",
      },
      {
        q: "Does react-icons make my bundle bigger?",
        a: "Not much if you use named imports from a set's subfolder: modern bundlers keep only the icons you import. Avoid importing whole sets or building icon names dynamically, which pulls in every icon in the set.",
      },
    ],
    alternatives: ["lucide", "tabler-icons", "iconoir", "remix-icon"],
    checked: "2026-12-13",
  },
  "tympanus-codrops": {
    title: "Codrops (Tympanus): Free Creative Web Tutorials & Demos",
    description:
      "Codrops, at tympanus.net, publishes free creative-coding tutorials, WebGL and animation demos and UI experiments. What you'll find and similar sites.",
    pricing: "Yes. Codrops tutorials and demos are free to read and explore.",
    bestFor: "Frontend developers learning creative effects — WebGL, shaders, GSAP and scroll animations.",
    checked: "2026-11-28",
  },
  gsap: {
    title: "GSAP: Is It Free? Animation Library & Alternatives",
    description:
      "GSAP is a high-performance JavaScript animation library, now free including all plugins. What it does, how it compares with Motion, and alternatives.",
    whatIs:
      "GSAP (GreenSock Animation Platform) is a professional JavaScript animation library for animating anything the browser can render — CSS, SVG, canvas and WebGL — with precise timelines. Plugins like ScrollTrigger, SplitText and MorphSVG cover scroll animations, text effects and shape morphing.",
    priceShort: "Free, including all plugins and commercial use",
    pricing:
      "Yes. Since Webflow acquired GreenSock, GSAP and all of its plugins — including the formerly paid ones — are free to use, including commercially.",
    bestFor: "Complex, timeline-driven and scroll-based animation on any framework, or none.",
    checked: "2026-11-28",
  },
  "radix-ui": {
    title: "Radix UI: Free Accessible React Primitives & Alternatives",
    description:
      "Radix UI offers unstyled, accessible React primitives, icons and colour scales. What it is, how shadcn/ui builds on it, and the best alternatives.",
    whatIs:
      "Radix UI is a set of unstyled, accessible React primitives — dialogs, dropdowns, tabs, popovers, sliders and more — that handle keyboard navigation, focus and ARIA for you, while you supply the styling. It also publishes Radix Themes, Radix Icons and Radix Colors. shadcn/ui has long used Radix primitives; since July 2026 new shadcn/ui projects default to Base UI, with Radix still supported.",
    pricing: "Yes. Radix UI is free and open source.",
    checked: "2026-11-28",
  },
  "pangram-pangram-foundry": {
    title: "Pangram Pangram Foundry: Free-to-Try Fonts & Licences",
    description:
      "Pangram Pangram is an independent type foundry whose fonts are free to try for personal use. How its licences work and similar foundries.",
    pricing:
      "Free to try: you can download the fonts for personal and trial use. Commercial use needs a paid licence from the foundry.",
    checked: "2026-11-28",
  },
  lightgallery: {
    title: "lightGallery: JavaScript Lightbox Gallery & Licence",
    description:
      "lightGallery is a modular, responsive JavaScript lightbox for images and video, with React, Vue and Angular support. Licence options and alternatives.",
    pricing:
      "Free for open-source projects under GPLv3. Closed-source and commercial projects need a paid commercial licence.",
    checked: "2026-11-28",
  },
  "simple-icons": {
    title: "Simple Icons: Free SVG Brand Logos (CC0) & Alternatives",
    description:
      "Simple Icons is a free CC0 collection of SVG brand logos with official colours. How to use it, brand rules to follow, and alternatives like svgl.",
    pricing: "Yes. Simple Icons are released under CC0, but trademarks still belong to each brand — follow their brand guidelines.",
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    checked: "2026-11-28",
  },
  "lobe-icons": {
    title: "Lobe Icons: AI & LLM Brand Logos for React",
    description:
      "Lobe Icons brings AI and LLM brand logos — OpenAI, Anthropic, Gemini and more — to React and React Native as SVG, PNG or WebP. Free alternatives too.",
    pricing: "Yes. Lobe Icons is free and open source.",
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    checked: "2026-11-28",
  },
  "nucleo-app": {
    title: "Nucleo Icons: Free Set vs Paid Library & Alternatives",
    description:
      "Nucleo is a library of pixel-perfect icons with a desktop app and a free set for personal and commercial use. What's free, what's paid, and alternatives.",
    pricing: "Partly. Nucleo includes a free icon set for personal and commercial use; the full library is a paid product.",
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    checked: "2026-11-28",
  },
  shadcnblocks: {
    title: "Shadcnblocks: Premium shadcn/ui Blocks & Alternatives",
    description:
      "Shadcnblocks sells hundreds of extra blocks, components and templates for shadcn/ui, React and Tailwind. What you get and free alternatives.",
    pricing: "Mostly paid. Shadcnblocks is a premium library, with some free blocks to try.",
    checked: "2026-11-28",
  },
  shadcnspace: {
    title: "Shadcn Space: shadcn/ui Blocks, Templates & Alternatives",
    description:
      "Shadcn Space is a curated collection of shadcn/ui blocks, components and dashboard templates built with React and Tailwind CSS. Features and alternatives.",
    checked: "2026-11-28",
  },
  dribbble: {
    title: "Dribbble: Design Inspiration, Portfolios & Alternatives",
    description:
      "Dribbble is the community where designers share UI shots, build portfolios and find work. How to use it for inspiration and the best alternatives.",
    pricing: "Free to browse and post; Dribbble also offers paid plans for designers and for hiring.",
    checked: "2026-11-28",
  },
  "olivier-larose": {
    title: "Olivier Larose: Free Web Animation Tutorials (GSAP, Motion)",
    description:
      "Olivier Larose is a Montreal design engineer sharing free web animation tutorials with Next.js, GSAP and Motion. What you'll learn and similar creators.",
    checked: "2026-11-28",
  },
  icons8: {
    pricing: "Partly. Free icons require a link to Icons8 wherever you use them; any paid plan removes the link requirement.",
    checked: "2026-12-01",
  },
  iconscout: {
    pricing: "Partly. Free assets require you to credit the contributor (IconScout shows the credit text when you download); premium assets and plans are paid.",
    checked: "2026-12-01",
  },
  lineicons: {
    pricing: "Partly. Lineicons mixes free and premium icons (31,000+ in total); paid plans for the Pro icons start at $59.",
    checked: "2026-12-01",
  },
  "21st-dev": {
    pricing: "Free to browse and copy components; 21st also offers paid plans.",
    checked: "2026-12-01",
  },
  "taste-skill": {
    title: "Taste Skill: Free Agent Skill for Better AI-Made UI",
    description:
      "Taste Skill is a free, open-source set of agent skills that gives coding agents art direction and a browser check, not generic AI pages.",
    whatIs:
      "Taste Skill is a set of agent skills for coding agents such as Claude Code. It makes the agent set an art direction first, work from reference images, and then check the result in a real browser instead of trusting its own code, so the pages it builds look designed rather than generic.",
    priceShort: "Free, open source (MIT)",
    pricing: "Yes. Taste Skill is free and open source under the MIT licence. Its scripts need Node 22+ and an installed Chrome, Edge or Chromium, and no API keys.",
    bestFor: "Developers using AI coding agents for landing pages and launch sites, where a real visual identity matters more than components.",
    faqs: [
      {
        q: "How do I install Taste Skill?",
        a: "Run npx skills add https://github.com/Leonxlnx/taste-skill --skill \"design-taste-frontend\". In Claude Code you can also run /plugin install taste-skill@taste-skill.",
      },
    ],
    guide: { title: "The best agent skills for UI design, ranked", href: "/blog/best-agent-skills-for-ui-design" },
    checked: "2026-12-07",
  },
  "google-fonts": {
    title: "Google Fonts: Free Open-Source Fonts & Alternatives",
    description:
      "Google Fonts hosts thousands of open-source typefaces for web and mobile apps. What it offers, how to use it, and similar free font libraries.",
    checked: "2026-12-07",
  },
  "60fps": {
    title: "60fps: Smooth UI Animation Examples & Alternatives",
    description:
      "60fps is a curated gallery of smooth, high-performance UI animations and interactions. What you'll find and similar motion-design inspiration sites.",
    checked: "2026-12-07",
  },
  lucide: {
    title: "Lucide Icons: 2,100+ Free SVG Icons & How to Use Them",
    description:
      "Lucide is a free, open-source library of 2,100+ consistent SVG icons and the default in shadcn/ui. How to use lucide-react, the licence, and alternatives.",
    whatIs:
      "Lucide is an open-source icon library of more than 2,100 SVG icons drawn on a 24-pixel grid with a consistent 2-pixel stroke. It started as a community fork of Feather Icons and ships official packages for React, Vue, Svelte, Angular and plain JavaScript. It's the default icon set in shadcn/ui.",
    priceShort: "Free, ISC licence",
    pricing:
      "Yes. Lucide is free and open source under the ISC licence, a permissive licence like MIT. You can use the icons in commercial products without attribution.",
    bestFor:
      "Product interfaces and shadcn/ui projects that need one consistent, lightweight stroke icon set.",
    learnTitle: "How to use Lucide icons",
    learn: [
      "Install the package for your framework, for React: npm install lucide-react.",
      "Import icons by name and render them: import { Camera } from \"lucide-react\", then <Camera />. Only the icons you import are bundled.",
      "Adjust them with props: size, color and strokeWidth, or a className. Find icon names by searching lucide.dev/icons.",
    ],
    faqs: [
      {
        q: "Is Lucide the same as Feather Icons?",
        a: "Lucide started as a community fork of Feather Icons when Feather slowed down, and keeps the same clean stroke style. It has since grown to more than 2,100 icons and is actively maintained, while Feather has about 290.",
      },
      {
        q: "Lucide vs Heroicons vs Tabler Icons?",
        a: "All three are free stroke icon sets. Lucide is the default in shadcn/ui and covers most UI needs. Heroicons, by the Tailwind CSS team, is smaller and comes in outline and solid styles. Tabler Icons has the largest free set, with more than 5,000 icons in the same style.",
      },
    ],
    alternatives: ["tabler-icons", "iconoir", "remix-icon", "react-icons"],
    checked: "2026-12-13",
  },
  awwwards: {
    title: "Awwwards: Best Website Designs & Inspiration Alternatives",
    description:
      "Awwwards recognises the world's best web designers and agencies with daily, monthly and yearly awards. What it is and similar design inspiration sites.",
    checked: "2026-12-07",
  },
  lottiefiles: {
    title: "LottieFiles: Free & Premium Lottie Animations + Alternatives",
    description:
      "LottieFiles offers a large library of free and premium Lottie animations, plus tools to edit, test and add them to web and mobile apps. Alternatives.",
    checked: "2026-12-07",
  },
  "3dicons": {
    title: "3dicons: Free CC0 3D Icons for Commercial Use",
    description:
      "3dicons is a free, open-source collection of 3D icons and renders for personal and commercial use under the CC0 licence. What's inside and alternatives.",
    pricing: "Yes. 3dicons is free and open source, released under the CC0 licence for personal and commercial use.",
    priceShort: "Free, CC0 licence",
    checked: "2026-12-07",
  },
  "central-icons": {
    title: "Central Icons: Consistent SVG Icon System & Alternatives",
    description:
      "Central Icons is a universal icon system built for clarity and consistency across web interfaces and product UI. What it offers and alternatives.",
    checked: "2026-12-07",
  },
  supahero: {
    title: "Supahero: Website Hero Section Examples & Alternatives",
    description:
      "Supahero is a curated library of website hero section designs across styles and niches. How to use it for inspiration, and similar galleries.",
    checked: "2026-12-07",
  },
  mozayk: {
    title: "mozayk: Free Mosaic & Grid Pattern Generator",
    description:
      "mozayk is a browser-based mosaic generator for abstract grid compositions, animations and image-driven layouts. What it does and similar tools.",
    checked: "2026-11-28",
  },
};

export default CURATED;
