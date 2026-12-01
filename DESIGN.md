# SoftBazaar — Design Document

Written before code, per the design.md standard. This file is the contract:
if a screen disagrees with it, the screen is wrong.

## Identity

SoftBazaar is a software store for PC — the calm, paper-and-ink kind, not a
neon app-store clone. Think of a well-run independent shop: warm paper
shelves, confident ink type, one loud tangerine price-tag accent. It borrows
the *layout grammar* of a store (search up top, shelves by category, product
cards) and nothing of Google's branding — no blue, no Material ripples, no
four-colour anything.

Distinct from the owner's other properties on purpose:
- MyPDF Tools = pink/violet SaaS · SnipLink = violet on lavender ·
  Stackloria = crimson editorial · 4B Traders = emerald/ivory ·
  Numora = navy "Ledger" · SMSA = ink editorial.
- SoftBazaar = **warm paper + ink + tangerine**.

## Palette

| Token | Value | Use |
|---|---|---|
| `--paper` | `#FAF8F5` | page background (warm paper, never pure white) |
| `--paper-deep` | `#F1ECE4` | shelf bands, chip fills, footer |
| `--card` | `#FFFFFF` | cards (the one true white, so cards lift off the paper) |
| `--ink` | `#171512` | primary text, header wordmark |
| `--ink-soft` | `#55504A` | secondary text |
| `--ink-faint` | `#8A8378` | meta text, counts |
| `--line` | `#E5DFD3` | hairlines, card borders |
| `--tang` | `#F04E12` | accent: download buttons, logo tile, active states |
| `--tang-deep` | `#C93E0B` | accent hover/pressed |
| `--tang-wash` | `#FDEEE6` | accent tint backgrounds (badges, hero glow) |
| `--good` | `#1E7B34` | "Open Source" badge text only (never a brand colour) |

Rule: tangerine is a spice, not a soup — buttons, the logo tile, active
chips, and small marks. Never full-bleed backgrounds.

## Typography

- **Display: Archivo** (700/800, letter-spacing −0.02em) — headlines, app
  names on cards, the wordmark. Archivo's tight, grotesque cut reads like
  printed packaging, not a startup landing page.
- **Body: Inter** (400/500/600) — everything else. Store UI is read at
  13–15px; Inter stays honest there.
- Numbers/counts in Inter 500 with tabular figures.
- No other typefaces. No italic display. No gradient text.

## The app tile (signature element)

Every software entry gets a **monogram tile**, rendered in code — never a
hotlinked logo image:
- 56×56 on cards, 96×96 on detail pages; radius 14px (detail 22px).
- Background = the entry's own `accentColor`; initials (1–2 letters, chosen
  per app, e.g. "Vl" for VLC) in Archivo 800 white.
- One consistent shadow: `0 1px 2px rgba(23,21,18,.18), inset 0 1px 0 rgba(255,255,255,.22)`.
- Tiles are the site's colour: a shelf of them should look like a spice rack.

## Layout grammar

- **Header (sticky):** paper background, hairline bottom. Left: SB tile +
  "SoftBazaar" wordmark (Archivo 800). Centre: wide search pill (white,
  hairline border, tangerine focus ring) — the store's front door. Right:
  Categories, About links. Under it, a **chip rail**: All + every category,
  horizontally scrollable, active chip = ink fill/paper text.
- **Hero strip:** not a marketing hero — a store sign. Big Archivo line
  ("Free software for your PC."), one honest sub-line (every download from
  the developer, always the latest safe version), search repeated on
  mobile, and a stat row (titles · categories · all free). Tang wash blob
  behind the tile cluster on the right (three oversized tiles, rotated
  slightly — the only decorative flourish allowed).
- **Shelves:** home page = Featured shelf first (larger cards, horizontal
  scroll on mobile), then one shelf per category: shelf header (name +
  count + "See all"), grid of cards (4 across desktop, 2 tablet, 1–2
  phone — cards never stretch wider than ~300px).
- **Card:** white, hairline border, radius 16, tile + name + tagline,
  bottom row: license badge + Download button (tangerine, compact).
  Hover: border darkens, tile lifts 1px. No drop-shadow explosions.
- **Detail page:** breadcrumb, big tile + name + tagline + badges, a
  two-column body (description + features left; an "Information" card
  right: developer, license, platforms, category), one oversized Download
  button, the honest line under it, then a "Similar software" shelf.
- **Footer:** paper-deep band, ink text: brand blurb, category columns,
  About/Contact/Privacy/Terms, and the trademark line ("All software names
  and trademarks belong to their respective owners. SoftBazaar does not
  host any files.").

## Motion

Almost none, on purpose. Hover transitions 120ms ease. No scroll-jacking,
no parallax, no reveal-on-scroll fades (content must never sit washed out).
`prefers-reduced-motion` respected trivially because there is nothing to
reduce.

## Admin panel (distinct design #6 for this owner)

A **clean white console with a tangerine left rail**: white content area,
the rail is ink with a tangerine active marker (different from Numora's
dark back office, SMSA's ink panel, SnipLink's violet, MyPDF's pink).
Dashboard = three stat cards + a category breakdown table. Software
manager = searchable table with inline active/featured toggles. Settings =
plain form cards. It should feel like a shopkeeper's ledger desk: plain,
fast, no decoration.

## Hard rules

- 0px horizontal overflow at 1440px and 390px.
- Every Download button links directly to the developer's official file
  (`target="_blank" rel="noopener"`) — the visitor's download starts
  without leaving SoftBazaar.
- No invented data anywhere: no version numbers, file sizes, ratings,
  star scores or download counts on any surface.
- Focus visible everywhere: 2px tangerine outline offset 2px.
