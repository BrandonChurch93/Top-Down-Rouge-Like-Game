#!/bin/bash
# Stage 1 of the plan assembly, every step as commands.
#   bash apply_stage1.sh <root of a clean worktree at origin/main>
# It commits nothing and pushes nothing. It stops at the first step that fails.
# Run on the copy that already holds stage 1, every step finds its work in place and changes nothing,
# except the fourteen integrators' scripts: two of them (regulars, feel) refuse a copy that holds their
# edits, so step 1 is passed over when game-plan/LEAD-RULINGS.md already holds LR333 (say STEP1=force to run it).
set -u
ROOT=${1:?give the root of the worktree}
R7=/home/user/workspace/dk_decisions/round7
ME=$R7/plan_assembler
CE=$R7/lead/integrate3/check_edits.py
SCRIPTS=/tmp/plan_stage1/scripts
TMP=${TMPDIR:-/tmp}/plan_assembler_run
mkdir -p "$TMP"
run() { echo; echo "== $*"; "$@"; rc=$?; echo "   exit $rc"; if [ $rc -ne 0 ]; then echo "STOPPED at: $*"; exit $rc; fi; }

# Step 1. The fourteen integrators' scripts, in alphabetical order (614 edits, 30 files).
if rg -q '^\| LR333 \| ' "$ROOT/game-plan/LEAD-RULINGS.md" && [ "${STEP1:-}" != force ]; then
  echo "== step 1 passed over: this copy already holds stage 1"
else
  for i in boss_kit_integrator elites_integrator feel_integrator land_cards_integrator_a land_cards_integrator_b lords_integrator mark_settings_integrator menu_screens_integrator plan_record_integrator regulars_integrator run_screens_integrator sheets_plan_integrator systems_integrator text_file_integrator; do
    run python3 "$SCRIPTS/$i/apply.py" --root "$ROOT"
  done
  # The proof: every file that differs between base and v0 is byte for byte v0's in the worktree.
  echo; echo "== proof of step 1"
  n=0; bad=0
  while IFS= read -r f; do
    n=$((n+1)); cmp -s "/tmp/plan_stage1/v0/$f" "$ROOT/$f" || { echo "   UNEQUAL $f"; bad=$((bad+1)); }
  done < <(cd /tmp/plan_stage1 && diff -rq base v0 | sed -n 's/^Files base\/\(.*\) and v0\/.* differ$/\1/p')
  echo "   $n files differ between base and v0; $bad of them unequal to v0 in the worktree"
  [ "$bad" -eq 0 ] && [ "$n" -eq 30 ] || { echo "STOPPED: the proof of step 1 failed"; exit 1; }
fi

# Step 2. The cures (CU01 to CU13) and section 12 of references/SHEETS-PLAN.md.
run python3 "$CE" "$ME/cures.json" --root "$ROOT" --apply
run python3 "$ME/append_section12.py" --root "$ROOT"

# Step 3 is a reading (N1 to N16): its two cures are CU05 and CU08 above.

# Step 4. The rows LR333 to LR477 with their head, then the notes on old rows.
run python3 "$ME/add_rows.py" --root "$ROOT"
run python3 "$R7/part8_rows_writer/notes_apply.py" --root "$ROOT" --notes "$ME/old_row_notes.json"

# Step 5. The lead's sweep (LS01 to LS09), then the assembler's LS10 to LS12. Not LS13.
run python3 "$ME/convert_sweep.py" "$TMP/lead_sweep_converted.json"
run python3 "$CE" "$TMP/lead_sweep_converted.json" --root "$ROOT" --apply
run python3 "$CE" "$ME/sweep_more.json" --root "$ROOT" --apply

# Step 6. The checks. Their exit codes are printed and do not stop the script.
# check_text.py writes game-plan/model/check_text_output.txt on every run; it is taken back,
# since the stored outputs are the lead's to make again (answer A17 point 15).
cd "$ROOT" || exit 1
for c in text settings feel build catalogue weapons; do
  nice python3 game-plan/model/check_$c.py > "$TMP/check_$c.txt" 2>&1
  echo "== check_$c.py exit $? (output: $TMP/check_$c.txt)"
done
git checkout -- game-plan/model/check_text_output.txt
MD=$(git status --short | awk '{print $2}' | rg '\.md$' | tr '\n' ' ')
nice python3 research/round5/audit-scripts/style_check.py $MD > "$TMP/style.txt" 2>&1
echo "== style_check.py exit $? (output: $TMP/style.txt)"
nice python3 research/round5/audit-scripts/verify_quotes.py $MD > "$TMP/quotes.txt" 2>&1
echo "== verify_quotes.py exit $? (output: $TMP/quotes.txt)"
echo; echo "== files changed: $(git status --short | wc -l); the patch is: git -C $ROOT diff"
