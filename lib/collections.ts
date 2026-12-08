import { categoriesOf, tagsOf, type Category, type UiCardData } from "@/types/resource";

/**
 * Curated collections: narrow, search-shaped lists that cut across the
 * categories ("shadcn/ui libraries", "screen recorders for product demos").
 * Each one answers a question people actually search for, and is only
 * published once it has enough entries to be useful (see MIN_ITEMS).
 */
export type Collection = {
  slug: string;
  /** <title>, kept under 48 characters so "| UIArchives" still fits in 60. */
  title: string;
  h1: string;
  /** Meta description, 155 characters at most. */
  description: string;
  /** Two or three plain sentences: who it's for and how it was picked. */
  intro: string;
  /** What to look at when choosing between them. */
  choosing: string;
  match: (r: UiCardData) => boolean;
  /** The broader category hub it belongs to. */
  category: Category;
  guides?: { title: string; href: string }[];
};

export const MIN_ITEMS = 5;

const has = (r: UiCardData, ...tags: string[]) => {
  const own = tagsOf(r).map((t) => t.toLowerCase());
  return tags.some((t) => own.includes(t.toLowerCase()));
};
const inCat = (r: UiCardData, c: Category) => (categoriesOf(r) as string[]).includes(c);
const titled = (r: UiCardData, ...names: string[]) => names.some((n) => r.title.toLowerCase() === n.toLowerCase());

export const COLLECTIONS: Collection[] = [
  {
    slug: "shadcn-ui-libraries",
    title: "Best shadcn/ui Libraries, Blocks & Kits",
    h1: "shadcn/ui libraries, blocks and kits",
    description:
      "Hand-picked shadcn/ui component libraries, blocks and kits you install with the shadcn CLI: animated components, dashboards, charts and full app screens.",
    intro:
      "Registries and kits built on shadcn/ui, so the code lands in your project and stays yours to edit. Everything here installs with the shadcn CLI or copies in directly, and each one was opened and tried before it went in.",
    choosing:
      "Check three things: whether it tracks the current shadcn/ui and Tailwind versions, what's free versus paid, and whether the components look like your product or need restyling first.",
    match: (r) => has(r, "shadcn/ui", "shadcn"),
    category: "Components",
    guides: [
      { title: "Top shadcn/ui components", href: "/blog/top-shadcn-ui-components" },
      { title: "Tailwind UI vs shadcn/ui", href: "/blog/tailwind-ui-vs-shadcn-ui" },
    ],
  },
  {
    slug: "tailwind-css-components",
    title: "Best Tailwind CSS Component Libraries",
    h1: "Tailwind CSS component libraries",
    description:
      "The best Tailwind CSS component libraries and UI kits, picked by hand: copy-paste sections, animated components and templates for React and plain HTML.",
    intro:
      "Component libraries styled with Tailwind CSS utility classes, from copy-paste sections to installable React kits. Picked for clean markup you can actually maintain, not just a good screenshot.",
    choosing:
      "Look at the Tailwind version it targets (v4 changed configuration), whether you get plain HTML or framework components, and how much of the styling you'd need to undo to match your design.",
    match: (r) => has(r, "Tailwind CSS", "Tailwind"),
    category: "Components",
    guides: [{ title: "Tailwind UI vs shadcn/ui", href: "/blog/tailwind-ui-vs-shadcn-ui" }],
  },
  {
    slug: "open-source-react-component-libraries",
    title: "Open-Source React Component Libraries",
    h1: "Open-source React component libraries",
    description:
      "Free, open-source React component libraries for building interfaces: accessible primitives, styled kits and animated components, each checked by hand.",
    intro:
      "React component libraries you can use for free and read the source of. Some are unstyled primitives you build a design system on; others are finished, styled kits you can ship as they are.",
    choosing:
      "Decide first between unstyled primitives and a styled kit. Then check accessibility (keyboard and screen reader support), bundle size, and how actively it's maintained.",
    match: (r) => inCat(r, "Components") && has(r, "React") && has(r, "Open Source"),
    category: "Components",
    guides: [{ title: "Best React UI libraries in 2026", href: "/blog/best-react-ui-libraries-2026" }],
  },
  {
    slug: "react-animation-libraries",
    title: "React Animation Libraries & Motion Kits",
    h1: "React animation libraries and motion components",
    description:
      "React animation libraries and animated component kits, hand-picked: Motion-powered components, micro-interactions and text effects for your project.",
    intro:
      "Animated components and motion tools for React, most built on Motion (formerly Framer Motion). Good for micro-interactions, text effects and the small details that make an interface feel considered.",
    choosing:
      "Prefer libraries that respect reduced-motion settings and animate transform and opacity only. Then check whether you're copying code you own or adding a dependency you'll need to keep updated.",
    match: (r) => inCat(r, "Animation") && has(r, "React", "Motion", "Framer Motion"),
    category: "Animation",
    guides: [{ title: "View transitions and scroll animations", href: "/blog/view-transitions-scroll-animations-guide" }],
  },
  {
    slug: "svg-logo-libraries",
    title: "SVG Logo Libraries for Brands & Tech Icons",
    h1: "SVG logo libraries for brand and tech icons",
    description:
      "Where to get clean SVG logos of brands, frameworks and AI tools: free libraries with copy-ready SVGs for docs, integrations pages and dashboards.",
    intro:
      "Libraries of brand and technology logos as clean SVGs, for integrations pages, docs and dashboards. Most are free and let you copy a logo or load it from a CDN in seconds.",
    choosing:
      "Check the licence and each brand's own guidelines before shipping a logo, whether light and dark variants are included, and whether there's a React package or CDN if you need many.",
    // Named, not tag-matched: "Logos" also tags logo tools (Symbl) that aren't libraries.
    match: (r) => titled(r, "Simple Icons", "svgl", "theSVG", "Lobe Icons", "Dashboard Icons"),
    category: "Icons",
    guides: [{ title: "Noun Project and Flaticon alternatives", href: "/blog/noun-project-flaticon-alternatives" }],
  },
  {
    slug: "screen-recorders-for-product-demos",
    title: "Screen Recorders for Product Demos",
    h1: "Screen recorders for product demos",
    description:
      "Screen recorders that make polished product demos: auto-zoom on clicks, smooth cursors and clean exports. Free, open-source and paid options for Mac.",
    intro:
      "Recorders built for product videos rather than meetings: they zoom in on clicks, smooth the cursor and export something you can post as it is. Most run on macOS; a few are open source and free.",
    choosing:
      "Compare auto-zoom quality, whether editing happens in the same app, export formats and resolution, and whether you need Windows or Linux support.",
    match: (r) => has(r, "Screen Recording"),
    category: "Design Tools",
  },
];

export const collectionPath = (slug: string) => `/collections/${slug}`;
export const findCollection = (slug: string) => COLLECTIONS.find((c) => c.slug === slug);
