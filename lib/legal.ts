import { FEATURED_PER_DAY } from "@/lib/launch-rules";

/**
 * Facts shared by the pricing, terms, privacy and refund pages.
 * Change a price or the contact address here and every page follows.
 */
export const LEGAL = {
  operator: "Malay Patel",
  country: "India",
  /** Public support address, shown on every policy page. */
  email: "mmp140694@gmail.com",
  updated: "2026-12-24",
};

export type Plan = { name: string; price: string; period?: string; summary: string; points: string[] };

export const PLANS: Plan[] = [
  {
    name: "Free launch",
    price: "Free",
    summary: "A day on the launch board, for showing the badge.",
    points: ["Your own page on UIArchives", "24 hours in “Launching today” on Launches", "Followed link from your launch day, while the badge stays", "No daily limit", "Needs the UIArchives badge on your site"],
  },
  {
    name: "Featured launch",
    price: "$9",
    period: "one-time",
    summary: "Your day, at the top, without the badge.",
    points: ["Your own page on UIArchives", "24 hours in “Launching today”, pinned first and labelled Featured", "Link to your site, marked sponsored", `Only ${FEATURED_PER_DAY} a day, any open day from tomorrow`, "No badge needed"],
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
