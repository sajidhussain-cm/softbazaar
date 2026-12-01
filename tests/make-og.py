#!/usr/bin/env python3
"""SoftBazaar OG image (v3 — Slate Glass) — rendered in headless Chromium
at 1200x630: dark slate ground with the dir-08 glows, the brand mark in
its paper tile + wordmark, the store line, and a glass panel mosaic of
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
@font-face {{ font-family: 'Instrument Sans'; src: url("file://{ROOT}/app/fonts/instrument-sans.woff2") format('woff2'); font-weight: 400 700; }}
* {{ margin: 0; box-sizing: border-box; }}
body {{ width: 1200px; height: 630px; background: #0B1120; font-family: 'Instrument Sans', sans-serif;
  background-image: radial-gradient(720px 460px at 12% -6%, rgba(56,130,246,.22), transparent 62%),
    radial-gradient(680px 480px at 88% 4%, rgba(125,211,252,.14), transparent 60%);
  display: flex; align-items: center; padding: 64px 72px; gap: 56px; overflow: hidden; }}
.left {{ flex: 1.05; }}
.brand {{ display: flex; align-items: center; gap: 16px; margin-bottom: 30px; }}
.brand .tile {{ width: 64px; height: 64px; background: #FAF8F5; border-radius: 15px;
  display: grid; place-items: center; box-shadow: 0 4px 14px rgba(0,0,0,.5); }}
.brand .tile img {{ width: 46px; height: 46px; }}
.brand span {{ font-size: 34px; font-weight: 700; letter-spacing: -0.02em; color: #fff; }}
.brand span em {{ font-style: normal; color: #7DD3FC; }}
h1 {{ font-size: 57px; line-height: 1.05; letter-spacing: -0.03em; color: #fff; font-weight: 700; }}
h1 .acc {{ color: #7DD3FC; }}
p {{ margin-top: 22px; font-size: 21px; line-height: 1.45; color: #B9CBE0; max-width: 520px; }}
.mosaic {{ flex: .95; background: rgba(148,184,220,.09); border: 1px solid rgba(255,255,255,.17); border-radius: 26px;
  box-shadow: 0 44px 80px -34px rgba(0,0,0,.75);
  padding: 22px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }}
.t {{ background: #F2F7FC; border-radius: 18%; aspect-ratio: 1;
  display: grid; place-items: center; box-shadow: 0 6px 18px -8px rgba(0,0,0,.55); }}
.t img {{ width: 68%; height: 68%; object-fit: contain; }}
</style></head><body>
<div class="left">
  <div class="brand"><span class="tile"><img src="file://{ROOT}/public/brand-mark.png"></span><span>Soft<em>Bazaar</em></span></div>
  <h1>Free software for your PC.<br><span class="acc">Straight from the developer.</span></h1>
  <p>Every title genuinely free — open source, freeware, or the official free version. No bundles, no repacked installers.</p>
</div>
<div class="mosaic">{icons_html}</div>
</body></html>"""

os.makedirs("/tmp/sb-assets", exist_ok=True)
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
