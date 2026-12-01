#!/usr/bin/env python3
"""SoftBazaar Slate Glass browser pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Checks the v3-specific promises: zero console/page errors, 0px overflow at
1440 + 390, the trending marquee actually slides (a tile's position is
sampled twice), wall tiles are clickable with correct hrefs, the hover
name pill appears, and screenshots of home/category/detail/admin are taken
for the client-eye review. Run with the Vibe Builder venv python.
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
    page.goto(BASE + "/", wait_until="networkidle")

    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 1440 overflow 0px", overflow == 0, f"{overflow}px")
    check("home is slate (bg rgb(11, 17, 32))",
          page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(11, 17, 32)")

    # ── The moving row ────────────────────────────────────────────
    page.locator(".marquee").scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    tiles = page.locator(".marquee-track .mq-tile")
    n = tiles.count()
    check("marquee renders the trending set twice for the loop", n == 40, f"{n} tiles")
    hrefs = [tiles.nth(i).get_attribute("href") for i in range(20)]
    check("first-set wall hrefs are title pages",
          all(h and h.startswith("/software/") for h in hrefs), str(hrefs[:3]))
    check("wall leads with the first featured title (brave-browser)",
          hrefs[0] == "/software/brave-browser", hrefs[0] or "")
    anim = page.evaluate("getComputedStyle(document.querySelector('.marquee-track')).animationName")
    check("marquee animation is running (mq-scroll)", anim == "mq-scroll", anim)
    box1 = tiles.nth(3).bounding_box()
    page.wait_for_timeout(1400)
    box2 = tiles.nth(3).bounding_box()
    moved = abs((box2["x"] or 0) - (box1["x"] or 0))
    check("a wall tile actually slides sideways", moved > 15, f"moved {moved:.0f}px in 1.4s")

    # Hover pauses the queue and reveals the name pill. (force=True: a
    # marquee tile is never "stable", so Playwright's default hover
    # actionability wait can never settle — the mouse still lands and
    # the CSS :hover pause + pill engage.)
    tiles.nth(2).hover(force=True)
    page.wait_for_timeout(350)
    opacity = page.evaluate(
        "getComputedStyle(document.querySelectorAll('.mq-tile')[2].querySelector('.tile-name')).opacity")
    check("hover shows the name pill", opacity == "1", f"opacity {opacity}")
    name = tiles.nth(2).locator(".tile-name").inner_text()
    check("name pill carries the title name", len(name) > 2, name)
    page.screenshot(path=f"{SHOTS}/home-1440.png")

    # Clicking a wall tile reaches the title page. Park the mouse over
    # the marquee first — the CSS :hover pause stops the queue, exactly
    # as it does for a real visitor — then click a tile that sits fully
    # inside the panel.
    mq = page.locator(".marquee")
    mbox = mq.bounding_box()
    page.mouse.move(mbox["x"] + mbox["width"] / 2, mbox["y"] + mbox["height"] / 2)
    page.wait_for_timeout(450)
    target = None
    for i in range(20):
        b = tiles.nth(i).bounding_box()
        if b and mbox["x"] + 30 < b["x"] and b["x"] + b["width"] < mbox["x"] + mbox["width"] - 30:
            target = i
            break
    check("a wall tile sits clickable inside the panel", target is not None)
    href = tiles.nth(target).get_attribute("href")
    # Raw mouse click at the tile's centre: Playwright's locator.click
    # re-scrolls first, which breaks the :hover pause and sets the
    # queue moving again mid-action — a real visitor's click is this.
    tb = tiles.nth(target).bounding_box()
    page.mouse.click(tb["x"] + tb["width"] / 2, tb["y"] + tb["height"] / 2)
    # Client-side navigation has no load event to wait on — wait for
    # the URL itself to change (networkidle returns too early and the
    # assertion races the router).
    page.wait_for_url("**" + href, timeout=8000)
    check("wall tile click lands on the title page", page.url.endswith(href), page.url)

    # ── Category + detail screenshots ─────────────────────────────
    page.goto(BASE + "/category/browsers", wait_until="networkidle")
    overflow_c = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("category 1440 overflow 0px", overflow_c == 0, f"{overflow_c}px")
    page.screenshot(path=f"{SHOTS}/category-1440.png")
    page.goto(BASE + "/software/mozilla-firefox", wait_until="networkidle")
    page.screenshot(path=f"{SHOTS}/detail-firefox-1440.png")

    # ── 404 (own page: the 404 document itself logs a resource
    # error in the console, which is the browser, not the site) ────
    nf = browser.new_page(viewport={"width": 1440, "height": 900})
    resp = nf.goto(BASE + "/no-such-title", wait_until="networkidle")
    check("unknown route is a styled 404", resp.status == 404 and "That shelf is empty" in nf.content())
    nf.close()

    # ── Mobile home ───────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    mob.on("pageerror", lambda e: errors.append(str(e)))
    mob.goto(BASE + "/", wait_until="networkidle")
    overflow_m = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 390 overflow 0px (marquee masks its own track)", overflow_m == 0, f"{overflow_m}px")
    mob.screenshot(path=f"{SHOTS}/home-390.png")

    # ── Admin (login → dashboard screenshot) ──────────────────────
    adm = browser.new_page(viewport={"width": 1440, "height": 900})
    adm.on("pageerror", lambda e: errors.append(str(e)))
    adm.goto(BASE + "/admin/login", wait_until="networkidle")
    adm.screenshot(path=f"{SHOTS}/admin-login-1440.png")
    adm.fill("#pw", "softbazaar-admin")
    adm.click("button[type=submit]")
    adm.wait_for_url("**/admin", timeout=15000)
    adm.wait_for_load_state("networkidle")
    check("admin dashboard renders in slate", "Dashboard" in adm.content())
    adm.screenshot(path=f"{SHOTS}/admin-dashboard-1440.png")

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E-SLATE: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
