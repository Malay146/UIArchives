import { env } from "@/lib/server/env";
import { createItem, getItem, logRun, reviewItem, updateItemData } from "@/lib/server/db";
import { enrich, appStoreError } from "@/lib/server/enrich";
import { SECTION_SCHEMAS, isSectionKey, validate, MIN_SKILL_STARS } from "@/lib/section-schemas";
import { captureServer } from "@/lib/server/analytics";
import { storeRemote } from "@/lib/server/media";

/**
 * The owner's own links. Everything is published straight away — the caller
 * fills in every required field. /review is only for public submissions.
 */
const REVIEWED_SECTIONS: string[] = [];

/**
 * For the owner's links (and any trusted script). Bearer-token protected.
 * Every item is validated in full, its media fetched, and published as
 * `approved`.
 *
 * POST { origin: "claude", items: [{ section, data }] }  (max 25 per call)
 *
 * Pass `id` to add an image to an item that already exists (e.g. a public
 * submission approved without a preview): { section, id, data: { image } },
 * where image is a remote URL that gets copied into our media.
 */
export async function POST(req: Request) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!env.INGEST_TOKEN || token.length < 32 || token !== env.INGEST_TOKEN) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json().catch(() => null)) as { origin?: string; items?: { section?: string; id?: string; data?: Record<string, unknown> }[] } | null;
  const items = (body?.items ?? []).slice(0, 25);
  const origin = String(body?.origin ?? "claude").slice(0, 40);

  const results: { section: string; status: "queued" | "published" | "duplicate" | "invalid"; id?: string; error?: string }[] = [];
  for (const it of items) {
    if (!isSectionKey(it.section) || !it.data) {
      results.push({ section: String(it.section), status: "invalid", error: "Unknown section or missing data" });
      continue;
    }
    if (it.id) {
      const item = await getItem(String(it.id));
      const url = typeof it.data.image === "string" && /^https?:\/\//.test(it.data.image) ? it.data.image : "";
      if (!item || item.section !== it.section || !url) {
        results.push({ section: it.section, status: "invalid", error: "Unknown item, or no image URL to add" });
        continue;
      }
      const image = await storeRemote(`${it.section}/${crypto.randomUUID().slice(0, 8)}`, url).catch(() => "");
      if (!image) {
        results.push({ section: it.section, status: "invalid", error: "Couldn't fetch the image URL" });
        continue;
      }
      // Data only: the approval date is when it was added, and a new preview doesn't change that.
      await updateItemData(item.id, { ...item.data, image });
      results.push({ section: it.section, status: "published", id: item.id });
      continue;
    }
    const reviewed = REVIEWED_SECTIONS.includes(it.section);
    const schema = SECTION_SCHEMAS[it.section];
    // Queued items may omit fields a person sets during review (style, colour…);
    // published items must arrive complete.
    const fields = reviewed ? schema.fields.map((f) => ({ ...f, required: f.key === schema.dedupeField })) : schema.fields;
    const { data, errors } = validate({ ...schema, fields }, it.data, {
      hasFile: { image: !!it.data.image, video: !!it.data.video },
    });
    if (errors.length) {
      results.push({ section: it.section, status: "invalid", error: errors[0] });
      continue;
    }
    for (const k of ["image", "video", "poster"]) if (typeof it.data[k] === "string") data[k] = it.data[k] as string;
    // A remote image URL (e.g. a lighter variant of a page's og:image) is
    // copied into our own media so the card never hotlinks.
    if (typeof data.image === "string" && /^https?:\/\//.test(data.image)) {
      data.image = await storeRemote(`${it.section}/${crypto.randomUUID().slice(0, 8)}`, data.image).catch(() => "");
      if (!data.image) {
        results.push({ section: it.section, status: "invalid", error: "Couldn't fetch the image URL" });
        continue;
      }
    }
    const enriched = await enrich(it.section, data, crypto.randomUUID().slice(0, 8));
    if (it.section === "skills" && Number(enriched.stars ?? 0) < MIN_SKILL_STARS) {
      results.push({ section: it.section, status: "invalid", error: `Skills need ${MIN_SKILL_STARS.toLocaleString("en-US")}+ GitHub stars` });
      continue;
    }
    // Never queue an item whose media couldn't be fetched: it would publish
    // as an empty tile. The caller can simply send it again.
    const missing =
      (it.section === "app-icons" && !enriched.image) ||
      (it.section === "og-images" && !enriched.image) ||
      (it.section === "designs" && !enriched.video);
    if (missing) {
      const why = it.section === "app-icons" && appStoreError ? ` (App Store: ${appStoreError})` : "";
      results.push({ section: it.section, status: "invalid", error: `Couldn't fetch its media right now. Try again.${why}` });
      continue;
    }
    if (it.section === "designs" && !String(enriched.note ?? "").trim()) {
      results.push({ section: it.section, status: "invalid", error: "Designs need a “Why it works” note" });
      continue;
    }
    const created = await createItem({ section: it.section, data: enriched, source: "automation", origin });
    if (!created) {
      results.push({ section: it.section, status: "duplicate" });
      continue;
    }
    if (reviewed) {
      results.push({ section: it.section, status: "queued", id: created.id });
    } else {
      await reviewItem(created.id, "approved", enriched, null);
      results.push({ section: it.section, status: "published", id: created.id });
    }
  }
  const queued = results.filter((r) => r.status === "queued" || r.status === "published").length;
  await logRun(origin, items.length, queued).catch(() => {});
  await captureServer("automation_ingest", {
    origin,
    received: items.length,
    queued,
    published: results.filter((r) => r.status === "published").length,
    duplicates: results.filter((r) => r.status === "duplicate").length,
    invalid: results.filter((r) => r.status === "invalid").length,
  }, `uiarchives-automation:${origin}`);
  return Response.json({ results });
}
