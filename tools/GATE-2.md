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
| M2 | the parts register (R1) | runs `npm run parts -- --check` (while `package.json` has no script: `node pipeline/parts.mjs --check`); reads `parts/PARTS.json` (`paths.parts`) and `out/work/parts/check.json` | the register as a list or `{ parts }`, each part with `id`, `kind`, `unit`, `state` and the field `hash` (a part that names a `file` carries its hash); the record `{ register: { total, byKind }, data: { total, byKind }, missing, extra, gone, badState }`. PASS: exit 0, the register counted here equals `data` in total and by kind, the four lists empty, every part `stand-in` (kit/08 l.109) |
| M3 | the lead | as at Phase 0 and 1 | nothing new |
| M4 | the capture (I), the riders (H1) for the replays | runs `npm run replay` (`--twice --all-rates`) and `npm run determinism`, as at Phase 1 | every committed replay made on the data set of `src/data/MANIFEST.json`; the three rates in the replay record |
| M5 | the riders (H) | as at Phase 1: one level, LA1.1 (kit/07 l.37: every level is Phase 5) | nothing new |
| M6 | the scene (F) for the test scene; the riders (H2) for the rows | the test scene as before, and the field `caps` of every riders' record of this run (`out/work/bots/<level>/run.json`, `out/work/bots/probe.json`) | `caps: [{ row, kind, highest, cap, level }]` with `row` one of `computer`, `ipad`, `phone` and `kind` `ordinary` or `event`. PASS: each of the six measured, `cap` equal to the setting `cap_<row>` or `cap_event_<row>` of `src/data/settings.json`, `highest` at or under it |
| M7 | the screens (G1) | the tests of `npm test` with a title that begins `M7:` (the test's own or a describe above it), and the lines they print that begin `M7: ` | tests so titled, and one printed line with the counts the kit asks (keys drawn, not in the text file, do not fit). Green tests with no count line read FAIL: the gate derives no count itself |
| M8 | the screens (G1) | the same with `M8:` | the same: the count of touch things tested in each shape and the count that miss |
| M9 | the enemies (D1), with the bosses (J) | the same with `M9:` | the same: the count of cards with a ground mark and without, each beside the plan's |
| M10 | the sound events (S1), the riders (H2) | the field `cues` of `out/work/bots/probe.json` against `cueOrder` of `src/data/sound.json` | `cues: { <cue id>: <count> }` across the probe's rides. PASS: at least one cue of the list fired and none fired that the list does not name. The cues not reached are named in the log and fail nothing; a missing sound file holds nothing (kit/08 l.117) |
| M11 | the saves and the export code (V1) | the tests of `npm test` with a title that begins `M11:` | tests so titled (no count line asked) |
| M12.1 to M12.n | see `tools/store-seams.tsv` | one line a seam of `game-plan/STORES.md`, section 4, in the plan's order. A seam's proof is, first, the tests of `npm test` titled `M12.<n>:`; else its row of `tools/store-seams.tsv` (a file that must exist, the command `hostcheck`, which the gate runs on the fresh `dist/`, or another line of the gate); else `none` | a test titled `M12.<n>: ...`, or a mail to the tools agent with the proof's path for the ledger. A row whose `opens` no longer matches the plan's line fails its seam |
| M13 | the store seams and the packs (K1), tools for the command | the names of the tests `game-plan/PACKS.md`, section 12, gives in its table. The one section 2 gives to the showcase build is looked for in `npm test`; every other in the record `out/work/packs/packs.json` of `npm run packs` (`tools/packs.mjs`) | tests under `tests/packs/` whose title holds the plan's name as a whole word (a renamed test keeps the plan's name beside its own). `npm run packs` spawns the owner's builder (`node src/packs/build/build.mjs --packs on --out out/work/packs/dist`) and runs `tests/packs/` with `DK_PACKS=on` and `DK_PACKS_DIST` set; in `npm test` the part of a test that reads the proof build skips itself |
| M15 | everyone | as at Phase 0 and 1 | nothing new |
| PROBE | the riders (H2) | runs the riders' `node bots/probe.mjs` (by `npm run probe` where that script is this file) once it is in the tree; reads `out/work/bots/probe.json` | `{ commit, levels: [{ level, end, error }], cues: { id: count }, caps: [{ row, kind, highest, cap, level }] }`, a `highest` of null read as not measured: each level of `src/data/levels.json` (`LA1.1` to the last) ridden once by the headless rules. PASS: exit 0, the record of this commit, every level with an end and no error |
| WALK | the capture (I1) | reads `out/work/walk/walk.json`; never opens a browser itself | `node tools/walk.mjs` writing `{ dist: { files, bytes, sha256 }, stills: [{ screen, window, still }] }` (one still or more a screen and window; a still's path is the repo's or stands under the record's folder): every folder of `src/ui/layouts/` in every window of the config, on the built site (`dist` as `tools/lib/dist-sum.mjs` sums it). A record of another build reads NOT GREEN |
| PLAY | the capture (I) | reads `out/work/playproof/phase-2.json`, as at Phase 1; a call never answered fails it | `node tools/playproof.mjs --gate 2` (its `GATE_PHASES` holds `1` alone today) |
| LANDS | not named by a file; the tools agent's pick is the capture's play proof with the saves (V1) | reads `out/work/playproof/lands.json` | `node tools/playproof.mjs --lands` writing `{ dist, lands: [{ land, level, end, passed }] }`: one whole ride in each land of the data, from the save that opens everything |
| JUDGED | the lead (the list), the builders of each unit (the views), the riders (the replays) | `## Judged list` of `kit/PROGRESS.md`, and `units.<id>.views` of `config/showcase.json` for every unit but `film` | the list written; each view with a whole `seed`, a `level` of the data, a `second` of zero or more and a `window` of the config; its replay (its own `replay`, else the committed replay of its seed and level) committed and passing M4 |

## Beside the gate

- `npm run packs` is `node tools/packs.mjs` (no script in `package.json` yet). It says `packs: NOT BUILT` and
  exits 1 while `src/packs/build/build.mjs` or `tests/packs/*.test.ts` is missing.
- `pipeline/KNOWN-ITEMS.tsv` is laid by `node tools/known-items.mjs` from `research/round7/compose/KNOWN.tsv`,
  one line a row, each `logged` with the reason `open`; `--check` holds the two against each other. M14 is
  Phase 4 and is no line of this gate.
- `tests/tools/replays-dataset.test.ts` fails in `npm test` when a committed replay was made on another data
  set than `src/data/MANIFEST.json`, so M4 cannot go red unseen.
- The helper commands `probe`, `compare` and `measure` (kit/08 l.96): `tools/probe.mjs`, `tools/compare.mjs`,
  `tools/measure.mjs`. `audiomap`, `cut` and `mix` are the film's and wait for its phase.
