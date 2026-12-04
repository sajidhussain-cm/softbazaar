# SoftBazaar — Design Document (v3, Sky Gradient Wash + paid catalogue)

Written before code, per the design.md standard. This file is the contract:
if a screen disagrees with it, the screen is wrong.

**v3 changes (owner-approved, 2026-12-02):** the warm cream ground is
retired for the picked "Sky Gradient Wash" background; the header loses
its search box (the hero search is the store's one search) and gains
section links + a live title-count pill; the hero is centred with one
full-width search and stat chips; the static mosaic becomes ONE sliding
trending row; the promise band closes the page; AdSense-ready ad
positions are built in (invisible until the owner adds a publisher ID).

## Why v2 exists

v1 was rejected by the owner as childish. The audit found: letter-monogram
tiles instead of real product icons (the single biggest failure — people
recognise software by its icon, not its initials), a flat two-letter
favicon with no craft, thin cards with small type, a hero whose only visual
was three rotated letter tiles, and no depth anywhere. v2 fixes the icons
first, then rebuilds the surfaces around them.

## Reference study (patterns adopted, not copied)

- **Apple App Store** — the app-row grammar: large rounded icon, name,
  one-line subtitle, and a single pill action aligned right. Adopted for
  the Featured shelf and the detail header. Oversized section headers and
  hairline rules instead of boxes wherever possible.
- **Microsoft Store** — hero composition: one strong feature panel beside
  the headline, rail rhythm (section title left, "See all" right), and a
  disciplined elevation system (cards rest flat, lift on hover only).
- **Setapp** — curation as the premium signal: real icons presented as
  proof of catalogue (ours: the sliding trending row), a dark ink band
  carrying the trust story in plain feature columns, confident
  single-idea headline.
- **ThemeForest-grade directory templates** — category tiles with live
  counts, a consistent badge system, dense-but-breathing grids.
- **Taste skill (library)** — real full-colour brand marks over invented
  graphics; hover = lift 2px, press = settle 0; one ease curve everywhere;
  no invented stats or ratings, ever.
- **shadcn/ui (library, pattern reference)** — radius and border tokens,
  muted-text hierarchy, shadow layering discipline.

## Identity

SoftBazaar is **ink + tangerine on a sky-washed white ground** — grown
up. The ground is a soft top-to-bottom gradient: light sky `#DCEEFF` at
the very top melting into pure white by roughly 900px, then white for
the rest of the page however long it runs. The ink stays deep, the
tangerine is used like a price-tag accent on a well-run shop: download
actions, the brand mark, active states — never full-bleed decoration.
Depth comes from layered surfaces and soft, realistic shadows, not
from colour noise.

Distinct from the owner's other properties: MyPDF Tools = pink/violet ·
SnipLink = violet/lavender · Stackloria = crimson editorial · 4B Traders =
emerald/ivory · Numora = navy Ledger · SMSA = ink editorial.

## Palette

| Token | Value | Use |
|---|---|---|
| page ground | `linear-gradient(180deg, #DCEEFF 0, #EDF5FD 380px, #FFFFFF 900px)` | Sky Gradient Wash — sky at the top melting to white; the final stop extends, so long pages stay white without banding |
| `--paper` | `#FFFFFF` | light text/surfaces on ink bands |
| `--paper-deep` | `#E9F1F9` | cool ice tint (badges) |
| `--card` | `#FFFFFF` | cards, icon tiles |
| `--ink` | `#16130E` | primary text, dark band, wordmark |
| `--ink-2` | `#221E17` | dark band surface (layered on ink) |
| `--ink-soft` | `#57534A` | secondary text |
| `--ink-faint` | `#8A8474` | meta text, counts |
| `--line` | `#E0E8F1` | hairlines, card borders |
| `--line-dark` | `#C2D2E2` | input borders, hover borders |
| `--tang` | `#F04E12` | accent: download buttons, brand mark, active |
| `--tang-deep` | `#CE4209` | accent hover/pressed |
| `--tang-wash` | `#FDEEE6` | accent tint (badges, focus rings) |
| `--good` | `#1E7B34` | "Open Source" badge only |
| badge — Paid | `--ink` solid, white text | "Paid" licence badge — a different family from the tinted free badges, on purpose |
| badge — Paid · Free Trial | `--card` white, 1.5px inset `--ink` ring, ink text | "Paid · Free Trial" licence badge — outline sibling of the solid Paid badge |

Shadows (one system, three steps):
- rest: `0 1px 2px rgba(22,19,14,.05), 0 1px 3px rgba(22,19,14,.06)`
- lift: `0 4px 8px rgba(22,19,14,.06), 0 12px 28px -8px rgba(22,19,14,.16)`
- panel: `0 2px 4px rgba(22,19,14,.05), 0 24px 48px -16px rgba(22,19,14,.22)`

## Typography

- **Display: Archivo** 700/800, letter-spacing −0.02em. Hero 60px desktop,
  section headers 28px, card names 17px. Archivo's grotesque cut reads as
  printed packaging — deliberate, not startup.
- **Body: Inter** 400/500/600. Base size rises to 15.5px; taglines 14px;
  nothing informational below 12.5px.
- Counts and stats in Inter 600 with tabular figures.
- No gradient text. No italic display. No other typefaces.

## The icon tile (signature element, rebuilt)

Real product icons replaced the monograms. Every entry resolves its icon
from `catalog-parts/icon-manifest.json` (vendor asset → Simple Icons →
Wikimedia → GitHub → favicon service), stored locally in `public/icons/`.

- Tile: white surface, hairline border, radius 18% of size, the soft rest
  shadow. The icon sits inside at 82% with `object-fit: contain` — logos
  keep their own colours and shapes; the tile is a frame, not a paint job.
- Sizes: 64px cards and featured pick cards · 120px detail · 44px
  admin · 38px trending-tape ticks.
- **Fallback:** only when no genuine icon could be obtained — the v1
  monogram (initials on the entry's accent colour), now treated as a
  designed placeholder with the same radius/shadow system, never the norm.
- Trending tape: the catalogue in motion — small (38px) real icon
  tiles, each with the app's name printed beside it, sliding sideways
  in one slim ticker row (the set rendered twice for a seamless loop).

## Layout grammar

- **Header (sticky):** brand mark image + wordmark left; section links
  (Categories · Featured · Top shelves · About) right; a small ink pill
  at the far right shows the live title count ("205 titles",
  computed from the catalogue — a plain total, never captioned "free"). **No search box in the header** (v3) —
  the hero search is the store's one search. Below, the chip rail
  (All + 15 categories); the rail reads the live route (`usePathname`)
  and lights the chip of the page being viewed — home → All software,
  a category page → that category, any other page → none.
- **Hero:** centred at every width. Eyebrow ("The software store
  for PC") between two short tangerine rules, one big two-line headline
  (second line tangerine), one honest sub-line, then **one long
  full-width search bar** spanning the content width, then the stat
  chips (translucent white pills: titles · categories · 100%
  official). Below the hero copy, the **Ticker Tape** (owner pick T5,
  2026-12-02): one slim full-bleed strip with thin double rules top
  and bottom — 38px tiles with the app's name printed beside each,
  tangerine dot separators, sliding sideways in a seamless loop
  (set ×2, translateX(−50%), 46s/lap; hover/focus pauses; reduced
  motion → static swipeable strip). A small "Trending on SoftBazaar"
  label rides at the strip's start. Membership = `getTrending()`
  (Featured titles first — owner-controlled in /admin/software — then
  well-known fillers); /android runs the same tape over
  `getTrendingAndroid()`.
  **Hero promo video** (owner-approved, 2026-12-04; homepage hero
  only): the site's 28s promo (`public/videos/hero-promo.mp4`, CRF-28
  re-encode of the approved cut) plays behind the switch, eyebrow and
  headline inside a 352px top band (292px mobile) and dissolves into
  the Sky wash below the headline via a CSS mask (solid to 52%,
  transparent at 88%) plus a pale Sky veil, so the lower hero reads
  exactly like the plain-gradient hero. Poster = the video's opening
  frame; reduced-motion visitors get the still frame, never motion.
  One-line revert: remove `<HeroVideo />` from the homepage.
  **Shelf order — famous first** (owner, 2026-12-04): homepage
  shelves and the chip rail share `PC_SHELF_ORDER` (Video Editing →
  Programming → Photo & Design → … → Browsers 11th → Gaming last);
  /android shelves and its rail share `ANDROID_SHELF_ORDER`
  (Communication → Social → Finance → … → Browsers & App Stores
  last). The canonical category arrays keep their order for footer,
  sitemap, admin and filters — the reorder is display-only.
- **Featured shelf — the Pick Rail** (owner pick F2, 2026-12-02): one
  horizontal scroll-snap rail of rich vertical cards (64px tile, name,
  two-line tagline, license badge, pill action) with edge fades and
  round prev/next arrows in the shelf head; drag, wheel and touch
  scroll it. No vertical scroll cost. This is the shelf that sells
  the store.
- **No category tiles band** (removed 2026-12-02, owner decision): the
  homepage carries no second category index — the chip rail under the
  header is the category index, and it carries the `#categories`
  anchor the header's Categories link targets.
- **Shelves:** one per category — header (28px title, count, "See all →"),
  grid of cards (4 across desktop ≥1200, 3 tablet, 2 phone).
- **Card:** white, hairline border, radius 18, rest shadow; 64px icon
  tile, name 17px Archivo 700, tagline 14px clamped to two lines, bottom
  row: license badge + Download pill. Hover: lift shadow + translateY(−2px)
  + border darkens. Press: settle back. 160ms ease-out, one curve.
- **Paid titles (2026-12-02):** the catalogue carries honestly-labelled
  paid software next to the free titles (owner decision — the store is
  SoftBazaar, not a free-only bazaar). Two licence values, two badge
  treatments that must never read as free: `Paid` = solid ink pill,
  white text; `Paid · Free Trial` = white pill with a 1.5px ink inset
  ring, ink text. A paid detail page states plainly beside the download
  button that the title is paid software (and that a free trial exists
  where the licence says so), its price row never reads "Free", and its
  metadata never claims a free download. No surface may claim the
  catalogue is free-only; counts are plain live totals. Downloads for
  paid titles go to the maker's official page, exactly like free ones.
- **Promise band:** full-width ink section — "Every download comes
  straight from the developer." + three plain columns (Official sources
  only · Always the latest safe version · Honestly labelled, checked by
  hand). No stats invented; the columns restate the store's rules. **It
  is the LAST section of the homepage** (v3): all shelves come first,
  and it sits flush against the ink footer as one bookend. The first
  column states the safety claim plainly — the store never hosts,
  repackages or bundles files, and every download arrives untouched
  from the developer's own servers, exactly as safe as downloading
  from the developer's own website. No absolute guarantees.
- **Advertising (AdSense-ready):** four positions — leaderboard under
  the hero/search zone; in-feed inside long card grids (home shelves +
  category pages) after the eighth card; one in the detail sidebar
  under the download card; one at page end above the footer. All render
  through `AdSlot`, gated on the `adsensePublisherId` setting (Admin →
  Site settings): **while the ID is empty the slots render nothing at
  all** — no boxes, no placeholders, no layout shift. No publisher ID
  is ever hardcoded.
- **Detail page:** breadcrumb; hero block = 120px icon tile in a white
  panel beside name/tagline/badges; right rail = download card (big
  tangerine button, honest line, information list) that sticks on desktop;
  About + features in the main column; Similar shelf with real icons.
- **Footer:** ink band (matches promise band, bookending the page):
  brand + blurb, all 15 categories in three columns, site links, legal
  line with the trademark notice.
- **Admin:** same console layout and behaviour; surfaces aligned to v2
  (brand mark image in the rail, panel shadows, refined stat cards,
  icon thumbnails in the software table).

## Favicon / brand mark

A crafted app-tile mark, drawn once at 1024px and judged at 16px:
deep-ink squircle with a subtle top sheen, a bold Archivo-800 "S" in
tangerine whose lower terminal carries a small white download notch —
the store initial and the download idea in one glyph. Full set from the
one master: `app/icon.png` 512, `app/favicon.ico` (16/24/32/48/64),
`app/apple-icon.png` 180 full-bleed, `public/favicon-16/32.png`, and
`public/brand-mark.png` for header/footer/admin use.

## Motion

Restrained (Taste discipline): hover lift 2px on cards, 1px press,
160ms ease-out everywhere, focus ring = 2px tangerine at 2px offset shown
immediately. No scroll effects, no parallax, no reveal fades. The
sanctioned exceptions are the trending row's 46s linear loop (pauses
on hover/focus) and the NEW pill's slow shine sweep (2.8s).
`prefers-reduced-motion` removes the transforms, stills the shine
and turns the row into a swipeable strip.

## Hard rules

- 0px horizontal overflow at 1440px and 390px.
- Download buttons route free titles through the /get/ gateway and
  paid titles to the maker's page; the tab behaviour is data-driven
  (see Feature-expansion surfaces).
- No invented data: versions, sizes and Windows ranges only where
  the maker states them (logged); ratings only from approved visitor
  reviews; download counts only the gateway's own record. Counts
  shown are live catalog counts only.
- Icons are local files with fixed dimensions — no layout shift, no
  hotlinking.
- Focus visible everywhere.

## Feature-expansion surfaces (2026-12-02)

- The contact band sits above the promise band (which stays last
  before the footer) on a flat white panel; the newsletter strip is
  an ink panel in the footer family. Forms use the store's field
  language (16px radius, line-dark borders, tangerine submit).
- Reviews render as plain ruled rows with text stars in tangerine —
  no avatar circles, no stock-photo dressing; the average sits in
  the section head.
- Guides and comparisons reuse the store's article measure (760px),
  AppTile, badges and buttons — no separate blog theme.
- The suggestion dropdown is a white card under the search pill with
  the same 40px tile as the shelves; the active row takes the sky
  wash.
- Download buttons follow the data, not a blanket rule: a free title
  whose maker serves a genuine file (catalog `directFile`, from the
  gateway audit) navigates in the SAME tab through /get/<slug>;
  page-type free titles and all paid titles keep the new tab.
- Versions, sizes and Windows ranges appear on a detail page only
  when the maker's own page or server states them (sources logged);
  ratings appear only from approved visitor reviews. Absence is a
  blank, never a guess.
