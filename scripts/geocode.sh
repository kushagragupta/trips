#!/usr/bin/env bash
# Look a place up in OpenStreetMap (Nominatim).
#   scripts/geocode.sh "Fontainhas, Panaji, Goa"
# Prints up to 3 matches: lat, lng, kind, name, and the OpenStreetMap page to cite.
# Nominatim allows one request a second, so every caller waits its turn on one lock.
set -euo pipefail
q="${1:?usage: geocode.sh \"<place, area, Goa>\"}"
lock="$(cd "$(dirname "$0")/.." && pwd)/node_modules/.cache/geocode.lock"
mkdir -p "$(dirname "$lock")"
until mkdir "$lock" 2>/dev/null; do
  find "$lock" -maxdepth 0 -mmin +1 -exec rmdir {} \; 2>/dev/null || true   # a killed caller left it behind
  sleep 0.3
done
trap 'rmdir "$lock" 2>/dev/null || true' EXIT
sleep 1.2
curl -sS -m 30 -G 'https://nominatim.openstreetmap.org/search' \
  -H 'User-Agent: goa-guide-research/0.1' \
  --data-urlencode "q=$q" -d format=jsonv2 -d limit=3 -d countrycodes=in \
| python3 -c '
import sys, json
try: rows = json.load(sys.stdin)
except Exception: print("geocode: Nominatim did not answer with JSON; wait a minute before trying again"); sys.exit(1)
if not rows: print("no match")
for r in rows:
    print("%.5f, %.5f | %s/%s | %s | https://www.openstreetmap.org/%s/%s" % (float(r["lat"]), float(r["lon"]), r.get("category"), r.get("type"), r["display_name"], r["osm_type"], r["osm_id"]))
'
