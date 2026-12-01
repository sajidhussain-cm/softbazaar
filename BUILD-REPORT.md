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

---

# Redesign (v2) — premium pass + real icons

Owner review of v1 rejected the design as childish. Three complaints:
(1) no premium/professional feel, (2) unprofessional favicon, (3) letter
monograms instead of the real software icons. All three were fixed; the
catalog, download URLs, search, categories, detail pages, admin behaviour
and settings were not touched functionally.

## Audit findings on v1 (client-eye)

- Monogram tiles everywhere: software was identified by initials on a
  coloured square — the opposite of how people recognise software.
- Hero visual was three oversized rotated letter tiles; nothing on the
  page proved the catalogue was real.
- Favicon was a flat tangerine square with plain "SB" text — no depth,
  no craft, weak at 16px.
- Cards were thin: 56px tiles, 16px names, flat surfaces, no shadow
  system, hover state was a border colour change only.
- Footer repeated a "More shelves" heading twice; admin was serviceable
  but visually disconnected from the storefront brand.

## Real icons — pipeline and coverage

Pipeline scripts in `tests/`: `fetch-icons.py` (vendor apple-touch/icon
links → Simple Icons → Wikimedia Commons → GitHub repo assets/avatar →
Google favicon service), `fix-icons.py` (Simple Icons via the jsDelivr
npm package — the cdn.simpleicons.org endpoint 404s on brands the package
still ships, e.g. Slack/Node.js — plus GitHub org avatars, Commons
search, vendor-page logo scrapes), `swap-icons.py` / `swap-icons-2.py`
(review-driven replacements + GitHub tree search + Flathub appstream
icons). Every icon is stored locally in `public/icons/` and recorded in
`catalog-parts/icon-manifest.json` (file, source, dimensions, verified).

**Result: 171 of 183 titles (93.4%) show their genuine product icon.**
Every icon was verified on rendered contact sheets of the whole catalog
(`screenshots/icons-sheet-a.png`, `icons-sheet-b.png`). 27 initially
fetched icons were REJECTED on visual review as wrong product, personal
avatars/photos, parent-company logos or invisible glyphs — including
Mozilla Firefox (wrong glyph), QMPlay2 / LosslessCut / VidCutter /
RawTherapee (personal avatars and pet photos), Microsoft Teams /
OneDrive / Visual Studio / PowerToys (generic Microsoft squares),
Krita / Okular / Calligra (generic KDE site favicon), Signal (invisible
white glyph), WinSCP (a SourceForge badge), TreeSize (a JAM Software
company logo, then a screenshot — replaced with the genuine 80px product
icon, a documented exception to the ≥96px rule), CPU-Z / HWMonitor (a
CPUID banner photo — replaced with CPUID's own product SVGs).

**Fallbacks (12) — designed monogram tile, no obtainable genuine icon:**
Battle.net, Cakewalk by BandLab, CamStudio, Cobian Reflector,
Everything (voidtools), JDownloader 2, KeePass, Microsoft PowerToys,
ocenaudio, PDFgear, PuTTY, Recuva. In each case the vendor blocks bots,
serves only sub-96px favicons, or does not publish the icon anywhere
reachable; a wrong logo was judged worse than an honest placeholder.

## Redesign changes

- `DESIGN.md` rewritten for v2 before code (reference study: Apple App
  Store app-row grammar, Microsoft Store hero/rail rhythm, Setapp
  curation wall + trust band, ThemeForest-grade directory tiles, Taste
  motion rules, shadcn/ui token discipline).
- Hero: eyebrow + 60px Archivo headline, large search, stat row with
  hairline dividers, and a framed mosaic panel of 20 REAL icons.
- Featured: App-Store-style wide rows (76px icon, name/tagline/developer,
  license badge, pill Download) in one bordered panel.
- New "Browse the shelves" category-tile band with live counts; new ink
  promise band mid-page (official sources / latest safe version /
  genuinely free).
- Cards: 64px real-icon tiles on white frames, 17px names, one shadow
  system (rest/lift/panel), 2px hover lift, download arrow glyph.
- Detail page: 120px icon hero panel; sticky download card in the right
  rail (big button, honest line, information list); similar shelf.
- Header/footer: brand-mark image replaces the text tile; footer is now
  an ink bookend — brand block, all 15 categories in three columns under
  one heading, Site column.
- Admin: brand mark in rail + login, icon thumbnails in the software
  table, panel shadows; behaviour unchanged.
- Favicon: crafted app-tile mark — tangerine squircle with a subtle
  vertical sheen and a bold Archivo-800 "S". Two variants (tangerine and
  deep-ink) were rendered and judged at 512/64/32/16px on light and dark;
  the ink variant disappears at 16px on dark tab bars, so tangerine
  ships. Full set from one master via `tests/make-favicon.py`:
  `app/icon.png` 512, `app/favicon.ico` (16/24/32/48/64),
  `app/apple-icon.png` 180, `public/favicon-16/32.png`,
  `public/brand-mark.png`.
- OG image regenerated (`tests/make-og.py`): brand mark + wordmark +
  headline + mosaic of 16 real icons.

## Test results (final build, all actually run)

- `npm test`: **4,952 passed, 0 failed** — original catalog integrity
  suite plus new icon checks (manifest record per entry, file exists,
  type/dimensions match manifest, ≥96px floor with the one documented
  exception, fallbacks must be marked unverified, ≥85% real coverage).
- Production build: clean; home First Load JS ~96 kB class, shared 87.2 kB.
- Route sweep on the production server: **34/34 × HTTP 200** (home, 15
  categories, sampled details incl. vlc-media-player and putty, search,
  admin login, favicon set, OG image, sitemap, robots).
- Playwright `tests/e2e.py`: **12/12 passed** — 0px overflow at 1440 and
  390, zero console/page errors, search finds Firefox, detail download
  href verified as the official mozilla.org URL, admin login + Brave
  toggle off/on round-trip.
- Screenshots visually reviewed: home (1440 viewport + scrolled full
  page), home 390, category 1440, Firefox detail 1440, VLC detail 390,
  admin dashboard 1440, both icon contact sheets. Two defects found in
  review and fixed: mobile hero stats wrapped with a stray divider
  (fixed), footer category list collapsed to one column (CSS columns
  vs grid specificity — fixed and re-shot).

## Limitations

- Card icons use `loading="lazy"` (183 icons, 2.8 MB total on disk);
  they load on scroll exactly like other stores. Stitched full-page
  screenshots taken without scrolling show empty tile frames — a
  capture artifact, verified by a scroll-through pass.
- 12 fallback monograms remain (listed above); each can be upgraded by
  adding one file to `public/icons/` + one manifest record — the admin
  panel cannot do this yet.
- Wide vendor wordmarks (RawTherapee, Revo Uninstaller, AOMEI) render
  small in square tiles; they are the genuine logos those vendors ship.
- Admin/catalog persistence caveat from v1 is unchanged (data/*.json is
  ephemeral on Vercel).
