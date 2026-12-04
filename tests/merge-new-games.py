#!/usr/bin/env python3
"""Merge the games-expansion batches (2026-12-04) into the catalog.

Inputs (written by the verification passes):
  catalog-parts/new-pc-games.json + new-pc-games-verification.json
  + new-pc-games-prices.json, and the new-android-games* trio.
Appends the new entries to catalog-parts/games-data.json and to
lib/catalog-data.json (games live at the tail, in games-data order),
merges the verification records into catalog-parts/verification.json
and the price records into catalog-parts/price-research.json.
Refuses to run on a slug clash.
"""
import json
import os
from collections import Counter

ROOT = os.path.expanduser("~/workspace/softbazaar")


def load(p):
    with open(os.path.join(ROOT, p)) as fh:
        return json.load(fh)


def save(p, data):
    with open(os.path.join(ROOT, p), "w") as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write("\n")


new_entries = []
verification_add = {}
prices_add = {}
for stem in ("new-pc-games", "new-android-games"):
    entries = load(f"catalog-parts/{stem}.json")
    ver = load(f"catalog-parts/{stem}-verification.json")
    prices = load(f"catalog-parts/{stem}-prices.json")
    new_entries += entries
    verification_add.update(ver)
    prices_add.update(prices)
    print(f"{stem}: {len(entries)} entries, {len(ver)} verification, {len(prices)} prices")

games_data = load("catalog-parts/games-data.json")
catalog = load("lib/catalog-data.json")
existing = {e["slug"] for e in catalog}
clashes = [e["slug"] for e in new_entries if e["slug"] in existing]
assert not clashes, f"slug clashes: {clashes}"
missing_ver = [e["slug"] for e in new_entries if e["slug"] not in verification_add]
assert not missing_ver, f"entries without verification records: {missing_ver}"

games_data += new_entries
catalog += new_entries
save("catalog-parts/games-data.json", games_data)
save("lib/catalog-data.json", catalog)

verification = load("catalog-parts/verification.json")
verification.update(verification_add)
save("catalog-parts/verification.json", verification)

price_research = load("catalog-parts/price-research.json")
price_research.update(prices_add)
save("catalog-parts/price-research.json", price_research)

pc = [e for e in catalog if e["category"] == "pc-games"]
andg = [e for e in catalog if e["category"] == "android-games"]
print(f"\nCATALOG NOW: {len(catalog)} total | pc-games {len(pc)} | android-games {len(andg)}")
print("PC genres:", dict(Counter(e["gameCategory"] for e in pc)))
print("Android genres:", dict(Counter(e["gameCategory"] for e in andg)))
print("paid games:", sum(1 for e in pc + andg if e["license"] == "Paid"))
