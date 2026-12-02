# Neon migration — audit of file-backed stores (2026-12-02)

Scope: every read/write of `data/*.json` in the codebase, found by grepping
`lib/`, `app/`, `components/`, `middleware.js` for `fs.` / `data/` usage.
Exactly three modules touch the filesystem stores; everything else goes
through them.

## Stores found

### 1. `lib/store.js` → four JSON documents (visitor-generated data)

| File | Shape | Local volume |
|---|---|---|
| `data/submissions.json` | Array of `{ id, type: "request" \| "report" \| "review", name, email, software, message, createdAt }` (ISO string). Reports from `/report` are submissions with `type: "report"`; the contact band posts `type: "request"`. List order is newest-first (`unshift`). | File absent — 0 records |
| `data/reviews.json` | Array of `{ id, slug, rating (1–5 int), name, comment, status: "pending" \| "approved" \| "rejected", createdAt }`. Newest-first. | File absent — 0 records |
| `data/downloads.json` | Object map `{ "<slug>": <count> }` — best-effort counts from the `/get/<slug>` gateway. | File absent — 0 slugs |
| `data/subscribers.json` | Array of `{ id, email, createdAt }`, email lower-cased, de-duped on email. Newest-first. | File absent — 0 records |

Consumers: `app/api/submit`, `app/api/review`, `app/api/subscribe`,
`app/api/admin/inbox`, `app/api/admin/reviews`, `app/api/admin/subscribers`
(+ `/export`), `app/admin/page.js`, `app/(store)/software/[slug]/page.js`,
`app/get/[slug]/route.js` (`recordDownload`).

### 2. `lib/settings.js` → `data/settings.json`

Single document, merged over code defaults:
`{ siteName, tagline, description, announcement: { enabled, text },
contactEmail, adsensePublisherId, footerNote }`.
Local volume: file absent — the site runs on `defaultSettings()`.

### 3. `lib/software.js` → `data/catalog.json`

Full-catalog override: when the owner saves the catalog in /admin, the whole
edited array is written here and takes over from the shipped
`lib/catalog-data.json`. Shape: array of catalog entries (same shape as
`lib/catalog-data.json`).
Local volume: **file present — 205 entries**, and it differs from the
shipped catalog (it is the live admin-edited override; it must be migrated
or the DB read path must fall back to it).

## Notes

- `data/*.json` is gitignored; only `data/catalog.json` exists in this
  checkout. Records created on the live Vercel deployment since the last
  redeploy live only in that deployment's ephemeral filesystem and cannot
  be read from here — the migration script copies what is on disk at the
  time it runs.
- IDs are opaque strings (`sub_…`, `rev_…`, `nl_…`); `createdAt` values are
  ISO-8601 strings. The Postgres schema stores both verbatim (TEXT) so
  records read back byte-identical to the JSON shapes, plus an internal
  identity column used only to reproduce the newest-first list order.
- Plan: `lib/db.js` (pooled `pg`, `DATABASE_URL`-gated, `CREATE TABLE IF
  NOT EXISTS`), all six documents routed through it when the env var is
  set; the existing file code paths stay untouched as the fallback when it
  is not.
