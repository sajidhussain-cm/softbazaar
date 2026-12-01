#!/usr/bin/env python3
"""SoftBazaar real-icon pipeline.

For every catalog entry, obtain the REAL product icon/logo and store it
locally in public/icons/<slug>.png (or .svg when the genuine logo is
vector). Source order (per the redesign brief):
  a) vendor site assets — apple-touch-icon / large icon links parsed from
     the vendor homepage (only >= 96px rasters accepted);
  b) Simple Icons brand glyphs (SVG);
  c) Wikimedia Commons official logos;
  d) the project's own GitHub repo / org avatar;
  e) Google favicon service at sz=128 (last resort before monogram).
Every accepted file is validated (real image, correct type, >= 96px for
rasters) and recorded in a manifest JSON.

Usage:
  python3 tests/fetch-icons.py --slugs slug1,slug2 --manifest-out catalog-parts/icon-manifest-a.json --sheet screenshots/icons-sheet-a.png
  python3 tests/fetch-icons.py --all --manifest-out catalog-parts/icon-manifest.json
"""
import argparse
import io
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.expanduser("~/workspace/softbazaar")
ICONS_DIR = os.path.join(ROOT, "public", "icons")
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"}

# ── Per-slug overrides ────────────────────────────────────────────────────
# Vendor page to mine for icons when the download host is not the brand site.
SITE_URL = {
    "vlc-media-player": "https://www.videolan.org/",
    "kodi": "https://kodi.tv/",
    "epic-games-launcher": "https://www.epicgames.com/",
    "intellij-idea-community": "https://www.jetbrains.com/idea/",
    "anytype": "https://anytype.io/",
    "mpc-hc": "https://mpc-hc.org/",
    "google-chrome": "https://www.google.com/chrome/",
    "microsoft-edge": "https://www.microsoft.com/en-us/edge",
    "android-studio": "https://developer.android.com/studio",
    "visual-studio-community": "https://visualstudio.microsoft.com/",
    "adobe-acrobat-reader": "https://www.adobe.com/acrobat/pdf-reader.html",
    "davinci-resolve": "https://www.blackmagicdesign.com/products/davinciresolve",
    "adwcleaner": "https://www.malwarebytes.com/adwcleaner",
    "recuva": "https://www.ccleaner.com/recuva",
    "cpu-z": "https://www.cpuid.com/softwares/cpu-z.html",
    "hwmonitor": "https://www.cpuid.com/softwares/hwmonitor.html",
    "treesize-free": "https://www.jam-software.com/treesize_free",
    "icecream-screen-recorder": "https://icecreamapps.com/Screen-Recorder/",
    "aomei-backupper-standard": "https://www.ubackup.com/",
    "google-drive-for-desktop": "https://www.google.com/drive/download/",
    "microsoft-teams": "https://www.microsoft.com/en-us/microsoft-teams/download-app",
    "microsoft-onedrive": "https://www.microsoft.com/en-us/microsoft-365/onedrive/download",
    "microsoft-onenote": "https://www.onenote.com/download",
    "itunes": "https://www.apple.com/itunes/",
    "evince": "https://apps.gnome.org/Evince/",
    "okular": "https://apps.kde.org/okular/",
}
# Slugs where the vendor root serves the *company* logo, not the product
# icon — try Simple Icons first instead.
SIMPLE_FIRST = {
    "microsoft-teams", "microsoft-onedrive", "microsoft-onenote",
    "itunes", "google-drive-for-desktop",
}
# Slugs where Wikimedia should be tried before Simple Icons (full-colour
# product logos exist on Commons; the simple glyph is monochrome).
WIKI_FIRST = {"google-chrome", "microsoft-edge", "vlc-media-player"}

WIKIMEDIA = {
    "google-chrome": ["Google Chrome icon (February 2022).svg", "Google Chrome icon (2011).svg", "Google Chrome logo (2011).svg"],
    "microsoft-edge": ["Microsoft Edge logo (2019).svg", "Microsoft Edge logo (2019).png", "Edge logo (2019).svg"],
    "vlc-media-player": ["VLC Icon.svg", "VLC media player icon.svg", "VLC icon.svg"],
    "gimp": ["GIMP icon.svg", "The GIMP icon - gnome.svg", "GIMP Icon.svg"],
    "libreoffice": ["LibreOffice icon.svg", "LibreOffice Icon.svg", "LibreOffice logo.svg"],
    "audacity": ["Audacity logo.svg", "Audacity icon.svg"],
    "google-drive-for-desktop": ["Google Drive icon (2020).svg", "Google Drive logo (2020-10-06).svg", "Google Drive icon (2014-2020).svg"],
    "7-zip": ["7-Zip icon.svg", "7-Zip logo.svg", "7z logo.svg"],
    "putty": ["PuTTY icon.svg", "PuTTY icon 256px.png"],
    "evince": ["GNOME Document Viewer icon (2021).svg", "Evince icon.svg", "GNOME Evince icon.svg"],
    "okular": ["Okular icon.svg", "Applications-okular.svg"],
    "clamwin": ["ClamWin icon.png", "ClamWin logo.png"],
    "itunes": ["ITunes logo.svg", "ITunes icon.svg"],
    "mozilla-firefox": ["Firefox logo (2019).svg", "Firefox Browser logo (2019).svg"],
    "mozilla-thunderbird": ["Thunderbird logo (2023).svg", "Mozilla Thunderbird logo.svg"],
    "filezilla-client": ["FileZilla icon.svg", "FileZilla logo.svg"],
    "wireshark": ["Wireshark icon.svg", "Wireshark logo.svg"],
    "kodi": ["Kodi icon.svg", "Kodi logo.svg"],
    "chromium": ["Chromium icon.svg", "Chromium logo.svg"],
    "davinci-resolve": ["DaVinci Resolve logo.svg", "DaVinci Resolve icon.svg"],
}

GITHUB_REPOS = {
    "mpc-be": "Aleksoid1978/MPC-BE",
    "mpc-hc": "clsid2/mpc-hc",
    "qmplay2": "zaps166/QMPlay2",
    "losslesscut": "mifi/lossless-cut",
    "vidcutter": "ozmartian/vidcutter",
    "mypaint": "mypaint/mypaint",
    "stirling-pdf": "Stirling-Tools/Stirling-PDF",
    "microsoft-powertoys": "microsoft/PowerToys",
    "peazip": "peazip/PeaZip",
    "xtreme-download-manager": "subhra74/xdm",
    "focuswriter": "gottcode/focuswriter",
}

SIMPLE_OVERRIDES = {
    "brave-browser": ["brave"], "google-chrome": ["googlechrome"],
    "microsoft-edge": ["microsoftedge"], "mozilla-firefox": ["firefox", "firefoxbrowser"],
    "tor-browser": ["torbrowser"], "visual-studio-code": ["visualstudiocode"],
    "notepad-plus-plus": ["notepadplusplus"], "obs-studio": ["obsstudio"],
    "adobe-acrobat-reader": ["adobeacrobatreader", "adobeacrobat"],
    "battle-net": ["battlenet"], "ea-app": ["ea"], "gog-galaxy": ["gogdotcom", "gog"],
    "vlc-media-player": ["vlcmediaplayer"], "microsoft-teams": ["microsoftteams"],
    "microsoft-onedrive": ["microsoftonedrive"], "microsoft-onenote": ["microsoftonenote"],
    "google-drive-for-desktop": ["googledrive"], "apache-openoffice": ["apacheopenoffice"],
    "intellij-idea-community": ["intellijidea"], "apache-netbeans": ["apachenetbeanside", "apachenetbeans"],
    "code-blocks": ["codeblocks"], "sumatrapdf": ["sumatrapdf"],
    "free-download-manager": ["freedownloadmanager"], "jdownloader-2": ["jdownloader"],
    "filezilla-client": ["filezilla"], "advanced-ip-scanner": ["advancedipscanner"],
    "everything-voidtools": ["everything"], "ccleaner-free": ["ccleaner"],
    "pdf-xchange-editor": ["pdfxchangeeditor"], "sejda-pdf-desktop": ["sejda"],
    "cakewalk-by-bandlab": ["cakewalk"], "superantispyware-free": ["superantispyware"],
    "avast-free-antivirus": ["avast"], "avg-antivirus-free": ["avg"],
    "bitdefender-antivirus-free": ["bitdefender"], "malwarebytes-free": ["malwarebytes"],
    "proton-pass": ["protonpass", "proton"], "balena-etcher": ["balenaetcher", "balena"],
    "epic-games-launcher": ["epicgames"], "ubisoft-connect": ["ubisoft"],
    "android-studio": ["androidstudio"], "visual-studio-community": ["visualstudio"],
    "screenpal": ["screenpal"], "streamlabs-desktop": ["streamlabs"],
    "debut-video-capture": ["debut"], "flashback-express": ["flashback"],
    "aomei-backupper-standard": ["aomei"], "mega-desktop-app": ["mega"],
    "pcloud-drive": ["pcloud"], "microsoft-powertoys": ["powertoys", "microsoftpowertoys"],
    "davinci-resolve": ["davinciresolve"], "capcut-desktop": ["capcut"],
    "vsdc-free-video-editor": ["vsdc"], "olive-video-editor": ["olive"],
    "winamp": ["winamp"], "plex": ["plex"], "kodi": ["kodi"],
    "spotify": ["spotify"], "discord": ["discord"], "slack": ["slack"],
    "telegram-desktop": ["telegram"], "zoom": ["zoom"], "steam": ["steam"],
    "signal-desktop": ["signal"], "mozilla-thunderbird": ["thunderbird"],
    "canva": ["canva"], "figma": ["figma"], "inkscape": ["inkscape"],
    "krita": ["krita"], "gimp": ["gimp"], "libreoffice": ["libreoffice"],
    "obsidian": ["obsidian"], "logseq": ["logseq"], "evernote": ["evernote"],
    "bitwarden": ["bitwarden"], "keepassxc": ["keepassxc"], "keepass": ["keepass"],
    "git": ["git"], "python": ["python"], "nodejs": ["nodejs"],
    "postman": ["postman"], "dropbox": ["dropbox"], "syncthing": ["syncthing"],
    "qbittorrent": ["qbittorrent"], "transmission": ["transmission"],
    "wireshark": ["wireshark"], "element": ["element"], "vscodium": ["vscodium"],
    "eclipse-ide": ["eclipseide"], "dbeaver-community": ["dbeaver"],
    "xampp": ["xampp"], "opera": ["opera"], "vivaldi": ["vivaldi"],
    "chromium": ["chromium"], "librewolf": ["librewolf"], "audacity": ["audacity"],
    "musescore": ["musescore"], "sharex": ["sharex"], "retroarch": ["retroarch"],
    "itunes": ["itunes"], "winmerge": ["winmerge"], "ventoy": ["ventoy"],
    "rufus": ["rufus"], "deluge": ["deluge"], "pidgin": ["pidgin"],
    "anytype": ["anytype"], "standard-notes": ["standardnotes"],
    "stirling-pdf": ["stirlingpdf"], "mypaint": ["mypaint"],
}


def fetch(url, timeout=14):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.headers.get_content_type(), r.read(3_000_000), r.geturl()


def save_raster(data, slug):
    """Validate a raster image; save as PNG >=96px. Returns (file, w, h) or None."""
    from PIL import Image
    try:
        img = Image.open(io.BytesIO(data))
        img.load()
    except Exception:
        return None
    if img.format not in ("PNG", "JPEG", "WEBP", "ICO", "GIF", "BMP"):
        return None
    w, h = img.size
    if min(w, h) < 96 or max(w, h) < 96:
        return None
    # Reject near-blank / single-colour placeholders.
    try:
        small = img.convert("RGB").resize((32, 32))
        if len(set(small.getdata())) < 3:
            return None
    except Exception:
        pass
    os.makedirs(ICONS_DIR, exist_ok=True)
    out = os.path.join(ICONS_DIR, f"{slug}.png")
    img.convert("RGBA").save(out, "PNG")
    return (f"/icons/{slug}.png", w, h)


def save_svg(data, slug):
    try:
        text = data.decode("utf-8", "strict")
    except Exception:
        return None
    if "<svg" not in text[:2000] or ("<path" not in text and "<circle" not in text and "<rect" not in text and "<g " not in text and "<polygon" not in text):
        return None
    os.makedirs(ICONS_DIR, exist_ok=True)
    out = os.path.join(ICONS_DIR, f"{slug}.svg")
    with open(out, "w", encoding="utf-8") as f:
        f.write(text)
    return (f"/icons/{slug}.svg", "svg", "svg")


def vendor_base(entry):
    if entry["slug"] in SITE_URL:
        return SITE_URL[entry["slug"]]
    host = urllib.parse.urlparse(entry["downloadUrl"]).hostname or ""
    if host == "github.com":
        return None
    return f"https://{host}/"


def try_vendor(entry):
    base = vendor_base(entry)
    if not base:
        return None
    slug = entry["slug"]
    candidates = []  # (url, kind)
    try:
        status, ctype, data, final = fetch(base)
        html = data.decode("utf-8", "ignore") if ctype and "html" in ctype else ""
    except Exception:
        html, final = "", base
    if html:
        for m in re.finditer(r'<link[^>]+>', html, re.I):
            tag = m.group(0)
            rel = (re.search(r'rel=["\']([^"\']+)', tag, re.I) or [None, ""])[1].lower()
            href = (re.search(r'href=["\']([^"\']+)', tag, re.I) or [None, ""])[1]
            if not href:
                continue
            sizes = (re.search(r'sizes=["\'](\d+)x\d+', tag, re.I) or [None, "0"])[1]
            typ = (re.search(r'type=["\']([^"\']+)', tag, re.I) or [None, ""])[1].lower()
            url = urllib.parse.urljoin(final, href)
            if "apple-touch-icon" in rel:
                candidates.append((int(sizes or 180), url, "svg" if "svg" in typ else "raster"))
            elif rel.strip() == "icon" and ("svg" in typ or href.lower().endswith(".svg")):
                candidates.append((999, url, "svg"))
            elif rel.strip() == "icon" and int(sizes or 0) >= 96:
                candidates.append((int(sizes), url, "raster"))
        candidates.sort(key=lambda c: -c[0])
    for _, url, kind in candidates[:4]:
        try:
            _, _, data, _ = fetch(url)
            got = save_svg(data, slug) if kind == "svg" else save_raster(data, slug)
            if got:
                return got + ("vendor", url)
        except Exception:
            continue
    # Well-known direct paths.
    for path in ("apple-touch-icon.png", "apple-touch-icon-180x180.png",
                 "apple-touch-icon-152x152.png", "apple-touch-icon-120x120.png"):
        try:
            _, _, data, _ = fetch(urllib.parse.urljoin(base, "/" + path))
            got = save_raster(data, slug)
            if got:
                return got + ("vendor", path)
        except Exception:
            continue
    return None


def simple_candidates(slug):
    if slug in SIMPLE_OVERRIDES:
        return SIMPLE_OVERRIDES[slug]
    nodash = slug.replace("-", "")
    words = slug.split("-")
    cands = [nodash]
    if len(words) > 1:
        cands.append("".join(words[1:]))
        cands.append("".join(words[:-1]))
        cands.append(words[0])
    return list(dict.fromkeys(cands))


def try_simple(entry):
    slug = entry["slug"]
    for cand in simple_candidates(slug):
        try:
            _, _, data, _ = fetch(f"https://cdn.simpleicons.org/{cand}")
            got = save_svg(data, slug)
            if got:
                return got + ("simple-icons", cand)
        except Exception:
            continue
    return None


def try_wikimedia(entry):
    slug = entry["slug"]
    for fname in WIKIMEDIA.get(slug, []):
        url = "https://commons.wikimedia.org/wiki/Special:FilePath/" + urllib.parse.quote(fname) + "?width=256"
        try:
            _, _, data, _ = fetch(url)
            got = save_raster(data, slug)
            if got:
                return got + ("wikimedia", fname)
        except Exception:
            continue
    return None


def try_github(entry):
    slug = entry["slug"]
    repo = GITHUB_REPOS.get(slug)
    if not repo:
        m = re.search(r"github\.com/([^/]+/[^/]+)", entry["downloadUrl"])
        if m:
            repo = m.group(1)
    if not repo:
        return None
    owner = repo.split("/")[0]
    # Repo asset guesses first (product icon, not a person's avatar).
    for path in ("icon.png", "logo.png", "assets/icon.png", "assets/logo.png",
                 ".github/logo.png", "docs/logo.png", "src/icon.png",
                 "resources/icon.png", "icons/icon.png", "logo.svg", "icon.svg"):
        url = f"https://raw.githubusercontent.com/{repo}/HEAD/{path}"
        try:
            _, _, data, _ = fetch(url)
            got = save_svg(data, slug) if path.endswith(".svg") else save_raster(data, slug)
            if got:
                return got + ("github-repo", path)
        except Exception:
            continue
    # Org / owner avatar (project orgs usually carry the product logo).
    try:
        _, _, data, _ = fetch(f"https://github.com/{owner}.png?size=256")
        got = save_raster(data, slug)
        if got:
            return got + ("github-avatar", owner)
    except Exception:
        pass
    return None


def try_google_favicon(entry):
    base = vendor_base(entry)
    if not base:
        return None
    host = urllib.parse.urlparse(base).hostname
    try:
        _, _, data, _ = fetch(f"https://www.google.com/s2/favicons?domain={host}&sz=128")
        got = save_raster(data, entry["slug"])
        if got:
            return got + ("google-favicon", host)
    except Exception:
        pass
    return None


def process(entry):
    slug = entry["slug"]
    if slug in SIMPLE_FIRST:
        order = [try_simple, try_vendor, try_wikimedia, try_github, try_google_favicon]
    elif slug in WIKI_FIRST:
        order = [try_wikimedia, try_vendor, try_simple, try_github, try_google_favicon]
    else:
        order = [try_vendor, try_simple, try_wikimedia, try_github, try_google_favicon]
    attempts = []
    for fn in order:
        try:
            got = fn(entry)
        except Exception as e:  # never let one strategy kill the run
            attempts.append(f"{fn.__name__}: error {e}")
            continue
        if got:
            file, w, h, source, detail = got
            return slug, {"file": file, "source": source, "detail": detail,
                          "width": w, "height": h, "verified": True}
        attempts.append(fn.__name__)
    return slug, {"file": None, "source": None, "detail": "; ".join(attempts),
                  "width": None, "height": None, "verified": False}


def make_sheet(manifest, slugs, out_path, title):
    """Contact sheet via headless Chromium — renders SVG + PNG exactly as
    the site will. Icons that failed show as MONOGRAM FALLBACK cells."""
    sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
    from playwright.sync_api import sync_playwright
    cells = []
    for slug in slugs:
        rec = manifest.get(slug) or {}
        if rec.get("file"):
            img = f'<img src="file://{ICONS_DIR}/{os.path.basename(rec["file"])}" style="width:72px;height:72px;object-fit:contain">'
            src = rec.get("source", "")
        else:
            img = '<div style="width:72px;height:72px;background:#f04e12;border-radius:16px;color:#fff;display:flex;align-items:center;justify-content:center;font:700 22px sans-serif">?</div>'
            src = "FALLBACK"
        cells.append(f'<div style="width:120px;text-align:center;padding:10px 4px;border:1px solid #ddd;background:#fff">'
                     f'<div style="height:76px;display:flex;align-items:center;justify-content:center">{img}</div>'
                     f'<div style="font:600 10px sans-serif;word-break:break-all">{slug}</div>'
                     f'<div style="font:9px sans-serif;color:#888">{src}</div></div>')
    html = (f'<html><body style="margin:0;background:#f4f1ec;font-family:sans-serif">'
            f'<h2 style="padding:12px">{title} — {len(slugs)} titles</h2>'
            f'<div style="display:flex;flex-wrap:wrap;gap:6px;padding:6px">{"".join(cells)}</div></body></html>')
    tmp = out_path + ".html"
    with open(tmp, "w") as f:
        f.write(html)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page(viewport={"width": 1120, "height": 1000}, device_scale_factor=1)
        pg.goto("file://" + tmp)
        pg.wait_for_timeout(1200)
        pg.screenshot(path=out_path, full_page=True)
        b.close()
    os.remove(tmp)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slugs", default="")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--manifest-out", required=True)
    ap.add_argument("--sheet", default="")
    ap.add_argument("--sheet-title", default="Icons")
    args = ap.parse_args()

    catalog = json.load(open(os.path.join(ROOT, "lib/catalog-data.json")))
    if args.all:
        entries = catalog
    else:
        wanted = set(args.slugs.split(","))
        entries = [e for e in catalog if e["slug"] in wanted]
    print(f"processing {len(entries)} entries", flush=True)
    manifest = {}
    with ThreadPoolExecutor(max_workers=10) as ex:
        for slug, rec in ex.map(process, entries):
            manifest[slug] = rec
            print(("OK  " if rec["file"] else "MISS") + f" {slug} <- {rec['source']}", flush=True)
    out = os.path.join(ROOT, args.manifest_out)
    with open(out, "w") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    got = sum(1 for r in manifest.values() if r["file"])
    print(f"\n{got}/{len(manifest)} icons obtained")
    if args.sheet:
        make_sheet(manifest, [e["slug"] for e in entries],
                   os.path.join(ROOT, args.sheet), args.sheet_title)
        print("sheet written:", args.sheet)


if __name__ == "__main__":
    main()
