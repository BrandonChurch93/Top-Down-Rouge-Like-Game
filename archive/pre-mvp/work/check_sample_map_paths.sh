#!/bin/sh
# Every repo path that work/SAMPLE-MAP.md cites in backticks and that begins with a tracked top folder is
# looked up on HEAD with git ls-tree; a path that is said missing in the map is listed in EXPECT_MISSING.
# Prints the ones not found and exits 1 if one is neither found nor expected missing.
EXPECT_MISSING='assets-src/ parts/ public/ src/world references/drafts/round-N/clean/ parts/PARTS.json kit/REQUESTS.md kit/FAULTS.md references/working/ references/items/ src/world/ src/world/index.ts src/world/sheets/ src/world/sheets/dev/ src/world/floors/ src/world/bodies/ src/world/rider/ src/world/light/ src/world/marks/ src/world/effects/ pipeline/art/ pipeline/art/pack.mjs public/assets/ public/assets/ui/ tests/world/ tests/world/sheets/ src/core/look/ assets-src/floor-la1/ assets-src/props-la1/ assets-src/rider/ assets-src/mount-destrier/ assets-src/ui-kit/ assets-src/body-la1-boar-raider/ src/app/standins/level-scene.ts'
bad=0
grep -o '`[A-Za-z0-9_./ -]*`' work/SAMPLE-MAP.md | tr -d '`' | grep -E '^(kit|src|pipeline|tools|tests|replays|research|references|config|game-plan|parts|public|assets-src|bots|work)/' | grep -v '[<…]' | sort -u > /tmp/sample_map_paths.txt
while read -r p; do
  n=$(git ls-tree -r --name-only HEAD -- "$p" | head -1)
  if [ -z "$n" ]; then
    case " $EXPECT_MISSING " in *" $p "*) echo "missing, as the map says: $p";; *) echo "NOT FOUND: $p"; bad=1;; esac
  fi
done < /tmp/sample_map_paths.txt
echo "$(wc -l < /tmp/sample_map_paths.txt) paths looked up"
exit $bad
