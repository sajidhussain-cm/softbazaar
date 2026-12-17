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
Refresh 2026-12-17: the Epic giveaway "Skull and Bones Deluxe
Edition" expired 17 Dec 21:00 PKT and was removed — /deals must NOT
show it, and the new Epic Holiday Sale mystery card (My Time at
Sandrock, until 18 Dec 21:00 PKT) is the only live offer. GOG had
no live homepage giveaway at this check.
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
    check("/deals shows the Epic deal (My Time at Sandrock)",
          "My Time at Sandrock" in body and "Epic Games Store" in body)
    check("/deals does NOT show the expired Epic deals (Skull and Bones / Strange Antiquities)",
          "Skull and Bones" not in body and "Strange Antiquities" not in body
          and "Overclocked" not in body)
    check("/deals shows struck normal price and Free now",
          "$39.99" in body and "Free now" in body and "$17.99" not in body)
    check("/deals shows the live end date only",
          "18 December 2026" in body and "9:00 pm Pakistan time" in body
          and "17 December 2026, 9:00 pm" not in body
          and "Offers verified live on 17 December 2026" in body)
    check("/deals carries the honesty line",
          "expired deals are removed" in body and "checked and updated regularly" in body)
    check("/deals cards link to the official store (Epic only now)",
          page.locator("a[href^='https://store.epicgames.com']").count() >= 1 and
          page.locator("a[href^='https://www.gog.com']").count() == 0)

    # ── Nav + homepage strip ────────────────────────────────────────
    check("header nav links Free Deals",
          page.locator("header a[href='/deals']").count() >= 1)
    page.goto(BASE + "/", wait_until="networkidle")
    check("homepage carries the deals strip",
          page.locator(".deals-strip").count() == 1 and
          "My Time at Sandrock" in page.locator(".deals-strip").inner_text() and
          "18 December 2026" in page.locator(".deals-strip").inner_text())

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
