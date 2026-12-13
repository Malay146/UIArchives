import type { Metadata } from "next";
import { appIconsWithSlugs, itemPath } from "@/lib/server/items";
import { JsonLd, collectionPage } from "@/lib/seo";
import { getAppIcons } from "@/lib/server/published";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { SectionIntro } from "@/components/collection/section-intro";
import { ArchiveShell } from "@/components/site/archive-shell";
import { AppIcons } from "@/components/sections/app-icons";

export const metadata: Metadata = {
  title: { absolute: "iOS App Icons Gallery: Best iPhone & Mac App Icon Designs" },
  description:
    "A hand-picked gallery of the best iOS and macOS app icons — glass, gradient, flat and 3D — on Apple's real corner shape. Filter by style for app icon design inspiration.",
  alternates: { canonical: "/app-icons" },
  openGraph: { url: "/app-icons", title: "App icon inspiration — UIArchives" },
};

export default async function Page() {
  const appIcons = await getAppIcons();
  return (
    <>
      <JsonLd
        data={collectionPage({
          name: "App icon inspiration",
          description: "A curated gallery of iOS and macOS app icons.",
          path: "/app-icons",
          items: (await appIconsWithSlugs()).map((r) => ({ name: r.item.name, path: itemPath["app-icons"](r.slug) })),
        })}
      />
      <Header />
      <main>
        <ArchiveShell active="app-icons">
          <SectionIntro
            title="iOS app icons"
            blurb="The best iPhone and Mac app icons, shown on Apple's own corner curve. Filter by style to find a direction for your app icon design."
            facts={[
              { label: "Icons", value: appIcons.length },
              { label: "Platforms", value: "iOS · macOS" },
            ]}
          />
          <AppIcons items={appIcons} />
        </ArchiveShell>
      </main>
      <Footer />
    </>
  );
}
