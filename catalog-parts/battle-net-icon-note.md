# Battle.net icon — sourcing note

- **Installed file:** `public/icons/battle-net.png`
- **Source URL (exact):** https://d2zsxgsqjmrnrw.cloudfront.net/images/apple-touch-icon-152x152.a2ddb43b51a85a664a19abd2afb9cad728e8bc32.png
- **What the asset is:** The official apple-touch-icon (152×152) linked in the `<head>` of Blizzard's official Battle.net desktop-app download page (https://download.battle.net/en-us/desktop, reached via https://www.battle.net/download/). The file is served from Blizzard's own CloudFront CDN (`d2zsxgsqjmrnrw.cloudfront.net`). It is Blizzard's genuine Battle.net brand mark — the stylized blue "B" swirl — on a transparent background. No conversion was needed; the source asset is already a PNG and was copied byte-for-byte (SHA-256 `515ce6006353d5c61b0b8e8dc312c3d162db1517ca519a9a81e358782fb5fec3`).
- **Dimensions:** 152 × 152 px, PNG, RGBA (square, transparent corners — alpha 0 at all four corners).
- **How it was verified:**
  1. The icon link was taken from the HTML of the official `download.battle.net` page itself (not a logo-download site).
  2. The downloaded image was opened and viewed directly (including a 3× nearest-neighbour upscale on a white background): it shows the interlocking-swoosh Battle.net "B" swirl in Battle.net blue — the real brand mark, not a letter tile.
  3. Cross-checked against a second official source: the favicon set linked from https://account.battle.net/ (`https://bnetaccount.akamaized.net/static/images/favicon-96x96.png`, Blizzard's Akamai CDN) carries the identical swirl mark at 96×96 — same artwork, smaller size. The 152×152 download-page icon was preferred for size.
- **Rejected candidates:** https://www.battle.net/favicon.ico returns 404 (www.battle.net 301-redirects to shop.battle.net). Blizzard.com's own favicon (CloudFront, 256×256) is the blue "BLIZZ" wordmark for Blizzard Entertainment, not the Battle.net mark, so it was not used.
