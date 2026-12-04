# The Phase 2 gate: what each line reads, and from whom

`npm run gate -- --phase 2` (`tools/gate.mjs`; the readers are `tools/lib/gate2.mjs`, their tests
`tests/tools/gate2.test.ts`). The lines are the lead's ruling of Dec 3, 2026, 12:27 AM MT, on
`kit/08-BUILD-ORDER.md` l.120 and the table of `kit/07-QUALITY-BAR.md` l.33 to l.47.

A line reads one of:

| Word | Meaning | Red |
|---|---|---|
| PASS | proven on this build | no |
| FAIL | the proof exists and says no | yes |
| NOT GREEN | the proof is built and was not made on this build: the line names the command to run | yes |
| NOT CHECKED | M1 alone: this clone could not check the approved pictures | yes |
| NOT BUILT | the proof does not exist yet; the line opens with `not built` and names its owner | yes |
| NOT DUE | a later phase owns the proof (one line today: the seam of the stores' captures, Phase 6) | no |

The exit code is 0 only when no line is red. The last line counts the red lines and names each by its kind.
The log is `out/work/gate/phase-2.log`, the record `out/work/gate/phase-2.json`.

No number of the game is typed in the gate: the caps, the levels, the lands, the cues, the seams, the names of
the packs' tests, the windows and the units are read from `src/data/`, `game-plan/` and `config/showcase.json`
when the gate runs.

## What an owner does to turn a line green

Every seam below is a PICK of the tools agent (the kit names the measure and its evidence, not the way a tool
finds it). Each is marked `PICK` with its plan line at its reader in `tools/lib/gate2.mjs`. An owner who wants
another seam says so by mail; the reader is a few lines.

| Line | Owner | What the gate runs or reads | What the owner brings |
|---|---|---|---|
| M1 | everyone | `npm run build`, then `npm test` with vitest's JSON report beside the usual print (`out/work/gate/phase-2-tests.json`) | green tests. The report is where M7, M8, M9, M11, M12 and M13 find their tests by name; the tests that did not run are named in the log |
| M2 | the parts register (R1) | runs `npm run parts -- --check` (while `package.json` has no script: `node pipeline/parts.mjs --check`); reads `parts/PARTS.json` (`paths.parts`) and `out/work/parts/check.json` | the register as a list or `{ parts }`, each part with `id`, `kind`, `unit`, `state` and the field `hash` (a part that names a `file` carries its hash); the record `{ register: { total, byKind }, data: { total, byKind }, missing, extra, gone, badState }`. PASS: exit 0, the register counted here equals `data` in total and by kind, the lists `missing`, `extra` and `badState` empty, no part twice. A part is its kind and its id. A line with `gone: true` is kept by the register's rule 2 (nothing is removed), is counted apart and fails nothing; the record's list `gone` is as long as the lines so marked. The states are counted and shown and fail nothing: a part built by then is built, and passes (the manager, Dec 3, 2026, 1:16 AM MT, BUILD-19, D) |
| M3 | the lead | as at Phase 0 and 1 | nothing new |
| M4 | the capture (I), the riders (H1) for the replays | runs `npm run replay` (`--twice --all-rates`) and `npm run determinism`, as at Phase 1 | every committed replay made on the data set of `src/data/MANIFEST.json`; the three rates in the replay record |
| M5 | the riders (H) | as at Phase 1: one level, LA1.1 (kit/07 l.37: every level is Phase 5) | nothing new |
| M6 | the scene (F) for the test scene; the riders (H2) for the rows | the test scene as before, and the field `caps` of every riders' record of this run (`out/work/bots/<level>/run.json`, `out/work/bots/levels.json`) | `caps: [{ row, kind, highest, cap, level }]` with `row` one of `computer`, `ipad`, `phone` and `kind` `ordinary` or `event`. PASS: each of the six measured, `cap` equal to the setting `cap_<row>` or `cap_event_<row>` of `src/data/settings.json`, `highest` at or under it |
| M7 | the screens (G1); the lead's machine for `uharfbuzz` | the tests of `npm test` with a title that begins `M7:` (the test's own or a describe above it), and the lines they print that begin `M7: `. Then the plan's check of record, `python3 -m dk.tests.check_text_real`, on a copy laid from the commit under `out/work/gate/m7/` (`git archive HEAD` of what the check's head says it needs: `research/round7/compose/dk`, `styles.json`, the two fonts, `game-plan/`): nothing is written in `research/`, which is not the build's to edit | tests so titled, and one printed line with the counts the kit asks (keys drawn, not in the text file, do not fit). Green tests with no count line read FAIL: the gate derives no count itself. The check must exit 0 (python needs `uharfbuzz`). The line then says two things, and neither fails it: the fresh report against the build's kept one, `work/gate/m7-check_text_real_output.txt`; and how the plan's kept one (`research/round7/compose/list/check_text_real_output.txt` of the commit) differs from the fresh one. The gate writes no tracked folder: the build's kept report is renewed by the copy the line names (`cp out/work/gate/m7/research/round7/compose/list/check_text_real_output.txt work/gate/m7-check_text_real_output.txt`) and a commit. The check's second file, `check_text_diff.md`, carries a clock and a machine's path and is kept by nobody |
| M8 | the screens (G1) | the same with `M8:` | the same: the count of touch things tested in each shape and the count that miss |
| M9 | the enemies (D1), with the bosses (J); the data (DV) for the list | the same with `M9:`, and `pipeline/GROUND-MARKS.tsv`: the count of its rows (a row a card) whose cell `mark` is not the one word `none`, and of those where it is | tests so titled, and a printed line an owner: it begins `M9: ` and gives the two counts of the cards that owner's tests play by two phrases, each followed by a whole number: `with a ground mark <n>` and `without <n>` (as `M9: enemies' hands: with a ground mark 17 (the plan's 17), without 13 (the plan's 13); ...`). The gate sums the lines; the two sums must be the list's two counts, no more and no less; the list in the tree. No list, a printed line with no such pair, or sums that are not the list's read FAIL. The gate's line shows the list by its column `set` |
| M10 | the sound events (S1), the riders (H2) | the fields `cues` and `cuesOutside` of `out/work/bots/levels.json` (the record of `npm run levels`, run by the gate) against `cueOrder` of `src/data/sound.json` | `cues: { <cue id>: <count> }` across the rides of the levels, `cuesOutside: [<id>]`. PASS: at least one cue of the list fired and none fired that the list does not name. The cues not reached are named in the log and fail nothing; a missing sound file holds nothing (kit/08 l.117) |
| M11 | the saves and the export code (V1) | the tests of `npm test` with a title that begins `M11:` | tests so titled (no count line asked) |
| M12.1 to M12.n | see `tools/store-seams.tsv` | one line a seam of `game-plan/STORES.md`, section 4, in the plan's order. A seam's proofs are the tests of `npm test` titled `M12.<n>:` and every row of its number in `tools/store-seams.tsv` that names a proof: a file that must exist, a command that must exit 0 (`hostcheck`, or the words `node <file> ...`, each run once on the fresh `dist/`), or another line of the gate. Each must hold. No proof reads `none`, NOT BUILT; so does a command whose file is not in the tree | a test titled `M12.<n>: ...`, or a mail to the tools agent with the proof's path or command for the ledger. A row whose `opens` no longer matches the plan's line fails its seam |
| M13 | the store seams and the packs (K1), tools for the command | the names of the tests `game-plan/PACKS.md`, section 12, gives in its table. The one section 2 gives to the showcase build is looked for in `npm test`; every other in the record `out/work/packs/packs.json` of `npm run packs` (`tools/packs.mjs`) | tests under `tests/packs/` whose title holds the plan's name as a whole word (a renamed test keeps the plan's name beside its own). `npm run packs` spawns the owner's builder (`node src/packs/build/build.mjs --packs on --out out/work/packs/dist`) and runs `tests/packs/` with `DK_PACKS=on` and `DK_PACKS_DIST` set; in `npm test` the part of a test that reads the proof build skips itself |
| M15 | everyone | as at Phase 0 and 1 | nothing new |
| LEVELS | the riders (H2) | runs `npm run levels -- --out out/work/bots/levels.md` (the riders' `bots/levels.mjs`; the table of the run goes to `out/work/`, never onto the committed one); reads `out/work/bots/levels.json` and the committed table `bots/out/levels.md` (`git show HEAD:`) | the record `{ commit, levels: [{ level, end, ownEnd, named, throws, error, others }], cues, cuesOutside, caps, rides }`, one line a level; the table with the columns `Level` and `The end`, one row a level, the cell beginning `the level's own`, `another end` or `not built`. PASS: the record of this commit; every level of `src/data/levels.json` in the record and in the committed table; each ridden to the level's own end, or ended another way and named (counted and named in the line, not red); the committed line of each level of the same kind as this run's. Red: a level missing, a ride that throws (`not built`), an end with no name, a committed table that is not this tree's. The riders' exit 1 for a named other end is not this line's red |
| WALK | the capture (I1) | reads `out/work/walk/walk.json`; never opens a browser itself | `node tools/walk.mjs` writing `{ dist: { files, bytes, sha256 }, stills: [{ screen, window, still }] }` (one still or more a screen and window; a still's path is the repo's or stands under the record's folder): every folder of `src/ui/layouts/` in every window of the config for whose family the folder holds a layout (a file that ends `_<family>.json` or `_<family>_t<pct>.json`, the family as the record's `windows` names it). A screen and window with no such layout is not owed only by its row in `tools/walk-not-owed.tsv` (screen, window, how long the row stands, its ground; the manager's BUILD-33A, 6 (d)): it is named in the line by how long it stands and counted apart. A pair with no layout and no row with a ground reads FAIL, named: the rule alone excuses nothing, and the manager is told when the list grows. A row whose pair holds a layout now is named as past and excuses nothing, on the built site (`dist` as `tools/lib/dist-sum.mjs` sums it). A record of another build reads NOT GREEN |
| PLAY | the capture (I) | reads `out/work/playproof/phase-2.json`, as at Phase 1; a call never answered fails it. With `--play-record <file>` it reads that file in its place, a record played on another machine: the record's dist sum must equal the fresh build's all the same, and its stills are said as kept where it was played and not looked for here; a record of the play proof's gate of another phase is said in the line (the same pairs by the same play) | `node tools/playproof.mjs --gate 2` |
| LANDS | not named by a file; the tools agent's pick is the capture's play proof with the saves (V1) | reads `out/work/playproof/lands.json` | `node tools/playproof.mjs --lands` writing `{ dist, lands: [{ land, level, end, passed }] }`: one whole ride in each land of the data, from the save that opens everything |
| JUDGED | the lead (the list), the builders of each unit (the views), the riders and the capture (the replays) | `## Judged list` of `kit/PROGRESS.md`, and `units.<id>.views` of `config/showcase.json` for every unit but `film` | the list written; each view with a whole `seed`, a `level` of the data (its id, `LA1.1`; `npm run gate` and every command that validates the config hold it against `src/data/levels.json`), a `second` of zero or more and a `window` of the config; its replay (its own `replay`, else the committed replay of its seed and level) among the committed replays (`committedReplays` of `tools/lib/replay-run.mjs`: `replays/`, and `judged/` once that list holds it) and passing M4 |
| MARKS | the painter of the part a faulted file lies in; the packs' keeper (Q1) for a file that ships | runs `npm run marks` and reads its exit code, its last line and `out/work/marks/marks.json` | `tools/marks.mjs`: rules 1 to 4 of its head; a fault is named with its file |
| FLOOR | the marks' painter (Q6) | while `src/world/marks/dev/screens.json` exists: runs `npm run mark-floor -- --check` and reads `out/work/mark-floor/check.json` | `tools/mark-floor.mjs`: the plan's contrast screen (`game-plan/GAME-PLAN-settings.md`, `Paint dimensions and checks`) on a pair of stills a land, `{ "screens": [ { "land", "marked", "bare", "palette"?, "edge"?, "made"? } ] }`. NOT BUILT: no list. NOT GREEN: a still is not there (the line names the words that make it). FAIL: a pair under the plan's numbers, a land twice, a pair that cannot be read. PASS: every pair of the list measured and passed, and every land the plan asks the screen on is in the list. While one is not, and nothing else is red, the line reads NOT BUILT for that land by name (the lead, Dec 3, 2026, 4:49 AM MT) |

## Beside the gate

- `npm run packs` is `node tools/packs.mjs` (no script in `package.json` yet). It says `packs: NOT BUILT` and
  exits 1 while `src/packs/build/build.mjs` or `tests/packs/*.test.ts` is missing.
- `pipeline/KNOWN-ITEMS.tsv` is laid by `node tools/known-items.mjs` from `research/round7/compose/KNOWN.tsv`,
  one line a row, each `logged` with the reason `open`; `--check` holds the two against each other. M14 is
  Phase 4 and is no line of this gate.
- `tests/tools/replays-dataset.test.ts` fails in `npm test` when a committed replay was made on another data
  set than `src/data/MANIFEST.json`, so M4 cannot go red unseen.
- The helper commands (kit/08 l.96): `probe` (the measurement page for real phones, kit/05 l.136), `compare`,
  `measure`, `crops`, `sheet`, `seq`, `pack` (the reviewers' pack) under `tools/`; `art` is the painters' sheet
  packer (`pipeline/art/pack.mjs`), `levels` the riders' ride of every level. `audiomap`, `cut` and `mix` are
  the film's and wait for its phase.
- `npm run marks` (`tools/marks.mjs`) reads the content credentials of the kept originals (PNG, JPEG, WebP),
  asks each block whether it is whole, is its file's and is signed under the certificate it carries
  (`tools/lib/c2pa-proof.mjs`; no root is held, so who holds the certificate is not checked), and traces every
  file under `public/assets/` to its marked original (a typeface a part keeps is asked for no block, and is
  held to its row, its pack's sha256 and its why-line); a picture that ships from `public/` outside
  `public/assets/` or from `src/` fails by name. It is the gate's line MARKS since the first pack landed on
  main (d8ad8b5b; the lead, Dec 3, 2026, 2:13 AM MT).
