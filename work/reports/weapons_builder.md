# Weapons (agent C) — reports, newest on top

Labels: MEASURED (ran it; command and number), STATED (read, not run), UNKNOWN. Times are Mountain Time.

## WEAPONS on T21 (Dec 3, 2026, 2:33 AM MT): one rev for agent/weapons and agent/weapons-2

The rev is the commit that adds this section; the code and the tests are those of 0a6f039, on which all below was run. It holds main d3960359 (T21 LANDED, the bed 21B) and the helper's 656230e.

What came in since 2c7c1f7:
- 9a48908: merge of agent/weapons-2 97ddf21 (the helper's report file, main b9888f8). No conflict.
- ca1b387: merge of main d3960359. No conflict, nothing mended. src/data/MANIFEST.json, work/PICKS.md and src/sim/contract/ are main's (MEASURED: `git diff --stat origin/main HEAD -- src/data/MANIFEST.json work/PICKS.md src/sim/contract` prints nothing).
- a4b8415: merge of agent/weapons-2 656230e (its report file alone). No conflict.
- 0a6f039: one new file, tests/sim/weapons/plays.test.ts (4 tests).

MEASURED on 0a6f039:
- `npm test`, 2:22 to 2:32 AM MT: exit 0. Test Files 211 passed (211). Tests 3085 passed, 0 failed, 35 skipped (3120). tests/sim/integration/run-wall.test.ts is green.
- The same on ca1b387 (before plays.test.ts), 2:09 to 2:18 AM MT: 210 files passed (210); 3081 passed, 0 failed, 35 skipped (3116).
- `npx tsc --noEmit`: exit 0.
- `npm run build`: exit 0; dist/ holds 698 files, 13.08 MiB.
- What differs from origin/main d3960359 (`git diff --name-only origin/main HEAD`): 14 files of src/sim/weapons, 25 of tests/sim/weapons, 2 of work/reports. Nothing else.

The count that plays today (MEASURED, tests/sim/weapons/plays.test.ts, its log line "PLAYS: 18 weapons, 18 evolved forms, 6 fusions", all four tests green):
- 18 of 18 weapons at rank 1, 18 of 18 evolved forms, 6 of 6 fusions: each, carried alone, sends damage under its own id within one checkpoint's time over a field of still bodies. This is step 7 alone with the tests' stand-in of the enemies' damage (tests/sim/weapons/helper.ts), not the real loop.
- `weaponOf` throws on no id of the data (registry.test.ts, green in the run above).
- In the real loop (STATED from the files, all green in the run above): 13 weapons have a `.real.test.ts` (the eight of Phase 2 and blight_curse, censer, frost_horn, iron_bulwark, thunder_bell); whole_run.test.ts rides the first Ride's pool and the fusions in its reach. The four fusions of Phase 2 have no ride in the real loop yet.
- Against the plan's check rows: each of the 8 weapons and 4 fusions of Phase 2 has its own test file reading its rows (the numbers and where a row cannot be met are in the sections below, faults 1 to 11).

PICK marks in the Phase 2 files (MEASURED by `rg -c` of comment sentences that open with the word): 42 in 11 files. Mine 16: cinder_hatchets 3, iron_snares 3, plague_mire 4, frostfire_maelstrom 4, cathedral_of_dawn 2. The helper's 26: saints_ray 2, rime_glaive 2, rune_stones 5, storm_falcons 8, the_wild_hunt 5, stormward_snares 4. The helper's count of 26 was right and my 25 was wrong (storm_falcons holds 8). `node tools/picks.mjs --check` is red on this tree as on any tree with new marks (work/PICKS.md is the lead's).

NOT DONE:
1. A ride in the real loop for each of the four fusions of Phase 2 (the one change of tests/sim/weapons/real_ride.ts; the lead's yes of 1:30 AM MT). Next.
2. The five stand-ins of mutation.ts stand: the rear hoof point is the rider's place; the Shock and Rot marks' further damage is not charged to the ledgers; the cc cap's push is held for each request; terrain clips nothing; Halo is paid after the weapons' kill heals.
3. Nothing of CONTRACT 3 (not cut yet): `weaponFired` (with `last?` at the beat end, V8), `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown`, the form 'part' (B15: frame.ts l.373, l.406, l.512 sort by form), a barrier's `stopsShots` (the sand ridge, ENEMIES-behaviours.md l.564).
4. plan_words.ts still reads seven numbers out of the plan's prose by a stand-in; it ends when DV14 is on main (`w_snares_ring_deg_evolved` is not in src/data on d3960359, MEASURED by `rg`).
5. frostfire_maelstrom.ts reads a Freeze by the status name (STAND-IN); a reader in frame.ts ends it.
6. The check's columns that are the model's own counts and that the game cannot meet are listed as faults 1 to 11 below; none is mended, each is built as the rule says.

A slip of mine: my mail to the helper of this stretch is headed 2:33 AM MT; it was sent near 2:22 AM MT by the clock.

## Notes after the rev (Dec 3, 2026, 1:32 AM MT by the clock; my two S1 mails are headed 1:34 AM, two minutes fast)

- The lead, 1:30 AM MT: 2c7c1f7 is not listed while run-wall.test.ts is red on it. It is green on main b9888f88 (STATED by the lead; not run by me). After T21 LANDED: merge main and agent/weapons-2 97ddf21 (its report file and main alone, STATED by the helper), run the whole, mail one green rev for both branches.
- A real ride a fusion: yes after T21 LANDED, by the one change of tests/sim/weapons/real_ride.ts, with the stand-ins' end (the lead).
- S1 of the CONTRACT 3 list, answered to the lead and the mapper (STATED, read in the plan): the weapons' shots end at no solid prop (GAME-PLAN-systems.md l.451; BALANCE-feel.md l.326, `blocks_shots_and_marks = false`). The plan has no line on a ring's wall or a map wall for the player's weapons; my pick is that they end at no wall. A solid clips a push only (BALANCE-build.md l.112).
- The count of the helper's PICK marks: I count 25 comment lines that open with the word, the helper 26 words (storm_falcons.ts 8, one inside a sentence). `npm run picks` settles it at the merge.

## WEAPONS P2, C1 + C2 + C3 — rev 679cb94 (Dec 3, 2026, 1:22 AM MT)

### What the rev holds

- All 18 weapons and all 6 fusions of the data have a file. `tests/sim/weapons/registry.test.ts`: `NOT_YET` is empty; `weaponOf` throws on no weapon and no fusion of the data.
- C3, mine (86b8bbf, c824f62), each a new file and a new test, one line of registry.ts:
  - `src/sim/weapons/frostfire_maelstrom.ts`, `tests/sim/weapons/frostfire_maelstrom.test.ts` (15 tests)
  - `src/sim/weapons/cathedral_of_dawn.ts`, `tests/sim/weapons/cathedral_of_dawn.test.ts` (15 tests)
- C3, the helper's (agent/weapons-2 b9c8865 merged as 5f57004, b01fe1b merged as 679cb94): `the_wild_hunt.ts` (19 tests), `stormward_snares.ts` (21 tests). The first merge brought main 89d4251 with it.
- Exports added to files of this wave, no rule changed: `iron_snares.ts` (`Snare`, `drop`, `spring`, `dropOnCooldown`), `pyre_nova.ts` (`bandAt`), `saints_ray.ts` (`inBeam`), the helper's `storm_falcons.ts` (`Flock`, `flock`).
- The two Phase 1 tests mended, by the lead's word of 1:03 AM MT (86b8bbf): `ground.test.ts` measures the Ray's turn at every rank and both facings; `recipes.test.ts` holds the pool against the data.

### MEASURED

- `npm test` on 679cb94, started 1:16 AM MT: Test Files 183 passed, 1 failed (184); Tests 2718 passed, 1 failed, 32 skipped (2751). The one failure is `tests/sim/integration/run-wall.test.ts` "in a real fight a push meets the ring's wall": another owner's, named by the lead as going green on the bed.
- `npx tsc --noEmit` on 679cb94: clean. `npm run build` on 679cb94: exit 0, dist/ 698 files, 13.06 MiB.
- `npm test` on c824f62 (before the last merge), 1:11 AM MT: files 182 passed, 1 failed; tests 2695 passed, 1 failed, 32 skipped. Same one failure.
- Frostfire Maelstrom, one still ordinary foe at half the radius, by a probe at 1:21 AM MT: 47.55 against the check's 46.9 (see Faults 7).
- The helper's per-file numbers for its two fusions are STATED by it (136 passed in 8 files at b9c8865; 187 passed in 9 files at b01fe1b); the whole run above holds them.

### PICKS of Phase 2 (41 comment lines that open with the word, in 11 files)

Mine, 16: the 10 of C1 below, and
- `frostfire_maelstrom.ts` (4): a ring grows for the Pyre's hit span `w_pyre_hit_s`, with the Pyre's start radius and band (BALANCE-weapons.md l.1033, l.1115, l.1239: the time stands in words alone); the ice ring starts on the tick the cooldown starts, no wind-up (l.1032); a shatter does not thaw the foe (l.1115); the Burn's basis is the fire ring's hit without the shatter (l.1115; check_weapons.py l.490).
- `cathedral_of_dawn.ts` (2): the flash is one tick, the tick its cooldown starts, no wind-up (l.1129); a foe two beams cross is hit once a flash (l.1129).

Helper's, 25: the 16 of C2 below, `the_wild_hunt.ts` (5), `stormward_snares.ts` (4). They are listed with their plan lines in its mails and its report file.

Stand-ins, not PICKs: `plan_words.ts` (below); `frostfire_maelstrom.ts` reads the frame's Freeze mark `status.frozenUntil` by name, since frame.ts exports no reader and is not edited before T21 LANDED.

### Faults of the plan or the data (added to the six below)

7. Frostfire Maelstrom, the shatter share. check_weapons.py l.457 has `shatter_share=0.4`; BALANCE-weapons.md l.1116 says "Freeze immunity of 4.0 s stops every second pair". By the settings (status_freeze_s 0.75 + status_freeze_immunity_s 4.0 against a 2.4 s cooldown) a still ordinary foe shatters on 1 pair in 2, a share of 0.5. MEASURED 47.55 against 46.9, inside the check's tolerance; the test holds the column to the tolerance and counts the shatters exactly.
8. Frostfire Maelstrom on an elite: boss_freeze_resistance halves the Freeze to 0.375 s, shorter than the 0.6 s delay, so the fire ring never shatters an elite, a giant or a boss with these settings (MEASURED in the test, computed from the settings). The plan's words (l.1115) do not say whether that is meant.
9. Cathedral of Dawn, `One target` 27.6 and `Crowd` 209.8 are the model's own counts (beam_lone_share 0.3; H foes in the smoke; 1.2 foes a beam, check_weapons.py l.501 to l.508). No one crowd a run can stand up gives them. The test runs the whole cases either side of each count and reads the column between them.
10. Cathedral of Dawn, "turned with the facing" (l.1130): the row's six beams 60 deg apart are the same star after a half turn, and the knight faces only the screen's right or left, so the turn cannot be seen or tested with this row.
11. Cathedral of Dawn, the smoke's tick 0.25 s is 15 ticks; one rank of the attack speed upgrade (up_attack_speed 0.03) shortens it by less than a whole tick, so it changes nothing until more ranks are held (MEASURED: the test uses the upgrade at every rank).

### NOT DONE

- No `.real.test.ts` for the four new fusions: the order asks it of the weapons of C1 and C2; `tests/sim/weapons/real_ride.ts` reads `checkRows`, which holds no fusion's row.
- The five stand-ins of mutation.ts; `weaponFired` and its beats, `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown` (wait on T21 LANDED and CONTRACT 3).
- plan_words.ts onto the data's views (waits on DV14 reaching main).
- A reader of the Freeze in frame.ts (waits on T21 LANDED).

## WEAPONS P2, C1 + C2 — rev 2232e3e (Dec 3, 2026, 1:02 AM MT)

### What the rev holds

- C1 (mine, commit 0ac9fc0): four weapons, each one new file, ranks 1 to 5 and the evolved form.
  - `src/sim/weapons/cinder_hatchets.ts` (Cinder Hatchets, Wildfire Axes)
  - `src/sim/weapons/pyre_nova.ts` (Pyre Nova, its evolved form)
  - `src/sim/weapons/iron_snares.ts` (Iron Snares, Maw of the Pit)
  - `src/sim/weapons/plague_mire.ts` (Plague Mire, its evolved form)
  - `src/sim/weapons/plan_words.ts`: a stand-in reader of the seven numbers that stood in the plan's prose alone (see Faults 5).
  - `src/sim/weapons/registry.ts`: four imports and four LIST lines, nothing else.
  - Tests, all new files: `tests/sim/weapons/{cinder_hatchets,pyre_nova,iron_snares,plague_mire}.test.ts`, the four `.real.test.ts`, `plan_words.test.ts`.
- C2 (helper, agent/weapons-2 at 866caa2, merged as a878210): `saints_ray.ts`, `rime_glaive.ts`, `rune_stones.ts`, `storm_falcons.ts`, each with its `.test.ts` and `.real.test.ts`, and four registry lines.
- `tests/sim/weapons/registry.test.ts` (017e4d0): `weaponOf` throws on no weapon of the data (all 18); the four fusions with no file yet are named in `NOT_YET` and the list is held against the data, so it must end empty at C3.
- 2232e3e: `iron_snares.ts` exports `Snare`, `drop`, `spring` for the helper's Stormward Snares. No rule changed.

### MEASURED

- `npm test` on 017e4d0, started 12:53 AM MT: Test Files 3 failed, 177 passed (180); Tests 3 failed, 2626 passed, 32 skipped (2661). The plan-values check and `tsc --noEmit` ran before vitest in that command and did not stop it.
- The three failures, by name:
  1. `tests/sim/integration/run-wall.test.ts` "in a real fight a push meets the ring's wall". Not of the weapons. The helper MEASURED it failing at b2d80f9 too (my 4a01d04 + main, before C1 and C2); I did not run that rev myself (STATED from its mail).
  2. `tests/sim/weapons/ground.test.ts` "the Saint's Ray ... no file turns it yet". Mine, of Phase 1. It asserts `WEAPONS['saints_ray']` is undefined and says in its own comment that it fails when the Ray gets its file. The Ray has its file now.
  3. `tests/sim/weapons/recipes.test.ts` "holds ten weapons, and the two fusions whose parents are both in it". Mine, of Phase 1. It asserts no fusion without a file has both parents in the pool. With all 18 weapons in, the four fusions not written yet break it. It goes green by itself when the four fusions are in (STATED, not run).
- 2 and 3 are NOT mended in this rev. Both are files that stood before Wave 0, and the rule is new files only until T21 LANDED. I wrote the mend (the Ray's turn measured at every rank and both facings in ground.test.ts; the pool held against the data in recipes.test.ts), MEASURED it green at 12:58 AM MT (`npx vitest run tests/sim/weapons/ground.test.ts`: 48 passed; `recipes.test.ts` + `registry.test.ts`: 28 passed), and took it back out of the tree. It is not in any commit. It waits on the lead's word.
- On 2232e3e (only iron_snares.ts differs from 017e4d0): `npx tsc --noEmit` clean; `npx vitest run tests/sim/weapons/iron_snares.test.ts tests/sim/weapons/iron_snares.real.test.ts`: 2 files, 36 passed; `npm run build`: exit 0, dist/ 698 files, 13.05 MiB. The whole `npm test` was NOT run again on 2232e3e.
- Per-file runs of C1, 12:40 to 12:52 AM MT: cinder_hatchets.test 39 passed; pyre_nova.test 40; iron_snares.test 34; plague_mire.test 27; the four `.real` tests 8; plan_words.test 9; registry.test 3.
- The helper's own per-file numbers (STATED by it, not run by me apart from the whole run above): saints_ray 42; rime_glaive + engine-math 64; rune_stones + engine-math 79; storm_falcons + engine-math 69.

### PICKS (26 comment lines that open with the word, in 7 files)

Mine, 10:
- `cinder_hatchets.ts` (3): Quiver's extras fly outside the fan's edges, left edge first, and a one-hatchet row's spacing is the whole fan (BALANCE-build.md l.24); the burst is on the tick the hatchet ends, at the place of the last body it hit (BALANCE-weapons.md l.392 against l.379 and l.381); the burst lays Burn too (l.393).
- `iron_snares.ts` (3): the armed life runs from the arming tick (l.619); the Maw's pull is asked whole on the spring tick and the 0.40 s is not read (l.622); the first bite is on the spring tick (l.623).
- `plague_mire.ts` (4): "the others" are the pools of the same cast (l.948); the spots are chosen as the cast starts (l.141, l.968); the first tick is as the pool opens (l.141); Rot is laid after all the pools' ticks of one simulation tick (l.951).

Helper's, 16: `saints_ray.ts` (2), `rime_glaive.ts` (2), `rune_stones.ts` (5), `storm_falcons.ts` (7). Its mails counted 17 (3 in saints_ray.ts); I count 2 there by `rg` of comment lines opening with PICK. The difference is not resolved.

Not a PICK but a stand-in: `plan_words.ts` reads seven numbers from the plan's kept timing-table cells and the mire's place-rule words. That is against ruling O9 until the data's views land (DV14 0cfdf524 on agent/data-views, not on main). It ends then: `proseNumber` only, the ring's angles from the list `w_snares_ring_deg_evolved`, the pull over `w_snares_pull_s_evolved`.

### Faults of the plan or the data

1. `game-plan/model/check_weapons.py` l.418, `up = min(1, life/cd)`, against the rule at BALANCE-weapons.md l.948: Plague Mire at ranks 4, 5 and evolved deals more than the check column. MEASURED in plague_mire.test.ts: 7.47 against 6.4; 9.8 against 8.4; 17.07 against 12.8. The tests hold those rows to the rule's settings and show the fault.
2. Cinder Hatchets, the burst's place: BALANCE-weapons.md l.379 and l.381 against l.392.
3. Cinder Hatchets, the Crowd column is the model's find rate (check_weapons.py l.186, `hr`), which no run can reproduce. The test shows only that it stands under count × (1 + pierce) × damage. The one-target test reads the model's target width (15 deg) from check_weapons.py l.185.
4. Maw of the Pit cannot reach a boss the knight rides onto. MEASURED by a probe on the first fight of LA1, evolved: boss hurtRadius 0.8, the nearest armed jaw 1.37 L outside its hurt circle, damage to the boss 0. The check's "Boss in reach" 26.9 assumes the boss stands on a jaw. `iron_snares.real.test.ts` therefore does not ask the boss strike of the evolved form (reason in its comment).
5. Seven numbers stood in prose alone: BALANCE-weapons.md l.130 (pyre), l.134 (snares), l.1304, l.1329; timing table header l.122, hatchets l.129, mire l.141. Now views on DV14, not on main.
6. Reported before and standing: BALANCE-weapons.md l.124, l.346, l.48 to l.58; ENEMIES-behaviours.md l.163.

### NOT DONE

- C3: the four fusions (cathedral_of_dawn and frostfire_maelstrom mine; the_wild_hunt and stormward_snares the helper's). `NOT_YET` in registry.test.ts still names all four.
- The five stand-ins of mutation.ts (wait on T21 LANDED and CONTRACT 3).
- `weaponFired` and its beats, `statusLaid`, `shockSpent`, `state.shapes`, `Enemy.shown` (wait on CONTRACT 3).
- plan_words.ts onto the data's views (waits on DV14 reaching main).
- The mend of ground.test.ts and recipes.test.ts (waits on the lead's word or T21 LANDED).
