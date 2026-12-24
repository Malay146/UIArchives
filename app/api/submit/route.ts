import { env } from "@/lib/server/env";
import { createItem, dropUnfinishedLaunch, findUnfinishedLaunch } from "@/lib/server/db";
import { ipHash } from "@/lib/server/auth";
import { enrich } from "@/lib/server/enrich";
import { putFile } from "@/lib/server/media";
import { layout, sendMailLater } from "@/lib/server/email";
import { SECTION_SCHEMAS, isSectionKey, validate } from "@/lib/section-schemas";
import { captureServer } from "@/lib/server/analytics";
import { createLaunch, getLaunchRow } from "@/lib/server/launches";

const LIMIT_PER_HOUR = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** After this long, a launch nobody finished no longer holds its product's address. */
const UNFINISHED_HOLD_MS = 24 * 3600_000;

/** The maker's private link to step 2. Nothing reaches review until they finish there. */
const finishMail = (to: string, name: string, title: string, href: string) => ({
  to,
  subject: `One step left to launch ${title}`,
  text: `Hi ${name},\n\n“${title}” is saved. Pick your plan and launch day to send it for review:\n${href}\n\nIf you've already booked, you can change your day with the same link. Keep it private: it's your key to this launch.\n\n— UIArchives`,
  html: layout(`One step left, ${name}.`, [
    `“${title}” is saved. Pick your plan and launch day to send it for review.`,
    "If you've already booked, you can change your day with the same link. Keep it private: it's your key to this launch.",
  ], { href, label: "Pick your launch day" }),
});

const fail = (error: string, status = 400) => Response.json({ error }, { status });

/** Public submissions for every section. Everything lands as `pending`. */
export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Couldn't read the form.");
  }

  // Honeypot: real people never see or fill this field.
  if (String(form.get("company") ?? "")) return Response.json({ ok: true });

  const section = form.get("section");
  if (!isSectionKey(section)) return fail("Unknown section.");
  // Resources are curated by hand; makers launch their products instead.
  if (section !== "launches") return fail("Submissions now go to Launches: uiarchives.com/launches/submit");
  const schema = SECTION_SCHEMAS[section];

  const name = String(form.get("submitterName") ?? "").trim().slice(0, 80);
  const email = String(form.get("submitterEmail") ?? "").trim().slice(0, 160);
  if (!name) return fail("Please add your name.");
  if (!EMAIL_RE.test(email)) return fail("Please add a valid email — we'll write when it's reviewed.");

  // Optional Cloudflare Turnstile.
  if (env.TURNSTILE_SECRET_KEY) {
    const token = String(form.get("cf-turnstile-response") ?? "");
    const check = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: req.headers.get("cf-connecting-ip") ?? "" }),
    }).then((r) => r.json() as Promise<{ success: boolean }>).catch(() => ({ success: false }));
    if (!check.success) return fail("Spam check failed. Please try again.");
  }

  // Rate limit by hashed IP.
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const hash = await ipHash(ip);
  const hourAgo = Date.now() - 3600_000;
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM submit_attempts WHERE ip_hash = ? AND created_at > ?")
    .bind(hash, hourAgo).first<{ n: number }>();
  if ((recent?.n ?? 0) >= LIMIT_PER_HOUR) return fail("That's a lot of submissions — please try again in an hour.", 429);
  await env.DB.prepare("INSERT INTO submit_attempts (ip_hash, created_at) VALUES (?, ?)").bind(hash, Date.now()).run();

  // Fields (multiselects arrive as repeated keys).
  const input: Record<string, unknown> = {};
  const hasFile: Record<string, boolean> = {};
  for (const f of schema.fields) {
    if (f.type === "file") {
      const file = form.get(f.key);
      if (file instanceof File && file.size > 0) {
        if (f.accept && !f.accept.split(",").includes(file.type)) return fail(`${f.label} must be ${f.accept.replace(/\w+\//g, "").toUpperCase()}.`);
        if (f.maxMb && file.size > f.maxMb * 1024 * 1024) return fail(`${f.label} must be under ${f.maxMb} MB.`);
        hasFile[f.key] = true;
      }
    } else if (f.type === "multiselect") {
      input[f.key] = form.getAll(f.key).map(String);
    } else {
      input[f.key] = form.get(f.key);
    }
  }
  const { data, errors } = validate(schema, input, { hasFile });
  if (errors.length) return fail(errors[0]);
  if (String(data.tagline ?? "").length > 70) return fail("Keep the tagline to 70 characters.");

  // Someone may have started this launch and left before the last step.
  const started = await findUnfinishedLaunch(data);
  if (started) {
    if (started.submitter_email?.toLowerCase() === email.toLowerCase()) {
      const row = await getLaunchRow(started.id);
      if (row) {
        const startedTitle = String(started.data[schema.titleField] ?? "your product");
        sendMailLater(finishMail(email, started.submitter_name ?? name, startedTitle, `${env.SITE_URL}/launches/plan/${started.id}?t=${row.token}`));
        return fail("You already started this launch. We've emailed you the link to finish it.", 409);
      }
    } else if (Date.now() - started.created_at > UNFINISHED_HOLD_MS) {
      await dropUnfinishedLaunch(started.id);
    }
  }

  // Store uploads, then fill blanks from official sources.
  const id = crypto.randomUUID().slice(0, 8);
  for (const f of schema.fields) {
    if (f.type === "file" && hasFile[f.key]) data[f.key] = await putFile(`${section}/${id}`, form.get(f.key) as File);
  }
  const enriched = await enrich(section, data, id);

  const item = await createItem({ section, data: enriched, source: "submission", submitterName: name, submitterEmail: email });
  if (!item) return fail(`This ${schema.noun} is already on UIArchives or waiting for review.`, 409);
  const launch = await createLaunch(item);
  const next = `/launches/plan/${item.id}?t=${launch.token}`;
  await captureServer("submission_stored", { section, title: String(enriched[schema.titleField] ?? "") });

  const title = String(enriched[schema.titleField] ?? "your submission");
  // The reviewer hears about it once it's booked or paid, not now.
  sendMailLater(finishMail(email, name, title, `${env.SITE_URL}${next}`));

  return Response.json({ ok: true, next });
}
