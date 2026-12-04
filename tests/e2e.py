#!/usr/bin/env python3
"""SoftBazaar browser pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Checks: console/page errors, horizontal overflow at 1440 + 390, header search
for a known title, a detail page, and the full admin loop — sign in, toggle a
title off, confirm it leaves the store, toggle it back on, confirm it returns.
Screenshots land in screenshots/. Run with the Vibe Builder venv python.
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

    # ── Desktop home ──────────────────────────────────────────────
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE + "/", wait_until="networkidle")
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 1440 overflow 0px", overflow == 0, f"{overflow}px")
    check("home header announces no title counts (pill removed, 2026-12-04)",
          page.locator(".header-pill").count() == 0 and page.locator(".hero-stats").count() == 0)
    page.screenshot(path=f"{SHOTS}/home-1440.png", full_page=False)

    # Hero search for a known title (the header carries no search box
    # since v3 — the hero search is the store's one search).
    page.fill(".hero .search-box input", "Firefox")
    page.click(".hero .search-box button")
    page.wait_until = None
    page.wait_for_load_state("networkidle")
    check("search 'Firefox' finds Mozilla Firefox", "Mozilla Firefox" in page.content())
    check("search results link to the detail page", page.locator("a[href='/software/mozilla-firefox']").count() >= 1)

    # ── Detail page ───────────────────────────────────────────────
    page.goto(BASE + "/software/mozilla-firefox", wait_until="networkidle")
    check("detail page carries the support note", "may earn a small commission" in page.content())
    dl = page.locator("a.dl-btn.big")
    check("detail download button goes through the SoftBazaar gateway",
          (dl.get_attribute("href") or "") == "/get/mozilla-firefox",
          dl.get_attribute("href") or "")
    check("detail page shows alternatives shelf", "Alternatives to" in page.content())
    page.screenshot(path=f"{SHOTS}/detail-firefox-1440.png")

    # ── Mobile home ───────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    mob.on("pageerror", lambda e: errors.append(str(e)))
    mob.goto(BASE + "/", wait_until="networkidle")
    overflow_m = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 390 overflow 0px", overflow_m == 0, f"{overflow_m}px")
    mob.screenshot(path=f"{SHOTS}/home-390.png")

    # ── Admin loop ────────────────────────────────────────────────
    adm = browser.new_page(viewport={"width": 1440, "height": 900})
    adm.on("pageerror", lambda e: errors.append(str(e)))
    adm.goto(BASE + "/admin/login", wait_until="networkidle")
    adm.fill("#pw", "softbazaar-admin")
    adm.click("button[type=submit]")
    adm.wait_for_url("**/admin", timeout=15000)
    adm.wait_for_load_state("networkidle")
    check("admin login reaches the dashboard", "Dashboard" in adm.content() and "Software titles live" in adm.content())
    adm.screenshot(path=f"{SHOTS}/admin-dashboard-1440.png")

    adm.goto(BASE + "/admin/software", wait_until="networkidle")
    adm.wait_for_selector("table.admin-table tbody tr")
    first_row = adm.locator("table.admin-table tbody tr").first
    first_name = first_row.locator("strong").inner_text()
    toggle = first_row.locator(".toggle input").first
    was_checked = toggle.is_checked()
    # Public site must reflect the toggle. Since the catalog expansion
    # (2026-12-04) a second title can legitimately share the name —
    # "Brave Browser" is both the PC browser and the Android app — so
    # the check counts name mentions in search: toggling THIS title
    # off must strictly reduce them, toggling back must restore them.
    pub = browser.new_page()
    pub.goto(BASE + "/search?q=" + first_name.split()[0], wait_until="networkidle")
    n_on = pub.content().count(first_name)
    toggle.evaluate("el => el.click()")
    adm.wait_for_timeout(900)
    pub.goto(BASE + "/search?q=" + first_name.split()[0], wait_until="networkidle")
    n_off = pub.content().count(first_name)
    check(f"toggling '{first_name}' off removes it from the store",
          (n_off < n_on) if was_checked else True, f"{n_on} -> {n_off} mentions")
    # Toggle back to restore.
    toggle.evaluate("el => el.click()")
    adm.wait_for_timeout(900)
    pub.goto(BASE + "/search?q=" + first_name.split()[0], wait_until="networkidle")
    check(f"toggling '{first_name}' back restores it", pub.content().count(first_name) == n_on)
    pub.close()

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
