#!/usr/bin/env bash
# Validate one batch of place records on its own, before it is merged.
#   scripts/check-batch.sh research/staging/batches/eat-01.json
# Runs the content validator on the batch, then checks each record's area is the nearest listed one.
set -euo pipefail
batch="${1:?usage: check-batch.sh <batch file>}"
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/places"
cp "$root/data/goa/meta.json" "$root/data/goa/areas.json" "$tmp/"
for f in events lists guides instagram-watchlist; do echo '[]' > "$tmp/$f.json"; done
python3 - "$batch" "$tmp" "$root" <<'PY'
import json, sys, math, re
batch, tmp, root = sys.argv[1:]
recs = json.load(open(batch))
cats = re.findall(r"CATEGORIES = \[(.*?)\]", open(f"{root}/src/lib/vocab.ts").read())[0].replace("'", "").replace(" ", "").split(",")
for c in cats:
    json.dump([r for r in recs if r.get("category") == c], open(f"{tmp}/places/{c}.json", "w"))
stray = [r.get("id") for r in recs if r.get("category") not in cats]
if stray: print("unknown category on:", stray); sys.exit(1)
areas = json.load(open(f"{root}/data/goa/areas.json"))
def km(a, b):
    p = math.pi / 180
    x = (b["lng"] - a["lng"]) * p * math.cos((a["lat"] + b["lat"]) / 2 * p); y = (b["lat"] - a["lat"]) * p
    return 6371 * math.hypot(x, y)
bad = 0
for r in recs:
    if not isinstance(r.get("lat"), (int, float)) or not isinstance(r.get("lng"), (int, float)): continue
    near = min(areas, key=lambda a: km(a, r))
    if r.get("area") != near["id"]:
        bad += 1; print(f"place {r.get('id')}: area should be \"{near['id']}\" (nearest listed centre, {km(near, r):.1f} km)")
sys.exit(1 if bad else 0)
PY
cd "$root" && pnpm exec tsx scripts/validate-data.ts "$tmp" 2>&1 | sed "s#$tmp#<batch>#g"
