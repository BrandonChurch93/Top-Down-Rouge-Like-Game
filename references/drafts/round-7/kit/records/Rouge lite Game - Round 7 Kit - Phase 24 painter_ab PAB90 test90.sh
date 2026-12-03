#!/usr/bin/env bash
# test90.sh (PAB90 job 1, painter_ab): gitland10.sh on made-up repos under /dev/shm/pab90/. Builder: pab89/test89lib.sh (read only).
set -uo pipefail
. /home/user/workspace/r6/marks/out/pab89/test89lib.sh
G10=/home/user/workspace/r6/marks/out/pab90/gitland10.sh; G9=/home/user/workspace/r6/marks/out/pab89/gitland9.sh
echo "start $(date '+%I:%M:%S %p MT, %a %b %d %Y'); git $(git --version | cut -d' ' -f3); free / and /dev/shm: $(df -B1 --output=avail / /dev/shm | tail -2 | tr '\n' ' ')"
merges() { echo "clone $(git -C "$C" rev-list --min-parents=2 --count --all) origin $(git -C "$T/origin.git" rev-list --min-parents=2 --count --all)"; }
# a. nothing staged; the second writer pushes while the fast-forward runs (a wrapper around gitff8 moves origin first)
build /dev/shm/pab90/a; cd "$T"; move1
cat > ffwrap.sh <<H
#!/bin/sh
( cd "$W" && printf 'during ff\n' > plain/during.txt && git add -A && git commit -qm "second writer during the ff" && git push -q origin main )
exec python3 -B "$D/gitff8.py" "\$@"
H
chmod +x ffwrap.sh
cat > ffwrap.py <<H
import os, sys; os.execvp('sh', ['sh', '$T/ffwrap.sh'] + sys.argv[1:])
H
GITFF="$T/ffwrap.py" bash "$G10" msg.txt > o 2>&1; rc=$?; cat o
echo "RESULT a: gitland10 exit $rc; '$(grep -m1 'nothing to land' o | cut -c1-40)'; origin head $(git -C origin.git log -1 --format='%h %s' main); merge commits: $(merges); landcheck lines $(grep -c landcheck1 o); HEAD $(git -C "$C" log -1 --format='%h %s')"
# the same with gitland9, for contrast
build /dev/shm/pab90/a9; cd "$T"; move1
sed "s#$D/gitff8.py#$D/gitff8.py#" /dev/shm/pab90/a/ffwrap.sh | sed "s#/dev/shm/pab90/a/w2#$W#" > ffwrap.sh; chmod +x ffwrap.sh
printf "import os, sys; os.execvp('sh', ['sh', '%s/ffwrap.sh'] + sys.argv[1:])\n" "$T" > ffwrap.py
GITFF="$T/ffwrap.py" bash "$G9" msg.txt > o 2>&1; rc=$?
echo "RESULT a, gitland9 for contrast: exit $rc; origin head $(git -C origin.git log -1 --format='%h %s' main); merge commits: $(merges); merge tree equals origin's before it: $([ "$(git -C origin.git rev-parse main^{tree})" = "$(git -C origin.git rev-parse main^2^{tree})" ] && echo yes || echo no)"
# b. nothing staged, nothing new on origin
build /dev/shm/pab90/b; cd "$T"
s0=$(snap); i0=$(isame); h0=$(git -C "$C" rev-parse HEAD); o0=$(git -C origin.git rev-parse main); ob0=$(find "$C/.git/objects" -type f | wc -l)
bash "$G10" msg.txt > o 2>&1; rc=$?; cat o
echo "RESULT b: gitland10 exit $rc; '$(grep -m1 'nothing to land' o | cut -c1-40)'; working tree same $([ "$(snap)" = "$s0" ] && echo yes || echo no); index same $([ "$(isame)" = "$i0" ] && echo yes || echo no); HEAD same $([ "$(git -C "$C" rev-parse HEAD)" = "$h0" ] && echo yes || echo no); origin same $([ "$(git -C origin.git rev-parse main)" = "$o0" ] && echo yes || echo no); object files $ob0 -> $(find "$C/.git/objects" -type f | wc -l); merge message file $([ -e "$C/.git/GITLAND9_MERGE_MSG" ] && echo yes || echo no)"
# c. the normal landing, origin moving twice between root's commit and its push (PAB89 job 2c again)
build /dev/shm/pab90/c; cd "$T"; mk "$C/references/drafts/round-7/kit/records/mine1.txt" "mine1 v1"; hook 2
bash "$G10" msg.txt > o 2>&1; rc=$?; cat o
c1=$(git -C "$C" rev-parse "$(grep -m1 '^committed' o | cut -d' ' -f2)")
git -C "$W" fetch -q origin; git -C "$C" ls-tree -r "$(git -C "$W" rev-parse 'origin/main^2')" > tw; git -C origin.git ls-tree -r main > to
echo "RESULT c: gitland10 exit $rc; merges $(grep -c '^merged' o); first commit is HEAD^1^1 $([ "$(git -C "$C" rev-parse HEAD^1^1)" = "$c1" ] && echo yes || echo no); parents $(git -C "$C" log -1 --format=%p HEAD); landcheck PASS $(grep -c 'landcheck1: PASS' o); origin = HEAD $([ "$(git -C origin.git rev-parse main)" = "$(git -C "$C" rev-parse HEAD)" ] && echo yes || echo no); tree diff to the writer's: $(diff tw to | grep '^[<>]' | tr '\n\t' '; '); status lines $(GIT_NO_LAZY_FETCH=1 git -C "$C" status --porcelain --untracked-files=all | wc -l); S marks $(git -C "$C" ls-files -v | grep -c '^S ')"
# d. a rerun after a refused push: run 1 is refused at every push (pre-push hook exits 1), then the writer moves origin
build /dev/shm/pab90/d; cd "$T"; mk "$C/references/drafts/round-7/kit/records/mine1.txt" "mine1 v1"
printf '#!/bin/sh\necho "made-up refusal" >&2\nexit 1\n' > "$C/.git/hooks/pre-push"; chmod +x "$C/.git/hooks/pre-push"
bash "$G10" msg.txt > o1 2>&1; r1=$?; c1=$(git -C "$C" rev-parse HEAD)
printf '#!/bin/sh\nexit 0\n' > "$C/.git/hooks/pre-push"
move1
bash "$G10" msg.txt > o2 2>&1; r2=$?; cat o2
echo "RESULT d: run 1 exit $r1 ($(grep -m1 'STOP' o1 | cut -c1-60)), HEAD ${c1:0:7} ahead of origin by $(git -C "$C" rev-list --count origin/main..$c1) before run 2; run 2 exit $r2; '$(grep -m1 'NOTE: HEAD is ahead' o2 | cut -c1-60)'; staged in run 2: $(grep -m1 'nothing new to commit' o2); merges $(grep -c '^merged' o2); HEAD^1 = root's commit $([ "$(git -C "$C" rev-parse HEAD^1)" = "$c1" ] && echo yes || echo no); landcheck PASS $(grep -c 'landcheck1: PASS' o2); origin = HEAD $([ "$(git -C origin.git rev-parse main)" = "$(git -C "$C" rev-parse HEAD)" ] && echo yes || echo no)"
# e. DRYRUN=1 and ONLY=: the same counts as gitland9, nothing written
build /dev/shm/pab90/e; cd "$T"; move1; mk "$C/references/drafts/round-7/kit/records/mine1.txt" "mine1 v1"; mk "$C/references/kit/parts/part1.txt" "part1"
git -C "$C" -c remote.origin.promisor=true -c remote.origin.partialclonefilter=blob:none fetch -q origin
s0=$(snap); i0=$(isame); h0=$(git -C "$C" rev-parse HEAD); o0=$(git -C origin.git rev-parse main); b0=$(blobs)
for g in 9 10; do eval G=\$G$g
  DRYRUN=1 bash "$G" msg.txt > d$g 2>&1; echo "rc $?" >> d$g
  DRYRUN=1 ONLY=references/drafts/round-7/kit bash "$G" msg.txt > e$g 2>&1; echo "rc $?" >> e$g
done
echo "RESULT e: DRYRUN=1 output gitland9 vs gitland10 equal (tool name aside) $(diff <(sed 's/gitland9\|gitland10/gitlandN/g' d9) <(sed 's/gitland9\|gitland10/gitlandN/g' d10) >/dev/null && echo yes || echo no); with ONLY= equal $(diff <(sed 's/gitland9\|gitland10/gitlandN/g' e9) <(sed 's/gitland9\|gitland10/gitlandN/g' e10) >/dev/null && echo yes || echo no); counts '$(grep counts d10)' / ONLY= '$(grep counts e10)'; working tree same $([ "$(snap)" = "$s0" ] && echo yes || echo no); index same $([ "$(isame)" = "$i0" ] && echo yes || echo no); HEAD same $([ "$(git -C "$C" rev-parse HEAD)" = "$h0" ] && echo yes || echo no); origin same $([ "$(git -C origin.git rev-parse main)" = "$o0" ] && echo yes || echo no); blobs $b0 -> $(blobs)"
ONLY=references/drafts/round-7/kit bash "$G10" msg.txt > o 2>&1; rc=$?
echo "RESULT e, ONLY= real on gitland10: exit $rc; landed $(git -C origin.git diff-tree -r --no-renames --name-status main~1 main | tr '\n\t' '; '); merges $(merges)"
echo "end $(date '+%I:%M:%S %p MT'); free / and /dev/shm: $(df -B1 --output=avail / /dev/shm | tail -2 | tr '\n' ' ')"
