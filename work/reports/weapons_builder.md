## THE CLAUSES OF src/sim/weapons/index.ts, shapes.ts AND registry.ts HELD BY NO TEST SEEN, EACH HELD NOW (one new test file, no file of src; my pick by rule 24 (6))

Written at 22:05:52 MT, Dec 11, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED. No file of src is changed, so no stored ride moves (STATED: tests alone; `git hash-object` of index.ts 6df2ed1bb63308d6cc038161cad0b03e4ee21fb1, shapes.ts e8b00d799b73b987684eb7bab72ce4aa8f0b2d52, registry.ts d89327371981e1d1716a3815cf05ae7ee4d1c435, each = the blob of 2a58c60d).

- THE HEAD: this commit, on agent/weapons-o3162, over 2a58c60decfca125d0e569bbd9b04603326c4273 (the clauses of the_wild_hunt.ts, wb88). It stands on main 57b00891ece29f0883179de1aeb3f2093a1a3a6c; the mains of today, c8fa7029d88c70e47457b27133c6221084672c38 and e6621f0f, are NOT laid under it (nothing of them fetched: the prober's word of 8:46 PM).
- THE FILE: tests/sim/weapons/index_clauses.test.ts, new, 15 tests, 295 lines. No file of src is touched. `FILE_MS` 120,000; every bed at view 1 by name (`BED_VIEW`: through weaponFixture, and by name in `fresh`); every loop is a count of ticks or of a list, or a wait under the helper's bound (`runWhile`); no number of the game typed.
- THE ROW: none of the keeper's list; my own pick: the three files of src/sim/weapons that no clauses file named (the helper holds recipes.ts, stats.ts, shape_hits.ts and the eight it listed; plan_words.ts has nothing to cut).
- EVERY RESULT BELOW IS ON MY OWN LIST of 6 lines (`git sparse-checkout list`, md5 b9316288d33f9c177afb43134100c8e7), NOT on the common 12.

THE PROBE (STATED: a builder's own probe, /tmp/reads/fr/mut4.py; a file cut by hand one place at a time and put back after each; one test file a vitest call, alone on the seat and niced, df read before each; the prober's words of 8:56 PM and 9:57 PM). 55 baselines, each alone, all green before any cut.
- shapes.ts, leg sh1, 20:58:59 to 21:01:45, 10 cuts of l.7 to l.19 against 24 files: 10 red, 0 green (by greatsword_clauses, frost_horn_clauses, spiked_flail_clauses). Nothing to hold.
- registry.ts, leg rg1, 21:04:01 to 21:04:11, 4 cuts of l.51 and l.56: 4 red, all by registry.test.ts. Nothing to hold.
- index.ts, 41 cuts of l.13 to l.91:
  - Leg ix1, 21:04:18 to 21:47:09, 40 cuts against 30 files of tests/sim/weapons, the next file only while the cut was green: 21 red, 19 green.
  - Leg ix2, 21:48:22 to 21:56:18, the 19 against 11 files more (7 of tests/sim/weapons; and, read and run and not touched, tests/sim/contract/weapons-end-dots.test.ts, tests/sim/contract/revision1.test.ts, tests/sim/boss/freeze.test.ts, tests/sim/boss/lords/gate-dots.test.ts): 4 red (spiked_flail.test.ts cuts 4 and 5; part_smite.test.ts cut 19; longbow_chill_note.test.ts cut 21), 15 green.
  - Leg ix4, 22:00:54 to 22:03:06, one cut more (40: l.62 `} finally {` to a catch that throws again and a block after it) against 37 files of tests/sim/weapons: green.
  - Leg ix3, 22:00:05 to 22:00:44, the 15 and cut 40 against this file alone: 14 red, 2 green. The test bodies did not change after it (comment lines and one title did; the file was then measured again, below).
  - So of 41: 25 held by files that stood, 14 held by this file, 2 of the same outcome (AI7).
- NOT RUN against any cut: whole_run.test.ts, the *.real.test.ts files, made_7e_grid.test.ts, burrower_loop.test.ts, steel_pulse_loop.test.ts (rides of the real loop), tests/sim/integration/stub-beside-real.test.ts, tests/sim/rider/carry.test.ts, and every file not named above. A cut called green here may be red there. UNKNOWN.

WHAT THE FILE HOLDS, by line of index.ts (the cut it turns red in brackets):
- l.41: a starter no weapon file is written for is refused at tick 0 and nothing is put in the build (9).
- l.43, game-plan/GAME-PLAN-systems.md l.66: the starter alone, at the first rank of its check table, base form, since the start's tick, own empty (12, 14).
- l.42: a starter carried already is not put in twice (10); a build with another weapon and no starter takes the starter after it (11).
- l.45: after init the build stands as a rebuild leaves it, and the starter's line has a stage (15).
- l.31: of iron_bulwark and unbroken_charge, both ready, in either order: the first slot says `block`, the second slot's own is as it stood (6).
- l.50: a kill noted by a hit outside the call is taken at the call's start: the first damage inside it finds none noted (16).
- l.63: after a call in which a body was killed, no kill stands noted (26).
- l.64: after a call, a hit under the line's id is sent whole: no ledger is open (27).
- l.55, l.62: a call that throws (a second slot of an item with no file) after the starter's cut killed a body: no kill stands noted and no ledger is open (40; also 26, 27).
- l.77: a giant and a boss take the slow for the seconds handed in for the slow, longer than the Freeze's (32).
- l.82: of two bodies with a Bleed, the one named loses it, the one before it in the list keeps it (35).
- l.84: a body that is gone keeps what stood in its bag (36).

THE PICKS (rule 24 (1); each a test of a thing AS BUILT, with the way back: the test's own expect):
- AI1, l.42: both cases held as built. STATED by reading: no run reaches either (the build is empty when init is called: src/sim/contract/state.ts makeState, src/sim/loop/sim.ts l.465).
- AI2, l.31: the order of two shields held as built by the words of index.ts l.27, l.28. STATED by reading: no run carries both (iron_bulwark is a parent of unbroken_charge, src/data/weapons.json; recipes.ts l.136 closes the parents). The bed lays the two slots by hand.
- AI3, l.50, l.63, l.64: read through frame.ts's own readers (`killsNoted`, and a `hit` under the line's id, which a bed with no stage of the line sends only where no ledger is open: frame.ts l.858, mutation.ts l.180). STATED by reading: no caller outside the call of fire lands a hit (the two shields: iron_bulwark.ts l.110 to l.127 starts a wave and hits nothing; unbroken_charge.ts l.152 to l.160 sets its clock and says its beat).
- AI4, l.55, l.62: the thrown path is held as built; the item with no file is the loadout's mount id (an id of the data that is no weapon's).
- AI5, l.77: the two lengths handed in differ BY THE TEST'S HAND (`phial_freeze_s`, and `phial_freeze_s` + `phial_hard_body_slow_s`); the data's own two are both 2 (src/data/settings.json l.5201, l.5214), where the cut says the same.
- AI6, l.43: the first rank is read from the starter's check table (helper.ts, checkRows: its first row), not typed.
- AI7, THE 2 GREEN CUTS LEFT, NOT HELD, each THE SAME OUTCOME (STATED by reading, not measured beyond the probe):
  - l.21 `slot.form !== 'base'` cut to `=== 'evolved'` (3): the two differ for a slot of form `fusion` alone; the one reader of Fire.evolved is spiked_flail.ts l.68, and no fusion's slot carries spiked_flail (a fusion's slot carries the fusion's id, recipes.ts l.132).
  - l.77 `if (e)` cut to `if (e && !e.gone)` (30): freezeFrom turns a gone body away itself (frame.ts l.1162, `alive`).
- AI8: read again after AG8 and AH10: neither is a layout the bed did not reach; each is a guard another line gives.

MEASURED on this commit's tree (the text as committed):
- `npx tsc --noEmit`, alone, niced, a watcher at 1,620 MB, 22:04:52 to 22:05:05: exit 0, 0 lines; df 1,759 before, lowest and after.
- `npx vitest run tests/sim/weapons/index_clauses.test.ts`, alone, as the data stands (`field_zoom_start` 0.75), 22:05:05 to 22:05:08: exit 0, 15 passed of 15; df 1,759.
- The same call WITH `field_zoom_start` LAID TO 1 (l.2812 of src/data/settings.json, on disk, the row read `"value": 1`, committed nowhere), 22:05:08 to 22:05:10: exit 0, 15 passed of 15; df 1,759. Then `git checkout -- src/data/settings.json`: `git hash-object` 991104364bf4b115748944837ef6e7de83fc4f0c before the laying and after the putting back, the row reads 0.75; `git status --short --no-renames` one line, this test file.
- Nothing ran beside any of these on the seat (`pgrep` for vitest, tsc and the probe empty before each).

NOT RUN, and why: the whole of tests/sim/weapons (wb36), `npm test`, `npm run build`, the 1.00 row of the other files: the prober's word for this seat bars a whole list and a build under 1,800 MB free (it stands at 1,759 MB). The change is one new file of tests; no file of src, of the data or of another test moves, so no other test's outcome can move by it (STATED). The last whole measure is fe68830f's (the record of row O3162 below).

FROM THE HELPER (STATED, its mails of 8:48 PM to 10:04 PM; none of it on this head, nothing fetched): its clauses files for blight_curse, cathedral_of_dawn, censer, iron_snares, plague_mire, rune_stones, saints_ray, stormward_snares, recipes, stats and shape_hits stand on its own branches, top 78043dbf1c85acc8e5850c3cd9401ca8398b46a7 (agent/weapons_helper-shape-hits-clauses). Left to me by it and NOT built here: stats.ts l.65 (the second key of my PICK, `?? ranks[kind]`, green under both of its cuts; it found no caller that writes a bare kind); recipes.ts l.122 (the words of the refusal, unheld); and the earlier ones (censer.ts l.30, l.43, l.51, l.67; iron_snares.ts l.151; plague_mire.ts l.83; saints_ray.ts l.100; stormward_snares.ts l.68, l.88). They wait until its files stand on a head of mine.

WHAT A PLAYER SEES: nothing. No rule moves.

