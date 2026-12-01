# SoftBazaar — Build Report

**What it is:** a Play Store-style software store for PC/laptop software where
every title is genuinely free (open source, freeware, or the official free
version) and every Download button goes straight to the developer's official
download. Built 2026-12-02. Local project only — not yet deployed.

## Catalog — final verified count: 182 titles

Researched 194 candidates in 5 parallel batches; 5 cross-batch duplicates
removed at merge (189); every remaining link verified by script
(`tests/verify-links.sh`, HEAD then range-GET, redirects followed); 6 links
fixed with a corrected official URL; 7 titles dropped because their official
link could not be verified from this network or had no https route.
Full log: `catalog-parts/verification.json` (+ raw `verification.tsv`).

| Category | Titles |
|---|---|
| Browsers | 12 |
| Video Players & Media | 12 |
| Video Editing | 11 |
| Photo & Design | 12 |
| Office & Productivity | 14 |
| PDF Tools | 12 |
| Audio & Music | 10 |
| Security & Antivirus | 12 |
| System Utilities | 15 |
| Download & Internet Tools | 12 |
| Communication | 12 |
| Gaming | 11 |
| Programming & Development | 15 |
| Screen Recording & Streaming | 11 |
| Cloud & Backup | 11 |
| **Total** | **182** |

Featured on the home page: 15 titles. No version numbers, file sizes,
ratings or download counts anywhere — none were invented.

**Dropped at verification (honest list):** VLC (videolan.org unreachable from
the build network — curl 000 on both hosts; its official URL is correct and
it should be re-added from the admin panel or a later pass once it can be
verified), PotPlayer (host unreachable), Blender, Avidemux, Dolphin Emulator
(vendor hosts refuse scripted checks, 403 twice), WhatsApp Desktop (400 to
scripted checks), PhotoScape X (vendor serves downloads over http only —
fails the site's https bar).

**Fixed on the one allowed retry:** Kodi (official mirror), SMPlayer,
Anytype, Epic Games Launcher (official CDN installer), Cobian Reflector and
Lightworks (vendor homepages — single-product sites where the download is
the front page's own link).

## Pages & features

- Home: store-sign hero with live catalog stats, Featured shelf, one shelf
  per category; sticky header with wide search + category chip rail.
- Category pages ×15 with intro copy; software detail pages ×182 (tile,
  license/platform badges, description, features, information card, big
  Download button, the line "Official download from the developer — always
  the latest safe version.", Similar software shelf).
- Search (`/search?q=`), About, Contact (email from settings, default
  sajidhussaing25@gmail.com), Privacy, Terms — genuine copy covering the
  free-only rule, official-source downloads and trademark ownership.
- sitemap.xml (202 URLs), robots.txt, full favicon set + OG image,
  per-page metadata + canonicals from `SITE_URL` in `lib/site.js`
  (placeholder `https://softbazaar.vercel.app` until deploy).
- App icons are code-rendered monogram tiles (initials on each app's accent
  colour) — no hotlinked images anywhere.

## Admin panel — /admin

Distinct design: white console, ink left rail with tangerine active marker.
Password login (default `softbazaar-admin`; `ADMIN_PASSWORD` env overrides;
warning banner while the default is in use). Dashboard (live titles,
categories, featured + per-category table), Software manager (search,
add/edit/delete, live + featured toggles — validated server-side: known
categories, license vocabulary, https-only URLs, unique slugs), Site
settings (name, tagline, description, contact email, announcement bar,
footer note). Edits persist to `data/*.json` locally.

## Tests — all actually run, all passing

- `npm test` (catalog integrity): **4,007 checks passed, 0 failed** —
  unique slugs, valid categories, required fields, license vocabulary,
  https official URLs, no filelocker hosts, and every entry present in the
  verification log as passed.
- Production build: **clean** (36 routes; home First Load 96.1 kB).
- Route sweep against the production server: **32/32 × HTTP 200** (home,
  all 15 categories, 5 detail pages, search, static pages, sitemap, robots,
  favicon, OG image, admin login); `/admin` unauthenticated → 307 to login;
  sitemap contains exactly 202 URLs.
- Playwright (headless Chromium, `tests/e2e.py`): **12/12 passed** — 0px
  overflow at 1440 and 390, zero console/page errors, search "Firefox"
  returns Mozilla Firefox with a working detail link, detail page carries
  the honest line and the official mozilla.org download URL, admin login
  works, and toggling Brave Browser off in the panel removes it from the
  public store and back on restores it. Screenshots in `screenshots/`.
  (The brief's example query was "VLC"; Firefox was substituted because VLC
  itself was dropped at link verification — see above.)

## Limitations

- Admin edits (settings + catalog) persist to local JSON; on Vercel's
  ephemeral filesystem they reset on redeploy — same caveat as the owner's
  other panels; the data layer is store-agnostic so a Supabase table can
  replace the files later without touching callers.
- Two download URLs (Cobian Reflector, Lightworks) land on the vendor's
  homepage rather than a file, because those single-product vendors moved
  their download pages; the file is one click from there, served by the
  vendor. All other 180 buttons hit a file or a download endpoint directly.
- Search is a simple substring match over name/tagline/description/
  developer/category — adequate at this catalog size.
- Contact is email-only (no form backend), matching the owner's other sites.

## Deploy notes (for the parent/owner step)

- GitHub repo name: `softbazaar` · Vercel project name: `softbazaar`.
- No environment variables required. Optional: `ADMIN_PASSWORD` to replace
  the default admin password.
- After deploy assigns the real domain, set `SITE_URL` in `lib/site.js`
  (one line) and rebuild — canonicals, sitemap and OG tags follow.
- Git: initialised locally, committed as Sajid Hussain
  <sajidhussaing25@gmail.com>; nothing pushed.

## Addendum (post-build, before first deploy)

- VLC Media Player re-added (catalog now 183 titles; Video Players & Media now 13). Its official page (videolan.org) confirms the current Windows release; the official 64-bit installer URL on get.videolan.org returned HTTP 200 on re-check and is recorded in the verification log.
