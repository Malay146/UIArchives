import { env } from "@/lib/server/env";
import { ipHash, sameOrigin } from "@/lib/server/auth";
import { captureServer } from "@/lib/server/analytics";
import { isListingPath, verifyListing } from "@/lib/server/verified";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/**
 * "Verify my badge" on a listing page. Anyone can ask (it only ever reports
 * what's on the maker's own site), so it's rate-limited per visitor and the
 * same listing isn't re-fetched more than twice a minute.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Bad origin.", 403);
  const body = (await req.json().catch(() => ({}))) as { path?: unknown };
  if (!isListingPath(body.path)) return fail("Unknown listing.");

  const hash = await ipHash(`badge:${req.headers.get("cf-connecting-ip") ?? "local"}`);
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM submit_attempts WHERE ip_hash = ? AND created_at > ?")
    .bind(hash, Date.now() - 3600_000)
    .first<{ n: number }>();
  if ((recent?.n ?? 0) >= 30) return fail("Too many checks. Please wait a little and try again.", 429);
  await env.DB.prepare("INSERT INTO submit_attempts (ip_hash, created_at) VALUES (?, ?)").bind(hash, Date.now()).run();

  const result = await verifyListing(body.path);
  if (!result) return fail("This listing has no website to check.", 404);
  if (!result.cached) await captureServer("badge_verified_check", { path: body.path, found: result.found });
  return Response.json(result);
}
