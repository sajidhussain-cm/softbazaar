#!/usr/bin/env python3
"""SoftBazaar download-gateway pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Checks the 2026-12-02 gateway release: free titles' buttons (cards,
featured rows, detail pages) point at SoftBazaar's own /get/<slug>
gateway; the gateway 302-redirects to the maker's official URL and 404s
unknown slugs; paid titles keep honest "Get from official site" buttons
that link straight out; zero console errors and 0px overflow at 1440 +
390. Screenshots land in screenshots/. Run with the Vibe Builder venv python.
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
    # A PC free title specifically: since the 2026-12-04 expansion the
    # first card on the page is an Android store listing, whose button
    # honestly says "Get … on the official store" instead.
    free_btn = page.locator(".card a.dl-btn[href='/get/brave-browser']").first
    check("home free card button points at /get/<slug>", free_btn.count() == 1)
    check("home free card button still says Download",
          free_btn.inner_text().strip().startswith("Download ") and
          "from the official site" in free_btn.inner_text(),
          free_btn.inner_text().strip())
    raw_free = page.locator(".card a.dl-btn[href^='http']").count()
    paid_btns = page.locator(".card a.dl-btn", has_text="on the official site").count()
    check("home cards: every http button is a paid 'Get <Name>' button",
          raw_free == paid_btns, f"http buttons={raw_free}, paid-labelled={paid_btns}")
    feat_free = page.locator("#featured a.dl-btn[href^='/get/']").count()
    feat_paid = page.locator("#featured a.dl-btn", has_text="on the official site").count()
    feat_all = page.locator("#featured a.dl-btn").count()
    check("featured rows split between gateway and official-site buttons",
          feat_free + feat_paid == feat_all and feat_free > 0 and feat_paid > 0,
          f"gateway={feat_free}, paid={feat_paid}, total={feat_all}")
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
    check("Microsoft 365 card button says 'Get Microsoft 365'",
          m365_btn.inner_text().strip().startswith("Get Microsoft 365") and
          "on the official site" in m365_btn.inner_text(),
          m365_btn.inner_text().strip())
    href = m365_btn.get_attribute("href") or ""
    check("Microsoft 365 card button links straight to microsoft.com",
          href.startswith("https://www.microsoft.com/"), href)
    m365.scroll_into_view_if_needed()
    m365.screenshot(path=f"{SHOTS}/gateway-paid-card.png")
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("category 1440 overflow 0px", overflow == 0, f"{overflow}px")

    # ── Detail pages ──────────────────────────────────────────────
    page.goto(BASE + "/software/vlc-media-player", wait_until="networkidle")
    big = page.locator(".dl-card a.dl-btn.big")
    check("VLC detail button points at the gateway",
          (big.get_attribute("href") or "") == "/get/vlc-media-player", big.get_attribute("href") or "")
    check("VLC detail button label is the download label",
          "Download VLC Media Player" in big.inner_text(), big.inner_text().strip())
    check("VLC detail keeps the official-download line",
          "Official download from the developer" in page.locator(".dl-card .honest").inner_text())
    page.locator(".dl-card").screenshot(path=f"{SHOTS}/gateway-detail-free.png")

    page.goto(BASE + "/software/microsoft-365", wait_until="networkidle")
    big = page.locator(".dl-card a.dl-btn.big")
    check("Microsoft 365 detail button links straight to the official site",
          (big.get_attribute("href") or "").startswith("https://www.microsoft.com/"), big.get_attribute("href") or "")
    check("Microsoft 365 detail button is honestly labelled",
          big.inner_text().strip().startswith("Get Microsoft 365") and
          "on the official site" in big.inner_text(), big.inner_text().strip())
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
