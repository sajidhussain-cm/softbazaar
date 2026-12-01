#!/usr/bin/env python3
"""SoftBazaar brand mark — v2.

Draws the app-tile favicon at 2048px (supersampled) in two candidate
variants, writes a judge sheet (512/64/32/16 on light + dark), and — with
--ship <variant> — exports the full production set from the chosen master:
app/icon.png 512, app/favicon.ico (16/24/32/48/64), app/apple-icon.png 180
(full-bleed), public/favicon-16.png, public/favicon-32.png,
public/brand-mark.png (512, transparent corners).

Design: squircle tile with a subtle vertical sheen; one bold Archivo-800
"S". Variant "tang": tangerine tile, white S. Variant "ink": deep-ink
tile, tangerine S.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.expanduser("~/workspace/softbazaar")
FONT_CANDIDATES = [
    "/tmp/sb-assets/archivo-v25-latin-800.ttf",
]
SS = 2048  # supersample canvas


def load_font(size):
    for path in FONT_CANDIDATES:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    # Fallback: any bold sans on the system (judgement renders only).
    import glob
    for pat in ("/usr/share/fonts/**/LiberationSans-Bold.ttf",
                "/usr/share/fonts/**/DejaVuSans-Bold.ttf"):
        hits = sorted(glob.glob(pat, recursive=True))
        if hits:
            return ImageFont.truetype(hits[0], size)
    return ImageFont.load_default()


def vgrad(size, top, bottom):
    grad = Image.new("RGB", (1, size))
    for y in range(size):
        t = y / (size - 1)
        grad.putpixel((0, y), tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)))
    return grad.resize((size, size))


def sheen(size, strength=44, frac=0.46):
    """White light from the top, fading out — app-icon depth, not a rainbow."""
    a = Image.new("L", (1, int(size * frac)))
    for y in range(a.height):
        a.putpixel((0, y), int(strength * (1 - y / a.height) ** 1.6))
    layer = Image.new("RGBA", (size, size), (255, 255, 255, 0))
    layer.paste(Image.new("RGBA", (size, a.height), (255, 255, 255, 255)), (0, 0), a.resize((size, a.height)))
    return layer


def shade(size, strength=30, frac=0.34):
    a = Image.new("L", (1, int(size * frac)))
    for y in range(a.height):
        a.putpixel((0, y), int(strength * (y / a.height) ** 1.4))
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    layer.paste(Image.new("RGBA", (size, a.height), (0, 0, 0, 255)), (0, size - a.height), a.resize((size, a.height)))
    return layer


def draw_mark(variant, size=SS, full_bleed=False):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    if variant == "tang":
        base = vgrad(size, (255, 106, 43), (232, 72, 15)).convert("RGBA")
        s_fill = (255, 255, 255, 255)
    else:  # ink
        base = vgrad(size, (43, 37, 29), (19, 16, 11)).convert("RGBA")
        s_fill = None  # gradient tangerine, built below
    base.alpha_composite(sheen(size))
    base.alpha_composite(shade(size))
    mask = Image.new("L", (size, size), 0)
    if not full_bleed:
        md = ImageDraw.Draw(mask)
        r = int(size * 0.225)
        md.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=255)
        img.paste(base, (0, 0), mask)
    else:
        img.paste(base, (0, 0))

    # The S.
    f = load_font(int(size * 0.63))
    td = ImageDraw.Draw(img)
    bbox = td.textbbox((0, 0), "S", font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    x = (size - tw) / 2 - bbox[0]
    y = (size - th) / 2 - bbox[1] - size * 0.012
    if s_fill:
        td.text((x, y), "S", font=f, fill=s_fill)
    else:
        grad = vgrad(size, (255, 122, 51), (240, 78, 18)).convert("RGBA")
        smask = Image.new("L", (size, size), 0)
        sd = ImageDraw.Draw(smask)
        sd.text((x, y), "S", font=f, fill=255)
        img.paste(grad, (0, 0), smask)
    return img


def judge():
    sheet = Image.new("RGB", (1140, 560), (255, 255, 255))
    d = ImageDraw.Draw(sheet)
    lf = load_font(30)
    for i, variant in enumerate(("tang", "ink")):
        master = draw_mark(variant)
        for j, s in enumerate((256, 64, 32, 16)):
            x = 40 + j * 290
            y = 30 + i * 280
            bg = (250, 247, 242) if j % 2 == 0 else (22, 19, 14)
            d.rectangle([x, y, x + 264, y + 264], fill=bg)
            icon = master.resize((s, s), Image.LANCZOS)
            sheet.paste(icon, (x + (264 - s) // 2, y + (264 - s) // 2), icon)
            d.text((x + 4, y + 238), f"{variant} {s}px", font=lf, fill=(120, 120, 120))
    sheet.save("/tmp/sb-assets/favicon-judge.png")
    print("judge sheet: /tmp/sb-assets/favicon-judge.png")


def ship(variant):
    master = draw_mark(variant)
    app, public = os.path.join(ROOT, "app"), os.path.join(ROOT, "public")

    def rs(img, s):
        return img.resize((s, s), Image.LANCZOS)

    rs(master, 512).save(os.path.join(app, "icon.png"))
    rs(master, 512).save(os.path.join(public, "brand-mark.png"))
    ico_sizes = [(s, s) for s in (16, 24, 32, 48, 64)]
    rs(master, 64).save(os.path.join(app, "favicon.ico"), sizes=ico_sizes)
    bleed = draw_mark(variant, full_bleed=True)
    rs(bleed, 180).convert("RGB").save(os.path.join(app, "apple-icon.png"))
    rs(master, 32).save(os.path.join(public, "favicon-32.png"))
    rs(master, 16).save(os.path.join(public, "favicon-16.png"))
    print(f"shipped variant '{variant}'")


if __name__ == "__main__":
    if len(sys.argv) >= 3 and sys.argv[1] == "--ship":
        ship(sys.argv[2])
    else:
        judge()
