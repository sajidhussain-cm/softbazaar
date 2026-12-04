#!/usr/bin/env python3
"""SoftBazaar retest-fix pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Covers the 2026-12-02 re-test report fixes: ranked search, /all +
category browsers, branded 404s, shelf totals, Newly Added mix,
report-form name, privacy mailto, bylines + related blocks, the
compare-any-two tool, download click feedback, footer light mark,
header pill link, chip-rail arrows, Battle.net icon.
Run with the Vibe Builder venv python.
"""
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = "http://localhost:3100"
results = []


def check(name, ok, detail=""):
    results.append((name, ok))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # ── Ranked search ─────────────────────────────────────────────
    page.goto(BASE + "/search?q=video+editor", wait_until="networkidle")
    cards = page.locator(".grid .card")
    n = cards.count()
    hrefs = cards.locator("a.card-top").evaluate_all("els => els.map(e => e.getAttribute('href'))")
    check("search 'video editor' returns the whole shelf (>=12)",
          n >= 12, f"{n} results")
    page.goto(BASE + "/search?q=browser", wait_until="networkidle")
    n_br = page.locator(".grid .card").count()
    first_five = page.locator(".grid .card a.card-top").evaluate_all(
        "els => els.slice(0, 5).map(e => e.getAttribute('href'))")
    check("search 'browser' trims the noise tail (<=16)", n_br <= 16, f"{n_br} results")
    check("search placeholder uses the fixed example queries",
          "video editor" in (page.locator("input[type='search']").first.get_attribute("placeholder") or ""))

    # ── /all catalogue ────────────────────────────────────────────
    page.goto(BASE + "/all", wait_until="networkidle")
    check("/all shows the full PC count (platform split default)",
          "217 titles" in page.locator(".catalog-count").inner_text(),
          page.locator(".catalog-count").inner_text())
    n0 = page.locator(".grid .card").count()
    page.click(".load-more")
    page.wait_for_timeout(300)
    n1 = page.locator(".grid .card").count()
    check("/all load-more reveals more cards", n1 > n0, f"{n0} -> {n1}")
    page.select_option(".catalog-filters select >> nth=1", "paid")
    page.wait_for_timeout(300)
    cnt = page.locator(".catalog-count").inner_text()
    check("/all licence filter narrows to the paid shelf", "22 titles" in cnt, cnt)
    page.select_option(".catalog-filters select >> nth=1", "all")
    page.select_option(".catalog-filters select >> nth=3", "newest")
    page.wait_for_timeout(300)
    first_name = page.locator(".grid .card .card-name").first.inner_text()
    check("/all sort 'newest' puts a latest addition first",
          first_name in ("SponsorBlock", "Dark Reader", "Bitwarden", "uBlock Origin", "Facebook Container"),
          first_name)

    # ── Category page furniture ───────────────────────────────────
    page.goto(BASE + "/category/browsers", wait_until="networkidle")
    crumb = page.locator(".crumb").inner_text()
    check("category page has a breadcrumb", "Home" in crumb and "All software" in crumb, crumb.strip())
    check("category page shows its total",
          "12 titles" in page.locator(".catalog-count").inner_text(),
          page.locator(".catalog-count").inner_text())

    # ── Homepage: shelf totals, pill, newly added, chip arrows ────
    page.goto(BASE + "/", wait_until="networkidle")
    shelf_counts = page.locator("#top-shelves .shelf-head .count").evaluate_all(
        "els => els.map(e => e.textContent.trim())")
    check("homepage shelf labels show category totals (12 for Browsers)",
          "12 titles" in shelf_counts, str(shelf_counts[:4]))
    pill = page.locator("a.header-pill")
    check("header pill is a link to /all",
          pill.count() == 1 and (pill.get_attribute("href") or "") == "/all")
    newly = page.locator("section.shelf", has_text="Newly added")
    added_badges = newly.locator(".card-added").count()
    free_badges = newly.locator(".badge", has_text="Free").count()
    check("Newly Added cards carry Added-date badges", added_badges >= 8, f"{added_badges} badges")
    check("Newly Added mixes free titles in", free_badges >= 2, f"{free_badges} free badges")
    arrow = page.locator(".chip-arrow.right")
    check("chip rail shows its right scroll arrow", arrow.is_visible())
    sl0 = page.evaluate("document.querySelector('.chip-row').scrollLeft")
    arrow.click()
    page.wait_for_timeout(600)
    sl1 = page.evaluate("document.querySelector('.chip-row').scrollLeft")
    check("chip rail arrow scrolls the row", sl1 > sl0, f"{sl0} -> {sl1}")
    foot_src = page.evaluate("document.querySelector('.site-footer .brand-mark').getAttribute('src')")
    check("footer uses the light brand mark", foot_src == "/brand-mark-light.png", str(foot_src))

    # ── Download click feedback (a new-tab PAGE title) ────────────
    page.goto(BASE + "/category/gaming", wait_until="networkidle")
    bn_icon = page.evaluate(
        "document.querySelector('a.card-top[href=\"/software/battle-net\"] img')?.getAttribute('src') || ''")
    check("Battle.net card renders the real icon", bn_icon == "/icons/battle-net.png", bn_icon)
    btn = page.locator(".card a.dl-btn[target='_blank']").first
    if btn.count():
        btn.click()
        page.wait_for_timeout(400)
        note = page.locator(".dl-note").first
        check("download click shows the in-page confirmation + fallback link",
              note.count() == 1 and "use this direct link" in note.inner_text(),
              note.inner_text()[:80] if note.count() else "no note")
    else:
        check("download click shows the in-page confirmation + fallback link", False, "no _blank card button found")

    # ── Report form shows the NAME ────────────────────────────────
    page.goto(BASE + "/report?software=vlc-media-player", wait_until="networkidle")
    check("report page heading names the software",
          "VLC Media Player" in page.locator("h2").first.inner_text())
    val = page.locator(".contact-form input[type='text']").nth(1).input_value()
    check("report form is pre-filled with the name, not the slug",
          val == "VLC Media Player", val)

    # ── Privacy mailto ────────────────────────────────────────────
    page.goto(BASE + "/privacy", wait_until="networkidle")
    check("privacy page email is a mailto link",
          page.locator(".prose a[href^='mailto:']").count() == 1)

    # ── Guides + comparisons: byline + related ────────────────────
    page.goto(BASE + "/guides/best-free-video-editors-windows", wait_until="networkidle")
    by = page.locator(".byline").inner_text()
    check("guide carries author/date/reading-time byline",
          "Sajid Hussain" in by and "min read" in by and "2026" in by, by.strip())
    check("guide carries a related-reading block",
          page.locator(".related").count() == 1 and "Keep reading" in page.locator(".related").inner_text())
    page.goto(BASE + "/compare/vlc-media-player-vs-kodi", wait_until="networkidle")
    by2 = page.locator(".byline").inner_text()
    check("comparison carries a byline", "Sajid Hussain" in by2 and "min read" in by2, by2.strip())
    check("comparison carries a related-reading block", page.locator(".related").count() == 1)

    # ── Compare-any-two tool ──────────────────────────────────────
    page.goto(BASE + "/compare", wait_until="networkidle")
    sels = page.locator(".compare-pick-row select")
    sels.nth(0).select_option("google-chrome")
    sels.nth(1).select_option("mozilla-firefox")
    page.wait_for_timeout(300)
    table = page.locator(".compare-tool .vs-table")
    check("compare tool renders the fact table for any two titles",
          table.count() == 1 and "Licence" in table.inner_text() and "Platforms" in table.inner_text())

    # ── Branded 404s ──────────────────────────────────────────────
    pre_404_errors = len(errors)
    resp = page.goto(BASE + "/definitely-not-a-page", wait_until="networkidle")
    check("top-level 404 is the branded page",
          resp.status == 404 and "This shelf is empty" in page.content())
    resp = page.goto(BASE + "/software/no-such-title", wait_until="networkidle")
    check("store 404 is the branded page with a real 404 status",
          resp.status == 404 and "This shelf is empty" in page.content())

    # The two intentional 404 navigations log a document-load console
    # error each; anything else counts against the pass.
    real_errors = [e for e in errors[pre_404_errors:] if "status of 404" not in e]
    check("zero console/page errors across the pass",
          not errors[:pre_404_errors] and not real_errors,
          "; ".join((errors[:pre_404_errors] + real_errors)[:3]))
    browser.close()

passed = sum(1 for _, ok in results if ok)
print(f"\nE2E-RETEST: {passed}/{len(results)} passed")
sys.exit(0 if passed == len(results) else 1)
