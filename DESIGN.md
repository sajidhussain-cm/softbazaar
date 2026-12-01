# SoftBazaar — Design Document (v3, Slate Glass)

Written before code, per the design.md standard. This file is the contract:
if a screen disagrees with it, the screen is wrong.

## Why v3 exists

The owner reviewed ten dark-premium homepage templates and picked
**dir-08 "Slate Glass"** (`~/workspace/softbazaar-homepage-previews-v2/dir-08/`),
with two modifications of his own: the trending wall becomes **one moving
row** (a sideways-sliding queue, not a static grid), and the brand mark's
tangerine accent is **recolored to the template's sky blue**. v3 ports
dir-08 faithfully to the whole site — storefront and admin — with those
two changes. Tokens below are dir-08's exact values.

## Identity

**Slate Glass:** a deep slate ground lit by two soft blue glows, frosted
glass panels floating over it, and one sky-blue accent spent like a
price-tag: download actions, active states, the brand mark's arrow —
never full-bleed decoration. Real product icons rest on light tile beds
so their own colours survive the dark ground. Depth comes from blur,
layered translucency and one deep panel shadow, not from colour noise.

Distinct from the owner's other properties: MyPDF Tools = pink/violet ·
SnipLink = violet/lavender · Stackloria = crimson editorial · 4B Traders =
emerald/ivory · Numora = navy Ledger · SMSA = ink editorial.

## Palette (dir-08 tokens, exact)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0B1120` | page ground (dark slate) |
| `--panel` | `rgba(148,184,220,.07)` | glass surface (cards, rows, chips) |
| `--panel-strong` | `rgba(148,184,220,.09)` | wall panel, detail hero, login card |
| `--line` | `rgba(160,195,235,.32)` | input borders, chips, badges |
| `--line-soft` | `rgba(190,215,245,.13)` | panel borders, hairlines |
| `--tx` | `#EAF2FB` | primary text |
| `--tx-2` | `#B9CBE0` | secondary text |
| `--mut` | `#7E96B3` | meta text, counts |
| `--acc` | `#7DD3FC` | **sky-blue accent**: downloads, active, brand arrow |
| `--on-acc` | `#082A3F` | text on the accent |
| `--acc-soft` | `rgba(125,211,252,.18)` | focus rings, admin active wash |
| `--tile-bed` | `#F2F7FC` | the light bed every real icon rests on |
| `--name-bg` / `--name-tx` | `#EAF2FB` / `#0B1B2A` | wall name pill |
| `--header-bg` | `rgba(11,17,32,.78)` | sticky header (blurred) |
| `--drop-bg` | `#142136` | dropdown surfaces |
| `--foot-bg` | `#070C16` | footer, promise band, admin rail |
| `--paper` | `#FAF8F5` | brand-mark tile, apple-icon ground |

Ambient glow (fixed layer behind the storefront): radial
`rgba(56,130,246,.22)` at 12% −6% and `rgba(125,211,252,.14)` at 88% 4%.

Shadows: rest `0 6px 18px −8px rgba(0,0,0,.55)` · lift
`0 16px 30px −10px rgba(0,0,0,.7)` · panel
`0 44px 80px −34px rgba(0,0,0,.75)`. One ease everywhere:
`cubic-bezier(.22,.9,.28,1)`.

## Typography

- **Instrument Sans** (variable 400–700, self-hosted via next/font/local —
  the same file dir-08 shipped) carries display, body and labels.
- Hero: 700, `clamp(42px, 5.6vw, 64px)`, letter-spacing −0.03em, the
  second sentence in the accent. Section headers 31px/800. Card names
  16px/700. Base 15.5px; nothing informational below 11.5px.
- Eyebrows/labels: 11.5–12px, 700, letter-spacing .08–.22em, uppercase.
- No gradient text. No second typeface.

## The icon tile

Real product icons (171 of 183, `public/icons/`, manifest-verified) rest
on the light tile bed: `background #F2F7FC`, radius 16px, rest shadow,
icon inside at 68% `object-fit: contain`. Sizes: 52px cards · 56px
featured rows · 120px detail · 96px wall (76px mobile) · 44px small.
The monogram (initials on the entry's accent colour) remains only as the
designed fallback for the 12 titles with no obtainable icon.

## The trending wall → moving row (owner modification 1)

The wall panel is dir-08's glass showcase — `panel-strong` fill,
`blur(20px)`, 1px `rgba(255,255,255,.17)` border, radius 26px, panel
shadow — overlapping the hero's lower edge (−88px). Inside it, the
owner's queue: **one single row** of tiles sliding sideways forever.

- CSS-only: the track holds the trending set twice and animates
  `translateX(0 → −50%)` linear infinite (58s per lap) — seamless.
- Hover or keyboard focus **pauses** the queue; the hovered tile lifts
  4px, rings in the accent, and shows its name pill (dir-08 grammar).
- Every tile is a link to its title page; the duplicate set is
  `aria-hidden` and out of the tab order.
- Edge fade via mask gradient; `prefers-reduced-motion` stops the
  animation and the row becomes a swipeable strip.
- **Data:** `getTrending()` in `lib/software.js` — Featured titles first
  (catalog order; the owner toggles Featured in /admin/software), then
  well-known fillers (`TRENDING_FILL`) up to 20. No code edit needed to
  change the row's membership.

## Layout grammar

- **Header (sticky):** blurred slate bar; brand mark in its paper tile
  (42px, radius 12, mark at 30px) + white wordmark with sky "Bazaar";
  glass search (button rides inside; hidden in the header per dir-08);
  About/Contact right. Chip rail below: outline chips, active = accent
  fill with `--on-acc` text.
- **Hero (centred):** eyebrow, headline, honest sub-line, big search,
  then the three stats as individual **glass chips**.
- **Featured:** dir-08 rows — one glass panel row per title (56px bed,
  name, tagline, license pill, sky Download at right), hover border in
  the accent + 2px lift.
- **Category tiles:** glass tiles with live counts and a sky arrow.
- **Shelves:** header (31px title, count, "See all →") + 4-across card
  grid; cards are dir-08 vertical (bed, name, tagline, foot row).
- **Promise band:** `--foot-bg` section, sky tick before each column.
- **Detail:** glass hero panel (120px bed), sticky glass download card,
  sky feature markers, info list on hairlines.
- **Footer:** `--foot-bg` bookend — brand tile lockup, all 15 categories
  in three columns, site links, legal line.
- **404:** slate page in the same dress ("That shelf is empty").
- **Admin:** the same console layout and behaviour, redressed — darkest
  rail (`--foot-bg`) with sky active marker, glass stat/panel cards,
  dark glass inputs, sky toggles and buttons, brand tile in the rail and
  on the login card.

## Favicon / brand mark (owner modification 2)

The owner-picked **S + Download** mark, recolored: the download arrow is
now the sky blue `#7DD3FC`; the S and tray stay ink `#171512`. Ships as:
`app/icon.svg` — the adaptive master (ink strokes turn paper `#FAF8F5`
under `prefers-color-scheme: dark`; the blue is constant across themes),
`app/icon.png` 512, `app/favicon.ico` (16/24/32/48/64),
`app/apple-icon.png` 180 on paper, `public/favicon-16/32.png`, and
`public/brand-mark.png` — always presented inside the paper tile
(header, footer, admin, OG image) exactly as dir-08 presents it.
Pipeline: `tests/ship-favicon-v4.py`. The OG image is Slate Glass too
(`tests/make-og.py`): slate ground + glows, paper-tile brand lockup,
glass mosaic of 16 real icons.

## Motion

Hover lift 2–4px, 160–220ms, one ease curve. The marquee is the single
sanctioned ambient motion. `prefers-reduced-motion` removes transforms,
stops the queue, and disables smooth scrolling.

## Hard rules

- 0px horizontal overflow at 1440px and 390px.
- Every Download button links directly to the developer's official file
  (`target="_blank" rel="noopener"`).
- No invented data: no versions, sizes, ratings, stars, or download
  counts on any surface. Counts shown are live catalog counts only.
- Icons are local files with fixed dimensions — no layout shift, no
  hotlinking.
- Focus visible everywhere; the wall's duplicate set never reaches the
  keyboard or a screen reader.
