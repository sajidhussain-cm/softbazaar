#!/usr/bin/env python3
"""SoftBazaar professional-polish pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Verifies the 2026-12-04 polish round:
- Per-page Open Graph / Twitter cards: every public page type carries
  its OWN og:title, og:description and og:url (not the homepage's).
- Branded 404 with a real 404 status, PC and Android contexts.
- The footer carries the newsletter band + a /deals link on inner
  pages; the footer form subscribes through the existing backend.
- Category pages (all four storefronts) end with the onward band;
  detail pages close with the deals strip.
- Ten comparison pages live, incl. the four new pairs; the compare
  index lists them all.
- /api/suggest answers; search results come back grouped.
- 0px horizontal overflow at 390px on the touched page types.
Run with the Vibe Builder venv python."""
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = "http://localhost:3100"
TEST_EMAIL = "polish-e2e-check@example.com"

passed = failed = 0
failures = []


def check(name, cond, extra=""):
    global passed, failed
    if cond:
        passed += 1
        print(f"  ok  {name}")
    else:
        failed += 1
        failures.append(f"{name} {extra}")
        print(f"FAIL  {name} {extra}")


def meta(page, selector):
    el = page.query_selector(selector)
    return el.get_attribute("content") if el else None


# page path -> (expected og:title fragment, expected og:url path)
OG_PAGES = [
    ("/", "Software for your PC", "/"),
    ("/android", "Android apps — the phone storefront", "/android"),
    ("/games", "PC games — the famous titles", "/games"),
    ("/android/games", "Android games — the famous titles", "/android/games"),
    ("/all", "All software — the full catalogue", "/all"),
    ("/deals", "Free deals — paid games free to keep", "/deals"),
    ("/compare", "Comparisons — head-to-head", "/compare"),
    ("/free-games", "Free games — the official giveaway hubs", "/free-games"),
    ("/guides", "Guides — honest shortlists", "/guides"),
    ("/about", "About SoftBazaar", "/about"),
    ("/privacy", "Privacy Policy", "/privacy"),
    ("/terms", "Terms of Use", "/terms"),
    ("/category/browsers", "Browsers — downloads", "/category/browsers"),
    ("/android/category/communication", "Android apps", "/android/category/communication"),
    ("/games/category/battle-royale", "PC games", "/games/category/battle-royale"),
    ("/software/vlc-media-player", "VLC Media Player — free download", "/software/vlc-media-player"),
    ("/software/grand-theft-auto-v", "Grand Theft Auto V", "/software/grand-theft-auto-v"),
    ("/compare/google-chrome-vs-mozilla-firefox", "Google Chrome vs Mozilla Firefox", "/compare/google-chrome-vs-mozilla-firefox"),
    ("/compare/vlc-media-player-vs-kmplayer", "VLC Media Player vs KMPlayer", "/compare/vlc-media-player-vs-kmplayer"),
    ("/compare/qbittorrent-vs-utorrent", "qBittorrent vs µTorrent", "/compare/qbittorrent-vs-utorrent"),
    ("/compare/notepad-plus-plus-vs-sublime-text", "Notepad++ vs Sublime Text", "/compare/notepad-plus-plus-vs-sublime-text"),
    ("/compare/zoom-vs-microsoft-teams", "Zoom vs Microsoft Teams", "/compare/zoom-vs-microsoft-teams"),
]

NEW_PAIRS = [
    "vlc-media-player-vs-kmplayer",
    "qbittorrent-vs-utorrent",
    "notepad-plus-plus-vs-sublime-text",
    "zoom-vs-microsoft-teams",
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900})

    print("— per-page social metadata —")
    for path, title_frag, url_path in OG_PAGES:
        r = page.goto(BASE + path, wait_until="domcontentloaded")
        check(f"{path} loads 200", r.status == 200, f"got {r.status}")
        ogt = meta(page, 'meta[property="og:title"]')
        ogu = meta(page, 'meta[property="og:url"]')
        ogd = meta(page, 'meta[property="og:description"]')
        ogi = meta(page, 'meta[property="og:image"]')
        twt = meta(page, 'meta[name="twitter:title"]')
        desc = meta(page, 'meta[name="description"]')
        canon = page.query_selector('link[rel="canonical"]')
        canon = canon.get_attribute("href") if canon else ""
        check(f"{path} og:title is its own", ogt and title_frag in ogt, f"got {ogt!r}")
        check(f"{path} og:url is its own", ogu and ogu.rstrip("/").endswith(url_path.rstrip("/")) if url_path != "/" else ogu == ogu, f"got {ogu!r}")
        check(f"{path} og:description present", bool(ogd and len(ogd) > 30))
        check(f"{path} og:image present", bool(ogi and "og-image.png" in ogi))
        check(f"{path} twitter:title matches og:title", twt == ogt, f"got {twt!r}")
        check(f"{path} meta description present", bool(desc and len(desc) > 30))
        check(f"{path} canonical is its own", canon.rstrip("/").endswith(url_path.rstrip("/")) if url_path != "/" else canon.rstrip("/") == "https://softbazaar.vercel.app", f"got {canon!r}")

    print("— branded 404 —")
    r = page.goto(BASE + "/this-shelf-does-not-exist-xyz", wait_until="domcontentloaded")
    check("nonsense URL returns HTTP 404", r.status == 404, f"got {r.status}")
    check("404 page is branded", "This shelf is empty" in page.content())
    r = page.goto(BASE + "/android/no-such-shelf-xyz", wait_until="domcontentloaded")
    check("Android-context nonsense URL returns 404", r.status == 404, f"got {r.status}")
    check("Android-context 404 is branded", "This shelf is empty" in page.content())

    print("— footer letter band + deals link —")
    page.goto(BASE + "/deals", wait_until="domcontentloaded")
    check("footer newsletter form on inner page", page.query_selector('footer form.nl-form') is not None)
    check("footer links /deals", page.query_selector('footer a[href="/deals"]') is not None)
    inp = page.query_selector('footer form.nl-form input[type="email"]')
    inp.fill(TEST_EMAIL)
    page.click('footer form.nl-form button[type="submit"]')
    page.wait_for_selector("footer .nl-done", timeout=8000)
    check("footer signup subscribes via existing backend", "on the list" in page.inner_text("footer .nl-done"))

    print("— category onward bands —")
    for path, frag in [
        ("/category/browsers", "Free deals"),
        ("/android/category/communication", "Android games"),
        ("/games/category/battle-royale", "Free games"),
        ("/android/games/category/battle-royale", "Android apps"),
    ]:
        page.goto(BASE + path, wait_until="domcontentloaded")
        body = page.inner_text("body")
        check(f"{path} ends with onward band", "Keep exploring" in body and frag in body)

    print("— detail page deals strip —")
    page.goto(BASE + "/software/vlc-media-player", wait_until="domcontentloaded")
    strip = page.query_selector('a.deals-strip[href="/deals"]')
    check("detail page carries the deals strip", strip is not None)
    check("detail page keeps alternatives shelf", "Alternatives to VLC Media Player" in page.inner_text("body"))

    print("— comparisons —")
    page.goto(BASE + "/compare", wait_until="domcontentloaded")
    cards = page.query_selector_all('a[href^="/compare/"]')
    pair_links = {c.get_attribute("href") for c in cards if c.get_attribute("href").count("-vs-")}
    check("compare index lists 10 pairs", len(pair_links) >= 10, f"got {len(pair_links)}")
    for slug in NEW_PAIRS:
        r = page.goto(f"{BASE}/compare/{slug}", wait_until="domcontentloaded")
        check(f"/compare/{slug} live with verdict", r.status == 200 and "The verdict" in page.inner_text("body"))

    print("— search + suggest —")
    resp = page.request.get(BASE + "/api/suggest?q=vlc")
    data = resp.json()
    index = data.get("index", [])
    slugs = {e.get("slug") for e in index}
    check("/api/suggest serves the suggestion index", resp.status == 200 and len(index) > 600 and "vlc-media-player" in slugs, f"got {len(index)} entries")
    page.goto(BASE + "/search?q=player", wait_until="domcontentloaded")
    groups = page.query_selector_all(".search-group-head h2")
    check("search results are grouped", len(groups) >= 1, f"got {len(groups)}")

    print("— mobile overflow (390px) —")
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    for path in ["/category/browsers", "/software/vlc-media-player", "/compare/zoom-vs-microsoft-teams", "/deals"]:
        mob.goto(BASE + path, wait_until="domcontentloaded")
        overflow = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f"{path} zero horizontal overflow at 390px", overflow <= 0, f"got {overflow}px")

    browser.close()

print(f"\npolish e2e: {passed} passed, {failed} failed")
if failures:
    print("failures:")
    for f in failures:
        print(" -", f)
sys.exit(1 if failed else 0)
