// ── Migrate data/*.json into Postgres (Neon) ────────────────────────────
// Copies the current file-store contents (submissions, reviews, download
// counts, subscribers, plus the settings and catalog-override documents)
// into the tables created by lib/db.js. Idempotent: list rows insert with
// ON CONFLICT DO NOTHING on their id, counts and documents upsert to the
// file values, so re-running leaves the database in the same state.
//
// Usage:  DATABASE_URL=postgres://… node scripts/migrate-to-db.mjs
// Without DATABASE_URL it only reports the local JSON volumes and exits.
import { promises as fs } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { Pool } from "pg";
import { SCHEMA_SQL } from "../lib/db.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(root, "data");

async function readJson(file, fallback) {
  try {
    const parsed = JSON.parse(await fs.readFile(path.join(DATA_DIR, file), "utf8"));
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

const submissions = await readJson("submissions.json", []);
const reviews = await readJson("reviews.json", []);
const downloads = await readJson("downloads.json", {});
const subscribers = await readJson("subscribers.json", []);
const settings = await readJson("settings.json", null);
const catalog = await readJson("catalog.json", null);

console.log("Local JSON volumes:");
console.log(`  submissions: ${Array.isArray(submissions) ? submissions.length : 0}`);
console.log(`  reviews:     ${Array.isArray(reviews) ? reviews.length : 0}`);
console.log(`  downloads:   ${downloads && typeof downloads === "object" ? Object.keys(downloads).length : 0} slugs`);
console.log(`  subscribers: ${Array.isArray(subscribers) ? subscribers.length : 0}`);
console.log(`  settings:    ${settings ? "present" : "absent (code defaults in use)"}`);
console.log(`  catalog:     ${Array.isArray(catalog) ? `${catalog.length} entries` : "absent (shipped catalog in use)"}`);

if (!process.env.DATABASE_URL) {
  console.log("\nDATABASE_URL is not set — nothing migrated. Set it and re-run to copy the data.");
  process.exit(0);
}

const url = process.env.DATABASE_URL;
const config = { connectionString: url, max: 1 };
if (!/sslmode=/i.test(url)) config.ssl = { rejectUnauthorized: false };
const pool = new Pool(config);

try {
  await pool.query(SCHEMA_SQL);

  // The JSON lists are newest-first; insert oldest-first so the identity
  // `seq` ordering in the database reproduces the file order.
  for (const s of [...submissions].reverse()) {
    await pool.query(
      `INSERT INTO submissions (id, type, name, email, software, message, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
      [s.id, s.type, s.name ?? null, s.email ?? null, s.software || "", s.message ?? null, s.createdAt]
    );
  }
  for (const r of [...reviews].reverse()) {
    await pool.query(
      `INSERT INTO reviews (id, slug, rating, name, comment, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
      [r.id, r.slug, r.rating, r.name ?? null, r.comment ?? null, r.status, r.createdAt]
    );
  }
  for (const s of [...subscribers].reverse()) {
    await pool.query(
      `INSERT INTO subscribers (id, email, created_at)
       VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
      [s.id, s.email, s.createdAt]
    );
  }
  for (const [slug, count] of Object.entries(downloads || {})) {
    await pool.query(
      `INSERT INTO download_counts (slug, count) VALUES ($1, $2)
       ON CONFLICT (slug) DO UPDATE SET count = EXCLUDED.count`,
      [slug, count]
    );
  }
  if (settings) {
    await pool.query(
      `INSERT INTO documents (key, doc) VALUES ('settings', $1::jsonb)
       ON CONFLICT (key) DO UPDATE SET doc = EXCLUDED.doc`,
      [JSON.stringify(settings)]
    );
  }
  if (Array.isArray(catalog) && catalog.length) {
    await pool.query(
      `INSERT INTO documents (key, doc) VALUES ('catalog', $1::jsonb)
       ON CONFLICT (key) DO UPDATE SET doc = EXCLUDED.doc`,
      [JSON.stringify(catalog)]
    );
  }

  const counts = {};
  for (const t of ["submissions", "reviews", "subscribers", "download_counts", "documents"]) {
    const { rows } = await pool.query(`SELECT COUNT(*)::int AS n FROM ${t}`);
    counts[t] = rows[0].n;
  }
  console.log("\nDatabase row counts after migration:");
  for (const [t, n] of Object.entries(counts)) console.log(`  ${t}: ${n}`);
  console.log("\nMigration complete.");
} finally {
  await pool.end();
}
