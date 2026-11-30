# rulings_drafter_bodies: notes

Written Nov 30, 2026, about 12:50 AM MT. The rulings are in `rulings.md` beside this file (13 blocks, B1 to B13).

## What I read (STATED sources, opened and quoted in the rulings)
- `/home/user/workspace/dk_decisions/round7/BRIEF.md`, `SECOND-PASS.md`, `TRIAGE.md`.
- Notes and faults.jsonl of faults_bodies_a, b, c (all rows); body rows of both gaps.jsonl and both picks.jsonl.
- `research/round6/tools/veteran_check.py` (whole file); the docstring of `boss_separation.py`.
- Entries by `entry.py`: EN100, EN101, EN108, EN110-2, EN142, EN144-3, EN145-4, EN146.
- `game-plan/ENEMIES-bosses.md` line 235 and roster lines 710 to 816; `game-plan/boss-cards/LA3-blighted-mire.md` line 94; `game-plan/ENEMIES-elites.md` lines 132, 136, 264, 268, 330, 334, 536; `game-plan/LEAD-RULINGS.md` LR183, LR184, LR190, LR199, LR201.
- `prompts/08-round-6-the-fixes.md` lines 80 and 84; the run's prompts `EN144-3_t1.txt` and `EN145-4_t2.txt` line 13.
- LANDED.json rows of EN110-2 and EN145-2.

## What I measured (MEASURED, me)
- `jitter.py` (run from `/home/user/workspace/tdr_r6`): `veteran_check.compare` on EN144-2 take 2 and EN145-5 take 2 against their plain boxes (from faults_bodies_c `vet_measures.json`), at 129, 130, 131 px and LANCZOS, bilinear, box. Results in `jitter_veteran.json`. Spreads: part 0.0027 and 0.0013; added 0.0052 and 0.0067; lost 0.0162 and 0.0022; outline_diff 0.0170 and 0.0057. The filter swap works by replacing `Image.LANCZOS` before each call; the tool file is not edited.
- EN145-2 robes: share of blue pixels (B over R by 1.25, B over G by 1.05, saturation over 0.25) in the lower 55% of the cut-out: Round 5 EN93-2 0.000, take 1 0.000, take 2 0.251. Median RGB 33,29,27; 44,38,34; 45,46,52.

## Not done (UNKNOWN)
- No picture was opened by eye. Where a ruling rests on what a helper saw, it says so.
- The fixed veteran tool was not written or run by me (faults_bodies_c is building it). The 0.005 piece floor and the 0.02 loss line are unproved.
- Skylord cores were not re-measured with marked boxes. The 3.0 to 3.1 L figures are arithmetic on LANDED.json ratios.
- Round 5 EN36-4 under the new ring test; EN106-2 camouflage with the log masked out; the tie bands of seven tools (listed in B13).
- No competitor or guideline page was read: every point here is a tool, entry or method matter except B5 (Skylord size) and B7 (bell place), which are design effects for Project Planner.
- `tougher_check.py`, `terrace_plate.py`, `danger_check.py`, `mount_proof.py` were not read.
- Body rows of the picks files: only rows sorted R showed for body codes (class rim, hoop luminance, coat measure, shared cue test, lord rulers); none needed a new body ruling beyond those the readers already drafted. Not drafted here: the lossless-save rule (EN98-2), the retake pass-in rule (EN125-3), the rear-view mirrored score (LB12-1), LB10-2's antler test. They are in the gaps readers' files with proposed words.
