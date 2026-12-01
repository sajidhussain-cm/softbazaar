#!/usr/bin/env python3
"""SoftBazaar icon swap pass — replaces icons rejected in the visual
review (wrong product, personal avatars/photos, company logos, invisible
glyphs) and takes one more targeted run at the remaining misses.

Per-slug jobs with hand-aimed strategies. If a job fails and the current
icon was wrong, the icon is REMOVED (designed monogram fallback) — a wrong
logo is worse than an honest placeholder. Borderline vendor marks
(aomei, debut) are kept if nothing better turns up.
"""
import importlib.util
import io
import json
import os
import re
import urllib.parse

from PIL import Image

ROOT = os.path.expanduser("~/workspace/softbazaar")


def load_mod(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


fi = load_mod("fi", os.path.join(ROOT, "tests/fetch-icons.py"))
fx = load_mod("fx", os.path.join(ROOT, "tests/fix-icons.py"))
CATALOG = {e["slug"]: e for e in json.load(open(os.path.join(ROOT, "lib/catalog-data.json")))}
MANIFEST_PATH = os.path.join(ROOT, "catalog-parts/icon-manifest.json")
manifest = json.load(open(MANIFEST_PATH))


# ── extra savers ────────────────────────────────────────────────────
def save_raster_padded(data, slug):
    """Like fi.save_raster but tolerates wide logos: pads to a square
    white canvas instead of rejecting on aspect."""
    try:
        im = Image.open(io.BytesIO(data))
        if im.format not in ("PNG", "JPEG", "WEBP", "GIF", "BMP", "ICO"):
            return None
        im = im.convert("RGBA")
        w, h = im.size
        if max(w, h) < 96 or min(w, h) < 40:
            return None
        side = max(w, h)
        canvas = Image.new("RGBA", (side, side), (255, 255, 255, 255))
        canvas.paste(im, ((side - w) // 2, (side - h) // 2), im)
        path = os.path.join(ROOT, "public/icons", slug + ".png")
        canvas.save(path)
        return (f"/icons/{slug}.png", side, side)
    except Exception:
        return None


def save_ico_largest(data, slug):
    try:
        im = Image.open(io.BytesIO(data))
        if im.format != "ICO":
            return None
        sizes = im.ico.sizes()
        if not sizes:
            return None
        best = max(sizes)
        if best[0] < 96:
            return None
        im.size = best
        frame = im.convert("RGBA")
        path = os.path.join(ROOT, "public/icons", slug + ".png")
        frame.save(path)
        return (f"/icons/{slug}.png", best[0], best[1])
    except Exception:
        return None


def colored_simple(cand, hexcolor):
    def job(entry):
        slug = entry["slug"]
        try:
            _, _, data, _ = fi.fetch(f"https://cdn.jsdelivr.net/npm/simple-icons/icons/{cand}.svg")
            text = data.decode("utf-8", "ignore")
            if "<svg" not in text[:2000]:
                return None
            if "fill=" not in text.split(">", 1)[0]:
                text = text.replace("<svg", f'<svg fill="{hexcolor}"', 1)
            got = fi.save_svg(text.encode(), slug)
            return got + ("simple-icons", f"jsdelivr:{cand} colored {hexcolor}") if got else None
        except Exception:
            return None
    return job


def raw_paths(repo, paths, svg_ok=True):
    def job(entry):
        slug = entry["slug"]
        for p in paths:
            try:
                _, _, data, _ = fi.fetch(f"https://raw.githubusercontent.com/{repo}/HEAD/{p}")
                got = fi.save_svg(data, slug) if (svg_ok and p.endswith(".svg")) else fi.save_raster(data, slug)
                if got:
                    return got + ("github-raw", f"{repo}/{p}")
            except Exception:
                continue
        return None
    return job


def scrape_imgs(page_url, needle, padded=False):
    def job(entry):
        slug = entry["slug"]
        try:
            _, ctype, data, final = fi.fetch(page_url)
            html = data.decode("utf-8", "ignore") if ctype and "html" in ctype else ""
        except Exception:
            return None
        srcs = []
        for m in re.finditer(r'<img[^>]+>', html, re.I):
            src = (re.search(r'src=["\']([^"\']+)', m.group(0), re.I) or [None, ""])[1]
            if src and needle.lower() in src.lower():
                srcs.append(urllib.parse.urljoin(final, src))
        for url in srcs[:6]:
            try:
                _, _, data, _ = fi.fetch(url)
                if url.lower().split("?")[0].endswith(".svg"):
                    got = fi.save_svg(data, slug)
                elif padded:
                    got = save_raster_padded(data, slug)
                else:
                    got = fi.save_raster(data, slug)
                if got:
                    return got + ("vendor-scrape", url)
            except Exception:
                continue
        return None
    return job


def direct_urls(urls, kind="raster"):
    def job(entry):
        slug = entry["slug"]
        for url in urls:
            try:
                _, _, data, _ = fi.fetch(url)
                if kind == "svg" or url.lower().split("?")[0].endswith(".svg"):
                    got = fi.save_svg(data, slug)
                elif kind == "ico":
                    got = save_ico_largest(data, slug)
                elif kind == "padded":
                    got = save_raster_padded(data, slug)
                else:
                    got = fi.save_raster(data, slug)
                if got:
                    return got + ("direct", url)
            except Exception:
                continue
        return None
    return job


def playstore_icon(package):
    def job(entry):
        slug = entry["slug"]
        try:
            _, _, data, _ = fi.fetch(f"https://play.google.com/store/apps/details?id={package}&hl=en_US&gl=US")
            html = data.decode("utf-8", "ignore")
            urls = re.findall(r'https://play-lh\.googleusercontent\.com/[A-Za-z0-9_\-]{20,}[^"\'\\ ]*', html)
            for url in urls[:4]:
                url = re.sub(r'=w\d+(-h\d+)?(-rw)?$', '=w512', url)
                if "=" not in url:
                    url += "=w512"
                try:
                    _, _, img, _ = fi.fetch(url)
                    got = fi.save_raster(img, slug)
                    if got:
                        return got + ("google-play", package)
                except Exception:
                    continue
        except Exception:
            return None
        return None
    return job


def commons(entry):
    return fx.try_commons_search(entry)


# slug -> (jobs, keep_if_fail)
JOBS = {
    # rejected: wrong product / avatar / company mark
    "mozilla-firefox": ([direct_urls(["https://commons.wikimedia.org/wiki/Special:FilePath/Firefox%20logo%20(2019).svg?width=256"], "svg"),
                         colored_simple("firefox", "#FF7139")], False),
    "signal-desktop": ([colored_simple("signal", "#3A76F0")], False),
    "microsoft-teams": ([colored_simple("microsoftteams", "#4B53BC")], False),
    "microsoft-onedrive": ([colored_simple("microsoftonedrive", "#0364B8")], False),
    "visual-studio-community": ([colored_simple("visualstudio", "#5C2D91")], False),
    "android-studio": ([colored_simple("androidstudio", "#3DDC84")], False),
    "davinci-resolve": ([colored_simple("davinciresolve", "#16130E")], False),
    "microsoft-powertoys": ([raw_paths("microsoft/PowerToys", ["assets/PowerToys.png", "assets/icons/PowerToys.png", "src/common/assets/PowerToys.png", "doc/images/logo.png", "assets/logo.png"])], False),
    "cpu-z": ([scrape_imgs("https://www.cpuid.com/softwares/cpu-z.html", "cpu-z"),
               scrape_imgs("https://www.cpuid.com/softwares/cpu-z.html", "cpuz")], False),
    "hwmonitor": ([scrape_imgs("https://www.cpuid.com/softwares/hwmonitor.html", "hwmonitor")], False),
    "recuva": ([scrape_imgs("https://www.ccleaner.com/recuva", "recuva")], False),
    "winscp": ([scrape_imgs("https://winscp.net/eng/index.php", "winscp"),
                scrape_imgs("https://winscp.net/", "logo")], False),
    "treesize-free": ([scrape_imgs("https://www.jam-software.com/treesize_free", "treesize"),
                       scrape_imgs("https://www.jam-software.com/treesize", "treesize")], False),
    "krita": ([commons], False),
    "okular": ([commons, direct_urls(["https://commons.wikimedia.org/wiki/Special:FilePath/Applications-okular.svg?width=256"], "svg")], False),
    "calligra-suite": ([commons], False),
    "evince": ([commons], False),
    "focuswriter": ([commons, raw_paths("gottcode/focuswriter", ["icons/focuswriter.png", "src/icons/focuswriter.png", "resources/focuswriter.png", "icons/hicolor/256x256/apps/focuswriter.png"])], False),
    "qmplay2": ([commons, raw_paths("zaps166/QMPlay2", ["src/gui/Icons/QMPlay2.svg", "Icons/QMPlay2.svg", "icons/QMPlay2.svg", "src/icons/qmplay2.png"])], False),
    "losslesscut": ([raw_paths("mifi/lossless-cut", ["build/icon.png", "public/logo.png", "public/icon.png", "assets/icon.png", "icon.png", "resources/icon.png"]),
                     scrape_imgs("https://mifi.no/losslesscut/", "lossless")], False),
    "vidcutter": ([commons, raw_paths("ozmartian/vidcutter", ["src/resources/images/vidcutter.png", "resources/vidcutter.png", "icons/vidcutter.png", "vidcutter.png", "src/images/vidcutter.png"])], False),
    "rawtherapee": ([scrape_imgs("https://rawtherapee.com/", "logo"),
                     raw_paths("Beep6581/RawTherapee", ["rtdata/images/rt-logo.svg", "rtgui/icons/rt-logo.png", "images/rt-logo.png", "rtdata/images/rawtherapee.png"])], False),
    # borderline vendor marks — replace only with something better
    "aomei-backupper-standard": ([scrape_imgs("https://www.ubackup.com/free-backup-software.html", "backupper")], True),
    "debut-video-capture": ([scrape_imgs("https://www.nchsoftware.com/capture/index.html", "debut")], True),
    # remaining misses
    "ventoy": ([scrape_imgs("https://www.ventoy.net/en/index.html", "ventoy"),
                direct_urls(["https://github.com/ventoy.png?size=256"])], False),
    "rufus": ([scrape_imgs("https://rufus.ie/en/", "rufus"), scrape_imgs("https://rufus.ie/", "rufus"),
               direct_urls(["https://rufus.ie/images/rufus.png", "https://rufus.ie/pics/rufus.png"])], False),
    "putty": ([commons], False),
    "keepass": ([commons, direct_urls(["https://keepass.info/images/keepass_256.png", "https://keepass.info/images/kp_256.png", "https://keepass.info/favicon.ico"], "ico")], False),
    "kmplayer": ([playstore_icon("com.kmplayer"), scrape_imgs("https://www.kmplayer.com/", "logo", padded=True)], False),
    "capcut-desktop": ([playstore_icon("com.lemon.lvoverseas")], False),
    "battle-net": ([direct_urls(["https://www.battle.net/apple-touch-icon.png", "https://www.blizzard.com/apple-touch-icon.png", "https://www.battle.net/favicon.ico"], "ico")], False),
    "cakewalk-by-bandlab": ([scrape_imgs("https://www.bandlab.com/products/cakewalk", "cakewalk")], False),
    "camstudio": ([scrape_imgs("https://camstudio.org/", "logo", padded=True), scrape_imgs("https://camstudio.org/", "camstudio", padded=True)], False),
    "cobian-reflector": ([scrape_imgs("https://www.cobiansoft.com/", "cobian", padded=True), scrape_imgs("https://www.cobiansoft.com/", "logo", padded=True)], False),
    "everything-voidtools": ([scrape_imgs("https://www.voidtools.com/", "everything"), scrape_imgs("https://www.voidtools.com/", "logo")], False),
    "freefilesync": ([scrape_imgs("https://freefilesync.org/", "freefilesync"), scrape_imgs("https://freefilesync.org/", "logo")], False),
    "irfanview": ([scrape_imgs("https://www.irfanview.com/", "logo", padded=True), scrape_imgs("https://www.irfanview.com/", "irfan", padded=True)], False),
    "jdownloader-2": ([direct_urls(["https://jdownloader.org/favicon.ico", "https://my.jdownloader.org/favicon.ico"], "ico"),
                       scrape_imgs("https://jdownloader.org/", "logo")], False),
    "mailspring": ([direct_urls(["https://www.getmailspring.com/favicon.svg", "https://getmailspring.com/favicon.svg"], "svg"),
                    raw_paths("Foundry376/Mailspring", ["app/static/icon.png", "build/icon.png", "app/build/icon.png", "static/images/icon.png", "app/static/images/mailspring.png"])], False),
    "ocenaudio": ([scrape_imgs("https://www.ocenaudio.com/", "ocenaudio"), scrape_imgs("https://www.ocenaudio.com/", "logo")], False),
}


def main():
    changed, removed, kept = [], [], []
    for slug, (jobs, keep) in JOBS.items():
        entry = CATALOG[slug]
        old = manifest.get(slug) or {}
        got = None
        for job in jobs:
            try:
                got = job(entry)
            except Exception as e:
                print(f"  {slug}: job error {e}", flush=True)
            if got:
                break
        if got:
            file, w, h, source, detail = got
            manifest[slug] = {"file": file, "source": source, "detail": f"swap-pass: {detail}",
                              "width": w, "height": h, "verified": True}
            changed.append(slug)
            print(f"SWAPPED {slug} <- {source} ({detail})", flush=True)
        elif keep and old.get("file"):
            kept.append(slug)
            print(f"kept vendor mark: {slug}", flush=True)
        elif old.get("file"):
            # wrong icon, nothing better found -> remove to the monogram
            try:
                os.remove(os.path.join(ROOT, "public", old["file"].lstrip("/")))
            except OSError:
                pass
            manifest[slug] = {"file": None, "source": None,
                              "detail": "rejected in visual review; no genuine icon obtainable",
                              "width": None, "height": None, "verified": False}
            removed.append(slug)
            print(f"REMOVED wrong icon: {slug}", flush=True)
        else:
            print(f"still missing: {slug}", flush=True)
    with open(MANIFEST_PATH, "w") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    total = sum(1 for r in manifest.values() if r["file"])
    print(f"\nswapped {len(changed)}, removed {len(removed)}, kept {len(kept)}; total {total}/{len(manifest)}")


if __name__ == "__main__":
    main()
