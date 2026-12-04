#!/usr/bin/env python3
"""SoftBazaar feature-expansion pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Covers the 13 owner-approved features + item 14 (same-tab downloads for
genuine direct files): contact band submissions landing in the admin
Inbox, the /report flow, per-title reviews (pending -> approve ->
published + aggregate markup), newsletter signup + admin list + CSV,
download counting at the gateway, alternatives, fuller info, guides,
comparisons, search suggestions, share row, and PWA signals.
Run with the Vibe Builder venv python.
"""
import json
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = "http://localhost:3100"
ROOT = os.path.expanduser("~/workspace/softbazaar")
SHOTS = os.path.join(ROOT, "screenshots")
os.makedirs(SHOTS, exist_ok=True)

results = []


def check(name, ok, detail=""):
    results.append((name, ok))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))


def downloads_count(slug):
    try:
        with open(os.path.join(ROOT, "data", "downloads.json")) as f:
            return json.load(f).get(slug, 0)
    except Exception:
        return 0


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # ── Home: band, newsletter, newly added, item-14 button targets ──
    page.goto(BASE + "/", wait_until="networkidle")
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 1440 overflow 0px", overflow == 0, f"{overflow}px")
    check("contact band present", page.locator(".contact-band").count() == 1)
    check("newsletter strip present", page.locator(".nl-strip").count() == 1)
    check("newly added shelf present with the newest PC titles (extension batch)",
          "Newly added" in page.content() and page.locator("a[href='/software/sponsorblock-extension']").count() >= 1)

    # Item 14 — VLC is a genuine direct file: same-tab gateway button.
    vlc_btn = page.locator("a.dl-btn[href='/get/vlc-media-player']").first
    check("FILE title button href is the gateway", vlc_btn.count() == 1)
    check("FILE title button has NO target=_blank",
          vlc_btn.get_attribute("target") is None,
          f"target={vlc_btn.get_attribute('target')}")
    # Lightworks is page-type free: keeps the new tab.
    page.goto(BASE + "/software/lightworks", wait_until="networkidle")
    lw_btn = page.locator("a.dl-btn.big").first
    check("PAGE title button keeps target=_blank", lw_btn.get_attribute("target") == "_blank")
    check("PAGE title button still routes via the gateway",
          lw_btn.get_attribute("href") == "/get/lightworks")
    # Paid: routes via the gateway in a new tab, labelled "Get from the
    # official website" (owner wording pass, 2026-12-04).
    page.goto(BASE + "/software/microsoft-365", wait_until="networkidle")
    ms_btn = page.locator("a.dl-btn.big").first
    check("paid button keeps target=_blank and routes via the gateway",
          ms_btn.get_attribute("target") == "_blank"
          and (ms_btn.get_attribute("href") or "") == "/get/microsoft-365")
    check("paid button says 'Get from the official website'",
          ms_btn.inner_text().strip() == "Get from the official website")

    # ── Detail page (VLC): fuller info, alternatives, share, reviews ──
    page.goto(BASE + "/software/vlc-media-player", wait_until="networkidle")
    html = page.content()
    check("detail shows verified version", "3.0.24" in html)
    check("detail shows verified size", "43 MB" in html)
    check("detail shows verified Windows range", "Windows XP SP3 to Windows 11" in html)
    check("alternatives shelf leads with the hand-mapped rival (Kodi)",
          page.locator(".shelf a[href='/software/kodi']").count() >= 1)
    check("share row has a WhatsApp link",
          page.locator("a.share-btn.wa[href^='https://wa.me/']").count() == 1)
    check("report link points at the report flow",
          page.locator("a[href='/report?software=vlc-media-player']").count() == 1)
    check("no aggregate markup before any approved review",
          "aggregateRating" not in html)
    page.screenshot(path=f"{SHOTS}/features-detail-vlc-1440.png")

    # Submit a review (goes to pending, must NOT appear yet).
    page.fill(".review-form input[type='text']", "E2E Tester")
    page.click(".star-pick-btn:nth-child(5)")
    page.fill(".review-form textarea", "Plays every file I throw at it. E2E review.")
    page.click(".review-form .contact-submit")
    page.wait_for_selector(".review-done", timeout=10000)
    check("review submission lands in the pending state",
          "checked by hand before they appear" in page.content())
    check("pending review is not published on the page",
          "E2E review." not in page.locator(".review-list").inner_text() if page.locator(".review-list").count() else True)

    # ── Report flow ───────────────────────────────────────────────────
    page.goto(BASE + "/report?software=vlc-media-player", wait_until="networkidle")
    check("report page is pre-set for the title",
          "Report an issue with VLC Media Player" in page.content())
    page.fill(".contact-form input[type='text'] >> nth=0", "E2E Reporter")
    page.fill(".contact-form input[type='email']", "reporter@example.com")
    page.fill(".contact-form textarea", "The download link worked in the E2E run.")
    page.click(".contact-form .contact-submit")
    page.wait_for_selector(".contact-done", timeout=10000)
    check("report submission succeeds", "message received" in page.content())

    # ── Home band: request + newsletter ───────────────────────────────
    page.goto(BASE + "/", wait_until="networkidle")
    page.evaluate("document.querySelector('.contact-band').scrollIntoView()")
    page.fill(".contact-form input[type='text'] >> nth=0", "E2E Requester")
    page.fill(".contact-form input[type='email']", "requester@example.com")
    page.fill(".contact-form input[type='text'] >> nth=1", "Totally Missing App")
    page.fill(".contact-form textarea", "Please add Totally Missing App to the shelves.")
    page.click(".contact-form .contact-submit")
    page.wait_for_selector(".contact-done", timeout=10000)
    check("band request submission succeeds", "message received" in page.content())
    page.screenshot(path=f"{SHOTS}/features-contact-band-1440.png")

    page.evaluate("document.querySelector('.nl-strip').scrollIntoView()")
    page.fill(".nl-strip input[type='email']", "reader@example.com")
    page.click(".nl-strip .nl-row button")
    page.wait_for_selector(".nl-done", timeout=10000)
    check("newsletter signup succeeds", "on the list" in page.content())

    # ── Gateway counting (item 3 + item 14 both go through /get/) ────
    before = downloads_count("vlc-media-player")
    resp = page.request.get(BASE + "/get/vlc-media-player", max_redirects=0)
    check("gateway still 302s to the maker file",
          resp.status == 302 and "videolan" in (resp.headers.get("location") or ""))
    after = downloads_count("vlc-media-player")
    check("gateway increments the download count", after == before + 1, f"{before} -> {after}")
    resp = page.request.get(BASE + "/get/lightworks", max_redirects=0)
    check("page-type title also counts via the gateway", resp.status == 302)

    # ── Guides + comparisons ──────────────────────────────────────────
    page.goto(BASE + "/guides", wait_until="networkidle")
    check("guides index lists the three starter guides",
          page.locator(".guide-card").count() == 3)
    page.goto(BASE + "/guides/best-free-video-editors-windows", wait_until="networkidle")
    check("video editors guide carries real titles",
          "DaVinci Resolve" in page.content() and "Shotcut" in page.content())
    page.screenshot(path=f"{SHOTS}/features-guide-1440.png")
    page.goto(BASE + "/compare", wait_until="networkidle")
    check("compare index lists six pairs", page.locator(".guide-card").count() == 6)
    page.goto(BASE + "/compare/google-chrome-vs-mozilla-firefox", wait_until="networkidle")
    check("comparison renders facts + verdict",
          "The verdict" in page.content() and "Enhanced Tracking Protection" in page.content())
    page.goto(BASE + "/compare/libreoffice-vs-microsoft-365", wait_until="networkidle")
    check("office comparison renders both sides",
          "LibreOffice" in page.content() and "Microsoft 365" in page.content())
    page.screenshot(path=f"{SHOTS}/features-compare-1440.png")

    # ── Search suggestions ────────────────────────────────────────────
    page.goto(BASE + "/", wait_until="networkidle")
    page.fill(".hero .search-box input", "firef")
    page.wait_for_selector(".suggest-item", timeout=10000)
    check("suggestion dropdown offers Mozilla Firefox",
          "Mozilla Firefox" in page.locator(".suggest").inner_text())
    page.click(".suggest-item >> nth=0")
    page.wait_for_url("**/software/mozilla-firefox", timeout=10000)
    check("clicking a suggestion opens the title page", "mozilla-firefox" in page.url)
    page.goto(BASE + "/", wait_until="networkidle")
    page.fill(".hero .search-box input", "vlc")
    page.wait_for_selector(".suggest-item", timeout=10000)
    page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    page.wait_for_url("**/software/vlc-media-player", timeout=10000)
    check("keyboard: ArrowDown + Enter opens the highlighted title",
          "vlc-media-player" in page.url)

    # ── PWA signals ───────────────────────────────────────────────────
    man = page.request.get(BASE + "/manifest.webmanifest")
    check("manifest served", man.ok)
    mdata = man.json()
    check("manifest has name + 192/512 icons",
          "SoftBazaar" in mdata.get("name", "")
          and any(i.get("sizes") == "192x192" for i in mdata.get("icons", []))
          and any(i.get("sizes") == "512x512" for i in mdata.get("icons", [])))
    icon = page.request.get(BASE + "/icons-pwa/icon-512.png")
    check("manifest icon resolves", icon.ok)
    check("theme-color meta present",
          page.locator("meta[name='theme-color']").count() >= 1)
    page.wait_for_function(
        "navigator.serviceWorker && navigator.serviceWorker.getRegistration().then(r => !!r)",
        timeout=10000,
    )
    check("service worker registers", True)

    # ── Mobile overflow on the new surfaces ───────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("pageerror", lambda e: errors.append(str(e)))
    for path in ["/", "/software/vlc-media-player", "/guides", "/compare/libreoffice-vs-microsoft-365", "/report?software=vlc-media-player"]:
        mob.goto(BASE + path, wait_until="networkidle")
        ov = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        check(f"390px overflow 0 on {path}", ov == 0, f"{ov}px")
    mob.goto(BASE + "/", wait_until="networkidle")
    mob.screenshot(path=f"{SHOTS}/features-home-390.png")

    # ── Admin: inbox, reviews approval, subscribers, dashboard ────────
    adm = browser.new_page(viewport={"width": 1440, "height": 900})
    adm.goto(BASE + "/admin/login", wait_until="networkidle")
    adm.fill("#pw", "softbazaar-admin")
    adm.click("button[type='submit']")
    adm.wait_for_url("**/admin", timeout=15000)
    check("dashboard shows top downloads with the counted title",
          "Top downloads" in adm.content() and "VLC Media Player" in adm.content())
    adm.screenshot(path=f"{SHOTS}/features-admin-dashboard-1440.png")

    adm.goto(BASE + "/admin/inbox", wait_until="networkidle")
    adm.wait_for_selector("table.admin-table", timeout=10000)
    inbox = adm.content()
    check("inbox holds the report submission", "E2E Reporter" in inbox)
    check("inbox holds the band request", "Totally Missing App" in inbox)
    adm.screenshot(path=f"{SHOTS}/features-admin-inbox-1440.png")

    adm.goto(BASE + "/admin/reviews", wait_until="networkidle")
    adm.wait_for_selector("table.admin-table", timeout=10000)
    check("review waits in the moderation queue", "E2E review." in adm.content())
    adm.get_by_role("button", name="Approve").first.click()
    adm.wait_for_timeout(1200)
    adm.screenshot(path=f"{SHOTS}/features-admin-reviews-1440.png")

    page.goto(BASE + "/software/vlc-media-player", wait_until="networkidle")
    check("approved review is published on the title page",
          "E2E review." in page.content() and "E2E Tester" in page.content())
    check("aggregate markup appears once a review is approved",
          "aggregateRating" in page.content())

    adm.goto(BASE + "/admin/subscribers", wait_until="networkidle")
    adm.wait_for_selector("table.admin-table", timeout=10000)
    check("subscriber list holds the signup", "reader@example.com" in adm.content())
    csv = adm.request.get(BASE + "/api/admin/subscribers/export")
    check("CSV export works", csv.ok and "reader@example.com" in csv.text())

    check("no console/page errors across the run", not errors, "; ".join(errors[:3]))
    browser.close()

failed = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(failed)}/{len(results)} feature checks passed")
if failed:
    print("FAILED:", *failed, sep="\n - ")
    sys.exit(1)
