#!/usr/bin/env python3
"""SoftBazaar sticky-rail + borderless-trending release gate — Playwright,
headless Chromium against the production server on :3100.

Owner fixes verified live:
- the brand header is NOT sticky: after scrolling ~600px it is fully
  out of view, while the category chip rail stays pinned at top: 0
- the rail's background is solid (content never shows through it)
- header nav anchors (#featured etc.) land BELOW the rail, not under it
- the trending row has NO white panel: .wall-panel is gone; since
  2026-12-04 it is the ranked Trending chart (double-ruled band,
  five titles, static — the sliding T5 tape is retired)
- 0px overflow and zero console/page errors at 1440 + 390
Screenshots land in screenshots/ with the sticky- prefix.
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

    # Trending: no panel; the ranked chart band (double rules) is
    # static — it replaced the sliding T5 tape (owner, 2026-12-04).
    check("no .wall-panel element exists", page.locator(".wall-panel").count() == 0)
    check("trending chart band exists", page.locator(".trend-chart").count() == 1)
    check("no ticker tape left on the homepage", page.locator(".tape-track").count() == 0)
    strip_border = page.evaluate(
        "getComputedStyle(document.querySelector('.trend-chart')).borderTopWidth")
    check("chart band carries its 3px double rule", strip_border == "3px", strip_border)
    strip_style = page.evaluate(
        "getComputedStyle(document.querySelector('.trend-chart')).borderTopStyle")
    check("chart band rule style is double", strip_style == "double", strip_style)
    check("chart holds exactly five ranked titles",
          page.locator(".trend-chart .trend-item").count() == 5 and
          page.locator(".trend-chart .trend-rank").all_inner_texts() == ["1", "2", "3", "4", "5"])

    def first_item_x():
        box = page.locator(".trend-chart .trend-item").first.bounding_box()
        return box["x"] if box else -1
    page.locator(".trend-chart").scroll_into_view_if_needed()
    page.wait_for_timeout(400)
    x0 = first_item_x()
    page.wait_for_timeout(1200)
    x1 = first_item_x()
    check("chart band does not move", x0 == x1 and x0 >= 0, f"{x0:.0f}px -> {x1:.0f}px in 1.2s")
    page.locator(".trend-chart").screenshot(path=f"{SHOTS}/sticky-trending-chart.png")

    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{SHOTS}/sticky-home-top-1440.png")

    # Scroll: header leaves, rail stays.
    page.evaluate("window.scrollTo(0, 600)")
    page.wait_for_timeout(500)
    hdr_bottom = page.evaluate("document.querySelector('.site-header').getBoundingClientRect().bottom")
    check("header scrolled fully out of view at 600px", hdr_bottom <= 0, f"bottom={hdr_bottom:.0f}px")
    rail = page.evaluate("""() => {
      const r = document.querySelector('.chip-rail').getBoundingClientRect();
      return { top: r.top, height: r.height };
    }""")
    check("chip rail pinned at top 0 after scroll", abs(rail["top"]) <= 1, f"top={rail['top']:.1f}px h={rail['height']:.0f}px")
    rail_bg = page.evaluate("getComputedStyle(document.querySelector('.chip-rail')).backgroundColor")
    check("chip rail background is solid", rail_bg.startswith("rgb(") and "rgba" not in rail_bg, rail_bg)
    page.evaluate("window.scrollTo(0, 700)")
    page.wait_for_timeout(400)
    page.screenshot(path=f"{SHOTS}/sticky-home-scrolled-1440.png")

    # Anchor: Featured must land below the rail, not under it.
    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(400)
    page.click('.header-links a[href="/#featured"]')
    page.wait_for_timeout(1200)
    land = page.evaluate("""() => {
      const rail = document.querySelector('.chip-rail').getBoundingClientRect();
      const feat = document.querySelector('#featured').getBoundingClientRect();
      return { railBottom: rail.bottom, featTop: feat.top };
    }""")
    check("Featured anchor lands below the rail",
          land["featTop"] >= land["railBottom"] - 1,
          f"featured top={land['featTop']:.0f}px, rail bottom={land['railBottom']:.0f}px")

    # ── Mobile ────────────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    watch(mob)
    mob.goto(BASE + "/", wait_until="networkidle")
    mob.wait_for_timeout(500)
    mo = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 390 overflow 0px", mo == 0, f"{mo}px")
    mob.evaluate("window.scrollTo(0, 600)")
    mob.wait_for_timeout(500)
    m_hdr = mob.evaluate("document.querySelector('.site-header').getBoundingClientRect().bottom")
    m_rail = mob.evaluate("document.querySelector('.chip-rail').getBoundingClientRect().top")
    check("mobile: header out of view at 600px", m_hdr <= 0, f"bottom={m_hdr:.0f}px")
    check("mobile: chip rail pinned at top 0", abs(m_rail) <= 1, f"top={m_rail:.1f}px")
    mob.screenshot(path=f"{SHOTS}/sticky-home-scrolled-390.png")

    check("zero console/page errors", len(errors) == 0, "; ".join(errors[:3]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
sys.exit(1 if failed else 0)
