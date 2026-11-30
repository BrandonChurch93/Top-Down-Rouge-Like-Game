# Caption table check (LR-S4)

By the strips drafter (`rulings_drafter_strips`), Nov 30, 2026, Mountain Time. PROPOSAL of Project Planner.

## What was checked

- File: `research/round6/caption-times.md` at commit `8f1c7ee`. MEASURED: 285 rows over 54 strips.
- 165 rows cite a settings key. MEASURED by script: the printed value was set beside the key's value in the plan files. All 165 agree. Only the value was checked, not whether the key is the right key for that moment.
- 120 rows cite a card line. MEASURED by reading: each was set beside the card's line in `game-plan/ENEMIES-bosses.md`, `game-plan/ENEMIES-lords.md`, `game-plan/ENEMIES-elites.md`, `game-plan/ENEMIES-behaviours.md` or the boss card of its land.
- Not done: no picture was opened, so whether each caption as painted reads back its `Print` line is UNKNOWN here (the Round 6 run tests that by code).

## Lines that disagree with the card: one

| Table line | The table's line | The card's line | Proposed line |
|---|---|---|---|
| 74 | `AT41-1, m3, recovery, 0.50, Recovery 0.50 s, card G1: 0.50 s recovery` | `game-plan/ENEMIES-bosses.md` line 631, card G1 Warcry Rally: `Recovery, 0.6 s: it lowers the shield and lumbers on.` Also `game-plan/boss-cards/LA5-frostpeak-pass.md` line 181: `Recovery poses (3, 0.6 s)` | `AT41-1, m3, recovery, 0.6, Recovery 0.6 s, card G1 Warcry Rally: Recovery, 0.6 s` |

The exact old and new lines, with their pipes:

```
old: | AT41-1 | m3 | recovery | 0.50 | Recovery 0.50 s | card G1: 0.50 s recovery |
new: | AT41-1 | m3 | recovery | 0.6 | Recovery 0.6 s | card G1 Warcry Rally: Recovery, 0.6 s |
```

Where the 0.50 came from (MEASURED by reading): `game-plan/boss-cards/LA5-frostpeak-pass.md` line 180 gives `0.50 s recovery` for the inherited Giant Hook, the attack before G1 on the same card. The same slip is in `research/round6/caption-times-pack7.md` line 58.

## The lead's ruling on the table (I5, 2:00 AM MT, Nov 30, 2026)

STATED in `lead/RULINGS-3.md`, I5: `The two caption tables are inputs, not tools: they are corrected in place with the correction marked in the line; pack 7's line carries 0.6 and the card's words (it has no Print column).` PROPOSAL of Project Planner.

The two lines as they would stand, with the correction marked in the last cell (PROPOSAL, the words of the mark are the drafter's):

```
research/round6/caption-times.md line 74
old: | AT41-1 | m3 | recovery | 0.50 | Recovery 0.50 s | card G1: 0.50 s recovery |
new: | AT41-1 | m3 | recovery | 0.6 | Recovery 0.6 s | card G1 Warcry Rally: Recovery, 0.6 s (corrected Nov 30, 2026 under LR-S4; was 0.50) |

research/round6/caption-times-pack7.md line 58
old: | AT41-1 | m3 | recovery | 0.50 | card G1: 0.50 s recovery |
new: | AT41-1 | m3 | recovery | 0.6 | card G1 Warcry Rally: Recovery, 0.6 s (corrected Nov 30, 2026 under LR-S4; was 0.50) |
```

`apply.py` still does not make these two edits: its task forbids it anything under `research/round6/`. They are for the lead or the integrator.

## Why `apply.py` does not make this edit

The task lets `apply.py` edit `caption or size tables that tools read`, and it also says the script never edits anything under `research/round6/`. The table is under `research/round6/`, and MEASURED by search no `.py` file in the repo reads it. So the line is left for the lead (see I5 above). `apply.py` does write the fact into `references/SHEETS-PLAN.md` section 11 and into a pointer on LR97.

## Things seen that are not faults of the table

- AT38-1 m3 prints `Opening 2.0 s` where the sister strips AT41-1 and AT47-1 print a recovery. Each agrees with its own card.
- The table has no row for AT79-1 or AT169-1 (the Ember Wyrm's Cross Swoop). LR-S1 gives the three captions until it has.
- No AT41-1 m2 row is needed: entry AT132-1 covers m1 and m3 only.
- `references/SHEETS-PLAN.md` still says `Gilded Hob-King` in places; its own table of changed names maps it to Hob Horse-Thief. Not a caption fault.
