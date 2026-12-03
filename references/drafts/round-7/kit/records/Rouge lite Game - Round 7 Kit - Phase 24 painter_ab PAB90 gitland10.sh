#!/usr/bin/env bash
# Root only: commit references/drafts/round-6, research/round6/run-tools, references/drafts/round-7/kit and references/kit/parts
# and push them, WITHOUT a plain `git commit`. (gitland7: gitland6 plus the two kit folders and DRYRUN=1.)
# gitland8 (PAB88 draft, painter_ab): gitland7 with a blob-free fetch of origin that leaves the stored config as it is,
# the fast-forward by gitff7.py (SKIP list, skip-worktree), and both disk floors at FLOOR_B (default 1,250,000,000).
# GAME= and GITFF= may name the clone and the fast-forward tool (defaults game/ and r6/tools/gitff7.py; the made-up test sets them).
# gitland9 (PAB89 draft, painter_ab): gitland8 with gitff8.py, and between the commit and the push (Project Planner, 5:31 PM MT
# Dec 2): fetch blob-free once more; if origin's head is not an ancestor of HEAD, merge by plumbing (merge-tree --write-tree with
# renames off, commit-tree with HEAD first and origin's head second, gitff8.py --to the merge; never a rebase), at most 3 merges;
# then landcheck1.py against origin's head (any exit but 0: STOP before the push, the commit stays); then the plain push.
# LANDCHECK= may name landcheck1.py (default r6/tools/landcheck1.py).
# gitland10 (PAB90 draft, painter_ab): gitland9 plus one guard. After the fast-forward and the add, if this run made no commit and
# HEAD has no commit that origin/main (as fetched) lacks, it prints "nothing to land" and exits 0: no merge, no landcheck, no push.
# WHY: since 12:16 AM MT Nov 30 game/.git is a blobless clone; its object store holds no Round 1 to 5 picture.
# A plain `git commit` or `git write-tree` asks for every blob in the index and would fetch about 4 GB (it filled the disk once).
# The promisor remote "nolazy" is a dead address on purpose, so such a fetch fails at once. Never point it at GitHub.
# usage: r6/tools/gitland10.sh <message file>     (the file's last line must be the Co-authored-by trailer)
#        ONLY=<one of the four folders> r6/tools/gitland10.sh <message file>
#        DRYRUN=1 r6/tools/gitland10.sh <message file>   prints what it would add and commit and writes nothing:
#          no fetch, no fast-forward, no index refresh (GIT_OPTIONAL_LOCKS=0), no add, no commit, no push.
#          It reads origin/main as last fetched, so its behind/ahead counts can be stale.
set -euo pipefail
DRY=0; [ "${DRYRUN:-0}" = 1 ] && { DRY=1; export GIT_OPTIONAL_LOCKS=0; echo "DRYRUN: nothing will be written"; }
FOLDERS="references/drafts/round-6 research/round6/run-tools references/drafts/round-7/kit references/kit/parts"
msg="$(readlink -f "${1:?message file}")"
FLOOR_B="${FLOOR_B:-1250000000}"
GITFF="${GITFF:-/home/user/workspace/r6/tools/gitff8.py}"
LANDCHECK="${LANDCHECK:-/home/user/workspace/r6/tools/landcheck1.py}"
cd "${GAME:-/home/user/workspace/game}"
export GIT_NO_LAZY_FETCH=1
export GIT_AUTHOR_NAME="Brandon Church" GIT_AUTHOR_EMAIL="200545962+BrandonChurch93@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
[ "$(tail -n 1 "$msg")" = "Co-authored-by: Perplexity <noreply@perplexity.ai>" ] || { echo "STOP: the message does not end with the trailer"; exit 2; }
[ "$(grep -c '^Co-authored-by: Perplexity' "$msg")" = 1 ] || { echo "STOP: the trailer must appear exactly once"; exit 2; }
free=$(df -B1 --output=avail . | tail -1); [ "$free" -gt "$FLOOR_B" ] || { echo "STOP: disk has $free B free, floor $FLOOR_B B"; exit 3; }
[ "$(git symbolic-ref --short HEAD)" = main ] || { echo "STOP: not on main"; exit 4; }
GH="https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game.git"
if [ "$DRY" = 1 ]; then echo "DRYRUN: would fetch origin (skipped)"; else
# Blob-free fetch of origin: origin is read as a promisor with filter blob:none for this one command only (-c, so the
# stored config is left as it is), GIT_NO_LAZY_FETCH=1 kept. Commits and trees come; blobs come later, one by one, in gitff7.py.
git -c remote.origin.promisor=true -c remote.origin.partialclonefilter=blob:none fetch -q origin || { echo "STOP: the blob-free fetch failed"; exit 8; }
fi
free=$(df -B1 --output=avail . | tail -1); [ "$free" -gt "$FLOOR_B" ] || { echo "STOP: disk has $free B free after the fetch, floor $FLOOR_B B"; exit 3; }
read -r behind ahead < <(git rev-list --left-right --count origin/main...HEAD)
if [ "$behind" != 0 ] && [ "$DRY" = 1 ]; then
  echo "DRYRUN: origin/main (as last fetched) has $behind commits we do not; a real run would fast-forward by gitff8.py first (or merge after the commit if HEAD is also ahead)"
elif [ "$behind" != 0 ] && [ "$ahead" != 0 ]; then
  echo "NOTE: HEAD is ahead by $ahead and behind by $behind (a push was refused): no fast-forward now; the merge comes after the commit"
elif [ "$behind" != 0 ]; then
  # never git merge, pull, checkout or read-tree -m here: fast-forward by plumbing (stops if diverged or if a local edit would be lost)
  python3 -B "$GITFF" --repo "$PWD" || { echo "STOP: origin/main has $behind commits we do not and the plumbing fast-forward stopped"; exit 5; }
  echo "NOTE: origin moved. Run mkspec6.py and assign6.py if references/ROUND6-ENTRIES.json changed."
fi
MINE='^.. "\?\(references/drafts/round-6/\|research/round6/run-tools/\|references/drafts/round-7/kit/\|references/kit/parts/\)'
outside=$(git status --porcelain --no-renames --untracked-files=all | grep -v -c "$MINE" || true)  # all: a new folder is listed file by file, not as its parent (fix, Nov 30 8:27 AM MT)
if [ "$outside" != 0 ]; then echo "STOP: $outside changed or new paths outside $FOLDERS:"; git status --porcelain --no-renames --untracked-files=all | grep -v "$MINE" | head -10; exit 6; fi
# ONLY=<one of my four folders> commits that folder alone (used when another holds a build that is not checked yet)
if [ -n "${ONLY:-}" ]; then
  case "$ONLY" in references/drafts/round-6|research/round6/run-tools|references/drafts/round-7/kit|references/kit/parts) ;; *) echo "STOP: ONLY must be one of my four folders"; exit 7;; esac
  PICK="$ONLY"
else
  PICK=""; for f in $FOLDERS; do [ -d "$f" ] && PICK="$PICK $f"; done
fi
if [ "$DRY" = 1 ]; then
  [ -n "$PICK" ] || { echo "DRYRUN: none of the folders exists; nothing to add"; exit 0; }
  echo "DRYRUN: would git add -A$( [ -n "${ONLY:-}" ] && echo " $ONLY" || echo "$PICK")"
  # shellcheck disable=SC2086
  list=$(git status --porcelain --no-renames --untracked-files=all -- $PICK)
  if [ -z "$list" ]; then echo "DRYRUN: nothing new to commit (ahead of origin by $ahead)"; exit 0; fi
  echo "DRYRUN: paths it would add (status: ?? new, M changed, D deleted):"; printf '%s\n' "$list"
  echo "DRYRUN: counts: $(printf '%s\n' "$list" | cut -c1-2 | sort | uniq -c | tr '\n' ' ')"
  # shellcheck disable=SC2086
  echo "DRYRUN: bytes on disk of new or changed files: $(printf '%s\n' "$list" | grep -v '^ D\|^D ' | cut -c4- | sed 's/^"//;s/"$//' | tr '\n' '\0' | du -cb --files0-from=- 2>/dev/null | tail -1 | cut -f1)"
  echo "DRYRUN: would commit as $GIT_AUTHOR_NAME <$GIT_AUTHOR_EMAIL> on top of $(git rev-parse --short HEAD), message:"; sed 's/^/  | /' "$msg"
  echo "DRYRUN: would then push HEAD to origin main. Nothing was written."
  exit 0
fi
# shellcheck disable=SC2086
git add -A $PICK
made=0
if git diff --cached --quiet --no-renames; then
  echo "nothing new to commit (ahead of origin by $ahead)"
else
  old=$(git rev-parse HEAD); tree=$(git write-tree --missing-ok); new=$(git commit-tree "$tree" -p "$old" -F "$msg")
  git update-ref -m "commit (gitland6): $(head -n 1 "$msg")" HEAD "$new" "$old"
  made=1
  echo "committed $(git log --format='%h %an <%ae> %s' -1)"
  echo "changes: $(git diff-tree --no-renames --name-status -r "$old" "$new" | cut -c1 | sort | uniq -c | tr '\n' ' ')"
  [ -z "$(git status --porcelain --no-renames | sed -n 1p)" ] || { echo "WARNING: tree not clean after commit:"; git status --porcelain --no-renames | sed -n 1,5p; }  # sed, not head: head closes the pipe early and pipefail then stops the script before the push (it did, 1:35 AM MT Nov 30)
fi
# gitland10 guard: nothing committed now and nothing of root's waiting on HEAD: nothing to land, so no merge and no push
if [ "$made" = 0 ] && [ "$(git rev-list --count origin/main..HEAD)" = 0 ]; then
  echo "nothing to land: no commit made now and HEAD has no commit that origin/main lacks; no merge, no landcheck, no push"
  exit 0
fi
# Project Planner's condition: measure against main's head as fetched right before the push; if main moved, merge (never rebase)
merges=0; tries=0; gd=$(git rev-parse --git-dir)
while :; do
  tries=$((tries + 1))
  git -c remote.origin.promisor=true -c remote.origin.partialclonefilter=blob:none fetch -q origin || { echo "STOP: the blob-free fetch before the push failed; the commit stays, nothing pushed"; exit 8; }
  OH=$(git rev-parse origin/main)
  if ! git merge-base --is-ancestor "$OH" HEAD; then
    [ "$merges" -lt 3 ] || { echo "STOP: origin moved again after $merges merges; the commit and the merges stay in place, nothing pushed"; exit 10; }
    mine=$(git rev-parse HEAD)
    mt=$(git -c merge.renames=false merge-tree --write-tree --no-messages "$mine" "$OH") || { echo "STOP: merging origin's head $OH into $mine has a conflict or needs a blob the store does not hold; HEAD, index and working files untouched, nothing pushed:"; printf '%s\n' "$mt" | sed -n 1,10p; exit 11; }
    mtree=$(printf '%s\n' "$mt" | sed -n 1p)
    printf 'Merge origin main %s into the landing %s\n\nMain moved between the landing commit and its push: merged by plumbing (gitland9), never a rebase.\n\nCo-authored-by: Perplexity <noreply@perplexity.ai>\n' "$(git rev-parse --short "$OH")" "$(git rev-parse --short "$mine")" > "$gd/GITLAND9_MERGE_MSG"
    [ "$(tail -n 1 "$gd/GITLAND9_MERGE_MSG")" = "Co-authored-by: Perplexity <noreply@perplexity.ai>" ] && [ "$(grep -c '^Co-authored-by: Perplexity' "$gd/GITLAND9_MERGE_MSG")" = 1 ] || { echo "STOP: the merge message trailer"; exit 2; }
    merge=$(git commit-tree "$mtree" -p "$mine" -p "$OH" -F "$gd/GITLAND9_MERGE_MSG")
    python3 -B "$GITFF" --repo "$PWD" --to "$merge" || { echo "STOP: bringing the index and working files to the merge $merge stopped; HEAD is $(git rev-parse --short HEAD), nothing pushed"; exit 5; }
    merges=$((merges + 1))
    echo "merged $(git rev-parse --short HEAD): parents $(git rev-parse --short HEAD^1) (root) and $(git rev-parse --short HEAD^2) (origin); merges $merges"
  fi
  GAME="$PWD" BASE="$OH" COMMIT=HEAD python3 -B "$LANDCHECK" || { echo "STOP: landcheck1 failed against origin's head $(git rev-parse --short "$OH"); the commit stays in place, nothing pushed. Mail the counts above to Project Planner."; exit 9; }
  if git push -q origin HEAD:main; then break; fi
  [ "$tries" -lt 5 ] || { echo "STOP: the push was refused $tries times; nothing forced"; exit 12; }  # 5: the merge cap (3) speaks first
  echo "push refused: fetch, merge if main moved, and measure again"
done
read -r behind ahead < <(git rev-list --left-right --count origin/main...HEAD)
echo "pushed: $(git rev-parse --short HEAD); behind $behind ahead $ahead; free $(df -B1 --output=avail . | tail -1) B"
echo "https://github.com/BrandonChurch93/Top-Down-Rouge-Like-Game/commit/$(git rev-parse --short HEAD)"
