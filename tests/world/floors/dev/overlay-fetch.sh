#!/usr/bin/env bash
# The src files of ANOTHER'S HEAD laid beside this tree, never into it (the keeper's row O3094 of Dec 11, 2026:
# a still drawn at the scene builder's own shas, and K1's rule that a single file of another's head is read
# by the host's API, with no fetch of a tree and no new tree).
#   bash tests/world/floors/dev/overlay-fetch.sh <full sha of his head> [<full sha it is compared with: this HEAD>]
# It asks the host which files of src/ his head changes over the head it shares with this tree, and writes each
# as his head has it to out/work/floors/overlay/<sha>/<path> (git ignores out/). A file his head removes is
# said and stops the script: an overlay cannot take a file away. The stills' tools read the folder by --overlay
# (tests/world/floors/dev/overlay.mjs); no file of src/ of this tree is written.
set -euo pipefail
REPO=BrandonChurch93/Top-Down-Rouge-Like-Game
SHA=$1
MINE=${2:-$(GIT_NO_LAZY_FETCH=1 git rev-parse HEAD)}
OUT=out/work/floors/overlay/$SHA
mkdir -p "$OUT"
gh api "repos/$REPO/compare/$MINE...$SHA" --jq '.merge_base_commit.sha as $b | "base \($b)", "files \(.files|length)", (.files[] | select(.filename|startswith("src/")) | "\(.status) \(.filename)")' > "$OUT/LIST.txt"
if [ "$(sed -n 2p "$OUT/LIST.txt")" = "files 300" ]; then echo "overlay: the host's list is cut at 300 files: not whole" >&2; exit 1; fi
if rg -q "^(removed|renamed) " "$OUT/LIST.txt"; then echo "overlay: his head removes or renames a file of src/:" >&2; rg "^(removed|renamed) " "$OUT/LIST.txt" >&2; exit 1; fi
n=0
while read -r status path; do
  case "$status" in base|files) continue;; esac
  mkdir -p "$OUT/$(dirname "$path")"
  gh api "repos/$REPO/contents/$path?ref=$SHA" -H "Accept: application/vnd.github.raw" > "$OUT/$path"
  n=$((n+1))
done < "$OUT/LIST.txt"
echo "overlay: $n files of src/ of $SHA over $(sed -n 1p "$OUT/LIST.txt") in $OUT"
