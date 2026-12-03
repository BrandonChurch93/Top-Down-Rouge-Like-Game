#!/usr/bin/env bash
# test107c.sh (PAB107; test107b carried on: case 1 also masks the two commit ids, which differ between twin builds made at other seconds; test107b: case 1 masks the free bytes, case 6 gives the two new paths other bytes, painter_ab): gitff9.py on made-up repos under /dev/shm/pab107c/. Builder: pab89/test89lib.sh (read only).
set -uo pipefail
. /home/user/workspace/r6/marks/out/pab89/test89lib.sh
F8=/home/user/workspace/r6/tools/gitff8.py; F9=/home/user/workspace/r6/marks/out/pab107/gitff9.py; G10=/home/user/workspace/r6/tools/gitland10.sh
SK='assets-src/:pipeline/'
export LANDCHECK=/home/user/workspace/r6/tools/landcheck1.py
echo "start $(date '+%I:%M:%S %p MT, %a %b %d %Y'); git $(git --version | cut -d' ' -f3); free / and /dev/shm: $(df -B1 --output=avail / /dev/shm | tail -2 | tr '\n' ' ')"
echo "gitff8 $(sha256sum $F8 | cut -c1-64); gitff9 $(sha256sum $F9 | cut -c1-64); gitland10 $(sha256sum $G10 | cut -c1-64)"
nl() { GIT_NO_LAZY_FETCH=1 "$@"; }
bfetch() { git -C "$C" -c remote.origin.promisor=true -c remote.origin.partialclonefilter=blob:none fetch -q origin; }
# seed: put the two skip folders on origin and bring them into the clone by gitff8, so the clone holds their old blobs and files
seed() { ( cd "$W"; mk assets-src/a1.png "a1 v1"; mk assets-src/old.png "old v1"; mk pipeline/p1.txt "p1 v1"; mk pipeline/p2.txt "p2 v1"
  git add -A; git commit -qm "seed skip folders"; git push -q origin main ); bfetch; python3 -B "$F8" --repo "$C" > /dev/null || echo "SEED FAILED"; }
# move2: add and change under both prefixes (after move1, which changes plain/, top level, research/round7/, references/approved/)
move2() { ( cd "$W"; mk assets-src/a1.png "a1 v2"; mk assets-src/new.png "new v1"; mk pipeline/p1.txt "p1 v2"; mk pipeline/n.txt "n v1"
  git add -A; git commit -qm "second writer 2: skip folders"; git push -q origin main ); }
state() { echo "  HEAD=$(git -C "$C" rev-parse --short HEAD) origin=$(git -C "$T/origin.git" rev-parse --short main) status='$(nl git -C "$C" status --porcelain --untracked-files=all | tr '\n' ';')' marks: $(nl git -C "$C" ls-files -t -- assets-src pipeline research references/approved | tr '\n' ';')"; }
ls_s() { nl git -C "$C" ls-files -s -v; }
absent() { nl git -C "$C" cat-file -e "$1" 2>/dev/null && echo held || echo absent; }

echo "## case 1: no variable, gitff8 and gitff9 on twin builds"
for k in 8 9; do build /dev/shm/pab107c/c1_$k; seed; move1; move2; bfetch; eval F=\$F$k
  python3 -B "$F" --repo "$C" > "$T/o" 2>&1; echo "rc $?" >> "$T/o"; cat "$T/o"; state
  ls_s > "$T/idx"; snap > "$T/snap"; git -C "$C" rev-parse HEAD^{tree} > "$T/tree"; git -C "$T/origin.git" rev-parse main^{tree} > "$T/otree"; done
A=/dev/shm/pab107c/c1_8; B=/dev/shm/pab107c/c1_9
echo "RESULT 1: exit gitff8 $(tail -1 $A/o) gitff9 $(tail -1 $B/o); index (ls-files -s -v) equal $(cmp -s $A/idx $B/idx && echo yes || echo no); working files equal $(cmp -s $A/snap $B/snap && echo yes || echo no); HEAD tree = origin tree: 8 $(cmp -s $A/tree $A/otree && echo yes || echo no) 9 $(cmp -s $B/tree $B/otree && echo yes || echo no); trees equal $(cmp -s $A/tree $B/tree && echo yes || echo no); output differs only by the skip list line and the free bytes $(diff <(grep -v '^skip list' $B/o | sed -E 's/free on \/ [0-9]+ B/free on \/ N B/;s/[0-9a-f]{7} -> [0-9a-f]{7}/X -> Y/') <(sed -E 's/free on \/ [0-9]+ B/free on \/ N B/;s/[0-9a-f]{7} -> [0-9a-f]{7}/X -> Y/' $A/o) > /dev/null && echo yes || echo no)"

echo "## case 2: GITFF_SKIP=$SK"
build /dev/shm/pab107c/c2; seed; move1; move2; bfetch
old_a1=$(nl git -C "$C" rev-parse HEAD:assets-src/a1.png); ls "$C/assets-src" "$C/pipeline" | tr '\n' ' '; echo
GITFF_SKIP=$SK python3 -B "$F9" --repo "$C" > o 2>&1; rc=$?; cat o; state
OM=$(git -C "$T/origin.git" rev-parse main); r=""
for p in assets-src/a1.png assets-src/new.png pipeline/p1.txt pipeline/n.txt; do nb=$(git -C "$T/origin.git" rev-parse "$OM:$p")
  r="$r $p: file $([ -e "$C/$p" ] && echo there || echo gone), new blob $(absent $nb), index=new $([ "$(nl git -C "$C" ls-files -s -- $p | cut -d' ' -f2)" = "$nb" ] && echo yes || echo no), mark $(nl git -C "$C" ls-files -t -- $p | cut -c1);"; done
w=""; for p in plain/x.txt plain/z.txt top.md top2.md research/round7/keep.txt assets-src/old.png pipeline/p2.txt; do w="$w $p $([ "$(git -C "$T/origin.git" show "$OM:$p")" = "$(cat "$C/$p" 2>/dev/null)" ] && echo =origin || echo DIFF);"; done
echo "RESULT 2: exit $rc; old a1 blob ${old_a1:0:7} was the working file; $r written:$w plain/y.txt $([ -e "$C/plain/y.txt" ] && echo there || echo gone); HEAD=origin $([ "$(git -C "$C" rev-parse HEAD)" = "$OM" ] && echo yes || echo no); status lines $(nl git -C "$C" status --porcelain --untracked-files=all | wc -l)"

echo "## case 3: a changed path under a skip prefix with an edited working file"
build /dev/shm/pab107c/c3; seed; move1; move2; bfetch; printf 'edited by hand\n' > "$C/assets-src/a1.png"
s0=$(snap); i0=$(ls_s | sha1sum); h0=$(git -C "$C" rev-parse HEAD)
GITFF_SKIP=$SK python3 -B "$F9" --repo "$C" > o 2>&1; rc=$?; cat o; state
echo "RESULT 3: exit $rc; working files same $([ "$(snap)" = "$s0" ] && echo yes || echo no); index same $([ "$(ls_s | sha1sum)" = "$i0" ] && echo yes || echo no); HEAD same $([ "$(git -C "$C" rev-parse HEAD)" = "$h0" ] && echo yes || echo no); the edit kept $(grep -c 'edited by hand' "$C/assets-src/a1.png")"

echo "## case 4: refused prefixes (incoming waiting, so a run that went on would write)"
build /dev/shm/pab107c/c4; seed; move1; move2; bfetch
s0=$(snap); i0=$(ls_s | sha1sum); h0=$(git -C "$C" rev-parse HEAD); ob0=$(find "$C/.git/objects" -type f | wc -l)
for v in '' 'assets-src' '/assets-src/' 'assets-src/../pipeline/' 'assets-src//' 'assets-src/::pipeline/' 'references/drafts/round-6/' 'references/kit/parts/' 'references/drafts/round-7/kit/records/' 'research/round6/run-tools/x/' 'references/' 'references/drafts/' 'research/' ; do
  GITFF_SKIP="$v" python3 -B "$F9" --repo "$C" > o 2>&1; rc=$?
  echo "RESULT 4 '$v': exit $rc; $(head -1 o); working same $([ "$(snap)" = "$s0" ] && echo yes || echo no); index same $([ "$(ls_s | sha1sum)" = "$i0" ] && echo yes || echo no); HEAD same $([ "$(git -C "$C" rev-parse HEAD)" = "$h0" ] && echo yes || echo no); object files same $([ "$(find "$C/.git/objects" -type f | wc -l)" = "$ob0" ] && echo yes || echo no)"; done
GITFF_SKIP='references/working/' python3 -B "$F9" --repo "$C" --dry > o 2>&1; rc=$?
echo "RESULT 4 taken 'references/working/' (--dry): exit $rc; $(head -1 o)"
state

echo "## case 5: a second fast-forward after case 2: origin changes one skipped path and deletes another"
T=/dev/shm/pab107c/c2; C=$T/clone; W=$T/w2; cd "$T"
( cd "$W"; mk assets-src/a1.png "a1 v3"; git rm -q pipeline/p1.txt; git commit -qm "second writer 3"; git push -q origin main ); bfetch
s0=$(snap); b0=$(blobs)
GITFF_SKIP=$SK python3 -B "$F9" --repo "$C" > o 2>&1; rc=$?; cat o; state
OM=$(git -C "$T/origin.git" rev-parse main); nb=$(git -C "$T/origin.git" rev-parse "$OM:assets-src/a1.png")
echo "RESULT 5: exit $rc; a1 index=new $([ "$(nl git -C "$C" ls-files -s -- assets-src/a1.png | cut -d' ' -f2)" = "$nb" ] && echo yes || echo no) mark $(nl git -C "$C" ls-files -t -- assets-src/a1.png | cut -c1) blob $(absent $nb); p1 in index $(nl git -C "$C" ls-files -- pipeline/p1.txt | wc -l); working files same $([ "$(snap)" = "$s0" ] && echo yes || echo no); blobs in store $b0 -> $(blobs); HEAD=origin $([ "$(git -C "$C" rev-parse HEAD)" = "$OM" ] && echo yes || echo no); status lines $(nl git -C "$C" status --porcelain --untracked-files=all | wc -l)"

echo "## case 6: gitland10 with GITFF=gitff9 and GITFF_SKIP; origin moves during the push"
build /dev/shm/pab107c/c6; seed; move1; move2
mk "$C/references/drafts/round-7/kit/records/mine1.txt" "mine1 v1"
cat > "$C/.git/hooks/pre-push" <<H
#!/bin/sh
[ -e "$T/moved" ] && exit 0; touch "$T/moved"
env -u GIT_DIR -u GIT_WORK_TREE -u GIT_INDEX_FILE sh -c 'cd "$W" && mkdir -p assets-src plain && printf "h1 png v1\n" > assets-src/h1.png && printf "h1 v1\n" > plain/h1.txt && git add -A && git commit -qm "second writer during the push" && git push -q origin main'
exit 0
H
chmod +x "$C/.git/hooks/pre-push"
GITFF=$F9 GITFF_SKIP=$SK bash "$G10" msg.txt > o 2>&1; rc=$?; cat o; state
OM=$(git -C "$T/origin.git" rev-parse main)
echo "RESULT 6: gitland10 exit $rc; skip list lines $(grep -c '^skip list.*2 from GITFF_SKIP' o); merges $(grep -c '^merged' o); landcheck PASS $(grep -c 'landcheck1: PASS' o); origin=HEAD $([ "$(git -C "$C" rev-parse HEAD)" = "$OM" ] && echo yes || echo no); parents of HEAD $(git -C "$C" log -1 --format=%p HEAD | wc -w); mine1 on origin $(git -C "$T/origin.git" cat-file -e "$OM:references/drafts/round-7/kit/records/mine1.txt" && echo yes || echo no); assets-src/h1.png file $([ -e "$C/assets-src/h1.png" ] && echo there || echo gone) mark $(nl git -C "$C" ls-files -t -- assets-src/h1.png | cut -c1) blob $(absent $(git -C "$T/origin.git" rev-parse "$OM:assets-src/h1.png")); plain/h1.txt written $(cat "$C/plain/h1.txt" 2>/dev/null); assets-src/new.png file $([ -e "$C/assets-src/new.png" ] && echo there || echo gone); status lines $(nl git -C "$C" status --porcelain --untracked-files=all | wc -l)"

echo "## case 7: the floor (FLOOR_B above the free bytes), gitff8, gitff9 without and with the variable, on triplet builds"
for k in 8 9 9v; do build /dev/shm/pab107c/c7_$k; seed; move1; move2; bfetch; F=$F8; [ $k != 8 ] && F=$F9
  h0=$(git -C "$C" rev-parse HEAD); i0=$(ls_s | sha1sum)
  if [ $k = 9v ]; then GITFF_SKIP=$SK FLOOR_B=999999999999999 python3 -B "$F" --repo "$C" > o 2>&1; else FLOOR_B=999999999999999 python3 -B "$F" --repo "$C" > o 2>&1; fi; rc=$?
  echo "RESULT 7 $k: exit $rc; $(grep -m1 STOP o | cut -c1-150); HEAD same $([ "$(git -C "$C" rev-parse HEAD)" = "$h0" ] && echo yes || echo no); index same $([ "$(ls_s | sha1sum)" = "$i0" ] && echo yes || echo no); working: $(snap)"; done
echo "end $(date '+%I:%M:%S %p MT'); free / and /dev/shm: $(df -B1 --output=avail / /dev/shm | tail -2 | tr '\n' ' ')"
