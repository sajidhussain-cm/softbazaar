#!/usr/bin/env python3
"""Fetch real icons for the games-expansion batch (2026-12-04).

Same discipline as the established games pass:
- Steam games: official Steam header capsule art (460x215), converted
  to PNG, manifest source "steam-capsule".
- Google Play games: the listing's own app icon at 512px, source
  "google-play".
- Anything else (publisher-site games): the vendor site's
  apple-touch-icon / favicon via tests/fetch-icons.py conventions —
  recorded honestly; failures fall back to the Google favicon service
  and are marked verified=false.
Writes files into public/icons/ and merges records into
catalog-parts/icon-manifest.json. Usage:
  python3 tests/fetch-new-game-icons.py slug1 slug2 ...
"""
import io
import json
import os
import re
import sys
import urllib.request

ROOT = os.path.expanduser("~/workspace/softbazaar")
ICONS = os.path.join(ROOT, "public", "icons")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"}

from PIL import Image  # noqa: E402


def fetch(url, binary=True):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
    return data if binary else data.decode("utf-8", "ignore")


def save_png(slug, raw):
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    path = os.path.join(ICONS, f"{slug}.png")
    im.save(path, "PNG")
    return im.size


def main():
    slugs = sys.argv[1:]
    catalog = json.load(open(os.path.join(ROOT, "lib", "catalog-data.json")))
    by_slug = {e["slug"]: e for e in catalog}
    manifest_path = os.path.join(ROOT, "catalog-parts", "icon-manifest.json")
    manifest = json.load(open(manifest_path))
    ok, failed = 0, []
    for slug in slugs:
        e = by_slug[slug]
        url = e["downloadUrl"]
        try:
            if "store.steampowered.com/app/" in url:
                appid = re.search(r"/app/(\d+)", url).group(1)
                raw = fetch(f"https://cdn.cloudflare.steamstatic.com/steam/apps/{appid}/header.jpg")
                w, h = save_png(slug, raw)
                manifest[slug] = {"detail": f"Official Steam store header capsule art (app {appid}).",
                                  "file": f"/icons/{slug}.png", "height": h,
                                  "source": "steam-capsule", "verified": True, "width": w}
            elif "play.google.com" in url:
                html = fetch(url + "&hl=en_US&gl=US", binary=False)
                m = re.search(r"https://play-lh\.googleusercontent\.com/[A-Za-z0-9_\-]+", html)
                assert m, "no play-lh icon url in page"
                base = m.group(0)
                raw = fetch(base + "=s512")
                w, h = save_png(slug, raw)
                pkg = re.search(r"id=([A-Za-z0-9_.]+)", url).group(1)
                manifest[slug] = {"detail": f"Icon from the official Google Play listing ({pkg}).",
                                  "file": f"/icons/{slug}.png", "height": h,
                                  "source": "google-play", "verified": True, "width": w}
            else:
                host = re.search(r"https://([^/]+)", url).group(1)
                raw = fetch(f"https://www.google.com/s2/favicons?domain={host}&sz=128")
                w, h = save_png(slug, raw)
                manifest[slug] = {"detail": f"Favicon of the official site ({host}) at 128px.",
                                  "file": f"/icons/{slug}.png", "height": h,
                                  "source": "favicon", "verified": False, "width": w}
            ok += 1
            print(f"OK   {slug} -> {manifest[slug]['file']} ({manifest[slug]['width']}x{manifest[slug]['height']}, {manifest[slug]['source']})")
        except Exception as exc:  # noqa: BLE001
            failed.append((slug, str(exc)[:120]))
            print(f"FAIL {slug}: {exc}")
    with open(manifest_path, "w") as fh:
        json.dump(manifest, fh, indent=2, ensure_ascii=False)
        fh.write("\n")
    print(f"\nicons: {ok} ok, {len(failed)} failed")
    for s, why in failed:
        print("  FAILED:", s, why)


if __name__ == "__main__":
    main()
