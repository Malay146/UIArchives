#!/usr/bin/env node
// Copies archive items from production into the local dev database, with
// their media. The reverse of sync-to-prod.mjs.
//
//   node scripts/pull-from-prod.mjs            # stop `npm run dev` first
//   node scripts/pull-from-prod.mjs --dry-run  # only report
//   node scripts/pull-from-prod.mjs --section app-icons   # one section only
//
// - The local D1 file is backed up first (<db>.sqlite.bak-<timestamp>).
// - Items match on section + dedupe_key (or id). Production wins: matching
//   local rows are replaced. Local-only rows are kept, never deleted.
// - Every /media/<key> the production rows reference that local KV lacks is
//   downloaded from uiarchives.com and stored in local KV with its type.
// - Launch details, sponsors and badge verifications are pulled too, so the
//   Launches pages match the live site (--section launches: launch details
//   only; any other --section: items only).
// - Payment and checkout ids and makers' secret tokens are NOT copied: a local
//   reject must never refund a real payment. Tokens get a random local value.
// Passkeys, email codes, webhook events and logs are never pulled.
import { execFileSync, spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { copyFileSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const DRY = process.argv.includes("--dry-run");
const SECTION = process.argv.includes("--section") ? process.argv[process.argv.indexOf("--section") + 1] : null;
if (SECTION !== null && !/^[a-z-]+$/.test(SECTION ?? "")) throw new Error("--section needs a name like app-icons");
const SITE = "https://uiarchives.com";
const DB_NAME = "uiarchives";
const LOCAL_KV = "MEDIA-uiarchives";
const D1_DIR = ".cloudflare/state/v3/d1/miniflare-D1DatabaseObject";
const COLS = ["id", "section", "status", "source", "origin", "data", "dedupe_key", "submitter_name", "submitter_email", "review_note", "created_at", "reviewed_at"];

// Every column except the secrets described above (payment_id, checkout_id, token).
const EXTRA = [
  {
    table: "launches", unique: ["item_id", "slug"], token: true, section: "launches",
    cols: ["item_id", "slug", "plan", "launch_date", "badge_found_at", "badge_checked_at", "badge_misses", "payment_status", "amount", "paid_at", "created_at", "updated_at"],
  },
  {
    table: "sponsors", unique: ["id"], token: true,
    cols: ["id", "spot", "status", "week_start", "title", "url", "tagline", "logo", "name", "email", "amount", "paid_at", "review_note", "created_at", "reviewed_at"],
  },
  {
    table: "badge_verifications", unique: ["path"],
    cols: ["path", "site", "verified_at", "first_verified_at", "checked_at", "misses"],
  },
].filter((t) => !SECTION || t.section === SECTION);

const cf = (args) => execFileSync("npx", ["cf", ...args], { encoding: "utf8", maxBuffer: 256 << 20 });
const json = (s) => JSON.parse(s.slice(s.search(/[[{]/), Math.max(s.lastIndexOf("]"), s.lastIndexOf("}")) + 1));
const sqlite = (db, sql) => JSON.parse(execFileSync("sqlite3", ["-json", db, sql], { encoding: "utf8", maxBuffer: 256 << 20 }) || "[]");
const lit = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);

const localDb = readdirSync(D1_DIR).filter((f) => f.endsWith(".sqlite") && f !== "metadata.sqlite").map((f) => join(D1_DIR, f))[0];
if (!localDb) throw new Error("Local D1 database not found — run the dev server once.");

const dbId = json(cf(["d1", "list"])).find((d) => d.name === DB_NAME)?.uuid;
if (!dbId) throw new Error("Production D1 database not found.");

const remote = json(cf(["d1", "query", dbId, "--sql", `SELECT ${COLS.join(",")} FROM items${SECTION ? ` WHERE section = '${SECTION}'` : ""}`]))[0].results;
const local = sqlite(localDb, "SELECT id, section, dedupe_key FROM items");
const byKey = new Map(local.map((r) => [`${r.section}|${r.dedupe_key}`, r.id]));
const localIds = new Set(local.map((r) => r.id));

const added = remote.filter((r) => !byKey.has(`${r.section}|${r.dedupe_key}`) && !localIds.has(r.id)).length;
console.log(`${SECTION ? `[${SECTION}] ` : ""}Production: ${remote.length} items. Local: ${local.length}. New locally: ${added}, replaced: ${remote.length - added}.`);

for (const t of EXTRA) {
  t.rows = json(cf(["d1", "query", dbId, "--sql", `SELECT ${t.cols.join(",")} FROM ${t.table}`]))[0].results;
  const n = sqlite(localDb, `SELECT count(*) n FROM ${t.table}`)[0].n;
  console.log(`${t.table}: ${t.rows.length} in production, ${n} locally.`);
}

// ---------------------------------------------------------------- media
const tmp = mkdtempSync(join(tmpdir(), "uia-pull-"));
// The list comes 1000 keys at a time. Stopping at the first page makes the rest
// look missing, and they'd be downloaded again on every run. The cursor is
// printed on a "result_info:" line, on stderr or stdout.
const have = new Set();
for (let cursor = ""; ; ) {
  const args = ["cf", "kv", "keys", "list", "--local", "--namespace-id", LOCAL_KV, ...(cursor ? ["--cursor", cursor] : [])];
  const run = spawnSync("npx", args, { encoding: "utf8", maxBuffer: 256 << 20 });
  if (run.status !== 0) throw new Error(`Could not list local media: ${run.stderr}`);
  const infoLine = /^result_info:.*$/m;
  const page = json(run.stdout.replace(infoLine, ""));
  for (const k of Array.isArray(page) ? page : page.result ?? []) have.add(k.name);
  const info = `${run.stdout}\n${run.stderr}`.match(infoLine)?.[0];
  const next = info ? JSON.parse(info.slice("result_info:".length)).cursor : page.result_info?.cursor;
  if (!next || next === cursor) break;
  cursor = next;
}
const keys = [...new Set([...remote.map((r) => r.data), ...EXTRA.flatMap((t) => t.rows.map((r) => r.logo ?? ""))]
  .flatMap((text) => [...text.matchAll(/\/media\/([^"\\\s]+)/g)].map((m) => m[1])))];
const missing = keys.filter((k) => !have.has(k));
console.log(`Media: ${keys.length} referenced, ${missing.length} missing locally.`);

let failed = 0;
// Download 8 at a time; local KV writes stay one by one (they share a database).
for (let i = 0; !DRY && i < missing.length; i += 8) {
  const files = await Promise.all(missing.slice(i, i + 8).map(async (key) => {
    const res = await fetch(`${SITE}/media/${key}`, { signal: AbortSignal.timeout(60_000) });
    if (!res.ok) { console.error(`  ✗ ${key}: HTTP ${res.status} on production`); failed++; return null; }
    const type = (res.headers.get("content-type") ?? "application/octet-stream").split(";")[0];
    const file = join(tmp, key.replaceAll("/", "_"));
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    return { key, type, file };
  }));
  for (const f of files) {
    if (!f) continue;
    cf(["kv", "keys", "put", f.key, "--local", "--namespace-id", LOCAL_KV, "--file", f.file, "--metadata", JSON.stringify({ contentType: f.type })]);
    console.log(`  ↓ ${f.key}`);
  }
}

// ---------------------------------------------------------------- rows
if (DRY) {
  console.log("Dry run — nothing written.");
  process.exit(0);
}
const backup = `${localDb}.bak-${Date.now()}`;
copyFileSync(localDb, backup);
console.log(`Backed up local DB to ${backup}`);

const stmts = ["BEGIN;"];
for (const r of remote) {
  const localId = byKey.get(`${r.section}|${r.dedupe_key}`);
  if (localId) stmts.push(`DELETE FROM items WHERE id = ${lit(localId)};`);
  stmts.push(`DELETE FROM items WHERE id = ${lit(r.id)};`);
  stmts.push(`INSERT INTO items (${COLS.join(",")}) VALUES (${COLS.map((c) => lit(r[c])).join(",")});`);
}
for (const t of EXTRA) {
  const cols = t.token ? [...t.cols, "token"] : t.cols;
  for (const r of t.rows) {
    const row = t.token ? { ...r, token: randomUUID().replaceAll("-", "") } : r;
    stmts.push(`DELETE FROM ${t.table} WHERE ${t.unique.map((c) => `${c} = ${lit(r[c])}`).join(" OR ")};`);
    stmts.push(`INSERT INTO ${t.table} (${cols.join(",")}) VALUES (${cols.map((c) => lit(row[c])).join(",")});`);
  }
}
// Launch details whose item was replaced by production's copy under another id.
if (EXTRA.some((t) => t.table === "launches")) stmts.push("DELETE FROM launches WHERE item_id NOT IN (SELECT id FROM items);");
stmts.push("COMMIT;");
execFileSync("sqlite3", ["-bail", localDb], { input: stmts.join("\n"), maxBuffer: 256 << 20 });

const counts = sqlite(localDb, "SELECT status, count(*) n FROM items GROUP BY 1").map((r) => `${r.status} ${r.n}`).join(", ");
const extras = EXTRA.map((t) => `${t.table} ${sqlite(localDb, `SELECT count(*) n FROM ${t.table}`)[0].n}`).join(", ");
console.log(`Done. Local items now: ${counts}.${extras ? ` Also: ${extras}.` : ""}${failed ? ` ${failed} media file(s) could not be fetched.` : ""}`);
