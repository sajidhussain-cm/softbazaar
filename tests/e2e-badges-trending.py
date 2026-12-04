#!/usr/bin/env python3
"""SoftBazaar badges + trending chart gate (owner picks, 2026-12-04) —
Playwright, headless Chromium against the production server on :3100.

Verifies:
- free licences wear the SOLID green badge (white on the site's green,
  computed style) on a catalogue card and on a detail page; paid
  badges keep their ink styling
- the NEW pill rides on the newly-added set only: every card in the
  homepage's Newly Added shelf carries it, an old title's card and
  detail page do not, and a newly-added detail page does
- the Trending chart shows exactly 5 ranked items (1-5) on the
  homepage and on /android, and the ticker tape is gone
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

GREEN = "rgb(30, 123, 52)"  # --good #1e7b34
WHITE = "rgb(255, 255, 255)"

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

    def overflow(page):
        return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")

    # ── Desktop home: green badges, NEW set, chart ────────────────
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    watch(page)
    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(500)
    check("home 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")

    free_style = page.evaluate("""() => {
      const b = document.querySelector('.card .badge.free, .card .badge.oss, .card .badge.freever');
      if (!b) return null;
      const s = getComputedStyle(b);
      return { cls: b.className, bg: s.backgroundColor, color: s.color, text: b.textContent.trim() };
    }""")
    check("a free card badge is solid green with white text",
          bool(free_style) and free_style["bg"] == GREEN and free_style["color"] == WHITE,
          str(free_style))
    paid_style = page.evaluate("""() => {
      const b = document.querySelector('.card .badge.paid, .pick .badge.paid');
      if (!b) return null;
      const s = getComputedStyle(b);
      return { bg: s.backgroundColor, color: s.color };
    }""")
    check("a paid badge keeps its ink styling (not green)",
          bool(paid_style) and paid_style["bg"] != GREEN, str(paid_style))

    # The Trending chart: exactly five, ranked 1-5, tape gone.
    items = page.locator(".trend-chart .trend-item")
    check("home chart holds exactly five titles", items.count() == 5, f"{items.count()}")
    check("home chart ranks read 1 to 5",
          page.locator(".trend-chart .trend-rank").all_inner_texts() == ["1", "2", "3", "4", "5"],
          str(page.locator(".trend-chart .trend-rank").all_inner_texts()))
    check("no ticker tape left on the homepage", page.locator(".tape-track").count() == 0)
    page.locator(".trend-zone").screenshot(path=f"{SHOTS}/badges-trending-chart-1280.png")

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

    # ── Detail pages: green + NEW where earned ────────────────────
    page.goto(BASE + "/software/pcloud", wait_until="networkidle")
    page.wait_for_timeout(400)
    check("detail 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    check("pCloud detail carries the NEW pill",
          page.locator(".badge-row .badge-new").count() == 1)
    det_style = page.evaluate("""() => {
      const b = document.querySelector('.badge-row .badge.free, .badge-row .badge.oss, .badge-row .badge.freever');
      if (!b) return null;
      const s = getComputedStyle(b);
      return { cls: b.className, bg: s.backgroundColor, color: s.color };
    }""")
    check("pCloud detail licence badge is solid green with white text",
          bool(det_style) and det_style["bg"] == GREEN and det_style["color"] == WHITE,
          str(det_style))
    page.goto(BASE + "/software/7-zip", wait_until="networkidle")
    page.wait_for_timeout(400)
    check("7-Zip detail carries NO NEW pill", page.locator(".badge-row .badge-new").count() == 0)

    # ── /android: the chart, same shape ───────────────────────────
    page.goto(BASE + "/android", wait_until="networkidle")
    page.wait_for_timeout(500)
    check("android 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    a_items = page.locator(".trend-chart .trend-item")
    check("android chart holds exactly five titles", a_items.count() == 5, f"{a_items.count()}")
    check("android chart ranks read 1 to 5",
          page.locator(".trend-chart .trend-rank").all_inner_texts() == ["1", "2", "3", "4", "5"],
          str(page.locator(".trend-chart .trend-rank").all_inner_texts()))
    a_hrefs = a_items.evaluate_all("els => els.map(e => e.querySelector('a.trend-link').getAttribute('href'))")
    check("android chart leads with WhatsApp and stays on Android apps",
          a_hrefs[0] == "/software/whatsapp-android" and
          all(h in ("/software/whatsapp-android", "/software/easypaisa", "/software/jazzcash",
                    "/software/tiktok-android", "/software/daraz-android") for h in a_hrefs),
          str(a_hrefs))
    page.locator(".trend-zone").screenshot(path=f"{SHOTS}/badges-android-chart-1280.png")

    # ── /all: newest-first surface shows the pill too ─────────────
    page.goto(BASE + "/all", wait_until="networkidle")
    page.wait_for_timeout(500)
    check("all 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    page.locator(".catalog-filters select").last.select_option("newest")
    page.wait_for_timeout(400)
    check("newest-first /all cards carry NEW pills",
          page.locator(".card .badge-new").count() >= 1,
          f"{page.locator('.card .badge-new').count()} pills")

    # ── Mobile: overflow + chart intact at 390 ────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    watch(mob)
    for path, label in [("/", "home"), ("/android", "android"),
                        ("/all", "all"), ("/software/pcloud", "detail")]:
        mob.goto(BASE + path, wait_until="networkidle")
        mob.wait_for_timeout(400)
        check(f"{label} 390 overflow 0px", overflow(mob) == 0, f"{overflow(mob)}px")
    mob.goto(BASE + "/", wait_until="networkidle")
    mob.wait_for_timeout(400)
    check("mobile chart holds all five titles", mob.locator(".trend-chart .trend-item").count() == 5)
    mob.locator(".trend-zone").screenshot(path=f"{SHOTS}/badges-trending-chart-390.png")
    mob.goto(BASE + "/android", wait_until="networkidle")
    mob.wait_for_timeout(400)
    check("mobile android chart holds all five titles",
          mob.locator(".trend-chart .trend-item").count() == 5)

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E-BADGES-TRENDING: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
