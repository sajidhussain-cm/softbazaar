// ── Small JSON stores ────────────────────────────────────────────────────
// Visitor-generated data (form submissions, reviews, download counts,
// newsletter subscribers) lives in small JSON documents under data/,
// following the same pattern as settings and the catalog override: a
// local file when present, otherwise an empty default. On hosts with an
// ephemeral filesystem (Vercel) these persist until the next redeploy
// unless a database store is wired in — the shapes are store-agnostic.
//
// Database store: when DATABASE_URL is set (see lib/db.js), every
// function below reads/writes Postgres instead, with identical record
// shapes and ordering. When it is not set, the original file code paths
// run unchanged.
//
// This module is server-only.
import { promises as fs } from "fs";
import path from "path";
import { dbEnabled, dbQuery } from "./db.js";

const DATA_DIR = path.join(process.cwd(), "data");

async function readJson(file, fallback) {
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, file), "utf8");
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(file, value) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(
    path.join(DATA_DIR, file),
    JSON.stringify(value, null, 2) + "\n",
    "utf8"
  );
}

function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

// ── Form submissions (contact band + report flow) ───────────────────────
// { id, type: "request" | "report" | "review", name, email, software,
//   message, createdAt }
export async function getSubmissions() {
  if (dbEnabled()) {
    const { rows } = await dbQuery(
      `SELECT id, type, name, email, software, message, created_at
         FROM submissions ORDER BY seq DESC`
    );
    return rows.map((r) => ({
      id: r.id,
      type: r.type,
      name: r.name,
      email: r.email,
      software: r.software,
      message: r.message,
      createdAt: r.created_at,
    }));
  }
  const list = await readJson("submissions.json", []);
  return Array.isArray(list) ? list : [];
}

export async function addSubmission({ type, name, email, software, message }) {
  const entry = {
    id: newId("sub"),
    type,
    name,
    email,
    software: software || "",
    message,
    createdAt: new Date().toISOString(),
  };
  if (dbEnabled()) {
    await dbQuery(
      `INSERT INTO submissions (id, type, name, email, software, message, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [entry.id, entry.type, entry.name, entry.email, entry.software, entry.message, entry.createdAt]
    );
    return entry;
  }
  const list = await getSubmissions();
  list.unshift(entry);
  await writeJson("submissions.json", list);
  return entry;
}

export async function deleteSubmission(id) {
  if (dbEnabled()) {
    const { rowCount } = await dbQuery("DELETE FROM submissions WHERE id = $1", [id]);
    return rowCount > 0;
  }
  const list = await getSubmissions();
  const next = list.filter((s) => s.id !== id);
  if (next.length === list.length) return false;
  await writeJson("submissions.json", next);
  return true;
}

// ── Per-software reviews ────────────────────────────────────────────────
// { id, slug, rating (1–5), name, comment, status: "pending" | "approved"
//   | "rejected", createdAt }
export async function getReviews() {
  if (dbEnabled()) {
    const { rows } = await dbQuery(
      `SELECT id, slug, rating, name, comment, status, created_at
         FROM reviews ORDER BY seq DESC`
    );
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      rating: r.rating,
      name: r.name,
      comment: r.comment,
      status: r.status,
      createdAt: r.created_at,
    }));
  }
  const list = await readJson("reviews.json", []);
  return Array.isArray(list) ? list : [];
}

export async function getApprovedReviews(slug) {
  const list = await getReviews();
  return list
    .filter((r) => r.slug === slug && r.status === "approved")
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function addReview({ slug, rating, name, comment }) {
  const entry = {
    id: newId("rev"),
    slug,
    rating,
    name,
    comment,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  if (dbEnabled()) {
    await dbQuery(
      `INSERT INTO reviews (id, slug, rating, name, comment, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [entry.id, entry.slug, entry.rating, entry.name, entry.comment, entry.status, entry.createdAt]
    );
    return entry;
  }
  const list = await getReviews();
  list.unshift(entry);
  await writeJson("reviews.json", list);
  return entry;
}

export async function setReviewStatus(id, status) {
  if (dbEnabled()) {
    const { rowCount } = await dbQuery("UPDATE reviews SET status = $1 WHERE id = $2", [
      status,
      id,
    ]);
    return rowCount > 0;
  }
  const list = await getReviews();
  const entry = list.find((r) => r.id === id);
  if (!entry) return false;
  entry.status = status;
  await writeJson("reviews.json", list);
  return true;
}

export async function deleteReview(id) {
  if (dbEnabled()) {
    const { rowCount } = await dbQuery("DELETE FROM reviews WHERE id = $1", [id]);
    return rowCount > 0;
  }
  const list = await getReviews();
  const next = list.filter((r) => r.id !== id);
  if (next.length === list.length) return false;
  await writeJson("reviews.json", next);
  return true;
}

// ── Download counts (gateway) ───────────────────────────────────────────
// { "<slug>": <count> } — best-effort analytics from /get/<slug>.
export async function getDownloadCounts() {
  if (dbEnabled()) {
    const { rows } = await dbQuery("SELECT slug, count FROM download_counts");
    const counts = {};
    for (const r of rows) counts[r.slug] = r.count;
    return counts;
  }
  const counts = await readJson("downloads.json", {});
  return counts && typeof counts === "object" && !Array.isArray(counts)
    ? counts
    : {};
}

export async function recordDownload(slug) {
  if (dbEnabled()) {
    const { rows } = await dbQuery(
      `INSERT INTO download_counts (slug, count) VALUES ($1, 1)
       ON CONFLICT (slug) DO UPDATE SET count = download_counts.count + 1
       RETURNING count`,
      [slug]
    );
    return rows[0].count;
  }
  const counts = await getDownloadCounts();
  counts[slug] = (counts[slug] || 0) + 1;
  await writeJson("downloads.json", counts);
  return counts[slug];
}

// ── Newsletter subscribers ──────────────────────────────────────────────
// { id, email, createdAt }
export async function getSubscribers() {
  if (dbEnabled()) {
    const { rows } = await dbQuery(
      "SELECT id, email, created_at FROM subscribers ORDER BY seq DESC"
    );
    return rows.map((r) => ({ id: r.id, email: r.email, createdAt: r.created_at }));
  }
  const list = await readJson("subscribers.json", []);
  return Array.isArray(list) ? list : [];
}

export async function addSubscriber(email) {
  const clean = String(email || "").trim().toLowerCase();
  if (dbEnabled()) {
    const { rows } = await dbQuery("SELECT id FROM subscribers WHERE email = $1", [clean]);
    if (rows.length) return { entry: null, dupe: true };
    const entry = { id: newId("nl"), email: clean, createdAt: new Date().toISOString() };
    await dbQuery(
      "INSERT INTO subscribers (id, email, created_at) VALUES ($1, $2, $3)",
      [entry.id, entry.email, entry.createdAt]
    );
    return { entry, dupe: false };
  }
  const list = await getSubscribers();
  if (list.some((s) => s.email === clean)) return { entry: null, dupe: true };
  const entry = { id: newId("nl"), email: clean, createdAt: new Date().toISOString() };
  list.unshift(entry);
  await writeJson("subscribers.json", list);
  return { entry, dupe: false };
}

export async function deleteSubscriber(id) {
  if (dbEnabled()) {
    const { rowCount } = await dbQuery("DELETE FROM subscribers WHERE id = $1", [id]);
    return rowCount > 0;
  }
  const list = await getSubscribers();
  const next = list.filter((s) => s.id !== id);
  if (next.length === list.length) return false;
  await writeJson("subscribers.json", next);
  return true;
}
