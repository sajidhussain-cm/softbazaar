// ── Postgres data layer (Neon) ───────────────────────────────────────────
// When DATABASE_URL is set, the small stores that used to live in
// data/*.json (see lib/store.js, lib/settings.js, lib/software.js) are
// served from Postgres instead — on Vercel that is what makes visitor
// data survive redeploys. When DATABASE_URL is NOT set, dbEnabled() is
// false and every caller takes its original file-store code path,
// unchanged.
//
// Record shapes mirror the JSON documents exactly: ids and createdAt
// values are stored verbatim as TEXT, so a record read back from the
// database is byte-identical to the one the JSON store returned. The
// `seq` identity columns are internal only — they reproduce the JSON
// lists' newest-first order and are never exposed to callers.
//
// This module is server-only.
import { Pool } from "pg";

export function dbEnabled() {
  return Boolean(process.env.DATABASE_URL);
}

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  seq BIGINT GENERATED ALWAYS AS IDENTITY,
  type TEXT NOT NULL,
  name TEXT,
  email TEXT,
  software TEXT NOT NULL DEFAULT '',
  message TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  seq BIGINT GENERATED ALWAYS AS IDENTITY,
  slug TEXT NOT NULL,
  rating INTEGER NOT NULL,
  name TEXT,
  comment TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS subscribers (
  id TEXT PRIMARY KEY,
  seq BIGINT GENERATED ALWAYS AS IDENTITY,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS download_counts (
  slug TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS documents (
  key TEXT PRIMARY KEY,
  doc JSONB NOT NULL
);
`;

let pool = null;

export function getPool() {
  if (!pool) {
    const url = process.env.DATABASE_URL;
    const config = { connectionString: url, max: 5 };
    // Neon requires TLS. Its URLs normally carry sslmode=require (which
    // node-pg honours on its own); add explicit TLS config only when the
    // URL does not already say how to handle it.
    if (!/sslmode=/i.test(url)) {
      config.ssl = { rejectUnauthorized: false };
    }
    pool = new Pool(config);
  }
  return pool;
}

let schemaPromise = null;

export function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = getPool()
      .query(SCHEMA_SQL)
      .catch((err) => {
        // Let the next call retry instead of caching a failure forever.
        schemaPromise = null;
        throw err;
      });
  }
  return schemaPromise;
}

export async function dbQuery(text, params) {
  await ensureSchema();
  return getPool().query(text, params);
}

// Single-document store (settings, catalog override): the whole JSON
// document lives in one `documents` row, exactly as it lived in one file.
export async function getDocument(key) {
  const { rows } = await dbQuery("SELECT doc FROM documents WHERE key = $1", [
    key,
  ]);
  return rows.length ? rows[0].doc : null;
}

export async function putDocument(key, doc) {
  await dbQuery(
    `INSERT INTO documents (key, doc) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET doc = EXCLUDED.doc`,
    [key, JSON.stringify(doc)]
  );
}
