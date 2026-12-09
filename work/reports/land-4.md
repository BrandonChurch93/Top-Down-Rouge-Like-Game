# Land 4 (Scorched Wastes): the team's notes

The team of Land 4 is `/root/sandbox_prober`, on the line `agent/land-4`. Newest on top. Times are Mountain Time,
read from the machine's clock (`TZ=America/Boise date`) before each stamp. A figure is MEASURED (a command of
mine, with its exit), STATED (another's word, or a figure of my own probe that no test holds yet) or UNKNOWN.

## Dec 9, 2026, 2:10 PM MT: the first note (no ride finished yet)

WHAT STANDS ON THIS HEAD
- `tests/lands/la4/probe/read-ride.mjs`: a probe, no test (vitest's include is `tests/**/*.test.ts`, so it is
  not run by `npm test`). It rides one level of Land 4 under the bots' own level ride (`bots/levels-ride.ts`,
  `levelRide`) and writes what the plan's pages can be read against: the bodies by form with their first and
  last wave second, the tougher ones, the attack beats by body and attack, the rider's hits by body and attack,
  the fights with their warning, lock and end, the elites with their slot and wave second, the land's rule,
  the hazards by owner, the cards picked and the first hand. NOT RUN yet. Every figure of it is STATED until a
  test of `tests/lands/la4/` holds it.
- No file of another owner is touched. `src/data/MANIFEST.json` is not moved. No stored ride is moved.

PICKS (each with its plan line)
- P1. The rides' place is `tests/lands/la4/rides/` (the riders builder's word of 1:55 PM: "your own folder by
  --out; nothing under bots/out/"; the lead's order, "no file outside tests/lands/la4/ and
  work/reports/land-4.md"). Reason: the order gives me one folder, and a table beside its tests is found by
  the one who reads the tests.
- P2. The first table is the kept-alive ride of `bots/levels.mjs --land 4` (one seed, four windows), since
  `bots/run.mjs` is refused today for every level of Land 4 but level 5 (MEASURED 1:55 PM: `node bots/run.mjs
  --level LA4.1 --seeds 1` exit 1, "the cells table has no row for land 4, level 1, rider none"; the riders
  builder lifts it on a line of his own and names me his sha). Reason: the order's step 1 asks that each level
  be ridden to its end, and the kept-alive ride is the one that reaches a level's end whatever the model
  holds; the tables "in the form of bots/out/LA1.1.md" follow by `run.mjs --seeds 5` when his sha is merged.
- P3. `expected` is not ridden on Land 4 (the riders builder, 1:55 PM: the campaign begins a land with no gold
  banked, so expected equals none on Lands 2 to 8). It is named NOT RIDDEN AS THE PLAN MEANS HIM in each
  table.

WHAT IS RUNNING
- `nice -n 15 node bots/levels.mjs --land 4 --jobs 4 --out tests/lands/la4/rides/levels-kept-alive.md`, begun
  2:00:28 PM MT, alone on the machine. A first start of 1:57 PM died with exit 143 at 2:00:06 PM (its parent was
  ended from outside; no ride of it is kept).

NOT DONE
- Step 1's tables, step 2's reading, step 3's failing tests, step 4's lines of the parts: all still to come.
