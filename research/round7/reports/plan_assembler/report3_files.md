## 9. The files of this stage, and how to run it again

All under `research/round7/reports/plan_assembler/`:

- `apply_stage2.sh`: the whole of stage 2. `bash apply_stage2.sh <worktree>` takes a new copy of the inputs; `bash apply_stage2.sh <worktree> same` uses the copy of the run before. It uses of git only `git checkout -- <paths>`, `git apply`, `git diff`, `git status`, `git ls-files` and `git rev-parse`; it removes only the three things stage 2 adds; it never touches `references/kit/`. It stops unless the store plan is the copy the store plan's checker names.
- `stage2.py` (the steps 0 to 7), `make_cures2.py` (finds the cures of P2C-144 and of the sheet on the stage 1 state; writes `cures2.json`), `build_lr514.py` (writes `lr514/LR514.md` and `lr514/row.md`).
- `quote_pass.py` (the quote pass), `quote_decisions.json` (the strings I read as not his, with reasons), `quote_hand.json` (the two cures by hand), `quote_report.py` (the counts), `verify_quotes.diff` (the cure of the check).
- `stage2.patch`: stage 1 and stage 2 together against the HEAD of the worktree, the new files in it. The plan's paths there are equal to 502a30bf (the script proves it before it starts). `stage1.patch` is as it was. The patch of the first run of stage 2 is kept as `run2/stage2.run2.patch`.
- `run3/`: `ledger2.json` (every fate), `inputs/` and `inputs.txt` (the copy of the inputs and its hashes), `hashes.txt` (one line a run), `run_first.txt` and `last_run.txt` (what the script printed), `quote_pass.tsv`, `quote_short_found.tsv`, `quote_counts.md`, the outputs of the checks. `run3/trial1/` keeps the trial you read.
- `make_report3.py`, with the `report3_*.md` files: this report. `REPORT-2.md` and `run2/` are the record of the first run of stage 2.

To lay it on the newest main: `git apply` of `stage2.patch` on a commit where the plan's paths are equal to 502a30bf, or the script on a worktree at such a commit. Nothing is committed and nothing is pushed by me.
