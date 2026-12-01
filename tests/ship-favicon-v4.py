#!/usr/bin/env python3
"""Ship favicon v4 — Slate Glass recolor of the owner-picked mark.

Same 'S + Download' mark as v3 (owner pick, Option 3), with every
tangerine part (#F04E12) recolored to the Slate Glass sky-blue accent
(#7DD3FC) to match template dir-08.

- app/icon.svg: adaptive master (ink strokes turn paper-white under
  prefers-color-scheme: dark; the sky blue stays constant across themes).
- Renders via headless Chromium (Playwright) at exact sizes with
  transparency: app/icon.png 512, public/brand-mark.png 512,
  public/favicon-32.png, public/favicon-16.png.
- app/apple-icon.png 180 composited on brand paper (no transparency).
- app/favicon.ico multi-size (16/24/32/48/64) via PIL.
Run with the pytools venv python (has Playwright); PIL steps shell out
to system python3 if PIL is missing here.
"""
import os
import re
import subprocess

ROOT = os.path.expanduser("~/workspace/softbazaar")
SRC = os.path.join(ROOT, "favicon-options-v3", "option-3.svg")
INK = "#171512"
PAPER = "#FAF8F5"
OLD_ACCENT = "#F04E12"
ACCENT = "#7DD3FC"

svg = open(SRC).read()
assert OLD_ACCENT in svg, "source mark has no tangerine parts to recolor"
svg = svg.replace(OLD_ACCENT, ACCENT)
svg = svg.replace("tangerine download arrow", "sky-blue download arrow")
assert OLD_ACCENT not in svg

# ── Adaptive SVG master ──────────────────────────────────────────────────────
adaptive = svg
adaptive = adaptive.replace('stroke="#171512"', 'class="ink-s"')
style = (
    "<style>.ink-s{stroke:" + INK + "}"
    "@media (prefers-color-scheme: dark){.ink-s{stroke:" + PAPER + "}}</style>"
)
adaptive = adaptive.replace('width="512" height="512"', "")
adaptive = re.sub(r"(<svg[^>]*>)", r"\1\n  " + style, adaptive, count=1)
# drop the design comment so the shipped file stays clean
adaptive = re.sub(r"<!--.*?-->", "", adaptive, flags=re.S)
with open(os.path.join(ROOT, "app", "icon.svg"), "w") as f:
    f.write(adaptive)
print("app/icon.svg written, adaptive:", "prefers-color-scheme" in adaptive,
      "| accent:", ACCENT in adaptive, "| tangerine left:", OLD_ACCENT in adaptive)

# ── Render PNGs with Playwright ──────────────────────────────────────────────
from playwright.sync_api import sync_playwright

light_svg = svg  # light variant: ink mark + sky arrow on transparency
sizes = [512, 180, 64, 48, 32, 24, 16]
renders = {}
with sync_playwright() as p:
    browser = p.chromium.launch()
    for size in sizes:
        page = browser.new_page(viewport={"width": size, "height": size})
        html = (
            "<html><body style='margin:0;background:transparent'>"
            + light_svg.replace('width="512" height="512"',
                                f'width="{size}" height="{size}"')
            + "</body></html>"
        )
        page.set_content(html)
        png = page.screenshot(omit_background=True)
        renders[size] = png
        page.close()
    browser.close()
print("rendered sizes:", sorted(renders))

def save(png_bytes, path):
    with open(path, "wb") as f:
        f.write(png_bytes)
    print("wrote", path, len(png_bytes), "bytes")

save(renders[512], os.path.join(ROOT, "app", "icon.png"))
save(renders[512], os.path.join(ROOT, "public", "brand-mark.png"))
save(renders[32], os.path.join(ROOT, "public", "favicon-32.png"))
save(renders[16], os.path.join(ROOT, "public", "favicon-16.png"))
tmp = os.path.join(ROOT, "favicon-options-v3", "_renders")
os.makedirs(tmp, exist_ok=True)
for s, b in renders.items():
    save(b, os.path.join(tmp, f"r{s}.png"))

# ── PIL steps (apple icon on paper + ICO) via system python if needed ───────
pil_script = r'''
from PIL import Image
import os
ROOT = os.path.expanduser("~/workspace/softbazaar")
tmp = os.path.join(ROOT, "favicon-options-v3", "_renders")
img180 = Image.open(os.path.join(tmp, "r180.png")).convert("RGBA")
bg = Image.new("RGBA", img180.size, (250, 248, 245, 255))
bg.alpha_composite(img180)
bg.convert("RGB").save(os.path.join(ROOT, "app", "apple-icon.png"))
print("apple-icon.png written")
base = Image.open(os.path.join(tmp, "r64.png")).convert("RGBA")
base.save(
    os.path.join(ROOT, "app", "favicon.ico"),
    format="ICO",
    sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64)],
)
print("favicon.ico written")
'''
try:
    import PIL  # noqa
    exec(pil_script)
except ImportError:
    out = subprocess.run(["python3", "-c", pil_script], capture_output=True, text=True)
    print(out.stdout, out.stderr)
print("DONE")
