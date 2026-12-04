#!/usr/bin/env python3
"""SoftBazaar v3 (Sky Gradient Wash) release gate — Playwright, headless
Chromium against the production server on :3100.

Verifies the owner's approved changes live:
- header has NO search box; nav links + live count pill are present
- the hero search (the page's one search) submits to /search
- the trending ticker tape: the trending set twice (20 x 2 ticks)
  with the app name printed beside each tile, links live, the tape
  measurably sliding, and hover pausing it
- the promise band is the LAST homepage section and carries the
  sharpened untouched-file claim
- AdSense slots render NOTHING while no publisher ID is set
- FIX B: the chip rail lights the chip of the page you are actually on
- FIX A: the Lightworks tile shows its mark (card screenshot + pixels)
- admin settings shows the new AdSense publisher ID field (empty)
- 0px overflow and zero console/page errors at 1440 + 390
Screenshots land in screenshots/ with the sky- prefix.
Run with the Vibe Builder venv python.
"""
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = "http://localhost:3100"
SHOTS = os.path.expanduser("~/workspace/softbazaar/screenshots")
os.makedirs(SHOTS, exist_ok=True)

results = []
def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []

    def watch(page):
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

    # ── Desktop home ──────────────────────────────────────────────
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    watch(page)
    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(600)

    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 1440 overflow 0px", overflow == 0, f"{overflow}px")

    check("header contains no search input",
          page.locator("header input").count() == 0 and page.locator("header .search-box").count() == 0)
    nav_texts = page.locator(".header-links a").all_inner_texts()
    check("header nav links present",
          nav_texts == ["All software", "Android apps", "PC games", "Free Deals", "Categories", "Featured", "Top shelves", "About"], str(nav_texts))
    check("header carries no counts pill (owner removed it, 2026-12-04)",
          page.locator(".header-pill").count() == 0)

    grad = page.evaluate("getComputedStyle(document.body).backgroundImage")
    check("body ground is the sky gradient", "linear-gradient" in grad and "220,238,255" in grad.replace(" ", ""), grad[:80])

    # FIX B on home: only "All software" is lit.
    on_home = page.locator(".chip-rail .chip.on")
    check("FIX B home: exactly one lit chip", on_home.count() == 1, f"{on_home.count()}")
    check("FIX B home: the lit chip is All software",
          on_home.count() == 1 and on_home.first.inner_text().strip() == "All software")

    # The trending ticker tape.
    tiles = page.locator(".tape-track .tick")
    check("tape holds the trending set twice (20 x 2)", tiles.count() == 40, f"{tiles.count()}")
    check("no static trending chart on the homepage", page.locator(".trend-chart").count() == 0)
    hrefs = tiles.evaluate_all("els => els.slice(0, 20).map(e => e.getAttribute('href'))")
    check("tape ticks link to title pages",
          all(h and h.startswith("/software/") for h in hrefs), str(hrefs[:3]))
    names = tiles.evaluate_all("els => els.slice(0, 20).map(e => (e.querySelector('.tick-name') || {}).textContent || '')")
    check("every tick prints the app name beside its tile",
          all(n.strip() for n in names), str(names[:3]))
    box1 = tiles.first.bounding_box()
    page.wait_for_timeout(1200)
    box2 = tiles.first.bounding_box()
    moved = (box1["x"] - box2["x"]) if box1 and box2 else 0
    check("tape is measurably sliding", moved > 10, f"moved {moved:.0f}px in 1.2s")
    # Hover pauses the tape. Raw mouse only: the ticks are a moving
    # target, so locator.hover() never sees them "stable". Park the
    # pointer at the tape's centre — the track's transform must freeze
    # while the pointer stays, and the tick passing under it carries
    # its printed name.
    page.locator(".tape-strip").scroll_into_view_if_needed()
    page.wait_for_timeout(900)
    mq = page.locator(".tape-marquee").bounding_box()
    cx, cy = mq["x"] + mq["width"] / 2, mq["y"] + mq["height"] / 2
    page.mouse.move(cx, cy, steps=10)
    page.wait_for_timeout(500)
    hov = page.evaluate("""([x, y]) => {
      const el = document.elementFromPoint(x, y);
      const tick = el && el.closest ? el.closest('.tick') : null;
      const track = document.querySelector('.tape-track');
      return {
        play: getComputedStyle(track).animationPlayState,
        transform: getComputedStyle(track).transform,
        tickName: tick ? (tick.querySelector('.tick-name') || {}).textContent : null,
      };
    }""", [cx, cy])
    check("hover pauses the tape", hov["play"] == "paused", str(hov["play"]))
    check("the tick under the pointer shows its printed name",
          bool(hov["tickName"] and hov["tickName"].strip()),
          f"name {hov['tickName']}")
    page.wait_for_timeout(900)
    frozen = page.evaluate("getComputedStyle(document.querySelector('.tape-track')).transform")
    check("tape stays parked while hovered", frozen == hov["transform"], f"{hov['transform']} -> {frozen}")
    page.mouse.move(10, 10)

    # Promise band: last section of main, sharpened copy.
    order = page.evaluate("""() => {
      const main = document.querySelector('main');
      const kids = [...main.children].map(el => el.className || el.id || el.tagName);
      const promise = main.querySelector('.promise');
      const shelves = [...main.querySelectorAll('.shelf')];
      const lastShelf = shelves[shelves.length - 1];
      return {
        lastIsPromise: main.lastElementChild.classList.contains('promise'),
        promiseAfterShelves: !!(promise && lastShelf &&
          (promise.compareDocumentPosition(lastShelf) & Node.DOCUMENT_POSITION_PRECEDING)),
        kids: kids.join(' | '),
      };
    }""")
    check("promise band is the last homepage section", order["lastIsPromise"] and order["promiseAfterShelves"], order["kids"][:120])
    band = page.locator(".promise").inner_text()
    check("promise band states the untouched-file claim",
          "never hosts, repackages or bundles files" in band and
          "exactly as safe as downloading from the developer" in band)

    # AdSense hard rule: nothing rendered while the ID is empty.
    ads = page.evaluate("document.querySelectorAll('.ad-slot, ins.adsbygoogle, [data-ad-slot]').length")
    check("no ad containers on home (publisher ID empty)", ads == 0, f"{ads}")

    page.screenshot(path=f"{SHOTS}/sky-home-1440.png", full_page=False)
    page.screenshot(path=f"{SHOTS}/sky-home-full-1440.png", full_page=True)

    # The hero search is the page's search now.
    page.fill(".hero .search-box input", "Firefox")
    page.click(".hero .search-box button")
    page.wait_for_url("**/search?q=Firefox", timeout=15000)
    page.wait_for_load_state("networkidle")
    check("hero search submits to /search?q=Firefox", "/search?q=Firefox" in page.url, page.url)
    check("hero search finds Mozilla Firefox", "Mozilla Firefox" in page.content())

    # ── Category page: FIX B + FIX A ──────────────────────────────
    page.goto(BASE + "/category/video-editing", wait_until="networkidle")
    page.wait_for_timeout(600)
    on_cat = page.locator(".chip-rail .chip.on")
    check("FIX B category: exactly one lit chip", on_cat.count() == 1, f"{on_cat.count()}")
    check("FIX B category: the lit chip is Video Editing",
          on_cat.count() == 1 and on_cat.first.get_attribute("href") == "/category/video-editing",
          on_cat.first.get_attribute("href") if on_cat.count() else "none")
    overflow_c = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("category 1440 overflow 0px", overflow_c == 0, f"{overflow_c}px")
    ads_c = page.evaluate("document.querySelectorAll('.ad-slot, ins.adsbygoogle').length")
    check("no ad containers on category page", ads_c == 0, f"{ads_c}")
    lw_card = page.locator(".card:has(a[href='/software/lightworks'])").first
    check("Lightworks card exists on the Video Editing shelf", lw_card.count() == 1)
    if lw_card.count():
        lw_card.scroll_into_view_if_needed()
        page.wait_for_timeout(700)
        lw_card.screenshot(path=f"{SHOTS}/sky-lightworks-card.png")
        ink = lw_card.evaluate("""el => {
          const img = el.querySelector('.tile img');
          return img ? { ok: img.complete && img.naturalWidth > 0, src: img.getAttribute('src') } : null;
        }""")
        check("FIX A Lightworks icon loads", bool(ink and ink["ok"] and "lightworks" in (ink["src"] or "")), str(ink))
    page.screenshot(path=f"{SHOTS}/sky-category-video-editing-1440.png", full_page=False)

    # ── Detail page (Lightworks): tile, sidebar slot off, no lit chip
    page.goto(BASE + "/software/lightworks", wait_until="networkidle")
    page.wait_for_timeout(400)
    check("detail page carries the support note", "may earn a small commission" in page.content())
    ads_d = page.evaluate("document.querySelectorAll('.ad-slot, ins.adsbygoogle').length")
    check("no ad containers on detail page", ads_d == 0, f"{ads_d}")
    check("FIX B detail: no chip is lit", page.locator(".chip-rail .chip.on").count() == 0)
    page.locator(".detail-hero").screenshot(path=f"{SHOTS}/sky-lightworks-detail-hero.png")
    page.screenshot(path=f"{SHOTS}/sky-detail-lightworks-1440.png", full_page=False)

    # ── Mobile home ───────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    watch(mob)
    mob.goto(BASE + "/", wait_until="networkidle")
    mob.wait_for_timeout(500)
    overflow_m = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 390 overflow 0px", overflow_m == 0, f"{overflow_m}px")
    check("mobile header has no search input either", mob.locator("header input").count() == 0)
    check("mobile tape holds the trending set twice", mob.locator(".tape-track .tick").count() == 40)
    mob.screenshot(path=f"{SHOTS}/sky-home-390.png")

    # ── Admin: the AdSense field ──────────────────────────────────
    adm = browser.new_page(viewport={"width": 1440, "height": 900})
    watch(adm)
    adm.goto(BASE + "/admin/login", wait_until="networkidle")
    adm.fill("#pw", "softbazaar-admin")
    adm.click("button[type=submit]")
    adm.wait_for_url("**/admin", timeout=15000)
    adm.goto(BASE + "/admin/settings", wait_until="networkidle")
    check("admin settings shows the AdSense field",
          "Google AdSense publisher ID" in adm.content())
    field = adm.locator("input[placeholder='ca-pub-…']")
    check("AdSense field exists and is empty",
          field.count() == 1 and (field.first.input_value() == ""),
          f"count {field.count()}")
    adm.screenshot(path=f"{SHOTS}/sky-admin-settings-1440.png")

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E-SKY: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
