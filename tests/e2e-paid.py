#!/usr/bin/env python3
"""SoftBazaar paid-catalogue pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Checks the 2026-12-02 paid integration: 22 honestly-labelled paid titles
live alongside the free ones — paid badges on cards and detail pages, the
plain paid note by the download button, no counts announced in the
header or hero (owner removed the pill and the counts line, 2026-12-04),
the trending chart carrying the top 5 of the trending set,
alias search (excel / ms office / photoshop / idm), the sitemap
grown by 22, and zero console errors / 0px overflow at 1440 + 390.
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

    # ── Home: true total everywhere, no free-only claim ───────────
    page.goto(BASE + "/", wait_until="networkidle")
    content = page.content()
    # Owner correction (2026-12-04): the header counts pill and the
    # hero counts line are gone — the header announces no totals.
    check("header carries no counts pill", page.locator(".header-pill").count() == 0)
    check("hero carries no counts line", page.locator(".hero-stats").count() == 0)
    check("home carries no 'genuinely free' claim", "genuinely free" not in content.lower())
    check("home H1 no longer claims free software", "Free software for your PC" not in content)
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("home 1440 overflow 0px", overflow == 0, f"{overflow}px")
    # Trending chart (owner, 2026-12-04): the tape is gone; the chart
    # shows the top 5 of the same trending set, ranked 1-5. Microsoft
    # 365 and Photoshop stay Featured (they ride the pick rail below),
    # but a top-5 chart no longer carries the whole featured set.
    check("trending chart shows exactly five ranked titles",
          page.locator(".trend-chart .trend-item").count() == 5,
          f"{page.locator('.trend-chart .trend-item').count()} items")
    check("trending chart ranks read 1 to 5",
          page.locator(".trend-chart .trend-rank").all_inner_texts() == ["1", "2", "3", "4", "5"],
          str(page.locator(".trend-chart .trend-rank").all_inner_texts()))
    check("no ticker tape left on the homepage", page.locator(".tape-track").count() == 0)
    # Featured shelf rows show the trial badge family, not a free badge.
    check("featured pick badge for Microsoft 365 is the trial badge",
          page.locator("#featured .pick .badge.trial", has_text="Paid · Free Trial").count() >= 1)
    page.screenshot(path=f"{SHOTS}/paid-home-1440.png", full_page=False)

    # ── Alias search ──────────────────────────────────────────────
    for q, name, slug in [
        ("excel", "Microsoft 365", "microsoft-365"),
        ("ms office", "Microsoft 365", "microsoft-365"),
        ("photoshop", "Adobe Photoshop", "adobe-photoshop"),
        ("idm", "Internet Download Manager", "internet-download-manager"),
    ]:
        page.goto(BASE + f"/search?q={q.replace(' ', '+')}", wait_until="networkidle")
        c = page.content()
        check(f"search '{q}' finds {name}", name in c)
        check(f"search '{q}' links to /software/{slug}",
              page.locator(f"a[href='/software/{slug}']").count() >= 1)

    # ── Paid detail page: Microsoft 365 (trial) ───────────────────
    page.goto(BASE + "/software/microsoft-365", wait_until="networkidle")
    c = page.content()
    check("M365 detail shows the trial badge", page.locator(".badge.trial", has_text="Paid · Free Trial").count() >= 1)
    check("M365 detail states plainly it is paid software", "is paid software" in c)
    check("M365 detail mentions the free trial by the button", "offers a free trial" in c)
    check("M365 price row shows the researched official price", "from $9.99/month" in c and "checked Dec 2026" in c)
    dl = page.locator("a.dl-btn.big")
    check("M365 detail button routes via the gateway (owner wording pass)",
          (dl.get_attribute("href") or "") == "/get/microsoft-365",
          dl.get_attribute("href") or "")
    check("M365 detail button says 'Get from the official website'",
          dl.inner_text().strip() == "Get from the official website", dl.inner_text().strip())
    resp = page.request.get(BASE + "/get/microsoft-365", max_redirects=0)
    check("gateway 302s M365 to Microsoft's official page",
          resp.status == 302 and (resp.headers.get("location") or "") == "https://www.microsoft.com/en-us/microsoft-365/try",
          f"{resp.status} {resp.headers.get('location')}")
    check("M365 title tag does not claim a free download", "free download" not in page.title().lower(), page.title())
    page.screenshot(path=f"{SHOTS}/paid-detail-microsoft-365-1440.png")

    # ── Paid detail page: Norton 360 (plain Paid, no trial) ───────
    page.goto(BASE + "/software/norton-360", wait_until="networkidle")
    c = page.content()
    check("Norton detail shows the solid paid badge", page.locator(".badge.paid", has_text="Paid").count() >= 1)
    check("Norton detail states plainly it is paid software", "is paid software" in c)
    check("Norton detail claims no trial", "offers a free trial" not in c)
    check("Norton price row shows the researched official price", "from $94.99/year" in c and "checked Dec 2026" in c)

    # ── Category with paid titles: badges on cards ────────────────
    page.goto(BASE + "/category/office-productivity", wait_until="networkidle")
    card = page.locator("article.card", has=page.locator("a[href='/software/microsoft-365']")).first
    check("office category shows Microsoft 365 card", card.count() >= 1)
    check("M365 card carries the trial badge", card.locator(".badge.trial").count() >= 1)
    check("office category renders all 28 cards (23 free + 5 paid)",
          page.locator("article.card").count() == 28, f"got {page.locator('article.card').count()}")
    overflow_c = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("category 1440 overflow 0px", overflow_c == 0, f"{overflow_c}px")
    page.screenshot(path=f"{SHOTS}/paid-category-office-1440.png", full_page=False)

    # ── Sitemap grew by 22 (raw body via the request API — Chromium's
    # XML viewer duplicates text in page.content(), so never count there)
    sm = page.request.get(BASE + "/sitemap.xml").text()
    check("sitemap lists all 683 software pages", sm.count("/software/") == 683, f"got {sm.count('/software/')}")
    check("sitemap includes the paid detail pages",
          "/software/microsoft-365" in sm and "/software/adobe-photoshop" in sm and "/software/anydesk" in sm)

    # ── Mobile ────────────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    mob.on("pageerror", lambda e: errors.append(str(e)))
    mob.goto(BASE + "/software/microsoft-365", wait_until="networkidle")
    overflow_m = mob.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("paid detail 390 overflow 0px", overflow_m == 0, f"{overflow_m}px")
    check("paid detail 390 shows the paid note", "is paid software" in mob.content())
    mob.screenshot(path=f"{SHOTS}/paid-detail-microsoft-365-390.png")

    check("zero console/page errors across the pass", len(errors) == 0, "; ".join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\nE2E-PAID: {len(results) - len(failed)}/{len(results)} passed")
sys.exit(1 if failed else 0)
