## ONE HEAD FOR ROUND B: 351fe5e9 AND b796a681 MERGED (the lead's order of 1:51 PM MT Dec 9, wb24), AND THE PICKS OF cinder_hatchets.ts UNDER RULE 24 (wb23)

Written at 14:19:40 MT, Dec 9, 2026 (24-hour clock, read at the writing). src/data/MANIFEST.json: NOT MOVED.

- THE SHA MEASURED: 1c2b6ed4215a78e80153820f9855d72e2d2fe03f = 351fe5e98c937bdd28ee24338c74dda6600b15ef (the Lance cure e736938f, the clauses of fireball.ts and cinder_hatchets.ts) + the merge 2c9d3159cd8e8f8eb14d5d88a90f0dc73c29494b of b796a6818727efdd088c715e94f9bd7d8d287ccd (longbow.ts, spiked_flail.ts and their tests) + one commit of tests/sim/weapons/pyre_nova_clauses.test.ts (new, 219 tests, tests alone; its record is the section above this one when it stands). Plain git merge, no conflict (git merged work/reports/weapons_builder.md by itself); never rebased, never forced. main 988badfcc1f3260a6bc346f61221a67cef699955 under it. This record is one commit more, of this file alone.
- src OF THIS HEAD IS src OF b796a681 (MEASURED: `GIT_NO_LAZY_FETCH=1 git diff --name-only --no-renames b796a681 HEAD -- src` gives 0 paths). Against 351fe5e9 the head moves src/sim/weapons/longbow.ts and src/sim/weapons/spiked_flail.ts and three test files (longbow_clauses, spiked_flail_clauses, steel_pulse_loop).

THE STORED RIDES THAT MOVE ON THIS HEAD, SEVEN, by path (STATED for this head: `node tools/replay.mjs` was MEASURED on 52975f24, whose src is this head's src, 09:44:39 to 09:59:58; not run again here):
- replays/la1-1-all-seed-0.json, replays/la1-1-none-seed-0.json, replays/la1-5-all-seed-0.json (moved first by the Lance cure e736938f, then again by longbow.ts of 52975f24).
- replays/la7-5-all-seed-0.json (by longbow.ts of 52975f24).
- judged/la1-1-none-seed-20261203-phone-upright.json, judged/la1-1-none-seed-20261203-wide.json, judged/la1-10-all-seed-20261203-ipad.json (by spiked_flail.ts of 7205a489).
- The other 14 of the 21 were equal on 52975f24. No ride is stored by me; nothing of replays/ or judged/ is in my commits.

MEASURED on 1c2b6ed4 (tree clean before and after; free 2,265 MB after). BESIDE THE RUN, said: while it ran I wrote text files under /tmp, read this report with sed and rg, and sent one mail; no test, no build, no git write, no other process of mine.
- 74 files (the 56 of the Weapon 6 sweep, the 20 of the Weapon 7 sweep, the 7 clause files, longbow.test, spiked_flail.test, reads.test; one list, no file twice) as the data stands (0.75): exit 0, 74 files passed, 4,710 tests passed + 4 expected fail of 4,714 (13:53:21 to 13:55:28); with the ONE line 1.00 laid at l.2758 of src/data/settings.json and put back: exit 0, 74 files passed, 4,708 passed + 4 expected fail of 4,712 (13:55:28 to 13:57:34); the 2 fewer are of tests/sim/enemies/elites/cards-window.test.ts (1,579 tests at 0.75, 1,577 at 1.00; not my file, said before). The four clause files named here count the same at both: pyre_nova_clauses 219, cinder_hatchets_clauses 269, longbow_clauses 339, spiked_flail_clauses 182.
- npx tsc --noEmit exit 0 (13:57:35 to 13:57:46); node tools/plan-values.mjs --check exit 0; npm run build exit 0 (13:57:46 to 13:58:14).
- npx vitest run tests/sim/weapons: exit 0, 130 files passed, 5,005 tests passed, 1 skipped (13:58:15 to 14:18:58; steel_pulse_loop.test.ts 732 s of it, 11 of 11).
NOT RUN: the whole npm test (the whole vitest list), the folder at 1.00, the 59 test files that read a stored ride, npm run bots, node tools/replay.mjs on this head, the play proof, the page.

THE PICKS OF cinder_hatchets.ts (rule 24 of 1:10 PM: a gap of the plan inside my files is my pick, by the plan's other lines; named to the keeper):
- PICK H1 (game-plan/BALANCE-weapons.md l.395, "up to 3 bursts"): one burst for each hatchet of the evolved row that has hit. REASON: four lines give it so (l.379, l.388, l.393; SOUND.md l.290) and one line counts 3; the row of l.388 has a count of 6. As built: no line of src changes. Held by the test of tests/sim/weapons/cinder_hatchets_clauses.test.ts whose title names l.395. To undo: a cap in cinder_hatchets.ts and that one test.
- PICK H2 (l.395, the count in flight): no cap on the hatchets in flight. REASON: the count of a volley is the row's (l.383 to l.388) and the period is BALANCE-build.md l.35; l.395 counts one volley and names no cap. With the most Attack speed Rank 4, Rank 5 and Evolved hold two volleys at once (8, 10, 12 shapes; my probe, STATED). As built. To undo: one test.
- BEYOND MY PIECE, said to the lead in one line: a pool of the scene sized by l.395 (9 hatchets, 3 bursts) would be short of two volleys in flight (12 shapes on the evolved row without the Quiver, my probe; with the Quiver not probed) and of 9 bursts on one tick; whether any pool is so sized is UNKNOWN to me (not my files).
- The titles of the tests of cinder_hatchets_clauses.test.ts stand in the plan's words; my pick under rule 24: not rewritten (no change of what is tested).

NOT DONE on this head: O2340 (five plan line numbers in comments of src/sim/weapons/frame.ts, storm_falcons.ts, cinder_hatchets.ts) waits for my next commit that writes src, so that this head holds no line of src that the measure above did not run. The record of pyre_nova.ts (its picks, its probe) comes with that piece.

