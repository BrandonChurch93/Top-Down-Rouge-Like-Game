#!/usr/bin/env bash
# test109b.sh (PAB109, painter_ab; test109.sh with the tool output of job 1 written beside the made-up tree, not in it): proofs of twin_link2.py (job 1) and clone_skip1.py (job 2) on made-up trees under /dev/shm/pab109/.
set -uo pipefail
export TZ=America/Boise
P=/home/user/workspace/r6/marks/out/pab109; TL=$P/twin_link2.py; CS=$P/clone_skip1.py; F9=/home/user/workspace/r6/marks/out/pab107/gitff9.py
R=/dev/shm/pab109; [ -e $R ] && { echo "STOP: $R exists"; exit 1; }; mkdir -p $R
echo "start $(date '+%I:%M:%S %p MT, %a %b %d %Y'); free / and /dev/shm: $(df -B1 --output=avail / /dev/shm | tail -2 | tr '\n' ' ')"
echo "twin_link2 $(sha256sum $TL | cut -c1-64); clone_skip1 $(sha256sum $CS | cut -c1-64); gitff9 $(sha256sum $F9 | cut -c1-64)"
############ JOB 1
# made-up WS: game/ with clone files, twins elsewhere; a plan of the TWIN-PLAN-10 form
mkws() { W=$R/$1; mkdir -p $W/game/research $W/r5/a $W/r6/clean $W/seat_box
  head -c 20000 /dev/urandom > $W/game/research/big.bin; printf 'small one\n' > $W/game/research/s.txt; head -c 9000 /dev/urandom > $W/game/research/c.bin
  cp $W/game/research/big.bin $W/r5/a/big.bin; cp $W/game/research/big.bin $W/r6/clean/big-copy.bin; cp $W/game/research/s.txt $W/r6/clean/s.txt
  cp $W/game/research/c.bin $W/r5/a/c.bin; touch -d '2026-12-01 10:00' $W/game/research/*; }
row() { python3 -B -c "
import hashlib,os,sys
W,c,t=sys.argv[1:4]; d=open(W+'/'+c,'rb').read(); print('%d\t%d\t%s\t%s\t%s'%(os.lstat(W+'/'+t).st_blocks*512,len(d),hashlib.sha256(d).hexdigest(),c,t))" "$W" "$1" "$2"; }
goodplan() { { printf 'on_disk\tbytes\tsha256\tclone\ttwin\n'; row game/research/big.bin r5/a/big.bin; row game/research/big.bin r6/clean/big-copy.bin; row game/research/s.txt r6/clean/s.txt; row game/research/c.bin r5/a/c.bin; } > $W/plan.tsv; }
inodes() { (cd $W && find . -path ./plan.tsv -prune -o -type f -printf '%p %i %n %s %T@\n' | sort | sha1sum | cut -c1-12); }
clonest() { stat -c '%i %s %Y %a' $W/game/research/big.bin $W/game/research/s.txt $W/game/research/c.bin | tr '\n' ';'; }
run() { WS=$W PLAN=$W/plan.tsv python3 -B $TL > $W.o 2>&1; echo $?; }
echo "## job 1, a: the good plan (4 rows: one clone file with two twins), DRYRUN then real"
mkws a; goodplan; i0=$(inodes); c0=$(clonest)
rc=$(DRYRUN=1 run); cat $W.o; echo "RESULT 1a DRYRUN: exit $rc; nothing changed $([ "$(inodes)" = "$i0" ] && echo yes || echo no)"
rc=$(run); cat $W.o
echo "RESULT 1a real: exit $rc; twins now the clone's inode: $(for t in r5/a/big.bin r6/clean/big-copy.bin r6/clean/s.txt r5/a/c.bin; do [ $W/$t -ef $W/game/research/$(basename $t | sed 's/big-copy/big/') ] && echo -n 'y' || echo -n 'n'; done); clone inode, size, mtime, mode before '$c0' after '$(clonest)' (link counts now $(stat -c %h $W/game/research/big.bin $W/game/research/s.txt $W/game/research/c.bin | tr '\n' ' ')); clone bytes same $(cmp -s $W/game/research/big.bin $W/r5/a/big.bin && echo yes); temp names left $(find $W -name '*.twinlink2.tmp' | wc -l)"
i1=$(inodes); rc=$(run); cat $W.o; echo "RESULT 1f second run: exit $rc; nothing changed $([ "$(inodes)" = "$i1" ] && echo yes || echo no)"
bad() { # $1 name, $2 the change made after the plan; the plan is the good plan
  mkws $1; goodplan; eval "$2"; i0=$(inodes); rc=$(run); cat $W.o; echo "RESULT 1$1: exit $rc; nothing changed $([ "$(inodes)" = "$i0" ] && echo yes || echo no)"; }
echo "## job 1, controls: each is the good plan with one row made wrong; the tool must stop before any change"
bad b "printf 'X' | dd of=\$W/r6/clean/big-copy.bin bs=1 seek=100 conv=notrunc 2>/dev/null"          # twin bytes differ, same size
bad c "ln \$W/r5/a/c.bin \$W/r5/c-second-link.bin"                                                     # twin with two links
bad d "cp \$W/game/research/s.txt \$W/seat_box/s.txt; row game/research/s.txt seat_box/s.txt >> \$W/plan.tsv"   # twin on a closed path
bad e "printf 'small two\n' > \$W/game/research/s.txt"                                                 # clone file changed since the list
bad g "rm \$W/r6/clean/s.txt"                                                                          # twin gone
bad h "cp \$W/game/research/s.txt \$W/game/research/s2.txt; row game/research/s.txt game/research/s2.txt >> \$W/plan.tsv"  # twin under game/
############ JOB 2
. /home/user/workspace/r6/marks/out/pab89/test89lib.sh
seed2() { ( cd "$W"; mk src/a.js "a v1"; mk src/b.js "b v1"; mk src/sub/c.js "c v1"; mk src/sub/d.js "d v1"; mk tests/t1.txt "t1 v1"; mk tests/eol.txt "eol v1"; mk tests/t2.txt "t2 v1"
  printf 'tests/eol.txt text eol=crlf\n' > .gitattributes; git add -A; git commit -qm "seed src tests"; git push -q origin main )
  git -C "$C" -c remote.origin.promisor=true -c remote.origin.partialclonefilter=blob:none fetch -q origin; python3 -B /home/user/workspace/r6/tools/gitff8.py --repo "$C" > /dev/null || echo SEED FAILED; }
nl() { GIT_NO_LAZY_FETCH=1 "$@"; }
idx() { nl git -C "$C" ls-files -s -t | sha1sum | cut -c1-12; }
st2() { echo "status(-uno) '$(nl git -C "$C" status --porcelain --untracked-files=no | tr '\n' ';')' untracked '$(nl git -C "$C" status --porcelain --untracked-files=all | grep '^??' | tr '\n' ';')' diff --cached lines $(nl git -C "$C" diff --cached --name-only | wc -l) marks $(nl git -C "$C" ls-files -t -- src tests | cut -c1 | sort | uniq -c | tr -s ' \n' ' ')"; }
echo "## job 2, a: a clean repo, DRYRUN"
build $R/j2a; seed2; i0=$(idx); s0=$(snap); b0=$(blobs)
DRYRUN=1 python3 -B $CS --repo $C src/ tests/ > o 2>&1; rc=$?; cat o
echo "RESULT 2a DRYRUN: exit $rc; index same $([ "$(idx)" = "$i0" ] && echo yes || echo no); working files same $([ "$(snap)" = "$s0" ] && echo yes || echo no); blobs $b0 -> $(blobs)"
echo "## job 2, b: an edited file: stop, nothing written"
printf 'edited by hand\n' > $C/src/sub/c.js; s0=$(snap)
python3 -B $CS --repo $C src/ tests/ > o 2>&1; rc=$?; cat o
echo "RESULT 2b: exit $rc; index same $([ "$(idx)" = "$i0" ] && echo yes || echo no); working files same $([ "$(snap)" = "$s0" ] && echo yes || echo no)"
printf 'c v1\n' > $C/src/sub/c.js
echo "## job 2, c: the file under eol=crlf as git checkout would write it (CRLF): stop, nothing written"
printf 'eol v1\r\n' > $C/tests/eol.txt; s0=$(snap)
python3 -B $CS --repo $C src/ tests/ > o 2>&1; rc=$?; cat o
echo "RESULT 2c: exit $rc; index same $([ "$(idx)" = "$i0" ] && echo yes || echo no); working files same $([ "$(snap)" = "$s0" ] && echo yes || echo no); git hash-object --no-filters of it = the tool's raw id $([ "$(nl git -C $C hash-object --no-filters tests/eol.txt)" != "$(nl git -C $C ls-files -s tests/eol.txt | cut -d' ' -f2)" ] && echo 'yes (both differ from the entry)' || echo no)"
printf 'eol v1\n' > $C/tests/eol.txt
echo "## job 2, d: refused prefixes"
for v in '' src 'src//' '/src/' 'src/../tests/' references/ references/drafts/round-6/ references/kit/parts/x/ research/; do python3 -B $CS --repo $C "$v" > o 2>&1; rc=$?; echo "RESULT 2d '$v': exit $rc; $(head -1 o); index same $([ "$(idx)" = "$i0" ] && echo yes || echo no)"; done
echo "## job 2, e: the real run: clean files, one already gone, an untracked file beside them, the eol=crlf file with the blob's own (LF) bytes"
rm $C/src/b.js; printf 'mine\n' > $C/src/untracked.tmp; s0=$(snap); b0=$(blobs); ob0=$(find $C/.git/objects -type f | wc -l)
python3 -B $CS --repo $C src/ tests/ > o 2>&1; rc=$?; cat o
echo "RESULT 2e: exit $rc; files left under src/ tests/: '$(cd $C && find src tests -type f 2>/dev/null | tr '\n' ' ')'; folders left: '$(cd $C && find src tests -type d 2>/dev/null | tr '\n' ' ')'; $(st2); other files untouched: plain/x.txt $(cat $C/plain/x.txt) top.md $(cat $C/top.md); blobs $b0 -> $(blobs); object files $ob0 -> $(find $C/.git/objects -type f | wc -l); HEAD = origin $([ "$(git -C $C rev-parse HEAD)" = "$(git -C $T/origin.git rev-parse main)" ] && echo yes || echo no)"
echo "## job 2, f: a second run"
i1=$(idx); s1=$(snap); python3 -B $CS --repo $C src/ tests/ > o 2>&1; rc=$?; cat o
echo "RESULT 2f: exit $rc; index same $([ "$(idx)" = "$i1" ] && echo yes || echo no); working files same $([ "$(snap)" = "$s1" ] && echo yes || echo no)"
echo "## job 2, g: gitff9.py with GITFF_SKIP=src/:tests/ over an incoming change, add and delete under them, and one outside"
( cd "$W"; mk src/a.js "a v2"; mk src/new.js "new v1"; git rm -q src/sub/d.js; mk tests/t3.txt "t3 v1"; mk plain/x.txt "x v3"; git add -A; git commit -qm "second writer: src tests"; git push -q origin main )
git -C "$C" -c remote.origin.promisor=true -c remote.origin.partialclonefilter=blob:none fetch -q origin
GITFF_SKIP=src/:tests/ python3 -B $F9 --repo $C > o 2>&1; rc=$?; cat o
OM=$(git -C $T/origin.git rev-parse main)
echo "RESULT 2g: exit $rc; HEAD = origin $([ "$(git -C $C rev-parse HEAD)" = "$OM" ] && echo yes || echo no); under src/ tests/ written: '$(cd $C && find src tests -type f 2>/dev/null | tr '\n' ' ')'; src/a.js index = new $([ "$(nl git -C $C ls-files -s src/a.js | cut -d' ' -f2)" = "$(git -C $T/origin.git rev-parse $OM:src/a.js)" ] && echo yes || echo no); src/new.js in index $(nl git -C $C ls-files src/new.js | wc -l) tests/t3.txt $(nl git -C $C ls-files tests/t3.txt | wc -l) src/sub/d.js $(nl git -C $C ls-files src/sub/d.js | wc -l); plain/x.txt '$(cat $C/plain/x.txt)'; $(st2)"
echo "end $(date '+%I:%M:%S %p MT'); free / and /dev/shm: $(df -B1 --output=avail / /dev/shm | tail -2 | tr '\n' ' ')"
