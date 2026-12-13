/**
 * Search copy for resource pages and category hubs.
 *
 * Resource pages rank for a library's own name, where the official site holds
 * #1 and a directory page only wins the click by promising something the
 * official site doesn't: a comparison, the price, and alternatives. Titles and
 * descriptions here are written for that searcher. Curated entries (see
 * data/resource-seo.ts) override the generated copy for pages with real search
 * demand; everything else gets a generated version built from real data.
 */
import { CATEGORIES, categoriesOf, isSocial, primaryCategory, tagsOf, type Category, type UiCardData } from "@/types/resource";
import { slugify } from "@/lib/slug";
import CURATED, { type ResourceSeo } from "@/data/resource-seo";
import ALTERNATIVES from "@/data/alternatives";

export type { ResourceSeo };

export const YEAR = 2026;

export const clip = (s: string, n = 155) => (s.length > n ? `${s.slice(0, n - 1).replace(/\s+\S*$/, "")}…` : s);

/** First sentence of a description, for compact summaries. */
export const firstSentence = (s: string) => (s.match(/^.+?[.!?](\s|$)/)?.[0] ?? s).trim();

export const curatedSeo = (slug: string): ResourceSeo | undefined => CURATED[slug];

/**
 * Short price label for tables ("Free", "Free + paid", "Paid (some free)"), read
 * from the checked pricing line first, then the "Open Source" tag. Undefined
 * when we hold no fact — never guessed.
 */
export function priceLabel(r: UiCardData, slug: string): string | undefined {
  const p = curatedSeo(slug)?.pricing?.trim();
  if (p) {
    if (/^(yes|every element)\b/i.test(p))
      return /\b(optional paid|separate paid|paid plans|also sells|pro\b)|motion\+/i.test(p)
        ? "Free + paid"
        : /open source|\bMIT\b/i.test(p)
        ? "Free, open source"
        : "Free";
    if (/^(partly|free to try|its components are free|the core)/i.test(p)) return "Free + paid";
    if (/^mostly paid/i.test(p)) return "Paid (some free)";
    if (/^free for open-source/i.test(p)) return "Free for OSS, paid otherwise";
    if (/^free to browse/i.test(p)) return "Free + paid plans";
    if (/\bfree\b/i.test(p) && /\b(pro|paid|premium)\b/i.test(p)) return "Free + paid";
    if (/\bfree\b/i.test(p)) return "Free";
  }
  if (tagsOf(r).some((t) => /^open source$/i.test(t))) return "Free, open source";
  return undefined;
}

/** /alternatives/<slug>, for resources that have a hand-written alternatives page. */
export const alternativesPath = (slug: string) => `/alternatives/${slug}`;
export const hasAlternativesPage = (slug: string) => slug in ALTERNATIVES;
export const alternativesSlugs = () => Object.keys(ALTERNATIVES);
export const alternativesTitle = (slug: string) =>
  ALTERNATIVES[slug].title.replace("{n}", String(ALTERNATIVES[slug].picks.length));

type WithSlug = { item: UiCardData; slug: string };

/**
 * Closest alternatives: same primary category first, then the most shared
 * tags (frameworks, licence, style), so "Aceternity UI alternatives" lists
 * other animated React kits rather than any component library.
 */
export function alternativesFor(target: WithSlug, all: WithSlug[], n = 8): WithSlug[] {
  const r = target.item;
  const primary = primaryCategory(r);
  const cats = new Set<string>(categoriesOf(r));
  const tags = new Set(tagsOf(r).map((t) => t.toLowerCase()));
  const social = isSocial(r);
  // Hand-picked lists win: the curated pins, else the alternatives page's picks.
  const pinned = [
    ...new Set([...(curatedSeo(target.slug)?.alternatives ?? []), ...(ALTERNATIVES[target.slug]?.picks.flatMap((p) => (p.slug ? [p.slug] : [])) ?? [])]),
  ];

  const scored = all
    .filter((x) => x.item !== r && isSocial(x.item) === social)
    .map((x, i) => {
      const xc = categoriesOf(x.item) as string[];
      let s = 0;
      if (primaryCategory(x.item) === primary) s += 10;
      else if (xc.some((c) => cats.has(c))) s += 4;
      for (const t of tagsOf(x.item)) if (tags.has(t.toLowerCase())) s += 2;
      const p = pinned.indexOf(x.slug);
      if (p >= 0) s += 1000 - p;
      return { x, s, i };
    })
    .filter((v) => v.s >= 10)
    .sort((a, b) => b.s - a.s || a.i - b.i);
  // A full hand-picked list beats padding it with loosely related matches.
  const picked = scored.filter((v) => v.s >= 900);
  return (picked.length >= 6 ? picked : scored).slice(0, n).map((v) => v.x);
}

const list = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

export function resourceTitle(r: UiCardData, slug: string, altCount: number) {
  const c = curatedSeo(slug);
  if (c?.title) return c.title;
  if (isSocial(r)) return `${r.title} — design creator to follow on X`;
  // Promise only what the page holds: the price answer when we have one, and the alternatives list.
  const price = priceLabel(r, slug);
  if (altCount >= 3) {
    const t =
      price && /^free(, open source)?$/i.test(price)
        ? `${r.title}: ${price === "Free" ? "Free" : "Free & Open Source"} + ${altCount} Alternatives (${YEAR})`
        : price
        ? `${r.title}: Is It Free? + ${altCount} Alternatives (${YEAR})`
        : `${r.title}: What It Is & ${altCount} Alternatives (${YEAR})`;
    // Long names: drop the year, then the middle, so the title isn't cut off in results.
    if (t.length <= 60) return t;
    const noYear = t.replace(` (${YEAR})`, "");
    return noYear.length <= 60 ? noYear : `${r.title} & ${altCount} Alternatives`;
  }
  // Few alternatives: promise what the page does hold (what it is, the price when known).
  const named = altCount >= 1 ? `${r.title}: What It Is${price ? ", Price" : ""} & Alternatives` : `${r.title}: What It Is${price ? " & Price" : ""}`;
  if (named.length <= 60) return named;
  const fallback = price ? `${r.title}: What It Is & Price` : `${r.title}: What It Is`;
  if (fallback.length <= 60) return fallback;
  const cut = fallback.slice(0, 60);
  return cut.slice(0, Math.max(cut.lastIndexOf(" "), 1)).replace(/[\s:,&-]+$/, "");
}

export function resourceDescription(r: UiCardData, slug: string, alts: string[]) {
  const c = curatedSeo(slug);
  if (c?.description) return c.description;
  const lead = firstSentence(r.description);
  // A long first sentence can't share the snippet; the title already promises alternatives.
  if (isSocial(r)) return clip(r.description);
  if (alts.length < 2 || lead.length > 110) {
    // A scraped one-liner has no hook; end it with what the page adds.
    const price = priceLabel(r, slug);
    return clip(`${clip(lead, 90)} ${price ? "Price, licence" : "Licence"} and alternatives compared.`);
  }
  return clip(`${lead} Compare it with ${list(alts.slice(0, 3))}.`);
}

export type Faq = { q: string; a: string };

/** Visible Q&A for the page (and FAQPage data). Only facts we hold. */
export function resourceFaqs(r: UiCardData, slug: string, alts: string[], freeAlts: string[] = [], pricedAlts = 0): Faq[] {
  const c = curatedSeo(slug);
  if (isSocial(r)) return [];
  // "What is it" is the page lead and "who is it for" sits in the at-a-glance facts, so neither repeats here.
  const out: Faq[] = [];
  if (c?.pricing) out.push({ q: `Is ${r.title} free?`, a: c.pricing });
  if (alts.length >= 2)
    out.push({
      q: `What are the best ${r.title} alternatives?`,
      a: `Popular alternatives to ${r.title} include ${list(alts.slice(0, 5))}.${freeAlts.length >= 2 ? ` Fully free options among them: ${list(freeAlts.slice(0, 4))}.` : ""}${pricedAlts >= 3 ? " The full list below shows what each one costs." : ""}`,
    });
  return [...out, ...(c?.faqs ?? [])];
}

// ---------------------------------------------------------------------------
// Category hubs: /categories/<slug>
// ---------------------------------------------------------------------------

type Hub = {
  title: string;
  h1: string;
  description: string;
  intro: string;
  guides?: { title: string; href: string }[];
  /** "How to choose" paragraphs, shown after the list. Keep every claim checkable. */
  howToChoose?: string[];
  /** A short comparison table of the main picks. slug must be a resource in the archive. */
  compare?: { slug: string; bestFor: string; price: string; stack: string }[];
  /** Extra questions, added after the generated ones (also in FAQPage JSON-LD). */
  faqs?: { q: string; a: string }[];
};

/** Search-facing copy per directory category. */
export const HUBS: Record<Category, Hub> = {
  Components: {
    title: `Best UI Component Libraries & Kits (${YEAR})`,
    h1: `Best UI component libraries and kits in ${YEAR}`,
    description: "Hand-picked React, Tailwind and shadcn/ui component libraries — free and paid, animated and accessible — compared in one list.",
    intro:
      "Component libraries give you ready-made buttons, dialogs, forms and whole page sections so you ship interfaces faster. This list covers copy-paste kits built on shadcn/ui and Tailwind CSS, animated component collections, and complete design systems — each one opened, checked and described by hand.",
    guides: [
      { title: "Best React UI libraries in 2026", href: "/blog/best-react-ui-libraries-2026" },
      { title: "Top shadcn/ui components", href: "/blog/top-shadcn-ui-components" },
      { title: "Best shadcn/ui blocks and templates", href: "/blog/best-shadcn-blocks-templates-2026" },
      { title: "shadcn/ui alternatives", href: "/alternatives/shadcn" },
      { title: "21st.dev alternatives", href: "/alternatives/21st-dev" },
    ],
    howToChoose: [
      "Start with how you style. If your project uses Tailwind CSS, a copy-paste library like shadcn/ui puts the component code in your repo, so you can change anything. If you'd rather install a package and not maintain the code, MUI or Chakra UI give you a full set out of the box.",
      "Then decide how much you need ready-made. For single components, shadcn/ui and Radix UI cover the accessible basics: dialogs, menus, tabs and forms. For whole pages, block libraries such as shadcn/studio and Shadcnblocks sell or share complete hero sections, pricing tables and dashboards built on the same components.",
      "Add motion last. Animated collections like Magic UI, Motion Primitives and Aceternity UI sit on top of shadcn/ui and Tailwind, so you can mix them into an existing project rather than switching libraries.",
      "Finally, check the licence and price. Most libraries here are free and open source; paid ones usually charge once for premium blocks or templates, not for the components themselves.",
    ],
    compare: [
      { slug: "shadcn", bestFor: "Owning your component code", price: "Free, MIT", stack: "React + Tailwind" },
      { slug: "radix-ui", bestFor: "Accessible, unstyled primitives", price: "Free, MIT", stack: "React" },
      { slug: "mui", bestFor: "Big apps, data grids", price: "Free core, paid MUI X", stack: "React" },
      { slug: "chakra-ui", bestFor: "Fast theming with style props", price: "Free, MIT", stack: "React" },
      { slug: "daisyui", bestFor: "Tailwind with any framework", price: "Free, MIT", stack: "Tailwind plugin" },
      { slug: "magic-ui", bestFor: "Animated landing pages", price: "Free, open source", stack: "React + Tailwind" },
      { slug: "shadcn-studio", bestFor: "Ready-made shadcn blocks", price: "Free tier + paid", stack: "React + Tailwind" },
    ],
    faqs: [
      {
        q: "What is the best free UI component library?",
        a: "For React with Tailwind CSS, shadcn/ui: it's free, MIT-licensed and copies accessible components into your project. If you want an installed package instead, Chakra UI and MUI's core are free too. For plain HTML and Tailwind without React, daisyUI or HyperUI.",
      },
      {
        q: "Where can I find shadcn/ui blocks?",
        a: "shadcn/studio has 1,100+ shadcn/ui blocks, pages and templates with a free tier. Shadcnblocks and Shadcn Space offer more blocks and templates for React and Tailwind. All of them install into the same shadcn/ui setup you already use.",
      },
    ],
  },
  Frameworks: {
    title: `Best Frontend Frameworks & CSS Libraries (${YEAR})`,
    h1: `Best frontend frameworks and CSS libraries in ${YEAR}`,
    description: "The frameworks, CSS libraries and UI foundations designers and frontend developers build on — hand-picked and compared in one list.",
    intro:
      "Frameworks and CSS libraries are the foundation everything else sits on: how you style, structure and render an interface. These are the ones we'd reach for, from utility-first CSS to full React UI systems.",
    guides: [
      { title: "Best React UI libraries in 2026", href: "/blog/best-react-ui-libraries-2026" },
      { title: "50 APIs with real use cases and project ideas", href: "/blog/50-apis-for-real-products" },
    ],
  },
  Animation: {
    title: `Best Animation Libraries for React & the Web (${YEAR})`,
    h1: `Best animation libraries and motion resources in ${YEAR}`,
    description: "Animation libraries, motion component kits and micro-interaction resources for React and the web — hand-picked and compared.",
    intro:
      "Good motion makes an interface feel responsive and alive. This list covers animation engines like Motion and GSAP, animated React component kits you can copy into a project, and resources for learning how motion should feel.",
    guides: [
      { title: "Best animation libraries for React", href: "/blog/best-react-animation-libraries-2026" },
      { title: "View transitions and scroll animations in CSS", href: "/blog/view-transitions-scroll-animations-guide" },
      { title: "Aceternity UI vs Magic UI", href: "/blog/aceternity-ui-vs-magic-ui" },
      { title: "Framer Motion alternatives", href: "/alternatives/framer-motion" },
      { title: "Motion Primitives alternatives", href: "/alternatives/motion-primitives" },
    ],
    howToChoose: [
      "First check whether you need a library at all. Modern CSS handles a lot: transitions, keyframes, view transitions between pages and scroll-driven animations all run without JavaScript.",
      "For React apps, Motion (formerly Framer Motion) is the default: layout animations, gestures and exit animations with a small API. For complex timelines and scroll sequences in any framework, GSAP is the stronger tool, and it's now completely free, plugins included.",
      "If you'd rather not write animation code, animated component kits such as Magic UI, Motion Primitives, Animate UI and React Bits give you finished, animated components to copy in. They're built on Motion and Tailwind CSS, so they fit shadcn/ui projects.",
      "For animation a designer makes in an editor, such as illustrated loaders, onboarding scenes or interactive characters, use Rive or Lottie and drop the file into your app.",
    ],
    compare: [
      { slug: "framer-motion", bestFor: "React UI motion", price: "Free, MIT", stack: "React, JS, Vue" },
      { slug: "gsap", bestFor: "Timelines and scroll", price: "Free, all plugins", stack: "Any framework" },
      { slug: "magic-ui", bestFor: "Animated landing pages", price: "Free, open source", stack: "React + Tailwind" },
      { slug: "motion-primitives", bestFor: "Subtle product motion", price: "Free, open source", stack: "React + Motion" },
      { slug: "reactbits", bestFor: "Text and background effects", price: "Free, open source", stack: "React" },
      { slug: "rive", bestFor: "Interactive designer-made animation", price: "Free plan + paid", stack: "Web, iOS, Android" },
    ],
    faqs: [
      {
        q: "What is the best animation library for React?",
        a: "Motion (formerly Framer Motion) for most React interfaces: it's free, MIT-licensed and handles layout, gesture and exit animations. Use GSAP for complex scroll-driven timelines, and React Spring if you want physics-based motion.",
      },
      {
        q: "Is GSAP free?",
        a: "Yes. Since Webflow acquired GSAP, the whole toolset is free, including commercial use and the plugins that used to be paid, such as ScrollTrigger and SplitText.",
      },
    ],
  },
  Typography: {
    title: `Best Free Fonts & Typography Resources (${YEAR})`,
    h1: `Best free fonts and typography resources in ${YEAR}`,
    description: "Free font galleries, independent type foundries and typography tools for designers — hand-picked, with licences to check before you ship.",
    intro:
      "Type sets the voice of an interface. These are free typeface catalogues, independent foundries and typography tools worth bookmarking. Free fonts come under different licences, so always check the terms on each font before using it commercially.",
  },
  Icons: {
    title: `Best Free Icon Libraries & Icon Sets (${YEAR})`,
    h1: `Best icon libraries and icon sets in ${YEAR}`,
    description: "Free and paid icon libraries for UI design — SVG sets, React icon packages and huge icon search engines, compared in one list.",
    intro:
      "Icons carry meaning in a small space, so a consistent set matters. This list covers open-source SVG icon sets, React icon packages and large icon marketplaces. Some free icons need attribution — each entry notes where to check.",
    guides: [
      { title: "Best free icon libraries", href: "/blog/best-free-icon-libraries-2026" },
      { title: "Noun Project and Flaticon alternatives", href: "/blog/noun-project-flaticon-alternatives" },
      { title: "Lucide alternatives", href: "/alternatives/lucide" },
      { title: "Font Awesome alternatives", href: "/alternatives/font-awesome" },
    ],
    howToChoose: [
      "For product UI, pick one open-source icon library and stick to it, so stroke width and corner radius match everywhere. Lucide is the default in shadcn/ui projects; Tabler Icons has the same feel with far more icons; Iconoir and Remix Icon are good if you want a filled version of each icon too.",
      "Check the licence before you ship. Open-source sets under MIT or ISC need no credit. Marketplaces such as Flaticon, The Noun Project and Icons8 usually require attribution on free downloads, and a paid plan removes it.",
      "For company logos, use a brand-icon set such as Simple Icons, svgl or theSVG rather than a general icon library: they keep official shapes and colours.",
      "In React, import icons as components from the library's own package so unused icons are dropped from your bundle, or use React Icons to mix several sets.",
    ],
    compare: [
      { slug: "lucide", bestFor: "shadcn/ui and product UI", price: "Free, ISC", stack: "SVG, React, Vue, Svelte" },
      { slug: "tabler-icons", bestFor: "Largest free stroke set", price: "Free, MIT", stack: "SVG, React, Vue, Figma" },
      { slug: "iconoir", bestFor: "Clean minimal UI", price: "Free, MIT", stack: "SVG, React, Vue, Flutter" },
      { slug: "remix-icon", bestFor: "Line + fill pairs", price: "Free, own licence", stack: "SVG, icon font" },
      { slug: "simple-icons", bestFor: "Brand logos", price: "Free, CC0", stack: "SVG" },
      { slug: "flaticon", bestFor: "Illustrative icons", price: "Free with credit, paid", stack: "SVG, PNG" },
    ],
    faqs: [
      {
        q: "What is the best free icon library?",
        a: "For interface design, Lucide or Tabler Icons. Both are open source, free for commercial use with no attribution, and ship as React components. Tabler has more icons; Lucide is the default in shadcn/ui.",
      },
      {
        q: "Do free icons need attribution?",
        a: "Open-source libraries like Lucide, Tabler Icons and Iconoir don't. Free downloads from marketplaces such as Flaticon and The Noun Project usually do, unless you pay for a plan.",
      },
    ],
  },
  Graphics: {
    title: `Free Illustrations, Gradients & Design Graphics (${YEAR})`,
    h1: `Illustrations, gradients and graphics for interfaces in ${YEAR}`,
    description: "Illustrations, 3D assets, gradients, mockups and background patterns for websites and apps — hand-picked design graphics.",
    intro:
      "Graphics give an interface its personality: illustrations, 3D shapes, gradients, textures and mockups. These are the libraries and generators we keep coming back to.",
  },
  "Design Tools": {
    title: `Best UI Design Tools (${YEAR})`,
    h1: `Best UI design tools in ${YEAR}`,
    description: "Design tools for interface designers — prototyping, Figma plugins, colour, layout and no-code builders, hand-picked and compared.",
    intro:
      "The right tools remove friction between an idea and a finished screen. This list covers design apps, Figma companions, colour and layout utilities, and builders that turn designs into live sites.",
  },
  "Dev Tools": {
    title: `Best Frontend Developer Tools (${YEAR})`,
    h1: `Best frontend developer tools in ${YEAR}`,
    description: "Frontend developer tools for performance, debugging, SEO audits and code generation — hand-picked tools that make building interfaces faster.",
    intro:
      "These tools help you build, debug and ship interfaces: performance profilers, site-wide audits, generators and editors that save hours on frontend work.",
  },
  Inspiration: {
    title: `Best Website & UI Design Inspiration Sites (${YEAR})`,
    h1: `Best website and UI design inspiration sites in ${YEAR}`,
    description: "The best websites for web and UI design inspiration: award galleries, app screen libraries, landing page and hero galleries, and motion details, hand-picked.",
    intro:
      "When you're stuck on a layout, looking at great work helps. These galleries collect real websites, app screens, landing pages and interaction details worth studying, each one opened and checked by hand.",
    guides: [
      { title: "Why AI-generated websites look the same", href: "/blog/why-ai-generated-websites-look-the-same" },
      { title: "UI design details and interactions", href: "/designs" },
    ],
    howToChoose: [
      "Pick the gallery by the job in front of you. For a whole website's direction, browse award galleries such as Awwwards, or curated collections like Minimal Gallery that show complete sites.",
      "For one part of a page, go narrower. Supahero collects hero sections, CTA Gallery collects calls to action and StackSorted sorts real sites by element, so you can compare twenty pricing sections side by side instead of scrolling for one.",
      "For apps, use a screen library. Mobbin has searchable screenshots and flows from real mobile and web apps, which is more useful than concept shots when you're designing onboarding, settings or checkout.",
      "For motion and small details, look at 60fps and Design Spells: they show how an interaction moves, which a static screenshot can't.",
      "Use concept-heavy communities like Dribbble for visual ideas, but check them against shipped products before you copy a pattern.",
    ],
    faqs: [
      {
        q: "What is the best website for UI design inspiration?",
        a: "It depends on what you're designing. Awwwards for standout websites, Mobbin for real app screens and flows, Minimal Gallery for clean, minimal sites, and Supahero or CTA Gallery when you need one specific section such as a hero or call to action.",
      },
      {
        q: "Where can I find landing page inspiration?",
        a: "Supahero shows hero sections, CTA Gallery shows calls to action and StackSorted sorts real websites by element. For complete landing pages, browse Awwwards and Minimal Gallery.",
      },
      {
        q: "Where can I find mobile app design inspiration?",
        a: "Mobbin is the largest searchable library of real mobile and web app screens and user flows. For app animation and interaction, 60fps and Design Spells collect motion details.",
      },
    ],
  },
  Learning: {
    title: `Best Places to Learn UI Design & Frontend (${YEAR})`,
    h1: `Best places to learn UI design and frontend in ${YEAR}`,
    description: "Courses, tutorials, blogs and guides for learning UI design, animation and frontend development — hand-picked learning resources.",
    intro:
      "The best way to get better at interfaces is to learn from people who build great ones. These are courses, tutorials, blogs and deep-dive guides on design, CSS, animation and frontend engineering.",
  },
  Socials: {
    title: `Designers & Design Engineers to Follow on X (${YEAR})`,
    h1: `Designers and design engineers to follow in ${YEAR}`,
    description: "Designers, design engineers and creators sharing interface work, motion experiments and frontend craft on X — hand-picked accounts to follow.",
    intro:
      "Some of the best interface work is shared first on X. These designers and design engineers post experiments, process and craft worth following.",
  },
};

export const categorySlug = (c: Category) => slugify(c);
export const categoryPath = (c: Category) => `/categories/${categorySlug(c)}`;
export const categoryFromSlug = (slug: string) => CATEGORIES.find((c) => categorySlug(c) === slug);
export const isCategoryName = (s: string): s is Category => (CATEGORIES as readonly string[]).includes(s);
