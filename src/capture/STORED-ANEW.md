# What is stored anew in the round after B2: every stored ride and table, its owner and its command

Written Dec 9, 2026, 10:54 PM MT (sandbox clock by `TZ=America/Boise date`: 10:54:06 PM read) by the capture builder (`/root/capture_replay_builder`), on the lead's order cap40 of 10:32 PM MT: "one file in your folder that lists every stored ride and table to be stored anew for the round after B2 (yours, the 23 tables of Land 7, the players ride, the boss rides, the lords fights, the courtier ride), each with its owner and its command; no ride before my word."

NO RIDE IS MADE BEFORE THE LEAD'S WORD. This file is a list and stores nothing.

Read on the tree of 74e6bfdafab7acd7b278b24757d9f4f70a4453c3 (my two commits over the landing builder's join 290c4dcc, taken for B2; data set 1a474400238833f1e5ea1786471bbf928788c09eebbe731d7a65bf08344045d7). The data set the lead names for the round after is 949a2880 (STATED by the keeper's mail of 8:47 PM MT, from the lead's pm162; not on this tree). MEASURED means read or run by me on this tree; STATED means taken from another's file or mail; UNKNOWN is said where I could not tell.

## 1. Mine: the stored rides the checks read (24 files, with their README lines and the config's view lines)

One commit that moves rides alone, as on B2: no code, no expect of a test. Each step alone on the machine. Times MEASURED on 290c4dcc, Dec 9.

| What | Files | Command | Time | Its check after |
|---|---|---|---|---|
| The six rides of `replays/` with `replays/README.md` (the courtier ride among them, row 5) | la1-1-all-seed-0, la1-1-death, la1-1-death-revive, la1-1-none-seed-0, la1-5-all-seed-0, la7-5-all-seed-0 | `node bots/run.mjs --record replays` (tsc and `npm run build` first, 11 s and 17 s) | 614 s | `node tools/determinism.mjs --replays-only --jobs 4` (676 s for the 23 of replays/ and judged/) |
| The judged set: 17 rides of `judged/` with `judged/README.md`, and the lines `units.<id>.views` and `viewsNote` of `config/showcase.json` | the names move with the play: on B2 six went and eight came | `node tools/judged.mjs --set all --tries 20`, with `--jobs 4` where the lead says so (agent/capture-jobs, not landed: the code lies beside the tree) | 1,604 s with jobs 4; about 58 min plain (STATED from the round before) | `node tools/judged.mjs --check` (1,047 s) |
| The measure's own ride of the bodies (the file lies in the bodies builder's folder; I ride it, he measures after) | `src/world/bodies/dev/rides/la1-1-none-seed-20261203-phone-sideways.json` | `node tools/judged.mjs --ride LA1.1 --rider none --window phoneSideways --seed 20261203 --out out/work/<dir>`, then the file copied in | 180 s | the ride's own "checkpoints equal from its file"; then the bodies builder's `tests/world/bodies/ice-phial.test.ts`, red until he measures again |

Afterwards, mine too: the seven units' 37 stills on the head (`node tools/views.mjs <unit> --only <stills> --out <dir>`, 1,018 s) and `node tools/determinism.mjs --stills-only` (196 s).

What moves a name: the one seed of the set stays 20261202; a view that rides apart (the lord's phase, the fusion and the three evolved, the Defeat in a ring, the knight thrown) takes the first seed after it whose ride shows the view, so its file's name may move with the play. Files that name a judged ride by hand and are another owner's (MEASURED by grep): `src/world/bodies/dev/ice-phial.mjs` l.57 to l.66 (it names rides that went on B2: said to the bodies builder at 10:27 PM MT), `boss-flash.mjs` and `crowd-edge.mjs` of the same folder, `src/world/sheets/dev/tells.mjs` l.12, `src/world/marks/dev/status-bar-stretch-sheet.py` l.67, `tests/world/sheets/dev/staged-probe.mjs` l.63, `src/world/bodies/big/dev/elite-held-count.mjs` and `flinch-count.mjs` (in their words of use).

## 2. The lead's six words, each against the tree

| The lead's word | What the tree holds | Owner | Command | Label |
|---|---|---|---|---|
| "yours" | section 1 | the capture builder | section 1 | MEASURED |
| "the 23 tables of Land 7" | `tests/lands/la7/rides/`, 23 files: `LA7.1-met.md` to `LA7.10-met.md` (10), `LA7.1.md` to `LA7.10.md` (10), `LA7-kept-alive.md`, `LA7-rider-none.md`, `LA7-rider-all.md`. All name the data set 0147251edfa0, the one before B2 | the Land 7 team (work/reports/land-7.md; its seat's name UNKNOWN to me) | section 3 | files MEASURED, commands STATED from the tables' own lines and from land-7.md l.1269 to l.1286 |
| "the players ride" | No stored file of that name. The keeper's row O2038 ("the one recording of the player's ride is made anew by the capture builder on my word") says: "Which stored file it is the lead's mail does not name". By `tests/capture/players-ride.test.ts` every file of `replays/` and `judged/` is a player's ride | the capture builder, if it is of section 1 | section 1 | UNKNOWN which file is meant; if it is the rides of replays/ and judged/, it is done by section 1 |
| "the boss rides" | No stored ride lies under `tests/sim/boss/` (MEASURED: `git ls-files tests/sim/boss` holds test files alone). The tests there that read a stored ride read mine (by my list of Dec 9 of the tests that read `replays/` or `judged/`): `warlord-stored-rides`, `marks-in-window.measure`, `runner-wall-what`, `skylord-block-what`. The tests named for rides (`six-rides`, `breaker-ride`, `giant-flanker-ride`, `ring-locks-rides`) have no stored file beside them | the capture builder for the files; the boss builders for what their tests expect of them | section 1 | MEASURED for where the files lie; whether a number in those tests is to be read anew is the boss builders' and UNKNOWN to me |
| "the lords fights" | The stored ride with a lord's fight is `judged/la1-10-all-seed-20261203-ipad.json` (land-1 still3; read by `tests/sim/boss/lords/pikes-what.test.ts`). The lords of lands 2 and 7 stand in tables: `tests/lands/la2/rides/LA2.10-all.md`, `LA2.10-none.md`, `tests/lands/la7/rides/LA7.10.md`, `LA7.10-met.md`. The lead's cap33: "the hashes of the lord fights of lands 1, 2 and 7 will move" with the cure of the helpers' pace (O2434) | the capture builder (the judged ride); the Land 2 and Land 7 teams (the tables) | sections 1 and 3 | MEASURED for the files; which hashes the lords builder holds besides is UNKNOWN to me |
| "the courtier ride" | `replays/la7-5-all-seed-0.json`, read by `tests/bots/courtier-ride.test.ts` | the capture builder records it; the riders builder owns the test | `node bots/run.mjs --record replays` (it is the sixth line of replays/README.md) | MEASURED: recorded so on B2, 46,296 steps, clear at tick 45,529 (replays/README.md l.18) |

## 3. The tables of the lands and of the riders (not mine; commands as their owners wrote them)

Every file below names the data set it was made on, and on this tree every one names 0147251edfa0 or an older set (MEASURED by `rg` over `tests/lands/*/rides` and `bots/out`: 123 of 123 files of the seven lands name 0147251edfa0). Of Land 7's tables the test says (`tests/lands/la7/met.test.ts` l.9 to l.10, STATED): "A table is a READING, made anew when the rules or the data move; no test holds one against the tree"; whether a test of another land holds its tables is UNKNOWN to me (a grep of the lands' tests for `rides/` found no reader but Land 7's writer and words in comments). Whether the tables of lands 2 to 6 and 8 are in the lead's order is the lead's: he named Land 7's.

| Files | Count | Owner | Command | Label |
|---|---|---|---|---|
| `tests/lands/la7/rides/LA7.N-met.md` | 10 | Land 7 team | `LA7_MET=1 npx vitest run tests/lands/la7/met.test.ts` (or `LA7_MET=LA7.3,LA7.10 ...` for the levels named) | STATED by the test's head; time UNKNOWN to me ("minutes" a level) |
| `tests/lands/la7/rides/LA7.N.md` | 10 | Land 7 team | `node bots/run.mjs --level LA7.N --seeds 5 --out tests/lands/la7/rides/LA7.N.md`, N 1 to 10 | STATED (land-7.md l.1285: about 42 min, four side by side) |
| `tests/lands/la7/rides/LA7-kept-alive.md`, `LA7-rider-none.md`, `LA7-rider-all.md` | 3 | Land 7 team | `node bots/levels.mjs --land 7 --windows wide --jobs 4 --out <file>`; with `--rider none --seeds 5` and `--rider all --seeds 5` for the two riders' tables | STATED (land-7.md l.1270 to l.1284: 484 s, 603 s and 1,328 s; the two riders' commands leave with exit 1 where a land is not cleared, as the tool says) |
| `tests/lands/la2/rides/` | 21 (10 `-all`, 10 `-none`, `kept-alive-4-windows.md`) | Land 2 team | UNKNOWN to me (work/reports/land-2.md holds them) | files MEASURED |
| `tests/lands/la3/rides/` | 13 | Land 3 team | UNKNOWN to me (work/reports/land-3.md) | files MEASURED |
| `tests/lands/la4/rides/` | 23 (10 tables, `levels-kept-alive.md`, 12 `read-*.json`) | Land 4 team | `node bots/run.mjs --level LA4.<n> --seeds 5 --out tests/lands/la4/rides/LA4.<n>.md`; `node bots/levels.mjs --land 4 --jobs 4 --out tests/lands/la4/rides/levels-kept-alive.md`; the `read-*.json` UNKNOWN | STATED (land-4.md l.160, with `nice -n 15` before it, and l.166) |
| `tests/lands/la5/rides/` | 21 | Land 5 team | UNKNOWN to me (work/reports/land-5.md) | files MEASURED |
| `tests/lands/la6/rides/` | 11 | Land 6 team | UNKNOWN to me (work/reports/land-6.md) | files MEASURED |
| `tests/lands/la8/rides/` | 11 | Land 8 team | UNKNOWN to me (work/reports/land-8.md) | files MEASURED |
| `bots/out/LA1.1.md` (data 0147251edfa0) | 1 | the riders builder | `node bots/run.mjs --level LA1.1 --seeds 20 --out bots/out/LA1.1.md` | STATED (riders_builder.md l.766, "from my notes") |
| `bots/out/levels.md`, `bots/out/held.md` (both name the data set facc23d8644e, an older one) | 2 | the riders builder | `node bots/levels.mjs` with no word (80 levels, 4 windows); `node bots/levels.mjs --holds status` | STATED (bots/README.md l.50, l.67) |

## 4. Other files that name a data set and are no ride of the checks (named so that none is forgotten; all another owner's)

- `bots/records/campaign-la1-0d23a57c-2026-12-07.json` (data 0d23a57c1cc6): a dated record of the riders builder's campaign; whether a record is ever made anew is his. UNKNOWN.
- `assets-src/mount-destrier/proof/halt-gallop-halt.json` and `assets-src/body-la1-siege-breaker-ogre/proof/stun-strip.json`: measures of the painters that name the set they were made on. Owner and command UNKNOWN to me.
- `tools/GATE-2.md`, `bots/README.md`, `src/sim/contract/README.md`, `src/sim/loop/README.md`: words that name a set; "the owners of the texts that name the old set renew them" (the keeper's row O2109, the lead's mail of 11:31 AM MT, Dec 8, STATED).
- `src/data/MANIFEST.json` names the set itself and is the data builder's.

## 5. The order I would ride mine in, and what I need said

1. The head by its 40 letters, with the data set that stands on it; I check its ancestry and read the disk (floor 1,200 MB) before the checkout.
2. tsc, the build, the six of replays/, the judged set, the dev ride, each ride twice, the check of the views: about 75 min with jobs 4 for the set, about 110 min plain (STATED from tonight's times).
3. Named in my hand-in: what moved, by file; the names that went and came; the seeds of the views that ride apart; another owner's file that names a ride which is gone.
4. Owed with the same round and waiting on the lead's word: O2408 (a save whose ride has brought a first mutation, stored; the still of the Stable with a mount shown), O2409 (a ride left midway by Save and leave, stored; the still of Main's Resume card), the ride of LA7 level 3 with its loan on the first hand for the core math builder.
