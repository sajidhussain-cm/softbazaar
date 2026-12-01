#!/usr/bin/env python3
"""Generate SoftBazaar's favicon set + OG image: a tangerine rounded tile
with a white "SB" monogram (the same tile the header uses). Outputs are
committed, so this script is documentation as much as tooling."""
from PIL import Image, ImageDraw, ImageFont
import glob
import os

ROOT = os.path.expanduser("~/workspace/softbazaar")
APP = os.path.join(ROOT, "app")
PUBLIC = os.path.join(ROOT, "public")
TANG = (240, 78, 18, 255)
INK = (23, 21, 18, 255)
PAPER = (250, 248, 245, 255)
WHITE = (255, 255, 255, 255)


def font(size):
    for pat in ("/usr/share/fonts/**/Archivo*Bold*.ttf",
                "/usr/share/fonts/**/DejaVuSans-Bold.ttf",
                "/usr/share/fonts/**/LiberationSans-Bold.ttf"):
        hits = sorted(glob.glob(pat, recursive=True))
        if hits:
            return ImageFont.truetype(hits[0], size)
    return ImageFont.load_default()


def tile(size, radius_ratio=0.24):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=size * radius_ratio, fill=TANG)
    d.line([0, size * 0.06, size, size * 0.06], fill=(255, 255, 255, 60), width=max(1, size // 64))
    f = font(int(size * 0.44))
    d.text((size / 2, size / 2 + size * 0.02), "SB", font=f, fill=WHITE, anchor="mm")
    return img


master = tile(512)
master.save(os.path.join(APP, "icon.png"))
master.save(os.path.join(APP, "favicon.ico"),
            sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64)])
apple = Image.new("RGBA", (180, 180), TANG)
apple.alpha_composite(tile(180))
apple.convert("RGB").save(os.path.join(APP, "apple-icon.png"))
tile(32).save(os.path.join(PUBLIC, "favicon-32.png"))
tile(16).save(os.path.join(PUBLIC, "favicon-16.png"))

# OG image: paper ground, tile + wordmark + line.
og = Image.new("RGB", (1200, 630), PAPER)
d = ImageDraw.Draw(og)
og.paste(tile(220), (90, 205), tile(220))
d.text((350, 268), "SoftBazaar", font=font(96), fill=INK)
d.text((352, 388), "Free software for your PC —", font=font(44), fill=(85, 80, 74))
d.text((352, 448), "straight from the developer.", font=font(44), fill=(240, 78, 18))
og.save(os.path.join(PUBLIC, "og-image.png"))
print("icons + og-image written")
