import { currentSponsors, forClient, startFor } from "@/lib/server/sponsors";
import { HeaderClient } from "./header-client";

/**
 * The site header. Fetches this week's Spotlight sponsors on the server so
 * the pill in the bar is there on first paint; the client takes turns
 * between them.
 */
export async function Header() {
  const list = await currentSponsors("home");
  return <HeaderClient sponsors={list.map(forClient)} start={startFor(list, "nav")} />;
}
