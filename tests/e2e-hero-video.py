#!/usr/bin/env python3
"""SoftBazaar hero video + famous-first shelves gate (owner,
2026-12-04) — Playwright, headless Chromium against the production
server on :3100.

Verifies:
- the promo video plays in the HOMEPAGE hero's top band only:
  <video> present with autoplay/muted/loop/playsInline, actually
  advancing, wrapped in the masked .hero-video band (computed
  mask-image is the fade gradient, band height 352px desktop /
  292px mobile), and ABSENT from the /android, /games and
  /android/games heroes
- reduced motion: the video is display:none and the still frame
  shows instead
- famous-first order: homepage shelves open with Video Editing and
  Browsers sits below PDF Tools; the chip rail matches the shelf
  order exactly; /android shelves + rail open with Communication and
  close with Browsers & App Stores
- 0px overflow at 1280 + 390 on home, /android, /all
Screenshots land in screenshots/ with the hero-video- prefix.
Run with the Vibe Builder venv python.
"""
import os
import sys

sys.path.insert(0, os.path.expanduser("~/workspace/vibe-builder-library/installed"))
from playwright.sync_api import sync_playwright  # noqa: E402

BASE = "http://localhost:3100"
SHOTS = os.path.expanduser("~/workspace/softbazaar/screenshots")
os.makedirs(SHOTS, exist_ok=True)

PC_ORDER = [
    "Video Editing", "Programming & Development", "Photo & Design",
    "Office & Productivity", "Screen Recording & Streaming",
    "Communication", "Security & Antivirus", "Video Players & Media",
    "Audio & Music", "PDF Tools", "Browsers", "Browser Extensions",
    "System Utilities", "Download & Internet Tools", "Cloud & Backup",
    "Gaming",
]
ANDROID_ORDER = [
    "Communication", "Social & Community", "Finance & Banking",
    "Media & Entertainment", "Photo, Video & Design", "Shopping",
    "Productivity & Learning", "Education & Learning",
    "Health & Fitness", "Tools & Utilities", "Maps & Travel",
    "Browsers & App Stores",
]

results = []
def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []

    def watch(page):
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

    def overflow(page):
        return page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")

    # ── Desktop home: video band + famous-first shelves ───────────
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    watch(page)
    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(600)
    check("home 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")

    vcount = page.locator(".hero-video video").count()
    check("hero video present on the homepage", vcount == 1, f"{vcount} video elements")
    vattrs = page.evaluate("""() => {
      const v = document.querySelector('.hero-video video');
      if (!v) return null;
      const w = document.querySelector('.hero-video');
      const cs = getComputedStyle(w);
      const r = w.getBoundingClientRect();
      return {
        autoplay: v.autoplay, muted: v.muted, loop: v.loop,
        playsInline: v.hasAttribute('playsinline'),
        src: v.getAttribute('src'), poster: v.getAttribute('poster'),
        mask: cs.maskImage || cs.webkitMaskImage || '',
        bandH: Math.round(r.height), bandTop: Math.round(r.top),
      };
    }""")
    check("video carries autoplay/muted/loop/playsInline + poster",
          bool(vattrs) and vattrs["autoplay"] and vattrs["muted"] and
          vattrs["loop"] and vattrs["playsInline"] and
          vattrs["src"] == "/videos/hero-promo.mp4" and
          vattrs["poster"] == "/videos/hero-promo-poster.jpg",
          str(vattrs))
    check("video band is masked with the fade gradient",
          bool(vattrs) and "linear-gradient" in vattrs["mask"], str(vattrs and vattrs["mask"][:60]))
    check("video band height is the top band only (352px desktop)",
          bool(vattrs) and vattrs["bandH"] == 352, str(vattrs and vattrs["bandH"]))

    t1 = page.evaluate("() => document.querySelector('.hero-video video').currentTime")
    page.wait_for_timeout(1200)
    t2 = page.evaluate("() => document.querySelector('.hero-video video').currentTime")
    check("video is actually playing (currentTime advances)", t2 > t1, f"{t1:.2f} -> {t2:.2f}")

    page.screenshot(path=f"{SHOTS}/hero-video-home-1280.png")

    shelf_names = page.locator("#top-shelves .shelf-head h2").all_inner_texts()
    check("homepage shelves follow the famous-first order",
          shelf_names == PC_ORDER, f"first={shelf_names[:3]} browsers@{shelf_names.index('Browsers') if 'Browsers' in shelf_names else -1}")
    check("first shelf is Video Editing, Browsers no longer first",
          shelf_names[0] == "Video Editing" and shelf_names.index("Browsers") > shelf_names.index("PDF Tools"),
          f"{shelf_names[0]} / Browsers at {shelf_names.index('Browsers') if 'Browsers' in shelf_names else -1}")

    chip_names = page.locator(".chip-row .chip").all_inner_texts()
    check("chip rail matches the shelf order (after 'All software')",
          chip_names[0] == "All software" and chip_names[1:] == PC_ORDER,
          f"first chips={chip_names[:3]}")

    # ── The other heroes stay plain ───────────────────────────────
    for path in ["/android", "/games", "/android/games"]:
        page.goto(BASE + path, wait_until="networkidle")
        check(f"no hero video on {path}", page.locator(".hero-video").count() == 0)

    # ── Android storefront order ──────────────────────────────────
    page.goto(BASE + "/android", wait_until="networkidle")
    a_shelves = page.locator("#top-shelves .shelf-head h2").all_inner_texts()
    check("/android shelves follow the famous-first order",
          a_shelves == ANDROID_ORDER, f"first={a_shelves[:3]} last={a_shelves[-1] if a_shelves else None}")
    a_chips = page.locator(".chip-row .chip").all_inner_texts()
    check("/android chip rail matches its shelf order",
          a_chips[0] == "All Android apps" and a_chips[1:] == ANDROID_ORDER,
          f"first chips={a_chips[:3]}")
    check("android 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")

    # ── /all overflow ─────────────────────────────────────────────
    page.goto(BASE + "/all", wait_until="networkidle")
    check("all 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")

    # ── Mobile home: band shrinks, no overflow ────────────────────
    m = browser.new_page(viewport={"width": 390, "height": 844})
    watch(m)
    m.goto(BASE + "/", wait_until="networkidle")
    m.wait_for_timeout(600)
    check("home 390 overflow 0px", overflow(m) == 0, f"{overflow(m)}px")
    mh = m.evaluate("() => Math.round(document.querySelector('.hero-video').getBoundingClientRect().height)")
    check("video band height is 292px on mobile", mh == 292, f"{mh}px")
    m.screenshot(path=f"{SHOTS}/hero-video-home-390.png")
    m.goto(BASE + "/android", wait_until="networkidle")
    check("android 390 overflow 0px", overflow(m) == 0, f"{overflow(m)}px")
    m.goto(BASE + "/all", wait_until="networkidle")
    check("all 390 overflow 0px", overflow(m) == 0, f"{overflow(m)}px")

    # ── Reduced motion: still frame, no video ─────────────────────
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")
    rp = ctx.new_page()
    watch(rp)
    rp.goto(BASE + "/", wait_until="networkidle")
    rm = rp.evaluate("""() => {
      const v = document.querySelector('.hero-video video');
      const img = document.querySelector('.hero-video-img');
      return {
        videoDisplay: v ? getComputedStyle(v).display : null,
        imgDisplay: img ? getComputedStyle(img).display : null,
      };
    }""")
    check("reduced motion hides the video and shows the still frame",
          bool(rm) and rm["videoDisplay"] == "none" and rm["imgDisplay"] == "block", str(rm))
    ctx.close()

    check("no console errors across the run", not errors, "; ".join(errors[:3]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
sys.exit(1 if failed else 0)
