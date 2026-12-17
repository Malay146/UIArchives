// Draws the "Featured on UIArchives" badges into public/badge/.
// Text is converted to outlines by satori, so the badge looks the same on every
// maker's site whatever fonts they have. Run after changing the design:
//   node scripts/make-badges.mjs
import { mkdir, writeFile } from "node:fs/promises";
import satori from "satori";

const FONTS = {
  400: "https://fonts.gstatic.com/s/geist/v5/gyBhhwUxId8gMGYQMKR3pzfaWI_RnOM4nQ.ttf",
  500: "https://fonts.gstatic.com/s/geist/v5/gyBhhwUxId8gMGYQMKR3pzfaWI_RruM4nQ.ttf",
};

// Same colors as the site's light and dark themes (app/globals.css).
const THEMES = {
  light: { bg: "#ffffff", border: "#d6d6d6", fg: "#0a0a0a", label: "#525252" },
  dark: { bg: "#0a0a0a", border: "#2e2e2e", fg: "#ededed", label: "#a1a1a1" },
};

// The UIArchives mark (components/site/logo.tsx), 16px grid.
const MARK = "M3 1H13A2 2 0 0 1 15 3V4H1V3A2 2 0 0 1 3 1ZM1 5H8V11L10 9L12 11V5H15V13A2 2 0 0 1 13 15H3A2 2 0 0 1 1 13Z";

const PAD = 16;
const MARK_SIZE = 24;
export const WIDTH = 162;
export const HEIGHT = 54;

const h = (type, props, ...children) => ({ type, props: { ...props, children: children.length > 1 ? children : children[0] } });

async function main() {
  const fonts = await Promise.all(
    Object.entries(FONTS).map(async ([weight, url]) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Font ${weight}: HTTP ${res.status}`);
      return { name: "Geist", data: await res.arrayBuffer(), weight: Number(weight), style: "normal" };
    }),
  );
  await mkdir("public/badge", { recursive: true });

  for (const [name, t] of Object.entries(THEMES)) {
    const tree = h(
      "div",
      {
        style: {
          width: WIDTH,
          height: HEIGHT,
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingLeft: PAD,
          background: t.bg,
          border: `1px solid ${t.border}`,
          borderRadius: 10,
          fontFamily: "Geist",
        },
      },
      // Space for the mark; it's drawn below as a vector path (satori would rasterize it).
      h("div", { style: { width: MARK_SIZE, height: MARK_SIZE, flexShrink: 0 } }),
      h(
        "div",
        { style: { display: "flex", flexDirection: "column" } },
        h("div", { style: { fontSize: 10, fontWeight: 500, letterSpacing: 0.9, color: t.label, lineHeight: 1.2 } }, "FEATURED ON"),
        h("div", { style: { fontSize: 19, fontWeight: 500, letterSpacing: -0.4, color: t.fg, lineHeight: 1.2 } }, "UIArchives"),
      ),
    );
    let svg = await satori(tree, { width: WIDTH, height: HEIGHT, fonts });
    const markPath = `<path transform="translate(${PAD} ${(HEIGHT - MARK_SIZE) / 2}) scale(${MARK_SIZE / 16})" fill="${t.fg}" d="${MARK}"/>`;
    svg = svg.replace(/<\/svg>$/, `${markPath}</svg>`);
    // An accessible name for anyone opening the file directly.
    svg = svg.replace(/^<svg /, '<svg role="img" aria-label="Featured on UIArchives" ').replace(/>/, "><title>Featured on UIArchives</title>");
    await writeFile(`public/badge/featured-${name}.svg`, svg);
    console.log(`public/badge/featured-${name}.svg  ${(svg.length / 1024).toFixed(1)} KB`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
