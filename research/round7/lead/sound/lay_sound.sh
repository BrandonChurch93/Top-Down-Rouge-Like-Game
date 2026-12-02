#!/bin/bash
# lay_sound.sh [--apply | --undo] : lays the sound plan (commit S) on origin/main in /tmp/dk_integrate and commits it.
# No push (lead/integrate3/push/push_head.sh does that). Without --apply it only checks and prints.
# --undo takes back an --apply that stopped before its commit (only the paths this script writes).
# What it lays:
#   1. the lay of sound_plan_writer: game-plan/SOUND.md, game-plan/sound/, research/round7/reports/sound_plan_writer/
#   2. the record/ folders of the two sound checkers, to research/round7/reports/<helper>/
#   3. the drafter's four files, to research/round7/reports/sound_ruling_drafter/
#   4. every other helper's new or changed files (helpers_delta.py) and the lead's (lead_delta.py)
#   5. PLAN.md: the text of lead/sound/PLAN-APPEND.md appended; the head of the file stays byte for byte
#   6. the drafter's edits (LR518, row D56, the two README files, WHAT-IS-HERE.md)
# EXPECT.txt beside this script holds the hashes and counts it tests against.
set -u
R7=/home/user/workspace/dk_decisions/round7
WT=/tmp/dk_integrate
LEAD=$R7/lead
HERE=$LEAD/sound
LAY=$R7/sound_plan_writer/lay
DR=$R7/sound_ruling_drafter
AUD=research/round5/audit-scripts
BASE_WANT=f4b345cf2d643d341ce0268d2b58fd31c54b04ae
PLAN_AT=5cf695e2
RECORDS="sound_numbers_checker sound_coverage_checker"
# helpers that helpers_delta.py leaves out: the three above go in by their lay or record; the kit's helpers follow with the kit's fixes
LEFT_OUT="sound_plan_writer,sound_numbers_checker,sound_coverage_checker,sound_ruling_drafter,kit_checker,kit_look_writer,kit_method_writer,kit_order_writer,kit_rules_writer,kit_subject_writer,approved_set_compiler"
DRFILES="edits.json apply_edits.py LR518.md REPORT.md"
MODE=${1:-}
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
stop() { echo "STOP: $*"; exit 1; }
want() { grep -E "^$1 " "$HERE/EXPECT.txt" | head -n 1 | cut -d' ' -f2; }
cd "$WT" || exit 9
echo "START $(now) MT mode ${MODE:-dry}"

if [ "$MODE" = "--undo" ]; then
  [ "$(git rev-parse HEAD)" = "$BASE_WANT" ] || stop "HEAD is not the base; nothing is undone"
  git restore --staged --worktree -- PLAN.md README.md game-plan research/round7 || stop "restore"
  git clean -fdq -- game-plan research/round7 || stop "clean"
  echo "undone. status lines: $(git status --porcelain | wc -l). END $(now) MT"; exit 0
fi

# 1. the sources
[ -s "$HERE/EXPECT.txt" ] || stop "no EXPECT.txt"
[ -s "$HERE/MSG-S.txt" ] || stop "no MSG-S.txt"
[ "$(tail -n 1 "$HERE/MSG-S.txt")" = "Co-authored-by: Perplexity <noreply@perplexity.ai>" ] || stop "MSG-S.txt does not end in the trailer"
[ "$(grep -c 'Co-authored-by' "$HERE/MSG-S.txt")" = "1" ] || stop "the trailer must stand once"
NLAY=$(find "$LAY" -type f | wc -l)
[ "$NLAY" = "$(want LAYFILES)" ] || stop "the lay holds $NLAY files, expected $(want LAYFILES)"
ODD=$(cd "$LAY" && find . -type f | sed 's|^\./||' | grep -v -E '^(game-plan/SOUND\.md|game-plan/sound/|research/round7/reports/sound_plan_writer/)' || true)
[ -z "$ODD" ] || stop "the lay holds a path outside its three places: $(echo "$ODD" | head -n 2)"
sha() { sha256sum "$1" | cut -d' ' -f1; }
[ "$(sha "$LAY/game-plan/SOUND.md")" = "$(want SOUND)" ] || stop "SOUND.md in the lay is $(sha "$LAY/game-plan/SOUND.md" | cut -c1-12), expected $(want SOUND | cut -c1-12)"
[ "$(sha "$LAY/game-plan/sound/MUSIC-PLAN.md")" = "$(want MUSICPLAN)" ] || stop "MUSIC-PLAN.md in the lay is not the expected file"
cmp -s "$LAY/game-plan/sound/MUSIC-PLAN.md" "$LEAD/music/MUSIC-PLAN.partner-v2.md" || stop "MUSIC-PLAN.md in the lay differs from the lead's copy"
[ "$(sha "$HERE/PLAN-APPEND.md")" = "$(want APPEND)" ] || stop "PLAN-APPEND.md is not the expected file"
for f in $DRFILES; do [ -s "$DR/$f" ] || stop "missing $DR/$f"; done
[ "$(sha "$DR/edits.json")" = "$(want EDITS)" ] || stop "edits.json is $(sha "$DR/edits.json" | cut -c1-12), expected $(want EDITS | cut -c1-12)"
for h in $RECORDS; do [ -d "$R7/$h/record" ] && [ "$(find "$R7/$h/record" -type f | wc -l)" -gt 0 ] || stop "no record/ of $h"; done
echo "sources: lay $NLAY files; SOUND.md $(want SOUND | cut -c1-12); MUSIC-PLAN.md $(want MUSICPLAN | cut -c1-12); PLAN-APPEND.md $(want APPEND | cut -c1-12); edits.json $(want EDITS | cut -c1-12)"

# 2. the worktree and the base
[ -z "$(git status --porcelain)" ] || stop "the worktree is not clean (use --undo after a stopped --apply)"
git fetch -q origin main || stop "fetch"
BASE=$(git rev-parse origin/main); HEAD0=$(git rev-parse HEAD)
echo "HEAD $HEAD0 origin/main $BASE"
[ "$HEAD0" = "$BASE" ] || stop "HEAD is not origin/main"
[ "$BASE" = "$BASE_WANT" ] || stop "origin/main is not the base this script was written for"
git diff --quiet "$PLAN_AT" HEAD -- PLAN.md || stop "PLAN.md at HEAD is not PLAN.md at $PLAN_AT"
OLDLINES=$(wc -l < PLAN.md); OLDBYTES=$(wc -c < PLAN.md)
[ "$OLDLINES" = "1200" ] || stop "PLAN.md has $OLDLINES lines, expected 1200"
[ "$(tail -c 1 PLAN.md | od -An -c | tr -d ' ')" = '\n' ] || stop "PLAN.md does not end in a newline"

# 3. the two lists of what else is new, made now
python3 "$HERE/helpers_delta.py" --records "$LEFT_OUT" --out /tmp/helpers_delta.tsv > /tmp/helpers_delta.out || stop "helpers_delta.py"
python3 "$HERE/lead_delta.py" --out /tmp/lead_delta.tsv > /tmp/lead_delta.out || stop "lead_delta.py"
head -n 1 /tmp/helpers_delta.out; head -n 1 /tmp/lead_delta.out
NREC=0; for h in $RECORDS; do NREC=$((NREC + $(find "$R7/$h/record" -type f | wc -l))); done
echo "records of the two checkers: $NREC files; the drafter: $(echo $DRFILES | wc -w) files"
GONE=$(git ls-tree -r --name-only HEAD -- research/round7/reports/sound_plan_writer | while read -r p; do [ -e "$LAY/$p" ] || echo "$p"; done)
echo "tracked files of research/round7/reports/sound_plan_writer/ that the lay lacks: $(echo -n "$GONE" | grep -c .)"
python3 "$DR/apply_edits.py" --check "$WT" > /tmp/apply_check.out 2>&1; AC=$?
echo "apply_edits.py --check on the worktree: exit $AC, $(wc -l < /tmp/apply_check.out) lines"
[ "$AC" = "0" ] || { tail -n 5 /tmp/apply_check.out; stop "the drafter's edits do not fit the worktree"; }
PYC=$( { find "$LAY" \( -name '*.pyc' -o -name '__pycache__' \); for h in $RECORDS; do find "$R7/$h/record" \( -name '*.pyc' -o -name '__pycache__' \); done; } | head -n 2)
[ -z "$PYC" ] || stop "a cache in the lay or a record: $PYC"
# the checks on the base, so that the checks after the lay have something to be read against
for c in check_build check_catalogue check_feel check_settings check_text check_weapons; do
  timeout 300 python3 game-plan/model/$c.py > /tmp/base_$c.out 2>/tmp/base_$c.err || stop "$c fails on the base"
done
python3 "$LEAD/integrate3/push/cited.py" "$WT" --wt "$WT" --out /tmp/base_cited.tsv > /tmp/base_cited.out 2>&1 || stop "cited.py on the base"
awk -F'\t' '$3=="MISSING"{print $1}' /tmp/base_cited.tsv | sort > /tmp/base_missing.txt
[ -z "$(git status --porcelain)" ] || stop "a check on the base wrote into the worktree"
echo "the base: six checks exit 0; paths under research/round7/ named by the plan with no file: $(wc -l < /tmp/base_missing.txt)"
BIG=$( { find "$LAY" -type f -size +45M; for h in $RECORDS; do find "$R7/$h/record" -type f -size +45M; done; awk -F'\t' 'NR>1 && $4>47185920{print $2"/"$3}' /tmp/helpers_delta.tsv; awk -F'\t' 'NR>1 && $3>47185920{print $2}' /tmp/lead_delta.tsv; } | head -n 3)
[ -z "$BIG" ] || stop "a file over 45 MB: $BIG"

if [ "$MODE" != "--apply" ]; then echo "dry: nothing written. END $(now) MT"; exit 0; fi

# 4. the lay
(cd "$LAY" && find . -type f | sed 's|^\./||') | while read -r p; do mkdir -p "$(dirname "$p")" && cp "$LAY/$p" "$p" || { echo "copy failed: $p"; exit 1; }; done || stop "copying the lay"
if [ -n "$GONE" ]; then echo "$GONE" | while read -r p; do git rm -q -- "$p" || exit 1; done || stop "git rm"; fi
# 5. the records and the drafter
for h in $RECORDS; do
  (cd "$R7/$h/record" && find . -type f | sed 's|^\./||') | while read -r p; do d="research/round7/reports/$h/$p"; mkdir -p "$(dirname "$d")" && cp "$R7/$h/record/$p" "$d" || exit 1; done || stop "copying the record of $h"
done
mkdir -p research/round7/reports/sound_ruling_drafter
for f in $DRFILES; do cp "$DR/$f" "research/round7/reports/sound_ruling_drafter/$f" || stop "copy $f"; done
# 6. the other helpers and the lead
python3 - <<'EOF' || exit 1
import csv, os, shutil, sys
R7 = '/home/user/workspace/dk_decisions/round7'
n = 0
for r in csv.DictReader(open('/tmp/helpers_delta.tsv', encoding='utf-8'), delimiter='\t'):
    src = os.path.join(R7, r['helper'], r['path']); dst = r['repo path']
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); n += 1
m = 0
for r in csv.DictReader(open('/tmp/lead_delta.tsv', encoding='utf-8'), delimiter='\t'):
    src = os.path.join(R7, 'lead', r['path']); dst = r['repo path']
    os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copyfile(src, dst); m += 1
print('copied: helpers', n, '| lead', m)
EOF
# 7. PLAN.md gains its last section
cat "$HERE/PLAN-APPEND.md" >> PLAN.md || stop "append"
head -c "$OLDBYTES" PLAN.md | cmp -s - <(git show "$PLAN_AT:PLAN.md") || stop "the head of PLAN.md is not PLAN.md at $PLAN_AT"
NEWLINES=$(wc -l < PLAN.md)
[ "$NEWLINES" = "$((OLDLINES + $(wc -l < "$HERE/PLAN-APPEND.md")))" ] || stop "PLAN.md line count"
echo "PLAN.md: $OLDLINES lines kept byte for byte, $NEWLINES now"
# 8. the drafter's edits
python3 "$DR/apply_edits.py" "$WT" > /tmp/apply.out 2>&1 || { tail -n 5 /tmp/apply.out; stop "apply_edits.py"; }
echo "edits applied: $(wc -l < /tmp/apply.out) lines of report"

# 9. the checks on this state
MD="PLAN.md README.md game-plan/README.md game-plan/LEAD-RULINGS.md game-plan/GAME-PLAN-systems.md game-plan/SOUND.md research/round7/reports/WHAT-IS-HERE.md"
python3 "$AUD/style_check.py" $MD > /tmp/s_style.out; E1=$?
python3 "$AUD/verify_quotes.py" $MD game-plan/sound/MUSIC-PLAN.md > /tmp/s_quotes.out; E2=$?
echo "style_check.py exit $E1; verify_quotes.py exit $E2 ($(grep -c 'NOT FOUND' /tmp/s_quotes.out) not found)"
[ "$E1" = "0" ] || { grep -B1 -E '^   ' /tmp/s_style.out | head -n 12; stop "style"; }
[ "$E2" = "0" ] || { grep 'NOT FOUND' /tmp/s_quotes.out | head -n 8 | cut -c1-200; stop "quotes"; }
for c in check_build check_catalogue check_feel check_settings check_text check_weapons; do
  timeout 300 python3 game-plan/model/$c.py > /tmp/s_$c.out 2>/tmp/s_$c.err; E=$?
  D=$(cmp -s /tmp/s_$c.out /tmp/base_$c.out && echo "same output as on the base" || echo "OUTPUT DIFFERS FROM THE BASE")
  echo "$c exit $E; $D"
  [ "$E" = "0" ] || stop "$c"
done
[ -z "$(git status --porcelain -- game-plan/model)" ] || stop "a check wrote into game-plan/model/"
python3 "$LEAD/integrate3/push/cited.py" "$WT" --wt "$WT" --out /tmp/s_cited.tsv > /tmp/s_cited.out 2>&1; E3=$?
echo "cited.py exit $E3: $(tail -n 1 /tmp/s_cited.out | cut -c1-160)"
awk -F'\t' '$3=="MISSING"{print $1}' /tmp/s_cited.tsv | sort > /tmp/s_missing.txt
NEWMISS=$(comm -13 /tmp/base_missing.txt /tmp/s_missing.txt)
echo "paths under research/round7/ that the plan names and that have no file: $(wc -l < /tmp/s_missing.txt) (on the base $(wc -l < /tmp/base_missing.txt)); new: $(echo -n "$NEWMISS" | grep -c .)"
[ -z "$NEWMISS" ] || { echo "$NEWMISS" | head -n 10; stop "a path the plan names has no file"; }
# every path SOUND.md, the last section of PLAN.md and LR518 name under the repo's top folders must be there after this commit or come with the kit's fixes
python3 - <<'EOF' || exit 1
import re, os, subprocess, sys
txt = open('game-plan/SOUND.md', encoding='utf-8').read()
plan = open('PLAN.md', encoding='utf-8').read().split('\n')[1200:]
lr = [l for l in open('game-plan/LEAD-RULINGS.md', encoding='utf-8').read().split('\n') if l.startswith('| LR518 ')]
if len(lr) != 1:
    print('LR518 rows:', len(lr)); sys.exit(1)
print('LR518:', len(lr[0]), 'characters')
if len(lr[0]) >= 12000:
    print('LR518 is too long'); sys.exit(1)
src = {'SOUND.md': txt, 'PLAN.md last section': '\n'.join(plan), 'LR518': lr[0]}
pat = re.compile(r'`((?:game-plan|research|references|kit|config|audio|public)/[A-Za-z0-9_./<>*{}-]+|AGENTS\.md|PLAN\.md|README\.md)`')
bad = 0; n = 0
for name, s in src.items():
    for p in sorted(set(pat.findall(s))):
        n += 1
        if any(c in p for c in '<>*{}'):
            continue
        q = p.rstrip('/')
        if os.path.exists(q):
            continue
        if q.startswith(('audio/', 'public/')):
            continue  # the build's own folders, not made yet
        r = subprocess.run(['git', 'cat-file', '-e', 'HEAD:' + q], capture_output=True)
        if r.returncode == 0:
            continue  # tracked and outside the sparse worktree
        bad += 1; print('  NOT THERE:', name, p)
print('paths named in SOUND.md, the last section of PLAN.md and LR518:', n, '| not there:', bad)
sys.exit(1 if bad else 0)
EOF

# 10. stage and commit
git add -A -- PLAN.md README.md game-plan research/round7 || stop "git add"
ALIEN=$(git diff --cached --name-only | grep -v -E '^(PLAN\.md|README\.md|game-plan/|research/round7/)' || true)
[ -z "$ALIEN" ] || stop "staged outside the paths of this commit: $(echo "$ALIEN" | head -n 3)"
PLANFILES=$(git diff --cached --name-only -- game-plan | grep -v -E '^game-plan/(SOUND\.md|sound/.*|LEAD-RULINGS\.md|GAME-PLAN-systems\.md|README\.md)$' || true)
[ -z "$PLANFILES" ] || stop "a plan file changed that this commit does not own: $(echo "$PLANFILES" | head -n 3)"
LEFT=$(git status --porcelain | grep -v -E '^[MADR]  ' || true)
[ -z "$LEFT" ] || stop "not staged: $(echo "$LEFT" | head -n 3)"
echo "staged: $(git diff --cached --name-status | cut -c1 | sort | uniq -c | tr '\n' ' ')| files $(git diff --cached --name-only | wc -l)"
git diff --cached --numstat -- PLAN.md README.md game-plan/LEAD-RULINGS.md game-plan/GAME-PLAN-systems.md game-plan/README.md research/round7/reports/WHAT-IS-HERE.md | tr '\t' ' '
git commit -q -F "$HERE/MSG-S.txt" || stop "commit"
S=$(git rev-parse HEAD)
echo "S $S $(now) MT"
echo "S $S" > "$HERE/COMMITS-S.txt"
git log -1 --format='%h %an <%ae> | %s%n%(trailers)' | head -n 3
echo "tree: game-plan/sound $(git ls-tree -r --name-only HEAD -- game-plan/sound | wc -l) files; research/round7 $(git ls-tree -r --name-only HEAD -- research/round7 | wc -l) files"
echo "status lines: $(git status --porcelain | wc -l)"
echo "END $(now) MT"
