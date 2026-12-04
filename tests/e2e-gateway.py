#!/usr/bin/env python3
"""SoftBazaar download-gateway pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Checks the gateway contract after the 2026-12-04 owner wording pass:
free titles' buttons (cards, featured rows, detail pages) say only
"Download" and point at SoftBazaar's own /get/<slug> gateway; the
gateway 302-redirects to the maker's official URL and 404s unknown
slugs; paid cards say "Get" and lead to the detail page (never straight
out); paid detail pages carry "Get from the official website" via the
gateway; zero console errors and 0px overflow at 1440 + 390.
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
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # ── Gateway behaviour (raw HTTP, no redirect following) ───────
    resp = page.request.get(BASE + "/get/vlc-media-player", max_redirects=0)
    check("gateway /get/vlc-media-player answers 302", resp.status == 302, str(resp.status))
    loc = resp.headers.get("location", "")
    check("gateway Location is the official VideoLAN file",
          loc == "https://get.videolan.org/vlc/3.0.24/win64/vlc-3.0.24-win64.exe", loc)
    resp = page.request.get(BASE + "/get/does-not-exist", max_redirects=0)
    check("gateway /get/does-not-exist answers 404", resp.status == 404, str(resp.status))
    resp = page.request.get(BASE + "/get/google-chrome", max_redirects=0)
    loc = resp.headers.get("location", "")
    check("gateway serves the audited direct file for Chrome",
          "dl.google.com" in loc and loc.endswith(".msi"), loc)

    # ── Home: free cards + featured rows use the gateway ──────────
    page.goto(BASE + "/", wait_until="networkidle")
    free_btn = page.locator(".card a.dl-btn[href='/get/brave-browser']").first
    check("home free card button points at /get/<slug>", free_btn.count() == 1)
    check("home free card button says exactly 'Download'",
          free_btn.inner_text().strip() == "Download",
          free_btn.inner_text().strip())
    raw_out = page.locator(".card a.dl-btn[href^='http']").count()
    check("home cards: no card button links straight out (paid cards go to the detail page)",
          raw_out == 0, f"http card buttons={raw_out}")
    feat_free = page.locator("#featured a.dl-btn[href^='/get/']").count()
    feat_paid = page.locator("#featured a.dl-btn[href^='/software/']").count()
    feat_all = page.locator("#featured a.dl-btn").count()
    check("featured rows split between gateway (free) and detail-page (paid) buttons",
          feat_free + feat_paid == feat_all and feat_free > 0 and feat_paid > 0,
          f"gateway={feat_free}, paid-detail={feat_paid}, total={feat_all}")
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 1440 overflow 0px", overflow == 0, f"{overflow}px")

    # Free card close-up (first gateway card on the home page).
    card = page.locator(".card", has=page.locator("a.dl-btn[href^='/get/']")).first
    card.scroll_into_view_if_needed()
    card.screenshot(path=f"{SHOTS}/gateway-free-card.png")

    # ── Paid card close-up: Microsoft 365 on its category page ────
    page.goto(BASE + "/category/office-productivity", wait_until="networkidle")
    m365 = page.locator(".card", has_text="Microsoft 365").first
    m365_btn = m365.locator("a.dl-btn")
    check("Microsoft 365 card button says exactly 'Get'",
          m365_btn.inner_text().strip() == "Get",
          m365_btn.inner_text().strip())
    href = m365_btn.get_attribute("href") or ""
    check("Microsoft 365 card button leads to our detail page",
          href == "/software/microsoft-365", href)
    m365.scroll_into_view_if_needed()
    m365.screenshot(path=f"{SHOTS}/gateway-paid-card.png")
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("category 1440 overflow 0px", overflow == 0, f"{overflow}px")

    # ── Detail pages ──────────────────────────────────────────────
    page.goto(BASE + "/software/vlc-media-player", wait_until="networkidle")
    big = page.locator(".dl-card a.dl-btn.big")
    check("VLC detail button points at the gateway",
          (big.get_attribute("href") or "") == "/get/vlc-media-player", big.get_attribute("href") or "")
    check("VLC detail button label is exactly 'Download'",
          big.inner_text().strip() == "Download", big.inner_text().strip())
    check("VLC detail carries the support note",
          "may earn a small commission" in page.locator(".dl-card .support-note").inner_text())
    page.locator(".dl-card").screenshot(path=f"{SHOTS}/gateway-detail-free.png")

    page.goto(BASE + "/software/microsoft-365", wait_until="networkidle")
    big = page.locator(".dl-card a.dl-btn.big")
    check("Microsoft 365 detail button routes via the gateway",
          (big.get_attribute("href") or "") == "/get/microsoft-365", big.get_attribute("href") or "")
    check("Microsoft 365 detail button says 'Get from the official website'",
          big.inner_text().strip() == "Get from the official website", big.inner_text().strip())
    check("Microsoft 365 detail keeps its paid note",
          "is paid software" in page.locator(".dl-card .paid-note").inner_text())
    page.locator(".dl-card").screenshot(path=f"{SHOTS}/gateway-detail-paid.png")

    # ── Mobile ────────────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    mob.on("pageerror", lambda e: errors.append(str(e)))
    mob.goto(BASE + "/", wait_until="networkidle")
    overflow = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 390 overflow 0px", overflow == 0, f"{overflow}px")
    check("mobile free card button uses the gateway",
          mob.locator(".card a.dl-btn[href^='/get/']").count() >= 1)

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:3]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
sys.exit(1 if failed else 0)
