# Land 3 (Blighted Mire): the team's notes

The team of Land 3 is the agent /root/boss_roles_builder (woken as such by the lead's mail of 1:51 PM MT,
Dec 9, 2026). Its line: agent/land-3. Newest on top. A figure is MEASURED where a named command or test
gave it, STATED where a probe of mine gave it (no probe is committed), UNKNOWN where nothing did.

## LAND-3 r1: the rides of the ten levels (2:44 PM MT, Dec 9, 2026)

The tree: main 988badfcc1f3260a6bc346f61221a67cef699955 with the riders' head
80837e566f20bf26ff07136bce843b9247b104b7 merged under this line (bots/ and tests/bots/ alone, by the riders
builder's mail of 2:21 PM; it is not on main yet: the lead lands it). No src file is touched by this line.

### What was ridden, and how (MEASURED: the commands' own exits and tables)

- Ten tables in the form of bots/out/LA1.1.md, one a level: `node bots/run.mjs --level LA3.<n> --seeds 5 --rider none --out tests/lands/la3/rides/LA3.<n>.md`, n = 1 to 10, two commands side by side, each niced (nice -n 15). Began 2:23:17 PM, the last ended 2:42:32 PM. Every command: exit 0, "bots: PASS 5 of 5 rides reached an end without error". Every table's replay of seed 0, played again from its file: equal at every checkpoint and at the end. Data 0147251edfa00ea45c7914f4270b10c3afccd85b8761c5821986d469b2a330ef, build 37bf23c527 (the merge; tables 1 to 9) and cb3c3008a2 (table 10 ended after my first commit; the same src and bots).
- One table of the kept-alive test rider, seed 0, the ten levels, the wide window: `node bots/levels.mjs --land 3 --windows wide --jobs 1`, began 1:54:13 PM, exit 0 at 2:08:15 PM, on main 988badfc BEFORE the riders' head was merged. Its head line reads "The tree holds main fe55e8f6": that is my clone's stale origin/main ref of that hour (mended at 2:22 PM by git update-ref, the riders builder's word), not the tree; its "build 988badfcc1" is the tree. It is ridden again over this line's head after the rider `all` (queued) and the file then replaced.
- I WORKED BESIDE THESE RIDES (probes, vitest of my folder, tsc): the tables are rides of fixed seeds and do not move by it, but every wall time above is that of a loaded machine and is no measure of speed.
- Free disk: 6,830 MB at 2:42 PM.

### The land's table: the rider `none`, 5 seeds a level (from the ten tables)

| Level | Ends (none, 5 seeds) | Health lost a minute (band 25 to 40%) | Worst minute (band 60 to 90%) | Defeats by minute of the wave clock | First card | Fights won (all 5 runs) | Elites killed a run (median) | Most alive | Replay of seed 0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA3.1 | clear 2, death 3 | 29.6% met | 57.0% at the edge | 2:00 to 3:00: 2; 3:00 to 4:00: 1 | 29.8 s | 4 | 0 | 165 | equal, 113 of 113 |
| LA3.2 | clear 3, death 2 | 17.1% at the edge | 70.5% met | 9:00 to 10:00: 2 | 30.3 s | 8 | 4 | 204 | equal, 113 of 113 |
| LA3.3 | death 5 | 58.5% not met | 84.6% met | 1:00 to 2:00: 3; 2:00 to 3:00: 1; 3:00 fight: 1 | 38.8 s | 0 | 0 | 75 | equal, 48 of 48 |
| LA3.4 | death 4, clear 1 | 32.8% met | 62.1% met | 3:00 fight: 2; 3:00 to 4:00: 1; 5:00 to 6:00: 1 | 25.1 s | 4 | 1 | 163 | equal, 41 of 41 |
| LA3.5 | death 5 | 37.9% met | 83.0% met | 2:00 to 3:00: 2; 3:00 to 4:00: 1; 4:00 to 5:00: 1; 5:00 to 6:00: 1 | 37.6 s | 3 | 0 | 158 | equal, 68 of 68 |
| LA3.6 | death 5 | 43.1% at the edge | 85.2% met | 1:00 to 2:00: 1; 2:00 to 3:00: 1; 3:00 fight: 2; 4:00 to 5:00: 1 | 59.8 s | 1 | 0 | 159 | equal, 53 of 53 |
| LA3.7 | death 5 | 32.7% met | 60.5% met | 3:00 fight: 2; 4:00 to 5:00: 2; 6:00 to 7:00: 1 | 29.1 s | 3 | 1 | 112 | equal, 76 of 76 |
| LA3.8 | death 5 | 38.9% met | 62.1% met | 1:00 to 2:00: 1; 3:00 fight: 3; 3:00 to 4:00: 1 | 32.9 s | 0 | 0 | 163 | equal, 45 of 45 |
| LA3.9 | death 5 | 42.3% at the edge | 70.7% met | 2:00 to 3:00: 3; 3:00 fight: 1; 3:00 to 4:00: 1 | 34.3 s | 0 | 0 | 113 | equal, 43 of 43 |
| LA3.10 | death 5 | 35.1% met | 72.4% met | 2:00 to 3:00: 1; 4:00 to 5:00: 1; 5:00 fight: 3 | 40 s | 0 | 0 | 143 | equal, 55 of 55 |

Read with the riders builder's words (his mail of 1:55 PM): on Lands 2 to 8 the rider `expected` of both
commands is today the rider `none`, a knight with no bought rank: THE EXPECTED RIDER IS NOT RIDDEN AS THE
PLAN MEANS HIM, and no band of BALANCE.md l.45 to l.50 is read against these clears. The test rider is blind
to a wind-up with no mark and is hurt by his own steering in a Marksman's fight (the Fen Hydra-Spawn of
LA3.3, LA3.6, LA3.8 and LA3.9): the tables' own heads say so.

What the table shows all the same:

- Every level of Land 3 loads and is ridden; no ride threw (50 of 50 ended by a route of the game: 6 clears, 44 defeats).
- The rider `none` reaches a level's own end on levels 1, 2 and 4 only (2, 3 and 1 of 5). On levels 3 and 5 to 10 no ride of his reaches the end; on levels 3, 8, 9 and 10 none wins a fight; the lord is met by none of them (LA3.10: 3 of 5 fall in the first fight at 5:00).
- Health lost a minute is inside its band (25 to 40%) or at its edge on nine levels of ten. The one "not met" is LA3.3 (58.5%), and 3 of its 5 defeats fall in the minute 1:00 to 2:00, the Sapper's lesson: finding F1 below.

### The kept-alive test rider, seed 0 (he cannot fall: a level ridden to its own end)

| Level | The end | Waves met | Elites met | Giants | Boss | Lord | Fights won | Throws | Most alive |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LA3.1 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | 120 |
| LA3.2 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | met | met | none in the level | 2 of 2 | 0 | 152 |
| LA3.3 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 138 |
| LA3.4 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | met | met, 2 of 2 | none in the level | 3 of 3 | 0 | 169 |
| LA3.5 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 136 |
| LA3.6 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 175 |
| LA3.7 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 2 of 3 | 0 | 174 |
| LA3.8 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 165 |
| LA3.9 | the level's own: clear at 10:00 | 10 of 10 | 5 of 5 | none in the level | met, 3 of 3 | none in the level | 3 of 3 | 0 | 144 |
| LA3.10 | the level's own: clear at 15:00 | 15 of 15 | 5 of 5 | none in the level | met, 2 of 2 | met | 3 of 3 | 0 | 150 |

10 of 10 levels reach their own end, 0 throw. The one fight not won: LA3.7, 2 of 3: the Toadback Smuggler
rode out (`bossEscaped`), the known kind (a Runner that rides out ends its fight with no kill).

### F1, a finding of the rides (no line of the plan is broken; it reaches every land's level 3)

LA3.3, the minute 1:00 to 2:00 (the lesson of the Sapper, here the Bloat Corpse): the five rides of the rider
`none` lose 429.0 health in it (MEASURED, the table's "What the riders lose health to": the touch of the
Bloat Corpse 37 hits, 223.6; Lit Fuse 3 hits, 72.5) and 3 of the 5 fall in it. Why (STATED, my probe that
plays seed 1's replay again): in the 45 s from 1:00, 150 Bloat Corpses arrive of 368 arrivals of the whole
ride; 38 fall with a kill event and 102 leave with none (their own blasts and the Dead Fuse chains); 10 to 16
stand at a time and the field holds 19 to 25 bodies in all. Each chain empties the field under its minimum,
the top-up fills a quarter of the shortfall a second (BALANCE.md l.289, `topup_share_per_s`), and the lesson's
profile gives 60 of 100 arrivals to the Sapper (BALANCE.md l.208): about three Sappers a second where the
flow alone would bring about one a second of every role. Every rule in it is the plan's own.
PICK (rule 24: it reaches beyond my piece, so it goes to the lead with my pick): no test (no line to hold it
to), a row to the keeper of what is owed for the play review; the lever, if Brandon wants one, is the plan's
(a share or a cap of the lesson's minute), never a number tuned in the build.

### Runs thrown away (the lead's rule: named with both times)

- `node bots/levels.mjs --land 3` with the riders none and all: began 2:11:50 PM, killed by me at 2:22:02 PM unfinished (the riders' head had come at 2:21 PM and I took the LA1.1 form; the rider `all` is queued again in the levels form).
- Two starts of the queue at 2:22:42 PM and 2:22:58 PM, killed within seconds (the first would have printed the stale main fe55e8f6 in every head; in the second a stray xargs doubled the processes). The clean start: 2:23:17 PM.

### Not ridden

- The rider `all` (bots/levels.mjs --rider all --seeds 5): riding now, began 2:42:32 PM; its table comes with r2.
- The rider `expected`: NOT RIDDEN AS THE PLAN MEANS HIM (above). The campaign of the land (level after level with what a clear buys): not ridden. bots/run.mjs with the rider all: not ridden.
- The whole `npm test`: not run (the lead's T51). `npm run build`: not run for r1 (this line holds tests/ and work/ files alone).

### My clone, said once

- The sparse checkout no longer holds assets-src (`!/assets-src/`, to free 5.7 GB; nothing fetched or deleted of git's own). So `tsc --noEmit` in my clone prints 76 lines, every one of tests/world/effects/* reading a json of assets-src or following from it, none of tests/lands/, bots/ or src/ (MEASURED 2:35 PM, beside the rides). A fresh clone holds the folder.
- A fault of mine: my first two mails of this task (to the lead and to the riders builder) were stamped 1:58 PM and 2:00 PM with no clock read; the machine read 1:53 to 1:54 PM. Every time in this file is from a clock read.

### Picks of r1

- PICK (the riders builder's count, his mail of 1:55 PM): 5 seeds a level for a first table.
- PICK (the lead's order, "your own folder"): the tables lie in tests/lands/la3/rides/, a folder of data beside the tests; nothing under bots/out/, no stored ride moved, no MANIFEST moved.
- PICK (no line of the plan): the kept-alive table is kept beside the plan's riders' tables because it alone shows each level to its own end; it is a test rider's and no reading of balance.
