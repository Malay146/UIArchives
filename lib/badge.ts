/**
 * The "Featured on UIArchives" badge makers can put on their own site.
 * The SVGs in public/badge/ are drawn by scripts/make-badges.mjs; keep the
 * size here in step with WIDTH and HEIGHT there.
 */
export const BADGE_WIDTH = 162;
export const BADGE_HEIGHT = 54;
export const BADGE_THEMES = ["light", "dark"] as const;
export type BadgeTheme = (typeof BADGE_THEMES)[number];

const ORIGIN = "https://uiarchives.com";

export const badgeSrc = (theme: BadgeTheme) => `${ORIGIN}/badge/featured-${theme}.svg`;

/** The HTML a maker pastes: a plain link to their page with the badge inside it. */
export function badgeSnippet(pageUrl: string, theme: BadgeTheme) {
  return `<a href="${pageUrl}"><img src="${badgeSrc(theme)}" alt="Featured on UIArchives" width="${BADGE_WIDTH}" height="${BADGE_HEIGHT}" /></a>`;
}
