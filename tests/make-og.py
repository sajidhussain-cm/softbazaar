#!/usr/bin/env python3
"""SoftBazaar OG image (v2) — rendered in headless Chromium at 1200x630:
paper ground, the brand mark + wordmark, the store line, and a mosaic of
REAL product icons from public/icons (per catalog-parts/icon-manifest.json).
Run with the Vibe Builder venv python (Playwright lives there)."""
import json
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed/pytools-venv/lib/python3.12/site-packages"))
from playwright.sync_api import sync_playwright  # noqa: E402

ROOT = os.path.expanduser("~/workspace/softbazaar")
PREFERRED = [
    "mozilla-firefox", "google-chrome", "vlc-media-player", "spotify",
    "discord", "steam", "visual-studio-code", "gimp", "libreoffice",
    "obs-studio", "telegram-desktop", "7-zip", "brave-browser",
    "audacity", "qbittorrent", "zoom",
]

manifest = json.load(open(os.path.join(ROOT, "catalog-parts/icon-manifest.json")))
tiles = []
for slug in PREFERRED:
    rec = manifest.get(slug) or {}
    if rec.get("file"):
        tiles.append(rec["file"])
if len(tiles) < 12:
    for slug, rec in sorted(manifest.items()):
        if rec.get("file") and rec["file"] not in tiles:
            tiles.append(rec["file"])
        if len(tiles) >= 16:
            break
tiles = tiles[:16]

icons_html = "".join(
    f'<div class="t"><img src="file://{ROOT}/public{f}"></div>' for f in tiles
)
html = f"""<!doctype html><html><head><meta charset="utf-8">
<style>
@font-face {{ font-family: Archivo; src: url("file:///tmp/sb-assets/archivo-v25-latin-800.ttf"); font-weight: 800; }}
@font-face {{ font-family: Inter; src: url("file:///tmp/sb-assets/archivo-v25-latin-700.ttf"); font-weight: 700; }}
* {{ margin: 0; box-sizing: border-box; }}
body {{ width: 1200px; height: 630px; background: #FAF7F2; font-family: Archivo, sans-serif;
  display: flex; align-items: center; padding: 64px 72px; gap: 56px; overflow: hidden; }}
.left {{ flex: 1.05; }}
.brand {{ display: flex; align-items: center; gap: 16px; margin-bottom: 30px; }}
.brand img {{ width: 64px; height: 64px; border-radius: 15px; box-shadow: 0 2px 6px rgba(22,19,14,.3); }}
.brand span {{ font-size: 34px; font-weight: 800; letter-spacing: -0.02em; color: #16130E; }}
.brand span em {{ font-style: normal; color: #F04E12; }}
h1 {{ font-size: 57px; line-height: 1.05; letter-spacing: -0.025em; color: #16130E; font-weight: 800; }}
h1 .tang {{ color: #F04E12; }}
p {{ margin-top: 22px; font-size: 21px; line-height: 1.45; color: #57534A; font-family: sans-serif; max-width: 520px; }}
.mosaic {{ flex: .95; background: #fff; border: 1px solid #E6DFD2; border-radius: 24px;
  box-shadow: 0 2px 4px rgba(22,19,14,.05), 0 24px 48px -16px rgba(22,19,14,.22);
  padding: 22px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }}
.t {{ background: #fff; border: 1px solid #E6DFD2; border-radius: 18%; aspect-ratio: 1;
  display: grid; place-items: center; box-shadow: 0 1px 2px rgba(22,19,14,.05), 0 1px 3px rgba(22,19,14,.06); }}
.t img {{ width: 84%; height: 84%; object-fit: contain; }}
</style></head><body>
<div class="left">
  <div class="brand"><img src="file://{ROOT}/public/brand-mark.png"><span>Soft<em>Bazaar</em></span></div>
  <h1>Free software for your PC.<br><span class="tang">Straight from the developer.</span></h1>
  <p>Every title genuinely free — open source, freeware, or the official free version. No bundles, no repacked installers.</p>
</div>
<div class="mosaic">{icons_html}</div>
</body></html>"""

tmp = "/tmp/sb-assets/og.html"
with open(tmp, "w") as f:
    f.write(html)
with sync_playwright() as pw:
    b = pw.chromium.launch()
    pg = b.new_page(viewport={"width": 1200, "height": 630})
    pg.goto("file://" + tmp)
    pg.wait_for_timeout(900)
    pg.screenshot(path=os.path.join(ROOT, "public/og-image.png"))
    b.close()
print("og-image written with", len(tiles), "real icons")
