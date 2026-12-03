# The automated riders (`bots/`)

The three riders of `game-plan/BALANCE.md`, section 1 (no upgrades, the expected upgrades, all upgrades), playing the real rules headless through the loop's `createSim` and `step`, by logged inputs only, and the command that prints their numbers beside the model's (`kit/07-QUALITY-BAR.md`, M5; `work/PHASE-1-MAP.md`, section 5).

```
node bots/run.mjs --level LA1.1 --seeds N [--rider none|expected|all] [--model-way] [--out FILE]
```

- Plays seeds from the model's first seed (`balance_model.py`, `def cell`) for each rider; without `--seeds`, the model's own count for a cell.
- Writes each run's replay file under `out/work/bots/<level>/<rider>/seed-<n>.json` (git ignores `out/work/`), and plays the first seed of each rider again from its file with the loop's `checkReplay`.
- Prints the table of the map's 5.4 and, under it, the gold (ruling O4), the middle boss (ruling O8), the attacks really avoided by kind (ruling O10), the level and the kills by minute, the opening minute, the highest count of bodies alive beside the cap (M6) and the count of every event.
- `--model-way` adds the rows of the model's way (`RunStart.modelWay`: the rules waive a hit by a draw), under their own heading. The switch is off unless asked and stands in the replay file's start.
- `--out FILE` also writes the table to a file. The committed table is `bots/out/<level>.md`.
- Exit 1 only when a run did not reach an end without error, or a replay played again is not equal. A row that reads `not met` is no failed check.

| File | What |
|---|---|
| `stats.ts` | The median, the 95% interval of a rate (Wilson) and of a median (order statistics), the three words of LR93 |
| `plan.ts` | The readers of the plan, each value with its line: the bands, the model's output, the levers of "Targets met or not", the model's card score, the recipes |
| `manager.ts` | The manager's addendum 004 (the model corrected): its name and date, and the levers of a giant's time; not settings |
| `policy.ts` | The rider: steering by a plain rule, the hand by the model's score, the chest, the skill draws on his own stream |
| `riders.ts` | The three `RunStart`s |
| `play.ts` | One run played to its end and measured from the state's own counts and the events |
| `table.ts` | The table and the sections under it |
| `command.ts`, `run.mjs` | The command; `run.mjs` is the only file that reads or writes a file or the wall clock |

No number of the game is typed here. The rider's own numbers (how many headings he chooses among, how far he looks ahead) are in `OWN` of `policy.ts`, marked PICK.
