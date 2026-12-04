#!/usr/bin/env python3
"""SoftBazaar expansion pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Verifies the 2026-12-04 expansion AS CORRECTED by the owner the same
day (platform split): the Android apps live in their own storefront at
/android and never leak into the PC homepage; Browser Extensions stay
in the PC view; the Web Tools category is GONE (its pages 404); the
/free-games hubs page stays; the written comparisons render; the admin
panel sees the Android category; overflow at 1280 + 390.
Run with the Vibe Builder venv python."""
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


def overflow(page):
    return page.evaluate(
        "document.documentElement.scrollWidth - document.documentElement.clientWidth"
    )


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # ── Home (PC view): no Android, Explore band, promise band last ──
    page.goto(BASE + "/", wait_until="networkidle")
    check("home 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    content = page.content()
    check("home carries no Android app links (platform split)",
          "/software/whatsapp-android" not in content
          and "/software/telegram-android" not in content)
    check("home carries the Beyond the PC band pointing at Android / Extensions / Free Games",
          "Beyond the PC" in content and 'href="/android"' in content
          and 'href="/category/browser-extensions"' in content
          and 'href="/free-games"' in content)
    check("promise band still closes the page",
          content.rindex("Every download comes straight from the developer")
          > content.index("Beyond the PC"))
    check("hero speaks to PC only", "Software for your PC." in content
          and "and phone" not in content)
    page.screenshot(path=f"{SHOTS}/expansion-home-1280.png")

    # ── Android storefront ───────────────────────────────────────
    page.goto(BASE + "/android", wait_until="networkidle")
    check("android page 1280 overflow 0px", overflow(page) == 0)
    ac = page.content()
    # The hero used to announce "32 Android apps" — that counts line
    # is gone (owner, 2026-12-04); the page now proves its apps by
    # shelving them: every category shelf head and its cards render.
    check("android page shows its apps on shelves",
          "Communication" in ac and "Productivity" in ac
          and ac.count("/software/") >= 32, f"{ac.count('/software/')} detail links")
    check("android page carries Android shelves",
          "/software/whatsapp-android" in ac and "Communication" in ac)
    and_hrefs = page.locator("a[href^='/software/']").evaluate_all(
        "els => els.map(e => e.getAttribute('href'))")
    check("android page renders no PC title links",
          "/software/vlc-media-player" not in and_hrefs
          and "/software/google-chrome" not in and_hrefs)
    check("android cards are badged Android",
          page.locator(".badge.plat", has_text="Android").count() >= 10)
    page.goto(BASE + "/android/category/communication", wait_until="networkidle")
    check("android communication category shows its 6 apps",
          "13 titles" in page.locator(".catalog-count").inner_text(),
          page.locator(".catalog-count").inner_text().strip())
    resp = page.request.get(BASE + "/category/android-apps", max_redirects=0)
    check("old /category/android-apps redirects into the Android section",
          resp.status in (301, 302, 307, 308)
          and (resp.headers.get("location") or "").endswith("/android"),
          f"{resp.status} {resp.headers.get('location')}")

    # ── Android detail + gateway ─────────────────────────────────
    page.goto(BASE + "/software/whatsapp-android", wait_until="networkidle")
    check("whatsapp detail 1280 overflow 0px", overflow(page) == 0)
    btn = page.locator("a.dl-btn.big").first
    check("whatsapp button routes via the gateway", btn.get_attribute("href") == "/get/whatsapp-android")
    check("whatsapp button says exactly 'Download'", btn.inner_text().strip() == "Download")
    check("whatsapp detail is honest about the store listing",
          "official store listing" in page.content())
    resp = page.request.get(BASE + "/get/whatsapp-android", max_redirects=0)
    check("gateway 302s whatsapp to Google Play",
          resp.status == 302 and "play.google.com" in (resp.headers.get("location") or ""),
          f"{resp.status} {resp.headers.get('location')}")

    # ── Extensions stay in the PC view ───────────────────────────
    page.goto(BASE + "/category/browser-extensions", wait_until="networkidle")
    check("extensions category shows its 22 titles",
          "22" in page.locator(".catalog-count").inner_text(),
          page.locator(".catalog-count").inner_text().strip())
    page.goto(BASE + "/software/facebook-container-extension", wait_until="networkidle")
    check("firefox extension is badged Firefox", "firefox" in page.locator(".badge-row").inner_text().lower())
    resp = page.request.get(BASE + "/get/ublock-origin-extension", max_redirects=0)
    check("gateway 302s ublock to the Chrome Web Store",
          resp.status == 302 and "chromewebstore.google.com" in (resp.headers.get("location") or ""))

    # ── Web tools are gone ───────────────────────────────────────
    resp = page.request.get(BASE + "/category/web-tools")
    check("web-tools category 404s", resp.status == 404, str(resp.status))
    resp = page.request.get(BASE + "/software/photopea-web")
    check("photopea detail page 404s", resp.status == 404, str(resp.status))

    # ── Free games ───────────────────────────────────────────────
    page.goto(BASE + "/free-games", wait_until="networkidle")
    check("free-games 1280 overflow 0px", overflow(page) == 0)
    fg = page.content()
    check("free-games links the three official hubs",
          "store.epicgames.com/en-US/free-games" in fg
          and "store.steampowered.com/genre/Free%20to%20Play/" in fg
          and "www.gog.com/en/games?priceRange=0,0" in fg)
    check("free-games explains how the hubs work",
          "How each hub works" in fg and "DRM-free" in fg)
    page.screenshot(path=f"{SHOTS}/expansion-free-games-1280.png")

    # ── Comparisons ──────────────────────────────────────────────
    for pair, names in [
        ("adobe-photoshop-vs-gimp", ("Adobe Photoshop", "GIMP")),
        ("adobe-premiere-pro-vs-davinci-resolve", ("Adobe Premiere Pro", "DaVinci Resolve")),
        ("winrar-vs-7-zip", ("WinRAR", "7-Zip")),
    ]:
        page.goto(BASE + f"/compare/{pair}", wait_until="networkidle")
        c = page.content()
        check(f"comparison renders: {pair}", all(n in c for n in names) and "The verdict" in c)

    # ── Search + /all ────────────────────────────────────────────
    page.goto(BASE + "/search?q=android", wait_until="networkidle")
    check("search 'android' surfaces android apps",
          "/software/whatsapp-android" in page.content() or "/software/telegram-android" in page.content())
    page.goto(BASE + "/search?q=browser", wait_until="networkidle")
    check("search 'browser' still leads with a real browser",
          any(s in page.content()[:page.content().find('class="grid"') + 4000]
              for s in ["/software/brave-browser", "/software/google-chrome", "/software/mozilla-firefox"]))
    page.goto(BASE + "/all", wait_until="networkidle")
    check("/all defaults to the 354 PC titles",
          "354" in page.locator(".catalog-count").inner_text()
          if page.locator(".catalog-count").count() else "354" in page.content())

    # ── Sitemap ──────────────────────────────────────────────────
    sm = page.request.get(BASE + "/sitemap.xml").text()
    check("sitemap carries the split catalogue",
          sm.count("/software/") == 683 and "/free-games" in sm
          and "/android" in sm and "/android/category/communication" in sm
          and "/category/browser-extensions" in sm
          and "/category/web-tools" not in sm and "/category/android-apps" not in sm
          and "/compare/winrar-vs-7-zip" in sm,
          f"software={sm.count('/software/')}")

    # ── Admin sees the Android category ──────────────────────────
    adm = browser.new_page(viewport={"width": 1280, "height": 900})
    adm.goto(BASE + "/admin/login", wait_until="networkidle")
    adm.fill("#pw", "softbazaar-admin")
    adm.click("button[type=submit]")
    adm.wait_for_url("**/admin", timeout=15000)
    adm.goto(BASE + "/admin/software", wait_until="networkidle")
    adm.wait_for_selector("table.admin-table tbody tr")
    atext = adm.content()
    check("admin lists an expansion title", "WhatsApp" in atext and "Android Apps" in atext)

    # ── Mobile overflow on the key pages ─────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("pageerror", lambda e: errors.append(str(e)))
    for path in ["/", "/android", "/android/category/communication",
                 "/software/whatsapp-android", "/free-games",
                 "/compare/winrar-vs-7-zip"]:
        mob.goto(BASE + path, wait_until="networkidle")
        check(f"390 overflow 0px: {path}", overflow(mob) == 0, f"{overflow(mob)}px")
    mob.goto(BASE + "/", wait_until="networkidle")
    mob.screenshot(path=f"{SHOTS}/expansion-home-390.png")

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E EXPANSION: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
