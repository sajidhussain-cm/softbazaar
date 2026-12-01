# SoftBazaar — Design Document (v2, premium redesign)

Written before code, per the design.md standard. This file is the contract:
if a screen disagrees with it, the screen is wrong.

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
- **Setapp** — curation as the premium signal: an icon mosaic wall as
  proof of catalogue, a dark ink band carrying the trust story in plain
  feature columns, confident single-idea headline.
- **ThemeForest-grade directory templates** — category tiles with live
  counts, a consistent badge system, dense-but-breathing grids.
- **Taste skill (library)** — real full-colour brand marks over invented
  graphics; hover = lift 2px, press = settle 0; one ease curve everywhere;
  no invented stats or ratings, ever.
- **shadcn/ui (library, pattern reference)** — radius and border tokens,
  muted-text hierarchy, shadow layering discipline.

## Identity

SoftBazaar stays **warm paper + ink + tangerine** — but grown up. The paper
is quieter, the ink deeper, the tangerine used like a price-tag accent on a
well-run shop: download actions, the brand mark, active states — never
full-bleed decoration. Depth comes from layered surfaces and soft,
realistic shadows, not from colour noise.

Distinct from the owner's other properties: MyPDF Tools = pink/violet ·
SnipLink = violet/lavender · Stackloria = crimson editorial · 4B Traders =
emerald/ivory · Numora = navy Ledger · SMSA = ink editorial.

## Palette

| Token | Value | Use |
|---|---|---|
| `--paper` | `#FAF7F2` | page background (warm paper) |
| `--paper-deep` | `#F0EAE0` | category band, footer top border zone |
| `--card` | `#FFFFFF` | cards, icon tiles |
| `--ink` | `#16130E` | primary text, dark band, wordmark |
| `--ink-2` | `#221E17` | dark band surface (layered on ink) |
| `--ink-soft` | `#57534A` | secondary text |
| `--ink-faint` | `#8A8474` | meta text, counts |
| `--line` | `#E6DFD2` | hairlines, card borders |
| `--line-dark` | `#CFC5B0` | input borders, hover borders |
| `--tang` | `#F04E12` | accent: download buttons, brand mark, active |
| `--tang-deep` | `#CE4209` | accent hover/pressed |
| `--tang-wash` | `#FDEEE6` | accent tint (badges, focus rings) |
| `--good` | `#1E7B34` | "Open Source" badge only |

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
- Sizes: 64px cards · 76px featured rows · 120px detail · 44px admin.
- **Fallback:** only when no genuine icon could be obtained — the v1
  monogram (initials on the entry's accent colour), now treated as a
  designed placeholder with the same radius/shadow system, never the norm.
- Hero mosaic: a framed panel wall of real icon tiles (varied sizes on a
  strict grid, no rotation, no decoration) — the catalogue is the visual.

## Layout grammar

- **Header (sticky):** taller and more substantial — brand mark image +
  wordmark, wide search pill with soft shadow, right links. Below, the
  chip rail (All + 15 categories) with counts on the category page only.
  A hairline + 1px paper-deep underlay gives the bar weight.
- **Hero:** two columns at desktop. Left: eyebrow ("The free software
  store for PC"), one big headline, one honest sub-line, the search
  repeated large, then a stat row with hairline dividers (titles ·
  categories · 100% official). Right: the icon mosaic panel (Setapp-style
  proof) with the panel shadow, tilting nothing, promising nothing fake.
- **Featured shelf:** App-Store rows — two-column list of wide rows
  (76px tile, name, tagline, license badge, pill Download at right),
  hairline-separated inside one bordered panel. This is the shelf that
  sells the store.
- **Category tiles band:** all 15 categories as tiles (name + live count +
  arrow), a directory pattern between Featured and the shelves.
- **Shelves:** one per category — header (28px title, count, "See all →"),
  grid of cards (4 across desktop ≥1200, 3 tablet, 2 phone).
- **Card:** white, hairline border, radius 18, rest shadow; 64px icon
  tile, name 17px Archivo 700, tagline 14px clamped to two lines, bottom
  row: license badge + Download pill. Hover: lift shadow + translateY(−2px)
  + border darkens. Press: settle back. 160ms ease-out, one curve.
- **Promise band:** full-width ink section — "Every download comes
  straight from the developer." + three plain columns (Official sources
  only · Always the latest safe version · No bundles, no repacked
  installers). No stats invented; the columns restate the store's rules.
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
immediately. No scroll effects, no parallax, no reveal fades.
`prefers-reduced-motion` removes the transforms.

## Hard rules

- 0px horizontal overflow at 1440px and 390px.
- Every Download button links directly to the developer's official file
  (`target="_blank" rel="noopener"`).
- No invented data: no versions, sizes, ratings, stars, or download
  counts on any surface. Counts shown are live catalog counts only.
- Icons are local files with fixed dimensions — no layout shift, no
  hotlinking.
- Focus visible everywhere.
