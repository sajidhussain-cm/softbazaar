#!/usr/bin/env python3
"""SoftBazaar games-sections pass (Playwright, headless Chromium).
Requires the production server on :3100 (`npm run build && npx next start -p 3100`).
Verifies the owner's 2026-12-04 games order:
- /games shows ONLY PC games across >=4 genres; /android/games shows
  ONLY Android games; genre pages hold only their genre.
- Software views stay clean: home, /android and /all (default) carry
  no games in their software shelves; home and /android each carry one
  curated Top Games shelf.
- The two-level switch navigates: platform (PC/Android) x type
  (Software/Games, Apps/Games) on home, /android, the games pages, /all.
- Button rules hold for games: free = "Download" via /get/, paid card
  = "Get" to the detail page, whose action is "Get from the official
  website". /get/ 302s to the official store for a free and a paid game.
- Game detail pages badge PC GAME / ANDROID GAME, breadcrumb into the
  games storefronts, and keep alternatives inside the games shelves.
- 0px overflow at 1280 + 390 on home, /games, /android/games, a game
  detail page. No GTA VI anywhere.
- Expansion + owner corrections (2026-12-04): >=100 PC games and >=55
  Android games live, new genres (Horror, Survival, Indie,
  MOBA & Strategy) stocked; no counts pill in the header and no counts
  line in any hero; the type switch sits directly below the search
  bar on the hero pages.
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
PC_GAMES = {e["slug"] for e in CATALOG if e["category"] == "pc-games"}
ANDROID_GAMES = {e["slug"] for e in CATALOG if e["category"] == "android-games"}
ANDROID_APPS = {e["slug"] for e in CATALOG if e["category"] == "android-apps"}
PC_SOFTWARE = {e["slug"] for e in CATALOG
               if e["category"] not in ("android-apps", "pc-games", "android-games")}
BY_SLUG = {e["slug"]: e for e in CATALOG}

results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""))


def overflow(page):
    return page.evaluate(
        "document.documentElement.scrollWidth - document.documentElement.clientWidth"
    )


def card_slugs(page):
    hrefs = page.eval_on_selector_all(
        "a[href^='/software/']", "els => els.map(e => e.getAttribute('href'))")
    return [h.split("/")[2] for h in hrefs if h.count("/") == 2]


def show_all(page):
    # The catalogue browser paginates ("Show more titles") — with 100+
    # games a view spans several batches, so open them all before
    # collecting card slugs.
    for _ in range(12):
        btn = page.locator("button.load-more")
        if btn.count() == 0:
            break
        btn.first.click()
        page.wait_for_timeout(250)


with sync_playwright() as pw:
    browser = pw.chromium.launch()
    errors = []
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    # ── /games: PC games only, >=4 genres, honest warning ────────
    page.goto(BASE + "/games", wait_until="networkidle")
    check("games 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    slugs = set(card_slugs(page))
    check("/games shows only PC games", slugs and slugs <= PC_GAMES,
          f"{len(slugs)} cards, foreign: {sorted(slugs - PC_GAMES)[:4]}")
    body = page.inner_text("body")
    genres = [g for g in ("Battle Royale", "Action & Shooters", "RPG", "Survival", "Horror",
                          "MOBA & Strategy", "Sports & Racing", "Sandbox & Life Sim",
                          "Indie", "Casual & Party")
              if g in body]
    check("/games carries >=4 genre shelves", len(genres) >= 4, f"{len(genres)} genres")
    check("/games carries the honest GTA VI warning",
          "GTA VI" in body and "has not been released" in body)
    # Owner corrections (2026-12-04): no counts line in the hero, no
    # counts pill in the header, and the type switch sits directly
    # below the search bar.
    check("/games hero carries no counts line", page.locator(".hero-stats").count() == 0)
    check("header carries no counts pill", page.locator(".header-pill").count() == 0)
    boxes = page.evaluate("""() => {
      const s = document.querySelector('.hero-search').getBoundingClientRect();
      const t = document.querySelector('.hero .type-switch').getBoundingClientRect();
      const p = document.querySelector('.hero .platform-switch').getBoundingClientRect();
      return {searchBottom: s.bottom, typeTop: t.top, typeBottom: t.bottom, platformBottom: p.bottom};
    }""")
    check("type switch sits directly below the search bar on /games",
          boxes["platformBottom"] < boxes["searchBottom"] and
          0 <= boxes["typeTop"] - boxes["searchBottom"] < 48,
          str(boxes))
    check("expanded PC games catalogue is live (>=100 titles)",
          len(PC_GAMES) >= 100 and "the-witcher-3-wild-hunt" in PC_GAMES
          and "halo-infinite" in PC_GAMES, f"{len(PC_GAMES)} pc games")
    check("no GTA VI listing card anywhere on /games",
          not any("gta-vi" in s or "grand-theft-auto-vi" in s for s in slugs))
    page.screenshot(path=f"{SHOTS}/games-1280.png", full_page=False)

    # ── /android/games: Android games only ───────────────────────
    page.goto(BASE + "/android/games", wait_until="networkidle")
    check("android games 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    slugs = set(card_slugs(page))
    check("/android/games shows only Android games", slugs and slugs <= ANDROID_GAMES,
          f"{len(slugs)} cards, foreign: {sorted(slugs - ANDROID_GAMES)[:4]}")
    body = page.inner_text("body")
    check("/android/games hero carries no counts line", page.locator(".hero-stats").count() == 0)
    check("expanded Android games catalogue is live (>=55 titles)",
          len(ANDROID_GAMES) >= 55 and "mobile-legends-bang-bang" in ANDROID_GAMES
          and "honor-of-kings" in ANDROID_GAMES, f"{len(ANDROID_GAMES)} android games")
    check("/android/games warns against APK sites", "APK" in body)

    # ── Genre pages hold only their genre ────────────────────────
    page.goto(BASE + "/games/category/battle-royale", wait_until="networkidle")
    slugs = set(card_slugs(page))
    expect = {s for s in PC_GAMES if BY_SLUG[s].get("gameCategory") == "battle-royale"}
    check("pc battle-royale page holds exactly its genre", slugs == expect,
          f"{sorted(slugs)} vs {sorted(expect)}")
    page.goto(BASE + "/android/games/category/battle-royale", wait_until="networkidle")
    slugs = set(card_slugs(page))
    expect = {s for s in ANDROID_GAMES if BY_SLUG[s].get("gameCategory") == "battle-royale"}
    check("android battle-royale page holds exactly its genre", slugs == expect,
          f"{sorted(slugs)} vs {sorted(expect)}")
    # New genres from the expansion (2026-12-04): PC horror + indie +
    # survival, Android moba-strategy — each shelf stocked >=2.
    for path, pool, genre in (("/games/category/horror", PC_GAMES, "horror"),
                              ("/games/category/survival", PC_GAMES, "survival"),
                              ("/games/category/indie", PC_GAMES, "indie"),
                              ("/android/games/category/moba-strategy", ANDROID_GAMES, "moba-strategy")):
        page.goto(BASE + path, wait_until="networkidle")
        slugs = set(card_slugs(page))
        expect = {s for s in pool if BY_SLUG[s].get("gameCategory") == genre}
        check(f"{path} holds exactly its genre (>={2})", slugs == expect and len(expect) >= 2,
              f"{len(slugs)} cards vs {len(expect)} expected")

    # ── Old category URLs redirect to the games storefronts ──────
    resp = page.request.get(BASE + "/category/pc-games", max_redirects=0)
    check("/category/pc-games redirects to /games",
          resp.status in (301, 302, 307, 308) and resp.headers.get("location", "").endswith("/games"),
          f"{resp.status} -> {resp.headers.get('location')}")
    resp = page.request.get(BASE + "/category/android-games", max_redirects=0)
    check("/category/android-games redirects to /android/games",
          resp.status in (301, 302, 307, 308) and resp.headers.get("location", "").endswith("/android/games"),
          f"{resp.status} -> {resp.headers.get('location')}")

    # ── Home: software shelves clean, one Top PC Games shelf ─────
    page.goto(BASE + "/", wait_until="networkidle")
    body = page.inner_text("body")
    slugs = set(card_slugs(page))
    check("home carries the Top PC Games shelf", "Top PC Games" in body and "fortnite" in slugs)
    check("home software shelves contain no games beyond the games shelf",
          "dota-2" not in slugs and "terraria" not in slugs and
          not (slugs & ANDROID_GAMES) and not (slugs & ANDROID_APPS),
          f"foreign: {sorted((slugs & ANDROID_GAMES) | (slugs & ANDROID_APPS))[:4]}")
    check("home header announces no counts (pill removed, 2026-12-04)",
          page.locator(".header-pill").count() == 0 and page.locator(".hero-stats").count() == 0)
    boxes = page.evaluate("""() => {
      const s = document.querySelector('.hero-search').getBoundingClientRect();
      const t = document.querySelector('.hero .type-switch').getBoundingClientRect();
      return {searchBottom: s.bottom, typeTop: t.top};
    }""")
    check("type switch sits directly below the search bar on home",
          0 <= boxes["typeTop"] - boxes["searchBottom"] < 48, str(boxes))

    # Type switch navigates home -> /games
    page.get_by_role("tab", name="Games", exact=True).first.click()
    page.wait_for_url("**/games")
    page.wait_for_load_state("networkidle")
    check("home type switch navigates to /games", page.url.rstrip("/").endswith("/games"), page.url)

    # Platform switch on /games navigates to the Android storefront
    page.get_by_role("link", name="Android Apps", exact=True).first.click()
    page.wait_for_url("**/android")
    page.wait_for_load_state("networkidle")
    check("games platform switch navigates to /android", page.url.rstrip("/").endswith("/android"), page.url)

    # ── /android: apps shelves clean, one Top Android Games shelf ─
    page.goto(BASE + "/android", wait_until="networkidle")
    body = page.inner_text("body")
    slugs = set(card_slugs(page))
    check("/android carries the Top Android Games shelf",
          "Top Android Games" in body and "pubg-mobile" in slugs)
    check("/android shelves carry no PC titles",
          not (slugs & PC_GAMES) and not (slugs & PC_SOFTWARE),
          f"foreign: {sorted((slugs & PC_GAMES) | (slugs & PC_SOFTWARE))[:4]}")
    check("/android games shelf is curated (non-top game absent)",
          "clash-royale" not in slugs)
    # Apps switch navigates /android/games -> /android
    page.goto(BASE + "/android/games", wait_until="networkidle")
    page.get_by_role("tab", name="Apps", exact=True).first.click()
    page.wait_for_url("**/android")
    page.wait_for_load_state("networkidle")
    check("android games type switch navigates back to /android",
          page.url.rstrip("/").endswith("/android"), page.url)

    # ── /all: four strict views ──────────────────────────────────
    page.goto(BASE + "/all", wait_until="networkidle")
    slugs = set(card_slugs(page))
    check("/all default shows PC software only",
          slugs and slugs <= PC_SOFTWARE, f"foreign: {sorted(slugs - PC_SOFTWARE)[:4]}")
    page.goto(BASE + "/all?type=games", wait_until="networkidle")
    show_all(page)
    slugs = set(card_slugs(page))
    check("/all?type=games shows PC games only",
          "fortnite" in slugs and slugs == PC_GAMES,
          f"{len(slugs)} cards vs {len(PC_GAMES)} pc games; foreign: {sorted((slugs & PC_SOFTWARE) | (slugs & ANDROID_GAMES))[:4]}")
    page.goto(BASE + "/all?platform=android&type=games", wait_until="networkidle")
    show_all(page)
    slugs = set(card_slugs(page))
    check("/all android games view shows Android games only",
          "pubg-mobile" in slugs and slugs == ANDROID_GAMES,
          f"{len(slugs)} cards vs {len(ANDROID_GAMES)} android games; foreign: {sorted((slugs & ANDROID_APPS) | (slugs & PC_GAMES))[:4]}")
    page.goto(BASE + "/all?platform=android", wait_until="networkidle")
    slugs = set(card_slugs(page))
    check("/all android view shows apps only, no games",
          slugs and slugs <= ANDROID_APPS, f"foreign: {sorted(slugs - ANDROID_APPS)[:4]}")

    # ── Button rules on the games shelf ──────────────────────────
    page.goto(BASE + "/games", wait_until="networkidle")
    gta_card = page.locator("article.card", has_text="Grand Theft Auto V").first
    hrefs = gta_card.locator("a").evaluate_all("els => els.map(e => e.getAttribute('href'))")
    check("paid game card leads to its detail page",
          "/software/grand-theft-auto-v" in hrefs, f"{hrefs}")
    btn_text = gta_card.locator("a.dl-btn").first.inner_text().strip()
    check("paid game card button says Get", btn_text == "Get", btn_text)

    # ── Free game detail: badge, breadcrumb, Download via /get/ ──
    page.goto(BASE + "/software/fortnite", wait_until="networkidle")
    check("game detail 1280 overflow 0px", overflow(page) == 0, f"{overflow(page)}px")
    body = page.inner_text("body")
    check("fortnite detail badges PC Game", "PC GAME" in body)
    check("fortnite detail breadcrumbs into /games", "PC games" in body)
    dl = page.locator("aside.dl-card a.dl-btn").first
    check("free game detail button says Download", dl.inner_text().strip().startswith("Download"),
          dl.inner_text().strip()[:40])
    check("free game detail button goes through /get/",
          (dl.get_attribute("href") or "") == "/get/fortnite", dl.get_attribute("href") or "")
    alt_slugs = set(card_slugs(page))
    check("fortnite alternatives stay inside PC games",
          alt_slugs <= PC_GAMES, f"foreign: {sorted(alt_slugs - PC_GAMES)[:4]}")
    page.screenshot(path=f"{SHOTS}/game-detail-1280.png", full_page=False)

    # ── Paid game detail: price, store wording, Get button ───────
    page.goto(BASE + "/software/grand-theft-auto-v", wait_until="networkidle")
    body = page.inner_text("body")
    check("gta v detail shows its researched price", "$29.99" in body)
    check("gta v price note names the official store page", "official store page" in body)
    check("gta v detail says it is a paid game", "paid game" in body)
    dl = page.locator("aside.dl-card a.dl-btn").first
    check("paid game detail button reads 'Get from the official website'",
          "Get from the official website" in dl.inner_text(), dl.inner_text().strip()[:60])
    check("paid game detail button goes through /get/",
          (dl.get_attribute("href") or "") == "/get/grand-theft-auto-v", dl.get_attribute("href") or "")

    # ── Android game detail ──────────────────────────────────────
    page.goto(BASE + "/software/minecraft-android", wait_until="networkidle")
    body = page.inner_text("body")
    check("minecraft android detail badges Android Game", "ANDROID GAME" in body)
    check("minecraft android detail shows its Play price", "$6.99" in body)
    check("minecraft android breadcrumbs into /android/games", "Android games" in body)

    # ── /get/ gateways 302 to the official stores ────────────────
    for slug, expect_host in (("fortnite", "store.epicgames.com"),
                              ("grand-theft-auto-v", "store.steampowered.com"),
                              ("pubg-mobile", "play.google.com"),
                              ("halo-infinite", "store.steampowered.com"),
                              ("mobile-legends-bang-bang", "play.google.com")):
        resp = page.request.get(BASE + f"/get/{slug}", max_redirects=0)
        loc = resp.headers.get("location", "")
        check(f"/get/{slug} 302s to the official store",
              resp.status == 302 and expect_host in loc, f"{resp.status} -> {loc}")

    # ── Search groups games under their own heading ──────────────
    page.goto(BASE + "/search?q=minecraft", wait_until="networkidle")
    body = page.inner_text("body")
    slugs = set(card_slugs(page))
    check("search 'minecraft' has a Games group",
          "Games" in body and "minecraft" in slugs and "minecraft-android" in slugs,
          f"slugs: {sorted(slugs)[:8]}")
    check("search game cards carry the GAMES badge", "PC GAME" in body and "ANDROID GAME" in body)

    # ── Sitemap grew by the games storefronts ────────────────────
    sm = page.request.get(BASE + "/sitemap.xml").text()
    for path in ("/games", "/android/games", "/games/category/rpg",
                 "/android/games/category/action", "/software/fortnite",
                 "/software/pubg-mobile"):
        check(f"sitemap includes {path}", f"{BASE.replace('http://localhost:3100', 'https://softbazaar.vercel.app')}{path}" in sm or path in sm)
    check("sitemap does not list the redirecting games categories",
          "/category/pc-games" not in sm and "/category/android-games" not in sm)

    # ── Mobile widths ────────────────────────────────────────────
    mob = browser.new_page(viewport={"width": 390, "height": 844})
    mob.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    mob.on("pageerror", lambda e: errors.append(str(e)))
    for path in ("/", "/games", "/android/games", "/software/fortnite"):
        mob.goto(BASE + path, wait_until="networkidle")
        check(f"mobile 390 overflow 0px on {path}", overflow(mob) == 0, f"{overflow(mob)}px")
    mob.goto(BASE + "/games", wait_until="networkidle")
    mob.screenshot(path=f"{SHOTS}/games-390.png", full_page=False)
    mob.goto(BASE + "/android/games", wait_until="networkidle")
    mob.screenshot(path=f"{SHOTS}/android-games-390.png", full_page=False)

    check("no console errors across the games pass", not errors, "; ".join(errors[:3]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
if failed:
    print("FAILURES:")
    for name, _, detail in failed:
        print(" -", name, detail)
    sys.exit(1)
