#!/usr/bin/env python3
"""SoftBazaar icon swap pass, round 2 — GitHub tree search (find the
icon/logo file wherever it lives in the project's repo), og:image
extraction (KDE/GNOME app pages use the app icon as og:image), and a few
remaining hand-aimed URLs. Only touches slugs still missing an icon,
plus rawtherapee (white-variant logo, invisible on a white tile)."""
import importlib.util
import json
import os
import re
import urllib.parse

ROOT = os.path.expanduser("~/workspace/softbazaar")


def load_mod(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


fi = load_mod("fi", os.path.join(ROOT, "tests/fetch-icons.py"))
MANIFEST_PATH = os.path.join(ROOT, "catalog-parts/icon-manifest.json")
manifest = json.load(open(MANIFEST_PATH))


def save_from_url(slug, url):
    try:
        _, _, data, _ = fi.fetch(url)
        if url.lower().split("?")[0].endswith(".svg"):
            return fi.save_svg(data, slug)
        return fi.save_raster(data, slug)
    except Exception:
        return None


def github_tree_icon(slug, repo):
    try:
        _, _, data, _ = fi.fetch(f"https://api.github.com/repos/{repo}/git/trees/HEAD?recursive=1")
        tree = json.loads(data).get("tree", [])
    except Exception:
        return None
    cands = []
    for node in tree:
        p = node.get("path", "")
        low = p.lower()
        if node.get("type") != "blob" or not low.endswith((".png", ".svg", ".ico")):
            continue
        if "icon" not in low and "logo" not in low:
            continue
        if any(bad in low for bad in ("screenshot", "banner", "social", "docs/", "test")):
            continue
        score = node.get("size", 0)
        if "appicon" in low or low.endswith("icon.png") or "logo" in low:
            score += 10**7
        cands.append((score, p))
    cands.sort(reverse=True)
    for _, p in cands[:4]:
        got = save_from_url(slug, f"https://raw.githubusercontent.com/{repo}/HEAD/{p}")
        if got:
            return got + ("github-tree", f"{repo}/{p}")
    return None


def og_image(slug, page_url):
    try:
        _, ctype, data, final = fi.fetch(page_url)
        html = data.decode("utf-8", "ignore") if ctype and "html" in ctype else ""
    except Exception:
        return None
    m = re.search(r'property=["\']og:image["\']\s+content=["\']([^"\']+)', html, re.I) or \
        re.search(r'content=["\']([^"\']+)["\']\s+property=["\']og:image["\']', html, re.I)
    if not m:
        return None
    url = urllib.parse.urljoin(final, m.group(1))
    got = save_from_url(slug, url)
    return got + ("og-image", url) if got else None


def direct(slug, urls):
    for url in urls:
        got = save_from_url(slug, url)
        if got:
            return got + ("direct", url)
    return None


JOBS = {
    "krita": [lambda s: og_image(s, "https://apps.kde.org/krita/"),
              lambda s: github_tree_icon(s, "KDE/krita")],
    "okular": [lambda s: og_image(s, "https://apps.kde.org/okular/")],
    "calligra-suite": [lambda s: og_image(s, "https://apps.kde.org/calligrawords/"),
                       lambda s: og_image(s, "https://apps.kde.org/calligra/")],
    "evince": [lambda s: og_image(s, "https://apps.gnome.org/Evince/"),
               lambda s: direct(s, ["https://commons.wikimedia.org/wiki/Special:FilePath/GNOME%20Document%20Viewer%20icon%202021.svg?width=256"])],
    "focuswriter": [lambda s: github_tree_icon(s, "gottcode/focuswriter"),
                    lambda s: og_image(s, "https://gottcode.org/focuswriter/")],
    "qmplay2": [lambda s: github_tree_icon(s, "zaps166/QMPlay2")],
    "losslesscut": [lambda s: github_tree_icon(s, "mifi/lossless-cut")],
    "vidcutter": [lambda s: github_tree_icon(s, "ozmartian/vidcutter")],
    "microsoft-powertoys": [lambda s: github_tree_icon(s, "microsoft/PowerToys")],
    "ventoy": [lambda s: github_tree_icon(s, "ventoy/Ventoy")],
    "rawtherapee": [lambda s: direct(s, ["https://rawtherapee.com/images/rt-logo.svg",
                                         "https://rawtherapee.com/images/rt-logo-black.svg",
                                         "https://rawtherapee.com/images/rawtherapee-logo.svg"])],
    "everything-voidtools": [lambda s: direct(s, ["https://www.voidtools.com/images/everything.png",
                                                   "https://www.voidtools.com/favicon-256.png"])],
    "ocenaudio": [lambda s: direct(s, ["https://www.ocenaudio.com/images/ocenaudio.png",
                                       "https://www.ocenaudio.com/images/logo.png",
                                       "https://www.ocenaudio.com/favicon-256x256.png"])],
    "jdownloader-2": [lambda s: direct(s, ["https://jdownloader.org/assets/images/logo.png",
                                            "https://jdownloader.org/images/logo.png"])],
    "keepass": [lambda s: og_image(s, "https://sourceforge.net/projects/keepass/")],
    "putty": [lambda s: direct(s, ["https://commons.wikimedia.org/wiki/Special:FilePath/PuTTY%20icon.png?width=256",
                                    "https://commons.wikimedia.org/wiki/Special:FilePath/Putty%20icon.png?width=256"])],
}

for slug, jobs in JOBS.items():
    if slug != "rawtherapee" and (manifest.get(slug) or {}).get("file"):
        continue
    got = None
    for job in jobs:
        try:
            got = job(slug)
        except Exception as e:
            print(f"  {slug}: job error {e}", flush=True)
        if got:
            break
    if got:
        file, w, h, source, detail = got
        manifest[slug] = {"file": file, "source": source, "detail": f"swap2: {detail}",
                          "width": w, "height": h, "verified": True}
        print(f"SWAPPED {slug} <- {source} ({detail})", flush=True)
    else:
        print(f"still missing: {slug}", flush=True)

with open(MANIFEST_PATH, "w") as f:
    json.dump(manifest, f, indent=1, sort_keys=True)
total = sum(1 for r in manifest.values() if r["file"])
print(f"\ntotal {total}/{len(manifest)}")
