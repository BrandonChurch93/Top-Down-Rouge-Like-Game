#!/usr/bin/env bash
# THE LIGHT PACK OF THE SHEET `the wing opening with the sweep` (scratch, never committed; nothing of public/assets/
# or of src/world/sheets/packs.json is written). The wing's frames are in no pack of the game yet, so the shared pack
# alone is packed anew from this tree's parts (every assets-src/<part>/part.json that names the pack `common`, by
# links) and the other packs are the game's own of public/assets/, by links. Not the whole `npm run art`.
#   bash assets-src/mount-destrier/wing-sweep-pack.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
DIR=out/work/rider/sweep
rm -rf "$DIR/src" "$DIR/packed" "$DIR/assets"
mkdir -p "$DIR/src" "$DIR/assets"
for part in assets-src/*/part.json; do
  if node -e 'process.exit(JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).pack === "common" ? 0 : 1)' "$part"; then
    ln -s "$PWD/$(dirname "$part")" "$DIR/src/$(basename "$(dirname "$part")")"
  fi
done
node pipeline/art/pack.mjs --src "$DIR/src" --out "$DIR/packed"
for pack in public/assets/*/; do
  name=$(basename "$pack")
  [ "$name" = common ] || ln -s "$PWD/public/assets/$name" "$DIR/assets/$name"
done
ln -s "$PWD/$DIR/packed/common" "$DIR/assets/common"
ls "$DIR/src" | wc -l
