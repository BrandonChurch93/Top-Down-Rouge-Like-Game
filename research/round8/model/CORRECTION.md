# The balance model, corrected

Dec 2, 2026, 6:49 PM MT. Written by the manager (the chat the kit calls Project Planner: addendum 001, The name). How the build uses this folder is said in `kit/addenda/004-the-model-corrected.md`.

Every figure in this file is MEASURED from the model by the scripts of this folder on Dec 2, 2026, not from play. A model is not play: what only play can tell stays UNKNOWN.

## What this folder is

The plan's balance model, `game-plan/model/balance_model.py`, differs from the plan's own rules in two places. This folder holds a copy with those two places corrected, its output, and what moved. Nothing under `game-plan/` is changed by it. No rule and no setting of the game is changed by it.

| File | What it is |
|---|---|
| `CORRECTION.md` | this file |
| `balance_model_corrected.py` | the plan's model with two corrections, each marked `CORRECTION` in the file |
| `balance_model_corrected_output.txt` | its output: 393 lines, in the layout of `game-plan/model/balance_model_output.txt` line for line up to `Settings used:` |
| `giant_fights.py` | plays the 24 giant fights of the eight lands as the expected rider and as the all-upgrades rider, 300 seeds a cell |
| `giant_fights_corrected_output.txt` | its output on the corrected copy |
| `giant_fights_plan_output.txt` | its output on the plan's file as it is |
| `compare.py` | compares two outputs of the model line by line, up to `Settings used:` |

## The two faults

Both are faults of the model, and so the manager's: the model was written and checked in the planning rounds. The Builder's Phase 1 map found them (its picks O4 and O8).

1. Giants. The plan gives a giant the Boss class times 0.8: `game-plan/BALANCE.md`, section 4, the table of variants, the row `Giant` (line 232); and section 11, `giant_hp_share` (line 960). The plan's model gives every boss that is not a lord the full Boss class at its place (`balance_model.py`, lines 493 to 495). So it played every giant fight with a quarter more health than the plan's rule gives (1 / 0.8 = 1.25).
2. Gold runners. The plan's gold runner is the land's Plunderer. Four rosters hold one, those of lands 1, 2, 3 and 7 (`game-plan/ENEMIES-rosters.md`, lines 115, 227, 339 and 789). A role without a body in the land's roster never arrives (`game-plan/ENEMIES-behaviours.md`, line 645). The Plunderer is first met on level 6 (the same file, the table under `First meetings in the ten levels of each land`). The plan's model paid the runner's purse at every runner time of every level of every land (`balance_model.py`, lines 603 to 605).

## The two corrections

- Correction 1: a giant's health is the Boss class at its place times `GIANT_HP_SHARE` (0.8). Which fights are giants is the table `GIANT_FIGHTS` in the file. It is read from `game-plan/ENEMIES-bosses.md`, section 5: the rows whose role begins with `Giant`. There are 24, three in each land.
- Correction 2: the purse is paid only in a land of `GOLD_RUNNER_LANDS` (1, 2, 3, 7) and from level `GOLD_RUNNER_FROM_LEVEL` (6). The catch is still drawn at every runner time, so that both files use the same random numbers.
- These four names in capitals are the model's. They are not settings of the game. The game takes `giant_hp_share` from the plan, and where a Plunderer runs from the rosters and from the table of first meetings.

The 24 giant fights, by the clock time of each:

| Land | Level 1 | Level 2 | Level 4 |
|---|---|---|---|
| 1 | 5:00 | 5:00 | 7:00 |
| 2, 3, 5, 6, 7 and 8 | 5:00 | 5:00 | 3:30 |
| 4 | 5:00 | 10:00, the level's last boss | 3:30 |

- Land 4's level 2 ends on a giant. Its health is the Boss class of that place times the share: x1.5 for the second boss, x1.35 for the last boss of a two-boss level (`last_boss_hp_mult_l12`), x0.8 for the giant.
- Land 4's `Giant Dune Scorpion` is the land's Breaker and no giant (`game-plan/ENEMIES-bosses.md`, lines 682 and 748; D28). It keeps the full Boss class.

## The check of the copy

- With both corrections switched off (`GIANT_HP_SHARE` 1.0, runners in all eight lands from level 1) the copy prints the plan's output again. Of the 251 lines before `Settings used:`, one differs: the title line. So every difference below comes from the two corrections.
- Lines of those 251 that differ from the plan's output: 90 with the giants alone, 106 with the runners alone, 121 with both.
- The seeds are fixed, so a fresh run prints the committed output again. MEASURED on Dec 2, 2026, between 6:41 and 6:46 PM MT, from a folder of this shape: the three outputs came out byte for byte the committed ones.

## What moved

In each table a cell that moved reads `corrected (plan)`. A cell with one figure is the same in both outputs.

### The campaign (expected rider, 40 seeds an attempt, first-attempt clear rates in %)

| Land | Ranks on arrival | Level 1 | Levels 2 to 4, least | Levels 5 to 9, mean | Level 9 | Attempts at the lord | Attempts, whole land | Gold banked by land end |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 100 | 100 (98) | 83 (86) | 80 | 2.3 | 12.2 | 15,584 (16,029) |
| 2 | 14 | 100 | 98 | 88 | 78 | 2.0 (1.9) | 11.7 (11.6) | 34,412 (35,288) |
| 3 | 20 | 98 (100) | 98 (95) | 82 | 72 | 2.8 (2.6) | 12.9 (12.7) | 59,155 (60,251) |
| 4 | 25 | 95 (100) | 95 | 74 | 57 | 2.3 | 13.3 (13.1) | 87,749 (91,048) |
| 5 | 31 | 100 | 98 (95) | 65 (69) | 50 | 2.4 | 14.0 (13.5) | 122,606 (127,414) |
| 6 | 36 (37) | 100 | 90 (95) | 61 (65) | 32 (30) | 2.6 (2.1) | 16.3 (14.6) | 165,392 (171,550) |
| 7 | 42 (43) | 100 | 90 (98) | 61 (65) | 48 (55) | 2.5 | 14.8 (14.2) | 214,217 (219,810) |
| 8 | 48 (49) | 100 | 92 | 61 | 45 | 2.3 | 14.9 (14.8) | 265,553 (274,363) |

- Whole campaign: 265,553 gold banked (274,363), 110 attempts (107), 22.5 hours of play (21.9).
- Everything in the store with every upgrade and single costs 229,750 in both. The output's line `The campaign alone pays for everything.` stands, with 35,803 to spare (44,613).
- Single levels: level 5 runs 72 to 98% (75 to 98%), level 9 runs 32 to 80% (30 to 80%). Level 9 of lands 6, 7 and 8 reads 32, 48 and 45% (30, 55 and 45%).
- The Revive is owned from land 4 level 1, attempt 2, with 61,302 gold earned (from land 3 level 10, attempt 6, with 60,009).
- A replay of land 8 level 5 with all upgrades pays 3,911 gold (4,192).
- Helper heal, the smallest multiple of the cap: 1.23 (1.19).
- The lines of the first card and of the first chest did not move.

### Where the expected rider's gold goes

| Land end | Gold banked so far | Spent on upgrades | Ranks owned | Left for singles, weapons and looks |
|---|---|---|---|---|
| 1 | 15,584 (16,029) | 11,060 | 14 | 4,524 (4,969) |
| 2 | 34,412 (35,288) | 24,860 | 20 | 9,552 (10,428) |
| 3 | 59,155 (60,251) | 42,260 | 25 | 16,895 (17,991) |
| 4 | 87,749 (91,048) | 64,640 | 31 | 23,109 (26,408) |
| 5 | 122,606 (127,414) | 87,740 (93,620) | 36 (37) | 34,866 (33,794) |
| 6 | 165,392 (171,550) | 120,780 (125,260) | 42 (43) | 44,612 (46,290) |
| 7 | 214,217 (219,810) | 159,420 (164,460) | 48 (49) | 54,797 (55,350) |
| 8 | 265,553 (274,363) | 169,500 | 50 | 96,053 (104,863) |

### Levels 5 to 9 at 80 seeds a cell (lands 4 to 8, expected rider, %)

| Land | Level 5 | Level 6 | Level 7 | Level 8 | Level 9 | Mean of levels 5 to 9 |
|---|---|---|---|---|---|---|
| 4 | 91 | 96 (81) | 72 | 55 (62) | 50 | 73 (72) |
| 5 | 81 | 72 (79) | 70 | 56 (61) | 46 | 65 (68) |
| 6 | 90 | 80 (78) | 60 | 54 (66) | 41 (59) | 65 (70) |
| 7 | 70 | 72 (76) | 72 (76) | 61 | 49 (48) | 65 (66) |
| 8 | 85 | 74 | 60 | 52 | 38 | 62 |

### The lords (600 seeds for the expected rider and for no Revive; 150 for all upgrades)

| Land | Expected, corrected (ranks, Revive owned) | 95% interval | Expected, plan | No Revive, corrected (plan) | All upgrades, corrected (plan) | Lord kill s, corrected (plan), target |
|---|---|---|---|---|---|---|
| 1 | 44.7% (13, no) | 40.7 to 48.6% | 44.7% (13, no) | 44.7% | 100% | 126, target 130 |
| 2 | 46.0% (19, no) | 42.0 to 50.0% | 46.0% (19, no) | 46.0% | 100% | 145, target 135 |
| 3 | 44.3% (24, no) | 40.4 to 48.3% | 44.3% (24, no) | 44.3% | 100% | 130, target 130 |
| 4 | 42.8% (30, yes) | 38.9 to 46.8% | 42.8% (30, yes) | 26.8% (27.8%) | 87% | 155, target 155 |
| 5 | 43.8% (35, yes) | 39.9 to 47.8% | 52.2% (36, yes) | 28.2% | 81% | 153 (154), target 145 |
| 6 | 45.8% (41, yes) | 41.8 to 49.8% | 51.7% (42, yes) | 23.8% | 70% | 151 (154), target 160 |
| 7 | 48.0% (47, yes) | 44.0 to 52.0% | 48.0% (47, yes) | 19.7% | 51% | 149, target 150 |
| 8 | 45.8% (50, yes) | 41.8 to 49.8% | 45.8% (50, yes) | 20.8% | 46% | 185, target 180 |

### The cells (300 seeds each)

15 of the 18 rows moved. The three rows of land 1 level 10 did not, and are left out.

| Land | Level | Rider | Ranks | Clear rate | Boss kill s (1st, 2nd, last) | Gold on a clear | Health lost per min (%) | Worst minute (%) |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | none | 0 | 97% (99%) | 25, 29, - (31, 28, -) | 1166 (1260) | 15.4 (15.5) | 39.5 (40.0) |
| 1 | 1 | expected | 0 | 97% (99%) | 25, 29, - (31, 28, -) | 1166 (1260) | 15.4 (15.5) | 39.5 (40.0) |
| 1 | 1 | all | 50 | 100% | 14, 15, - (17, 15, -) | 1417 (1547) | 4.6 | 14.0 |
| 1 | 5 | none | 0 | 53% | 53, 43, 38 | 1334 (1386) | 27.8 | 61.2 |
| 1 | 5 | expected | 10 | 92% | 51, 38, 35 | 1334 (1434) | 21.3 | 49.0 |
| 1 | 5 | all | 50 | 100% | 30, 23, 21 | 1554 (1683) | 7.7 | 21.1 |
| 4 | 5 | none | 0 | 0% | 77, 50, 35 | 2320 (2495) | 37.6 | 72.2 |
| 4 | 5 | expected | 27 | 92% | 53, 42, 37 | 2390 (2570) | 32.1 | 75.4 |
| 4 | 5 | all | 50 | 100% | 41, 31, 28 | 2738 (2930) | 19.4 | 50.2 |
| 8 | 1 | none | 0 | 0% | 40, -, - (47, -, -) | - | 39.2 | 75.2 (77.9) |
| 8 | 1 | expected | 48 (49) | 100% | 22, 25, - (28, 25, -) | 3783 (4239) | 18.7 (19.5) | 46.9 (48.7) |
| 8 | 1 | all | 50 | 100% | 23, 24, - (28, 24, -) | 3902 (4253) | 19.0 (19.5) | 45.9 (49.8) |
| 8 | 10 | none | 0 | 0% | -, -, - | - | 42.9 | 85.0 |
| 8 | 10 | expected | 50 | 48% | 69, 56, 181 | 5426 (5891) | 39.3 | 147.6 |
| 8 | 10 | all | 50 | 48% | 69, 56, 181 | 5426 (5891) | 39.3 | 147.6 |

### The 24 giant fights (300 seeds a cell)

The cells table samples six levels, and two of them hold a giant. `giant_fights.py` plays all 24. The figure in brackets is the plan's file as it is.

| Land | Level | Clock time | Place | Expected rider: kill s, corrected (plan file) | Band s | Reads, corrected | All upgrades: kill s, corrected (plan file) | Band s | Reads, corrected |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 5:00 | middle | 25 (31) | 30 to 70 | 5 s under | 14 (17) | 20 to 60 | 6 s under |
| 1 | 2 | 5:00 | middle | 24 (30) | 30 to 70 | 6 s under | 14 (18) | 20 to 60 | 6 s under |
| 1 | 4 | 7:00 | middle | 25 (31) | 30 to 70 | 5 s under | 15 (18) | 20 to 60 | 5 s under |
| 2 | 1 | 5:00 | middle | 22 (27) | 30 to 70 | 8 s under | 15 (18) | 20 to 60 | 5 s under |
| 2 | 2 | 5:00 | middle | 23 (29) | 30 to 70 | 7 s under | 16 (19) | 20 to 60 | 4 s under |
| 2 | 4 | 3:30 | middle | 32 (40) | 30 to 70 | met | 21 (26) | 20 to 60 | met |
| 3 | 1 | 5:00 | middle | 23 (29) | 30 to 70 | 7 s under | 16 (20) | 20 to 60 | 4 s under |
| 3 | 2 | 5:00 | middle | 25 (31) | 30 to 70 | 5 s under | 17 (22) | 20 to 60 | 3 s under |
| 3 | 4 | 3:30 | middle | 31 (39) | 30 to 70 | met | 24 (30) | 20 to 60 | met |
| 4 | 1 | 5:00 | middle | 22 (28) | 30 to 70 | 8 s under | 17 (21) | 20 to 60 | 3 s under |
| 4 | 2 | 10:00 | last | 21 (26) | 25 to 60 | 4 s under | 16 (19) | 15 to 45 | met |
| 4 | 4 | 3:30 | middle | 34 (39) | 30 to 70 | met | 25 (31) | 20 to 60 | met |
| 5 | 1 | 5:00 | middle | 22 (27) | 30 to 70 | 8 s under | 19 (23) | 20 to 60 | 1 s under |
| 5 | 2 | 5:00 | middle | 24 (30) | 30 to 70 | 6 s under | 20 (24) | 20 to 60 | met |
| 5 | 4 | 3:30 | middle | 34 (40) | 30 to 70 | met | 26 (33) | 20 to 60 | met |
| 6 | 1 | 5:00 | middle | 23 (28) | 30 to 70 | 7 s under | 20 (24) | 20 to 60 | met |
| 6 | 2 | 5:00 | middle | 25 (31) | 30 to 70 | 5 s under | 22 (27) | 20 to 60 | met |
| 6 | 4 | 3:30 | middle | 33 (41) | 30 to 70 | met | 31 (39) | 20 to 60 | met |
| 7 | 1 | 5:00 | middle | 22 (28) | 30 to 70 | 8 s under | 20 (25) | 20 to 60 | met |
| 7 | 2 | 5:00 | middle | 24 (30) | 30 to 70 | 6 s under | 23 (28) | 20 to 60 | met |
| 7 | 4 | 3:30 | middle | 33 (41) | 30 to 70 | met | 32 (40) | 20 to 60 | met |
| 8 | 1 | 5:00 | middle | 22 (28) | 30 to 70 | 8 s under | 23 (28) | 20 to 60 | met |
| 8 | 2 | 5:00 | middle | 25 (31) | 30 to 70 | 5 s under | 26 (32) | 20 to 60 | met |
| 8 | 4 | 3:30 | middle | 34 (43) | 30 to 70 | met | 34 (43) | 20 to 60 | met |

- Corrected, 48 rows: 22 met, 26 under their band, none over. Of the 26, 17 are the expected rider's and 9 the all-upgrades rider's.
- The plan's file as it is, 48 rows: 35 met, 13 under, none over. Of the 13, 8 are the expected rider's and 5 the all-upgrades rider's. So in the plan's file too the first boss of level 1 read short for the expected rider in lands 2 to 8 (27 to 29 s), and that of level 2 in land 2 (29 s). Of those levels the cells table samples land 8's level 1 alone.
- Expected rider, corrected: 21 to 25 s on levels 1 and 2 of every land (26 to 31 s in the plan's file). On level 4: 25 s in land 1, and 31 to 34 s in lands 2 to 8, which is met.

## The target rows, read again

Read with the three words of LR93 (met, at the edge, not met), as `game-plan/BALANCE.md`, section 10, reads them. Three rows change their word:

| Target | Plan's output | Corrected output | Word now |
|---|---|---|---|
| Lord, expected rider, first attempt 25 to 50% (600 seeds) | lands 5 and 6: 52.2 and 51.7%, at the edge | 43.8 and 45.8% | all eight lands met |
| Levels 5 to 9, expected rider, land mean 55 to 85% (40 seeds a level) | lands 1 and 2: 86 and 88, at the edge | 83 and 88 | land 1 met; land 2 at the edge; lands 3 to 8 met |
| Middle boss 30 to 70 s, expected rider (300 seeds a cell) | 28 to 69 s; land 8 level 1 (28 s) not met as it reads | 22 to 69 s | land 1 level 1 (25 s) and land 8 level 1 (22 s) not met as they read; both are giants |

Rows whose figures moved and whose word stays:

- Level 1 of a land, expected rider, 90% or more: 100, 100, 98, 95, 100, 100, 100, 100 at 40 seeds; land 1 level 1 97% at 300 seeds. Met.
- Land 1 level 1, no upgrades, 85% or more: 97%. Met.
- Levels 2 to 4, expected rider, 80 to 100%: 90 to 100%. Met.
- Attempts at a lord, 1.8 to 4: 2.0 to 2.8. Met.
- Last boss 25 to 60 s, expected rider: 29 and 25 s in the two sampled two-boss levels, 35 and 37 s in the three-boss levels. Met. Outside the sampled cells, land 4 level 2's last boss is a giant: 21 s, not met as it reads.
- Lord kill time, within 15 s of each land's target: 126 to 185 s against 130 to 180 s; the furthest is land 2 (145 against 135). Met.
- Worst minute under 50% for the expected rider: 39.5, 49.0 and 46.9% (land 1 levels 1 and 5, land 8 level 1). Not met as they read, as before.
- All upgrades, middle boss 20 to 60 s: land 1 level 1 14 s, not met as it reads, as before (17 s); land 8 level 1 23 s, met.
- All upgrades, health lost a minute, 5 to 30%: land 1 level 1 (4.6%) and land 8's lord level (39.3%) not met as they read, as before; the other cells 7.7 to 19.4% (7.7 to 19.5%), met.
- Every other row of section 10 reads as the plan prints it.

## The levers

A row that reads not met is listed, not tuned (LR93). The plan's levers for the rows above:

- A giant as a middle boss (levels 1 and 2 of every land, level 4 of land 1): `giant_hp_share` first, then `hp_boss` or `boss_slot_mult`. MEASURED by the manager on Dec 2, 2026, between 5:41 and 5:49 PM MT, on a copy of the plan's model with the share alone applied (that script is not in this folder), land 1 level 1, 300 seeds: the middle boss falls in 25 s at a share of 0.8, in 28 s at 0.9 and in 31 s at 1.0 for the expected rider, and in 14, 15 and 17 s for all upgrades. At 1.0 the plan's printed rows come back.
- Land 4 level 2's last boss: `giant_hp_share`, or `last_boss_hp_mult_l12`.
- Land 2's mean of levels 5 to 9: `level_hp_step`, or the land's row in the per-land factors, as the plan says.

## What stands

- The plan's files under `game-plan/`, its model and its output with them, are as they were.
- The plan's checked samples and its three menu snapshots stay the fixtures of the screens: a screen is checked against the plan's figures. The corrected output draws other totals for the snapshots (A 3,893; B 13,293; C 35,012 gold banked, against 4,257; 13,885; 35,804) and two other seeds among its checked samples (20001 and 23077, against 20015 and 21329). They are no fixtures.
- What the model assumes and what it does not test is as the plan says (`game-plan/BALANCE.md`, section 10, `What the model assumes (LR90)`).

## How to run

From this folder, with Python 3 and nothing else:

```
python3 balance_model_corrected.py > balance_model_corrected_output.txt
python3 giant_fights.py corrected > giant_fights_corrected_output.txt
python3 giant_fights.py plan > giant_fights_plan_output.txt
python3 compare.py ../../../game-plan/model/balance_model_output.txt balance_model_corrected_output.txt
```

The model took about five minutes and each giant run about two on the manager's machine (Python 3.14.8).
