# Y2489 — refresh the owed-icon inventory

Base: trial/level-up-2452 at a6257726c2430ecd865cda8dd2437cd52e43b93e. The register and code had outgrown the counted summary. Regenerate the table rather than edit the counts or weaken the test. No pick changed.

MEASURED: `python3 -I -B assets-src/ui-kit/owed/make.py --check` exited 1 with only the stale-table fault. The same command without `--check` wrote the table once and exited 0. The post-check exited 0, `owed icons: whole`. No Vitest run here.

The byte comparison permits only 282 → 286 parts (7 drawn by code, 0 lacking), 17 → 27 distinct quoted icon words and one new code row for `icon.tool.`. The 5,604 carried and 384 pack layouts, 32 picks and all other table entries are unchanged. The scan covered 967 TS/TSX files among 7,594 tracked files in src.

Independent recount, all names prefixed with `icon.`:

- 17 outside the tool and horseshoe group: arrow, back, chevrons.danger, close, coin, element., gate, gear, guide_arrow, guide_arrow.elite, packs, padlock, pause, plus, single.chest, step_left, step_right.
- 10 explain the numerical difference: horseshoe (12 matches), tool.{banish,hold,reroll,skip} and their four .light forms (level_up.ts:1444–1447), plus the single distinct prefix tool. (seven concatenations in the files named by the new row). All nine complete names are registered. The prior table identifies only element. and packs among code words without rows, not all 17 words. This grouping is not a historical diff against main.

No changes to data, stored rides, game code, art, generator or tests. No visual judgment.
