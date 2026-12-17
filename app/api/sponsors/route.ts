import { env } from "@/lib/server/env";
import { sameOrigin, ipHash } from "@/lib/server/auth";
import { createCheckout, paymentsEnabled } from "@/lib/server/dodo";
import { seatsUsed } from "@/lib/server/sponsors";
import { captureServer } from "@/lib/server/analytics";
import { SPONSOR_SEATS, SPONSOR_WEEKS_AHEAD, addDays, isDay, mondayOnOrAfter, today, type SponsorSpot } from "@/lib/launch-rules";

const fail = (error: string, status = 400) => Response.json({ error }, { status });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Body = { spot?: SponsorSpot; week?: string; title?: string; url?: string; tagline?: string; name?: string; email?: string; company?: string };

/** Book a sponsor week: saves the booking, then opens Dodo checkout. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Bad origin.", 403);
  const b = (await req.json().catch(() => ({}))) as Body;
  if (b.company) return Response.json({ ok: true }); // honeypot

  const spot = b.spot;
  if (spot !== "home" && spot !== "page") return fail("Choose a spot.");
  const first = mondayOnOrAfter(addDays(today(), 1));
  const last = addDays(first, 7 * (SPONSOR_WEEKS_AHEAD - 1));
  if (!isDay(b.week) || b.week < first || b.week > last || mondayOnOrAfter(b.week) !== b.week) return fail("Choose a week.");
  if (((await seatsUsed(spot)).get(b.week) ?? 0) >= SPONSOR_SEATS[spot]) return fail("That week just sold out. Choose another one.", 409);

  const title = String(b.title ?? "").trim().slice(0, 60);
  const tagline = String(b.tagline ?? "").trim();
  const name = String(b.name ?? "").trim().slice(0, 80);
  const email = String(b.email ?? "").trim().slice(0, 160);
  let url = "";
  try {
    const u = new URL(String(b.url ?? "").trim());
    if (!/^https?:$/.test(u.protocol)) throw 0;
    url = u.toString();
  } catch {
    return fail("Add your product's website, starting with https://");
  }
  if (!title) return fail("Add your product's name.");
  if (!tagline || tagline.length > 80) return fail("Add a one-line description, up to 80 characters.");
  if (!name) return fail("Add your name.");
  if (!EMAIL_RE.test(email)) return fail("Add a valid email for the receipt.");
  if (!paymentsEnabled() || !(spot === "home" ? env.DODO_PRODUCT_SPONSOR_HOME : env.DODO_PRODUCT_SPONSOR_PAGE)) {
    return fail("Payments are being set up. Please try again soon.", 503);
  }

  // Light rate limit, shared with the submit form.
  const ip = req.headers.get("cf-connecting-ip") ?? "local";
  const hash = await ipHash(ip);
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM submit_attempts WHERE ip_hash = ? AND created_at > ?").bind(hash, Date.now() - 3600_000).first<{ n: number }>();
  if ((recent?.n ?? 0) >= 10) return fail("Too many tries — please wait an hour.", 429);
  await env.DB.prepare("INSERT INTO submit_attempts (ip_hash, created_at) VALUES (?, ?)").bind(hash, Date.now()).run();

  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const token = crypto.randomUUID().replace(/-/g, "");
  const origin = new URL(req.url).origin;
  const checkout = await createCheckout({
    productId: spot === "home" ? env.DODO_PRODUCT_SPONSOR_HOME! : env.DODO_PRODUCT_SPONSOR_PAGE!,
    email,
    name,
    returnUrl: `${origin}/sponsor/done?s=${id}&t=${token}`,
    cancelUrl: `${origin}/sponsor`,
    metadata: { kind: "sponsor", sponsor_id: id, spot, week: b.week },
  }).catch((e: Error) => e);
  if (checkout instanceof Error) {
    console.error(checkout);
    return fail("We couldn't open the checkout. Please try again.", 502);
  }
  await env.DB.prepare(
    `INSERT INTO sponsors (id, spot, status, week_start, title, url, tagline, name, email, token, checkout_id, created_at)
     VALUES (?, ?, 'unpaid', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, spot, b.week, title, url, tagline, name, email, token, checkout.sessionId, Date.now())
    .run();
  await captureServer("sponsor_checkout_started", { spot });
  return Response.json({ url: checkout.url });
}
