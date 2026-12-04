#!/usr/bin/env python3
"""SoftBazaar platform-split pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Verifies the owner's 2026-12-04 corrections:
- PC and Android are fully separated: the PC homepage carries ZERO
  Android titles; /android carries ONLY Android titles in >=4 Android
  categories; /all toggles strictly by platform (default PC).
- Web Tools are gone: the category 404s and all 11 listings 404.
- Button wording: free buttons say exactly "Download"; paid cards say
  "Get" and lead to the detail page, whose action reads "Get from the
  official website" via /get/.
- The commission note sits on detail pages (free + paid), conditionally
  worded; /get/ still 302s to the official URLs (all affiliateUrl
  values are empty, so the official URL is used).
- 0px overflow at 1280 + 390 on home, /android, /all, a detail page.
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
ANDROID = [e for e in CATALOG if e["category"] == "android-apps"]
PC = [e for e in CATALOG if e["category"] != "android-apps"]
WEB_TOOL_SLUGS = [
    "photopea-web", "canva-web", "capcut-web", "remove-bg-web",
    "ilovepdf-web", "smallpdf-web", "google-docs-web", "figma-web",
    "notion-web", "chatgpt-web", "we-transfer-web",
]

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

    # ── PC homepage: switch present, ZERO Android titles ─────────
    page.goto(BASE + "/", wait_until="networkidle")
    check("home 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    check("home carries the platform switch",
          page.locator(".platform-switch[aria-label='Choose a platform']").count() == 1
          and page.locator(".platform-switch[aria-label='Choose a platform'] .ps-opt.on").inner_text().strip() == "PC Software")
    home_hrefs = page.locator("a[href^='/software/']").evaluate_all(
        "els => els.map(e => e.getAttribute('href'))")
    leaked = [e["slug"] for e in ANDROID if f"/software/{e['slug']}" in home_hrefs]
    check("PC homepage contains ZERO Android titles", leaked == [], f"leaked: {leaked[:5]}")
    pill = page.locator(".header-pill").inner_text().replace("\xa0", " ")
    check("home header pill counts per platform",
          "217 PC titles" in pill and "32 Android apps" in pill, pill.strip())

    # ── /android: ONLY Android titles, >=4 Android categories ────
    page.goto(BASE + "/android", wait_until="networkidle")
    check("/android 1280 overflow 0px", overflow(page) == 0)
    and_hrefs = page.locator("a[href^='/software/']").evaluate_all(
        "els => els.map(e => e.getAttribute('href'))")
    # Games sections (2026-12-04): /android also carries its curated
    # Top Android Games shelf — Android games belong to this storefront;
    # PC software and PC games must never leak in.
    leaked_pc = [e["slug"] for e in CATALOG
                 if e["category"] not in ("android-apps", "android-games")
                 and f"/software/{e['slug']}" in and_hrefs]
    check("/android contains ONLY Android titles", leaked_pc == [], f"leaked: {leaked_pc[:5]}")
    cats = page.locator("#top-shelves .shelf").count()
    cat_chips = page.locator("a.chip[href^='/android/category/']").count()
    check("/android shows >=4 Android categories", cats >= 4 and cat_chips >= 4,
          f"{cats} shelves, {cat_chips} category chips")
    check("/android switch marks Android active",
          page.locator(".platform-switch[aria-label='Choose a platform'] .ps-opt.on").inner_text().strip() == "Android Apps")
    # Scoped to the app shelves: the Top Android Games shelf below them
    # follows the same licence rule (paid games say "Get"), while every
    # Android APP is free, so its button must say exactly "Download".
    check("every Android app card button says exactly 'Download'",
          page.locator("#top-shelves .card a.dl-btn").count() > 0
          and all(t.strip() == "Download"
                  for t in page.locator("#top-shelves .card a.dl-btn").all_inner_texts()))
    page.screenshot(path=f"{SHOTS}/split-android-1280.png")

    # ── /all toggle: strict per platform ─────────────────────────
    page.goto(BASE + "/all", wait_until="networkidle")
    check("/all 1280 overflow 0px", overflow(page) == 0)
    check("/all defaults to PC (217 titles, no Android cards)",
          "217 titles" in page.locator(".catalog-count").inner_text()
          and page.locator("a[href^='/software/whatsapp']").count() == 0)
    page.goto(BASE + "/all?platform=android", wait_until="networkidle")
    check("/all?platform=android shows the 32 Android apps only",
          "32 titles" in page.locator(".catalog-count").inner_text()
          and page.locator("a[href='/software/instagram-android']").count() >= 1
          and page.locator("a[href='/software/vlc-media-player']").count() == 0,
          page.locator(".catalog-count").inner_text().strip())

    # ── Web Tools are gone ───────────────────────────────────────
    resp = page.request.get(BASE + "/category/web-tools")
    check("/category/web-tools returns 404", resp.status == 404, str(resp.status))
    alive = []
    for slug in WEB_TOOL_SLUGS:
        r = page.request.get(BASE + f"/software/{slug}")
        if r.status != 404:
            alive.append((slug, r.status))
    check("all 11 web-tool listings return 404", alive == [], str(alive))
    resp = page.request.get(BASE + "/get/photopea-web", max_redirects=0)
    check("gateway 404s a removed web tool", resp.status == 404, str(resp.status))

    # ── Button wording ───────────────────────────────────────────
    page.goto(BASE + "/category/browsers", wait_until="networkidle")
    free_btn = page.locator(".card a.dl-btn[href^='/get/']").first
    check("free card button text is exactly 'Download'",
          free_btn.inner_text().strip() == "Download", free_btn.inner_text().strip())
    check("no card anywhere on the page carries the old per-button phrasing",
          "on the official site" not in page.content()
          and "on the official store" not in page.content())
    page.goto(BASE + "/category/office-productivity", wait_until="networkidle")
    paid_card = page.locator("article.card", has=page.locator("a[href='/software/microsoft-365']")).first
    paid_btn = paid_card.locator("a.dl-btn")
    check("paid card button says exactly 'Get'",
          paid_btn.inner_text().strip() == "Get", paid_btn.inner_text().strip())
    check("paid card button leads to our detail page",
          (paid_btn.get_attribute("href") or "") == "/software/microsoft-365")
    page.goto(BASE + "/software/microsoft-365", wait_until="networkidle")
    big = page.locator("a.dl-btn.big").first
    check("paid detail page contains 'Get from the official website'",
          big.inner_text().strip() == "Get from the official website")
    check("paid detail button routes via /get/",
          (big.get_attribute("href") or "") == "/get/microsoft-365")

    # ── Commission note: free + paid detail pages ────────────────
    for slug in ["vlc-media-player", "microsoft-365", "whatsapp-android"]:
        page.goto(BASE + f"/software/{slug}", wait_until="networkidle")
        note = page.locator(".support-note")
        check(f"support note present on /software/{slug}",
              note.count() == 1 and "may earn a small commission" in note.inner_text()
              and "no extra cost to you" in note.inner_text())
    page.goto(BASE + "/software/vlc-media-player", wait_until="networkidle")
    check("detail page 1280 overflow 0px", overflow(page) == 0)

    # ── Gateway still lands on official URLs ─────────────────────
    for slug, host in [("vlc-media-player", "get.videolan.org"),
                       ("microsoft-365", "www.microsoft.com"),
                       ("whatsapp-android", "play.google.com")]:
        resp = page.request.get(BASE + f"/get/{slug}", max_redirects=0)
        loc = resp.headers.get("location") or ""
        check(f"/get/{slug} 302s to the official host {host}",
              resp.status == 302 and host in loc, f"{resp.status} {loc}")

    # ── Search groups by platform ────────────────────────────────
    page.goto(BASE + "/search?q=vlc", wait_until="networkidle")
    sc = page.content()
    check("search groups results by platform",
          "PC software" in sc and "Android apps" in sc
          and "/software/vlc-media-player" in sc and "/software/vlc-android" in sc)

    # ── Sitemap: split routes, no web tools ──────────────────────
    import re
    sm = page.request.get(BASE + "/sitemap.xml").text()
    urls = re.findall(r"<loc>([^<]+)</loc>", sm)
    check("sitemap has ~357 URLs", 352 <= len(urls) <= 362, f"{len(urls)} URLs")
    check("sitemap carries /android and its categories",
          any(u.endswith("/android") for u in urls)
          and any("/android/category/" in u for u in urls))
    check("sitemap has no web-tools or android-apps category",
          "/category/web-tools" not in sm and "/category/android-apps" not in sm)

    # ── Mobile overflow ──────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("pageerror", lambda e: errors.append(str(e)))
    for path in ["/", "/android", "/all", "/software/vlc-media-player"]:
        mob.goto(BASE + path, wait_until="networkidle")
        check(f"390 overflow 0px: {path}", overflow(mob) == 0, f"{overflow(mob)}px")
    mob.goto(BASE + "/android", wait_until="networkidle")
    mob.screenshot(path=f"{SHOTS}/split-android-390.png")

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E PLATFORM-SPLIT: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
