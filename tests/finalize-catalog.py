#!/usr/bin/env python3
"""Apply verification outcomes to the catalog:
- FIXES: swap in the corrected official URL found on the one allowed retry.
- DROPS: remove entries whose official link could not be verified.
Then write catalog-parts/verification.json (slug -> {url, status, finalUrl,
pass}) covering exactly the final catalog.
"""
import json
import os

ROOT = os.path.expanduser("~/workspace/softbazaar")

FIXES = {
    "smplayer": "https://www.smplayer.info/en/downloads",
    "cobian-reflector": "https://www.cobiansoft.com/",
    "lightworks": "https://lwks.com/",
    "anytype": "https://download.anytype.io/",
    "kodi": "https://mirrors.kodi.tv/releases/windows/win64/",
    "epic-games-launcher": "https://launcher-public-service-prod06.ol.epicgames.com/launcher/api/installer/download/EpicGamesLauncherInstaller.msi",
}
FIX_STATUS = {  # from the retry probes
    "smplayer": (200, "https://www.smplayer.info/en/downloads"),
    "cobian-reflector": (200, "https://www.cobiansoft.com/"),
    "lightworks": (200, "https://lwks.com/"),
    "anytype": (200, "https://download.anytype.io/"),
    "kodi": (200, "https://mirrors.kodi.tv/releases/windows/win64/"),
    "epic-games-launcher": (200, "https://epicgames-download1.akamaized.net/Builds/UnrealEngineLauncher/Installers/Windows/EpicInstaller-20.3.3.msi?launcherfilename=EpicInstaller-20.3.3.msi"),
}
DROPS = {
    "vlc-media-player": "videolan.org unreachable from the build network (curl 000 on www and download hosts, HEAD + GET); official URL is correct but could not be verified — dropped per the verify-or-drop rule",
    "potplayer": "potplayer.daum.net unreachable from the build network (curl 000, both attempts)",
    "avidemux": "official page and SourceForge distribution both refuse scripted checks (403, both attempts)",
    "dolphin-emulator": "dolphin-emu.org and dl.dolphin-emu.org both refuse scripted checks (403, both attempts)",
    "blender": "blender.org and download.blender.org both refuse scripted checks (403, both attempts)",
    "whatsapp-desktop": "whatsapp.com/download returns 400 to scripted checks; direct installer URL also 400 (both attempts)",
}

tsv = {}
with open(os.path.join(ROOT, "catalog-parts", "verification.tsv")) as fh:
    for line in fh:
        parts = line.rstrip("\n").split("\t")
        if len(parts) == 4:
            tsv[parts[0]] = {"status": int(parts[1]) if parts[1].isdigit() else parts[1],
                             "finalUrl": parts[2], "url": parts[3]}

with open(os.path.join(ROOT, "lib", "catalog-data.json")) as fh:
    catalog = json.load(fh)

final, verification = [], {}
for e in catalog:
    slug = e["slug"]
    if slug in DROPS:
        print(f"DROP {slug}: {DROPS[slug]}")
        continue
    if slug in FIXES:
        e["downloadUrl"] = FIXES[slug]
        status, final_url = FIX_STATUS[slug]
        verification[slug] = {"url": FIXES[slug], "status": status, "finalUrl": final_url, "pass": True, "fixed": True}
        print(f"FIX  {slug} -> {FIXES[slug]}")
    else:
        v = tsv.get(slug)
        assert v, f"no verification row for {slug}"
        ok = v["status"] in (200, 206)
        assert ok, f"{slug} unexpectedly failing with {v['status']}"
        verification[slug] = {"url": e["downloadUrl"], "status": v["status"], "finalUrl": v["finalUrl"], "pass": True}
    final.append(e)

with open(os.path.join(ROOT, "lib", "catalog-data.json"), "w") as fh:
    json.dump(final, fh, indent=2, ensure_ascii=False)
    fh.write("\n")
with open(os.path.join(ROOT, "catalog-parts", "verification.json"), "w") as fh:
    json.dump(verification, fh, indent=2)
    fh.write("\n")

from collections import Counter
print(f"\nFINAL catalog: {len(final)} entries")
print("per category:", dict(Counter(e["category"] for e in final)))
print("featured:", sum(1 for e in final if e.get("featured")))
