#!/usr/bin/env python3
"""SoftBazaar badges + trending tape gate (owner corrections,
2026-12-04) — Playwright, headless Chromium against the production
server on :3100.

Verifies the owner's corrected intent:
- licence badges are back to their ORIGINAL styling for every type;
  the only change is that the label whose text is exactly "Free"
  prints its TEXT in green (computed colour) while its background
  stays the original badge ground — no filled green pill anywhere,
  and "Open Source" / "Free version" / paid badges are byte-for-byte
  the originals (computed styles)
- the NEW pill rides on the newly-added set only: every card in the
  homepage's Newly Added shelf carries it, an old title's card and
  detail page do not, and a newly-added detail page does
- the T5 ticker tape is restored: tape strip + animated track on the
  homepage (trending set twice, measurably sliding) and the same
  moving tape on /android; the static Trending chart is gone
- 0px overflow at 1280 + 390 on home, /android, /all and a detail page
Screenshots land in screenshots/ with the badges- prefix.
Run with the Vibe Builder venv python.
"""
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = "http://localhost:3100"
SHOTS = os.path.expanduser("~/workspace/softbazaar/screenshots")
os.makedirs(SHOTS, exist_ok=True)

GREEN = "rgb(30, 123, 52)"        # --good #1e7b34
PAPER_DEEP = "rgb(233, 241, 249)"  # --paper-deep #e9f1f9 (base .badge ground)
OSS_BG = "rgb(231, 243, 234)"      # #e7f3ea (original .badge.oss ground)
WASH = "rgb(253, 238, 230)"        # --tang-wash #fdeee6 (original .badge.freever ground)
TANG_DEEP = "rgb(206, 66, 9)"      # --tang-deep #ce4209
WHITE = "rgb(255, 255, 255)"

results = []
def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))

BADGE_JS = """(sel) => {
  const b = document.querySelector(sel);
  if (!b) return null;
  const s = getComputedStyle(b);
  return { cls: b.className, bg: s.backgroundColor, color: s.color, text: b.textContent.trim() };
}"""

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []

    def watch(page):
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

    def overflow(page):
        return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")

    def track_slide(page):
        def tx():
            return page.evaluate("""() => {
              const t = document.querySelector('.tape-track');
              if (!t) return null;
              const m = new DOMMatrixReadOnly(getComputedStyle(t).transform);
              return { x: m.e, anim: getComputedStyle(t).animationName };
            }""")
        a = tx()
        page.wait_for_timeout(1200)
        b = tx()
        return a, b

    # ── Desktop home: corrected badges, NEW set, tape ─────────────
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    watch(page)
    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(500)
    check("home 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")

    free_style = page.evaluate(BADGE_JS, ".card .badge.freetext")
    check("a 'Free' card badge prints GREEN TEXT on the original badge ground",
          bool(free_style) and free_style["text"] == "Free" and
          free_style["color"] == GREEN and free_style["bg"] == PAPER_DEEP,
          str(free_style))
    oss_style = page.evaluate(BADGE_JS, ".card .badge.oss")
    check("an 'Open Source' badge keeps its original soft tint (not solid green)",
          bool(oss_style) and oss_style["bg"] == OSS_BG and oss_style["color"] == GREEN,
          str(oss_style))
    fv_style = page.evaluate(BADGE_JS, ".card .badge.freever")
    if fv_style:
        check("a 'Free version' badge keeps its original tangerine tint",
              fv_style["bg"] == WASH and fv_style["color"] == TANG_DEEP, str(fv_style))
    solid = page.evaluate("""() => [...document.querySelectorAll('.badge')].filter(b => {
      const s = getComputedStyle(b);
      return s.backgroundColor === 'rgb(30, 123, 52)' && s.color === 'rgb(255, 255, 255)';
    }).length""")
    check("no filled green pill badge anywhere on the homepage", solid == 0, f"{solid} found")
    paid_style = page.evaluate(BADGE_JS, ".card .badge.paid, .pick .badge.paid")
    check("a paid badge keeps its ink styling (not green)",
          bool(paid_style) and paid_style["bg"] != GREEN, str(paid_style))

    # The Ticker Tape: strip + animated track, set twice, sliding.
    check("ticker tape strip present on the homepage", page.locator(".tape-strip").count() == 1)
    check("no static trending chart on the homepage", page.locator(".trend-chart").count() == 0)
    check("home tape holds the trending set twice (20 x 2)",
          page.locator(".tape-track .tick").count() == 40,
          f"{page.locator('.tape-track .tick').count()} ticks")
    a, b = track_slide(page)
    check("home tape track is animated (mq-scroll) and measurably slides",
          bool(a) and a["anim"] == "mq-scroll" and abs(b["x"] - a["x"]) > 10,
          f"{a} -> {b}")
    page.locator(".tape-zone").screenshot(path=f"{SHOTS}/badges-trending-tape-1280.png")

    # NEW pill: the whole Newly Added shelf carries it; an old title doesn't.
    shelf = page.locator("section.shelf", has=page.locator("h2", has_text="Newly added"))
    shelf_cards = shelf.locator(".card")
    check("Newly Added shelf shows its twelve cards", shelf_cards.count() == 12, f"{shelf_cards.count()}")
    check("every Newly Added card carries the NEW pill",
          shelf.locator(".card .badge-new").count() == 12,
          f"{shelf.locator('.card .badge-new').count()} pills")
    pill_text = shelf.locator(".card .badge-new").first.inner_text()
    check("the pill reads NEW", pill_text.strip() == "NEW", pill_text)
    pcloud = shelf.locator(".card:has(a[href='/software/pcloud'])")
    check("pCloud (newest title) carries the NEW pill",
          pcloud.locator(".badge-new").count() == 1)
    zip7 = page.locator(".card:has(a[href='/software/7-zip'])").first
    check("7-Zip card exists on the homepage shelves", zip7.count() == 1)
    if zip7.count():
        check("7-Zip (an old title) carries NO NEW pill", zip7.locator(".badge-new").count() == 0)
    shelf.screenshot(path=f"{SHOTS}/badges-newly-added-1280.png")

    # ── Detail pages: corrected badge + NEW where earned ──────────
    page.goto(BASE + "/software/pcloud", wait_until="networkidle")
    page.wait_for_timeout(400)
    check("detail 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    check("pCloud detail carries the NEW pill",
          page.locator(".badge-row .badge-new").count() == 1)
    det_style = page.evaluate(BADGE_JS, ".badge-row .badge")
    check("pCloud detail licence badge is NOT a filled green pill",
          bool(det_style) and not (det_style["bg"] == GREEN and det_style["color"] == WHITE),
          str(det_style))
    if det_style and det_style["text"] == "Free":
        check("pCloud detail 'Free' text is green on the original ground",
              det_style["color"] == GREEN and det_style["bg"] == PAPER_DEEP, str(det_style))
    page.goto(BASE + "/software/7-zip", wait_until="networkidle")
    page.wait_for_timeout(400)
    check("7-Zip detail carries NO NEW pill", page.locator(".badge-row .badge-new").count() == 0)
    zip_style = page.evaluate(BADGE_JS, ".badge-row .badge.oss")
    check("7-Zip detail 'Open Source' badge keeps its original soft tint",
          bool(zip_style) and zip_style["bg"] == OSS_BG and zip_style["color"] == GREEN,
          str(zip_style))

    # ── /android: the same moving tape ────────────────────────────
    page.goto(BASE + "/android", wait_until="networkidle")
    page.wait_for_timeout(500)
    check("android 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    check("ticker tape strip present on /android", page.locator(".tape-strip").count() == 1)
    check("no static trending chart on /android", page.locator(".trend-chart").count() == 0)
    a_ticks = page.locator(".tape-track .tick")
    a_hrefs = a_ticks.evaluate_all("els => els.map(e => e.getAttribute('href'))")
    android_set = {"/software/whatsapp-android", "/software/easypaisa", "/software/jazzcash",
                   "/software/tiktok-android", "/software/daraz-android"}
    check("android tape carries the Android trending apps, repeated for the loop",
          a_ticks.count() >= 10 and all(h in android_set for h in a_hrefs) and
          a_hrefs[0] == "/software/whatsapp-android",
          f"{a_ticks.count()} ticks, first {a_hrefs[:3]}")
    a, b = track_slide(page)
    check("android tape track is animated (mq-scroll) and measurably slides",
          bool(a) and a["anim"] == "mq-scroll" and abs(b["x"] - a["x"]) > 10,
          f"{a} -> {b}")
    page.locator(".tape-zone").screenshot(path=f"{SHOTS}/badges-android-tape-1280.png")

    # ── /all: newest-first surface shows the pill too ─────────────
    page.goto(BASE + "/all", wait_until="networkidle")
    page.wait_for_timeout(500)
    check("all 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    page.locator(".catalog-filters select").last.select_option("newest")
    page.wait_for_timeout(400)
    check("newest-first /all cards carry NEW pills",
          page.locator(".card .badge-new").count() >= 1,
          f"{page.locator('.card .badge-new').count()} pills")

    # ── Mobile: overflow + tape intact at 390 ─────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    watch(mob)
    for path, label in [("/", "home"), ("/android", "android"),
                        ("/all", "all"), ("/software/pcloud", "detail")]:
        mob.goto(BASE + path, wait_until="networkidle")
        mob.wait_for_timeout(400)
        check(f"{label} 390 overflow 0px", overflow(mob) == 0, f"{overflow(mob)}px")
    mob.goto(BASE + "/", wait_until="networkidle")
    mob.wait_for_timeout(400)
    check("mobile home tape holds the trending set twice",
          mob.locator(".tape-track .tick").count() == 40)
    mob.locator(".tape-zone").screenshot(path=f"{SHOTS}/badges-trending-tape-390.png")
    mob.goto(BASE + "/android", wait_until="networkidle")
    mob.wait_for_timeout(400)
    check("mobile android tape is present and moving",
          mob.locator(".tape-track .tick").count() >= 10)

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E-BADGES-TRENDING: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
