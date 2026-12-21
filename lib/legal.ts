/**
 * Facts shared by the pricing, terms, privacy and refund pages.
 * Change a price or the contact address here and every page follows.
 */
export const LEGAL = {
  operator: "Malay Patel",
  country: "India",
  /** Public support address, shown on every policy page. */
  email: "mmp140694@gmail.com",
  updated: "2026-12-21",
};

export type Plan = { name: string; price: string; period?: string; summary: string; points: string[] };

export const PLANS: Plan[] = [
  {
    name: "Just list it",
    price: "Free",
    summary: "Your own page in the archive.",
    points: ["A page for your product", "Pick a day: your link is followed from that day", "Reviewed by a person", "No badge needed"],
  },
  {
    name: "Free launch",
    price: "Free",
    summary: "A day on the launch board, for showing the badge.",
    points: ["Everything in Just list it", "24 hours in “Launching today” on Launches", "Followed link from your launch day, while the badge stays", "Up to 5 free launches a day", "Needs the UIArchives badge on your site"],
  },
  {
    name: "Featured launch",
    price: "$9",
    period: "one-time",
    summary: "Your day, at the top, without the wait.",
    points: ["Everything in Free launch", "Pinned first on its day, labelled Featured", "Any open day from tomorrow", "No badge needed"],
  },
];

export const SPONSOR_SPOTS: Plan[] = [
  {
    name: "Spotlight sponsor",
    price: "$19",
    period: "per week",
    summary: "The first thing visitors see, for 7 days.",
    points: ["Top of the home page", "Top of Launches", "Sidebar of every section page", "In the top bar of every page", "Up to 3 sponsors a week, side by side", "Your logo, name and one line, marked Sponsored"],
  },
  {
    name: "Page sponsor",
    price: "$9",
    period: "per week",
    summary: "On the pages people read, for 7 days.",
    points: ["Every resource page", "Every launch page", "Every Journal post", "Up to 5 sponsors a week, rotated across pages", "Your logo, name and one line, marked Sponsored"],
  },
];

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
