#!/bin/bash
# The quote pass over the composed screens' closing files and the other files the lead names (the lead's mail of
# 8:10 AM MT, Dec 2, 2026; P2C-174 holds for them as for the plan). One command, any number of times, one result:
#   bash look_pass.sh [<root> [dry]] [-- <other files under the root, named by the lead as final>]
# <root> (default /tmp/dk_integrate) holds research/round7/compose/look/<screen>/{RULES,DIFF,OPEN}.md.
# It changes only those files and the other files named; it uses nothing of git; with "dry" it changes no file.
# His words: the quoted passages of <root>/PLAN.md, of the assembled PLAN.md of the last run of stage 2 if
# look/PLAN.assembled.md stands beside this script, and of every file of his words in lead/integrate3/. The list
# says for each string left as his where it was found.
set -u
ROOT=/tmp/dk_integrate; DRY=""; OTHER=""
while [ $# -gt 0 ]; do case "$1" in dry) DRY="--dry";; --) shift; OTHER="$*"; break;; *) ROOT=$1;; esac; shift; done
R7=/home/user/workspace/dk_decisions/round7; ME=$R7/plan_assembler; KEEP=$ME/look; OUT=$KEEP/last; mkdir -p "$OUT"
cd "$ROOT" || exit 1
echo "== start: $(TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y')"
FILES=$(ls research/round7/compose/look/*/*.md 2>/dev/null | LC_ALL=C sort | tr '\n' ' ')
[ -n "$FILES" ] || { echo "STOPPED: no file under research/round7/compose/look/"; exit 1; }
for f in $OTHER; do [ -f "$f" ] || { echo "STOPPED: not there: $f"; exit 1; }; done
echo "== $(echo $FILES | wc -w) files of $(ls -d research/round7/compose/look/*/ | wc -l) screens; other files: ${OTHER:-none}"
( for f in $FILES $OTHER; do sha256sum "$f"; done ) > "$OUT/files_before.txt"
ASM=""; [ -f "$KEEP/PLAN.assembled.md" ] && ASM="--his-extra-lines $KEEP/PLAN.assembled.md"
# The lead's list of strings that stand in PLAN.md and are not his here: his file if he lays one, else mine on his word.
NH=""; for n in "$KEEP/NOT-HIS-look.tsv" "$R7/lead/integrate3/NOT-HIS-look.tsv"; do [ -f "$n" ] && NH="--not-his $n"; done
echo "== the list of strings not his: ${NH:-none}"
PLAN=$ROOT/PLAN.md; [ -f "$PLAN" ] || PLAN=/tmp/dk_integrate/PLAN.md
echo "== PLAN.md read: $PLAN ($(md5sum < "$PLAN" | cut -c1-32)); the assembled copy: ${ASM:-none}"
ARGS="--root $ROOT --plan $PLAN --out $OUT --decisions $KEEP/look_decisions.json --hand $KEEP/look_hand.json $NH $ASM --his-extra $(ls $R7/lead/integrate3/BRANDON-WORDS-*.md $R7/lead/integrate3/BRANDON-STORES-WORDS.md | tr '\n' ' ')"
python3 "$ME/quote_pass.py" $ARGS $DRY -- $FILES $OTHER || { echo "STOPPED: quote_pass.py"; exit 1; }
if [ -z "$DRY" ]; then
  python3 "$ME/quote_pass.py" $ARGS --prove -- $FILES $OTHER
  echo "== the pass a second time: exit $? (0: it changes nothing)"
  ( for f in $FILES $OTHER; do sha256sum "$f"; done ) > "$OUT/files_after.txt"
  echo "== files changed: $(diff "$OUT/files_before.txt" "$OUT/files_after.txt" | rg -c '^>' || echo 0)"
fi
python3 "$ME/quote_report.py" --run "$OUT" --inputs "$ME/run3/inputs" --root "$ROOT" > "$OUT/look_counts.md"
python3 "$ME/look_list.py" "$OUT" || { echo "STOPPED: look_list.py"; exit 1; }
# The list the lead lays is the list of the run that turned the strings: a later run that changes no file
# (the files are as the first run left them) does not write over it.
N=1; [ -z "$DRY" ] && N=$(diff "$OUT/files_before.txt" "$OUT/files_after.txt" | rg -c '^>' || echo 0)
if [ "$N" -gt 0 ] || [ ! -f "$KEEP/QUOTE-PASS.tsv" ]; then cp "$OUT"/* "$KEEP"/; echo "== the lists of this run are kept in look/"
else echo "== no file changed: the lists of the run that turned the strings stay in look/ (sha256 of QUOTE-PASS.tsv: $(sha256sum < "$KEEP/QUOTE-PASS.tsv" | cut -c1-64))"; fi
OUT=$KEEP
echo "== the list: look/QUOTE-PASS.tsv ($(($(wc -l < "$OUT/QUOTE-PASS.tsv") - 1)) rows); the counts: look/look_counts.md"
echo "== end: $(TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y')"
