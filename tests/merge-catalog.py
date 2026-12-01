#!/usr/bin/env python3
"""Merge catalog-parts/part-*.json into lib/catalog-data.json.

- Drops exact slug duplicates across parts (first occurrence wins) and logs them.
- Marks ~14 strong titles as featured.
- Sorts within the file by category order then name, for a stable diff.
"""
import json
import os
from collections import Counter

ROOT = os.path.expanduser("~/workspace/softbazaar")
PARTS = ["part-a.json", "part-b.json", "part-c.json", "part-d.json", "part-e.json"]

FEATURED = {
    "vlc-media-player", "mozilla-firefox", "obs-studio", "gimp",
    "libreoffice", "visual-studio-code", "7-zip", "audacity",
    "steam", "qbittorrent", "keepass", "shotcut",
    "google-chrome", "brave-browser", "spotify", "discord",
}

CATEGORY_ORDER = [
    "browsers", "media-players", "video-editing", "photo-design",
    "office-productivity", "pdf-tools", "audio-music", "security-antivirus",
    "system-utilities", "download-internet", "communication", "gaming",
    "programming-development", "screen-recording-streaming", "cloud-backup",
]

entries, seen, dupes = [], {}, []
for part in PARTS:
    with open(os.path.join(ROOT, "catalog-parts", part)) as fh:
        data = json.load(fh)
    for e in data:
        if e["slug"] in seen:
            dupes.append((e["slug"], part, seen[e["slug"]]))
            continue
        seen[e["slug"]] = part
        e.setdefault("featured", e["slug"] in FEATURED)
        entries.append(e)

entries.sort(key=lambda e: (CATEGORY_ORDER.index(e["category"]), e["name"].lower()))
with open(os.path.join(ROOT, "lib", "catalog-data.json"), "w") as fh:
    json.dump(entries, fh, indent=2, ensure_ascii=False)
    fh.write("\n")

print(f"merged: {len(entries)} entries")
print("per category:", dict(Counter(e["category"] for e in entries)))
print("featured:", sum(1 for e in entries if e["featured"]))
for slug, part, first in dupes:
    print(f"DUPLICATE dropped: {slug} in {part} (kept from {first})")
