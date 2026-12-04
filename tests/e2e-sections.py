#!/usr/bin/env python3
"""SoftBazaar sections release gate (owner picks F2 + shelves
removal, 2026-12-02; trending chart, 2026-12-04) — Playwright,
headless Chromium against the production server on :3100.

Verifies:
- Trending is the ranked chart (owner, 2026-12-04 — the T5 Ticker
  Tape is retired): one compact band with 3px double rules, exactly
  five titles ranked 1-5 with the app NAME printed beside each tile,
  and the band measurably does NOT move
- Featured is the F2 Pick Rail: every featured title is a pick card in
  one horizontal scroll-snap rail; the arrows page it; mouse drag
  scrolls it; free picks say "Download" via /get/<slug>, paid picks
  say "Get" and lead to the detail page
- "Browse the shelves" is gone from the homepage, and the header
  Categories link lands on the chip rail (id="categories"), no dead
  anchor
- reduced motion keeps the full chart and stills the NEW badge shine
- 0px overflow and zero console/page errors at 1440 + 390
Screenshots land in screenshots/ with the sections- prefix.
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

    # ── Trending chart (owner, 2026-12-04 — replaces the T5 tape) ──
    check("trending chart present", page.locator(".trend-chart").count() == 1)
    check("no ticker tape left on the homepage", page.locator(".tape-track").count() == 0)
    check("trending label rides above the chart",
          "Trending on SoftBazaar" in page.locator(".trend-label").inner_text())
    border = page.evaluate("""() => {
      const s = getComputedStyle(document.querySelector('.trend-chart'));
      return { w: s.borderTopWidth, style: s.borderTopStyle };
    }""")
    check("chart band keeps the thin double rules", border["w"] == "3px" and border["style"] == "double", str(border))
    items = page.locator(".trend-chart .trend-item")
    check("chart holds exactly five titles", items.count() == 5, f"{items.count()}")
    item_info = items.evaluate_all("""els => els.map(e => {
      const a = e.querySelector('a.trend-link');
      return {
        rank: (e.querySelector('.trend-rank') || {}).textContent || '',
        href: a ? a.getAttribute('href') : '',
        name: (e.querySelector('.trend-name') || {}).textContent || '',
        tile: e.querySelector('.tile') ? e.querySelector('.tile').getBoundingClientRect().width : 0,
      };
    })""")
    check("chart ranks read 1 to 5",
          [t["rank"].strip() for t in item_info] == ["1", "2", "3", "4", "5"],
          str([t["rank"] for t in item_info]))
    check("every chart item links to its title page",
          all(t["href"] and t["href"].startswith("/software/") for t in item_info), str(item_info[:2]))
    check("every chart item prints the app name beside the tile",
          all(t["name"].strip() for t in item_info), str([t["name"] for t in item_info[:3]]))
    check("chart tiles are the small 38px size",
          all(36 <= t["tile"] <= 40 for t in item_info), f"first={item_info[0]['tile']:.0f}px")
    b1 = items.first.bounding_box()
    page.wait_for_timeout(1200)
    b2 = items.first.bounding_box()
    moved = abs((b1["x"] - b2["x"]) if b1 and b2 else 999)
    check("chart is static (nothing slides)", moved == 0, f"moved {moved:.0f}px in 1.2s")
    page.locator(".trend-zone").screenshot(path=f"{SHOTS}/sections-trending-chart-1440.png")
    page.screenshot(path=f"{SHOTS}/sections-home-top-1440.png")

    # ── Pick Rail ─────────────────────────────────────────────────
    page.locator("#featured").scroll_into_view_if_needed()
    page.wait_for_timeout(500)
    picks = page.locator("#featured .pick")
    count_label = page.locator("#featured .count").inner_text()
    n_label = int(count_label.split()[0])
    check("pick rail holds every featured title",
          picks.count() == n_label and picks.count() >= 10,
          f"{picks.count()} picks, label '{count_label.strip()}'")
    btns = page.locator("#featured .pick a.dl-btn")
    labels = btns.evaluate_all("els => els.map(e => ({ href: e.getAttribute('href'), text: e.textContent.trim() }))")
    free_ok = all(b["href"].startswith("/get/")
                  for b in labels if b["text"] == "Download")
    paid = [b for b in labels if b["text"] == "Get"]
    paid_ok = all(b["href"].startswith("/software/") for b in paid)
    check("free picks download through /get/<slug>", free_ok and len(labels) - len(paid) > 0,
          f"{len(labels) - len(paid)} free buttons")
    check("paid picks say Get and lead to the detail page",
          paid_ok and len(paid) > 0, f"{len(paid)} paid buttons")
    badges = page.locator("#featured .pick .badge").count()
    check("every pick carries its licence badge", badges == picks.count(), f"{badges} badges")

    rail = page.locator("#featured .rail")
    sl0 = rail.evaluate("e => e.scrollLeft")
    page.click("#featured .rail-arrow[aria-label='Scroll featured forward']")
    page.wait_for_timeout(1000)
    sl1 = rail.evaluate("e => e.scrollLeft")
    check("next arrow pages the rail", sl1 - sl0 > 200, f"{sl0:.0f} -> {sl1:.0f}")
    page.click("#featured .rail-arrow[aria-label='Scroll featured back']")
    page.wait_for_timeout(1000)
    sl2 = rail.evaluate("e => e.scrollLeft")
    check("prev arrow pages the rail back", sl1 - sl2 > 200, f"{sl1:.0f} -> {sl2:.0f}")

    # Mouse drag scrolls the rail and does not open a card.
    box = rail.bounding_box()
    cx, cy = box["x"] + box["width"] / 2, box["y"] + 60
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(cx - 320, cy, steps=12)
    page.mouse.up()
    page.wait_for_timeout(400)
    sl3 = rail.evaluate("e => e.scrollLeft")
    check("mouse drag scrolls the rail", sl3 - sl2 > 100, f"{sl2:.0f} -> {sl3:.0f}")
    check("drag did not navigate away", page.url.rstrip("/") == BASE, page.url)
    page.locator("#featured").screenshot(path=f"{SHOTS}/sections-featured-rail-1440.png")

    # ── Shelves band removal + Categories anchor ──────────────────
    check("no Browse the shelves heading in the DOM",
          page.locator("h2", has_text="Browse the shelves").count() == 0)
    check("no category tiles left on the homepage", page.locator(".cat-tile").count() == 0)
    anchor = page.evaluate("""() => {
      const el = document.querySelector('#categories');
      return el ? { found: true, isRail: el.classList.contains('chip-rail') } : { found: false };
    }""")
    check("the #categories anchor exists and is the chip rail",
          anchor["found"] and anchor["isRail"], str(anchor))
    page.evaluate("window.scrollTo(0, 900)")
    page.wait_for_timeout(400)
    page.click('.header-links a[href="/#categories"]')
    page.wait_for_timeout(900)
    rail_top = page.evaluate("document.querySelector('.chip-rail').getBoundingClientRect().top")
    check("header Categories link lands on the rail (pinned at top)",
          abs(rail_top) <= 2, f"rail top={rail_top:.1f}px")

    page.screenshot(path=f"{SHOTS}/sections-home-full-1440.png", full_page=True)

    # ── Reduced motion: chart complete, NEW shine stilled ─────────
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    rm = ctx.new_page()
    watch(rm)
    rm.goto(BASE + "/", wait_until="networkidle")
    rm.wait_for_timeout(400)
    check("reduced motion: chart still shows all five titles",
          rm.locator(".trend-chart .trend-item").count() == 5)
    anim = rm.evaluate("""() => {
      const el = document.querySelector('.badge-new');
      return el ? getComputedStyle(el, '::after').animationName : 'missing';
    }""")
    check("reduced motion: NEW badge shine is off", anim == "none", anim)
    ctx.close()

    # ── Mobile home ───────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    watch(mob)
    mob.goto(BASE + "/", wait_until="networkidle")
    mob.wait_for_timeout(500)
    mo = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 390 overflow 0px", mo == 0, f"{mo}px")
    check("mobile chart holds all five titles", mob.locator(".trend-chart .trend-item").count() == 5)
    check("mobile pick rail present", mob.locator("#featured .pick").count() == n_label)
    mob.screenshot(path=f"{SHOTS}/sections-home-390.png")

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E-SECTIONS: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
