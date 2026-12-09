# The team of Land 7 (/root/core_math_builder, line agent/land-7): reports, newest on top

Labels: MEASURED (I ran it: the command and the number), STATED (read, not run), UNKNOWN. Times are Mountain Time,
read from `TZ=America/Boise date`. The team's own notes and picks stand here (addendum 052, rule 24).

## LAND-7 1: THE RIDES OF LAND 7, A TABLE A LEVEL (Dec 9, 2026; written 3:21 PM MT, the clock read)

The lead's order of 1:51 PM MT, step 1: "ride each level of Land 7 to its end by the bots on main (a table a
level in the form of bots/out/LA1.1.md); a level that does not load or cannot be ridden is a finding".

### The commits

- `2eefb093e`: the riders' head 80837e566f20bf26ff07136bce843b9247b104b7 (agent/riders-t61, bots/ and
  tests/bots/ alone, not on main yet) merged under this line over main 988badfcc1f3260a6bc346f61221a67cef699955,
  by the riders' word of 2:21 PM MT: without it `bots/run.mjs` refuses every level of Land 7.
- `0506e572e`: the tables and the team's reading tool, tests/lands/la7/ alone.
- this report's commit: work/reports/land-7.md alone.

### WHAT IT HOLDS

- tests/lands/la7/rides/LA7.1.md to LA7.10.md: the table a level, in the form of bots/out/LA1.1.md
  (`node bots/run.mjs --level LA7.N --seeds 5 --out ...`: the three riders, 5 seeds each, 15 rides a level).
- tests/lands/la7/rides/LA7-kept-alive.md, LA7-rider-none.md, LA7-rider-all.md: the land in one table each
  (`node bots/levels.mjs --land 7 --windows wide --jobs 4`, with no rider, `--rider none --seeds 5`,
  `--rider all --seeds 5`).
- tests/lands/la7/rides/LA7.1-met.md to LA7.10-met.md: what one ride of each level met (the bodies born by
  minute, the elites, the fights, every beat of the bosses and the lord, the hits, the chests), written by
  tests/lands/la7/met.test.ts under its switch `LA7_MET`; ride.ts and limits.ts beside it. This is the team's
  reading for step 2 and no rule of the game.

### MEASURED (Dec 9, this machine, 4 cores; each ride niced 15)

| What | Command | Clock (MT) | Result |
|---|---|---|---|
| Every level to its own end, the test rider kept alive, window wide, seed 0 | `node bots/levels.mjs --land 7 --windows wide --jobs 4` | 1:55:48 to 2:03:55 PM, 484.2 s, alone | exit 0: 10 of 10 levels reach their own end (clear at 10:00; LA7.10 at 15:00, the lord killed), 0 throws, 0 cues without a name, elites 5 of 5 on every level, giants met on LA7.1, LA7.2, LA7.4; fights won 2 of 3 on LA7.5 and LA7.7 (the Hob Horse-Thief rides out: the riders' known row), all others whole; most alive 242 (LA7.7) |
| The rider none, 5 seeds a level | the same with `--rider none --seeds 5` | 2:04:11 to 2:14:17 PM, 603.4 s; tsc once beside it | exit 1, as the tool says of a land not cleared: 50 rides, 50 deaths, 0 throws, 0 cues without a name; most alive 300 at the cap 300 (LA7.5, 2:29) |
| The rider all, 5 seeds a level | the same with `--rider all --seeds 5` | 2:14:30 to 2:36:42 PM, 1328.0 s, alone | exit 1: 35 of 50 rides clear, 15 die, 0 throw, 0 cues without a name. Clear a level: LA7.1 5, LA7.2 5, LA7.3 4, LA7.4 3, LA7.5 4, LA7.6 2, LA7.7 4, LA7.8 1, LA7.9 3, LA7.10 4 of 5. `bossEscaped` 6, `landRuleMet` 50 of 50, `lordKilled` 4 |
| The table a level | `node bots/run.mjs --level LA7.N --seeds 5 --out tests/lands/la7/rides/LA7.N.md`, N 1 to 10, four side by side | 2:37:17 to 3:19:07 PM; tsc once and the two reading rides beside them | exit 0 on all ten: 150 rides, "15 of 15 rides reached an end without error" a level, each replay "equal at the end". Each table says "The tree holds main 988badfc" (read: it is this clone's merge-base) |
| What a ride met | `LA7_MET=LA7.1,LA7.3,LA7.5,LA7.7,LA7.9 npx vitest run tests/lands/la7/met.test.ts` and the same of the even levels | 3:05:37 to 3:17 PM, beside the rides above | 5 of 5 and 5 of 5 tests pass, exit 0 and 0 |
| The folder and the list of skips | `npx vitest run tests/lands/la7 tests/tools/skips.test.ts` | 3:19 PM | 2 files, 15 tests, all pass; `node tools/skips.mjs --check` PASS, 138 places, 138 rows (this folder adds none) |
| Types | `npx tsc --noEmit` | 3:19 PM | exit 0, no line |
| Build | `npm run build` | 3:20:12 to 3:20:40 PM, alone | exit 0 |

The clear rate of the rider all in the tables a level equals the land's table (100, 100, 80, 60, 80, 40, 80,
20, 60, 80%). The readings "not met" of the tables a level that are not the rider expected's (he is NOT RIDDEN
AS THE PLAN MEANS HIM past a land's first level: the riders' word; his rows are the rider none's):

| Level | Not met (rider: reading, band) |
|---|---|
| LA7.1, LA7.2 | none |
| LA7.3 | none: health lost a minute 66.8% (25 to 40%); all: first evolution 3.5 min (4:00 to 6:00) |
| LA7.4 | all: clear 60% (95% or more), worst minute 164.1% (under 90%), first evolution 3.5 min |
| LA7.5 | none: health lost a minute 42.8% |
| LA7.6 | all: clear 40%, health lost a minute 49.7% (5 to 30%); none: health lost a minute 54.5% |
| LA7.7 | all: first evolution 3.5 min |
| LA7.8 | all: clear 20%, health lost a minute 66.8%, worst minute 120.9%, first evolution 3.5 min |
| LA7.9 | all: clear 60%; none: health lost a minute 56.2% |
| LA7.10 | all: middle boss kill 86.7 s (20 to 60 s), last boss of the level 105.4 s (15 to 45 s) |

These are readings of balance, listed and not tuned (LR93, the tables' own word). The riders' known limits
stand over them: the test rider is blind to a wind-up with no mark and steers badly in a Marksman's fight.

### FINDINGS OF THE RIDES (no level fails to load; none cannot be ridden)

1. Every level of Land 7 loads and is ridden to its own end: 0 throws in 260 rides (10 + 50 + 50 + 150).
2. The rider all, the strongest the bots have, clears LA7.8 once in 5 and LA7.6 twice in 5; the band of the
   plan is 95% or more (BALANCE.md l.47). A row for the keeper of what is owed; the lever is none of mine.
3. The bots' level rides do not lay the level's loan (bots/levels-ride.ts l.509 to l.512: `loan` only where
   `holds` is given), so no ride of LA7.3 shows the land's found weapon, Storm Falcons. One line to the riders.
4. The Hob Horse-Thief (Runner) rides out of his ring against a rider who does not chase: LA7.5 and LA7.7
   read 2 of 3 fights won under the kept-alive rider; `bossEscaped` 6 times in the 50 rides of the rider all.
   Known to the riders (their word of 1:55 PM MT); whether the plan means it is read in piece 2.

### NOT RUN

- The whole `npm test`: NOT RUN (the lead's standing rule: no owner runs it before handing in).
- No ride in a portrait window: the plan's sample of the land rule's shares ("full portrait runs on levels 4,
  7 and 10") is in none of these tables.

### STATED / UNKNOWN

- STATED: `src/data/MANIFEST.json` did not move; no stored ride moved (the two commits of mine touch
  tests/lands/la7/ and this file alone; the merge brings bots/ and tests/bots/ and the riders' report).
- STATED: the proof pictures (`/assets-src/*/proof/`) are out of this clone's sparse checkout, to hold disk.
- UNKNOWN: how the land reads under the rider the plan means (expected, with his ranks bought): no tool rides
  him on Lands 2 to 8 today (the riders' word; their campaign rides Land 1 alone).

### PICKS (each the easiest to undo)

1. The reading rides (the `-met` tables) are of the test rider kept alive, window wide, the model's first
   seed: one ride a level that reaches every minute and every fight. Reason: a table of what a level HOLDS
   needs the whole level; the riders of the plan die early on this land. To undo: `rideOf`'s two words.
2. `bots/run.mjs` ridden with no `--rider`: one table a level with the three riders, as bots/out/LA1.1.md is.
3. The reading rides stand under a switch (`LA7_MET`) and lay no test without it, so the folder adds no
   place to the kept list of skips and no minute to `npm test`.
4. The four time limits of tests/lands/la7/limits.ts (240,000 a ride of a part of a level, 60,000 a reading,
   900,000 a whole level, 1,800,000 the lord's), after the riders' and the sound's.

### MY SLIP

In my mail to the riders' builder I typed "2:05 PM" as its time when the clock read about 1:54 PM: a stamp
typed and not read. Every stamp since is read from the clock.

### NOT DONE (the order's steps 2 to 4, the next piece)

The plan's pages against the rides and the data, line by line; a failing test a difference in
tests/lands/la7/ with one line to its owner and a row to the keeper; a line a part of unit land-7.
