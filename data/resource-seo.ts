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
  /** <title> text before " | UIArchives". Aim for ≤ 55 characters. */
  title?: string;
  /** Meta description, ≤ 160 characters. */
  description?: string;
  /** Answer-first "What is X?" paragraph (40–70 words). */
  whatIs?: string;
  /** "Is X free?" answer. Only when checked. */
  pricing?: string;
  /** "Who is X for?" answer. */
  bestFor?: string;
  /** Extra questions people search for. */
  faqs?: { q: string; a: string }[];
  /** Slugs to list first among the alternatives. */
  alternatives?: string[];
  /** A Journal post that covers this resource in depth. */
  guide?: { title: string; href: string };
  /** When the facts above were last checked (YYYY-MM-DD). */
  checked?: string;
};

const CURATED: Record<string, ResourceSeo> = {
  "chakra-ui": {
    title: "What Is Chakra UI? Free React Library & Alternatives",
    description:
      "Chakra UI is a free, open-source React component library built for accessibility. Learn what it is, how to start for free, and how it compares with MUI and shadcn/ui.",
    whatIs:
      "Chakra UI is a free, open-source component library for React. It gives you accessible, themeable building blocks — layout primitives, buttons, forms, modals and more — that you style with props instead of writing CSS by hand. It's a popular choice for dashboards and SaaS apps that need to look consistent without a dedicated design system team.",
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
    title: "The Noun Project: Is It Free? Licence & Alternatives",
    description:
      "Is The Noun Project free? How its icon licence and attribution work, what NounPro adds, and the best free icon library alternatives for UI design.",
    whatIs:
      "The Noun Project is one of the largest icon libraries on the web, with millions of icons and photos made by a global community of designers. Icons come as SVG and PNG, and the collection covers almost any concept — which makes it a go-to when a UI icon set doesn't have the symbol you need.",
    pricing:
      "Partly. You can download icons for free if you credit the creator (Creative Commons attribution). A paid NounPro subscription lets you use icons royalty-free without attribution and adds extras like recolouring and app plugins.",
    bestFor:
      "Designers who need a specific or unusual symbol, presentation and editorial work, and teams that can either credit creators or pay for NounPro.",
    faqs: [
      {
        q: "Do I need to credit The Noun Project?",
        a: "If you use the free download, yes — you must credit the icon's creator as the Creative Commons licence requires. With a NounPro subscription you can use icons without attribution.",
      },
    ],
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    checked: "2026-11-28",
  },
  "skiper-ui": {
    title: "Skiper UI: Free vs Pro Components & Alternatives",
    description:
      "Skiper UI adds uncommon animated components to shadcn/ui projects. See what's free vs Pro, how to install it, and the best alternatives like Aceternity UI.",
    whatIs:
      "Skiper UI is a collection of uncommon, animation-heavy React components built on top of shadcn/ui for Next.js projects. You install each component with the shadcn CLI, so the code lands in your project and you can edit it like your own.",
    pricing:
      "Partly. According to its site, Skiper UI offers 24+ free components and 54+ premium components, sold as a one-time purchase with lifetime updates.",
    bestFor: "Next.js and shadcn/ui developers who want distinctive animated components for landing pages and portfolios.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  "aceternity-ui": {
    title: "Aceternity UI: Free vs Pro, Examples & Alternatives",
    description:
      "Aceternity UI is a free library of animated Tailwind CSS and Motion components. What's free vs Pro, what it's good for, and the best Aceternity UI alternatives.",
    whatIs:
      "Aceternity UI is a library of copy-paste React components built with Tailwind CSS and Motion (Framer Motion), known for eye-catching effects like spotlights, 3D cards, beams and parallax hero sections. It's widely used for landing pages and product launches.",
    pricing:
      "The core component library is free to copy and paste. Aceternity UI Pro is an optional paid add-on with extra blocks and full templates.",
    bestFor: "Developers building landing pages, portfolios and launch sites who want bold animated effects without writing them from scratch.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  flaticon: {
    title: "Flaticon: Is It Free? Attribution Rules & Alternatives",
    description:
      "Is Flaticon free? How Flaticon's attribution rule works, what Premium adds, and the best free icon libraries to use instead for UI design.",
    whatIs:
      "Flaticon is a large icon and sticker marketplace from Freepik, with icons in PNG, SVG, EPS, PSD and icon-font formats. It's known for illustrated and colourful icon packs, which suit marketing sites and presentations more than minimal UI.",
    pricing:
      "Partly. Free icons can be used if you credit the author and Flaticon. A Premium subscription removes the attribution requirement and unlocks premium icons.",
    bestFor: "Marketing sites, presentations and apps that want illustrated or colourful icons and can credit the author or pay for Premium.",
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    checked: "2026-11-28",
  },
  "motion-primitives": {
    title: "Motion Primitives: Free React Animation Kit & Alternatives",
    description:
      "Motion-Primitives is an open-source kit of animated React components built with Motion and Tailwind CSS. What's included, what's free, and alternatives.",
    whatIs:
      "Motion-Primitives is an open-source UI kit of animated components and effects for React, Next.js and Tailwind CSS, built on the Motion library. You copy each component into your project, so text effects, carousels, dialogs and transitions are ready to customise.",
    pricing:
      "Yes. Motion-Primitives is open source and free to copy into your projects. A separate paid Pro version offers extra components and templates.",
    bestFor: "React developers who want polished, subtle motion — not just flashy effects — that they can copy and adapt.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  "font-awesome": {
    title: "Font Awesome: Free vs Pro Icons & Best Alternatives",
    description:
      "What you get with Font Awesome Free vs Pro, how its licence works, and the best open-source icon library alternatives like Lucide and Phosphor.",
    whatIs:
      "Font Awesome is one of the most widely used icon libraries on the web. It offers icons as SVGs, an icon font and framework packages for React, Vue and Angular, with several styles such as solid, regular and brands.",
    pricing:
      "Font Awesome Free is open source and free for commercial use (icons under CC BY 4.0, fonts under SIL OFL, code under MIT). Font Awesome Pro is a paid plan with thousands more icons and extra styles.",
    bestFor: "Projects that want a huge, familiar icon set with brand logos and framework support out of the box.",
    guide: { title: "10 Best Noun Project & Flaticon Alternatives", href: "/blog/noun-project-flaticon-alternatives" },
    checked: "2026-11-28",
  },
  "magic-ui": {
    title: "Magic UI: Free Animated Components, Pro & Alternatives",
    description:
      "Magic UI offers 150+ free, open-source animated React components for landing pages. What's free vs Pro, and the best Magic UI alternatives.",
    whatIs:
      "Magic UI is a collection of 150+ animated components and effects built with React, TypeScript, Tailwind CSS and Motion. It works alongside shadcn/ui, and is mostly used for marketing pages — marquees, animated beams, number tickers and text effects.",
    pricing:
      "Yes, the 150+ components are free and open source. Magic UI Pro is an optional paid collection of blocks and landing-page templates.",
    bestFor: "Developers building startup landing pages who already use shadcn/ui and Tailwind CSS.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  shadcn: {
    title: "shadcn/ui: What It Is, How It Works & Alternatives",
    description:
      "shadcn/ui isn't a package — it copies accessible React + Tailwind components into your code. How it works, why it's free, and the best shadcn/ui alternatives.",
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
    title: "Uiverse: Free Open-Source UI Elements & Alternatives",
    description:
      "Uiverse is a free, community-made library of CSS and Tailwind UI elements you can copy into any project. How it works and the best Uiverse alternatives.",
    whatIs:
      "Uiverse is a large, community-made library of open-source UI elements — buttons, loaders, toggles, cards and inputs — written in plain CSS or Tailwind CSS. You copy the HTML and CSS straight into your project, so it works with any framework.",
    pricing: "Yes. Every element on Uiverse is free to copy and use, including in commercial projects.",
    checked: "2026-11-28",
  },
  "free-faces": {
    title: "Free Faces Gallery: Curated Free Fonts & Alternatives",
    description:
      "Free Faces is a curated gallery of free typefaces for designers. How its licences work, what to check before commercial use, and similar free font sites.",
    whatIs:
      "Free Faces is a curated gallery of typefaces that are available under free licences somewhere on the web. It shows each font in use with a link to its source, which makes it a quick way to discover distinctive free fonts beyond the usual Google Fonts picks.",
    pricing:
      "The gallery is free to browse and every font listed is free to download — but licences differ from font to font (open-source, custom or personal-use only), so check each font's terms before using it commercially.",
    checked: "2026-11-28",
  },
  "uncut-wtf": {
    title: "UNCUT.wtf: Free Contemporary Typefaces & Alternatives",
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
    title: "Framer Motion (Now Motion): Free React Animation Library",
    description:
      "Framer Motion is now called Motion. What the library does, whether it's free, and the best React animation alternatives like GSAP and React Spring.",
    whatIs:
      "Framer Motion — now simply called Motion — is the most popular animation library for React. It lets you animate components with simple props, handle gestures and drag, and build layout and exit animations, and it now also works with plain JavaScript and Vue.",
    pricing:
      "Yes. Motion is free and open source under the MIT licence. Motion+ is an optional paid membership with extra examples and tools.",
    checked: "2026-11-28",
  },
  mui: {
    title: "MUI (Material UI): Free vs MUI X & Best Alternatives",
    description:
      "MUI is the React component library based on Material Design. What's free in MUI Core, what MUI X adds, and the best MUI alternatives.",
    whatIs:
      "MUI is a React component library best known for Material UI, its implementation of Google's Material Design. It offers a large set of production-ready components plus MUI X, with advanced pieces like a data grid, date pickers and charts.",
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
    title: "Rare UI: Free Animated shadcn/ui Components & Alternatives",
    description:
      "Rare UI is a free, open-source set of uncommon animated React components you install with the shadcn CLI or over MCP. What's inside and the best alternatives.",
    pricing: "Yes. Rare UI is free and open source.",
    bestFor: "React and shadcn/ui developers who want animated components that don't look like every other landing page.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  "animate-ui": {
    title: "Animate UI: Open-Source Animated React Components",
    description:
      "Animate UI is an open-source distribution of animated React components built with Tailwind CSS and Motion, installed via the shadcn CLI. Features and alternatives.",
    whatIs:
      "Animate UI is an open-source collection of fully animated React components — buttons, tabs, dialogs, text and background effects — built with TypeScript, Tailwind CSS and Motion. Like shadcn/ui, you install each component with the shadcn CLI, so the code lives in your project and you can change it.",
    pricing: "Yes. Animate UI is open source and free to use.",
    guide: { title: "Aceternity UI vs Magic UI vs Skiper UI", href: "/blog/aceternity-ui-vs-magic-ui" },
    checked: "2026-11-28",
  },
  grainrad: {
    title: "Grainrad: Free ASCII, Dithering & Retro Effects (WebGPU)",
    description:
      "Grainrad creates ASCII, dithering and retro effects in real time, free in your browser and powered by WebGPU. What it does and similar tools.",
    pricing: "Yes. Grainrad is free to use in the browser.",
    checked: "2026-11-28",
  },
  "react-icons": {
    title: "React Icons: Popular Icon Packs as React Components",
    description:
      "React Icons bundles Font Awesome, Material Design, Heroicons and other popular icon packs as React components with one import. How it works and alternatives.",
    whatIs:
      "React Icons is an npm package that bundles many popular open-source icon packs — Font Awesome, Material Design, Heroicons, Feather and more — as React components. You import only the icons you use, so you can mix sets without installing each library separately.",
    pricing: "Yes. React Icons is free and open source (MIT); each bundled icon set keeps its own licence.",
    checked: "2026-11-28",
  },
  "tympanus-codrops": {
    title: "Codrops (Tympanus): Creative Web Tutorials & Demos",
    description:
      "Codrops, at tympanus.net, publishes free creative-coding tutorials, WebGL and animation demos and UI experiments. What you'll find and similar sites.",
    pricing: "Yes. Codrops tutorials and demos are free to read and explore.",
    bestFor: "Frontend developers learning creative effects — WebGL, shaders, GSAP and scroll animations.",
    checked: "2026-11-28",
  },
  gsap: {
    title: "GSAP: Is It Free? JavaScript Animation Library & Alternatives",
    description:
      "GSAP is a high-performance JavaScript animation library, now free including all plugins. What it does, how it compares with Motion, and alternatives.",
    whatIs:
      "GSAP (GreenSock Animation Platform) is a professional JavaScript animation library for animating anything the browser can render — CSS, SVG, canvas and WebGL — with precise timelines. Plugins like ScrollTrigger, SplitText and MorphSVG cover scroll animations, text effects and shape morphing.",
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
      "Radix UI is a set of unstyled, accessible React primitives — dialogs, dropdowns, tabs, popovers, sliders and more — that handle keyboard navigation, focus and ARIA for you, while you supply the styling. It also publishes Radix Themes, Radix Icons and Radix Colors. shadcn/ui is built on top of Radix primitives.",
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
  mozayk: {
    title: "mozayk: Free Mosaic & Grid Pattern Generator",
    description:
      "mozayk is a browser-based mosaic generator for abstract grid compositions, animations and image-driven layouts. What it does and similar tools.",
    checked: "2026-11-28",
  },
};

export default CURATED;
