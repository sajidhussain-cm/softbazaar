#!/usr/bin/env python3
"""SoftBazaar icon fix pass — second attempt for titles the main pipeline
missed. Strategies, in order:
  1) Simple Icons via the jsDelivr npm package (the cdn.simpleicons.org
     endpoint 404s on brands the package still ships, e.g. slack, nodejs);
  2) GitHub org avatar / repo assets for open-source titles whose download
     URL is not on GitHub (darktable, musescore, mixxx, ...);
  3) Wikimedia Commons *search* ("<name> icon logo", File namespace);
  4) vendor-site scrape: favicon.svg and logo/icon <img> assets on the
     product's own page.
Reuses validation/saving from tests/fetch-icons.py so standards match.
Usage: python3 tests/fix-icons.py --manifest-in catalog-parts/icon-manifest-a.json,catalog-parts/icon-manifest-b.json --manifest-out catalog-parts/icon-manifest.json
"""
import argparse
import importlib.util
import json
import os
import re
import urllib.parse

ROOT = os.path.expanduser("~/workspace/softbazaar")
spec = importlib.util.spec_from_file_location("fi", os.path.join(ROOT, "tests/fetch-icons.py"))
fi = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fi)

EXTRA_GITHUB = {
    "darktable": "darktable-org/darktable",
    "musescore": "musescore/MuseScore",
    "mixxx": "mixxxdj/mixxx",
    "tenacity": "tenacityteam/tenacity",
    "sumatrapdf": "sumatrapdfreader/sumatrapdf",
    "openshot-video-editor": "OpenShot/openshot-qt",
    "pcsx2": "PCSX2/pcsx2",
    "ventoy": "ventoy/Ventoy",
    "windirstat": "windirstat/windirstat",
    "veracrypt": "veracrypt/VeraCrypt",
    "rawtherapee": "Beep6581/RawTherapee",
    "mame": "mamedev/mame",
    "keepassxc": "keepassxreboot/keepassxc",
}


def try_jsdelivr_simple(entry):
    slug = entry["slug"]
    for cand in fi.simple_candidates(slug):
        try:
            _, _, data, _ = fi.fetch(f"https://cdn.jsdelivr.net/npm/simple-icons/icons/{cand}.svg")
            got = fi.save_svg(data, slug)
            if got:
                return got + ("simple-icons", f"jsdelivr:{cand}")
        except Exception:
            continue
    return None


def try_github_extra(entry):
    slug = entry["slug"]
    repo = EXTRA_GITHUB.get(slug)
    if not repo:
        return None
    owner = repo.split("/")[0]
    try:
        _, _, data, _ = fi.fetch(f"https://github.com/{owner}.png?size=256")
        got = fi.save_raster(data, slug)
        if got:
            return got + ("github-avatar", owner)
    except Exception:
        pass
    fi.GITHUB_REPOS[slug] = repo
    return fi.try_github(entry)


def try_commons_search(entry):
    slug = entry["slug"]
    name = entry["name"]
    token = re.sub(r"[^a-z0-9]", "", name.lower().split()[0])
    query = urllib.parse.quote(f"{name} icon logo")
    api = f"https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srsearch={query}&srnamespace=6&srlimit=10"
    try:
        _, _, data, _ = fi.fetch(api)
        results = json.loads(data)["query"]["search"]
    except Exception:
        return None
    def score(title):
        t = title.lower()
        s = 0
        if token and token in t.replace(" ", ""):
            s += 3
        if "icon" in t:
            s += 2
        if "logo" in t:
            s += 1
        if any(bad in t for bad in ("screenshot", "map", "photo", "diagram", "window")):
            s -= 5
        return -s
    titles = sorted((r["title"] for r in results), key=score)
    for title in titles[:5]:
        fname = title.split(":", 1)[1]
        url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(fname) + "?width=256"
        try:
            _, _, data, _ = fi.fetch(url)
            got = fi.save_raster(data, slug)
            if got:
                return got + ("wikimedia-search", fname)
        except Exception:
            continue
    return None


def try_vendor_scrape(entry):
    slug = entry["slug"]
    base = fi.vendor_base(entry)
    if not base:
        return None
    # favicon.svg on the vendor host (modern product sites).
    for path in ("favicon.svg", "favicon-256x256.png", "favicon-192x192.png"):
        try:
            _, _, data, _ = fi.fetch(urllib.parse.urljoin(base, "/" + path))
            got = fi.save_svg(data, slug) if path.endswith(".svg") else fi.save_raster(data, slug)
            if got:
                return got + ("vendor", path)
        except Exception:
            continue
    # Logo/icon images referenced by the page itself.
    try:
        _, ctype, data, final = fi.fetch(base)
        html = data.decode("utf-8", "ignore") if ctype and "html" in ctype else ""
    except Exception:
        return None
    imgs = []
    for m in re.finditer(r'<img[^>]+>', html, re.I):
        tag = m.group(0)
        src = (re.search(r'src=["\']([^"\']+)', tag, re.I) or [None, ""])[1]
        alt = (re.search(r'alt=["\']([^"\']*)', tag, re.I) or [None, ""])[1]
        if src and re.search(r'logo|icon', src + " " + alt, re.I):
            imgs.append(urllib.parse.urljoin(final, src))
    for url in imgs[:5]:
        try:
            _, _, data, _ = fi.fetch(url)
            got = fi.save_svg(data, slug) if url.lower().endswith(".svg") else fi.save_raster(data, slug)
            if got:
                return got + ("vendor", url)
        except Exception:
            continue
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest-in", required=True)
    ap.add_argument("--manifest-out", required=True)
    args = ap.parse_args()

    manifest = {}
    for path in args.manifest_in.split(","):
        manifest.update(json.load(open(os.path.join(ROOT, path))))
    catalog = {e["slug"]: e for e in json.load(open(os.path.join(ROOT, "lib/catalog-data.json")))}
    misses = [s for s, r in sorted(manifest.items()) if not r.get("file")]
    print(f"fix pass over {len(misses)} misses", flush=True)
    fixed = 0
    for slug in misses:
        entry = catalog[slug]
        got = None
        for fn in (try_jsdelivr_simple, try_github_extra, try_commons_search, try_vendor_scrape):
            try:
                got = fn(entry)
            except Exception as e:
                print(f"  {slug}: {fn.__name__} error {e}", flush=True)
            if got:
                break
        if got:
            file, w, h, source, detail = got
            manifest[slug] = {"file": file, "source": source, "detail": f"fix-pass: {detail}",
                              "width": w, "height": h, "verified": True}
            fixed += 1
            print(f"FIXED {slug} <- {source} ({detail})", flush=True)
        else:
            print(f"still missing: {slug}", flush=True)
    with open(os.path.join(ROOT, args.manifest_out), "w") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    total = sum(1 for r in manifest.values() if r["file"])
    print(f"\nfixed {fixed}; total now {total}/{len(manifest)}")


if __name__ == "__main__":
    main()
