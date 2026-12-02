#!/bin/bash
# Stage 2 of the plan assembly, every step as commands. It can be run any number of times.
#   bash apply_stage2.sh [<root of the worktree> [same [trial]]]      (default /tmp/dk_integrate)
#   same:  the copy of the inputs of the run before is used again.
#   trial: the trial of lead/integrate3/ASSEMBLER-TASK-3.md section 1 (c): the inputs are the copy of run 2,
#          his words of the evening of Nov 30 and of Dec 1 are read from the files of his words of the lead as if PLAN.md
#          held them, and the patch is written to run3/trial.patch, not to stage2.patch.
# It commits nothing and pushes nothing. Of git it uses only: git checkout -- <paths>, git apply,
# git diff, git status, git ls-files, git rev-parse. It never touches references/kit/.
# 1. It brings the worktree back to the stage 1 state: the changed files back to HEAD, the files
#    stage 2 added removed, stage1.patch laid again; it proves that state by the patch's hash.
# 2. stage2.py lays stage 2 in the order of P2C-144 (p) and writes every fate to run2/ledger2.json.
# 2b. The cure of the quote check (P2C-174 (d)) and the quote pass (P2C-174 (c)), after every list, before the checks.
# 3. The checks of stage 1 again; the two stored outputs made again (sheet item 52); the counts.
# 4. stage2.patch (stage 1 and stage 2 together, against HEAD, the new files in it) and its hash.
set -u
ROOT=${1:-/tmp/dk_integrate}
R7=/home/user/workspace/dk_decisions/round7
ME=$R7/plan_assembler
RUN=$ME/run3
TRIAL=""; [ "${3:-}" = "trial" ] && TRIAL=1
PATCH=$ME/stage2.patch; [ -n "$TRIAL" ] && PATCH=$RUN/trial.patch
# DK_PREVIEW=1: not a run. Long rows without a file are let through so that the later steps can be read; the patch goes to run3/preview.patch.
[ -n "${DK_PREVIEW:-}" ] && PATCH=$RUN/preview.patch
WANT=9a3b22b0fea3d77492ad968043ae6971834a7d59e95899a04835e1d68a35b392
ADDED="game-plan/rulings game-plan/STORES.md game-plan/PACKS.md references/ROUND6-ENTRIES.NOTE.md"
mkdir -p "$RUN"
cd "$ROOT" || exit 1
echo "== start: $(TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y')"
# The lead's answer of 8:19 AM MT, Dec 2, 2026 (point 2): the worktree may stand at a later commit where the
# plan's paths are equal to 502a30bf, and untracked files under research/round7/ (the round's records the lead
# laid) are accepted. A tracked file changed outside the paths stage 1 and stage 2 change, and an untracked file
# anywhere else, still stop the run.
PLANPATHS="game-plan PLAN.md README.md :(glob)references/*.md :(glob)references/*.json research/round5/audit-scripts/verify_quotes.py"
HEADNOW=$(git rev-parse HEAD)
case "$HEADNOW" in
  502a30bf*) echo "== HEAD is 502a30bf";;
  *) git cat-file -e 502a30bf 2>/dev/null || { echo "STOPPED: HEAD is $HEADNOW and 502a30bf is not known here"; exit 1; }
     NDIFF=$(git diff --name-only 502a30bf HEAD -- $PLANPATHS | wc -l)
     [ "$NDIFF" -eq 0 ] || { echo "STOPPED: HEAD is $HEADNOW and $NDIFF of the plan's paths differ from 502a30bf:"; git diff --name-only 502a30bf HEAD -- $PLANPATHS | head; exit 1; }
     echo "== accepted: HEAD is $HEADNOW; the plan's paths (game-plan/, PLAN.md, README.md, references/*.md, references/*.json, research/round5/audit-scripts/verify_quotes.py) are equal to 502a30bf";;
esac

# 1. Back to the stage 1 state.
MOD=$(git diff --name-only)
ALIEN=$(echo "$MOD" | rg -v '^(game-plan/.*|PLAN\.md|README\.md|references/[^/]*\.(md|json)|research/round5/audit-scripts/verify_quotes\.py)$' | rg . || true)
[ -z "$ALIEN" ] || { echo "STOPPED: a tracked file outside the plan's paths is changed (not mine to bring back):"; echo "$ALIEN" | head; exit 1; }
if [ -n "$MOD" ]; then git checkout -- $MOD || { echo "STOPPED: git checkout failed"; exit 1; }; fi
for a in $ADDED; do case "$a" in references/kit*) echo "STOPPED"; exit 1;; esac; rm -rf "$ROOT/$a"; done
LEFT=$(git status --short | rg -v '^\?\? research/round7/' | rg -c . || true); LEFT=${LEFT:-0}
ACC=$(git status --short | rg '^\?\? research/round7/' | cut -c4- | tr '\n' ' ')
[ -z "$ACC" ] || echo "== accepted: untracked under research/round7/, not read by stage 2 and not in the patch: $ACC"
[ "$LEFT" -eq 0 ] || { echo "STOPPED: the worktree is not clean after the reset:"; git status --short | head; exit 1; }
git apply "$ME/stage1.patch" || { echo "STOPPED: stage1.patch did not apply"; exit 1; }
H=$(git diff | sha256sum | cut -d' ' -f1)
[ "$H" = "$WANT" ] || { echo "STOPPED: the stage 1 state is not proved: $H"; exit 1; }
echo "== the stage 1 state is proved: git diff has the hash of stage1.patch ($H), $(git diff --name-only | wc -l) files"

# 2. Stage 2. First the inputs: the files the other helpers and the lead wrote are copied as they stand at
#    this minute to run2/inputs/ (a few MB) and stage 2 reads only that copy, so that a run is one state of
#    the inputs. With the word "same" as the second argument the copy of the run before is used again.
SNAP=$RUN/inputs
if [ -n "$TRIAL" ]; then
  [ "${2:-}" = "same" ] || { echo "STOPPED: a trial runs on the copy of run 2 (the word same)"; exit 1; }
  [ -d "$SNAP" ] || cp -a "$ME/run2/inputs" "$SNAP"
  diff -r "$ME/run2/inputs" "$SNAP" > /dev/null || { echo "STOPPED: run3/inputs is not the copy of run 2"; exit 1; }
  echo "== trial: the inputs are the copy of run 2 ($(find "$SNAP" -type f | wc -l) files, the same byte for byte)"
elif [ "${2:-}" != "same" ]; then
  rm -rf "$SNAP"; mkdir -p "$SNAP"
  ( cd "$R7" && ls */close/edits.json */close/row.md */close/row_summary.md */close/rows.md */close/notes.json */close/rulings/*.md \
      store_plan_writer/STORES.md store_plan_writer/PACKS.md store_plan_writer/edits.json plan_record_integrator/edits.json plan_record_integrator/close/edits.json \
      assembler_asks_clerk/taken_cures.json edit_checker_*/row_cures.json edit_checker_run_screens/changed_by_notes.json \
      lead/integrate2/assemble/head.md lead/integrate2/assemble/head2.md lead/integrate2/assemble/head.before-P2C-144.md \
      lead/integrate3/check_edits.py lead/integrate3/rulings_out/P2C-132.md lead/integrate3/rulings_out/P2C-144.md lead/integrate3/rulings_out/P2C-186.md \
      lead/g2/part2/PART2-CORRECTIONS-2.md lead/integrate3/NOT-HIS.tsv lead/integrate3/BRANDON-WORDS-NOV30-DEC1.md \
      lead/integrate3/BRANDON-STORES-WORDS.md lead/integrate3/BRANDON-WORDS-NOV27-FILENAMES.md lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md \
      lead/integrate3/BRANDON-WORDS-DEC2-FINISH.md lead/integrate3/BRANDON-WORDS-DEC2-PROMPTED.md \
      lead/integrate3/BRANDON-WORDS-DEC2-CLOCK-KIT-SOUND.md 2>/dev/null | LC_ALL=C sort | xargs cp --parents -t "$SNAP" )
fi
[ -d "$SNAP/lead" ] || { echo "STOPPED: no copy of the inputs"; exit 1; }
# The store plan and the pack pages' plan are closed by their checker: the copies the lead names and no others.
# closed_md5.tsv (the assembler's, filled from the lead's mail): one line a file, "<md5>  <path under the inputs>".
# The pass lists and does not change anything in the two plan files.
CLOSED=""
if [ -z "$TRIAL" ]; then
  [ -s "$ME/closed_md5.tsv" ] || { echo "STOPPED: closed_md5.tsv is not there (the md5 of the store plan's files, from the lead's mail)"; exit 1; }
  for f in store_plan_writer/STORES.md store_plan_writer/PACKS.md store_plan_writer/edits.json; do
    rg -q "  $f\$" "$ME/closed_md5.tsv" || { echo "STOPPED: closed_md5.tsv does not name $f"; exit 1; }
  done
  ( cd "$SNAP" && md5sum -c "$ME/closed_md5.tsv" ) || { echo "STOPPED: a file of the store plan is not the copy the lead names (closed_md5.tsv)"; exit 1; }
  echo "== the store plan's files are the copies the lead names: $(tr -s ' ' < "$ME/closed_md5.tsv" | tr '\n' ';')"
  CLOSED="--closed game-plan/STORES.md game-plan/PACKS.md"
fi
[ -n "$TRIAL" ] && export DK_TRIAL=1
export DK_INPUTS=$SNAP
( cd "$SNAP" && find . -type f | LC_ALL=C sort | xargs sha256sum; cd "$ME" && sha256sum stage1.patch stage2.py make_cures2.py build_lr514.py quote_pass.py quote_decisions.json quote_hand.json verify_quotes.diff; [ -f closed_md5.tsv ] && sha256sum closed_md5.tsv ) > "$RUN/inputs.txt"
HI=$(sha256sum "$RUN/inputs.txt" | cut -d' ' -f1)
echo "== the inputs: $(wc -l < "$RUN/inputs.txt") files ($(rg -v -c ' \./' "$RUN/inputs.txt") of them the assembler's own), the hash of their list of hashes $HI"
# The cures of P2C-144 and of the sheet are found on the stage 1 state (places and counts), then laid.
python3 "$ME/make_cures2.py" --root "$ROOT" > "$RUN/make_cures2.txt" 2>&1 || { echo "STOPPED: make_cures2.py"; tail -5 "$RUN/make_cures2.txt"; exit 1; }
python3 "$ME/stage2.py" --root "$ROOT" --out "$RUN" || { echo "STOPPED: stage2.py"; exit 1; }

# 2b. The quote check's cure, then the quote pass (P2C-174 (c), (d); lead/integrate3/ASSEMBLER-TASK-3.md section 1).
VQ=research/round5/audit-scripts/verify_quotes.py
git apply "$ME/verify_quotes.diff" || { echo "STOPPED: verify_quotes.diff did not apply"; exit 1; }
echo "== the cure of $VQ is laid (quotation marks inside a code span or a fenced block are not read)"
# The files of the pass and of the quote check (the lead's mail of 3:50 PM MT, Dec 1, 2026, point 1, (a)): every
# Markdown file of the plan (game-plan/ with its two folders, README.md, references/*.md), PLAN.md for the check,
# and any other Markdown file the assembly changed or added.
NEWF=$(git ls-files --others --exclude-standard | rg -v '^research/round7/' | sort)
QMD=$( (git diff --name-only; echo "$NEWF"; ls game-plan/*.md game-plan/boss-cards/*.md game-plan/rulings/*.md README.md PLAN.md references/*.md) | rg '\.md$' | LC_ALL=C sort -u | tr '\n' ' ')
echo "== the quote pass and the quote check read $(echo $QMD | wc -w) Markdown files (the pass does not change PLAN.md)"
W1=lead/integrate3/BRANDON-WORDS-NOV30-DEC1.md; W2=lead/integrate3/BRANDON-STORES-WORDS.md; W3=lead/integrate3/BRANDON-WORDS-NOV27-FILENAMES.md; W4=lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md
W5=lead/integrate3/BRANDON-WORDS-DEC2-FINISH.md; W6=lead/integrate3/BRANDON-WORDS-DEC2-PROMPTED.md
W7=lead/integrate3/BRANDON-WORDS-DEC2-CLOCK-KIT-SOUND.md
NOTHIS=$SNAP/lead/integrate3/NOT-HIS.tsv
# The final run: the check reads PLAN.md alone. The lead's seven files of his words are read only to name a string
# that would still need one of them; the pass then stops and changes nothing (the same mail, point 5).
EXTRA="--crutch $SNAP/$W1 $SNAP/$W2 $SNAP/$W3 $SNAP/$W4 $SNAP/$W5 $SNAP/$W6 $SNAP/$W7"; PLANARG=""
if [ -n "$TRIAL" ]; then
  NOTHIS=$R7/lead/integrate3/NOT-HIS.tsv
  EXTRA="--his-extra $R7/$W1 $R7/$W2 $R7/$W3"
  # For the trial's check only: PLAN.md with the quoted passages of the lead's files after it, one a line.
  python3 - "$ROOT" "$RUN" $R7/$W1 $R7/$W2 $R7/$W3 <<'PY'
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(sys.argv[2]).parent))
import quote_pass as Q
t = pathlib.Path(sys.argv[1], 'PLAN.md').read_text(encoding='utf-8')
for f in sys.argv[3:]:
    t += '\n'.join('"%s"' % q for q in Q.passages_whole(pathlib.Path(f).read_text(encoding='utf-8'))) + '\n'
pathlib.Path(sys.argv[2], 'trial_PLAN.md').write_text(t, encoding='utf-8')
PY
  PLANARG="--plan $RUN/trial_PLAN.md"
fi
python3 "$ME/quote_pass.py" --root "$ROOT" --out "$RUN" --decisions "$ME/quote_decisions.json" --hand "$ME/quote_hand.json" --not-his "$NOTHIS" $CLOSED $EXTRA -- $QMD || { echo "STOPPED: quote_pass.py (exit $?; 3: a string still needs one of the lead's files of his words; they are named above and in run3/quote_pass.tsv)"; exit 1; }
python3 "$ME/quote_pass.py" --root "$ROOT" --out "$RUN" --decisions "$ME/quote_decisions.json" --hand "$ME/quote_hand.json" --not-his "$NOTHIS" $CLOSED $EXTRA --prove -- $QMD
echo "== the quote pass a second time: exit $? (0: it changes nothing)"
python3 "$ME/quote_report.py" --run "$RUN" --inputs "$SNAP" --root "$ROOT" > "$RUN/quote_counts.md" && echo "== the counts of the quote pass: run3/quote_counts.md"

# 3. The checks. Their exit codes are printed and do not stop the script.
for c in text settings feel build catalogue weapons; do
  nice python3 game-plan/model/check_$c.py > "$RUN/check_$c.txt" 2>&1
  echo "== check_$c.py exit $?"
done
# Sheet item 52: the two stored outputs are made again. check_text.py writes its own; check_feel.py is stored from its output.
cp "$RUN/check_feel.txt" game-plan/model/check_feel_output.txt
NEWF=$(git ls-files --others --exclude-standard | rg -v '^research/round7/' | sort)
MD=$( (git diff --name-only; echo "$NEWF") | rg '\.md$' | sort | tr '\n' ' ')
nice python3 research/round5/audit-scripts/style_check.py $MD > "$RUN/style.txt" 2>&1
echo "== style_check.py exit $? on $(echo $MD | wc -w) Markdown files"
nice python3 research/round5/audit-scripts/verify_quotes.py $PLANARG $QMD > "$RUN/quotes.txt" 2>&1
echo "== verify_quotes.py exit $? on $(echo $QMD | wc -w) Markdown files${TRIAL:+ (trial: his words of the three files of the lead read as if PLAN.md held them)}: $(rg -c 'NOT FOUND' "$RUN/quotes.txt" || echo 0) strings not found"
# The counts of item 89 on the plan files, after everything.
python3 - "$ROOT" > "$RUN/count89.txt" <<'PY'
import re, sys, glob, os
root = sys.argv[1]
fs = sorted(glob.glob(root + '/game-plan/*.md') + glob.glob(root + '/game-plan/boss-cards/*.md') + glob.glob(root + '/game-plan/rulings/*.md')) + [root + '/PLAN.md', root + '/README.md']
pat = re.compile(r'[Ss]crap(e|es|ed|ing)\b'); pat2 = re.compile(r'[Cc]rawl')
out = marks = second = 0
for f in fs:
    for i, l in enumerate(open(f, encoding='utf-8').read().split('\n'), 1):
        for m in pat.finditer(l):
            if l[:m.start()].count('`') % 2: marks += 1; print('in code marks: %s:%d %s' % (os.path.relpath(f, root), i, l[l.rfind('`', 0, m.start()):m.start()] + '...`'))
            else: out += 1; print('outside code marks: %s:%d' % (os.path.relpath(f, root), i))
        second += len(pat2.findall(l))
print('the barred sound word in %d files: %d outside code marks, %d inside code marks; the second barred word: %d' % (len(fs), out, marks, second))
PY
tail -1 "$RUN/count89.txt"

# 4. The patch and its hash.
{ git diff; for f in $NEWF; do git diff --no-index -- /dev/null "$f"; done; } > "$PATCH"
H2=$(sha256sum "$PATCH" | cut -d' ' -f1)
echo "== files changed against HEAD: $(git diff --name-only | wc -l); files added: $(echo "$NEWF" | rg -c .)"
echo "== $(basename "$PATCH"): $(wc -c < "$PATCH") bytes, sha256 $H2"
echo "$(TZ=America/Boise date '+%-I:%M %p MT')${TRIAL:+ trial}${DK_PREVIEW:+ preview} inputs $HI patch $H2" >> "$RUN/hashes.txt"
echo "== end: $(TZ=America/Boise date '+%-I:%M %p MT, %a %b %-d, %Y')"
