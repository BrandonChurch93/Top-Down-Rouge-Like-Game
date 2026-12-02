## 8. The checks, against stage 1

| Check | Stage 1 | Now |
|---|---|---|
| `game-plan/model/check_text.py` | exit 1, one refusal (`menu.codex.tab_bestiary`) | exit {X:text}. Its stored output `game-plan/model/check_text_output.txt` is written again by the run (sheet item 52) |
| `game-plan/model/check_feel.py` | exit 0 | exit {X:feel}; its output is stored again as `game-plan/model/check_feel_output.txt` (sheet item 52) |
| `check_settings.py`, `check_build.py`, `check_catalogue.py`, `check_weapons.py` | exit 0, each | exit {X:settings}, {X:build}, {X:catalogue}, {X:weapons} |
| `research/round5/audit-scripts/style_check.py` | exit 1: four lines of `game-plan/LEAD-RULINGS.md` (exclamation marks in LR338, LR344, LR350, LR358) | exit {STYLEEXIT} on {NMD} Markdown files, the changed ones and the new ones |
| `research/round5/audit-scripts/verify_quotes.py`, with its cure (section 5) | exit 1: `game-plan/LEAD-RULINGS.md` 29 not found, `references/SHEETS-PLAN.md` 2 | exit {QEXIT} on {NQMD} Markdown files, every Markdown file of the plan: {QSUM} quoted strings outside `PLAN.md`, {QMISS} not found; it reads `PLAN.md` alone for his words |
| The quote pass run a second time | | it changes nothing |
| The shared check of the edit lists | 272 edits, no clash (before stage 2) | {EDITS} edits; what it named is in section 4.6 |
| The barred words (sheet item 89) | | {C89} |

The outputs of the checks are in `research/round7/reports/plan_assembler/run3/` (`check_text.txt`, `check_settings.txt`, `check_feel.txt`, `check_build.txt`, `check_catalogue.txt`, `check_weapons.txt`, `style.txt`, `quotes.txt`, `count89.txt`). I did not tick `integrate2/ASSEMBLY-CHECKS.md` again: its lines are on the rulings LR333 to LR477 and stage 1 ticked them.
