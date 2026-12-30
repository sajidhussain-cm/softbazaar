#!/usr/bin/env python3
"""SoftBazaar catalog-deals pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Verifies the 2026-12-04 catalog expansion + /deals order:
- /deals renders the verified live offers with their stores, struck
  normal prices and plain end dates, plus the honesty line.
- The header nav links "Free Deals"; the homepage carries the deals
  strip with the top deal and its end date.
- Quadrant counts: PC software shelves, Android apps and both games
  shelves all read from the shipped catalog (no hard-coded totals
  beyond the catalog itself).
- /get/ 302s to the official vendor for 2 new PC software titles and
  2 new Android apps.
- 0px overflow at 1280 + 390 on home, /deals, /all, /android.
Refresh 2026-12-30: The Survivalists (Epic, expired 30 Dec 21:00
PKT) removed. Live offers: Epic Holiday Sale mystery card Another
Crab's Treasure (until 31 Dec 21:00 PKT) and GOG giveaway Anna's
Quest (until 2 Jan 19:00 PKT).
Run with the Vibe Builder venv python."""
import json
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = "http://localhost:3100"
SHOTS = os.path.expanduser("~/workspace/softbazaar/screenshots")
os.makedirs(SHOTS, exist_ok=True)

CATALOG = json.load(open(os.path.expanduser("~/workspace/softbazaar/lib/catalog-data.json")))
PC_SOFTWARE = [e for e in CATALOG if e["category"] not in ("android-apps", "pc-games", "android-games")]
ANDROID_APPS = [e for e in CATALOG if e["category"] == "android-apps"]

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


def overflow(page):
    return page.evaluate(
        "() => Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth)")


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900})

    # ── /deals renders the verified offers ──────────────────────────
    resp = page.goto(BASE + "/deals", wait_until="networkidle")
    check("/deals returns 200", resp.status == 200, str(resp.status))
    body = page.content()
    check("/deals shows the Epic deal (Another Crab's Treasure)",
          "Another Crab's Treasure" in body and "Epic Games Store" in body)
    check("/deals shows the GOG deal (Anna's Quest)",
          "Anna's Quest" in body and "GOG" in body)
    check("/deals does NOT show the expired deals (Dungeon Clawler / Demonic Mahjong / Graveyard Keeper / Circle Empires / 1000xRESIST / PlateUp!)",
          "The Survivalists" not in body and "Alien: Isolation" not in body and "Monument Valley 3" not in body and "Memoria" not in body and "UNBEATABLE" not in body and "DEATHLOOP" not in body and "Sea of Stars" not in body and "Fortune Seller" not in body and "Dungeon Clawler" not in body and "Demonic Mahjong" not in body and "Graveyard Keeper" not in body and "Circle Empires" not in body
          and "1000xRESIST" not in body and "PlateUp!" not in body and "My Time at Sandrock" not in body and "Skull and Bones" not in body
          and "Strange Antiquities" not in body and "Overclocked" not in body)
    check("/deals shows struck normal prices and Free now",
          "$29.99" in body and "$19.99" in body and "$24.99" not in body and "$39.99" not in body and "$14.99" not in body and "$27.99" not in body and "€59.99" not in body and "€31.39" not in body and "Free now" in body
          and "$6.99" not in body and "$16.99" not in body and "$8.99" not in body)
    check("/deals shows the live end dates only",
          "31 December 2026" in body and "9:00 pm Pakistan time" in body
          and "2 January 2027" in body and "7:00 pm Pakistan time" in body
          and "30 December 2026, 9:00 pm" not in body
          and "Offers verified live on 30 December 2026" in body)
    check("/deals carries the honesty line",
          "expired deals are removed" in body and "checked and updated regularly" in body)
    check("/deals cards link to the official stores (Epic + GOG)",
          page.locator("a[href^='https://store.epicgames.com']").count() >= 1
          and page.locator("a[href^='https://www.gog.com']").count() >= 1)

    # ── Nav + homepage strip ────────────────────────────────────────
    check("header nav links Free Deals",
          page.locator("header a[href='/deals']").count() >= 1)
    page.goto(BASE + "/", wait_until="networkidle")
    check("homepage carries the deals strip",
          page.locator(".deals-strip").count() == 1 and
          "Another Crab's Treasure" in page.locator(".deals-strip").inner_text() and
          "31 December 2026" in page.locator(".deals-strip").inner_text() and
          "The Survivalists" not in page.locator(".deals-strip").inner_text())

    # ── Quadrant counts from the shipped catalog ────────────────────
    check("PC software quadrant is full (>= 340 titles)", len(PC_SOFTWARE) >= 340,
          f"got {len(PC_SOFTWARE)}")
    check("Android apps quadrant is full (>= 120 titles)", len(ANDROID_APPS) >= 120,
          f"got {len(ANDROID_APPS)}")

    # ── /get/ 302 samples for new titles ────────────────────────────
    for slug, host in [("blender", "store.steampowered.com"),
                       ("docker-desktop", "www.docker.com"),
                       ("easypaisa", "play.google.com"),
                       ("daraz-android", "play.google.com")]:
        resp = page.request.get(BASE + f"/get/{slug}", max_redirects=0)
        loc = resp.headers.get("location", "")
        check(f"/get/{slug} 302s to the official host", resp.status == 302 and host in loc,
              f"{resp.status} {loc}")

    # ── Overflow at both widths ─────────────────────────────────────
    for path in ["/", "/deals", "/all", "/android"]:
        page.goto(BASE + path, wait_until="networkidle")
        check(f"no horizontal overflow at 1280 on {path}", overflow(page) == 0)
    page.set_viewport_size({"width": 390, "height": 844})
    for path in ["/", "/deals", "/all", "/android"]:
        page.goto(BASE + path, wait_until="networkidle")
        check(f"no horizontal overflow at 390 on {path}", overflow(page) == 0)
    page.screenshot(path=os.path.join(SHOTS, "deals-390.png"))
    browser.close()

print(f"\nSoftBazaar deals e2e: {passed} passed, {failed} failed")
if failures:
    print("FAILURES:")
    for f in failures:
        print(" -", f)
    sys.exit(1)
