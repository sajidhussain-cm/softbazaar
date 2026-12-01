#!/usr/bin/env bash
# Verify every catalog downloadUrl: follow redirects, record the final
# status + final URL. HEAD first; on 403/405/404 retry with a 1-byte range
# GET (some vendor CDNs refuse HEAD). Output: one TSV line per entry:
# slug <tab> status <tab> final-url <tab> original-url
set -u
CATALOG="${1:-$HOME/workspace/softbazaar/lib/catalog-data.json}"
OUT="${2:-$HOME/workspace/softbazaar/catalog-parts/verification.tsv}"
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"

python3 - "$CATALOG" > /tmp/sb-urls.txt <<'PY'
import json, sys
for e in json.load(open(sys.argv[1])):
    print(f"{e['slug']}\t{e['downloadUrl']}")
PY

check_one() {
  local slug="$1" url="$2"
  local res final status
  res=$(curl -sIL -A "$UA" --max-time 20 -o /dev/null -w "%{http_code} %{url_effective}" "$url" 2>/dev/null)
  status="${res%% *}"; final="${res#* }"
  if [[ "$status" == "403" || "$status" == "405" || "$status" == "404" || "$status" == "000" ]]; then
    res=$(curl -s -A "$UA" --max-time 25 -r 0-0 -L -o /dev/null -w "%{http_code} %{url_effective}" "$url" 2>/dev/null)
    status="${res%% *}"; final="${res#* }"
  fi
  printf "%s\t%s\t%s\t%s\n" "$slug" "$status" "$final" "$url"
}
export UA
export -f check_one

: > "$OUT"
while IFS=$'\t' read -r slug url; do
  printf "%s\0%s\0" "$slug" "$url"
done < /tmp/sb-urls.txt | xargs -0 -n2 -P 8 bash -c 'check_one "$@"' _ >> "$OUT"
sort -o "$OUT" "$OUT"
echo "verified $(wc -l < "$OUT") urls -> $OUT"
