# cards_chests_builder (agent E): the cards and the chests

Newest on top. Every claim is MEASURED (run: command and number), STATED (read, not run) or UNKNOWN.

## Dec 7, 2026, 10:20 PM MT: the mend c02e349c TAKEN; one row asked of my list by the marks' painter, answered

- STATED (the lead's mail of 7:46 PM MT): c02e349c8e52b57b1e845b59bf9e82f2b910927b TAKEN for the round after, in the place of 906f729f; my two picks ride as working picks until he rules them; tests/tools/parts-screens.test.ts stays his at the laying.
- THE MARKS' PAINTER (Q6), 10:18 PM MT, asks one row in tests/sim/cards/outside-rides.list.ts for src/world/marks/dev/status-lay.ts (his tip b36c20ed17, in no round), sets ['boss']. READ: tests/sim/cards/outside-rides.test.ts l.159 and l.168 hold a row against the walk both ways, so the row over main alone is red and his rev without the row is red (the second MEASURED by him, not by me). READ through gh api, no fetch: his file's l.88 `state.boss = fight;`. NOT RUN by me: the test on his tip.
- MY PICK, asked of the lead 10:19 PM MT: the pen of that list lent to him for that one row in the sha that holds his rev, handed through the lead. Waits on the lead's yes.
- The second screens helper's row (the chest summary's parchment; pipeline/compose/moments and the carried layouts): no file of mine; I mend nothing there (said to him).
- OPEN as before: (c) on the second screens helper's head; (a) on O1865.

## Dec 7, 2026, 7:40 PM MT: THE MEND of the show's schedule (Flashing turned on in mid show), hand-in c02e349c8e52b57b1e845b59bf9e82f2b910927b

- HAND-IN: c02e349c8e52b57b1e845b59bf9e82f2b910927b on origin agent/signs-a-flash-mend, ONE commit over 906f729fbb16ecadb27f7c49af220990c8dd8ae7 (the head the lead named, 7:14 PM MT). Mailed to the lead 7:39 PM MT.
- PATHS (6): src/app/chest-show/index.ts, src/app/chest-show/player.ts, tests/app/chest-show/schedule.test.ts, tests/app/chest-show/player.test.ts, tests/app/chest-show/words.test.ts, tests/tools/skips.list.ts. src/data/MANIFEST.json does not move; no ride. No line of the apps builder's code changed (STATED by the commit's path list).
- WHAT IT DOES: `Ask` gains an optional word `flashingAt`, the step Flashing was last turned on at in mid show; my player's `moved()` sets it when Flashing goes from not on to on after the first asking; `lights()` lists no flash before it. The app's read (src/app/core.ts l.1480 and l.1484, the apps builder's, unchanged) of the steps since the newest flash is right by it.
- RULINGS HELD: the lead's of 6:36 PM MT (the ask keeps the step) and of 7:14 PM MT (after Flashing is turned off in a show, the afterglow of an earlier flash does not come back when it is turned on again; what comes after starts from the next flash told).
- RED FIRST, MEASURED on the unmended tree (7:17 to 7:18 PM MT): 21 failed, 170 passed of 191 in schedule.test.ts, player.test.ts and words.test.ts. The known failure of 906f729f (words.test.ts, then l.333, `it.fails`) passes with the mend, so its `.fails` and its row of tests/tools/skips.list.ts are out; the list is byte for byte a015b1f7's (MEASURED: `git diff a015b1f7 -- tests/tools/skips.list.ts` is empty), and `node tools/skips.mjs --check` says PASS (MEASURED).
- FINDING, MEASURED before the mend: Flashing turned off one step after a lock's flash and on again the step after (a second chest of the greatest count, on the app's real loop): the app said sinceFlash 2, 3, 4, and on, where the player had told nothing. Same root as the wrong read of 6:35 PM MT; mended with it.
- MEASURED on c02e349c, each alone and niced, nothing beside: tsc exit 0 (7:22 to 7:23 PM MT). tests/sim/boss, tests/sim/cards, tests/sim/chests, tests/app/chest-show (the apps builder's two chest-show-* files ride with it by the path's match), tests/app/hand-moment and tests/capture/chest-wait.test.ts: 332 files passed, 5 skipped; 6,178 tests passed, 40 skipped, 13 todo; no expected failure; 685 s (7:23 to 7:34 PM MT). The quick list (node tools/pre-push.mjs): exit 1, REFUSED for tests/tools/parts-screens.test.ts alone, which is the head a015b1f7's own (parts/SCREENS.md, made anew by the lead at the join); 1 failed, 689 passed, 1 skipped in tests/tools; 756 and 47 passed in the two other folders. `npm run build` exit 0 (7:36 to 7:37 PM MT).
- MUTANTS (scratch, each restored, tree clean after, MEASURED): of my mend, against my three files (197 tests): the schedule keeping no step, 26 failed; `>` for `>=`, 9 failed; the player not keeping the step, 20 failed; the player keeping only the first turning on, 6 failed (this one lived until I added the case "turned off and on twice" to player.test.ts). Of the apps builder's core.ts l.1483 and l.1484, the ten of 906f729f again: each red in words.test.ts (11, 11, 10, 11, 7, 9, 4, 9, 2, 1 failed of 12).
- NOT RUN: the whole `npm test` (the lead's order of Dec 6, 3:36 AM MT).
- DISK: 1,834 MB free at 7:37 PM MT (under 2,500 MB, said before; I stop under 1 GB).
- PICKS: (1) `flashingAt` is optional on `Ask`: tests/capture/chest-wait.test.ts (the capture builder's) writes asks out by hand, and a needed word would break a file that is not mine; easiest to undo (make it needed once that file names it). (2) Turned on at step s, a flash due on s itself is listed (`>=`): kit/addenda/030-the-chests-show.md l.42 (rule 11) "one changed while a show plays holds from the next step", and s is the step the next asking answers.
- OPEN: (c) the lock tile's test over the second screens helper's hand-in, when the lead names that head; (a) waits on the lead's look at the five sheets (O1865).

## Dec 7, 2026, 7:12 PM MT: the show's words held on the app (the lead's pick (b)), handed in: 906f729f

**The order.** STATED, the lead's ruling of 6:27 PM MT: my pick (b), ONE sha over the apps' builder's a015b1f7230eae54a94e2627648bf70521445e1a, tests alone in my folders, red first where a word of my player is read wrong (step, steps, place, count, sinceFlash, rays, steady); no line of his code changed; a wrong read to him and to the lead in one line with the file and line. After it (c): ask the second screens helper what his red test of `well.art.chosen.lock` holds before I write mine. (a) waits on the lead's look at my five sheets (O1865).

**The hand-in.** 906f729fbb16ecadb27f7c49af220990c8dd8ae7 (origin agent/signs-a-show-words; one commit over a015b1f7), mailed 7:12 PM MT. Paths against a015b1f7: A `tests/app/chest-show/words.test.ts`; M `tests/tools/skips.list.ts` (one row; the lead's yes of 7:02 PM MT, by the list's own rule "TO ADD A SKIP: add its row here in the same hand-in"). `src/data/MANIFEST.json` does not move; no ride stored or moved.

**What the test holds** (12 tests, each a real ride of the app's core beside my player; time limit `RIDES_REAL_LOOP_MS`, 240,000 ms):
- The eight words of `ui.chestShow` (part, step, steps, place, count, sinceFlash, rays, steady) on every step, against what the player TOLD on that step.
- A SECOND chest of every count the data names (1, 3, 5). FOUND, MEASURED: no test on the app rode a chest of 5 or of 1, because the first chest of a first run always holds `first_chest_rank_count` (3; `src/sim/chests/index.ts`, `open`), so `rays: true` was held by none. Here the first chest is collected and a second dropped, whose count is the roll's; seeds are tried in order from the showcase's own.
- The rays on the peak of the greatest count alone; the strobe above the least count; Flashing calm on a chest of 5; Flashing turned off in mid peak; Reduce Motion turned on in mid show (the calm frame's words) and from the start (the word that stands on until the rules take the skip); the part after Not now; Pause.

**One wrong read, a known failure.** MEASURED: `src/app/core.ts` on a015b1f7, l.1480 and l.1484, reads sinceFlash from the schedule's whole list as the ask stands now. Flashing turned on in mid lock: the next steps are given the afterglow of a flash that was never lit (my player said `flash` false on every one). The root is half mine: my schedule's list (`src/app/chest-show/index.ts`, `lights`) keeps no step for a Flashing moved. Mailed to the lead and the apps' builder at 6:35 PM MT. RULED 6:36 PM MT: the mend is on my side (the ask keeps the step Flashing was turned on at), in a sha AFTER this one, red first by this test; his l.1480 stays. In this sha the case is `it.fails` at l.333 of the test. MEASURED: with a scratch mend of his read it alone goes red ("Expect test to fail") and the 33 other tests of the three show files pass; the scratch was reverted.

**Red first.** MEASURED on 906f729f, 7:10 to 7:12 PM MT, ten scratch mutants of his l.1483/l.1484, each reverted (`git status` clean after). Failed in my file (of 12) / in his `tests/app/chest-show-shares.test.ts` (of 4):

| Mutant | Mine | His |
| --- | --- | --- |
| step + 1 | 10 | 4 |
| steps + 1 | 10 | 4 |
| place + 1 | 9 | 3 |
| count - 1 | 10 | 4 |
| the oldest flash for the newest | 5 | 2 |
| flashes before the step only | 7 | 2 |
| rays: false | 3 | 0 |
| rays = Flashing | 8 | 2 |
| steady: false | 2 | 1 |
| steady read from the store | 1 | 0 |

**Measured on 906f729f**, each run alone, niced:
- `npx tsc --noEmit -p .`: exit 0 (6:57 PM MT).
- My folders' list (`tests/sim/boss tests/sim/cards tests/sim/chests tests/app/chest-show tests/app/hand-moment`): 331 files passed, 5 skipped; 6,127 tests passed, 1 expected fail, 40 skipped, 13 todo; 608 s (6:57 to 7:07 PM MT). By vitest's match of the path it rides the apps' builder's `chest-show-paint` and `chest-show-shares` too.
- `node tools/pre-push.mjs`: exit 1, REFUSED for one test, the head's own and not mine: `tests/tools/parts-screens.test.ts` (`parts/SCREENS.md` says 3447 carried files, the tree reads 3435; MEASURED red on a015b1f7 checked out alone; the lead makes the table at the join). All else of the quick list passed; the data set EQUAL (7:07 to 7:09 PM MT).
- `npm run build`: exit 0 (7:09 PM MT).
- NOT RUN: the whole `npm test`. Disk 1,836 MB free.

**A slip of mine, named.** The first commit (602ed71a, local, never pushed) held the test alone and made `tests/tools/skips.test.ts` red for want of the row; I saw it in the quick list, asked, and amended before any push. The folders' list was run anew on the final tree.

**Picks (said in the mail; `work/PICKS.md` is the lead's):**
1. The steps since the flash are counted from the newest step my player told `flash` on, and none is named while Flashing is calm (addendum 030, rule 11: "one changed while a show plays holds from the next step").
2. Flashing on, off and on again in one show is held by no test: the rule does not settle whether the first flash's afterglow comes back.
3. `SEEDS_TRIED = 200` is the test's own patience, no number of the game.

**Told.** The apps' builder (his line stays; the two mutants his file lets through; the red table of his head), the mapper (one open thing with no row yet), the second screens helper (the question of (c)), at 7:13 PM MT.

**Next.** (c) when the second helper answers; the mend of my schedule, red first by l.333, when the lead names its head.

## Dec 7, 2026, 6:27 PM MT: 4361f1be TAKEN for the round after T57; my list is empty of a row I can build, said to the lead with three offers

- THE LEAD (6:26 PM, STATED): 4361f1bedf57e2d84ddbc612b647fc9c9a879a32 is TAKEN for the round after (checked by him: main under it, 1 ahead, the trailer, MANIFEST and stored rides not moved, three paths, every changed line of the two boss files a comment line). The row of work/OWED.md stands as written; the section's count stays the mapper's. NEXT: the next open row of my own list inside my folders that changes no rule, red first, one line with the row and a forecast; if the list is empty, say so and he gives a row.
- READ, my table of work/OWED.md on main d84a114e, ten rows, none buildable by me now: O53, O54 (the weapons' builder says PAID); O196 (the save and the screens); O336 (Phase 4); O946 (my part stands on main, src/sim/boss/marksman-la2.ts l.31, READ; the rest is Brandon's play); O1383 (the lead's word); O1580 (not owed); O1758 and O1785 (the second helper's sha first); O1865 (the lead's look).
- READ, src/sim/cards, src/sim/chests, src/app/chest-show, src/app/hand-moment by rg for stand-in, WAITS, TODO, not built: no open one.
- MAILED 6:27 PM to the lead: the list is empty; three things I could do at once, each a test or a measure, no rule and no number of mine: (a) O1865's sixth state, the war chest's show on the built page by a ride; (b) a read of the apps' builder's Treasure show a015b1f7 against my player's words, red first where a word is read wrong, only if he names the head; (c) O1758's test written ahead, kept red and unmerged. My pick (b). Nothing begun before his word.

## Dec 7, 2026, 6:26 PM MT: HAND-IN 4361f1bedf57e2d84ddbc612b647fc9c9a879a32 for the round after T57: two stale WAITS comments mended, one row of work/OWED.md

- THE LEAD (2:13 PM, STATED): round T57 is main d84a114ef638213131950148c2f37b699f84ab89; a piece not handed in yet is ONE sha over it; no ride stored by a builder. MEASURED (git merge-base on the fetched main): my 06eda607 is in it, and the boss roles' builder's a001a4c3 (O297) is in it.
- WHAT FREED THE SHA: with O297 on main my two WAITS lines were stale (his note of 2:53 AM): they said "nothing is written on a guard". READ on main d84a114e: the role writes goTo, harmlessUntil, holdAttackUntil and pausedUntil on its guards (src/sim/boss/warlord.ts l.1608 to l.1623), the enemies walk and stand on those words (src/sim/enemies/index.ts l.1480 pausedAt, l.1489 sentTo) and the rider's hits pass a harmless touch over (src/sim/rider/index.ts l.2352 harmlessAt).
- THE SHA: 4361f1bedf57e2d84ddbc612b647fc9c9a879a32, one commit over main d84a114e, pushed as agent/signs-a-waits-mend (ls-remote read equal). Against main, MEASURED by git diff --name-status: src/sim/boss/warlord-la3.ts and src/sim/boss/warlord-la4.ts (comments only: the walk and the pause stand as built facts above each WAITS list; the clapper's route and the tether's picture still wait), work/OWED.md (one row). src/data/MANIFEST.json not moved; no stored ride moves, none stored.
- THE ROW OF work/OWED.md (the lead's order of 8:23 AM and his YES of 8:56 AM; the one time I write that file): at the foot of the table of "### E cards_chests_builder" in section 3, five columns, its Id cell saying it has no number and that the mapper numbers it. It names what the carry's working bound of tests/sim/boss/warlord-la7-ride.test.ts does not catch. The section's "(10)" and the counts of section 1 are the mapper's script's and left as they were, now one short; the mapper is told.
- MEASURED ANEW ON main d84a114e for the row, 6:11 to 6:12 PM, the file alone each time, each scratch in src/sim/rider/index.ts shoveOff reverted (git status read after: only my three paths): as it stands 15 of 15 passed; `by` halved 15 of 15; the soft pace alone 15 of 15; the three lines that move him taken out 10 failed, 5 passed. The same as on 06eda607. The file's own print on this main: seed 20261207 3 strides asked in the open, deepest 0.00256 L; seed 20261252 1 at a wall, deepest 0.00855 L; beyond the stride 0.
- MEASURED on 4361f1be, the tree clean, each run alone on my machine and niced: `npx tsc --noEmit -p .` exit 0 (6:12 to 6:13 PM); `npx vitest run tests/sim/boss tests/sim/cards tests/sim/chests tests/app/chest-show tests/app/hand-moment` exit 0, 328 files passed, 5 skipped; 6,104 tests passed, 40 skipped, 13 todo; 585 s (6:13 to 6:23 PM); `node tools/pre-push.mjs` exit 1, REFUSED only for the one skip of tests/tools/review.test.ts that needs references/ (tests/tools 690 passed, 1 skipped, build-same.test.ts left to the step after a push; tests/sim/contract 756 passed; the guards passed; the data set 136ea754261b EQUAL on 17 stored rides) (6:23 to 6:24 PM); `npm run build` exit 0 (6:24 to 6:25 PM).
- THE APPS' BUILDER (6:08 PM, STATED): the line I lent, tests/app/chest-show/wiring.test.ts l.64, is in his a015b1f7230eae54a94e2627648bf70521445e1a (not landed). MEASURED by diff through gh api against main: one change, the reader `given` hands on part, locked and gold alone; by the compare with main, of my folders his sha touches that one file. His 18 passed is STATED his; his head not run by me.
- READ and said to the boss roles' builder, his: the head of warlord.ts l.44 still says the touch waits for the reader of harmlessAt, which rider/index.ts l.2352 now is.
- NOT RUN: the whole npm test; tests/tools/build-same.test.ts; any other head. DISK: 2,159 MB before the fetch of main, 1,903 MB after its checkout, 1,842 MB after the build (under the 2,500 said at 7:19 AM; I stop under 1 GB).
- MAILED: 6:12 PM (low) the apps' builder; 6:25 PM the hand-in to the lead; 6:25 PM (low) the mapper (the row) and the boss roles' builder.
- STILL WAITING, each on another's sha: O1758 (the second helper's and the sheets' builder's sha), O1856 (the apps' builder's fact), O1865 (the lead's look).

## Dec 7, 2026, 1:37 PM MT: the kit builder's nine pictures: NONE drawn by my moments; section.strip.iron named as the one laid by pieces inside a ride

- THE LEAD (8:56 AM, STATED): YES to my pick on both counts (the row of work/OWED.md in the first sha one of my four waiting things frees, not sooner; in the table's form with no number, the mapper told); a free hand, "until then you stand"; O1865 waits on his look.
- THE KIT'S BUILDER (1:35 PM, by the lead's ruling of 1:33 PM on picture memory, STATED) asked whether any moment of mine draws one of nine kit pictures inside a ride, by its full name or by pieces: plate.boss_name.tall, banner.danger.tall, section.strip.iron, chest.front.half.not_approved, light.ray.not_approved, coin.edge.not_approved, coin.face.not_approved, icon.chevrons.danger, icon.guide_arrow.elite.
- MY ANSWER (mailed 1:36 PM): NONE by my code. MEASURED by rg over src/app/chest-show, src/app/hand-moment, src/sim/chests, src/sim/cards and the chest's lines of src/app/core.ts and src/ui/flow.ts, for each name whole and by its pieces: 0 hits. My moments hand on a moment's name and flags, never a picture's name.
- NAMED TO HIM, not mine but inside a ride (READ on main c1274b26; counted by python over the files): 80 carried files of screen `chest` (overflow, peak_one, peak_three, peak_five, the four summaries) and 10 of teach_captions (teach_first_chest_summary) lay part `section.strip` with state `iron`. src/ui/compose.ts l.1058 (tallKinds, by src/ui/tail-plates.json: chest and teach_captions) lays each as section.strip.iron.tall; tests/ui/tall-kinds.test.ts l.215 holds that none is drawn as the kept part; the kept row's height is read from the register to size the tall one. Whether any other painter of a chest file skips tallKinds: NOT MEASURED by me, the apps' builder's to say.
- A MENDING, mailed low right after: my first mail's point 3 had searched the carried layouts by full names only. MEASURED then by pieces over all 3,435 files of src/ui/layouts (every element's part and state): of the nine's stems only `plate.boss_name` with no state (boss_bar 108 places, hud 24) and `banner.danger` with no state (boss_warning 24, teach_captions 24), the kept ones; none of chest.front, light.ray, coin.edge, coin.face, icon.chevrons, icon.guide_arrow. No .ts of src names boss_name.tall, danger.tall, chevrons.danger or guide_arrow.elite (they stand in src/ui/part-edges.json alone).
- A SLIP OF MINE: that second mail is stamped 1:37 PM; the clock read right after it said 1:36 PM. The stamp was typed, not read.
- NOTHING BUILT, nothing committed of code; no run.

## Dec 7, 2026, 8:55 AM MT: NEXT, my pick said to the lead: a free hand; no row of mine is free to build

- READ on main c1274b26 and on OWED rev 167 (agent/phase2-map 86ca4995e0be781dc9b6b8c046f80d69a1795f44, by gh api, no fetch): each open thing of mine waits on another's sha. O1758 (my red-first test of the chest's lock) on the second helper's and the sheets' builder's sha; O1856 (one line) on the apps' builder's fact; the two stale WAITS comments (warlord-la3.ts, warlord-la4.ts) on the boss roles' builder's a001a4c3, MEASURED not a commit of my clone of main (git merge-base: not a valid commit name); O1865 on the lead's look at the five sheets.
- READ, the todo of my folders (rg over tests/sim/boss, sim/cards, sim/chests, app/chest-show, app/hand-moment): each still names a thing not built; the three that waited on data names (tithe_rider.greed_coins, tithe_rider.greed_window_s, horsethief.shadow_head_L) are in src/data/settings.json now (l.7050, l.7062, l.3448, READ) and stand as tests, no todo.
- READ: no file of src or tests on main names `sinceFlash`: the apps' builder's new keys of ui.chestShow (his ask of 12:28 AM) are not on main yet.
- MAILED 8:55 AM (low) to the lead: my pick (nothing new without a row; the one row of work/OWED.md in the first sha one of the four frees, or alone if he says so; the row's form with no number, the mapper numbers it), and my hand offered for a row of another seat.

## Dec 7, 2026, 8:52 AM MT: 06eda607 TAKEN; one row of the outside-rides list lent to the knight's painter; one row owed to work/OWED.md

- THE LEAD (8:23 AM, STATED): 06eda607d2d5c788eb44ed9491fce1216f2acf84 is TAKEN for the round after T56 in place of 2b9d2321 (checked by him: main c1274b26 under it, 3 commits over main, each with the trailer, one path against main). The bound (b) stays as built, a WORKING bound; no tighter number now. Telling the open from a wall by the places alone: YES. The layout of the round moves to about 10:20 AM; the line for a hand-in to ride it is 10:00 AM.
- OWED BY MY PEN, by the lead's order of 8:23 AM, in my NEXT sha and not in 06eda607: ONE row in work/OWED.md naming what (b) does not catch (the shove halved; the pace set to the soft pace alone; both MEASURED mine at 8:05 AM).
- THE KNIGHT'S PAINTER (Q4, 8:52 AM) asked a row of tests/sim/cards/outside-rides.list.ts for assets-src/mount-destrier/wing-sweep-ride.mjs (sets ['start']); the lead lent it to him by name at 8:52 AM. I said YES at 8:52 AM: he writes the one row under his own sha for T57, before the row of assets-src/rider/death-white.mjs (l.56 on main c1274b26, READ), and touches nothing else of the file. The row cannot stand on a head of mine: a row of a file not in the tree is red in the same test (outside-rides.test.ts l.157, l.167, READ). His 1 failed, 47 passed without the row and 49 passed with it are STATED his; I ran none of his heads.
- A SLIP OF MINE, said here: my mails of 8:52 AM call "no such row on any head of mine" MEASURED; the rg I had run before them searched other words. Run right after (8:52 AM), MEASURED: no line with wing-sweep or mount-destrier in the list on local/herald-carry, local/herald-count or local/pure-doors. The claim holds; its measure came after the mail.
- MAILED: 8:21 AM one low line each to the boss roles' builder and to the mapper on 06eda607 (not recorded in the section below); 8:52 AM the YES to the knight's painter and one low line to the lead.
- NO sha of mine is in work for the 10:00 AM line. NEXT is my pick, said to the lead before I start.

## Dec 7, 2026, 8:20 AM MT: HAND-IN 06eda607d2d5c788eb44ed9491fce1216f2acf84: the carry's bound (b), the lead's ruling of 7:55 AM, for the round after the next

- THE LEAD (7:55 AM, STATED): no new rule and no change; a walking solid body carries a standing knight at its front without harm, as built and as addendum 008 confirms; the plan gives the case no number. The test holds (a) his own steps deeper 0, (b) NEW, the lead's working bound: in the open, on a step where the body strides at him, after that step he stands inside the body's circle by no more than the length the body moved on that step, plus the test's hair; at the ring's wall or a solid addendum 008 answers and (b) is not asked; (c) the strides, the deepest and the ticks running stay printed. One sha over 2b9d2321; 2b9d2321 stands as handed for the next round.
- THE SHA: 06eda607d2d5c788eb44ed9491fce1216f2acf84, one commit over 2b9d2321813730d6d671260000be0bea918819ad, pushed as agent/signs-a-herald-carry (ls-remote read equal; agent/signs-a-herald-count left on 2b9d2321). Against main c1274b26, MEASURED by git diff --name-status: one path, tests/sim/boss/warlord-la7-ride.test.ts. src/data/MANIFEST.json does not move; no stored ride moves, none stored.
- PICK (the lead's, not mine; named so in the test with game-plan/ENEMIES-bosses.md l.128, game-plan/BALANCE-feel.md l.250 and src/sim/rider/index.ts l.1152 beside it): `beyondStride` = the depth he stands inside the body's circle after the step, less the length the body moved on that step; held <= HAIR on every ride of the file (l.281, 288, 294, 319, 320). To undo: take the check on `carry.beyondL` out; the print stays.
- HOW THE OPEN AND A WALL ARE TOLD (`inTheOpen`): by the places alone. The place straight out on the body's rim, on the line from the body's middle through him, is free for his circle: inside the locked ring by his radius, inside the ground's bounds where it has them, clear of every solid that stops a body on the ground (solidsNear, or the state's list). Not free: counted "at a wall or a solid", (b) not asked. A FAULT OF MY FIRST DRAFT, found before the commit: it asked the rules' own shoveWay, and with the shove taken out that called every stride a wall and hid the fault; dropped.
- RED FIRST, MEASURED 8:02 AM: a scratch in src/sim/rider/index.ts shoveOff with the three lines that move him taken out (reverted by git checkout, status read clean after): 10 failed, 5 passed of 15; (b) itself red at l.281 in 4 cases (0.872 to 0.899 L beyond the stride); the other 6 stop first on (a) at l.286 and l.316.
- WHAT (b) DOES NOT CATCH, MEASURED, two more scratches, each 15 of 15 green and reverted: the shove halved (8:05 AM); the pace set to the soft pace alone, the body's own speed dropped (8:05 AM). The bound of one whole stride is wide beside what is measured (the Herald moves 0.030 L a step and lies over him by 0.0026 L at most in the open). Said to the lead; no number built on my own.
- MEASURED on 06eda607, the tree clean, each run alone on my machine and niced: the file exit 0, 15 of 15 (8:06 AM); `npx tsc --noEmit -p .` exit 0 (8:06 AM); `npx vitest run tests/sim/boss tests/sim/cards tests/sim/chests tests/app/chest-show tests/app/hand-moment` exit 0, 325 files passed, 4 skipped; 6,028 tests passed, 37 skipped, 13 todo; 621 s (8:06 to 8:17 AM); `node tools/pre-push.mjs` exit 1, REFUSED only for the one skip of tests/tools/review.test.ts that needs references/ (tests/tools 674 passed, 1 skipped; tests/sim/contract 724 passed; the guards passed; the data set 136ea754261b EQUAL on 17 stored rides) (8:17 to 8:19 AM); `npm run build` exit 0 (8:19 to 8:20 AM).
- THE FILE'S OWN PRINT on 06eda607 (MEASURED, not held): seed 20261207: 3 strides, once laid over him, deepest 0.00256 L, 3 ticks running, 3 asked in the open, 0 at a wall, beyond the stride 0; seed 20261252: 1 stride, deepest 0.00855 L, 1 tick, 0 asked in the open, 1 at a wall.
- THE SURVEY (my scratch, removed after; STATED until a test holds it), 240 rides, seeds 20261202 to 20261261, both forms, both riders, 87 s, 8:03 to 8:04 AM, with the classifier as committed: his steps deeper 0; the body's strides at him 4 in 2 rides (plain form, the other rider). In the open 3 (seed 20261207, ticks 1110 to 1112: inside 0.00256, 0.00130, 0.00004 L; the body moved 0.03000 L each; 0.99 L from the ring's wall). At a wall 1 (seed 20261252, tick 708: on the locked ring's wall, inside 0.00855 L, the body moved 0.02051 L). No measure speaks against (b).
- NOT RUN: the whole npm test; anything on boss_roles_builder's head. DISK: 2,170 MB free (under the 2,500 said at 7:19 AM); no new tree.
- MAILED: 8:20 AM the hand-in to the lead.

## Dec 7, 2026, 7:34 AM MT: HAND-IN 2b9d2321813730d6d671260000be0bea918819ad for the round after T56: main c1274b26 merged under the Herald's count

- THE LEAD (7:18 AM, STATED): round T56 is main c1274b2614aaa9fc2bd97ac4bbefd1bd6f8b57e9; for the round after, ONE sha over it with the landed main merged under the work, measured anew on the merged tree, MANIFEST said, every stored ride that moves named; no ride stored by an owner.
- THE SHA: 2b9d2321813730d6d671260000be0bea918819ad, pushed as agent/signs-a-herald-count (ls-remote read equal); a merge, parents 85ef0b75002470a96ec8e9bd088072472b24b36b and main c1274b26; no conflict; it replaces 85ef0b75. Main fetched by its full sha with the blob filter.
- AGAINST MAIN c1274b26, MEASURED by git diff --name-only: one path, tests/sim/boss/warlord-la7-ride.test.ts. src/data/MANIFEST.json does not move against main (T56 moved it against 82bb6099: the head says 136ea754261b). No stored ride moves; none stored by me. T56 touched src/sim/boss/warlord.ts, warlord-la1.ts, index.ts and bombardier.ts (J2's), read by name alone.
- MEASURED on 2b9d2321, the tree clean, each run alone on my machine and niced: `npx vitest run tests/sim/boss/warlord-la7-ride.test.ts` exit 0, 14 of 14 (7:19:37 to 7:19:49 AM), the two seeds green on T56's rules; `npx tsc --noEmit -p .` exit 0 (7:19:50 to 7:20:30 AM); `npx vitest run tests/sim/boss tests/sim/cards tests/sim/chests tests/app/chest-show tests/app/hand-moment` exit 0: 325 files passed, 4 skipped (the four .measure files), 0 failed; 6,027 tests passed, 37 skipped, 13 todo, 0 failed (7:20:36 to 7:30:57 AM); `node tools/pre-push.mjs` (7:31:06 to 7:33:01 AM): tests/tools 35 of 35 files, 674 passed, 1 skipped, 0 failed; tests/sim/contract 96 of 96 files, 724 passed; the guards 4 of 4 files; the data set EQUAL (17 stored rides); the tool's exit is 1, REFUSED on the one skip of tests/tools/review.test.ts that needs references/ (not on my disk: not measured on this host, no red); `npm run build` exit 0 (7:33:07 to 7:33:46 AM).
- THE STANDING KNIGHT ON T56'S RULES, the committed test's own print (MEASURED, held by no check): seed 20261207: 3 strides, once laid over him, deepest 0.00256 L, 3 ticks running; seed 20261252: 1 stride, once, deepest 0.00855 L, 1 tick: the same as on main 82bb6099. The survey of 240 rides was not run anew: its figures stay those of 82bb6099, STATED.
- MAILED: 7:19 AM the disk (2,234 MB free after the merge's checkout, under the 2,500 the lead named); 7:34 AM the hand-in.
- NOT RUN: the whole npm test; the 240 rides on this tree; J2's head. PICKS: none. Disk: 2,172 MB free.
- WAITING ON: the lead's ruling on the standing knight; his word on the O1865 sheets; O1758's and O1856's shas; J2's a001a4c3 on main for the two stale WAITS comments.

## Dec 7, 2026, 6:22 AM MT: 85ef0b75 TAKEN for the round after; the standing knight waits on the lead's ruling; my owed rows read

- THE LEAD (6:21 AM, STATED): 85ef0b75002470a96ec8e9bd088072472b24b36b is TAKEN for the round after; my correction of the line numbers is read; the standing knight's figures are taken as STATED and his ruling is owed (he reads ENEMIES-bosses.md l.128 and BALANCE-feel.md l.250 first, then one mail to me and to J2). I build no number on it before that.
- MY OWED ROWS, read in OWED rev 167 (agent/phase2-map 86ca4995e0be781dc9b6b8c046f80d69a1795f44, work/OWED.md, by the API, no fetch; STATED): ten rows under E, none waits on me alone: O53 and O54 on the weapons' builder; O196 on the scaffold's and the apps' builders; O336 on the lead (Phase 4); O1383 and O1865 on the lead; O1580 not owed; O1758 and O1785 on the second screens' helper (and the sheets' builder).
- O946, ONE THING OF MINE FOUND DONE (READ on the tree of 85ef0b75, whose one commit over main 82bb6099 does not touch these files): the PICK mark's comment says RULED BUILD-41B 3 at src/sim/boss/marksman-la3.ts l.30 and src/sim/boss/marksman-la2.ts l.30. What stays of the row is the play review of Acid Backwash, not mine to run. One line to the mapper.
- OWED BY ME, NOT YET DUE: the two stale WAITS comments of warlord-la3.ts and warlord-la4.ts when J2's a001a4c3 is on main; O1856's one line after the apps' builder's fact; O1758's test over the helper's and the sheets' builder's sha.
- NOT RUN: anything since the hand-in. Disk 2,812 MB free at my last reading.

## Dec 7, 2026, 6:11 AM MT: HAND-IN 85ef0b75002470a96ec8e9bd088072472b24b36b: the Herald's stride at a standing knight is no step of his (warlord-la7-ride.test.ts)

- THE LEAD (5:49 AM, STATED): YES to my pick: I mend ride() myself as J2 words it; the body's strides counted beside and printed; the two checks stand as worded; red first on one of my two seeds; ONE sha over main 82bb60995024b81c7349015be89c2c66b506280a, J2 merges it under his; one measure added: the standing knight (deepest inside the body circle, steps running), a number held only where a line of the plan says it.
- THE SHA: 85ef0b75002470a96ec8e9bd088072472b24b36b, pushed as agent/signs-a-herald-count (ls-remote read equal); ONE commit, its one parent main 82bb6099; one file, tests/sim/boss/warlord-la7-ride.test.ts (105 lines in, 7 out). src/data/MANIFEST.json does not move. Main was fetched by its full sha with the blob filter (3,283 MB free before; 2,835 after the checkout).
- THE MEND: `stepOf` reads a tick against the places of BEFORE the step. HIS: he ends inside the circle the body stood on before the step, and nearer its middle than he stood. THE BODY'S: its circle ends over the place he stood on, nearer than it stood. ride() counts his steps as before (wide, grace, neither), the body's strides beside them (`strides`), and the standing knight (`stood`: times a stride laid its circle over him from the rim or from clear, deepest inside the rim in L, most ticks running). MY READING, said to the lead and to J2: "inside the rim" is taken against the body's place of before the step (J2 took the body's place now), so a knight who nears a body that strides over him is the body's stride; a pure case holds it. The two checks that stood at l.175 and l.179 stand as worded, at l.224 and l.229; no check taken away; `into.wide` above 0 (the under rider) still holds that his steps are counted in a ride.
- NEW CASES: two rides (the plain form, the other rider, seeds 20261207 and 20261252: seeds of the test) and four pure cases of stepOf on places laid in the knight's own radius. The rides print their strides and the standing knight; they hold no number of them.
- RED FIRST, MEASURED 5:52 AM on main 82bb6099 with the two new rides alone added: npx vitest run tests/sim/boss/warlord-la7-ride.test.ts exit 1: 2 failed (both on into.neither: expected 1 to be 0), 8 passed. After the mend (5:54 AM): exit 0, 14 of 14.
- MEASURED on 85ef0b75, the tree clean, each run alone on my machine and niced: `npx tsc --noEmit -p .` exit 0 (5:57:01 to 5:57:21 AM); `npx vitest run tests/sim/boss tests/sim/cards tests/sim/chests tests/app/chest-show tests/app/hand-moment` exit 0: 317 files passed, 4 skipped (the four .measure files of tests/sim/boss), 0 failed; 5,912 tests passed, 37 skipped, 12 todo, 0 failed (5:57:21 to 6:06:39 AM); `node tools/pre-push.mjs` (6:06:46 to 6:08:50 AM): tests/tools 35 of 35 files, 674 passed, 1 skipped, 0 failed; tests/sim/contract 92 of 92 files, 675 passed; the guards 4 of 4 files; the data set EQUAL (16 stored rides); the tool's exit is 1, REFUSED on the one skip of tests/tools/review.test.ts that needs references/ (not on my disk: not measured on this host, no red); `npm run build` exit 0 (6:09:00 to 6:09:48 AM; 0 paths not relative, 0 outside addresses).
- THE STANDING KNIGHT (a scratch copy of the committed ride() with a loop over seeds 20261202 to 20261261, both forms, both riders, on main 82bb6099's rules, 5:54:41 to 5:56:00 AM, exit 0, removed after; a probe's figures, STATED until a test holds them; the two seeds' own lines are printed by the committed test): 240 rides; his steps deeper with stilts not wide and no grace: 0; his steps under the planted stilts: 8,498; every ride stood on the rim; the body's strides at him: 12, in 4 rides, all of the plain form's other rider; twice a stride laid its circle over him from the rim: seed 20261252 deepest 0.00855 L for 1 tick, seed 20261207 deepest 0.00256 L, 3 ticks running; then on the rim or clear. The stronger form and the under rider: 0 strides. The two other rides with strides are not named by seed (UNKNOWN: my survey printed only the rides where he stood inside the rim).
- NO NUMBER HELD: no line of the plan says what a WALKING body does to a standing knight: game-plan/ENEMIES-bosses.md l.128 says "Walking into a resting boss gives a soft shove, no damage"; game-plan/BALANCE-feel.md l.250 says Giant, Boss and Lord bodies are solid-slide, zero hard pin. Printed and reported; the lead rules.
- A FAULT OF MINE, MENDED BY A LINE: my hand-in mail named the two checks at l.227 and l.231, typed unread; READ, they stand at l.224 and l.229; corrected to the lead and to J2 in the same minute.
- MAILED 6:10 AM: the hand-in to the lead; the sha and my one difference of reading to J2.
- NOT RUN: the whole npm test; J2's head e7a0a574 (the rides differ there; the survey's figures are main's).
- PICKS: none of the game. Disk: 2,812 MB free.
- WAITING ON: the lead's word on this sha and on the standing knight; his word on the O1865 sheets; O1758's and O1856's shas.

## Dec 7, 2026, 5:48 AM MT: J2's red of my warlord-la7-ride test: a fault of my test's count; probed, mailed, nothing built

- J2 (5:45 AM, STATED): on his head e7a0a574849621f55b3a7c5c8d5fd161517b68ff (the guards' turns, not pushed) tests/sim/boss/warlord-la7-ride.test.ts l.179 goes red (into.neither 1): the Herald steps back toward its banner over a knight who stands on its rim, the distance falls inside the rim, and my ride() calls it a step of his. His pick: a step is HIS only where the knight is nearer the body's place of before the step.
- MEASURED 5:46 to 5:47 AM, alone, niced, on 019ad5ff610d553390a3aff49f2d6e7a6114a730: the file as it stands, npx vitest run tests/sim/boss/warlord-la7-ride.test.ts exit 0, 8 of 8. By a scratch copy of the file with ride() widened (the places of before the step kept; removed after; a probe's figures, STATED until a test holds them): seeds 20261202 to 20261261, both forms, both riders, 240 rides, exit 0 in 78 s: 2 rides count into.neither above 0 (plain form, the other rider, seed 20261207 tick 1110 and seed 20261252 tick 708, one step each); in both the body moved on that tick (0.030 and 0.021 L) and the knight did not (0.00003 and 0 L); by J2's count 0 of 240 are a step of his.
- THE FAULT IS MY TEST'S: l.135 counts every tick the distance falls inside the rim as his step; BED_SEEDS stood clear by chance. No fault of the rules is shown by it.
- MAILED 5:48 AM to the lead (and a line to J2): I read it as J2 does. MY PICK: I mend ride() as he words it, the body's strides at him counted beside and printed, l.175 and l.179 as worded, red first on one of the two seeds, ONE sha over main 82bb6099 for J2 to merge under his; the other way a lend of those lines to J2. Disk 3,283 MB free, under 4 GB, said before the fetch.
- NOT RUN: J2's head; the whole npm test; the quick list. The main clone is clean on 019ad5ff.
- WAITING ON: the lead's order by name for this; his word on the O1865 sheets; O1758's and O1856's shas.

## Dec 7, 2026, 3:59 AM MT: T55 landed (read); one row of outside-rides lent to the marks' painter; two WAITS comments of mine owed after J2's sha

- THE LEAD (12:53 AM, STATED): round T55 is main 82bb60995024b81c7349015be89c2c66b506280a; the next is the movers round, joined by the lead; a piece not handed in yet is ONE sha over this main; no stored rides recorded by an owner. Nothing of it is fetched by me yet (disk 3,284 MB free at my last reading, under 4 GB: said before a fetch).
- THE MARKS' PAINTER (3:58 AM, STATED): his new dev lay src/world/marks/dev/edge-lay.ts is red in tests/sim/cards/outside-rides.test.ts l.155 for want of a row. MY ANSWER (3:58 AM): his pick (a): I LENT him that one row of tests/sim/cards/outside-rides.list.ts by name (sets ['place'], between cut.ts and entry-lay.ts), to commit under his own sha; nothing else of the file. STATED: his file read at fd6e20a16417cbb59bb9f8f907c684c135e72fda by the API, no fetch: its one write of the list's kinds is state.rider.pos (l.48). NOT RUN by me. One line to the lead.
- OWED BY ME, said by J2 (2:53 AM, STATED): when his a001a4c30cc51c16e211ed8bd723ea5ca40c0e51 lands (O297, the round after the movers round), two WAITS comments of mine are stale: src/sim/boss/warlord-la3.ts l.44 to l.47 and src/sim/boss/warlord-la4.ts l.38 to l.40 ("nothing is written on a guard"): from that sha the role writes goTo, harmlessUntil and pausedUntil on its guards; what still waits is the reader of harmlessAt for a body's touch. I mend the comments in my next rev of those files over the main that holds his sha; no seam moves.
- WAITING ON: the lead's word on the O1865 sheets; for O1758 the helper's and the sheets' builder's sha; for O1856 the apps' builder's fact.

## Dec 7, 2026, 12:30 AM MT: a YES to the apps' builder for one line of my wiring test; the second T55 head read; nothing committed of code

- THE LEAD (11:33 PM Dec 6, STATED): the second T55 head is trial/t55 657fe2408c68602f7e04ca25c07482bc87446e52, not main; where my sha holds 9909ab68 under, I merge the second head under at my next hand-in, one sha. No answer needed; none of it is fetched (disk 3,284 MB free).
- THE APPS' BUILDER (12:28 AM, STATED): by the lead's order of 10:49 PM ui.chestShow gains step, steps, place, count, sinceFlash, rays, steady in src/app/core.ts; my tests/app/chest-show/wiring.test.ts holds the whole word by toEqual on eight lines and would go red on the new keys. He asked to turn them to toMatchObject.
- MY ANSWER (12:29 AM): YES to a change in his sha, in one form: the reader `given` (l.64) narrowed to part, locked and gold, every toEqual left exact, so a missing or moved one of the three is still red and the new keys ride free; the new keys are his to hold in his own test against the player. MEASURED on 019ad5ff610d553390a3aff49f2d6e7a6114a730 with that one change, alone, niced: npx vitest run tests/app/chest-show/wiring.test.ts exit 0, 18 of 18; npx tsc --noEmit exit 0. NOT RUN: it over his new keys. My tree was put back (git status empty); I commit nothing of it. One line to the lead for his record.
- WAITING ON: as below.

## Dec 6, 2026, 11:32 PM MT: O1865, the chest's other shows on the built page of main 6315bbcc: five sheets mailed, no code changed

- THE ORDER (the lead, 9:43 PM, STATED): what ends the peak: no fault, closed. O1758 by my way (a), as one piece with the second helper's row, later: he lays CARRY.json with chest_lock_in and its twelve files, the sheets' builder moves the hold of well.art.chosen, then my red-first test over their sha, the two unskipped cases, the picture-memory check and the stills of the three locks in four windows. Meanwhile this row: the chest's other shows, hand-set tapes, driven, computer and upright phone, a sheet a state.
- HOW (all of it scratch under /tmp, nothing committed; every figure here is my probe's, run on the page and held by no test: STATED until a test holds it): the page built from main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8 (npm run build, exit 0), software drawing; a tape handed by loadReplay, each step taken by toTick, each picture by gamePng at alpha 1 and named by its sha256; a still kept where the picture is not the one of the step before. Where the app's own press was needed (Continue on a change's reveal, which a played tape cannot give: src/app/core.ts l.2014, STATED) the same tape was handed as a live run (startRun, queueInputs, advance), its state hash equal to the played tape's at that step, and the control pressed by a real pointer at the box controls() names.
- ONE PLACE (HAND-SET: judged/la1-1-none-seed-20261202-wide.json, the chest opening on 36094, and -phone-upright.json, on 33697; inputs from the opening left out, one skip laid on +257): 258 steps: lands 48, lid 60, rise 90, one lock 30, peak 30; six stills; in the lock nothing changes but the gold figure.
- FIVE: no kept tape holds a chest of five and none a chest of source war. The five shown is the second chest of the game's own rider on this main: node tools/judged.mjs --ride LA1.1 --rider none --seed 20261221 --window wide,phoneUpright --out (scratch); the seed was found by reading the plan draw chestDrop of chest 2 for seeds 20261202 to 20261261 (0.97 or more is a five by every odds table). wide opens on 21888 (elite), upright on 20149 (boss); an Evolution ready in both. HAND-SET: skip on +107, then Not now or the change on +138. After Not now: rise 90, five locks 150 (the gold figure alone), chest_peak_five one still for 120 steps with no rays, then chest_war_chest. With the change: no rise, lock or peak; the reveal, then Continue, then chest_war_chest. The wide ride had nothing left to rank: all five places are gold, drawn as the chest and one line. chest_peak_five is named by src/ui/binders/chest.ts l.666 (STATED), so the earlier reading "named by no .ts" does not hold.
- THE EVOLVE OR FUSE CHOICE WITH NOT NOW: the third chest (three places, an Evolution and a Fusion) of the rider all at seed 20261253 on this main; wide opens on 19647, upright on 19504. The choice stands from +108 till a press; after Not now 252 steps (rise 90, three locks 90, peak 72), then the summary.
- REDRAW (1) UNUSED AND USED: start.purchases.chestRedraw set true BY HAND on the judged 20261202 tapes, first chest (wide 24946, upright 25167), the rider's Collect on +20 kept, a chestRedraw prompt laid by hand on +61: on the step after it the third place is another, the button reads Redraw (0), dimmed, with "Used this run".
- REDRAW (1) DIMMED WITH ITS REASON: owned by hand on the judged 20261203 tapes, second chest (one place, the change taken; wide 16521, upright 17185): the summary stands behind the reveal's Continue; live driven: Redraw (1) dimmed, "Nothing to redraw in this chest", controls() names the button not enabled, and a pointer press on it changes nothing.
- MY FAULTS, by the kinds of kit/FAULTS.md rule 40 (how grave is the reviewers' to say): flicker or pop: every change in every state is a cut between stills, the redraw too, and from the peak to the summary the places are laid anew. Parts pass through each other: wide, the cards stand over the chest's raised lid at the peak and in the summary; upright, the last card of the peak of three and of five lies over the chest. Empty or unfinished area: the peak of five (one still, no rays; how Flashing stood: UNKNOWN); the wide summary of five draws no chest; the one card of a one-place summary stands left in a row laid for three, its parchment holding the one word Evolution; the upright summary of three draws no chest; wide, the reveal's moment 2 has no picture of its own (moments 1 and 2 are one still for 143 steps). Visible seam or edge: the upright summary with Redraw (1) shows the list's gold bar at the cards' edge. Flat or plastic material: the plain name band of the card in the wide summary of five. Sound: NOT READ.
- NOT REACHED BY A HAND-SET TAPE: a chest of source war. No kept tape rides a Runner level, and the game's rider on LA1.7 at seed 20261202 (both windows, my rides) let the Runner escape (the event bossEscaped), so no war chest dropped. On a played tape, nothing behind Continue.
- MAILED 11:31 PM to the lead (the five sheets) and 11:32 PM one line to the second screens helper (the same sheets). The sheets: o1865-1-one-place.jpg, o1865-2-five.jpg, o1865-3-choice-not-now.jpg, o1865-4-redraw-unused-used.jpg, o1865-5-redraw-dimmed-reason.jpg, scratch, in the mails.
- A MISTAKE OF MINE, MENDED: my thinning of the kept stills removed the middle stills of the five's locks while the reading ran; the steps had been read (their sha256 stand in the record), and I took the last step of each lock again by single steps for the sheet.
- NOT RUN: any test, tsc or build of my branch (no code changed since 019ad5ff610d553390a3aff49f2d6e7a6114a730); sound; the ipad and phoneSideways windows; Reduce Motion and Quick Chests. The two windows were read side by side (two pages at once): a driven reading, no time of it is given. Disk: 3,284 MB free after the scratch stills were thinned; no fetch made. The main clone is back on 019ad5ff, clean; its dist/ is of 6315bbcc.
- WAITING ON: the lead's word on the sheets; for O1758 the helper's and the sheets' builder's sha; for O1856 the apps' builder's fact.

## Dec 6, 2026, 9:41 PM MT: what ends the chest's peak (no fault); the reading and my way for O1758 mailed, nothing built

- THE LEAD (9:35 PM, STATED): the strip is looked at and answers O1500. His finding: the show stands as four still pictures over 288 steps, its motion and light are owed, a new row with a look first by the second screens helper; nothing of mine to change. My pick YES: the capture builder gets the four opening steps. My next row: what ends the peak, then O1758 by the way I judge best, one line to him first.
- WHAT ENDS THE PEAK: NO FAULT. On a live page the app's show counts its steps and on the step after its last sends the rules one `skip` of its own (src/app/core.ts l.1394 and l.1640, STATED); the summary with Collect stands on that step and arms by the rules' guard. A ride played back is sent no skip, so there the peak stands until the tape's own press: that is why it stood in my hand-set strips 3 and 4. Both halves are held by tests/app/chest-show/wiring.test.ts (the cases at l.174 and l.359), MEASURED green on 019ad5ff at 9:37 PM: 2 files, 19 tests passed, the file run with a scratch probe beside it in one vitest call.
- THE SCHEDULE (MEASURED by that scratch probe of chestShow on the game's data, not committed; a figure of my own probe, STATED until a test holds it by number): of one place 258 steps (lands 48, lid 60, rise 90, lock 30, peak 30); of three 360 (three locks of 30, peak 72, steps 288 to 359); of five 468 (five locks, peak 120); the guard 21 steps; 60 steps a second. In the wide judged ride the summary would come on step 24946 + 360 = 25306 with nobody pressing.
- MAILED 9:38 PM: the lead (the answer above) and the capture builder (a rider that waits presses nothing from the opening to +360 and Collect once from +382 on).
- O1758, THE READING (STATED from main 6315bbcc's own files unless said): the lock's composed tiles are the kit's well.art.chosen.png, 564 by 540 px, 1,218,240 B loaded, today in the hold menus with 231,712 B kept (pipeline/PICTURE-MEMORY.tsv l.330; the px MEASURED from the file's header). Moved to the base the peak rises by 986,528 B, 281.1 MB to about 282.1 MB of 300 (l.367; my arithmetic, no ledger made anew). The reason of the ruling of Dec 6, 4:21 AM (the join over the 297 line) is gone.
- MY WAY, mailed 9:41 PM: way (a), carry chest_lock_in as composed, as one piece with the second helper's row of the show: CARRY.json, its twelve files, his turned count and his two skipped cases are his; the hold's move is the kit's or the sheets' builder's; mine, red first over their sha, is a test that each lock stands on its own file on the core, then the two unskipped cases, the picture-memory check and a still of each lock in the four windows MEASURED on the join. No line outside mine is touched without leave.
- WAITING ON: the lead's yes or another way for O1758.
- NOT RUN: the whole npm test; the quick list (no code changed since 019ad5ff).
- DISK: 3,572 MB free (MEASURED 9:40 PM). The main clone stands on 019ad5ff, clean (the scratch probe removed, `git status --short` empty, MEASURED).

## Dec 6, 2026, 9:21 PM MT: O1500's strip mailed (the first chest of the judged ride, played and driven); 019ad5ff TAKEN FOR T55

- THE LEAD (8:42 PM, STATED): 019ad5ff610d553390a3aff49f2d6e7a6114a730 is TAKEN FOR T55; the strip's sheet to him, it rides no round before his look.
- THE STRIP (mailed 9:21 PM with five files: o1500-strip.md and four strips; scratch tools in /tmp/e/strip55, nothing committed, no code changed). Tree: main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8 detached, `npm run build` exit 0 (MEASURED); each run alone, niced; software drawing. Every figure below is my own probe: STATED until a test holds it.
- PLAYED BY THE PAGE'S OWN LOOP (MEASURED, wide): `?mode=autopilot&window=wide&replay=judged/la1-1-none-seed-20261202-wide.json` plays the judged ride (seed 20261202, LA1.1) to the first chest and past Collect, 0 faults, 0 outside requests; 1,273 s wall for 25,051 steps, 20.2 steps a second where the rules step 60 (250 to 424 ms a frame, at most 6 steps a frame).
- DROP TO COLLECT on that page (MEASURED): drop step 24869, a Level Up hand opens on the same step; hand closes 24913 (44 steps, 6.42 s); reveal 24946 (33 steps, 1.87 s); summary 24967 (21 steps, 0.94 s); field back 24988 (21 steps, 1.60 s); whole 119 steps, 10.83 s of this machine.
- THE JUDGED RIDER CUTS THE SHOW (MEASURED by the rules' trace, four tapes): chestCollect at the opening +20 and +41 steps; only chest_lands is drawn (21 steps), then the summary. The lid, the burst and the peak are on no judged ride.
- DRIVEN (MEASURED): the four judged rides, 9 stills a window; in wide the driven pictures of the reveal and the summary are byte for byte the played ones (sha256 74e94312fc4b, 11c836318db3).
- HAND-SET, DRIVEN (MEASURED, four windows): the tapes with every input from the opening step on left out: chest_lands 48 steps, chest_open 60, chest_burst 180, then chest_peak_three; opening to peak 288 steps. Wide read step by step (320 steps, 69 runs of one picture): the open lid is one picture for 60 steps; the burst's first picture stands 92 steps, then the gold figure counts.
- UNKNOWN: what ends the peak and how long it stands (it stood to the scan's end, 613 steps in wide; a replayed page gives the rules no input of its own, src/app/core.ts l.184 STATED).
- NOT RUN: the other three windows by their own loop (toTick is refused on the clock drive); the step-by-step read in ipad and the phones; the whole npm test.
- PICK said to the lead: a judged tape whose rider does not press in the show is the capture builder's; else my next row is O1758 on the way he names.
- DISK: 3,573 MB free (MEASURED). The main clone is back on 019ad5ff, clean.

## Dec 6, 2026, 8:33 PM MT: HAND-IN FOR T55: 019ad5ff610d553390a3aff49f2d6e7a6114a730 (main 6315bbcc merged into a8da4efb)

- THE LEAD (8:19 PM, STATED): round T54 is landed as main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8; merge it, hand in one sha by 9:35 PM for T55; the trailer check before every push; then O1500's strip on this main.
- THE SHA: 019ad5ff610d553390a3aff49f2d6e7a6114a730 on origin agent/signs-a-pure-doors (ls-remote MEASURED), a merge of main 6315bbcc into a8da4efba50dcc97428cdd5081989e279ffe9a58, no conflict; tree 393a48c1905663d5f2d876b107c40ae4e53238b1.
- MEASURED on its own tree, alone on my machine, niced, 8:19:48 to 8:32:53 PM: `npx tsc --noEmit -p .` exit 0; my quick list 335 files passed, 4 skipped, 6,051 tests passed, 37 skipped, 12 todo, 0 failed; `npm run build` exit 0 (0 paths not relative, 0 outside addresses); the 11 mutants of src/sim/cards/told.ts and src/sim/chests/after.ts over tests/sim/cards and tests/sim/chests: 11 of 11 red, tree clean after.
- THE TRAILER CHECK (MEASURED): `git log 6315bbcc..HEAD` with the lead's format, 17 lines, 0 with an empty middle field, the merge included.
- src/data: tree 14058454 on the sha and on main (MEASURED by rev-parse); src/data/MANIFEST.json does not move.
- NOT RUN: the whole npm test; the 14 stage-fact mutants on this tree (last MEASURED on 9b23475d).
- PICKS: none new. Standing: chestTold tells none and does not throw for a change not ready (exact-rules l.61, D8); the kept probe pins no digest.
- DISK: 3,858 MB free before the fetch (said to the lead, under 4 GB), 3,690 MB after the runs (MEASURED).
- MAILED: the lead (the hand-in) and the second helper (the sha I owed him), 8:33 PM.
- NEXT: O1500's strip on main 6315bbcc.

## Dec 6, 2026, 6:57 PM MT: a8da4efb TAKEN in the place of 9b23475d; my next row is O1500's strip, begun at the landed main's name

- THE LEAD (6:53 PM, STATED): a8da4efb TAKEN for the round after T54 in the place of 9b23475d (it holds it whole); the outside line in tests/app/card-share.test.ts stands; 549dfb27 is in the landing head aa73b7e9 (cut 6:46 PM). At his name of the landed main: merge it into a8da4efb, measure again (tsc, the quick list, build, the mutants), hand in ONE sha. c2d19355 rides J2's head.
- MY QUESTION (6:55 PM) AND HIS YES (6:57 PM, STATED): I hold no row that waits on nothing (OWED rev 152 read by gh api, no fetch); O1128 and O1455 read stale (NO SWAP stands, said to the mapper in one line at 6:55 PM). MY NEXT ROW: O1500's strip, the show of the first chest of the judged ride of each of the four windows, through the built page, each still naming its replay and its step; begun after the merge and the hand-in of the one sha.
- ONE THING MORE FOR THE STRIP (the lead, STATED): say on the strip which stills are the page played by its own loop and which are driven; if the judged ride can be played by the page itself up to the first chest (the capture builder's door, npm run view), take the show from the drop of the chest to Collect on that played page and write the times between its moments beside the stills.
- UNTIL THE NAME: nothing built, nothing fetched.

## Dec 6, 2026, 6:50 PM MT: the stand-in's row built ahead as a8da4efb (the doors ask the weapons' pure forms alone); 549dfb27 TAKEN for T54's landing

- THE LEAD (6:34 PM, STATED): 549dfb27 TAKEN FOR THE LANDING OF T54; "Fetch nothing until then and carry on with your next row."
- WHAT I DID: a8da4efba50dcc97428cdd5081989e279ffe9a58 (origin agent/signs-a-pure-doors), two commits over 9b23475d (holds main d76bc4f5 by that merge); RED 9b9192674e33861ae99032d8473019c2d48f268e under it. cardTold, slotReady (src/sim/cards/told.ts) and weaponsAfter (src/sim/chests/after.ts) ask readyIn, mutationAfter, recipeAfter of src/sim/weapons/recipes.ts; copyOf and collecting are gone. New tests/sim/cards/pure-doors.test.ts (the three emitting forms refuse there; the doors must still answer). Outside line by the lead's yes of 5:44 PM, the apps builder told at 6:37 PM before it: tests/app/card-share.test.ts, the import loses copyOf and the test holds its own.
- MEASURED, each alone, niced. RED on 9b919267: the new file 9 failed, 1 passed (6:36 PM). On a8da4efb's tree: tsc 0; the quick list with card-share, held-tag, hand-told, G2's four hand-* and fusion.test.ts: 327 files passed, 3 skipped; 5,909 passed, 31 skipped, 12 todo, 0 failed (6:41:15-6:49:34 PM); build 0 (6:50:08 PM); mutants 11 of 11 red (script /tmp/e/eased/mut_pd.py, 6:38:39-6:41:05 PM, tests/sim/cards and tests/sim/chests).
- src/data tree = main's (d5b83002, read by rev-parse): MANIFEST does not move.
- NOT RUN: the whole npm test; the built page in a browser.
- PICKS: none new.
- WAITING ON: the lead naming T54's landed main (then merge it into a8da4efb and measure again); O1758 on the way he names.

## Dec 6, 2026, 6:24 PM MT: the two reds of outside-rides on the head of T54 cured as 549dfb27 (the list's two rows)

- THE ORDER (the lead, 6:21 PM, STATED): tests/sim/cards/outside-rides.test.ts 2 red of 46 on trial/t54 e962ba75; say which file lacks its row and what of dev.ts moved, and cure it as one commit over the head.
- MEASURED on e962ba75 (fetched by its full sha; disk 4,004 MB before, 3,750 MB after), the file alone, 6:21:37-43 PM: 2 failed, 44 passed. (1) assets-src/body-la1-brigand-crossbowman/landed-ride.mjs has no row (commit 996cadd76, the knight's painter's (Q4) tool, joined by the trial's merge 2a95ce13b); (2) src/scenes/level/dev/dev.ts now writes fightsDone and clock.wave by hand (foxRide l.1657-1658, commit be595bd2e; ashRide l.1845, commit cbfcefe29; joined by the trial's merge 05e96a103).
- THE CURE: 549dfb273adb7d7b11c946d9a1dc8b8769fe3b10 (origin agent/signs-a-t54-list), one commit over e962ba75, one file, tests/sim/cards/outside-rides.list.ts: a new row for landed-ride.mjs (Q4, start); dev.ts's row to start, fights, wave, health, place, its reason naming the two rides and HAND-SET.
- MEASURED on it, each alone, niced: the file 47 passed, 0 failed (the new row is one more test), 6:22:48-52 PM; tsc 0; tests/sim/cards and tests/sim/chests 23 files, 557 passed, 0 failed, 6:22:58-6:23:25 PM.
- NOT RUN: the whole npm test, the rest of the quick list, the build.
- SAID BY RULE: the branch stands over the trial's head, whose src/data tree (14058454) is not main's (d5b83002), by the lead's order; my commit moves no data.
- PICK: both rows written by my pen without asking Q4 or F (the list is mine; their files untouched).

## Dec 6, 2026, 6:16 PM MT: two tests of bombardier-la5 re-seated for the role's row O1807, as c2d19355 (asked by J2, the roles builder)

- THE ASK (J2, 6:06 PM, STATED): on his agent/boss-2 21d3cbbd the Bombardier, in a locked ring, walks in before a Powder Ring where it stands farther from the ring's middle than ring.r less kit.ring.awayL (the lead's ruling of 4:52 PM on O1807, as J2 states it); two tests of mine that hold the signature against the plain kit go red, a cluster standing on his way in.
- WHAT I DID: c2d193553f0b9d5df639d5f84671b8192b2741c3 (origin agent/signs-a-bomb-reseat), one commit over main d76bc4f5, one file, tests/sim/boss/bombardier-la5.test.ts, +16 lines: a helper drawnIn(f) stands the body on its own line from the ring's middle at max(0, ring.r - kit.ring.awayL - NEAR), read from the fixture, after park(f) in both runs of "the rings are the kit's own ... through a whole loop" and "the stronger form's loop comes to the barrel after the mine ring". Every check kept. src/data and MANIFEST do not move (a test file alone).
- MEASURED, each alone, niced. On J2's src (his 23 changed src/** files read at 21d3cbbd by gh api, laid over main's tree uncommitted; not his whole head): the file before the re-seat 2 failed, 25 passed (6:07:18-22 PM); with it 27 passed (6:07:32-35 PM); my 29 land files of tests/sim/boss 585 passed, 0 failed (6:07:46-56 PM). On main d76bc4f5: tsc 0; tests/sim/boss 267 files passed, 3 skipped; 4,533 passed, 31 skipped, 11 todo, 0 failed (6:08:05-6:15:15 PM).
- NOT RUN: J2's head as a checkout, the whole npm test, the build.
- UNKNOWN: whether a walk in land 5 can be shut in by a cluster (J2 asked; I probed none).
- ALSO: G2 asked at 6:12 PM which sha to bind toolTold over; answered 9b23475d (toolTold and MountTold.id, over main d76bc4f5). The mapper's O1818 (the word id at l.135, l.153 of hand-detail.test.ts) read, waits on nothing.
- WAITING ON: the lead naming T54's landed main; O1758 on the way he names.

## Dec 6, 2026, 5:44 PM MT: 9b23475d TAKEN FOR THE ROUND AFTER T54; the stand-in's row is a YES after T54 lands

- THE LEAD'S WORDS (5:44 PM, STATED): 9b23475d received at 5:42 PM, after the cut of T54 (made 5:33 PM, on trial since 5:35 PM with my 543bcd60, d3de8f3e and 79346309): TAKEN FOR THE ROUND AFTER T54. Both picks stand. He names the joined head of T54 when it is pushed; then I merge the landed main when he names it and measure again.
- THE NEXT ROW, a YES, not begun: cardTold and chests/after.ts leave their stand-in (copyOf, collecting) for the weapons' pure forms, after T54 lands, red first, with one line to the apps builder before his test is touched.
- READ FOR IT (MEASURED by rg at 9b23475d): outside told.ts and after.ts, copyOf of cards/told is read by tests/app/card-share.test.ts alone, at l.29 (the import), l.215 and l.227; collecting by after.ts alone.
- WAITING ON: the lead naming T54's landed main; O1758 on the way he names.

## Dec 6, 2026, 5:42 PM MT: O1785, my part handed in as 9b23475d (the stage a door tells by the table's id; the chest's door of its places; the tools' probe kept)

- THE LEAD'S WORDS (STATED): 5:11 and 5:12 PM, O1785 ruled: no screen and no banner, the Level Up card whose pick brings the stage; my part YES, red first, one sha for the round after T54: mount also gives the stage's id as the table mutations names it; a test that every stage the door can tell has its three keys in the text; the toolTold probe made its kept test; the same fact by the same reader for a chest's reward, the fact alone. O1758 waits on two figures he asked of the kit and the pack; nothing of mine is built on it. 5:20 and 5:29 PM: YES to the one word id at three lines outside mine.
- THE PIECE: 9b23475da727ade32d095d81a6659778be87aff6 (origin agent/signs-a-stage-fact) = merge of main d76bc4f5 into 3f16f7861c095d541afcc35f090bfc486d2f66fd, over the RED rev ad86e89d46e09ac1433776b2f7c33633a954363b, over my TAKEN 6e4c5b19 (it carries 6e4c5b19 and G2's f2a9f506 in it, neither on main yet). 13 files are the piece's own.
- WHAT STANDS: src/sim/cards/told.ts: MountTold { element, stage, id }, stagesTold (the one reader of the weapons' stage events), stageId (the table's row of the element's word in small letters, the stage of that number; a stage the table lacks throws). New src/sim/chests/told.ts: chestTold(state, overlay) gives MountTold[][], one list a place, gone through as Collect goes (recipeAfter, the cards' place, mutationAfter after each). Read-only both.
- RED FIRST, MEASURED on ad86e89d (tests alone): 5 files failed, 2 passed; 6 failed, 30 passed; three files did not load for want of the chest's door. The two files of the kept probe (tool-told.test.ts, tool-told.real.test.ts) were green on arrival: no build is theirs.
- MEASURED on 9b23475d, each run alone and niced, the main clone: tsc 0 (5:31:39 to 5:31:50 PM); my folders, tests/sim/boss, the quick list, stored-rides, the weapons' reads, card-share, held-tag, hand-told, hand-detail, hand-words, hand-flight: 325 files passed, 3 skipped; 5,892 passed, 31 skipped, 12 todo, 0 failed (5:31:58 to 5:39:56 PM); build 0 (5:40:05 to 5:40:32 PM); mutants 14 of 14 red (5:40:44 to 5:41:51 PM).
- THE MUTANTS: M1 stageId takes another stage; M2 cardTold tells no stage; M3 the element given as the id; M4 the chest's build not settled first; M5 a rank not placed; M6 the stages not carried to the next place; M7 the change not made; M8 one stage a place at most; M9 the gold place reads the build as it stood; M10 Hold taken on a fallback; M11 Banish asked on a fallback; M12 a spent charge told ready; M13 Skip told ready on fallbacks alone; M14 Reroll told ready where no place would change. M9, M10 and M11 lived through the first run (72 passed each) and were killed by tests added before the commit: a gold place on an unsettled build; the made hands J2 and J3 pressed at every place.
- NOTHING MOVES, MEASURED: the tree of src/data is main's (git rev-parse of both gives d5b83002), so MANIFEST does not move; git diff --name-only of main against the sha names no file of src/sim/contract, loop, weapons, src/data or replays; stored-rides.test.ts is in the green list; the doors' tests hold hashState before and after each asking and checkReplay on the real rides.
- OUTSIDE LINES, by the lead's leave: tests/app/card-share.test.ts l.95 and tests/ui/binders/hand-detail.test.ts l.135 and l.153, the word id in each. The apps builder and G2 told at 5:30 PM, before the push.
- PICKS: (1) chestTold tells none and does not throw for a chosen change that is not ready (game-plan/GAME-PLAN-exact-rules.md l.61, D8; Collect throws there), as weaponsAfter gives the row as it stands; undone at the line marked in chests/told.ts. (2) The kept probe pins no digest: it is the probe's walk held to the plain rules of section C written in tests/sim/cards/tool-rules.ts with no word of the door; undone by pinning a digest beside its counts.
- SAID, NOT DONE: cardTold and chests/after.ts keep their stand-in (copyOf, collecting) though the weapons' pure forms stand, because copyOf is read by the apps' card-share.test.ts.
- A LESSON: my note that the chain of 6e4c5b19 held a data rev not on main was wrong at 5:30 PM: git rev-parse HEAD:src/data and d76bc4f5:src/data gave the same tree. Read it, do not carry it.
- NOT RUN: the whole npm test; tools/replay.mjs by hand. Free disk 4,008 MB after the build.
- TO THE MAPPER (5:25 PM): O1812 stands at 79346309, not 8560a198.

## Dec 6, 2026, 5:07 PM MT: 79346309 TAKEN FOR T54 (R-MARKS-RIDE, the pair as one piece, in the place of 8560a198); the readings of O1758 and O1785 mailed, nothing built

- THE LEAD'S WORDS (STATED): 4:55 PM, 8560a198 TAKEN for T54, my pick YES (WEAPONS_OWN stays by hand). 5:04 PM, 793463091bc70f73da4f3e1c47b75cc466cfaf06 TAKEN for T54 as my one sha in the place of 8560a198; the whole test is run on the joined head by the readers; next, the two readings in one mail.
- THE MARKS PAINTER (4:54 PM, STATED): 350ddcab71152826b55803e1a789850b34c1df29, one commit on main d76bc4f5, two files (src/world/marks/dev/lord-beam-still.mjs, lord-beam-sheet.py); his list 156 files with one red, mine to cure by the row; his tool run once.
- THE PIECE: 79346309 (origin agent/signs-a-marks-ride) = 8560a198, the merge of 350ddcab (62d16a5cb3c001068e39b342be02070b21aa65ee, the RED rev), one row of tests/sim/cards/outside-rides.list.ts after gust-lay.ts: owner the marks' painter (Q6), sets [fights]. Over 8560a198 three files move; src/data/MANIFEST.json does not (git diff --name-status, MEASURED). 350ddcab fetched by its full sha with 4,011 MB free.
- RED FIRST, MEASURED on 62d16a5c: outside-rides.test.ts 1 failed, 44 passed (the walk's word: lord-beam-still.mjs: fights, no row). With the row 46 of 46.
- MEASURED on 79346309, alone, niced, the main clone: tsc 0 (4:55:23 to 4:55:37 PM); my folders, tests/sim/boss, the quick list, hand-parts, stored-rides and the weapons' reads.test.ts: 313 files passed, 3 skipped; 5,746 passed, 31 skipped, 12 todo, 0 failed (4:55:44 to 5:03:06 PM); build 0 (5:03:06 to 5:03:47 PM).
- MUTANTS of the row, MEASURED before the commit, 4 of 4 red: sets [start]; [start, fights]; []; the file's name one letter short. A first try by sed changed nothing (46 passed) and is thrown away.
- NOT RUN: the whole npm test; the painter's tool; his list beyond my quick list.
- THE READING OF O1758, the chest's lock (mailed 5:06 PM, STATED unless said). The plan: systems l.295, SCREENS-run l.451 (three framed tiles). Twelve composed files stand in research/round7/compose/layouts/chest (listed by gh api, MEASURED); their tiles are the kit's part well.art.chosen, which only menus' files name on main (8 screens, rg, MEASURED), so a carried file of a ride's screen moves it to the base: its weight there UNKNOWN. Today each lock stands on the burst's file, the figure counting (PICK W8). Nothing of mine is to build: showFile lays the file the day CARRY.json names it. Ways: (a) carry as composed; (b) the composer lays the tiles on a part of the base; (c) W8 stays, the row closed as ruled. My pick (a) if the weight is small, else (c).
- THE READING OF O1785, the stage card (mailed 5:06 PM). The plan: text l.979 to l.985 (section 14) and systems l.321; no screen of the plan is named a stage card (rg over game-plan, MEASURED). card.mutation.stage and the 18 .line keys are read by no .ts of src/sim, src/ui, src/app (rg, MEASURED); the 18 names are shown. The fact is given already: cardTold().mount = { element, stage } (told.ts l.35). My pick: the stage card is the detail on demand of a Level Up card whose pick shows a new stage (the second screens helper's); my part, if yes: the stage's id on `mount`, a test of the three keys of every stage, the probe of toolTold kept in the same touch. Not my pick: a banner when the stage comes.
- OWED: the lead's word on the two readings. Disk 4,010 MB free (5:04 PM).

## Dec 6, 2026, 4:54 PM MT: HAND-IN 8560a198 FOR T54, the relic's rule asks the weapons' own rows; T53 is main d76bc4f5

- THE LEAD'S WORDS (4:46 PM MT, STATED): main is d76bc4f5fa369c3bba11f42389b0def180772ee1 since 4:33 PM, T53 landed; the cut of T54 is about 5:45 PM, a piece rides it as ONE sha with its figures by 5:35 PM. 0a3bf342 is joined by the lead in the cut. R-MARKS-RIDE lands as ONE piece: the marks painter hands me a sha over d76bc4f5 that holds his file, I lay the row over it red first, my child is the piece. My next (unread.ts, then readings of O1758 and O1785 before a line is built): YES. My second eye on the tile's sheets: taken.
- HAND-IN, mailed 4:53 PM: 8560a1988305019aaef35f5775f5d3ee63ed3754 (origin agent/signs-a-unread-reads), two commits over main d76bc4f5 (a plain child, no merge). Two files: src/sim/cards/unread.ts, tests/sim/cards/unread.test.ts. src/data/MANIFEST.json does not move (git diff --stat over main: those two files alone, MEASURED).
- WHAT: `readsOf` asks `WEAPONS[item]?.reads` (the weapons' row, WeaponDef, src/sim/weapons/frame.ts); the table by hand WEAPON_READS (24 rows) is gone; `Figure` is the weapons' own type, given on; the first three of WEAPONS_OWN are the weapons' FRAME_READS.
- RED FIRST, MEASURED: 1489c2e99ec77fbcd5fa3d6817b4f56b4b162b71, the test alone: 2 failed (the file names weapons of the registry; a row changed on a definition does not change the answer), 8 passed, tsc 0.
- MEASURED on 8560a198, alone, niced, the main clone: tsc 0 (4:45:10 to 4:45:25 PM); my folders, tests/sim/boss, the quick list, hand-parts.test.ts, stored-rides.test.ts and the weapons' tests/sim/weapons/reads.test.ts: 313 files passed, 3 skipped; 5,745 passed, 31 skipped, 12 todo, 0 failed (4:45:31 to 4:52:54 PM); build 0 (4:52:58 to 4:53:26 PM).
- MUTANTS, MEASURED before the commit, 7 of 7 fail unread.test.ts: a held weapon reads nothing; reads all; an unknown held thing reads nothing; the rows frozen at load; a table by hand back; the own list one short; the own list as the rows put together.
- NO ANSWER MOVES (MEASURED by the test of every relic beside every weapon, new and ranked, against the rows; and by count of the rows read on main: area 23, lasting 4, count 9, pierce 4, flight 7, share 9, the same as my table held).
- PICK: WEAPONS_OWN stays in unread.ts by hand and is not the union of the rows: two weapons' rows name mountSpeed, which the rider reads too, and the union would call a pick of the mount's speed unread. Held by the test to the rules' files, and each of its figures must stand in some weapon's row. Undone by one line.
- NOT RUN: the whole npm test; tools/replay.mjs by hand; no page looked at.
- OWED: readings of O1758 (the chest's lock) and O1785 (the stage card) to the lead, nothing built before; R-MARKS-RIDE on the marks painter's sha; the probe of toolTold as a kept test when told.ts is next touched.
- Disk 4,011 MB free (4:53 PM).

## Dec 6, 2026, 4:40 PM MT: 6e4c5b19 TAKEN; T53's SECOND HEAD bb603347, my list GREEN; what a player sees there, answered; main is d76bc4f5

- THE LEAD'S WORDS (STATED). 2:33 PM MT: 6e4c5b19 TAKEN for the round of the Level Up moment; my picks (a) and (b) YES; the probe of the state's hash becomes a kept test when I next touch told.ts, not before; the second helper's 0a3bf342 to be merged, or said a fast-forward of his part. 2:41 PM: T53's first head 1d699623; run my own list on it if a file of mine rode it. 3:04 PM: R-MARKS-RIDE, one row of tests/sim/cards/outside-rides.list.ts for src/world/marks/dev/lord-beam-still.mjs, a file in no main yet. 3:35 PM: the second head bb6033471442e706363891b0ad43d649b8ea8364; pieces for the round after are measured over it. 4:25 PM: one question, what a player sees different at a Level Up and at a chest on bb603347 against main 7e5612b0, and what of the moment is not in it.
- THE MAPPER (4:06 PM, STATED): two rows are mine: O1785, the stage card card.mutation.stage and its 18 .line keys, words no screen shows; O1758, the chest's lock, chest_lock_in not carried, its two cases skipped in tests/ui/binders/chest-show.test.ts.
- MY LIST ON bb603347, MEASURED, each alone, niced, the main clone detached at it: tsc 0 (4:30:46 to 4:31:01 PM MT); my folders, tests/sim/boss, the quick list, tests/ui/binders/hand-parts.test.ts and tests/sim/integration/stored-rides.test.ts: 312 files passed, 3 skipped (the three .measure files of tests/sim/boss); 5,739 tests passed, 31 skipped, 12 todo, 0 failed (4:31:11 to 4:39:05 PM). The stored rides play there (stored-rides 2 of 2, warlord-stored-rides 4 of 4). tests/app/chest-show/wiring.test.ts 18 of 18.
- A RUN THROWN AWAY: tsc in the side tree dusk-e-cards at bb603347 gave 70 lines, all of tests/world/effects (4:29:39 to 4:29:58 PM): that tree's sparse list leaves assets-src out. Not a fault of the head.
- THE WEAPONS BUILDER'S `reads` ROW (the lead's of 1:01 PM), MEASURED: 357d4ea9 is in bb603347 (git merge-base), and tests/sim/cards/unread.test.ts is 9 of 9 there: my table stands against his rows.
- ANSWERED AT 4:28 PM, what a player sees on bb603347 (read there by git diff and git grep; nothing of it measured on its built page). LEVEL UP, STATED from the code: a page driven by a tool counts no moment (src/app/game.ts l.218), so no still or film of the tools shows it. On a played page: the field stops and its dim comes down to level_up_field_light and returns in the choice; the cards rise one after another and the tools fade in; a press is held until the entrance ends; on a pick the chosen card's frame pulses and the others fall; in a chain, a Reroll or a refill the old cards fade out and the new in; under Reduce Motion the parts fade. NOT IN IT, STATED (ui.handMoment is read by src/ui/binders/level_up.ts alone): the ring, the XP bar's pulse, the sparks, the rays and their turn, the pip's breath, the figure's roll, the stage's words, the flight of the picked icon and the lit slot; the pop-up of a card; the tools' dim lines; the mount band; any sign of the unread relic rule. THE CHEST, MEASURED on the built page of bdde8317 and not of bb603347 (src/ui/flow.ts, src/app/chest-show and src/ui/layouts/chest do not differ between the two): the five parts (lands, lid, rise, the lock on the burst's file with the figure counting, the peak), then the summary; under Reduce Motion one calm frame, which still draws a Skip.
- ANSWERED AT 4:28 PM, three lines: 0a3bf342 IS a fast-forward of the second helper's part (ahead of f2a9f506 by 3, behind by 0, gh api compare), so the lead joins it; my 4th test of strike.test.ts against it NOT RUN. R-MARKS-RIDE goes in as a child, and my test refuses a row whose file is absent (outside-rides.test.ts l.167), so his tools and my row ride one round; I wait for his sha.
- MY SECOND EYE on the second helper's four sheets of the chest's picture tile (15eb60d7), to the lead with a line to him, 4:29 PM, all SEEN, none measured: the Longbow a sliver on both phones; two frames side by side round the picture on wide and iPad; the well's light line the brightest of the row on the phones; a laid Longbow beside a Greatsword on the diagonal.
- MAIN is d76bc4f5fa369c3bba11f42389b0def180772ee1 (ls-remote, 4:39 PM): ahead of bb603347 by 3 commits, 2 files (tools/lib/git-hold.mjs, work/PICKS.md). NOT RUN on it by me.
- OWED: unread.ts moved to the weapons' own `reads` row, red first, over main; O1758 and O1785, a reading of each to the lead first; the row R-MARKS-RIDE when the marks painter's sha is named; the probe of told.ts as a kept test when told.ts is next touched.

## Dec 6, 2026, 2:32 PM MT: `toolTold`, THE ONE DOOR OF THE HAND'S FOUR TOOLS, HANDED IN, 6e4c5b19b454cf30a03c9226c47aba5ec00e3618

- THE LEAD'S WORDS (STATED). 1:47 PM MT: a6393640 READ and TAKEN for the round of the Level Up moment; d3de8f3e stands as taken for the short round after T53. The new row, red first, over a6393640: one read-only door toolTold(state, hand) beside cardTold; for each of reroll, hold, banish, skip one of ready, used, noItem, fixed, held, the reasons tried in that order; the four refusals read it; no word of the state, no event, no hashed key, no stored ride, no line of the contract moves; one test that at the plan's settings no hand tells held. 2:14 PM: nothing of my reading struck. 2:16 PM: the second helper's f2a9f506dfcf307940e8739709451a75a6655272 takes the place of 424979d5 in the hand-in; the join is mine to measure, tsc first.
- HAND-IN: 6e4c5b19b454cf30a03c9226c47aba5ec00e3618 on origin agent/signs-a-tool-told = a6393640, then the RED rev f1017014996a016dff07409480266993581c7685, then 272d873ee65263f2745948cfb3a2e6ebed1c5da7 (the door and the refusals), then the merge of f2a9f506. Main 7e5612b0 (ls-remote, 2:31 PM) is in it. src/data does not move over a6393640 (git diff, empty). Mine in it: src/sim/cards/told.ts, src/sim/cards/index.ts, tests/sim/cards/tool-told.test.ts.
- THE DOOR (STATED, my code): reroll: used, noItem, fixed, else ready. hold: used, noItem, held, else ready. banish: used, noItem, else ready. skip: noItem, else ready. skip, reroll, hold, the Banish ask and the Banish confirm of index.ts read it. It tells the tool, not a place: a press of Hold or Banish on a fallback of a mixed hand is refused by one line that stays beside the reading; the input guard and the standing confirm are not told.
- RED FIRST, MEASURED on f1017014: the 8 tests fail ("toolTold is not a function"); tsc 1.
- MEASURED on 6e4c5b19, alone, niced, nothing beside it: tsc 0 (2:22:58 to 2:23:46 PM MT); the quick list with my folders, the second helper's four hand tests, tests/sim/integration/stored-rides.test.ts and tests/bots/replays.test.ts: 313 files passed, 1 skipped; 5,720 tests passed, 27 skipped, 12 todo, 0 failed (2:23:55 to 2:30:52 PM); the build 0 (to 2:31:22 PM). The same list on 272d873e before the merge: 313 files passed, 1 skipped; 5,719 passed (2:15:34 to 2:22:27 PM); tsc 0 there.
- THE STORED RIDES, MEASURED on main's tree, not on this chain. On this chain all 14 (replays/ 4, judged/ 10) are refused by the loop, before and after alike: they were made on the data set de035cc1..., and this chain holds the data builder's 93fd22f7 (133022e5...); the play of stored-rides.test.ts is the 1 skipped file's test. So a tree at main 7e5612b0 (the worktree dusk-e-cards, detached, put back after): `node tools/replay.mjs`, 14 of 14 equal at every checkpoint and at the end (1:57:54 to 2:06:04 PM); the same tree with my told.ts and index.ts laid over it (main's src/sim differs from mine in those two files and unread.ts alone, git diff --stat): 14 of 14, the lines of the two logs equal with their 14 end hashes (2:06:11 to 2:14:16 PM).
- THE HASH OF A STATE, a PROBE of mine, STATED until a test holds it (the probe's file is not in the repo): a6393640's told.ts and index.ts against mine, 16,968 presses over 192 walks on rigs (the charges as given, one more, two more) and the hands of J2 and J3, and 12 real rides of 900 steps under the loop (83 tools used or hands skipped): the digest of every hashState and of every event equal (e6e51c7b on the rigs, ec6f4bfe on the rides). With the Banish ask not reading the door the same probe gives b7a5e7e2 and 9018b0ee: it bites.
- NO HAND TELLS held at the plan's settings (MEASURED, in the test): 64 walks at starting_holds, read by name, pressing Hold, Reroll and Banish in every order; wherever a reserve stands the one charge is spent and Hold tells used. A made state with a second charge tells held, so the word is reachable.
- MUTANTS, MEASURED on 272d873e's files: 9 of 9 fail (held tried before used; Reroll never fixed; noItem before used; Skip told used; the door writing the state; and each of the four refusals not reading the door), each file restored after.
- PICKS, each in a comment of told.ts: (a) on a hand of fallbacks alone Reroll tells noItem, not fixed (game-plan/GAME-PLAN-exact-rules.md l.33 names no reason of Reroll's own there; GAME-PLAN-text.md l.167 gives the one dim line for both); undone by dropping `bare` from its line. (b) Skip is never used (exact-rules l.33: "Skip has no charge or counter").
- A YES OF MINE (1:50 PM MT, told to the lead, not struck at 2:14 PM): the apps builder writes, in his own rev, a door restData() in src/app/hand-moment/data.ts and the row level_up_long_press_s of tests/app/hand-moment/settings-read.list.ts; nothing else of my folder.
- SAID TO THE SECOND HELPER (2:32 PM): the door's name, its type, what each tool can tell, and the two things above he binds by.
- NOT RUN: tests/app whole, tests/ui/binders whole, the whole npm test.
- OWED STILL: my table against the weapons builder's `reads` row on the joined head when the lead names it; unread.ts moved to `WEAPONS[item]?.reads` when his row is on main; my list of faults on the second helper's four stills of the picture tile when he names them.

## Dec 6, 2026, 1:44 PM MT: THE TEST AGAINST `wordsEased` HANDED IN, a6393640c3376ed0989dc2ef1a9777967768c18c, with the second helper's file; d3de8f3e TAKEN

- THE LEAD'S WORDS (STATED). 1:04 PM MT: d3de8f3e TAKEN for the round after T53 (docs only); the picture tile of the chest's reward card is not mine and moves to the second helper; my second eye on his four stills YES, when he names them. 1:23 PM: the second helper's lent hand f5f5cd5ee1e5cbe55dda39a2f319647a641052c6 named to me. 1:34 PM: my pick YES on the fault of the join (he cures it in his folder). 1:35 PM: his cure 424979d5223b6a8c7f335e4dde46f3cf1373e776 named.
- HAND-IN: a6393640c3376ed0989dc2ef1a9777967768c18c on origin agent/signs-a-eased-044. It holds main 7e5612b0, my d3de8f3e, 543bcd60 and bf1a49a1, and his 424979d5 over f5f5cd5e, by two clean merges (d1f59457, a6393640) about my one commit 6cb2ba7d. Mine in it: one file, tests/app/hand-moment/strike.test.ts, a 4th test: his `wordsEased` (src/ui/binders/hand-parts.ts) is handed the stage's words of each step; the strike of what it gives back is the second scale, met on a step, nowhere passed, within one step of the first spark, on the stage's own strike step. src/data/MANIFEST.json does not move over d3de8f3e. Mailed 1:43 PM MT.
- A FAULT OF THE JOIN, found and cured before the hand-in: f5f5cd5e joined with bf1a49a1 was red on tsc at tests/ui/binders/hand-words.test.ts l.84 (his entrance without `since`, which my Moment asks on every moment, PICK P19). MEASURED on 6cb2ba7d: tsc 1, the build stopped at tsc (1:33:52 PM MT). Said to the lead and to him at 1:33 PM; he cured it in his file (424979d5). 6cb2ba7d is an ancestor, not a hand-in.
- MEASURED on a6393640, alone, niced, nothing beside it: tsc 0 (1:35:23 to 1:35:38 PM MT); the quick list with my folders and his four hand tests: 310 files passed, 1 skipped; 5,699 tests passed, 26 skipped, 12 todo, 0 failed (to 1:42:27 PM); the build 0 (to 1:42:59 PM).
- MEASURED on 6cb2ba7d: three mutants of his `wordsEased` each fail the 4th test (the legs taken by the eased fall; the size past the second scale; the sizes turned); his file restored after each. The same quick list there: 310 files passed, 0 failed (1:26:09 to 1:32:56 PM; beside it two reads of files).
- RED FIRST: no red rev stands before the 4th test; his function was whole when I read it.
- NOT RUN: tests/app whole, tests/ui/binders whole, the whole npm test.
- OWED STILL: my table against the weapons builder's `reads` row on the joined head when the lead names it; unread.ts moved to `WEAPONS[item]?.reads` when his row is on main; my list of faults on the second helper's four stills of the picture tile when he names them.

## Dec 6, 2026, 1:04 PM MT: THE MOUNT BAND RULED; THE REMADE SHEET COMMITTED, d3de8f3e6d74855c9671ee9b407abeed20dcb12c, docs only; the test against `wordsEased` waits for the lead's sha

- THE LEAD'S WORDS (STATED). 12:29 PM MT: 543bcd60 TAKEN for the round after T53. 12:49 PM: my pick YES as the working order (the band keeps run.card.mutation_line; the one line of the stage under it wherever the card holds it by the one order of giving way; in way F the line gives way first of the right column); ONE BOUND, the foot: the line stands only where its last row keeps the clear room a plain row keeps to the inner frame; way F's box does not grow; NOTHING OF THE FACE IS BUILT before Brandon's letter; the sheet with its recipe in references/working/, the script beside my tests; the test against `wordsEased` not on a moving head. 1:00 PM: the measure of the bound YES (the room a plain last row keeps on a card of the same way and window; no wider foot); way F on the computer, my stand-in, not judged; the two new faults on the sheet with cures in px; the sheet of 12:30 PM is not sent to Brandon.
- HAND-IN: d3de8f3e6d74855c9671ee9b407abeed20dcb12c on origin agent/signs-a-band-sheet, one child of 543bcd60, three new files: the sheet (references/working/, 2354x6090 webp, sha256 e1020d96d2c20ff95b74c04e41aa8dc0ddb97448251d0f7193a84b4be91796cf), its RECIPE.md, and tests/app/hand-moment/sheets/mount_band_sheet.py. No line of src/, no layout, no test, no file of the kit folder moves; src/data/MANIFEST.json does not move. Mailed 1:02 PM MT with the sheet.
- HAND-SET: no ride and no replay stands behind the sheet; the hand is set by the script; the stills are the kit's trial of the game's painter, not a moment of the game.
- MEASURED on the stills, px over the frame's inner dark line (lowest ink / the foot of the letters). The card's foot: 10 px on the computer, 11 px on the upright phone. The line's last row: way E 10 and 11 px (stands on both); way F 12 px on the phone (stands), 9 px on the computer (not judged). Way F's last row is NOT on the frame: my fault 1 of 12:30 PM read so and misled the lead; put right on the sheet. Today's hand (main's layout) keeps 5 px on the computer and 6 to 7 px on the phone under its lowest ink.
- TWO NEW FAULTS of way E, with cures, nothing built: the band as a card's last row stands 2 px from the frame on the phone (8 on the computer): the foot grows or the band lifts 9 px (2 px on the computer). A last row with a hanging letter brings its ink to 2 px of the frame, the hang 9 px deep: the row lifts 9 px for the whole foot, 5 px for the 7 px today's hand keeps.
- MEASURED on the tree of d3de8f3e before the commit, alone, niced: tsc 0; tests/app/hand-moment with no-clock, literal-reads, words-clean, quiet-names, config and tools/marks: 13 files, 523 passed, 1 todo (1:01:38 to 1:02:03 PM MT). The sheet run twice: the same bytes and the same print. The lay the moved script makes equals the lay the eight stills were drawn from, byte for byte. NOT RUN: the quick list, tests/app whole, the build, the whole npm test.
- STATED: every pt on the sheet (the kit script's measure of its own lay; Text 125 not drawn). No test holds a px of the sheet.
- PICKS, said in the mails: the line under the band by the one order of giving way (ruled YES, 12:49 PM); the card's foot read on way E with the name alone, same window (ruled YES, 1:00 PM); way F on the computer is my stand-in (the planner's row of the phone held sideways, centred).
- THE TEST AGAINST `wordsEased` (the second helper's src/ui/binders/hand-parts.ts, his branch agent/screens-2-lent-hand at 3415c92f, read by gh api, not fetched): a draft only, not committed. MEASURED on a scratch copy, since removed: 4 of 4, and three scratch mutants each fail. It waits for the sha the lead names; then one merge by full sha and my child at once.
- NOT MINE, said to the lead 1:03 PM MT: the picture tile of the chest's reward card (KIT 76) is a fill of the composed files src/ui/layouts/chest/*.json and the item is put in by src/ui/binders/chest.ts, the second helper's; src/app/chest-show names no picture. My pick: the row goes to him.
- OWED STILL: my table against the weapons builder's `reads` row (his 357d4ea9, the Comet Flail gained extraCount and more.quiverHitShare; he says the table stands; NOT RUN by me) on the joined head when the lead names it; unread.ts moved to `WEAPONS[item]?.reads` when his row is on main.

## Dec 6, 2026, 12:31 PM MT: bf1a49a1 TAKEN for T53; RULE 3's TEST 543bcd6088f2785cf427fbb63c5353a9787bf1e8 TAKEN for the round after; THE SHEET OF THE MOUNT BAND, hand-set

- THE LEAD'S WORDS (STATED): 12:19 PM MT, bf1a49a136a3069476c57cd6bf9a1b122bab5843 is TAKEN for T53 in place of bdde8317; the living mutant is mine to close; rule 3's test is asked against the sizes of the stage, and against the second helper's easing once he names his function and file; the stage card stands at the Level Up moment (whole on the detail on demand; on the face the band keeps `run.card.mutation_line` and takes the stage's one line where the way has room, which a sheet decides). 12:29 PM MT, 543bcd60 is TAKEN for the round after T53.
- RULE 3's TEST: 543bcd6088f2785cf427fbb63c5353a9787bf1e8 on origin agent/signs-a-strike-044, one child of bf1a49a1, two files of tests/app/hand-moment, no line of src; src/data/MANIFEST.json does not move by it. `strike.test.ts` (new, 3 tests): the stage's words reach their largest size once, at the second of `level_up_heading_scales`; the first spark is alive within one step of that strike, at share 0, none before; the older figure of addendum 037's own line is refused by the same measure. `player.test.ts`: a stored press the rules refuse after its choice keeps the count, which closes the mutant that lived.
- RED FIRST, said plainly: NO RED REV stands before 543bcd60. The stage's even legs put the second size on the sparks' step already, so the test was green when written. MEASURED mutants: the count set to 0 at the choice's last step fails 5 tests; the sparks begun with the words' first step fails 1; the words' size eased by a root fails 1.
- MEASURED on 543bcd60, alone, niced: tsc 0; tests/app/hand-moment with tests/no-clock.test.ts and tests/data/literal-reads.test.ts: 9 files, 425 passed, 1 todo (12:23:17 to 12:23:27 PM MT). NOT RUN on it: the quick list, tests/app whole, the build, the whole npm test.
- NOT HELD: the second helper's easing; his function is added to the test when he names it and its file.
- THE SHEET (HAND-SET, nothing built, mailed to the lead at 12:30 PM MT as a file; not in the tree, not pushed): ways E and F of the kit builder's assets-src/ui-kit/proof_levelup_options.py (run as it stands, not edited), the computer and the upright phone, the card cut at 1 px to 1 px, the name alone beside the name and the stage's one line. The hand is set by my script (Rime Glaive rank 2 to 3 with Frost Breath): no ride and no replay stands behind it, and whether that pick brings that stage in a ride is not checked. Drawn by tests/world/kit/stills.mjs --source --trial --lay (the tool's trial, not a moment of the game) on the tree of 543bcd60; the field's two numbers are taken out of each lay. 12 pairs of stills proven different: MEASURED.
- THE SHEET'S FIGURES, each my script's measure of its own lay with the game's face file, not the game's breaker: STATED until a test holds one. The longest of the 18 lines is Frost Breath's: 63 letters, 389.1 pt at 13 pt (Ironclad: 63 letters, 375.5 pt). Text 100: way E holds it in 2 lines on both windows (the computer's three cards 165.2 to 195.6 pt, clear room 70.5 to 55.4 pt; the phone's row 133.2 to 164.0 pt, clear room 50.9 to 35.5 pt); way F holds it in the planner's box with 0.0 pt to spare (34.2 pt with the name alone), and the band itself is 2 lines there. Text 125 (not drawn): way E gives the line away by the working order of giving way (the lead, 3:38 AM MT) and the band stays alone; way F runs past its box with every plain line off (29.3 pt on the computer, 48.1 pt on the phone).
- PICKS of the sheet, said to the lead at 12:30 PM MT, not yet answered. (1) The line stands under the band wherever the card holds it by that one order of giving way; in way F the line gives way first, before the box is left. (2) Way F on the computer has no figure of the planner (the planning chat's sizes are for the two phones): I drew his row of the phone held sideways centred on the computer's card top; its slim Knight's Lance runs 8.3 pt past its box, the stand-in's fault.
- THE FACT THE SECOND HELPER NEEDS for the stage card: `cardTold(state, card).mount`, the element and the stage, as it stands in src/sim/cards/told.ts; nothing is added.
- NOT DRAWN on the sheet: Text 125 and 150, the iPad, the phone held sideways, way F with the stage's card not open, a stage of a longer name, any motion.

## Dec 6, 2026, 12:19 PM MT: T53, ADDENDUM 044: the rays' turn and the pip's breath, HAND-IN bf1a49a136a3069476c57cd6bf9a1b122bab5843

- THE ORDER (the lead, 11:54 AM and 12:00 PM MT, STATED): bdde8317 is TAKEN as my one T53 sha. Addendum 044 (the Level Up paint keeps time) asks of my schedule the two shares that go round and the sparks' share from the strike, red first, as a rev over bdde8317 with the data builder's head 93fd22f71d4ac14e27714e7c56b0b6b8c460db6a merged in ("DO NOT WAIT FOR MAIN").
- THE HAND-IN: bf1a49a136a3069476c57cd6bf9a1b122bab5843 on origin agent/signs-a-paint-044: bdde8317, then the merge of 93fd22f7 (47b64cf89a57caf4baac54ba67b574cfb4a34c29), then red f6462f0ddca505724469792ef61e4e021129bd91, then green. origin/main was 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee at 12:18 PM MT. src/data/MANIFEST.json moves by the data builder's merge alone: my two commits touch nine files, all of src/app/hand-moment and tests/app/hand-moment.
- BUILT. `Parts.raysTurn`: 0 up to under 1 once in `level_up_rays_turn_s` and again, on every frame where `rays` is 'turning', null on every other. `Parts.pipBreath`: the same by `level_up_pip_breath_s`, on every frame where a card stands and Reduce Motion is off. Both count by `since`, the page steps since the hand's first step, new on the Player and on every Moment; no signature of the folder moved. The sparks' code did not move: their share is from the strike by the two settings 044 sets anew. The settings table holds the two new rows and its test reads 037's and 044's lists together (the red the apps builder met on his join at 12:04 PM MT is cured by it).
- MEASURED on bf1a49a1, each run alone, niced, one at a time: tsc 0 (12:07 PM MT); my folders with tests/sim/boss, the quick list and tests/data/level-up-paint-settings.test.ts: 305 files passed, 1 skipped; 5654 tests passed, 26 skipped, 12 todo (12:07:57 to 12:14:37); tests/app: 90 files, 1602 passed, 1 todo (12:14:45 to 12:17:37); build 0 (12:17:43 to 12:18:12). The 26 skips are all in tests/sim/boss (22 on bdde8317); why four more on this data: UNKNOWN, not looked into.
- RED FIRST, MEASURED: on f6462f0d 4 of 6 files of tests/app/hand-moment failed (12:03:26 to 12:03:36). Twelve mutants of the green code, each run against tests/app/hand-moment: eleven fail tests; one lives, the count set to 0 on the choice's last step, where the hand closes in that same step and the count is read no more.
- A PROBE, STATED until a test names the steps (the tests hold them by `ticksOf` of the settings, not as numbers): on the game's lengths the rays turn from step 5, the sparks' share is 0 on step 17 and null from step 47, and the stage's words stand at the second size of `level_up_heading_scales` on step 17.
- NOT RUN on this sha: the whole npm test, tests/sound, tests/ui, tests/capture, the doorways, the stills (no line of the chest moved since bdde8317).
- PICKS, each taken by the lead at 12:00 PM MT. P19 (kit/addenda/044, rules 1 and 2: "for as long as the hand stands", and no line says what counts the round): the count `since` on the Player and every Moment; it stands under Pause, a lost controller and the freeze, is not begun again by a chain, a Reroll, a refill, the rest or the choice, and begins at 0 with a hand that plays the entrance and with a ride restored into a hand. P20 (rule 2): a card stands where any card of the frame has light. P21 (rule 4, "Flashing reduced or off: the pip stands steady, half way"): the drawer's; no share changes by Flashing. P14 AMENDED (the plan's "80 to 780: sparks ... and slow rays behind the heading"): the rays stand from the words' first step, `level_up_heading_from_s`, and no longer from the sparks'.
- ANSWERED TO THE LEAD (11:58 AM MT, STATED, nothing run): the reward card's face on the chest's peak is drawn by the composed layout src/ui/layouts/chest/chest_peak_one_<family>.json (the tile a flat fill, a stand-in for well.art; the item's picture laid `contain` in a wide low box), not by code; the ground behind the show's column can be made darker by one more element of the layout or of the binder with a new row of styles.json, with no door of the scene. Both go to the kit builder after T53.
- OWED, after the cut (the lead, 12:16 PM MT): the test of 044's rule 3 in tests/app/hand-moment (the strike of the words against `level_up_sparks_from_s`, within one step), red first; held against the second helper's easing only when his function is on a head I may read. The flight share he asks for is `Parts.flight`, held since 4094569e: nothing to add.

## Dec 6, 2026, 11:48 AM MT: T53, THE HAND-IN bdde83170ce850129996ed23bd989a23a4fc5686: the chest's show wired into the app, a fault of its first sha cured, main 7e5612b0 merged in

- THE ORDER (the lead, 10:14 AM MT, STATED): the chest's wiring is lent to me: the app gives `ui.chestShow` from the show's schedule in place of revealStep, and src/ui/flow.ts lays the show's files by it; I write in src/app/core.ts and src/ui/flow.ts at the chest's lines alone. Bounds: the rules' three stages stay as built, no step of the game's clock is added, no stored ride's hash moves, the Treasure stills the readers measure stay the same pictures at the show's end. The one mail of lines with the apps builder went at 10:22 AM MT; his YES came at 10:23.
- BUILT, red first, over 4094569e. Red 094ab9105ef2a638a56c6d0f90c14663cc3b8400 (MEASURED: tests/app/chest-show/wiring.test.ts 8 of 8 failed, 10:27:20 to 10:27:27 AM MT). Green 3a6ce608b2b1b3bbab34a2b5652a3a9c60ee634a (12 of 12; seven faults made by hand in core.ts each failed at least one test). core.ts: the show's player is held beside the chest, counted before the rules' step and not under Pause, begun at `chestOpened` and at the `chestChoice` of Not now, its cues sent by the sounds' signal, its end by the app's own skip (`skipOwed`); revealStep is untouched. flow.ts: `RunUi.chestShow` is the binder's ShowAt with the part; the chest's branch lays the part's file.
- A FAULT OF THAT SHA, FOUND BY THE FIRST STILL AND MAILED AT ONCE (11:13 AM MT): MEASURED, tools/view.mjs on 3a6ce608: the page stopped with 'The screen "chest/chest_lock_in" has no layout for computer at 100%.' on the first step of the part `lock`. chest_lock_in is out of the carry (the lead's ruling of 4:21 AM MT; src/ui/layouts/CARRY.json) and my line laid it. tests/app had not seen it: a core lays no file. A player who skips no chest would have met it at step 198 of the show. It never reached main.
- THE CURE, red first. Red 17c7e3e331a8bda4ce840011fe4b4bb91940dd1e: six tests, every file laid over a chest on every step of its show (elite and war; plain, Reduce Motion, Not now) is carried in every family at every Text size (MEASURED: 4 of 18 failed, by the twelve missing files of chest_lock_in). Green cb63d1f808e425320cd59ce517bc064f191bd8da: src/ui/flow.ts `showFile` (18 of 18; a fault made by hand in its order failed 5). PICK W8, taken by the lead as a working rule (11:16 AM MT): a part whose file is not carried stands on the file of the nearest part before it that is, so a lock stands on the burst's file with the figure counting; the day chest_lock_in is carried the same line lays it.
- THE HAND-IN: bdde83170ce850129996ed23bd989a23a4fc5686 on origin agent/signs-a-chest-wiring, a merge of main 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee (T52 landed) into cb63d1f8; under it ee757c74 (the unread relic rule) and 4094569e (the Level Up schedule). It differs from main in 11 files, all mine or lent. src/data/MANIFEST.json does not move (MEASURED: git diff of src/data against main is empty).
- MEASURED on bdde8317, each run alone, niced, one at a time: tsc 0; my folders with tests/sim/boss and the quick list: 304 files passed, 1 skipped, 5605 tests passed, 22 skipped, 12 todo (11:19:40 to 11:27:01 AM MT, tsc in it); tests/app whole: 90 files, 1554 passed, 1 todo (11:27:06 to 11:30:00); the chest's binders, tests/capture, tests/doorways, packs/wired-door, bots/bar-view, scenes/level/numbers-end: 57 files, 698 passed, 4 expected fail, 2 skipped, the three capture files green (players-ride 26, walk-holds 8, walk-made-up 10; 11:30:14 to 11:38:39); npm run build 0 (11:38:56 to 11:39:25).
- NOT RUN on the merge: the whole npm test; tests/sound; the whole tests/ui. tests/ui whole was run on 3a6ce608 alone (10:46:40 to 11:01:03 AM MT): 203 of 205 files passed, 2495 tests passed, 8 failed, all eight the line `fileData` is `coreData` of ride-list.test.ts and words-made.test.ts: the stored rides of that base were of the data 7cfd53ae and the tree's was de035cc1 (the base's, cured by T52's rides on main).
- THE STILLS (mailed, six pairs, the computer beside the upright phone; the PNGs in /tmp/e/chest/stills/, not committed). HAND-SET IN ONE THING: the replay is replays/la1-1-none-seed-0.json (committed; seed 0, LA1.1, cap row computer) CUT before the press of its second chest (one place, no change ready, touch at step 22772) and handed nothing else; the cut lies in out/work/chest-cut/. tools/view.mjs on bdde8317, windows wide and phoneUpright, Flashing on, software drawing, 66 checkpoints met: lands step 22803, lid 22863, rise 22923, lock 22983 (on the burst's file, the figure +24), peak 23013 (+60). calm: the same cut with one input more (options reduceMotion at step 22772), step 22785; its 66th checkpoint is the rules' own, read from the core that played it.
- W2 AND W4, the two picks a player can feel. STATED until a test names the figure (a probe of mine on bdde8317, tests/app/chest-show/zz-probe.test.ts, never committed; the wiring test holds the core to the schedule on every step): W2: in a live core under Reduce Motion the calm frame stands 21 steps (0.35 s, the rules' guard), then the summary; its fade is 12 steps. W4: the stored ride played whole: at each of its six chests `lands` stands 21 steps, then the ride's own press ends the rules' reveal and the show with it (R004). With no press the one-place show is lands 48, lid 60, rise 90, lock 30, peak 30: 258 steps (4.3 s), the summary on step 258. A ride played back is sent no skip (W6): there the peak stands until the ride's own press.
- PICKS, each marked where it stands: W1 step 0 is asked on the event's step, later steps before the rules' step; W2 a part ended while the rules stand on `reveal` keeps its last frame; W3 any chest on `reveal` with no show begins one; W4 a press of the ride's own that ends the reveal in mid show is a Skip of the show; W5 a Skip on the part after Not now inside the rules' guard is dropped; W6 the show counts in every core and playback is sent no skip; W7 Reduce Motion and Quick Chests as the rules hold them, Flashing from the page; W8 above. P11 to P18 and the unread rule's three stand as reported below.
- SEEN, NOT MINE, MAILED: R021 after CONTINUE and the first chest's lesson plate (rule 13), to the apps builder and G2 with a copy to the lead (10:51 AM MT). In the stills: the calm frame draws the Skip of chest_open's file though rule 10's calm frame has none (a press there cuts nothing); on the phone the rider's bar and marker show under the peak's card, and the riser is drawn over the rider.
- OWED BY ME LATER: when the weapons builder's `reads` row is on main, unread.ts reads `WEAPONS[item]?.reads` and its two tables go; his finding (10:51 AM MT, STATED): comet_flail reads neither extraCount nor the Quiver's share, so my pair test goes red on Comet Flail x Quiver on that merge and is mine to move. The apps builder's rule-8 layouts (the one todo of stage.test.ts).

## Dec 6, 2026, 10:18 AM MT: T53, 037's thirty settings: the table, the red test, the moment's schedule (built; not yet a hand-in)

- THE ROW (the lead, 9:58 AM MT, STATED): the data builder measured that the Level Up moment reads 11 of addendum 037's 30 `level_up_*` settings and 19 are named by no file. Asked: a table of the 30, a red test, the cure of what is mine.
- THE FINDING, mailed 10:06 AM MT: THE PAGE PLAYS NO PART OF THE MOMENT on T52's second head ccf2bd12140e8bfbadcf4111f8591f4f9ecb234b. STATED: no file outside src/app/hand-moment imports it (rg over src, bots, tools, pipeline); the press's gate on the page is the rules' guard alone (src/app/core.ts l.1147 to 1152), 0.35 s and not 0.80 s; no press of a hand was made by me. MEASURED on 72 pictures of the built page: the hand stands whole in one picture (step 432; mean light of the picture 119.0 to 79.3), nothing of it moves for 21 pictures, and it is gone in one picture (step 453), the Longbow in its slot at once.
- THE STILLS, the game's: replays/la1-1-none-seed-0.json (committed), seed 0, LA1.1, cap row computer, window wide, steps 425 to 496 on the step clock, Flashing on, interface on, software drawing; handed nothing but the replay's own inputs (its pick at tick 452); `node tools/view.mjs --replay la1-1-none-seed-0.json --tick 425 --clip 1.2 --keep-frames --window wide`, clean tree, build made by the tool. NOT SEEN in them: a chain, Reduce Motion, a finger's rest, the three other windows. The pictures are in /tmp of my machine and in the mail, not in the repo.
- THE TABLE (in the mail, 30 rows). Of the 19: 1 drawn by another number, the data's own (the field's dim: src/data/ui/styles.json dim_layer_play, black .75, where 037 leaves 0.40 of the light), 18 NOT DRAWN; none by a number typed in code (STATED, rg). The 11 read ones: read, NOT PLAYED.
- RULED (the lead, 10:11 AM MT, STATED): my pick YES: one schedule in src/app/hand-moment, every part's share on a frame from the one count; each drawer reads a share and no setting; `level_up_long_press_s` stays the apps builder's; THE WIRING is the apps builder's row. 037's second round starts now.
- BUILT, red first. Red 15d7a54902653bec5a2b792b00b45fc1058dfa50 (MEASURED: settings-read.test.ts 1 failed of 5 with 18 lines "does not read it"; parts.test.ts could not load: no parts.ts). Green 4094569e3f815cdc7f0ed3e6d222948f531a8407 on origin agent/signs-a-moment-parts (two commits over ee757c74). Files: src/app/hand-moment/parts.ts (`partsOf(moment, count, reduceMotion, data)` gives `Parts`: field, ring, xpPulse, sparks, rays, roll, cards[] of light, rise, pulse, fall; tools, flight, slotLit, swap), src/app/hand-moment/data.ts (`partsData()`: 18 more settings read, 29 of the 30 in all), tests/app/hand-moment/parts.test.ts, settings-read.test.ts and settings-read.list.ts (PLAYED: 29 rows, each setting, its part, the file that plays it, who draws; OWED: THE WIRING and `level_up_long_press_s`, both the apps builder's; a stale row is red).
- MEASURED on 4094569e, alone: tsc 0; my folders less tests/sim/boss, and the quick list: 41 of 41 files, 1121 passed, 1 todo (10:16:51 to 10:17:34 AM MT); the build 0 (10:17:43 to 10:18:16 AM MT). A probe, not a test: four lines of parts.ts changed by hand one at a time made 2, 4, 8 and 2 tests of parts.test.ts fail. NOT RUN: tests/sim/boss, the whole npm test. src/data/MANIFEST.json does not move (no file of src/data touched).
- PICKS (each in the head of parts.ts): P11 the tools' fade is cut at the gate (the plan: tools 700 to 850, input at 800); P12 a card is unseen before its step and whole in light from it; P13 on a choice the chosen card keeps its light until the dim begins to lift, the tools go with the falling cards, a fallen card is gone; P14 the rays stand from the sparks' first step while the words stand, still under Reduce Motion; P15 under Reduce Motion the cards and the tools fade with the words, the dim comes and lifts as moving, the XP bar's pulse stays, and Flashing changes no share; P16 in a chain the chosen card's pulse, the fall and the flight are cut at the swap's last step, and the old cards of a Reroll or a refill are said at rest; P17 outside a moving entrance the figure stands rolled; P18 a part's first step is its wait's and its end is its wait and its length together, each turned into steps once (so the third card rests on the step the gate opens: counted the other way it rests one step later).
- THE ONE MAIL OF THE NAMES went at 10:16 AM MT to the apps builder, G2, the third screens helper and the effects painter (the lead, 10:11 and 10:15 AM MT).
- NEXT (the lead, 10:14 AM MT, STATED): the chest's wiring is lent to me after this sha, on the landed main, red first: the app gives ui.chestShow from the show's schedule in place of revealStep (src/app/core.ts l.1236 to 1254), src/ui/flow.ts lays the show's files by it (l.189 to 212); before a line is written, one mail with the apps builder says which lines each holds.

## Dec 6, 2026, 9:31 AM MT: T53, the rule that tells a relic's card no held weapon reads (built; not yet a hand-in)

- THE RULING (the lead, 9:21 AM MT, STATED): the reading is taken whole. NOTHING is not filtered out of the pool; the cure is on the card's face: a relic whose every figure is read by no weapon the player holds says so in one plain line in the place of its figures, its Evolves line kept; mine is the rule that tells such a card (a pure reading of the state, no draw, no hash) and its test, red first. NO WEAPON and MOUNT: no fault, no cure. The side note: one line each of what the player sees within ten seconds.
- BUILT: src/sim/cards/unread.ts, `relicUnread(state, card)` (and `figuresMoved`), with tests/sim/cards/unread.test.ts. Red 55f3e1b142048309300309723eb4388562097454 (the test, the rule not written: the file fails on its import); green ee757c743b0256548b17c0e952295fd4cfe45a62, on agent/signs-a-unread (pushed), two commits over my cure 8b9d5558 over the trial head 797e7172. Main is fe55e8f662cc799016622cd89effe24964f967b4 (T51), fetched now, and is in it. src/data/MANIFEST.json does not move; no hand, no draw, no hashed key changes.
- HOW IT TELLS: the figures the pick moves are the keys of build.derived that differ when the weapons' own derive() is asked on a copy with the pick placed by the cards' own `place`. The card is unread when it is a relic's, its pick moves a figure, every moved figure is the weapons' own, and no held weapon reads one.
- STAND-IN, said in the file: which weapon reads which figure is written nowhere but in the weapons' code, so two tables say it by hand in unread.ts (WEAPONS_OWN, nine figures; WEAPON_READS, the registry's 24 weapons, one line each) and the test holds every row to the weapons' files as text (a figure named in the weapon's file, reached by a helper it calls, or read by a weapon whose file it imports from). A weapon's file that comes to read a figure, or stops, turns my test red with the row to change. Asked of the lead: that a weapon's definition say what it reads; then the tables go.
- PICKS: (1) a relic whose pick moves no figure (its figure at its cap) is not said unread (the ruling does not name it; undone in one line). (2) a held weapon with no row is taken to read every figure, so the line is never said on a guess. (3) where the text cannot tell (a fusion that imports from a parent's file) the weapon is taken to read what the parent reads.
- MEASURED on ee757c743b0256548b17c0e952295fd4cfe45a62, alone: tsc 0; my folders less tests/sim/boss, and the quick list: 36 of 36 files, 1053 passed, 1 todo (9:29:15 to 9:30:18 AM MT); the build 0, built in 20.11 s (9:30:38 to 9:31:21 AM MT). unread.test.ts: 9 of 9; before the tables were filled 7 of its 9 were red by their own asks (the rows named).
- STATED, from the rows and the relic rows of the data, no ride: beside the Greatsword alone the unread relics are Fletching, Reliquary and Quiver, the three the reading met; Blight Curse is the one weapon that does not read the Area (Grimoire beside it alone is unread).
- SEEN BESIDE, STATED: build.derived.more.chestShift3Pct and chestShift5Pct are made by stats.ts and named by no other file of src; the chests read the Gambler's Bones' rank from the data itself (src/sim/chests/index.ts), so the shift works and the two keys are unread. No fault; said so that no one builds on them.
- MY WORDING of the face's line, to the lead: `No weapon you carry uses this yet.` (the plan's own word is carry: card.relic.whetstone.desc), one line in the room of the Evolves line (250/11/1), above it.
- THE SIDE NOTE, what the player sees within ten seconds of the pick (STATED from the plan's rows and the rules' files, no ride): Scholar's Crown: nothing he can tell by eye: each gem fills the experience bar a twentieth further (rank 1 is 5 per cent) and no number shows. Gambler's Bones: nothing he can tell: 7 hits in 100 are critical where 5 were, shown as a big number only with Damage numbers on (the default shows big hits); the better chests show at the next chest. Barding: only when he is hit: each hit takes 1 health less of his 100, a slightly shorter drop of the health bar; if nothing hits him, nothing.
- NOT RUN on this sha: tests/sim/boss (nothing of it is touched; on the trial head its skylord-block-what clause 6 is red and ordered from the boss roles builder), the whole npm test. The hand-in sha comes after T52 lands, by a merge of main, with my folders, the quick list, tsc and the build run on the merge.

## Dec 6, 2026, 9:20 AM MT: T53 row, a READING: the first three Level Up hands of a first ride, by seed (nothing built)

- THE ORDER (the lead, 9:11 AM MT, STATED): the first three hands of a first ride as the rules deal them on the head 797e7172, the first ride's one seed and twenty others; which cards; every hand a new player would fault; counts by seed by a script outside the game's loaded files; the worst three hands card by card; my pick of a cure for each fault; nothing built.
- THE SCRIPT: tests/sim/cards/measure/first-hands.mjs, 106e369df886bd71859a039b485792449adf7cbb on agent/signs-a-first-hands (pushed): one commit over my cure 8b9d5558 over the head 797e7172. `node tests/sim/cards/measure/first-hands.mjs` prints the whole table (33 s on my machine). NO ROW in my list: the start is made through the app's door (barViewOf) in the block that makes the sim, so the walk reads it as the players' way and the list's last test would turn a row out (MEASURED: tests/sim/cards/outside-rides.test.ts 45 of 45 with the file in the walk; tests/sim/cards and the quick list 21 of 21 files, 515 passed, 9:18:41 to 9:18:52 AM MT).
- WHAT WAS HANDED TO THE RIDE: level LA1.1; the rider `none` (a new save's first Ride, nothing bought); the wide window's view by the app's rule, told each step; cap row computer; data de035cc1; seeds 20261202 (config/showcase.json, the page's seed of a first ride) and 0 to 19 (the riders' gate's); the hands answered by the riders' mind (the model's card score), so hands 2 and 3 are the hands after HIS picks. Each seed ridden twice: as he rides it, and with a Reroll pressed at each hand that has one. No replay is stored: a ride stops at its third hand's answer (the hash at the stop is in the table).
- MEASURED, alone, 9:17:57 to 9:18:28 AM MT, 21 seeds, 63 hands, 189 cards. The hands come at 6.0 to 12.7 s, 12.1 to 19.4 s and 23.2 to 33.5 s of the wave's clock (counted from the table).
- FAULT 1, a card that changes nothing: 7 cards in 7 hands, on 6 of 21 seeds (0, 3, 12 twice, 13, 14, 17); 4 of them in a FIRST hand. Reliquary 3, Fletching 2, Quiver 2: each moves only figures that no held weapon's file reads (how it is read: the rules' own derive() on one rank more; a weapon's file naming the figure; a reading of text, not of what a player notices). STATED beside it, my reading and no measure: 10 more relic cards move only what has no picture at the pick (Scholar's Crown 5, Gambler's Bones 3, Barding 2).
- FAULT 2, two cards of one thing: 0 of 63 hands.
- FAULT 3, no new weapon while a slot is empty: 5 of 63 hands, all THIRD hands (seeds 2, 7, 11, 12, 16), none in hands 1 and 2. STATED cause: exact-rules B2 in src/sim/cards/hand.ts: the guarantee is a new weapon through the early hands (early_new_weapon_hands) and a carried rank from the next. New weapons offered: hand 1: one 6, two 10, three 5; hand 2: one 4, two 8, three 9; hand 3: none 5, one 11, two 5.
- FAULT 4, a mount card: Gilded Spurs 3 cards (seed 16 hand 1 at 7.0 s, seed 3 hand 2, seed 10 hand 3). UNKNOWN: when the player is told of the mount; the count is every Spurs card of the three hands.
- FAULT 5, a Reroll that deals the same hand: 0 of 21 presses; 0 of 63 cards kept. A new save holds one Reroll (starting_rerolls), so only the first hand's press could be read; a second press is UNKNOWN.
- SEEN BESIDE: the guaranteed card stood in place 1 in 63 of 63 hands; the page's own seed 20261202 has no fault in its three hands.
- THE WORST THREE HANDS: (1) seed 12, hand 1, 7.2 s, holding the Greatsword: Knight's Lance (new, guaranteed); Reliquary (new; duration, read by nothing he holds); Troll's Heart (new). The same seed's hand 2 holds a dead Fletching and its hand 3 no new weapon. (2) seed 16, hand 1, 7.0 s, holding the Greatsword: Iron Bulwark (new, guaranteed); Gilded Spurs (new); Lodestone (new): one weapon, two relics, a mount card in the seventh second. (3) seed 16, hand 3, 23.2 s, holding Greatsword, Iron Bulwark, Fireball: Greatsword to rank 2 (guaranteed); Fireball to rank 2; Iron Bulwark to rank 2: nothing new with three slots empty.
- MY PICKS OF A CURE, nothing built: FAULT 1: the hand's pool leaves out a relic whose every figure is a weapon's alone while no held weapon reads it (one filter in src/sim/cards/hand.ts, mine; which weapon reads which stat from a table of the data, the data builder's row; every ride's hash moves, the stored and judged rides are made anew). FAULT 3: while a weapon slot is empty and the hand holds no new weapon, its last free place draws from the new weapons (hand.ts; the same cost); the cheaper cure is the plan's number early_new_weapon_hands moved by one, which is Brandon's. FAULT 4: on a save's first run (RunStart.firstRun) Gilded Spurs is out of the pool through the early hands (the same early_new_weapon_hands; no new number). FAULTS 2 and 5: none met, no cure.
- NOT RUN: tsc and the build (the commit adds one .mjs that nothing imports), tests/sim/boss, the whole npm test; a second run of the script to prove its table equal.

## Dec 6, 2026, 9:06 AM MT: T52's joined head (trial/t52 797e7172): two reds of my list's run, one mine with its cure

- THE HEAD (the lead, 8:56 AM MT, STATED; the tree MEASURED by git rev-parse on my fetch): origin trial/t52 797e71729274bd59c1f731250efa93e05b2f2d06, tree 810cb2678973854ca7ef8126934790d49d2be636. It holds my ad76142c, my row 6cbf1e9b and the riders' ef084673 (MEASURED by git merge-base --is-ancestor).
- MEASURED on 797e7172, alone on my machine, 8:56:51 to 9:03:40 AM MT, my own list (tests/sim/boss whole, tests/sim/cards, tests/sim/chests, tests/app/hand-moment, tests/app/chest-show, the quick list, tests/sound/matriarch.test.ts, tests/scenes/level/entry-mark.test.ts, tests/sim/contract/entry-marks.test.ts): tsc exit 0; files 298 passed, 2 failed, 1 skipped (301); tests 5512 passed, 2 failed, 22 skipped, 12 todo (5548). NOT RUN: the build, the whole npm test.
- RED, MINE: tests/sim/cards/outside-rides.test.ts, "a file of the walk that makes a sim outside the players' way, or sets a state by hand, is listed": pipeline/drawn-over-cut.mjs (the screens' helper's T52 row, new in the join) calls makeFixture and had no row. The lead's order of 9:05 AM MT (crossed with my mail of the same minute; the marks' painter met the same red at 9:04, STATED) is the same cure.
- THE CURE: 8b9d5558d46aa6228fcd3ddf2094adcb72b4152b on agent/signs-a-t52-list-2 (pushed), ONE commit over 797e7172 itself, one file: tests/sim/cards/outside-rides.list.ts, the row of pipeline/drawn-over-cut.mjs, sets 'bare'. STATED by reading the script: directorPlan makes the rules' fixture for its reader of the data alone, to ask the director's plan of each level's seconds; no state is kept, no step ridden; a measure alone, nothing the game loads. Red first is the head's own red. MANIFEST does not move.
- MEASURED on 8b9d5558, alone, 9:04:47 to 9:05:32 AM MT: tsc exit 0; outside-rides.test.ts 45 of 45; tests/app/hand-moment, tests/app/chest-show, tests/sim/cards, tests/sim/chests and the quick list: 35 of 35 files, 1043 passed, 0 failed, 1 todo. NOT RUN on it: tests/sim/boss, the build, the whole npm test.
- RED, NOT MINE: tests/sim/boss/skylord-block-what.test.ts (the boss roles' builder's 03d0d26e), "6. no stored ride starts in a level with a Skylord's fight: the word is written into none of them": the four new judged/la1-5-none-seed-20261202-(ipad, phone-sideways, phone-upright, wide).json (b1a79ee9) start in LA1.5. Told to the lead and to its owner at 9:05 AM MT; I touch nothing of it.

## Dec 6, 2026, 7:59 AM MT: T52 CUT, one sha: the rule of 1:12 AM over the landed main; the row of my list out, riding in the riders' sha

- THE LANDING (the lead, 7:39 AM MT, STATED): T51 is on main fe55e8f662cc799016622cd89effe24964f967b4. THE CUT of T52 is 8:45 AM MT (the lead, 7:49 AM MT, STATED).
- THE SHA: ad76142c9f7e33dde95a26b1bfba4a51becd5665 on agent/signs-a-moment-stage (pushed; MEASURED by git ls-remote), tree 4ba348a70934cd76fb3766b7dd805aed56233ad1: the red 71c1ef8a33fd5f7fd55cfbb7b2df43a7b008ae42, the green 07f7f95ec73fdaad5a22997c2a0bc6edda326d29, and main fe55e8f6 by a merge with no conflict. Over main it moves five files, all of src/app/hand-moment and tests/app/hand-moment (MEASURED by git diff --name-status): data.ts, stage.ts, data.test.ts, stage.test.ts new; lengths.ts changed. src/data/MANIFEST.json does not move; no ride's hash moves (no file of the rules, of the data or of a ride is touched, and nothing calls the stage).
- MEASURED on ad76142c, alone on my machine, 7:51:57 to 7:59:07 AM MT: tsc exit 0; tests/sim/boss whole, tests/sim/cards, tests/sim/chests, tests/app/hand-moment, tests/app/chest-show, the quick list, tests/sound/matriarch.test.ts, tests/scenes/level/entry-mark.test.ts, tests/sim/contract/entry-marks.test.ts: files 296 passed, 0 failed, 1 skipped (297); tests 5484 passed, 0 failed, 22 skipped, 12 todo (5518); npm run build exit 0. NOT RUN: the whole npm test, the page check, the gate, programs. No known red.
- THE ROW: 6cbf1e9b8f5f3ee573a608ed09be99a516f0aa49 on agent/signs-a-t52-row (pushed), ONE commit of mine over the riders' ef0846739331ed6857dcfc0cb45ff03fecc302e4 (his cure in bots/campaign-ride.ts, STATED by his mail of 7:05 AM MT), one file: tests/sim/cards/outside-rides.list.ts, the row of bots/campaign-ride.ts and its PICK out. MEASURED on it, alone, 7:50:00 to 7:51:26 AM MT: tsc exit 0; outside-rides.test.ts 44 of 44; tests/bots/campaign.test.ts 13 of 13; with tests/sim/cards, tests/sim/chests, literal-reads, modules, no-clock: 26 of 26 files, 568 passed, 0 failed. NOT RUN on it: the build, the whole npm test. It rides in the riders' hand-in, not in my head (my head leaves the list as main has it). It must not land without ef084673; ef084673 must not land without it (his measure: two clauses of my list red on the stale row). The pick of 5:08 AM MT is undone with it.
- THE PICKS of the sha: as the section of 6:33 AM MT below (the quarter as nothing at all; P8; P9 and P10, each a pick of mine that Brandon's letter may move; the pieces by their pin).
- STILL A STAND-IN OR NOT BUILT, most needed first: (1) the words' own box off the rule 8 layouts in the four windows at Text 100 and 150: one todo, waits for the layouts, which wait for Brandon's letter; (2) nothing draws by the stage yet: core.ts and the screen are the apps builder's; (3) UNKNOWN whether the Matriarch's markers are DRAWN (no still).
- Disk 5.5 GB free (MEASURED).

## Dec 6, 2026, 6:33 AM MT: the rule of 1:12 AM (the words and the top strip's centre), built LOCAL over the third head, red first; not a hand-in

- WHAT: two new files of src/app/hand-moment/ beside the player. data.ts reads the thirty level_up settings by name (momentData for the player, stageData for the stage). stage.ts says, for the moment a frame draws, how the words LEVEL UP stand (light, fall, size) and how much light the top strip's centre keeps; dropOf and wordsBox say where the words' box is on a frame from boxes GIVEN. No line of src/app/core.ts, src/ui/flow.ts or a layout is mine, and none calls the stage yet.
- THE SHAS, on the local branch local/moment-stage over trial/t51c ebe45feb9a429af5d879d4f8982cd0c675acf792 (MEASURED by git rev-parse): RED 71c1ef8a33fd5f7fd55cfbb7b2df43a7b008ae42; GREEN 07f7f95ec73fdaad5a22997c2a0bc6edda326d29. NOT PUSHED: the thirty settings are a data rev that origin main 06f459f606e86668a4520d2e1f8d8023a53359e4 does not hold (the lead, 6:26 AM MT: local until T51 lands).
- RED FIRST, MEASURED on 71c1ef8a: tsc exit 0; tests/app/hand-moment/data.test.ts and stage.test.ts 37 failed, 9 passed, 1 todo of 47. The two test files do not move between red and green (MEASURED by git diff --stat of the two shas: data.ts, stage.ts, tests/app/hand-moment/lengths.ts only).
- GREEN, MEASURED on 07f7f95e, alone on my machine, 6:31:32 to 6:32:45 AM MT: tsc exit 0; tests/app/hand-moment, tests/app/chest-show, tests/sim/cards, tests/sim/chests, the quick list (limits, literal-reads, modules, quiet-names, words-clean, engine-math, no-clock), tests/sound/matriarch.test.ts, tests/scenes/level/entry-mark.test.ts, tests/sim/contract/entry-marks.test.ts: 38 of 38 files; 1054 tests passed, 0 failed, 1 todo (1055). Of these tests/app/hand-moment: data 7, stage 39 and 1 todo, player 226, loop 30. npm run build exit 0. NOT RUN on it: tests/sim/boss (no file of it moved), the whole npm test.
- WHAT THE TEST HOLDS: on every step of an entrance, a rest, a swap, a settle and a choice, moving and under Reduce Motion, and on every page step of a hand ridden through the player to its pick or its Skip, no piece of the centre under the words has any light while the words stand. The strip is read off the carried src/ui/layouts/hud and boss_bar files in every family of windows at the first and last text size; the words are stood on the centre and under the strip. The player's own tests now ride the game's lengths too (lengths.ts gives them as a last shape).
- PICK, the quarter (ruled YES by the lead, 6:26 AM MT): no share is typed; the test's most is nothing at all (MOST_UNDER_WORDS), stricter than the rule's quarter, which no setting names. To undo: one constant of the test.
- PICK P8 (kit/addenda/037, rules 7 and 11; ruled to stand 2:20 AM MT): the centre is gone whole over level_up_heading_from_s, on the step the words begin; the words' fall begins under the lowest piece that stays over them (dropOf), and where there is no room there is no fall.
- PICK P9, a pick of mine that Brandon's letter may move (rule 12 says "the dim lifts" and not where the words go): on a choice the words go out over level_up_choice_lift_from_s and the centre returns over level_up_choice_lift_s after them, so the two never cross.
- PICK P10, a pick of mine that Brandon's letter may move (rule 14 names the calm fade and not its first step): under Reduce Motion the centre goes over the same level_up_heading_from_s and the words fade in at rest, at their own size, over level_up_reduce_motion_fade_s from its end.
- PICK, the pieces by their pin (rule 7 names the pieces; the apps builder read the same names on ebe45feb, 6:26 AM MT, STATED): the centre is what a HUD or boss-bar layout pins "top"; what stays is pinned span_top, top_left or top_right.
- OWED, one todo: the words' own box off the layouts of addendum 037 rule 8 in the four windows at Text 100 and 150. Those layouts do not exist (the apps builder, 6:26 AM MT, STATED: none on any branch; the cards' face waits for Brandon's letter); src/ui/layouts/level_up is the Round 6 screen (MEASURED by reading it on ebe45feb). Until then the boxes are the strip's own and two stances.
- FOR WHO DRAWS (STATED, no test of a screen holds it): the stage's shares run evenly by the steps; an easing laid over them must keep a share between none and the whole and a size within the sizes given, or the words leave the room dropOf counted. The size grows about the box's middle.
- NEXT: when T51 lands, merge the landed main, run my folders, the quick list, tsc and the build alone, push, and mail ONE full sha. Waiting besides: the riders' builder's sha (then the campaign-ride row leaves my list). Disk 5.5 GB free (MEASURED).

## Dec 6, 2026, 6:19 AM MT: the third head of T51 (trial/t51c ebe45feb), my folders GREEN

- The head: origin trial/t51c ebe45feb9a429af5d879d4f8982cd0c675acf792, tree d01f2a86cc81c353ff029bbb73a707a4fc19a144 (MEASURED, git rev-parse on my fetch). It holds my child a7e735a5 (MEASURED on the second head, merge-base --is-ancestor).
- MEASURED on ebe45feb, alone on my machine, 6:11:43 to 6:18:59 AM MT, the same list as on the first head: tsc exit 0; files 294 passed, 0 failed, 1 skipped (295); tests 5396 passed, 0 failed, 22 skipped, 11 todo (5429); vitest exit 0. The one list passes with its row.
- THROWN AWAY: the run on the second head f009e439 (tree fdac4e90e8b1ab469b68b13f68a6e339fa6c15d2, MEASURED), begun 6:06:38 AM, stopped 6:11:33 AM MT at the lead's 6:07 AM word that the head moved; no count of it is given.
- NOT RUN on ebe45feb: npm run build, the whole npm test.
- Mailed to the lead 6:19 AM MT. Disk 5.5 GB free (MEASURED).
- OWED still (T52): the 1:12 AM rule of the words and the top strip over DV71's reader, red first.

## SIGNS A: the first head of T51, my folders on it: one red (the one list met bots/campaign-ride.ts with no row); the child for the second cut. Dec 6, 2026, 5:08 AM MT
- THE LEAD (4:58 AM MT, STATED): the first head of T51 is origin trial/t51 586bae1928b5ce94bfe8985874ce72d3d81e9a9d, tree c01620155e5d6e0cff38b903f608abf34ac85bcb; my a2efe4d8 is in, with J2b's 65f9c996 inside it; mine: my own folder's tests on this head, reds by name by 5:35 AM MT; a child for the second cut is ONE sha, red first, each run named with its count.
- THE TREE said back (MEASURED by git rev-parse): c01620155e5d6e0cff38b903f608abf34ac85bcb; the head holds a2efe4d8 (MEASURED by git merge-base --is-ancestor).
- MEASURED on 586bae19, alone, 4:58:35 to 5:05:41 AM MT: tsc exit 0; tests/sim/boss whole, tests/sim/cards, tests/sim/chests, tests/app/hand-moment, tests/app/chest-show, the quick list, tests/sound/matriarch.test.ts, tests/scenes/level/entry-mark.test.ts, tests/sim/contract/entry-marks.test.ts: 294 files, 292 passed, 1 skipped, 1 failed; 5389 tests passed, 1 failed, 22 skipped, 11 todo of 5423; 406 s.
- THE ONE RED: tests/sim/cards/outside-rides.test.ts, "a file of the walk that makes a sim outside the players' way, or sets a state by hand, is listed": bots/campaign-ride.ts (the riders' builder's f2d4a8087, new in the cut) had no row. STATED by reading it: playAttempt (l.204) makes the sim of a start that attemptStart (l.189 to l.194) makes through the app's door barViewOf and riderStart, as bots/command.ts and bots/record.ts do in one block; the walk reads a block at a time. Not a fault of the game.
- THE CHILD: a7e735a5375dccff59f86fd7b272690a0cd9b149 on agent/signs-a-t51-list (pushed), a child of 586bae19 itself (the file it names stands only there; over a2efe4d8 alone the row would be red), one file: tests/sim/cards/outside-rides.list.ts, the row for bots/campaign-ride.ts. Red first is the head's own red. MANIFEST does not move.
- MEASURED on a7e735a5, alone, 5:07:13 to 5:07:47 AM MT: tsc exit 0; tests/sim/cards/outside-rides.test.ts 45 of 45; tests/app/hand-moment, tests/app/chest-show, tests/sim/cards, tests/sim/chests and the quick list: 33 of 33 files, 955 of 955 tests. NOT RUN on it: tests/sim/boss (no file of it moved), the build, the whole npm test.
- PICK (in the row; decision 283 of Dec 5, 1:24 AM MT): the file is listed for what the walk reads, and the row's reason says the view is the app's; the campaign's figures are not hand-set in substance though the list's rule would have them say HAND-SET. To undo: the owner puts the door in the block that makes the sim, and the list's last test turns the row out. Asked of the lead which (5:08 AM MT); the riders' builder told in the same minute (his mail's own stamp says 5:09, a minute ahead of the clock: mine), nothing asked of him.
- RULED (the lead, 5:09 AM MT, STATED): a7e735a5 RIDES THE SECOND CUT (6:00 AM MT), the one file over the head; the row stands for T51 with its reason as written; for T52 the cure is the code's: the riders' builder puts the app's door in the block that makes the sim, and the list's last test then turns the row out. The owner told (5:09 AM MT): he mails me his sha and I take the row out in my own commit over it.
- G2's word (4:02 AM MT, STATED, no answer owed): ef260b7b on agent/screens-2-chest carries the five moments of the chest's show with their binder (src/ui/binders/chest.ts: ShowPart, ShowAt, showAt, showMoment, chestCounts).
- OPEN: the rule of 1:12 AM with DV71's reader, red first.

## SIGNS A: T51 HAND-IN, one sha: the player of the moment and the Skylord's line over the landed main 06f459f6 and J2b's hand-in. Dec 6, 2026, 3:51 AM MT
- THE LANDING (the lead, 3:29 AM MT, STATED): T50 landed 3:28 AM MT, origin main = 06f459f606e86668a4520d2e1f8d8023a53359e4 (trial t50b 9bf279aa, not the t50 b3531f06 I had merged). For T51: merge main, own folder and quick list alone with times, ONE sha by 4:45 AM MT. RULED 3:31 AM MT (mail of 3:36): no owner runs the whole npm test; tsc and the build MEASURED on the merge; the whole run named NOT RUN.
- J2b'S MEND (his mails of 2:55, 3:02 and 3:49 AM MT, STATED): c6cb6451 mends his tests/sim/boss/skylord-entry-marks.test.ts (the key is owed while a beat with told helpers is in its tell or strike); his head moved 6c71b4e6, 9d7d8858, 8e10a27b, and is handed in for T51 as 65f9c996d4a49883466461ad92f0f9f7d7847515 (over the landed main). I merged each (never a cherry-pick).
- THE SHA: a2efe4d88665e555ddc1ad82d583045332c325ca on agent/signs-a-rookery-marks (pushed). It holds by merges (MEASURED by git merge-base --is-ancestor): main 06f459f6; d72fb72965dc9ddc48fb7e350702d005de5748a7 (the player over main); J2b's 65f9c996. Over J2b's 65f9c996 it moves nine files (MEASURED by git diff): the player's seven new, src/sim/boss/skylord-la5.ts, tests/sim/boss/skylord-la5.test.ts. src/data/MANIFEST.json does not move against main (MEASURED by git diff).
- THE FALLBACK, if J2b's head is not taken: d72fb72965dc9ddc48fb7e350702d005de5748a7 on agent/signs-a-hand-moment (pushed): main 06f459f6 and the player alone, seven files over main (MEASURED by git diff), MANIFEST not moved.
- MEASURED, each alone on my machine, nothing beside it:
  - on d72fb729, 3:34:20 to 3:34:55 AM MT: tsc exit 0; tests/app/hand-moment, tests/app/chest-show, tests/sim/cards, tests/sim/chests and the quick list (tests/app/limits, tests/data/literal-reads, modules, quiet-names, words-clean, tests/engine-math, tests/no-clock): 33 of 33 files, 954 of 954 tests. npm run build 3:42:18 to 3:42:47 AM MT exit 0, dist 3734 files, 140013261 bytes.
  - on 62a8d485d2820d06aad2e6ea299dda4af5c904a8 (a2efe4d8 less work/reports/boss_roles_builder.md alone, MEASURED by git diff), 3:43:14 to 3:49:57 AM MT: tsc exit 0; the same list with tests/sim/boss whole, tests/sound/matriarch.test.ts, tests/scenes/level/entry-mark.test.ts, tests/sim/contract/entry-marks.test.ts: 285 of 285 files, 5347 passed, 21 skipped, 11 todo of 5379, 361 s; npm run build exit 0, dist 3734 files, 140014878 bytes.
  - earlier states, the same list green: d2fe6572 (over J2b's 6c71b4e6, 2:55 to 3:00 AM MT) 249 of 249 files, 4372 passed; a local merge with trial/t50 (d102cd68, not pushed) 255 of 255 files, 4416 passed; e8dd9b5f (over 9d7d8858 and main, 3:35:17 to 3:41:35 AM MT) 285 of 285 files, 5347 passed, build exit 0.
- THROWN AWAY: a whole run on the local merge d102cd68 with trial/t50 b3531f06, begun 3:08:18 AM, killed 3:33:33 AM MT: not the landed base, and the ruling of 3:31 AM.
- NOT RUN: the whole npm test, the gate, hostcheck, the page check, mathcheck on these shas.
- PICKS: none new of mine in the Skylord's line; J2b's stands in his file (beat.ts, keepTold: the markers stand to the tick the Fliers step in). The player's P1 to P8 as below.
- UNKNOWN: whether the Matriarch's markers are DRAWN: no still made (no ride of land 5's boss at hand). STATED by reading main: src/scenes/level/model.ts wallMarks reads entryMarksOf first.
- OPEN: the rule of 1:12 AM with the reader of the thirty settings (DV71), red first; the lead's known red of the page check (upright phone, level_up/hand_standard, "with the net back", ticks [935, 935]) is not looked at by me.
- THE HAND-IN went by mail to the lead at 3:50 AM MT (the clock read 3:50:21).

## SIGNS A: the Matriarch's Fliers enter on told markers (the lead's ruling of 2:19 AM), built over J2b's word; one red in his file, asked; NOT handed in. Dec 6, 2026, 2:52 AM MT
- THE LEAD (STATED): 2:20 AM MT: the player 9ce692b5bf3ac2cdb7b3709e2efec46c49ba0b46 is TAKEN FOR T51 in the place of 59ae7a80; my pick of point 7 STANDS (the words' and the strip's boxes are GIVEN to the test by the apps builder's layouts of addendum 037 rule 8; the player holds none); P8 STANDS; the rule of 1:12 AM is owed with the reader of the settings over DV71, red first, and no line of core.ts calls the player before it is green. 2:39 AM MT: do not stand idle: the first OPEN row of the mapper's rev 142 in my own area that needs no landed main, no take beyond my leave and no file of another owner.
- REV 142, MY ROWS (agent/phase2-map 24b2b0f9df2dabfc696164cf073db2bf123ec039, work/OWED.md, read; STATED): none is open to me. O1128 and O1455 (the swap of the stand-in's name in the chest's layouts) were ruled NO SWAP by the lead at 8:15 PM MT Dec 5 and the chest is drawn (the section of 8:26 PM below): the rows read stale. O1500 (the strip of the chest's change of size) needs the landed show. O946 and O1553: the comments stand on J2b's base (MEASURED by rg: marksman-la3.ts l.30, marksman-la2.ts l.30 say RULED BUILD-41B 3; runner-la2.ts l.44 to l.46 say the wall is a solid). O53, O54, O196, O336, O1383 wait on others. So I began the Skylord's line of the lead's 2:19 AM mail and said so at 2:42 AM MT.
- THE RULING (the lead, 2:19 AM MT, STATED): LAND 5's Skylord: "the kit's edge markers STAND through her 1.0 s inhale, fixed at the inhale's first step, a Flier enters where a marker stood, and the markers go with no Flier when her breath is cut (l.109)". J2b builds the beats' word; mine is the one line of src/sim/boss/skylord-la5.ts that asks it, with a test.
- THE BASE: J2b's pushed agent/boss-2b e11ec351a45fa3cd03358397cdb68e283d18a90b (his word `Beat.helpers.marks` and `BeatHost.entryPoints`, red 9e50e565b, cure d3c432765; MEASURED by git diff against 3bda2e3b: beat.ts, role.ts, skylord.ts and two tests of his). It sits on main bb9f84f1 (MEASURED by git merge-base); it holds neither main 054cb0ea nor trial/t50.
- THE SHAS, branch agent/signs-a-rookery-marks (pushed): RED a14c5b5ad02bdc30f89b00e7b71a13acfd89339d (tests/sim/boss/skylord-la5.test.ts alone: 5 failed, 21 passed of 26; MEASURED); CURE 7390520ecc320b86751b1693b90e60d7b20011a7 (src/sim/boss/skylord-la5.ts: `helpers: { behaviour: FLIER, count: kit.fliers, marks: true }` and its comment; nothing else).
- THE TEST (tests/sim/boss/skylord-la5.test.ts, a describe of its own, through the role, both forms; no number typed): on the breath's first tick the key holds the kit's count of markers (`kit.call.fliers`), each on the ring wall, no two in one place, `from` that tick and `liveAt` the tell's end by `matriarch.s3_tell_s`; the same points on every tick of the inhale (he rides aside meanwhile) and of the breath; on the tick the breath is spent the key is gone and the Fliers called are the kit's count under the role's cap, each at a marker in their order, and the bodies of form helper stand there; a blow from her back in the inhale, or in the breath itself, takes the key off on that tick, and no Flier is called and none stands to the next breath, which tells its markers anew; a blow from inside the cone cuts nothing; a cone with no way out tells no marker on any tick of the loop. The seam's test now expects the word in the beat's helpers.
- MEASURED on 7390520e, narrow, in my worktree (not a whole run; nothing beside each): skylord-la5.test.ts 26 of 26; tests/sim/boss with tests/sound/matriarch.test.ts, tests/engine-math.test.ts, tests/no-clock.test.ts, tests/data/literal-reads.test.ts: 246 of 247 files, 4364 passed, 1 failed, 21 skipped, 11 todo of 4397, 339 s; tests/scenes/level/entry-mark.test.ts and tests/sim/contract/entry-marks.test.ts 6 of 6. tsc: exit 1 with 55 errors, every one in tests/world/effects, the files that read assets-src, which my worktree leaves out (my clone's, not the rev's; the whole run's worktree holds them).
- THE ONE RED, NOT MY FILE: tests/sim/boss/skylord-entry-marks.test.ts test 5 (J2b's, "in every land and form with the built signatures"), l.113: "no key outside a call's tell, tick 400 (the bag: beat Interruptible Frost Breath)". His test holds the key to a call's tell alone; land 5's built Skylord now tells one through the breath's beat, as his word is made to. Asked of J2b by mail (the clock read 2:51 AM MT; the mail's own stamp says 2:52, a stamp fault of mine) with my pick: in that file's `read`, where the bag's phase is 'beat' and its `inter` has told helpers in its tell or strike, the key is owed. The lead was told in the same minute: no hand-in while it is red.
- STATED, not mine: on J2b's base the scene reads the role's bag (src/scenes/level/model.ts, wallMarks: phase 'tell', attack 'call'), so a beat's markers are not drawn there; on trial/t50 model.ts reads `entryMarksOf` (l.3596). Whether the Matriarch's markers are DRAWN is UNKNOWN until the merge with the landed main and a still.
- NOT RUN: the whole run, the build, the gate. OPEN: J2b's mend, then one merge with the landed main, the whole run alone, ONE sha.

## SIGNS A: the player of the Level Up moment over the trial's head of T50, a whole run alone; the hand-in for T51. Dec 6, 2026, 2:20 AM MT
- THE LEAD (12:51 AM and 12:54 AM MT, STATED): 59ae7a80 TAKEN as a working state; the seven picks stand as working picks; the trial's head is origin trial/t50 = b3531f0640d31f2642c75d8a277eb87457a5992a; mine: one merge of it, the whole run alone, ONE full sha, every red named.
- THE SHA: 9ce692b5bf3ac2cdb7b3709e2efec46c49ba0b46 on agent/signs-a-hand-moment = the merge of 59ae7a80c75169f2e6ec7889abe937c057b850a5 (the player) and b3531f0640d31f2642c75d8a277eb87457a5992a (trial/t50). Over the trial's head it moves seven files, all new, all in src/app/hand-moment/ and tests/app/hand-moment/ (MEASURED: git diff --name-status); src/data/MANIFEST.json does not move over the trial's head.
- THE WHOLE RUN, ALONE (nothing beside it on my machine; MEASURED), on 9ce692b5, 12:56:05 AM to 2:14:25 AM MT: npm test exit 1: 8 files failed, 1570 passed of 1578; 33 tests failed, 26575 passed, 17 expected fail, 113 skipped, 15 todo of 26753; 4587 s. npm run build exit 0 (dist 3734 files, 140004952 bytes). npm run mathcheck exit 0. My own: tests/app/hand-moment 214 of 214, tests/app/chest-show 158 of 158.
- THE EIGHT RED FILES, NONE MINE: MEASURED 2:14 to 2:18 AM MT, alone: the same eight files run on the trial's head b3531f06 itself, with none of my files, give the same 8 failed files and 33 failed tests.
  - tests/capture/players-ride.test.ts 19 of 22, tests/ui/ride-list.test.ts 4 of 20, tests/ui/words-made.test.ts 4 of 4, tests/bots/table-data.test.ts 1 of 2: the stored rides and bots/out/LA1.1.md are of the data set 1943601256872e5c... and the tree's is dda77d72c031a061... ("refused (ReplayDataSetError)"): the trial's packs made anew moved the data set and the stored rides and the bots' table are not made anew on that head (STATED from the messages).
  - tests/scenes/level/marks-under-rider.test.ts 2 of 7 (the stored rides la1-1-death-revive.json and la1-1-death.json: "expected 0 to be greater than 0"); cause UNKNOWN to me, the same stored rides.
  - tests/world/bodies/outline-judge.test.ts 1 of 21: "baked after the judge's run; run the judge again: expected [ (2) ] to deeply equal []". Cause UNKNOWN to me.
  - tests/ui/binders/results-line-row.test.ts 1 of 2: "at the Clear: expected null not to be null". Cause UNKNOWN to me.
  - tests/world/kit/ui_kit.portraits.test.ts 1 of 6: my sparse clone holds no references/ (ENOENT references/approved/MANIFEST.sha256); with that one file laid from the sha it passes 6 of 6 (MEASURED 2:18 AM MT, the file taken out after).
- THE LEAD'S RULE OF 1:12 AM MT (STATED): at no step of the moment do the words LEVEL UP stand over a piece of the top strip that is above a quarter of its strength; mine as a test of the player, the four windows, Text 100 and 150; the cure my pick. NOT BUILT in this sha: the test needs the words' and the strip's boxes of the four windows (the layouts of addendum 037 rule 8), the thirty settings and a named setting for the quarter, and none is on trial/t50; it comes with the reader of the settings (DV71).
  - PICK P8 (kit/addenda/037 rule 7 and rule 11; the lead, 1:12 AM MT): IT BEGINS UNDER THE STRIP. The words' whole fall lies under the lowest piece of the strip that stays (health, gold, kills, Pause, the bar, the level's pill: they never thin, so no time cures them); and where the words REST on the strip's centre (the phone held sideways, the computer, the iPad) the centre thins sooner: it stands at a quarter or under by `level_up_heading_from_s`, the step the words begin. No new length: the centre's fade is tied to a setting the addendum holds. Easy to undo: one line of the fall's start and one of the centre's fade.
- MY DISK (MEASURED): the merge took the free space to 2.5 GB, under the 3 GB of the rule; I took assets-src out of the worktree dusk-e-cards (its own sparse list, no file of the repo moved) and stood at 6.2 GB free through the run.
- J2b (2:11 AM MT, STATED): on agent/boss-2b 3bda2e3b907ae41ccd3af162446468b46a14a3dd, not on main, the two shards of my Wall Shatter Ricochet (marksman-la5.ts l.164) say Hazard.mouth and Hazard.flown by Ground.travels; no file of mine touched; nothing asked of me.
- NOT RUN: nothing of the pipeline; no film; the player in the app (no line of core.ts calls it yet).

## SIGNS A: the player of the Level Up moment, red then green, pushed; not a hand-in. Dec 6, 2026, 12:49 AM MT
- MY FAULT, two stamps of the section below not read off the clock: its head said 12:28 AM MT and the clock read 12:26:32 AM as it was written; "5 passed, 12:23 AM MT" was no clock reading either (the scratch run ended before 12:24:03 AM). Both corrected in this rev.
- THE LEAD (12:26 AM MT, STATED): the table TAKEN, a fault of the first seconds of two levels a fresh save can open, told to Brandon; the painted looks of Rune Stones and Cinder Hatchets are ordered of the effects painter; my NEXT stands.
- PUSHED agent/signs-a-hand-moment, cut from main 054cb0eab64119687111e5304adfd9751b198574, two revs, RED FIRST:
  - RED 1c83cc0b0c3cbec86e4e8b568a06762354856595: the tests and a stand-in door with empty answers. MEASURED: tsc 0; tests/app/hand-moment 194 failed, 20 passed of 214.
  - GREEN 59ae7a80c75169f2e6ec7889abe937c057b850a5: the build. MEASURED 12:47 AM MT: tsc 0; tests/app/hand-moment 214 passed of 214 (player.test.ts 189 on a model of the rules' gate, loop.test.ts 25 on the real loop of the rules); with tests/app/chest-show, tests/app/limits, tests/data/literal-reads, modules, quiet-names, words-clean, tests/engine-math, tests/no-clock, tests/sim/cards/outside-rides: 11 files, 350 passed of 350.
  - NOT RUN on it: the whole run, npm run build, mathcheck. It is NOT a hand-in: it holds no trial's head, and src moved with no whole run.
- WHAT IS BUILT, in src/app/hand-moment/ (no line of core.ts or flow.ts): index.ts, plain data and pure functions: `asked` before the rules' step (hold or not, the bodies to send now, whether a press was heard), `shown` after it (the moment: entrance, swap, settle, rest, choice, with its count), `start`, `atRest`, `holds` (the page steps each part adds, for the film), `shareOf`; seen.ts, `seenOf(state, card, lost)`, what the door is told read off the rules' state. Every length is GIVEN (six lengths in seconds); a card is given and handed back and never read (the tests' cards are sealed: any read of one stops the test), so no size and no content of a card is in the moment.
- HELD ON THE REAL LOOP (MEASURED, loop.test.ts, five shapes of lengths): the gate's clock stands on a held step and goes on by one on every other, under Pause too; a hand opens at the end of the step its level is gained on with its guard from that step; the pick's step runs the field's tick in the same call; of two levels at once the second hand opens in the call of the first pick; a Reroll draws the same hand anew and begins the guard again; a chest touched on the tick of the level opens first and the hand in the call that closes it; the rules' own replay is equal at every checkpoint and holds the page's steps less the held ones.
- THE LENGTHS OF THE TESTS are stand-ins built of two settings of main (`card_input_delay_s`, `chest_reduce_motion_fade_s`) in whole steps: they say nothing of how long the moment is. The thirty `level_up_*` are not on main; the reader of them (data.ts) and a shape of the game's own lengths come with T51.
- PICKS, each marked in index.ts with its place:
  - P1 a Skip plays the choice with no chosen card (addendum 037 rule 12 speaks of "the chosen card" only).
  - P2 a hand that a Skip's own XP brings plays the entrance whole (rule 13 speaks of hands that wait as a choice is made).
  - P3 the page gone out of sight (background, focusLost) in the choice's hold ends the moment there: the pick is sent, the Pause behind it (the apps builder's line (b); exact-rules I6).
  - P4 one press of the hand a page step on a live ride (exact-rules B5 says nothing of two presses of one page step).
  - P5 a stored ride drops nothing: a press it holds before the app's count is reached cuts the wait (rule 9: "no stored ride moves by it").
  - P6 a length is read as Reduce Motion stands on each step (GAME-PLAN-settings.md l.18; rule 10 names no switch moved in mid entrance).
  - P7 a part's share runs evenly by the steps; the easing is who draws (rule 11).
- NO CHEST behind an open hand: an earlier draft told the player of a chest that waits; the real loop opens a touched chest BEFORE the hand (src/sim/loop/sim.ts, `openRewards`), so that word is taken out and a test holds the order.
- TO THE APPS BUILDER (12:48 AM MT): the door in ten lines, with my reading of his line (b) to be said wrong if it is.
- NEXT: the lead's mail of the trial's head after the cut; then merge it (git merge), a whole run alone, ONE full sha by mail.

## SIGNS A: the six weapons with white stand-in outlines; the moment's folder and the card given. Dec 6, 2026, 12:26 AM MT (stamp corrected, see the section above)
- THE LEAD (11:56 PM MT, Dec 5, STATED): the ONE MAIL of addendum 037 rule 10 is READ, YES to the design in both names; the player of the moment lives in src/app/hand-moment/ with tests/app/hand-moment/, mine as src/app/chest-show/ is, no line of core.ts or flow.ts by me; the thirty settings level_up_* come with the pipeline's data row of T51.
- THE LEAD (12:21 AM MT, Dec 6, STATED), Brandon's words of 12:18 AM: a third option, a hybrid, of the Level Up card's FACE; he chooses from pictures. For me: the moment's design stands; a card's content and size are GIVEN to the player and no size of a card is held inside the moment. And A ROW, no src moved: can a fresh save of the play copy be offered any of six weapons that show white stand-in outlines (Saint's Ray, Cathedral of Dawn, Storm Falcons, Rune Stones, Cinder Hatchets, the warning of the Iron Snares)? Then the red tests of the moment's player may begin on main where they need no setting of T50.
- THE ANSWER, mailed 12:24 AM MT, on 457a3729efadca586a4f2dab6718c8d798f5faf9 (holds main 054cb0eab64119687111e5304adfd9751b198574): YES FOR TWO OF THE SIX, a fault of the first ten minutes in the play copy.

| Weapon | Where first offered | Under what unlock | Fresh save of the play copy | How known |
|---|---|---|---|---|
| Rune Stones | hand 1 of LA1 level 8, the level's loan | none: the level open (the review door opens it) | YES | MEASURED: hand 1 after 474 steps = rune_stones, greatsword, blight_curse |
| Cinder Hatchets | hand 1 of LA4 level 3, its loan | none: the level open | YES | MEASURED: hand 1 after 471 steps = cinder_hatchets, greatsword, blight_curse |
| Iron Snares (and its warning) | hand 1 of LA2 level 3 | land 2's pack beside the page | NO: LA2 is not loaded | STATED |
| Saint's Ray | hand 1 of LA6 level 3 | land 6's pack | NO: LA6 is not loaded | STATED |
| Storm Falcons | hand 1 of LA7 level 3 | land 7's pack | NO: LA7 is not loaded | STATED |
| Cathedral of Dawn | a chest's change, the fusion of Censer and Saint's Ray | Saint's Ray carried | NO: Saint's Ray is in no pool | STATED |

  - THE RULE (STATED by reading): a hand's pool is the starter, the weapons open from run 1, what the save bought, and the level's loan (src/sim/cards/hand.ts l.36 to l.40); the loan is the first card of hand 1 where it is legal and new (l.123, exact-rules E2); the app lays it at every Ride from a screen (src/app/core.ts l.678, loanAt); the schedule is the weapons table's cell `Found, LA# level #` (src/sim/cards/pool.ts l.49 to l.68). A chest offers a rank of a carried item, gold, or a change (src/sim/chests/index.ts l.145 to l.167): no chest brings a weapon the build does not carry.
  - LOADED (MEASURED by the scratch test's print): lands LA1, LA4, LA5 (src/world/sheets/packs.json: common, la1, la4, la5); not loaded LA2, LA3, LA6, LA7, LA8. Whether the play copy as built holds la5 is UNKNOWN to me.
  - THE MEASURE, a figure of my own probe that no kept test holds: a scratch test (never committed, taken out after; 5 passed, before 12:24 AM MT) on the app's own core under Node (createCore with the real modules, a fresh account in memory, the review door given, window wide, the seed of config/showcase.json), the screens' own controls pressed (MAIN MENU, LEVEL SELECT, the plaque, ENTER, the seal, START, RIDE OUT), the stick never touched, stepped until the hand opened. Not the built page in a browser; no replay kept. Each ride passed found_banner, teach_captions, hud, level_up.
  - BESIDE THE SIX, the same measure: Pyre Nova is hand 1 of LA1 level 5 (537 steps); Rime Glaive hand 1 of LA5 level 3 (471 steps).
  - HELD BY KEPT TESTS (STATED): tests/app/loan.test.ts (the app calls loanAt), tests/app/review-door.test.ts (every level of a loaded land takes START from a fresh save).
- NEXT: the red tests of the moment's player in tests/app/hand-moment/, on main, with every length GIVEN to the player (no setting level_up_* stands on main: MEASURED 11:54 PM MT, Dec 5).

## SIGNS A: the player TAKEN for T50; addendum 037, the one mail with the apps builder agreed. Dec 5, 2026, 11:55 PM MT
- TAKEN (the lead, 11:05 PM MT, STATED): 457a3729efadca586a4f2dab6718c8d798f5faf9 is my ONE sha for T50 in the place of 6e34c9e6; the four picks P1 to P4 stand as marked; the one red of the sparse clone is known and is no red of the round.
- ADDENDUM 037, Level Up is a moment (origin lead/addenda-037 4e0866a547e811cc0d669a68be8fac2ce72d6033, READ): mine in its second round is the player of the moment beside the chest's (rule 17), after ONE mail with the apps builder on rules 9, 10 and 12.
- MY EIGHT LINES to the apps builder (11:09 PM MT), all STATED by reading main 054cb0eab64119687111e5304adfd9751b198574, nothing run: (1) one means for all three: the app holds the rules (a held page step counts the moment and calls no sim.step; gateTick stands; no log and no stored ride moves); (2) the entrance: hold for level_up_input_opens_s less card_input_delay_s, then the rules' guard runs; the app's gate is both its own count and gateTick >= inputFrom; Reduce Motion and a chain by their own settings; (3) the choice: hold BEFORE the pick, since sim.step takes its inputs and then runs a world tick in the same call where the gate is open (src/sim/loop/sim.ts l.108 to l.125); (4) a chain: the pick is sent at once, the swap drawn from the cards kept; (5) PICK: a Skip of a hand plays the choice with no chosen card; (6) a stored ride shows the moment whole (its rider presses no sooner than inputFrom, bots/policy.ts l.772); (7) Pause goes through in the entrance's hold, nothing is taken in the choice's; (8) what I build: a pure player, plain data, that answers hold or step, the kept input, the gate, and each part's share by the thirty settings.
- THE APPS BUILDER (11:54 PM MT, STATED): YES to all eight, no line changed; four of his own: the focus moves through every hold; Pause over a hold; `window.game.advance(n)` stays n steps of the rules; the player's door is told each page step the state, the bodies about to be sent and Reduce Motion, and answers hold or not, the bodies to send now, the moment's name and its count. He sends the one mail to the lead.
- WAITS ON: the lead's word on that mail; the thirty settings level_up_* on main (MEASURED 11:54 PM MT: src/data/settings.json of main 054cb0ea holds 0 names that begin level_up_); the screen at rest (the apps builder's, first round).

## SIGNS A: the two small revs and the player of the chest's show, handed in for T50. Dec 5, 2026, 11:06 PM MT
- THE ORDER (the lead, 8:27 PM MT, STATED): U1 is a row of the first ten minutes; (1) the two small revs, red first, one sha with its whole run; (2) the player of the schedule in my folder, no line of core.ts or flow.ts, tests for every branch, then its contract in at most twelve lines to the apps builder. The barrier test of my four makers passed to the weapons helper at 8:44 PM MT (STATED); he mails them PASS on c38a1f07a08d81acb47a218247ab5ef020ed1069 (STATED by him, 8:59 PM MT).
- (1) THE TWO SMALL REVS: 6e34c9e6a340261a953124b1ffe23c4545c67e02, branch agent/signs-a-show-t50, over main bb9f84f150ca31cc1bc0f703a460adb27c46fc08; TAKEN for T50 by the lead at 10:05 PM MT (STATED). src/app/chest-show/data.ts reads chest_reduce_motion_fade_s and chest_flashes_most_per_s by name (showData() takes no argument; tests/app/chest-show/handed.ts is gone); index.ts sends the third end `app.chestShow cut` where Reduce Motion is turned on in mid show while the count's loop sounds, nothing where it does not. Red first 708ba9efa7f997420e5adc9a910272a8c0e08c40: MEASURED 22 failed, 35 passed (57). Green: 57 passed (57); tsc exit 0; nine narrow files 139 passed.
  - THE WHOLE RUN on 6e34c9e6, alone, 8:33:15 PM to 9:47:40 PM MT, MEASURED: npm test exit 1: 1451 of 1452 files, 23495 passed, 1 failed, 8 expected fail, 103 skipped, 15 todo (23622), 4342.94 s; build exit 0; mathcheck exit 0. The one red is the sparse clone's (tests/world/kit/ui_kit.portraits.test.ts, ENOENT references/approved/MANIFEST.sha256); with that file laid from HEAD, alone: 6 passed (6).
- (2) THE PLAYER: 457a3729efadca586a4f2dab6718c8d798f5faf9, branch agent/signs-a-player-t50; holds main 054cb0eab64119687111e5304adfd9751b198574 (t49s, landed 9:27 PM MT) by a merge and holds 6e34c9e6 (MEASURED by git merge-base). src/data/MANIFEST.json does not move (MEASURED). Handed in 11:05 PM MT.
  - WHAT IT IS: src/app/chest-show/player.ts: `begin(opening, data)`, `skipped(player)`, `moved(player, settings)`, `asked(player, data)`; the player is plain data `{ ask, gold, step, over }`; each asking answers `{ step, moment { name, place, step, steps } | null, cues, fades, gold { word, figure }, flash, rays, end }`; the end is told once, on the last asking.
  - RED FIRST 26a04b64a6397e0c2e4d0215432f5702d24a2e9f: MEASURED 72 failed, 29 passed (101). Green: 101 passed (101); tsc exit 0; ten narrow files 240 passed.
  - THE WHOLE RUN on 457a3729, alone, 9:51:09 PM to 11:04:24 PM MT, MEASURED: npm test exit 1: 1459 of 1460 files, 23654 passed, 1 failed, 10 expected fail, 103 skipped, 15 todo (23783), 4303.72 s; build exit 0; mathcheck exit 0; no No space left on device. The one red is the same file of the sparse clone; laid from HEAD, alone: 6 passed (6).
  - BESIDE THE RUNS: text written and read, mails, one small fetch of three branches and one blob, one ls-remote; no build, no test, no tsc, no tree-wide git.
  - THE PICKS (each marked PICK in player.ts): P1 the gold's figure climbs evenly by the steps, rounded down (kit/addenda/030 rule 3); P2 Quick Chests turned on in mid show is a Skip on that step (game-plan/GAME-PLAN-settings.md l.18; rule 9; R004's row); P3 Reduce Motion turned off again in mid show brings no moving moment back (rules 10, 11); P4 asked after its end the player answers nothing more.
  - NOT RUN: the gate, hostcheck, captures, the played check. No picture: nothing draws by the player until the apps builder wires it; A10 stays his.
- THE CONTRACT went to the apps builder at 9:52 PM MT in twelve lines; the second screens helper (the five moments and their binders) was told the moment names (lands, lid, rise, lock, peak, calm) and the gold's three words at 9:26 PM MT.
- THE LIST (tests/sim/cards/outside-rides.list.ts): Q3's row for assets-src/body-la1-brigand-crossbowman/lift-ride.mjs asked 9:16 PM and withdrawn 9:19 PM MT: the knight's painter's line 696a8146 holds it (STATED by Q3). The marks' painter changes his own row of src/world/marks/dev/pack-state.ts (sets bare and place) in his own commit on agent/world-marks-dense, by my word of 10:29 PM MT. Neither is on my shas.
- THE LEAD'S QUESTION OF 10:05 PM MT (a view of 1.00 by a typed number, or the side the rider faces read for a forward weapon): NONE in my tests (MEASURED by rg over my folders and the la2 to la5 files and tests).
- NEXT (the lead, 10:55 PM MT, STATED): addendum 037, Level Up is a moment (origin lead/addenda-037 4e0866a547e811cc0d669a68be8fac2ce72d6033): one mail with the apps builder on its rules 9, 10, 12, then the player of the moment beside the chest's; nothing of it rides T50.

## SIGNS A: the chest IS drawn on main (O1128, O1455, stills in the four windows); the show, what is unbuilt and what the app must read (O1549). Dec 5, 2026, 8:26 PM MT
- THE ORDER (the lead, 8:13 PM MT, STATED): three rows: what became of F2; the swap of the chest layouts' names, red first, with stills; my half of the show. RULED at 8:15 PM MT (STATED): NO SWAP, the 61 layouts stay byte copies of the planning's; the still of the live treasure screen first; row 3 as one mail and "nothing built on it before my word".
- ROW 1, F2 IS UNDER MAIN (MEASURED by `git merge-base --is-ancestor`, main bb9f84f150ca31cc1bc0f703a460adb27c46fc08): commit c14e6b512d651272afd83cd3ae39be7d5609b9d6 (red first f6b88405f86ed8308397b2e8e73dcdc0ec371d61), branch agent/signs-a-chest-front bcf575fe377e3b5334dff662c3e5601c46228ac7, handed in inside cc77c88c49087aa0c4d15bc4f9d2fea63492c9df for T48: an ancestor of main bb9f84f1 and of c2535c66, not of 1fe21cdc. F2 edits no layout: src/ui/compose.ts `standInPart` (l.473, read at l.1043) tells a picture named `standin_<name>` as the kit's part of that name where the register holds it; src/app/game.ts l.212 hands compose that `cut` at l.394 and l.524 (STATED by reading main). So the mapper's count (55 layouts of chest and 6 of teach_captions name the stand-in) is true of the files' words and not of the screen.
- ROW 2, THE CHEST IS DRAWN (MEASURED on eight stills of main bb9f84f1, built alone on my machine, `npm run build` exit 0, nothing beside it): the committed judged ride of each window, judged/la1-1-none-seed-20261202-{wide,ipad,phone-upright,phone-sideways}.json (seed 20261202, level LA1.1), loaded on the built page (loadReplay, toTick, the canvas read at alpha 1, the window's own pixels); no setting handed, so Text size is the page's start (STATED, 100 percent; not measured). The first chest of each ride, at the level's clock 05:00 to 05:13. Page faults 0 and outside requests 0 in all four.
  - CLOSED (moment chest_lands, the rules' stage reveal, the chest's second step): the kit's painted chest stands in all four: wide step 25450 (1920x1080, sha256 84112367a6545b67...), ipad 23850 (2048x1536, 897b8f3112316356...), phoneUpright 25823 (1179x2556, 2c33a9ff36c67b00...), phoneSideways 25078 (2556x1179, 15b7eef546cc2b98...).
  - OPEN (moment chest_summary_no_redraw, the first step past the reveal): the open chest stands on wide (25471, bf74b1a069717c08...) and ipad (23871, 16e01a44029ffd45...), its base under COLLECT; on phoneUpright (25844, 56a01838a74d3ca0...) and phoneSideways (25099, 55ecee14ae695657...) no open chest is drawn. That is the planning's own file (STATED by reading): chest_summary_no_redraw_upright_phone.json and _sideways_phone.json l.9 to 10, "the opened chest is not drawn; the picture's field stands whole"; 5 of the 12 files of that moment name the open chest.
  - No cure is owed and none is built; no sha for row 2. The scratch that made the stills (/tmp/e/chest4.mjs, the stills in /tmp/e/chest4/main) is not committed; the stills went to the lead by mail at 8:24 PM MT.
- THE ROW OF 6:02 PM (the marks' painter's row for src/world/marks/dev/aid-lay.ts in tests/sim/cards/outside-rides.list.ts): answered 8:15 PM MT: YES, his row in his own commit on agent/world-marks-dense, taken by me at the next merge. NOT on this chain yet.
- ROW 3, WHO READS THE SCHEDULE: no one (MEASURED by rg on main bb9f84f1: src/app/chest-show/ is imported by its own test alone).
- ROW 3, WHAT OF THE SHOW IS UNBUILT FOR A PLAYER (STATED by reading main unless said):
  - U1. The show does not play: chest_lands stands from the chest's first step until a press (src/ui/flow.ts l.191; src/sim/chests/index.ts l.337); nothing ends by itself. MEASURED on the stills: the closed chest, Skip and +0.
  - U2. Five moments have no picture in the game: chest_open, chest_burst, chest_lock_in, chest_peak_one, chest_peak_three are not carried (MEASURED by ls: src/ui/layouts/chest holds 8 moments); chest_peak_five is carried and named by no .ts; teach_first_chest_reveal is not carried.
  - U3. The show is silent but for R013 (MEASURED by rg: the app sends four moves, panelOpens, destructiveConfirm, pause, resume; app.chestShow and app.goldCount have no sender).
  - U4. The gold does not count (MEASURED on the stills: +0 on the reveal, +60 on the summary).
  - U5. The part after Not now (moments 3, 4 and the peak over the rules' summary) does not exist.
  - U6. Skip and Quick Chests stand in the rules and the app, without R004; Reduce Motion's calm frame and its fade are not built; nothing reads Flashing for the show.
  - U7. The kit holds no piece of light (the kit's builder's).
- ROW 3, WHAT THE APP MUST READ FROM THE SCHEDULE, line by line (core.ts and flow.ts are the app builder's; each word is a name of src/app/chest-show/index.ts):
  - A1. The beginning. At the event `chestOpened` keep the step and ask `chestShow({ places, ready, chosen: 'none', quickChests, reduceMotion, reduceMotionAt: null, flashing, skipAt: null }, showData(...))`: `places` the overlay's count, `ready` a change stands ready, `flashing` true for Flashing's word on alone. At a `chestChoice` with no choice: a new first step and the same ask with `chosen: 'notNow'`. With a choice: `chosen: 'change'` answers no moment and `then.shows` 'reveal' (`revealStep` as built).
  - A2. Each step that counts (not under Pause or a lost controller): `momentAt(show, step - first)` gives `name` (lands, lid, rise, lock, peak, calm) and `place` (of a lock): the composed moment flow.ts shows in place of chest_lands. Null: the part is over.
  - A3. The cues. On a moment's first step send each of `moment.cues` in order. `moment.sound` of lands is the rules' own `chestOpened` and is not sent again.
  - A4. The gold. `moment.gold` says none, runs or stops; the figure counts from 0 on the steps `show.gold.first` to `whole - 1` and stands whole from `show.gold.whole`.
  - A5. The light. A flash on each step of `show.flashes` and on no other; `show.rays` says whether the wheel stands on the peak; `show.leftOut` is 0 by today's rows (a test holds it).
  - A6. The end by itself, on step `show.steps`: `then.by` 'skip': set `skipOwed`, no R004; 'own': end the app's own part, lay the summary and arm its buttons after `then.arm` steps; 'none': the rules stand there already. Send `then.cues` as `then.shows` (choice or summary) is drawn.
  - A7. A Skip: ask again with `skipAt = step - first`, the first step kept. `show.cut` gives `at`, the `cues` to send (R004) and `fades`, the cues still sounding, to fade; the gold stands whole at once; then A6. On the part after Not now the Skip is the app's own and the rules get nothing.
  - A8. A setting moved in mid show: ask again, the first step kept: `reduceMotionAt = step - first`; Flashing by its new word.
  - A9. Quick Chests: no moment; `cut` is `{ at: 0, cues: [skip] }` where `chosen` is 'none': R004 once a chest, beside `then.cues`.
  - A10. Not in the schedule, the app's alone: Pause and a lost controller hold the count; a ride restored into the stage reveal begins at moment 1; no press on the part after Not now reaches the rules.
- OWED, MINE, both free to build now and NOT built (asked of the lead at 8:25 PM MT, my pick YES): src/data/settings.json on main holds `chest_reduce_motion_fade_s` (0.2) and `chest_flashes_most_per_s` (3) (MEASURED by reading the file), so data.ts reads them by name and tests/app/chest-show/handed.ts goes; src/data/sound-ends.json holds R017's third end, `app.chestShow` `cut` (MEASURED by reading the file), so `cut.cues` names it where Reduce Motion cut a running count with no Skip.
- NOT RUN in this section: `npm test`, tsc, vitest, mathcheck, the gate. This chain holds main bb9f84f1 by a merge (926a99f9); it moves this file alone.

## SIGNS A: the chest's show as a schedule, ONE sha for T49 with its whole run; main c2535c66 merged. Dec 5, 2026, 2:28 PM MT
- THE LEAD'S WORDS of 11:29 AM MT (STATED): picks 1, 2, 3 and 6 stand as picks; pick 4 YES (Reduce Motion turned on in mid show); pick 5 YES with one thing: a flash left out is never silent, the schedule says how many it left out and a test holds that number at 0 by today's rows; the fault of R017 YES, the sound's builder's row; the whole run after T48's main.
- T48 LANDED (the lead, 1:19 PM MT, STATED): main c2535c667522c30a533a7c697ab913909764f26d. Merged into the show's branch (bbe46efad86e365af3e054cd0775c94514042d87), into agent/signs-a (248625c8ece186de2f88b52e50edd7799afbf2ec, pushed; `git diff --stat HEAD origin/main` empty, MEASURED) and into this chain.
- PICK 5, built red first (MEASURED): `Show.leftOut`, the count of flashes the measure left out of the steps the show holds. Red b865c8ec976f1c777093333380edcdb0bf6a4e0a: 1 failed, 53 passed (54). 246ce59b: 54 passed (54), one test holding leftOut at 0 on every schedule there is by today's rows.
- THE HAND-IN, 2:28 PM MT: 246ce59bb123501a9412434741b447e741236975 (tree 34d0c5150bfc0c8da5d96d7835ffe18eb8ec562f), agent/signs-a-show. It holds main c2535c66. src/data/MANIFEST.json does not move. Over main: four files added and none changed (MEASURED, `git diff --name-status origin/main 246ce59b`).
  - THE WHOLE RUN, MEASURED on that sha, detached in /home/user/workspace/dusk-knight, alone, niced 15: NOT 0 failed in one run. `npm test` 1:22:14 to 2:26:14 PM MT, exit 1: Test Files 1 failed | 1374 passed (1375); Tests 1 failed | 22414 passed | 6 expected fail | 102 skipped | 15 todo (22538); 3818.11 s. `npm run build` exit 0; `npm run mathcheck` exit 0 (ended 2:27:07 PM MT). tsc exit 0 before it.
  - THE ONE RED: tests/world/kit/ui_kit.portraits.test.ts:117, `ENOENT ... references/approved/MANIFEST.sha256`: this clone holds no references/ (rule 1); the lead named the same red of the landing's run. With that one file laid by `git show HEAD:references/approved/MANIFEST.sha256`, the file alone at 2:27 PM MT: 6 passed (6); the laid file removed after.
  - ALONE, with what stood beside it: one mail written at its start, one mail read, a grep of its own log each 10 s, a few reads of text (sed, rg); no build, no test and no git on a tree.
  - Narrow, MEASURED on 246ce59b before the run: nine files (tests/app/chest-show, no-clock, literal-reads, quiet-names, modules, words-clean, outside-rides, engine-math, tests/app/limits): 136 passed (136).
  - NOT RUN: the gate, hostcheck, the captures, the played check; no picture and no ride, since nothing reads the schedule yet.
- THE SOUND'S BUILDER (1:57 PM MT, STATED): R017 ends at three lines in the data's view (DV64 26e5bcf2, not on main): `app.goldCount end`, `app.chestShow skip`, and `app.chestShow cut` (starts no cue; a count cut with no Skip). OWED, asked of the lead at 2:28 PM MT with my pick: a rev over the T49 head once DV64 stands on main, `cut.cues` naming `app.chestShow cut` where the count ran and Reduce Motion cut it, red first. Today `cut.cues` is empty there.
- OWED, MINE: when the data holds `chest_reduce_motion_fade_s` and `chest_flashes_most_per_s`, src/app/chest-show/data.ts reads them by name and tests/app/chest-show/handed.ts goes.
- THE PICKS for work/PICKS.md (I may not write it), each marked PICK in src/app/chest-show/index.ts or data.ts with its place: the seven of the section below, pick 5 now with `leftOut`.

## SIGNS A: the chest's show as a schedule (addendum 030, rules 2 to 11), built red first; NOT YET A HAND-IN. Dec 5, 2026, 11:27 AM MT
- THE ORDER (the lead, 11:10 AM MT, STATED): the show's schedule as one pure module, no app state, no drawing, no sound sent, no file of the app screens' builder touched; rules 2 to 11 of addendum 030 its whole specification; red first; one sha over main, for T49, with its whole run. THE DOOR: the app screens' builder said yes (the lead, 11:20 AM MT, STATED): a folder of my own, src/app/chest-show/, read by src/app/core.ts.
- THE RULINGS on my three places (the lead, 11:20 AM MT, STATED; addendum 030 amended, rules 9 and 11 and a second setting): the flashes are one at each lock's first step and the strobe's beats (on the peak of three and of five: one at the peak's first step and one more each R016 after it while the peak's sound lasts); the wheel of rays is a word on the peak of five and does not flash; my count of a flash is the rule's; `chest_flashes_most_per_s` = 3 is a row of the data's builder's with `chest_reduce_motion_fade_s`; R004 under Quick Chests once a chest, on the step of chestOpened, none after the choice.
- WHAT STANDS: agent/signs-a-show = 99c452f8e8ed30996ab9f3849f96c5fc6a4a97bb, two commits over main 1fe21cdc332245c9fd7e1812825e96689e230025, four new files: src/app/chest-show/index.ts (`chestShow(ask, data)`, `momentAt(show, step)`, `worstSecond(show)`), src/app/chest-show/data.ts (`showData(handed)`: the counts of `chest_odds`, each length the `length_s` of the one cue the pairing fires at a trigger and a key, `card_input_delay_s`), tests/app/chest-show/schedule.test.ts, tests/app/chest-show/handed.ts. src/data/MANIFEST.json does not move. Imported by nothing yet.
- RED FIRST (MEASURED): 427a146c6b6f7796308841baa0e0e5d90e489e5f, `npx vitest run tests/app/chest-show`: 52 failed, 2 passed (54), on a stand-in whose schedule is empty. 99c452f8: 54 passed (54). `npx tsc --noEmit -p .` exit 0. Narrow, nine files (tests/app/chest-show, tests/no-clock.test.ts, tests/data/literal-reads, quiet-names, modules, words-clean, tests/sim/cards/outside-rides, tests/engine-math, tests/app/limits): 131 passed (131).
- NOT RUN on it: `npm test` whole, `npm run build`, `npm run mathcheck`. No picture, no ride: nothing reads the schedule yet.
- STATED, a probe of my own that no test holds as a typed figure (the test holds each length against its row): a chest of one 258 steps, of three 360, of five 468; three beats on the peak of three and four on five; the worst second holds 2 flashes on three and on five.
- HANDED IN BY THE TEST at one place (tests/app/chest-show/handed.ts) and said there: 0.2 (the fade) and 3 (the most flashes), until the data holds the two settings; then the file goes and data.ts reads them by name.
- THE PICKS, each marked PICK in src/app/chest-show/ with its place; I may not write work/PICKS.md, so they are listed here for the lead: (1) rule 2: each lock is turned into steps by itself and moment 4 is the count times that. (2) rule 8: the step a Skip is taken on is the first the show no longer holds. (3) rules 8 and 10: the calm frame has no Skip, a Skip on it cuts nothing. (4) rules 10 and 11: Reduce Motion turned on in mid show: the calm frame begins on that step (none after Not now), R014 is sent with it only where the lid's moment had not sent it, the moving sounds fade as at a Skip with no R004, a count cut sounds no R018. (5) rule 11: rows that would flash faster than the measure: the flash one too many is left out (none by today's rows). (6) rule 2: a row of no length stops by name. (7) rule 2: a row is found by its sender's words (the trigger and the key), the lead's yes of 11:20 AM. Picks 4 and 5 are asked of the lead (11:27 AM MT).
- A FAULT OF THE DATA, STATED by reading src/data/sound-ends.json: the loop R017 has one end, `app.goldCount` `end`, which fires R018; rule 8 has a count cut by a Skip stop with no R018. Mailed to the lead with a pick (a second end of R017 on `app.chestShow` `skip`); the sound's builder's row.
- OWED: the whole run alone and the hand-in of one sha over the main T48 lands (my pick, asked of the lead at 11:27 AM MT).

## SIGNS A: the door of the hand (cardTold, slotReady, weaponsAfter) with F2, ONE sha for T48; main 1fe21cdc merged. Dec 5, 2026, 11:07 AM MT
- THE FINDING (the lead, 9:40 and 9:41 AM MT, STATED): the live Level Up hand never shows the tag Mutation, the tag Evolve Ready nor the line "Your mount gains {stage}" (game-plan/GAME-PLAN-text.md l.143, l.144, l.151; SCREENS-run.md l.1323, l.1324); the HUD's ready mark is hidden always (src/ui/bind.ts l.160 to 162); src/ui/binders/fusion.ts l.89 to 99 works the strip after a fusion out by itself. His principle: "the screen works out no rule".
- THE RULING (the lead, 9:46 AM MT, STATED): the door my way: three exported pure functions read by the binders, no word on the card, src/sim/contract/types.ts not touched, no hash, no stored ride, no event moved. (a) YES, a relic's card whose pick makes a weapon at rank_cap ready shows the tag; (b) YES, ready is said of evolutions alone, a pick that makes a fusion ready shows no tag and no HUD mark. The door first, then F2 and the door as one branch on the landed main, one whole run alone, one sha.
- WHAT STANDS: src/sim/cards/told.ts `cardTold(state, card)` giving `{ mount: { element, stage } | null, ready }` and `slotReady(state, item)`; src/sim/chests/after.ts `weaponsAfter(state, into)` giving the weapons' row (a copy). No rule is written in them: the pick is placed by the cards' own `place` (src/sim/cards/hand.ts, cut out of `grant` in index.ts, which now calls it), the stage is the event of the weapons' `updateMutation`, ready is the weapons' `readyRecipes`, the strip the weapons' `applyRecipe` (src/sim/weapons/recipes.ts, not mine, not edited).
- STAND-IN, said at both files' heads: the weapons' two functions are called on a copy of the build and the stats, with a context that only collects events and throws on every other ask, until the weapons' builder gives pure forms (asked of him by the lead, 9:46 AM MT). No PICK in the door: its two choices are the lead's rulings (a) and (b), each undone in one line (told.ts's head says where).
- RED FIRST (MEASURED): ed921a8d533d1ffd17a86b7e0f42d71dd2abe96a, `npx vitest run tests/sim/cards/told.test.ts tests/sim/chests/after.test.ts`: 10 failed, 15 passed (25). The mend c1b13b5fef5fc754c49b8f93d68c844a5a601ff0: 25 passed; tests/sim/cards + tests/sim/chests 21 files, 530 tests, exit 0. tests/sim/cards/told.real.test.ts (three rides of the real rules, at most rank_cap times the weapon slots of hands each): 4 failed of 4 with ed921a8d's told.ts laid under it, 4 passed on the door.
- PUSHED before any whole run, 9:53 AM MT, as agent/signs-a-door, and mailed to the lead and to the app screens' builder with the three signatures (the element is the weapon table's word as the event carries it; the sound finds the line by its lower case, src/sound/signals.ts l.252, STATED).
- CORRECTION of my mail of 9:44 AM MT: "no file under src/sim/cards or weapons differs from main" was WRONG, said without a diff. MEASURED by `git diff origin/main..e540cad4` (main then 5c604899): src/sim/weapons/frame.ts, longbow.ts, mutation.ts, storm_falcons.ts and src/sim/contract/{README.md,hash.ts,inputs.ts,state.ts,types.ts} differed; src/sim/cards, src/sim/chests, weapons/recipes.ts, weapons/index.ts, src/ui/bind.ts, binders/fusion.ts, binders/level_up.ts did not.
- T47 LANDED (the lead, 9:54 AM MT, STATED): main 1fe21cdc332245c9fd7e1812825e96689e230025. Merged into the door's branch (4ea62c1e), into agent/signs-a (34ca243e983ee3aa237633019207cca6753e4306, pushed; its tree differs from main's in nothing, MEASURED by git diff --stat) and into this report's chain.
- THE COMMENT of src/sim/boss/runner-la2.ts (the lead's order of 7:12 AM; the roles' builder's mail of 6:54 AM): the WAITS row "the wall stops nobody until the role does" is gone; the head now says the role raises each ring as a barrier of the field (runner.ts, `raiseWall`) and that the rings are among the solids this signature reads (l.127 `placeFree(solidsOf(state)...)`, l.211 `firstHit(solidsOf(state)...)`). No code moved.
- THE HAND-IN, 11:06 AM MT: cc77c88c49087aa0c4d15bc4f9d2fea63492c9df (tree 7bab8c55b079a8448fd07df3549a6b861eec6b65), agent/signs-a-door. src/data/MANIFEST.json does not move. TAKEN for T48 by the lead at 11:06 AM MT (STATED).
  - THE WHOLE RUN, MEASURED on that sha, detached in /home/user/workspace/dusk-knight, alone: tsc exit 0 before it; `nice -n 15 npm test` 9:58:57 to 11:04:35 AM MT, exit 0: Test Files 1290 passed (1290); Tests 21102 passed | 6 expected fail | 91 skipped | 16 todo (21215); 3922.82 s. `npm run build` exit 0. `npm run mathcheck` exit 0, ended 11:05:19 AM MT. No ENOSPC line in its log.
  - ALONE, with what stood beside it: three mails written, a grep of its own log each 10 s, a few reads of text (rg, sed) and df; no build, no test and no git on a tree.
  - Narrow, MEASURED on cc77c88c before the run: tests/sim/boss/runner*, tests/sim/cards, tests/sim/chests, tests/ui/level_up*, tests/ui/fusion*, the two compose tests: 41 files, 988 passed, 2 todo.
  - MEASURED beside: src/ui/compose.ts merges clean by text with agent/screens-2 at 14bd121556019fb7a7a1e10848d9a8ad2b0f8474 (git merge-file exit 0). Its tests on that join NOT RUN.
  - NOT RUN: the gate, hostcheck, the captures, the played check, the stored rides' and the sixty rides' checks by their tools; no picture of the hand with the tags (the binder is the app screens' builder's child on this branch).
- OWED, NAMED, NOT MINE: "never more than three tags on a card" (GAME-PLAN-text.md l.145) is the binder's row and the app screens' builder's test (the lead's yes, 9:54 AM). R006 `app.readyMark` has no sender: my view, taken by the lead as the working reading (11:06 AM), is the app's pen (src/sound/triggers.ts l.144), sent on the step `slotReady` turns true for a slot; the rules send nothing.
- A YES to the marks' painter, 10:49 AM MT: four rows of tests/sim/cards/outside-rides.list.ts for his dev lays (src/world/marks/dev/block-lay.ts, entry-lay.ts, gust-lay.ts, trail-lay.ts), carried by him in a commit of his own branch: a row of a file not in the tree is red by the test's l.167 (STATED), so they cannot stand on mine. Nothing of his run by me.
- ADDENDUM 030 (the chest's show; the lead, 11:05 AM MT, STATED): received. Rule 6 (after Not now the chest goes on as a plain chest from moment 3, the app's alone) and rule 7 read against src/sim/chests/index.ts (STATED, nothing run): on Not now `choose` draws the places against the unchanged build (D5), sets the stage `summary` and its guard and sends `chestChoice` with no choice (l.272 to 277), so the places the show needs stand in the state on that step and no step of the rules is asked. Neither rule is held to break D5 or D7 on the rules as built; no line sent.

## SIGNS A: a whole run for the round (T47's head with the Title's art), by the lead's order of 7:45 AM MT; the note on F1 ruled. Dec 5, 2026, 9:06 AM MT
- THE NOTE ON F1, RULED (the lead, 7:19 AM MT, STATED): (b) the app counts the moments as it does for the evolution's reveal; the stage `reveal` gets no steps of its own and no stored ride's hash moves; (b)(i) the app sends the `skip` it already sends when the last moment has passed, R004 not sounded for it. NOT RULED YET, the lead's, in an addendum of his own (030): the lengths (by the precedent of kit/addenda/012 rule 9), the chest with a ready change, what flashing `reduced` alone leaves out. Nothing more of F1 is owed by me now.
- A YES to the floors' builder, 8:25 AM MT: 35531ff8eec16caed2f68c5bdba249e6e85863cf adds two rows to tests/sim/cards/outside-rides.list.ts (tests/world/floors/dev/block.ts, ring-wall.ts). STATED: its patch read by the API; nothing run by me on it.
- WARM (MEASURED on 11bc7acd50621b4051ab46a0148687c158743d02, tree 574ecb1293ea23378c123c7fc3fc604b8a57e43c, 7:46 AM MT): npm ci exit 0; npx tsc --noEmit exit 0.
- THE WHOLE RUN, MEASURED on trial/t47b 935f177c6cdba266f41a38cf5a9de27927eca171 (tree f00a6ca121806b059b712b067847aaf84b29c7e7; detached in /home/user/workspace/dusk-knight, git status clean before and after): npm test with plain words (no env word), niced 15, 8:04:22 to 9:05:32 AM MT, exit 1: Test Files 2 failed, 1,282 passed (1,284); Tests 2 failed, 21,039 passed, 6 expected fail, 91 skipped, 16 todo (21,154); 3,656.57 s. npm run build exit 0 (ended 9:06:07 AM MT; dist 3,683 files, 119,913,147 bytes). tsc exit 0.
  - RED 1 (known): tests/sim/cards/outside-rides.test.ts:155:224, two files of the floors' builder with no row (cured by 35531ff8 in the landing's head e540cad43e974fe3707873db992d507f640df081, STATED by the lead).
  - RED 2 (known): tests/sim/weapons/steel_pulse_loop.test.ts:303:65, "expected 0 to be greater than 0" (cured by 5e234620 in that head, STATED by the lead).
  - No third red, none a time limit. tests/app/title-art.test.ts green (12 tests); tests/sim/boss/lords/lord-ride-by-play.test.ts green in the default run (41 tests, 11 skipped).
  - ALONE, with what stood beside it: one API read of a patch, four mails, a grep of its own log each 10 s; no build, no test and no git on a tree.
- THE DISK: the checkout of the join drew 400 MB; assets-src was taken out of this report tree's sparse list (no branch moved). Free 6,139 MB at 9:06 AM MT (MEASURED by df).
- NOT RUN: mathcheck on 935f177c; anything on e540cad4. F2 (bcf575fe377e3b5334dff662c3e5601c46228ac7) still waits for T47's landed main.

## SIGNS A: the note on F1 (the chest's show), a read and no code; the lead's ruling of 7:12 AM MT. Dec 5, 2026, 7:18 AM MT
- THE RULING (the lead, 7:12 AM MT, STATED): F2 bcf575fe377e3b5334dff662c3e5601c46228ac7 goes to T48 unchanged with its whole run alone on the main T47 lands on; the early run stands as labeled (exit 0, 1,232 of 1,232 files, not alone to the letter). The ease of the box over card_input_delay_s is NOT built: the plan's answer to the cut is the show itself, which goes to the screens' builder (F1). My finding that the reveal is one still is taken as a fault of the build against the plan. O1500 mine. The stale comment of src/sim/boss/runner-la2.ts l.44 to l.46 is mended after T47 lands.
- A YES to the knight's painter (Q4), 7:15 AM MT: it carries one new row of tests/sim/cards/outside-rides.list.ts (assets-src/body-la1-brigand-crossbowman/beside-ride.mjs) and my new words for the reason of the row of src/world/rider/dev/wall-ride.mjs in its own T48 commit, since row and file must land in one sha. Not touched in mine.
- THE NOTE, as mailed to the lead and to the screens' builder at 7:18 AM MT:
  - THE NOTE ON F1 (the chest's show): what it needs from the rules and the data. No code moved. All STATED from the files on main 5c604899's tree unless a line says MEASURED. Order of the show (research/round7/compose/look/chest/RULES.md l.7; game-plan/GAME-PLAN-systems.md l.293 to 298; SCREENS-run.md l.447 to 451): 1 lands, 2 the lid opens, 3 the light bursts and the items stream, 4 each item locks in while the gold counts, the peak of one, three or five, 5 the summary.
  - (a) THE TIMES: NOT NAMED, every one. src/data/settings.json holds no key of a chest's moment (its keys with chest, moment, peak or fade: chest_gold, chest_odds, chest_overflow_gold, chest_redraw_charges, first_chest_rank_count, quick_chests, war_chest_gold, war_chest_odds, transformation.moment_1_s to _3_s; MEASURED by rg). My own PICK in the rules says so: src/sim/chests/index.ts l.337, "No setting names a length of the reveal, so in the rules it ends at the press alone". NOT NAMED too: the gap between two locks of moment 4, the length of the gold's count, how long the peak stands, how long Reduce motion's calm frame stands; its "0.20 s" fade is in a sentence (GAME-PLAN-settings.md l.98) and under no key. THE PRECEDENT, for your question: kit/addenda/012 l.44, rule 9, made transformation.moment_1_s to _3_s "the lengths of the moments' sounds". The chest's sounds (game-plan/SOUND.md l.1531 to 1539): R013 lands 0.8 s, R014 lid 1 s, R015 rise 1.5 s, R016 a lock 0.5 s (three voices), R019 peak of three 1.2 s, R020 peak of five 2 s, R021 summary 0.7 s, R018 the count's end 0.5 s, R017 the count a loop.
  - (b) THE STEPS: the stage `reveal` needs NO steps of its own and no new field, so no stored ride's hash moves. Two ways to the same picture at the same step. (1) The app counts, as it does for the evolution's reveal: src/app/core.ts l.352 and l.1184 to 1202 (RunUiFacts.reveal and revealLeft, src/ui/flow.ts l.38 to 43), begun at the rules' event chestOpened (chests/index.ts l.266), standing under Pause; the page plays a replay step by step from its start, so the count is the same at the same step. (2) The flow reads the state alone: gateTick less (overlay.inputFrom less the ticks of card_input_delay_s); but the gate's tick runs on under Pause (src/sim/loop/sim.ts l.125), so the show would play on behind a Pause. MY PICK: (1), the built way. THREE GAPS in the rules, mine to close on your word: (i) THE REVEAL'S OWN END. The contract says "a Skip, or its own end" (src/sim/contract/types.ts l.257); the rules end it at the press alone, and cannot count: while an overlay stands no module is stepped (sim.ts l.120). Pick: the app sends the `skip` it already sends (core.ts l.1330 to 1335) when the last moment has passed; the tape holds it, nothing of the rules moves; R004 is not sounded for it. (ii) A CHEST WITH A READY CHANGE HAS NO ITEMS UNDER ITS REVEAL: `places` is empty until the choice (chests/index.ts l.263), so moments 3, 4 and the peak have nothing to stream or lock. A question for you. Pick: such a chest plays moments 1 and 2, then the choice, the change's own reveal (built), then the summary. (iii) A plain chest is whole at its first step: count (overlay.count), the places with item, rank from and to (overlay.places), the gold (the chest's baseGold; src/ui/binders/chest.ts l.159). Nothing lacks there. A RIDER presses at the guard's end (bots/policy.ts l.254 to 256): MEASURED in the strip's ride, 21 steps; a judged still of "a chest opening" from a rider's ride will show moment 1 and never the peak.
  - (c) WHAT EACH DOES. SKIP (exact-rules l.59, D7; LEAD-RULINGS l.481, LR358; SCREENS-run.md l.471): on any of moments 1 to 4 and the peak, straight to the choice where a change is ready, else to the summary; never picks, redraws or collects; the press is used up and the next screen arms after card_input_delay_s; the plated Skip stands on every reveal and holds focus; a tap anywhere, Space, Enter, a click, controller A skip too. BUILT in the rules (chests/index.ts l.331 to 347) and the app (core.ts l.1137 to 1141). QUICK CHESTS (D7; LR357, LEAD-RULINGS l.480; GAME-PLAN-settings.md l.57): no moment plays; the chest opens at the choice or the summary; "nothing marks a skipped reveal". BUILT (chests/index.ts l.259 to 261, read once at the touch). REDUCE MOTION (GAME-PLAN-settings.md l.98): moments 1 to 4 and the peak are replaced by "a calm open-chest frame and a 0.20 s opacity fade straight into the chest summary", choices shown as ever. NOT BUILT; the rules hold the option (PlayerOptions.reduceMotion, a logged input: core.ts l.1322 to 1329), so the flow can read it and a replay shows the same. FLASHING OFF (GAME-PLAN-systems.md l.300): "With reduce motion or flashing Off, the strobe and the wheel of rays are left out and the summary still shows every item": the lock's flash of moment 4 and the rays of the peak of five. NOT BUILT. Flashing is no option of the rules (src/sim/contract/state.ts l.8: reduceMotion, quickChests), so a replay's picture follows the page's setting there. NOT NAMED: what flashing `reduced` alone leaves out; whether the skipped moments' sounds fade as the evolution's do (SOUND.md l.1543, "about 80 ms").
  - (d) THE LAYOUTS. Composed, research/round7/compose/layouts/chest/: 15 moments of 12 files, 180 (MEASURED by git ls-tree). Carried in src/ui/layouts/chest/: 8 moments, 96 files (src/ui/layouts/CARRY.json l.67 to 75). Of the show: chest_lands CARRIED and shown; chest_open, chest_burst, chest_lock_in, chest_peak_one, chest_peak_three COMPOSED AND NOT CARRIED; chest_peak_five CARRIED and named by no .ts; the summaries (one, no_redraw, redraw_1, redraw_0, overflow, war_chest) carried and shown; chest_summary_redraw_1_dim and chest_focus_collect not carried. F2's 55 files that draw the chest now: closed in chest_lands 12; open in chest_summary_one 11, chest_peak_five 9, chest_overflow 7, chest_summary_no_redraw 5, chest_summary_redraw_0 5, chest_summary_redraw_1 5, chest_war_chest 1 (MEASURED). The five not carried name the same stand-in (standin_chest_front_open: read in the five computer files), so F2's rule draws them the day they are carried. LACKING IN THE KIT: every piece of light. public/assets/ui/pack.json holds chest.front.closed, chest.front.open, icon.coin and no column, beam, pillar, ray, burst, rain of coins or flash (MEASURED by a search of its names); the composed chest_burst marks the burst's place "the library's mark on a placeholder". Each composed moment is one still: nothing says how a thing moves between two. The first chest's lesson on the reveal (teach_first_chest_reveal) is not carried (CARRY.json l.139).
  - (e) THE 13 CUES (src/data/sound-triggers.json l.10114 on, 13 rows MEASURED by a read of its app.chestShow, app.goldCount, app.evolveShow and app.weaponRevealed; game-plan/SOUND.md l.1521 to 1543, l.2240 to 2252), each on its moment. R013 is not of the 13: moment 1, sent today by the rules' chestOpened.
    | cue | trigger and key | the moment that sends it |
    | R014 | app.chestShow lid | moment 2 begins (chest_open); SOUND.md l.2241 lays it on the peak of one too |
    | R015 | app.chestShow rise | moment 3 begins (chest_burst); cut off as the first item lands |
    | R016 | app.chestShow lock | moment 4 (chest_lock_in), once for each item as it locks: 1, 3 or 5 |
    | R017 | app.goldCount run | while the gold's figure counts: moment 4 and the peaks (the results' counts are the screens' own) |
    | R018 | app.goldCount end | the count stops on its total: as the summary's figure stands |
    | R019 | app.chestShow peakThree | the peak of three (a war chest of three too) |
    | R020 | app.chestShow peakFive | the peak of five (a war chest of five, the Dread Runner's) |
    | R021 | app.chestShow summary | the summary appears: after the show, after a Skip, and alone under Quick Chests |
    | R004 | app.chestShow skip | the Skip is taken, "or Quick Chests is on" (l.1522) |
    | R005 | app.chestShow ready | the choice of a ready change is shown (evolve_fuse_choice) |
    | R024 | app.evolveShow beam | the evolution's moment 2 (evolution_m2) |
    | R025 | app.evolveShow card | the new card springs out: moments 3 and 4 of the evolution and of the fusion, and a Skip that lands on the card at rest |
    | R003 | app.weaponRevealed | no moment of the chest: a level opens that lends a found weapon not yet bought (the found banner) |
  - THE SEAM AS I SEE IT, for G's one line: the moments, their count, the layouts' carrying, the cues' sending and the look under Reduce motion and flashing Off are the screens'; the rules' side is (b)(i) and (ii) alone, both small and neither needed before the lengths are named; the lengths are the plan's (an addendum, then the data's builder).
- QUESTIONS IN IT FOR THE LEAD, each with my pick: the lengths of the moments (NOT NAMED; precedent kit/addenda/012 rule 9, the sounds' lengths); the reveal's own end (pick: the app's `skip` at the last moment's end, R004 not sounded); a chest with a ready change has no items under its reveal (pick: moments 1 and 2, the choice, the change's reveal, the summary); what flashing `reduced` alone leaves out and whether skipped sounds fade (NOT NAMED).
- NOT RUN: nothing was built or run for the note beyond rg, git ls-tree and reads of JSON; no test holds any figure of it.

## SIGNS A: F2, the chest's front drawn (not yet handed in, for T48); the picture-memory check of T46's child; the read and the strip of the chest's cut. Dec 5, 2026, 7:09 AM MT
- THE PICTURE-MEMORY CHECK ON T46's CHILD (the lead's order of 5:21 AM MT; mailed 5:37 AM MT), MEASURED on 958ffeb09d6b4f09bee8ae7524d18659d20110e7, 5:21:26 to 5:35:50 AM MT, alone: exit 0, 85 PASS, 0 FAIL, last line `picture-memory: PASS`. By window, the two times and the two memories it prints: wide 23,179 ms, 32,426 ms, 228.7 MB, 234.0 MB; ipad 42,040, 48,418, 234.1, 239.3; phoneUpright 37,282, 49,064, 231.1, 245.5; phoneSideways 37,371, 46,860, 230.9, 242.5.
- T46 LANDED 5:59 AM MT: main 5c6048991dc6201c6fff1fdd63265e876e0c529c (tree d93120f20f72cd76f895fe4c24239d24a978f808, the child's). Merged into agent/signs-a as 05f54a94a365b7864ab475b7aff063611135b235 (pushed 6:10 AM MT) and into this chain.
- F2, WHO OWNS WHAT (STATED by git log, mailed 5:39 AM MT): the chest's layouts are the carried composed files (no hand of the build), the binder of a picture is src/ui/compose.ts, the screens' builder's. No objection from the screens' builder (5:40 AM), the kit's builder (5:41 AM: lay chest.front.closed and chest.front.open as pieces, whole and centred in the layout's own box, move no box) and the lead (5:45 AM: no layout edited, in compose.ts alone, red first). The second screens helper was told my lines (5:41 AM, no answer).
- F2 AS BUILT, on T46's child and merged with main 5c604899: agent/signs-a-chest-front bcf575fe377e3b5334dff662c3e5601c46228ac7 = f6b88405f86ed8308397b2e8e73dcdc0ec371d61 (RED FIRST: tests/ui/compose-stand-in-piece.test.ts, 1 failed "told 0" on chest/chest_lands_computer.json, 2 passed) + c14e6b512d651272afd83cd3ae39be7d5609b9d6 (the mend) + the merge; the merge's tree is c14e6b51's to the byte. Three files against main: src/ui/compose.ts (+39), tests/ui/compose-icon.test.ts (the screens' builder's, three lines by its yes of 5:58 AM MT), tests/ui/compose-stand-in-piece.test.ts (new, mine). src/data/MANIFEST.json does not move.
- PICK (research/round7/compose/layouts/chest/chest_lands_computer.json l.1124 to l.1134: the layout names the stand-in file `art/cache/standin_chest_front_closed` with the note "until the kit has a front-view chest"; no plan line says how a screen comes to the kit's piece): a picture whose file stem is `standin_<name>`, where <name> with dots for underscores is a part the kit holds, is drawn as that part, whole, by height and centred in the layout's own box, on a clear face with no rim (`standInPart`, compose.ts). No layout is edited and no box grows. The same rule covers the six teach_first_chest_summary files that name the open chest.
- MEASURED on c14e6b51 (the tree of bcf575fe): npm test 6:02:19 to 7:03:54 AM MT, exit 0: 1,232 files passed of 1,232; 20,346 tests passed, 0 failed, 6 expected fail, 80 skipped, 17 todo (3,682 s). npm run build exit 0. npm run mathcheck exit 0, ended 7:04:35 AM MT. NOT ALONE TO THE LETTER: beside it I made one git merge and push in another clone (6:10 AM) and read files; an early proof, the sha handed in for T48 gets a run with nothing beside it. Before it: tsc exit 0; mine 3 of 3; compose-icon 5 of 5.
- THE STILLS (HAND-SET: tests/world/kit/stills.mjs, each layout opened by name, 36 each way at 100 percent; four sheets mailed 6:02 AM MT): 23 differ from T46's child, 13 are equal to the byte (those layouts name no chest). Laid canvas and body in px (STATED: my probe, no test holds them): computer closed 430 / 408, open 326 / 313 (summary of one), 285 / 276 (overflow, no Redraw, Redraw 0 and 1, the lesson), 272 / 260 (peak of five); iPad closed 428 / 405, open 406 / 384 to 398, peak 270 / 259; upright phone closed 524 / 497, open 496 / 477, war chest 447 / 430, peak 347 / 333; sideways phone closed 516 / 489, peak 391 / 375. The stand-in stands in 61 files: closed in 12, open in 43 of the chest and 6 of the lesson.
- THE LEAD'S RULING (6:15 AM MT, STATED): my two findings (the open chest smaller than the closed; the buttons over its foot by 12 px of 269 on the computer and 66 of 335 on the iPad) are NOT faults: they are the composed layouts (LR494; research/round7/compose/look/chest/RULES.md l.29 to 31, 36 to 38). No one width, no layout changed, no new trim. The piece laid narrower than its box (326 in 344), by height and centred: stands. F2 rides T48 after its whole run.
- THE READ OWED (mailed 7:08 AM MT): the change between the reveal and the summary IS A CUT. STATED: the rules set the stage at the press (src/sim/chests/index.ts l.344); the flow names another file that step (src/ui/flow.ts l.180, l.195 to 201); the app composes the new file whole when the screen's key changes (src/app/game.ts l.475 to 478) and the painter takes every child off and lays the new (src/ui/paint.ts l.1049 to 1053). The reveal is one still: chest_lands from the chest's first step to the press; chest_peak_five is carried (12 layouts) and no .ts of src names it (rg, MEASURED).
- THE STRIP (MEASURED 7:05 AM MT, alone; the game's own page on the dist of c14e6b51, the committed ride judged/la1-1-none-seed-20261202-wide.json, rider none, seed 20261202, LA1.1, wide, 100 percent; its first chest): the rules' stage is reveal from step 24085 to 24105 and the page shows chest/chest_lands at 24085, 24104 and 24105; at 24106 chest/chest_summary_no_redraw, one sha256 at alpha 0.25, 0.5, 0.75 and 1 and at steps 24107 and 24108. A scratch script, not committed.
- ASKED OF THE LEAD (7:08 AM MT), my pick: its ease as a child of its own after F2, the open chest from the closed chest's box to its own over card_input_delay_s (game-plan/BALANCE-feel.md l.537), a cut under Reduce motion; in the screens' files, so by the lead's word and the screens' builder's yes; or the screens' builder's with the shows. Nothing of it built.
- MY FAULT (told 6:02 AM MT): the stills tool rebuilt dist over the child's kept dist at 5:55 AM; rebuilt from 958ffeb0 at 5:57 AM. Lesson: a tool that calls ensureBuilt is never run on a tree whose dist is kept.
- F1's 13 rows went low to the screens' builder and the sound's (5:39 AM MT); the screens' builder: "mine for T48".
- NOT RUN on F2: the kit's trim check (its tool rides T47), the page check, the picture-memory check. OPEN: T47's landing, then the merge, the whole run alone and the hand-in of ONE sha for T48; my comment in src/sim/boss/runner-la2.ts l.44 to l.46 goes stale with the boss roles' T47 sha (its mail of 6:54 AM MT) and is mended after the landing; O1500 (the strip) is mine. OWED rows not mine to act on today: O53, O54, O196, O677, O946.

## SIGNS A: the page check of T46's child (712 PASS, 0 FAIL), the reading of land 1's cards and chests, O1305 closed. Dec 5, 2026, 5:20 AM MT
- O1305 CLOSED: the needle's words a8d1395cb2dbe2effc58b434df055175fb60a239 TAKEN for T46 (the lead, 3:11 AM MT), and my whole run of it taken as the whole test of the landed head 739c642a. It is in trial/t46 (MEASURED by ancestry on 98fa2d80). Nothing owed (the lead, 4:49 AM MT).
- THE WHOLE PAGE CHECK ON T46's CHILD (the lead's order of 4:45 and 4:58 AM MT; mailed 5:20 AM MT), MEASURED on 958ffeb09d6b4f09bee8ae7524d18659d20110e7, tree d93120f20f72cd76f895fe4c24239d24a978f808 (read back before and after): 712 PASS, 0 FAIL, eighteen exits 0, the count of the join 7e959ab6 on the screens' builder's machine (STATED by the lead). npm run build exit 0 (4:58:29 to 4:58:49 AM MT, dist made anew), then each case a node of its own, one after the other, 4:58:49 to 5:19:55 AM MT, ALONE (nothing of mine beside it but reads of the logs), niced 15.
- BY CASE, PASS (each FAIL 0, each exit 0): live 40, fresh 3, bar 7, menus 5, map 32, teach 33, fights 140, landrule 180, mouse 50, face 50, refused 27, list 2, fault 84, devices 11, locks 12, save 12, review 22, turn 2. NOT RUN: the case net, npm test, mathcheck. The tree was my worktree dusk-e-cards cleaned (git clean -fdx but node_modules), not a new one, and no npm ci: node_modules is a link to my first clone's, the same lock (the lead's yes, 4:49 AM MT).
- THE READING OF LAND 1's CARDS AND CHESTS (the lead's order of 4:04 and 4:45 AM MT; mailed 4:52 AM MT), on trial/t46 98fa2d8031dd6c812b8059c27c1ef219b54bfcab, by reading and small counts of the files; no test, no rev, no code moved. Counts MEASURED by a one-line read of the files; the rest STATED.
- F1, THE SHOWS' CUES HAVE ROWS AND NO SENDER (STATED by search): the app sends four moves only, panelOpens, destructiveConfirm, resume and pause (src/app/core.ts l.823 to l.1093; no other `sounds.app(` in src). app.chestShow (R004, R005, R014, R015, R016, R019, R020, R021), app.goldCount (R017, R018), app.evolveShow (R024, R025) and app.weaponRevealed (R003) are never counted: 13 cues. The screens' builder's (the sender) and the sound's builder's (the list). All is silent today (src/sound/engine.ts l.5: no file of sound).
- F2, THE KIT HOLDS A FRONT-VIEW CHEST AND NO SCREEN DRAWS IT (STATED): public/assets/ui/pack.json l.506 and l.512 hold kit/chest.front.closed.png and kit/chest.front.open.png; the chest's layouts name art/cache/standin_chest_front_closed (12 files) and _open (43 files) with the note "until the kit has a front-view chest"; no .ts of src names either, and a picture that names no item is a plain dark plate (src/ui/compose.ts l.940). The kit's builder's and the screens' builder's.
- PICTURES (MEASURED): 54 item ids (18 weapons, 18 evolved forms, 6 fusions, 12 relics), 54 files of public/assets/items, none missing; the pack's status is "working pick, not approved". A fallback card (Heal, Gold) has no picture: art/cache/pickup_heal and pickup_gold name no file (src/ui/binders/level_up.ts l.242). 22 frames of props-la1 in public/assets/la1/pack.json, the three chests closed and open among them (src/world/floors/things.json l.86 to l.110): LAND1.md's l.49 holds.
- WORDS (MEASURED): every text_key of the seven screens' layouts is in src/data/text.json (level_up 49, banish_confirm 41, chest 21, evolve_fuse_choice 20, evolution 12, fusion 12, found_banner 6: 0 missing); card.weapon.<id>.desc 18 of 18, rankCards 72 = 18 x 4, card.relic 12 of 12, card.evolved 18 of 18, card.fusion 6 of 6.
- SOUND ROWS (STATED, src/data/sound-triggers.json): R007 handOpened, R002 handOpened.chain, R008 handPicked, R009 toolUsed[reroll] and chestRedrawn, R010 toolUsed[hold], R011 toolUsed[banish], R012 handSkipped, P012 and B009 chestDropped, R013 chestOpened, R022 chestCollected, R023 evolved and fused, R026 fused. chestChoice sounds nothing by design (src/sound/signals.ts l.376). No rarity and no mutation card in a hand: HandCard.kind is weapon, relic, heal, gold (src/sim/contract/types.ts l.208).
- STAND-IN NOTES OF THE CHEST'S AND THE HAND'S LAYOUTS (MEASURED, files that carry each): chest: divider 56, well.art 84, standin_chest_front_open 43, _closed 12, section.strip 12, pill.dark 12; level_up: ribbon.card's pill 42, slot.hud.final 8; banish_confirm: the pill 12; all seven screens: the field's tiles of Round 5. LAND1.md's l.96 to l.106 hold as written.
- work/PICKS.md: `node tools/picks.mjs --check` exit 1 on 98fa2d80, "2061 picks in 433 files" (MEASURED 4:52 AM MT, clean tree). Told to the mapper (low, 4:52 AM MT); the mapper's answer of 4:54 AM MT: the file is the lead's, the line is laid on row O439.
- THE LEAD ON THE READING (4:58 AM MT, STATED): taken whole; F1 and F2 verified by its own search and laid as rows for T48 (F1 the screens' builder with the sound's list; F2 the kit's builder names the piece, the screens' builder swaps); the fallback cards' plain plate a row too; the table goes into the land's file by the mapper.
- NO REV OF CODE in this section: nothing of mine moved since a8d1395c. OPEN: when an owner mails a row for the guard's list, it is one line of mine. OWED rows not mine to act on today: O53, O54, O196, O677, O946.

## SIGNS A: the signs guard TAKEN for T46 (bf89ce9a), and O1305 handed in (a8d1395c). Dec 5, 2026, 3:09 AM MT
- THE GUARD, PART 3 (b): TAKEN for T46 (the lead, 2:24 AM MT) as agent/signs-a-guard bf89ce9ac618ccc0241535e6048ac4d887a15cca: 412e5e3f (RED FIRST) + 5413103c (the list) + ac403844 (a red line of the walk ends with the list's path and what to do, the lead's word of 1:43 AM MT) + a merge of T45's landed main 739c642a341e7e1b8c9d7a00e1d868af4a47ebbf. Two files against that main, no line under src/. The lead's rulings of 1:43 AM MT: row 5 (entry-measure.mjs) is no row; the files stand in tests/sim/cards/; the outermost-block reading stands, and bots/command.ts and levels-ride.ts are part 1's.
- MEASURED on bf89ce9a: tests/sim/cards/outside-rides.test.ts 36 passed, 0 failed of 36; tests/sim/cards/limits.test.ts 44 of 44; tsc exit 0. The walk reads 351 files of code and pages on that tree (MEASURED by a script of the same walk; the section below says 316 for main f66c178e: that count was `git ls-files` without the pages, 334 with them). By a scratch file not listed, on ac403844: 1 failed, 35 passed; the red line names the file, what it sets, the list's path and what to do. NOT RUN on it, by the lead's order ("the test file alone and tsc; the whole run is the cut's"): the whole npm test, the build, mathcheck.
- THE GUARD AGAINST T46's LIST, AHEAD OF THE JOIN: a figure of my own probe, STATED until the join's run holds it (the lead took it so, 2:24 AM MT). A scratch port of the reader over `git diff origin/main...<sha>` of the 20 shas the lead named: 52 changed files of the walk or the list in 9 of them; none reads other than its row, none is a new file the guard would name. Not read: the hand-ins the lead named without a sha.
- O1305, THE NEEDLE'S WORDS: handed in at 3:08 AM MT as agent/signs-a-needle a8d1395cb2dbe2effc58b434df055175fb60a239, one commit on main 739c642a, for T47. src/sim/boss/skylord-la3.ts, comments only (7 lines in, 4 out): the WAITS item and the PICK on the needle's point are gone; the plan's line stands in their place (game-plan/ENEMIES-bosses.md l.153; the lead's ruling of Dec 4, 9:22 PM MT). The pick "the Queen's needle point" of my older lists below is closed by the plan: it is no pick. No red-first test is possible for a comment; none is added.
- WHOLE RUN ALONE on a8d1395c, MEASURED, niced, nothing beside it: npm test 2:22:45 to 3:07:52 AM MT, exit 0: 1,200 files passed of 1,200; 19,676 tests passed, 0 failed, 6 expected fail, 81 skipped, 15 todo (19,778). npm run build exit 0. npm run mathcheck exit 0, ended 3:08:28 AM MT. Before it: tsc exit 0; tests/sim/boss/skylord-la3.test.ts 23 of 23.
- MY DISK: 1.6 GB free at 2:20 AM MT after the fetch of the landing; the scratch tree dusk-e-mut (never pushed, clean) and three dist folders taken away: 4.2 GB free before the run, 3.9 GB after it.
- OPEN: the lead's word on a8d1395c. When an owner mails a row for the list, it is one line of mine. OWED rows not mine to act on today: O53, O54, O196, O677, O946.

## SIGNS A for T46: the survey of the sims made outside the app's loop, and part 3 (b) of its guard, THE ONE LIST. Dec 5, 2026, 1:38 AM MT
- NOT YET HANDED IN. Built on main f66c178ee9f7fc7c641195aee51167059aedc21a and pushed as origin/agent/signs-a-guard 5413103c01cff64e712ae8a8dbbbbfa4f8d618df; the hand-in is ONE sha on T45's landed main, when the lead names it (its order of 1:24 AM MT: "the test file alone and tsc; the whole run is the cut's"). src/data/MANIFEST.json does not move: two new files, both in my folder, tests/sim/cards/outside-rides.test.ts and outside-rides.list.ts.
- SINCE THE CLAPPER: 43b60d18 was TAKEN (the lead, Dec 4, 3:53 PM MT) and is in main (MEASURED: `git merge-base --is-ancestor` on main f66c178e). The real frame's end of my note is closed by the boss's builder's sixth word, 428cfa38, in main (MEASURED by ancestry; STATED, read on f66c178e: src/sim/boss/index.ts l.3715, l.3728 and l.3768 hand `hit` to role.hit). The roles' builder's 514490ea (Enemy.pose 'under', 'air', 'out') is in main; MEASURED by rg: no file and no test of mine reads `.pose`, so no line was owed to it.
- THE SURVEY (the lead's order of 1:17 AM MT; one mail, 1:23 AM MT; by reading, no file changed): 15 rows of the tools, dev pages, probes and test helpers on main f66c178e that make a sim or step the rules outside the app's own loop, each with its owner, the view it hands the rules and the state it sets by hand. STATED: the app's chain is windowView (src/ui/hud-top.ts) under the bar told at the start, then barViewOf (bots/bar-view.ts), and windowStart with recordRide (tools/lib/judged-ride.mjs, which throws without viewOfKind or hudTop). THE HOLE: bots/command.ts l.244 and bots/levels-ride.ts l.295, l.506 fall silently to a view of w, h and hudTop when `viewOf` or `bar` is absent; src/world/rider/dev/wall-ride.mjs and src/world/marks/dev/ride.mjs ride so. The probe of the second slip is not on main (STATED: lords_builder.md, "not kept, deleted"). MEASURED by grep: 1,152 test files; 253 name a maker of a sim or a state; 42 write fightsDone or clock.wave.
- THE RULING (the lead, 1:24 AM MT, decision 283): the survey taken whole, the proposal YES in four parts. Part 4, THE LINE, from T45's landing: a figure or a still mailed as the game's names its replay and what the ride was handed, or its first words are HAND-SET. Part 1, T46, the riders' builder: `viewOf` and `bar` owed in bots' WindowRule and HudStrip, absent it throws. Part 3 (b), T46, MINE: the walk and the one list. Parts 2 and 3 (a), T47, the capture's builder: playersRide(replay) and every file of replays/ and judged/ through it. One row asked of the mapper (1:35 AM MT).
- PART 3 (b), WHAT IS BUILT. The test walks tools/, bots/, assets-src/, pipeline/, every folder named dev under src/, and every folder named dev or measure under tests/ (MEASURED on f66c178e: 316 files of code by `git ls-files`; pages too), reads each as text without its comments, and names what it does that a player's ride does not: `start` (a call of createSim whose first word is not a replay's whole start, `x.start` or a copy of it, and that has no call of windowStart or barViewOf before it in its outermost block), `bare` (makeFixture, makeState), and a write of fightsDone, clock.wave, state.boss, a `.hp` or a `.pos`. A file it names is red until it stands in the list; a row whose file does so no more, a row that says other than the reader reads, a file listed twice, an empty owner or reason, a file that is gone: each red. The list: 17 files of the walk and 5 beds (22 rows), each with its owner and its reason.
- RED FIRST, MEASURED: 412e5e3f06eedad446cb45c335c07e4511adb9fd (the test and the reader, the list empty): 2 failed, 12 passed of 14, the 17 files named; tsc exit 0. 5413103c (the list): tests/sim/cards/outside-rides.test.ts 36 passed, 0 failed of 36; tests/sim/cards/limits.test.ts 44 of 44; tsc exit 0. BY A SCRATCH FILE NOT LISTED (src/world/rider/dev/zz-scratch.mjs, a changed start and the wave's clock written; never committed, deleted): 1 failed, 35 passed, the line `src/world/rider/dev/zz-scratch.mjs: start, wave`. FIVE MUTANTS OF THE LIST, each caught and restored: the row of wall-ride.mjs taken out; lands.ts's `boss` said as `wave`; a row of tools/views.mjs (which sets nothing); a bed of a file that is not there; an owner left empty. ON t45's head b36c46b9 as it stood at 1:29 AM MT, the two files copied onto a scratch never pushed: 36 passed of 36.
- THE 17 OF THE WALK (STATED, the reason of each is in the list): the scene's builder: src/scenes/level/dev/demo-state.ts, dev.ts, lands.ts. The bodies' painter: src/world/bodies/dev/dev.ts. The effects' painter: src/world/effects/dev/dev.ts. The marks' painter: src/world/marks/dev/cut-state.ts, cut.ts, pack-state.ts, pack.ts, ride.mjs, rides-cover.mjs. The knight's painter: src/world/rider/dev/level.ts, wall-ride.mjs. The sheets' builder: src/world/sheets/dev/level.ts. The floors' builder: tests/world/floors/dev/courtyard-ride.ts, walls.ts. The capture's builder: tools/playproof.mjs (handRider alone). THE 5 BEDS outside the walk, by the ruling ("a test bed may set a state by hand; a still or a figure of the game may not"): tests/ui/binders/boss_helpers.ts (row 4), tests/sim/boss/lords/ride-suite.ts, union-ride.ts, tests/sim/boss/warlord-ride.ts, tests/sim/director/driver.ts (row 15 as I hold it).
- NOT A ROW, and said to the lead: assets-src/body-la1-siege-breaker-ogre/entry-measure.mjs (row 5, owner UNKNOWN in the survey; the giants' painter's by its head and its commit 2deb3579). STATED: it makes its sim from the whole start of a replay that src/world/bodies/big/dev/window-moments.mjs records through windowStart and recordRide, and writes no state: a player's ride by the ruling's own words. One low line to the giants' painter (1:35 AM MT).
- WHAT THE READER CANNOT SEE (STATED, in the test at `seen`): a start changed under another name before it is handed; a state written through a name other than the five; a file that only calls another file's maker; a replay that was itself recorded by a tool of the list (part 2, the capture's). One reading it gets wrong today, said in its row: src/scenes/level/dev/dev.ts's `health` is the page's own memory of a health (hurtOf), not the state's.
- CHOICES OF MINE, easy to undo, said in the hand-in: the two files stand in tests/sim/cards/ because that folder is mine (the ruling names no place); "from windowStart or barViewOf" is read as a call of one of them before the maker's call in the same outermost block, so that tools/playproof.mjs's handRider is seen though the file calls windowStart elsewhere. The list's owners are by the folder and the file's head. No number of the game is in either file.
- O1305 (the mapper, Dec 4, 10:33 PM MT; the lead's ruling of 9:22 PM MT): the words on the needle's point in src/sim/boss/skylord-la3.ts changed to the plan's line (game-plan/ENEMIES-bosses.md l.153: a cone starts at the front edge of the boss's body; a body card's weapon point is for a shot): PREPARED, NOT COMMITTED (a patch of comments, 7 lines in, 4 out; no code moves, so no red-first test is possible). It goes as a rev of its own on T45's landed main, with a whole run alone. MEASURED on main f66c178e: `node tools/picks.mjs --check` exits 1 already ("1964 picks in 410 files"), and tests/tools/picks.test.ts (15 of 15) does not hold work/PICKS.md against the tree: the mark's going turns no test red; work/PICKS.md is not mine.
- OPEN: the guard's hand-in on T45's landed main; O1305's rev; OWED rows not mine to act on today: O53, O54, O196, O677, O946.

## SIGNS A for the round after t41: the Bell Captain's clapper, a tick is no hit (BUILD-57 point 4 (a), F2 and F3). Dec 4, 2026, 3:37 PM MT
- THE HAND-IN (mailed 3:36 PM MT): agent/signs-a-clapper 43b60d18de789ef9f03d99c00aa4682ff95e0775 (pushed, ls-remote read; a branch of its own). src/data/MANIFEST.json does not move. Two paths, both mine: tests/sim/boss/warlord-la3.test.ts (two tests) and src/sim/boss/warlord-la3.ts (three comment lines at `rung`; no code moves).
- ITS LINE: 61d22c690f125c6fc37e7ef08a3b5c77313a1c3f (RED FIRST, on main a54155291fac91162d53f0ffaf8e611070722d58) + 50251e02d97bcbfbac246feaa3235024068cc86e (merge of the list's head aff077ff5f5a473d03c4adea86be2084a12bbd67) + a4aaf7fc8054f5ca085fbf48de73890ad0d0b833 (the comment) + 43b60d18 (merge of the cut head trial/t41 19c2c122991fa47588853dd9fd7093ef282a8f51, which the lead's mail of 2:56 PM MT names as the base of the round after; it holds main a5415529). The trailer once on each of the four (MEASURED, counted).
- WHY NO CODE OF MINE MOVES (STATED, read): the mend is the roles' builder's 8bc59882 (in t41): `Role.hit` takes the hit as a sixth argument, `isTick(hit)` is `hit?.kind === 'status'` (role.ts), and warlord.ts's `hit` on the clapper makes the bar whole again at a tick and never asks my seam `rung`. So `rung` reads nothing of the hit's kind; it is asked for a weapon's own hit alone and answers by where the rider stands (LA3 l.142, l.143; addendum 012 rule 2).
- THE TWO TESTS, through the role with the card's own signature (`emptyBankClapper()`), the hit handed as boss.damage hands it: F2, the rider inside the circle in the window, a tick comes due on the clapper on two ticks running: nothing rings, B146's moment is not said, he does not open, the clapper stays a whole target; then a weapon's own hit of the kind 'area' rings it. F3, a hit rings it, the next loop's window opens, the rider at the empty bank of that toll: a tick rings nothing and says nothing; a weapon's own hit there rings it (the moment said a second time). No number of the game is typed: the hit's amount is the test's own unit, the places are the card's own `bankPlaces`.
- RED FIRST, MEASURED on 61d22c69 (main): 2 failed, 28 passed of 30 in tests/sim/boss/warlord-la3.test.ts (`expected true to be false` at the tick in the window, both); tsc one error (TS2554, the role's hit took five arguments). ON THE UNION, MEASURED: tsc exit 0; my file 30 of 30; tests/sim/boss/tick-no-hit.test.ts (the roles' builder's) 8 passed, 1 todo.
- FIVE HAND MUTANTS in the roles' builder's files, on the working tree alone, each restored, none committed (MEASURED, each caught by my two tests): a tick rings (warlord.ts, the `isTick` branch off): 2 failed; the bar not made whole at a tick: 2 failed; a weapon's hit not rung on its own tick: 2 failed; the tick's kind read as 'area' (role.ts): 2 failed; an 'area' hit read as a tick: 1 failed.
- WHOLE RUN ALONE on 43b60d18, MEASURED, niced: npm test 2:58:51 to 3:34:46 PM MT, exit 0, 1047 files of 1047; 16,570 tests passed, 0 failed, 6 expected fail, 78 skipped, 15 todo (16,669). npm run build exit 0. npm run mathcheck exit 0, ended 3:35:20 PM MT. No red file. Beside it on my machine: `date`, `ls` and one `tail` of its log; nothing else.
- THROWN AWAY: a whole run on a4aaf7fc (the union with the list's head aff077ff), started 2:44:59 PM MT, killed at 2:58:01 PM MT when the lead's mail of 2:56 PM MT named the cut head 19c2c122; no number of it is used. (Its build and mathcheck steps started by themselves after the kill and ran for under a minute beside a tsc and my file's run on the new union; both were killed before the whole run above began, MEASURED by `ps`: no process left.)
- NOT CLOSED ON THE REAL FRAME: on 43b60d18 the three calls of `role.hit` in src/sim/boss/index.ts (l.3469, l.3482, l.3512; MEASURED by reading the file) hand no hit, so `isTick` reads a weapon's own hit there and a tick would still ring the clapper in a real fight, until the boss agent's frame hands the hit on. The file is the boss agent's; I touch nothing of it. UNKNOWN: no real-loop ride with a status weapon on the clapper was measured. The roles' builder's test holds an `it.todo` for it.
- THE ROLES' BUILDER'S PICK (its mail of 1:54 PM MT, STATED): a tick is not told to `hit` on the boss's own body either; runner-la2, runner-la5, skylord-la2, skylord-la5, warlord-la2, warlord-la5 answer `hit` by where the rider stands. No file of mine changes by it; if the lead rules otherwise, those six are mine to look at again.
- PICKS: none new. F1 (the Ember Wyrm's slab, skylord-la6) is not mine.
- THE LANDING OF 2:35 PM MT (the lead's mail of 2:39 PM MT, main a5415529) and the text after it (main c6df503f866e42f876c7575c00433fff6535ac74, two commits: addenda 026 and 028, BUILD-57B and 58, Progress) merged into the two standing branches, git merge, no rebase, no force; tsc exit 0 on each (MEASURED): agent/signs-a d88f27f712c1c79762508a90a1684c753048f75e (2:41 PM MT) then 6c92eee3f59ce7fd2244551a858815df64419b36 (3:36 PM MT), its tree the same as main's; agent/signs-a-b093 273ff1ac511071412ce53c32aff4970732b8a525 then the merge d735a2251531d1dcc784ea08dcc94f901511194d and this report over it. The hand-in 43b60d18 does NOT hold c6df503f: it stands as it was run.
- TAKEN since the section below (the lead's mails, STATED): the keeper 2238e903 for the round after t39 (1:14 PM MT), in trial/t41.
- MAIN SINCE: none; origin/main reads c6df503f at 3:37 PM MT (fetched); trial/t41 reads 19c2c122.

## SIGNS A for the round after t39: the keeper of the time limits widened to the four cards, on the trial's head. Dec 4, 2026, 1:11 PM MT
- THE LEAD'S MAIL of 11:58 AM MT: the base of the next round is the trial's head, origin/trial/t39 0592589fb65cbc9928d859da74709862bbc6639e ("Merge it into your branch now ... hand in ONE sha with the run's numbers by 2:15 PM"). The head holds my three finals aece64e2, b1b39029 and daba39d5 (MEASURED by ancestry).
- THE HAND-IN: agent/signs-a-keeper 2238e903c61b634087715a867f451f2a2631c5a9 (pushed; a branch of its own that begins at the trial's head) = 0592589f + ad26907890176fa5bcf0dd9033d1fb9036727a1b (RED FIRST) + 90502bcca889f783ecde8304f9312602379153ac (the list widened) + the merge of main 204ce03a791ecdf6fc3830205048a1d4bcc484a0 (the manager's BUILD-53 to 57, addenda 024 and 025, Progress 25: 28 files of kit/ and work/, text alone, MEASURED by git diff --name-only). One file of mine: tests/sim/cards/limits.test.ts. No file under src/. This report is not on that branch.
- WHAT: the keeper listed lands 2 and 3 of the Marksman and the Bombardier alone, with the word "this list widens when they are on main"; the four cards of DV31 are in the trial's tree, so it lists lands 2 to 5 of all five roles now, and a new test holds that every role is kept in the same lands as the first.
- RED FIRST, MEASURED on ad269078: 1 failed, 38 passed of 39 (`marksman: expected [ '-la2', '-la3' ] to deeply equal [ '-la2', '-la3', '-la4', '-la5' ]`). ON 90502bcc, MEASURED: tsc exit 0; limits.test.ts 43 of 43; four hand mutants, four caught (the limit's line struck from marksman-la4 and from bombardier-la5; the named limit of each set under a carried file's).
- WHOLE RUN on 2238e903, MEASURED 12:37:21 to 1:10:31 PM MT, niced, nothing beside it but reads of files and of a log: npm test exit 1, 984 files of 985; 14,686 tests passed, 5 failed, 6 expected fail, 57 skipped, 13 todo (14,767). npm run build exit 0. npm run mathcheck exit 0.
- THE ONE RED FILE IS THE HEAD'S OWN, the one the lead's mail names: tests/bots/bar-view.test.ts, 5 of 17 failed (the riders'; "nobody else touches it"). No other red. No test of mine that reads replays/ or judged/ is red (I have none that reads them).
- THE SAME on 90502bcc before the merge of main, MEASURED 12:00:30 to 12:35:28 PM MT, alone: 984 files of 985; 14,686 passed, 5 failed, the same five; build exit 0; mathcheck exit 0.
- THE THREE FINALS merged with main 204ce03a too (text alone; tsc exit 0 on each, MEASURED 12:36 to 12:37 PM MT; no list run: they ride the trial as the shas of 10:44 AM MT): agent/signs-a 31af7ef24855f02562ce1333d6d36f7c2b5262fb; agent/signs-a-a1 b1b39f39a1fcbe4ccf30420e10535e435d3a7be1; agent/signs-a-b093 the merge d0fba535b5cc85b59ddeabd7a0c610a3c7091a80 and this report over it.
- CORRECTION to my mail of 10:44 AM MT and to the section below: the quick list on A1 (aece64e2: 190 files) held tests/sim/boss and tests/sound alone. The keeper, tests/sim/cards/limits.test.ts, is not in that branch's tree (it came with agent/signs-a), so the path named it and no file ran (MEASURED now: the log of that run names no limits.test.ts; the logs of the other two name it once). The same holds for the cards' branch 44f04330 at 7:27 AM MT (187 files). The counts stand; the words "+ the keeper" were wrong for those two.
- BUILD-57 point 4 (a) (read on main 204ce03a, STATED): F2 and F3 are the Bell Captain's clapper, my src/sim/boss/warlord-la3.ts (`rung`): "A TICK IS DAMAGE AND NEVER A HIT", "each mended red first by its owner, for the round after"; "how it is handed on is the contract's and the roles' builders'". My seam `rung` is handed no kind of the hit today (role.ts l.74, `hit` takes `dealt` alone). It waits on that word; J2's mail of 12:52 PM MT says it will ask what the role's hit must hand me. F1, the Ember Wyrm's slab (skylord-la6.ts), is not a file of mine.
- MAIN SINCE: none; origin/main reads 204ce03a at 1:11 PM MT (fetched); the trial's head reads 0592589f.

## SIGNS A, the finals on the gates' main c4e49921: three merges, tsc and the quick list each. Dec 4, 2026, 10:43 AM MT
- THE LEAD'S MAIL of 10:30 AM MT (the gates landed, main c4e49921194f085fe13acf34129f40f56903ac34; the larger trial's list closes 11:15 AM MT): each listed rev of mine merged with it (git merge, no rebase, no force), no conflict; then tsc and the quick list (tests/sim/boss + tests/sound + tests/sim/cards/limits.test.ts), niced, one at a time, nothing beside each on the machine. No whole run: the mail asks none of me. A1 was TAKEN at 8:53 AM MT (the lead's mail: f0db942f rides in the place of the cards' branch 821a191b and carries J2's 7f08d282).
- A1, agent/signs-a-a1 aece64e20f1727f0c2762b147035022fe1789874 (f0db942f + main). MEASURED 10:32:30 to 10:35:54 AM MT: tsc exit 0; quick list exit 0, 190 files of 190; 3,326 passed, 10 skipped, 7 todo. It does NOT hold J2's Runner mend 515aca561c7a95b9e126ecfc87beee53b05de63f (held out of this trial by its builder's word, the lead's mail; MEASURED by ancestry).
- agent/signs-a b1b3902922c130df2293f86002863abebcaf4950 (29252142 + main). MEASURED 10:35:58 to 10:39:19 AM MT: tsc exit 0; quick list exit 0, 181 files of 181; 3,185 passed, 10 skipped, 7 todo.
- agent/signs-a-b093: merge 6230a60a17b75dbaf5cffe38618abd283cb67995 (12478ebd + b1b39029), and this report over it. tsc exit 0 on it. Alone it is red until the data's B093 is on main, as before. MEASURED on the union with the data's listed DV38 1053bcfa3ce9ea33b25c8dcd969e5af35483c3ed (scratch 199053e0821606e7892da78c48afbd1df1b257a7, never pushed), 10:39:40 to 10:43:03 AM MT: tsc exit 0; quick list 180 files of 181; 3,188 passed, 1 failed, 10 skipped, 7 todo. THE ONE RED IS THE EXPECTED ONE: tests/sound/owed.test.ts "no listed line sounds" (B093 sounds now and is still listed); the trial makes owed.json anew after the merges (the lead's word); owed.json is not touched on any branch of mine.
- STORED RIDES: none moved, STATED and not replayed by me: the nine stored rides (replays/ and judged/) are all of LA1.1 by their names (the three of replays/ MEASURED by their `level`), and these revs change the signatures of land 2 (a moment said, no state) and land 5 (the Mortarman's cluster) and tests. UNKNOWN: whether A1 moves the capture's lines of the Mortarman's levels in bots/out/levels.md; not ridden by me.
- THE COUNT THE MANAGER ASKED (BUILD-55 point 6 b, the lead's mail of 9:56 AM MT; J2's of 10:08 AM MT), MEASURED 10:31 to 10:32 AM MT on aece64e2 with the same scratch bots as at 7:36 to 7:41 AM MT (/tmp/e/zz-a1-measure.test.ts.txt, never committed): the late dodger, 12 rides of 6 loops, 73 lobs: 7 box-ins, 0 clusters shut (before the mend: 0 box-ins, 87 shut). The 72-lob dodger: I did not keep which margin of the bot gave the 72 lobs of the first count (79 shut, 0 box-ins), so I name every margin I ran now, each 72 lobs: margin 20: 5 box-ins; 30: 5; 40: 2; 60: 3; 0 clusters shut in each. Arc rides of the first lob, 30: the box-in in 30, 0 shut (before: 16 and 14).
- MAIN SINCE: none; origin/main reads c4e49921 at 10:43 AM MT (fetched). The manager's BUILD-53 to BUILD-56 and addenda 024 and 025 are not on it yet; I merge again when they stand there.

## SIGNS A, A1 HANDED IN by the lead's ruling on l.83: agent/signs-a-a1 f0db942f, whole run green. Dec 4, 2026, 8:49 AM MT
- THE LEAD'S RULING (mail of 8:19 AM MT, on LA5-frostpeak-pass.md l.80 and l.83): "A cluster is withheld only where it is the cluster that takes his way out, that is where there is a counted way without the solids and none with them. Where the marks alone leave the count none in the time that is left, the blast leaves its cluster, as l.80 says of every blast." It goes to the manager as a marked reading (STATED in the same mail). c8bb86f3 was not listed.
- J2's REV by that reading: agent/boss-2 7f08d282b86bde17d192e610faa83318825a3259 (J2's mail, stamped 8:27 AM MT, read here at 8:20 AM MT by my clock: STATED): `clearWith` asks the frame of the marks alone first, then with `raised`, and tells `shut` only where the first finds a way out and the second none; the test frame's `f.answer(marks, raised)` lets a test answer the two apart.
- THE HAND-IN: agent/signs-a-a1 f0db942f318868025e48ee4f961fabc8c986f303 (pushed; mailed to the lead 8:49 AM MT) = c8bb86f3 + merge 80044d56d6aafd805c23bf836442153db23be604 of J2's 7f08d282 + f0db942f. It holds J2's 7f08d282, my cards 821a191b and main 5a9039bf (MEASURED by ancestry); it does not hold agent/signs-a 29252142 nor this branch, which touch none of its files and were not run with it.
- ON THE MERGE 80044d56, MEASURED: tsc exit 0; my one test that counted the test frame's askings red (`expected [] to deeply equal [ false ]`), 33 of 34 in bombardier-la5.test.ts and bombardier-raises.test.ts.
- f0db942f, two files (the card and its test): that test written anew (the asking of the marks alone stands just before the asking with the cluster, same marks, same place; a way of the marks and none with the cluster: shut 1, the other two rise); one new (every asking answered no: no check names a cluster, none shut, the three rise lit, the glint, the jam once); the helper `mortarman(strong, way, alone)` answers the two askings apart. No code of the card changes: its comments cite the ruling by its words.
- MEASURED on f0db942f: tsc exit 0; bombardier-la5.test.ts 27 of 27; 12 hand mutants of the card, 12 caught. B569 by ride (the scratch /tmp/e/zz-b569.test.ts.txt): 10 in LA5.8 standing, 3 in LA5.8 sweeping, 0 in the other six, as before A1.
- WHOLE RUN on f0db942f, MEASURED 8:23:19 to 8:48:59 AM MT, niced, nothing beside it on the machine: npm test exit 0, 891 files of 891; 13,388 tests passed, 6 expected fail, 52 skipped, 12 todo (13,458). npm run build exit 0. npm run mathcheck exit 0.
- PICKs that stand, in the card's comments with l.83: the lob of a shut blast is counted as a lob all the same; `passUntilClear` stays.
- UNKNOWN: J2's own whole run on 7f08d282 (not yet run at its mail). If its sha moves, I merge and mail the new one.
- THE LEAD'S MAIL of 8:26 AM MT (STATED): the gates-landed main comes at about 11 AM MT and the larger trial's list closes after it; at that mail I merge the main it names into each branch, run tsc and the quick list alone, and mail the full shas.
- MAIN SINCE: none; origin/main reads 5a9039bf100bd8ffb7dadcd70078bfbf69cc238c at 8:49 AM MT (fetched).

## SIGNS A, A1: Ice-Spike Box-In's cluster built on J2's door, and ONE REAL RED mailed as a blocker. Dec 4, 2026, 8:15 AM MT
- THE REV, NOT A HAND-IN: agent/signs-a-a1 c8bb86f37c8dddb72c6f66fec9d07913b8cf64cf (pushed; a branch of its own) = J2's door b1c2199915bb558273a1cf372819ccb88734f768 (agent/boss-2) merged with my cards 821a191bc4af09f5a198c8b70c01f4fc43630e14 (merge 94a82bc98dec2c24cd8b76d4d70e14b904aef5e1; it holds main 5a9039bf) + fc3e298fa6545d40cb2e00b565ae968b6f8dac6b (the tests alone, RED FIRST) + c8bb86f3 (the card). Two files: src/sim/boss/bombardier-la5.ts and its test. This report is not on that branch.
- WHAT (LA5-frostpeak-pass.md l.83 "never raises a cluster where it would leave the knight no counted way out (LR29); that blast then leaves none (LR471 (8) point 5)"; O1094): through the Bombardier's two words (J2's mail of 7:27 AM MT). `raises` names the cluster a ring's burst would raise (lob, roll, ring; null for the barrel), by the same helper `burst` raises it with; a burst told `shut` leaves no cluster, says nothing, and is counted (`BoxInOwn.shut`).
- PICK (l.83 says the blast leaves none and no more): the lob of a shut blast is counted as a lob all the same, so the other two clusters of that lob are still "Bo1 spike clusters" of one lob; and `passUntilClear` stays as built. To undo: step the lob's count after the `shut` return.
- RED FIRST, MEASURED on fc3e298f: 6 failed, 20 passed of 26; tsc names the missing field `shut` (5 errors). ON c8bb86f3, MEASURED: tsc exit 0; bombardier-la5.test.ts 26 of 26; 14 hand mutants, 14 caught (raises null, raises naming the barrel, an empty list, two solids, a wrong radius, a wrong place, the shut return dropped, shut for a lob alone, shut for all but a lob, a cluster raised where shut, the lob not counted where shut, the radius doubled, a spike kept where shut).
- THE NEW TESTS: `raises` names the solid `burst` raises; `shut` told by hand; through the role on the test frame (the first ring answered no: shut 1, the other two rise); two on the real frame with roles.ts's hand, each with a limit of its own of 240,000 ms: a cluster that would rise on a knight who stands clear of the other rings is shut and the other two rise; the Can do (the knight rides to and fro on the inward arc the floor leaves, at knight_ride_speed_L_s): none shut, three lit, the glint, the jam once.
- WHOLE RUN on c8bb86f3, MEASURED 7:45:58 to 8:12:02 AM MT, niced, nothing beside it on the machine: npm test exit 1, 889 files of 890; 13,376 tests passed, 1 failed, 6 expected fail, 52 skipped, 12 todo (13,447). npm run build exit 0. npm run mathcheck exit 0.
- THE ONE RED, REAL, and not the expected owed one: tests/sound/owed.test.ts "no line outside the owed list is silent: no sender was dropped": `LA5 Icebound Mortarman: B569 bossBeat enemy_la5_icebound_mortarman|B569` (the box-in's moment). MEASURED by ride (scratch /tmp/e/zz-b569.test.ts.txt, never committed): with the card as it was before A1, B569 sounds 10 times in the sound's LA5.8 standing ride and 3 in its LA5.8 sweeping ride, 0 in the other six; with A1, 0 in all eight. None of the sound's four riders dodges a ring.
- THE CAUSE IS THE ROLE'S CHECK, J2's PICK in `clearWith` (bombardier.ts; not my file, not touched): all marks in their tell as one mark, in the seconds to the soonest. MEASURED on the real frame (index.ts): at a lob ring's burst the soonest later ring is 15 ticks off (0.25 s), under the read time, so the reach is 0 and a cluster is shut unless the knight already stands a safe gap's half clear of every later ring. A dodging bot, 12 rides of 6 loops (regular and strong; far and five orbits): a late dodger 73 lobs, 87 clusters shut, 0 box-ins; an early dodger 72 lobs, 79 shut, 37 of them with the knight's circle clear of every mark in its tell, 0 box-ins. Arc rides of the first lob, 30: the box-in in 16, a cluster shut in 14. Against l.80 "Every blast ... leaves a solid cluster".
- THE OTHER READING, MEASURED on a scratch of bombardier.ts (never committed; the file restored from J2's, checked by cmp): shut only where the frame finds a way out without the solids and none with them. B569 sounds 10 and 3 again; my two real-frame tests are green under both readings; 0 clusters shut in both bots, 7 box-ins (late dodger) and 0 (early); arc rides: the box-in in 30 of 30; four tests that count the test frame's askings (three of J2's bombardier-raises.test.ts, one of mine) go red and would be written anew.
- MAILED 8:14 AM MT: J2 (the measurement and the ask: its PICK, its file) and the lead (a blocker, the two cures: (a) the other reading, which I recommend; (b) J2's form stays and the sound makes an acted ride for B569, my Can do ride as the recipe). UNKNOWN: which reading the manager means by l.83. No answer yet at this stamp.
- MAIN SINCE: none; origin/main reads 5a9039bf100bd8ffb7dadcd70078bfbf69cc238c at 8:15 AM MT (fetched). J2's tip reads 623a92350bd4c078ad6c7ce34fda59c60022f9e6 (four commits over b1c21999: role.ts and skylord.ts; not merged, not run on).

## SIGNS A on the walls' main 878347f4: three merges, tsc and the quick list each. Dec 4, 2026, 7:33 AM MT
- THE LEAD'S MAIL of 7:17 AM MT (the walls landed, main 878347f4bb55fb5a94ddf38b8c92cb2437a6e703): each branch of mine merged with it (git merge, no rebase, no force), no conflict, no file of mine touched by the merge; then tsc and the quick list (tests/sim/boss + tests/sound + tests/sim/cards/limits.test.ts), niced, one at a time. No whole run, as the lead's mail of 6:17 AM MT says.
- agent/signs-a 469e8ffcc71206f58225ba69e076eba02ef2f768 (d06bf39c + main). MEASURED 7:18 to 7:21 AM MT, nothing beside it: tsc exit 0; quick list exit 0, 181 files of 181; 3,185 passed, 10 skipped, 7 todo.
- agent/signs-a-b093 dd00211bca44cd9534bc80e2f734259d179bee36 (8fb2336f + 469e8ffc), and this report over it. Alone it is red until the data's B093 is on main, as before. MEASURED on the union with the data's tip f7bfd2155a24a785fb50ed5f40ac7fad6bf9cce7 (DV35, DV36, DV37 and its report; scratch 193e77453ef7c952e6fe5627019af2bbb2ac729c, never pushed), 7:22 to 7:25 AM MT, nothing beside it: tsc exit 0; quick list 180 files of 181; 3,188 passed, 1 red, 10 skipped, 7 todo. THE ONE RED IS THE EXPECTED ONE: tests/sound/owed.test.ts "no listed line sounds, and each is a line of its boss". MEASURED 7:27 AM MT on the scratch: the sound's tool takes exactly `"LA2 Rotcap Sporemother": ["B093 bossBeat enemy_la2_rotcap_sporemother|B093"]` out of owed.json (3 lines), and the owed test is then 6 of 6. owed.json is not touched on the branch (the lead's word of 4:50 and 5:49 AM MT).
- agent/signs-a-cards-dv31 44f0433056ba1717f438fb19cf1e7d224f1a8331 (34215a21 + main). MEASURED 7:27 to 7:31 AM MT: tsc exit 0; quick list exit 0, 187 files of 187; 3,263 passed, 10 skipped, 7 todo. BESIDE IT, said as it was: one git fetch of agent/boss-2 and reads by git diff and git log of J2's rev; no test, no tsc, no build. It holds J2's HOOK 4 cbacdd35 and NOT HOOK 5 a8811c1b (MEASURED by ancestry): it is laid after J2's hook.
- A1 HAS ITS DOOR (J2's mail of 7:27 AM MT, agent/boss-2 b1c2199915bb558273a1cf372819ccb88734f768: the seam `raises` and the word `Burst.shut` in bombardier.ts; STATED, read in the diff): the role asks the frame's way-out check with the cluster counted as raised and tells `burst` where it found none. Ice-Spike Box-In's cluster is built on it next, red first, on a branch of its own over J2's rev; it rides the trial after t39.
- CORRECTION, three stamps of mine: my low mails to J2 (stamped 6:16 AM MT) and to the mapper (stamped 6:18 and 6:19 AM MT) were stamped without a reading of the clock; the clock read 6:16:18 AM MT just after the three were sent. Nothing but the stamps is wrong in them.
- THE SECOND MERGE, main 5a9039bf100bd8ffb7dadcd70078bfbf69cc238c (the manager's BUILD-47 to BUILD-52 and addenda 022 and 023 laid on main after the walls: 9 files of work/manager/ and kit/addenda/, text alone, MEASURED by git diff --stat), merged into the three at 7:32 AM MT: agent/signs-a 29252142c4d055da24f8485182cf1d998196cbe5; agent/signs-a-b093 d527d47d9716f92e82a9d2f0d121b4457aea33d2 and this report over it; agent/signs-a-cards-dv31 821a191bc4af09f5a198c8b70c01f4fc43630e14. MEASURED on each: tsc exit 0. NOT RUN AGAIN on them: the quick list (MEASURED by rg: no test of the quick list reads a file of kit/addenda/ or work/manager/; three name an addendum in a title or a comment). The quick lists above are those of 469e8ffc, of the scratch over dd00211b and of 44f04330.
- A STAMP OF THIS SECTION, said: its first commit (2ef161fb, 7:32:09 AM MT by the clock) carried the heading's 7:33 before the clock was read, and a line "MAIN SINCE: none seen" that was false by then (main read 5a9039bf at 7:32 AM MT). Both are mended here, at 7:33 AM MT by the clock.

## SIGNS A for T39: the four DV31 cards' tests name their time limit, over J2's HOOK 4. Dec 4, 2026, 6:15 AM MT
- THE REV: agent/signs-a-cards-dv31 34215a2148233b3fda69db03a0e7d3c603cb6b39 (pushed, a fast-forward from dc798e42) = J2's HOOK 4 cbacdd351db81f3351689e8e7bd81c59532a47a9 (agent/boss-2; it holds my dc798e42, the hand in roles.ts and the landed main cdde0066) + one commit of tests alone. Four files: tests/sim/boss/bombardier-la4.test.ts, bombardier-la5.test.ts, marksman-la4.test.ts, marksman-la5.test.ts, each `const ROLE_FIXTURE_MS = 60_000; vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });` after its imports, as the sixteen of d06bf39c. No expect is moved; no file of the game.
- IT RIDES AFTER J2's HOOK 4 in a trial (it holds it; J2's tip a8811c1b at 6:14 AM MT holds cbacdd35: MEASURED by ancestry). It needs nothing of SIGNS A d06bf39c and d06bf39c nothing of it: the keeper lists the sixteen on main alone.
- MEASURED on 34215a21: tsc clean; the four cards' tests 85 of 85 (5:49 AM MT). WHOLE RUN 5:49:11 to 6:14 AM MT, niced, nothing beside it on the machine: npm test exit 0, 872 files of 872; 12,982 tests passed, 6 expected fail, 52 skipped, 9 todo (13,049). npm run build exit 0. npm run mathcheck exit 0.
- The stand-in data is gone: DV31's twelve names are on main (MEASURED 4:30 AM MT: 12 of 12 hold the stand-in's number), and the branch reads main's.
- THIS SECTION lies on agent/signs-a-b093 over 3b34da89 (a commit of this file alone): the cards' branch is built over J2's and its copy of this report is main's, left untouched so that the two never meet in a merge.
- A1, STILL WAITING, said exactly (J2's mail of 4:35 AM MT: `Frame.wayOut` takes `raised`, 136f5c50): the frame's word is on, but no role hands it. Ice-Spike Box-In raises its cluster in the Bombardier's `burst`, where a signature holds no frame; the role's check at the lock (bombardier.ts l.468) names no solid to be raised. So "never raises a cluster where it would leave the knight no counted way out (LR29); that blast then leaves none" (LA5 l.83) still stands on the stand-in (`passUntilClear`). Asked of J2 in one line.
- MAIN SINCE: 94be93b7 (text and pictures of references/ over 0062a2f9); the cards' branch holds cdde0066; not merged, not run on.

## SIGNS A for T39: B093's sender, a branch of its own that rides with the data's DV35. Dec 4, 2026, 5:48 AM MT
- THE REV: agent/signs-a-b093, two commits over SIGNS A d06bf39c0478567c0242a93db5e21f87783e5f0e (taken for t39 by the lead's mail of 5:19 AM MT), and this report over them. f34bce79a08ac03799c2161dac0cccb8ebecccab: the tests alone, red first. be6342ace4c7ffb34fe7e014f1f65aee16a9567b: the sender. Two files: src/sim/boss/bombardier-la2.ts and its test.
- WHAT (the sound's ask of 11:33 PM MT Dec 3; LA2 l.86 "Hear a two-note sigh at blast"; game-plan/sound/cues.tsv B093, "strike of the last Bo1 Spore Lob, only when its ring carries the second striped rim of Backdraft Bloom: at the blast"): Backdraft Bloom answers the role's seam `lays` (asked each tick after the role's clocks) with no ground, and on the tick the lob's last ring bursts, where the second rim stands on that ring, says `sayMoment(ctx, body, 'B093')` (beats.ts, J's, the one sender). It keeps no state. A ring a stun cleared on its tick bursts no more and says nothing. No number is typed; the lob's count is the kit's.
- FOUR NEW TESTS (bombardier-la2.test.ts, 25 in the file): through the role (once a lob, on the tick the last ring's strike begins, at no earlier ring's strike, not while the ring is told); through the frame with roles.ts's hand (once in a loop, on the tick the sender says the last bulb's strike); each loop once and the role with no signature none; the seam itself (only on the tick it bursts, the lob's last alone, only where the rim stands).
- ALONE IT IS RED, AS EXPECTED, until the data's DV35 (8cb31f8f, which keys B093 as the Sporemother's moment) is on main. MEASURED on be6342ac alone: tsc clean; 5 red: the four new tests (`momentOf: 0 moments of enemy_la2_rotcap_sporemother worded ...`) and beats.test.ts's "every moment a file names in a call of sayMoment is one the data holds". No data rev is in the branch (the lead's rule).
- ON THE UNION WITH THE DATA (scratch 6972ba3fdb6d42ae1d50836845bd76df7b906fd8 = be6342ac merged with the data's hand-in 37eecbdbc187af960e3f4ea46a03d6daebf39702, DV35 + DV36; never pushed), MEASURED 5:17 to 5:21 AM MT, niced, nothing beside it: tsc clean; bombardier-la2.test.ts 25 of 25; tests/sim/boss + tests/sound + the keeper: 181 files, 180 pass; 3,188 passed, 1 red, 10 skipped, 7 todo. THE ONE RED IS THE EXPECTED ONE: tests/sound/owed.test.ts "no listed line sounds, and each is a line of its boss: the list is lowered in the rev that brings the sender". The sound's own tool (SOUND_OWED_WRITE=1) then lowers tests/sound/owed.json by exactly three lines, the block `"LA2 Rotcap Sporemother": ["B093 bossBeat enemy_la2_rotcap_sporemother|B093"]`, and the owed test is green (6 of 6). owed.json is not touched on the branch (the lead's word of 4:50 AM MT: the trial makes it anew).
- WHOLE RUN on that union with owed.json lowered by the tool (scratch abd4ca7c784f3919502c3041273702ce870e1a62, never pushed), MEASURED 5:23:05 to 5:47 AM MT, niced: npm test exit 0, 866 files of 866; 12,911 tests passed, 6 expected fail, 52 skipped, 9 todo (12,978). npm run build exit 0. npm run mathcheck exit 0. BESIDE IT, said as it was: no test, no tsc, no build; only reads of files in my cards' worktree.
- MUTANTS BY HAND (MEASURED 3:46 to 3:54 AM MT on the earlier scratch over DV35 d4683794, MEASURED by git diff against be6342ac: bombardier-la2.ts the same byte for byte; its test differs by the named limit's block alone, 10 lines more and the vitest import): 12 applied, 12 caught; two lived at first (the rim's test dropped; `b.lit` dropped) and were caught after two lines more in the tests.
- FOR THE SOUND: with this rev and DV35 in one tree the Sporemother's B093 is said by the game; the line of pairing-ahead.json that holds it ahead can leave (the sound's file, the sound's to change).
- MAIN SINCE: 94be93b7 at 5:47 AM MT (kit/ and work/ text and pictures of references/ over 0062a2f9: STATED by the commits' subjects and git diff --stat); not merged here, not run on.

## SIGNS A for T39: my signatures' tests name a time limit of their own. Dec 4, 2026, 5:15 AM MT
- THE REV: 0a9e31e223d30af9aa3e124a7dec8a4547480751 = 8febc6fa (taken for t39 by the lead's mail of 4:50 AM MT) + two commits of tests alone + main 0062a2f9323dc314eec1a81ccc9c03f19b6952bf merged (cdde0066 and the manager's BUILD-46 alone). No file of the game is touched.
- RED FIRST, 7e8fe20d85762e78e31e53d568b91477ac0fc944: tests/sim/cards/limits.test.ts asks of each signature test of mine that is on main (tests/sim/boss/<skylord|warlord|runner>-la<2..5>.test.ts and <marksman|bombardier>-la<2|3>.test.ts, 16 files) one `vi.setConfig({ testTimeout: NAME })` at its head whose NAME is a whole number of its own in that file, no shorter than CARRIED_FILE_MS. MEASURED before the mend: 16 failed, 22 passed.
- THE MEND, 04ac37f6cdc49a934047135f3568001c2e4bb332: each of the 16 says `const ROLE_FIXTURE_MS = 60_000; vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });` after its imports (the machine's milliseconds, the lead's own number for a test that rides no real loop; no number of the game; no expect is moved). MEASURED: the keeper 38 of 38; a probe test in skylord-la2.test.ts (not committed) reads its own task's limit: 5,000 before, 60,000 after.
- WHY 16 AND NOT 20: the Marksman's and the Bombardier's lands 4 and 5 are the four DV31 cards, not on main; their tests carry the same limit on the cards' branch (34215a21, below), so that neither rev needs the other in a trial. The keeper's list widens to them once they are on main. PICK of mine, the easiest to undo.
- QUICK LIST on 04ac37f6 (MEASURED 4:47 to 4:50 AM MT, niced, nothing beside it): tests/sim/boss + tests/sound + the keeper exit 0, 181 files of 181; 3,185 passed, 10 skipped, 7 todo. tsc clean.
- WHOLE RUN on 0a9e31e2 (MEASURED 4:50:47 to 5:15 AM MT, niced): npm test exit 0, 866 files of 866; 12,904 tests passed, 6 expected fail, 52 skipped, 9 todo (12,971): 17 more than on 5e3c066a, the keeper's. npm run build exit 0. npm run mathcheck exit 0. tsc clean after it. BESIDE IT, said as it was: no test, no tsc, no build; git in my cards' worktree (a reset of an unpushed merge, a fast-forward to J2's cbacdd35, one commit), one text patch by script, and reads.
- MAIN SINCE: ad9e467e at 5:15 AM MT, eight files of kit/ and work/lead/ over 0062a2f9 (MEASURED: git diff --stat); not merged here, not run on.
- THE FOUR CARDS' TESTS, the same limit: local 34215a2148233b3fda69db03a0e7d3c603cb6b39 over J2's HOOK 4 cbacdd351db81f3351689e8e7bd81c59532a47a9 (four test files); NOT MEASURED yet, not pushed; its own mail when green.
- CORRECTION: the section below is stamped 4:46 AM MT; it was written and pushed at 4:45 AM MT by the clock.

## SIGNS A for T39 on the landed main (T38 landed 4:10 AM MT): the merge and its whole run, O895, O704, O820, what follows. Dec 4, 2026, 4:46 AM MT
- THE MERGE: 5e3c066a21b3416e2c05f4721ee53f3021fafdc2 = 010adfbf504205c5d703ebe1c1c4efc6ee7194ce merged with main cdde0066963bc46bd0790cf3cc40bbd9aa3a55c2 (never rebased). That main is t38's landing 20f1bbd537436b05142e0382ac900c2ad0f3337e and three files of work/manager/ over it (BUILD-43 to 45; MEASURED: git diff --name-only 20f1bbd5 origin/main). Over main the merge changes 23 files: src/sim/boss/runner-la2.ts (the reach's hole filled, d23261b4), tests/sim/boss/warlord-la4.test.ts (O895), tests/sim/boss/warlord-la7-ride.test.ts and 19 files of tests/sim/cards and tests/sim/chests (the named limits, O975), and this report; none that the landing makes anew (MEASURED: git diff --name-only origin/main, 0 of owed.json, engine-math-owed.json, PICTURE-MEMORY.tsv, replays/, judged/).
- WHOLE RUN ON THE MERGE 5e3c066a (MEASURED 4:19:34 to 4:44 AM MT, niced): npm test exit 0, 866 files of 866; 12,887 tests passed, 6 expected fail, 52 skipped, 9 todo (12,954). npm run build exit 0. npm run mathcheck exit 0. tsc clean before it (4:19 AM MT). BESIDE IT, said as it was: no test, no tsc, no build; only git in my other worktrees (a fetch, two checkouts, one merge, one sparse-checkout line), two text patches by script and greps. tests/world/kit/ui_kit.icon.test.ts passed in it (7 tests, 4,439 ms: the lead's KNOWN of 4:10 AM MT did not redden here).
- O895 (J2's row; the lead's order of 3:19 AM MT): 010adfbf, one file, tests/sim/boss/warlord-la4.test.ts: Outrider Fork's test reads a trail as any shape of the contract (HazardShape), and a trail that is no line fails by its kind. RED FIRST by the probe: with warlord.ts `marksOf`'s `neutral` and `trails.shapes` opened from Shape, tsc read 3 lines, all in that test (l.167, l.168, l.216); after the mend 0, with Shape and with the open type alike. The file 22 of 22. J2 may open the two types now (warlord.ts is J2's; I did not touch it).
- O704 DONE (MEASURED on trial/t38 aeaaa6a4 at 3:20 AM MT, the same file on main): none of B098, B100, B139, B151, B197, B230 stands in tests/sound/owed.json. Five sound by the hazard's own name; B197 by `sayBeat` in runner-la4.ts.
- O820 (the mapper's ask of 4:31 AM MT): NEITHER SOUND IS SAID ONE TICK LATE ANY MORE. B656 is said on the tick the dive is laid and Cut Loose's ring's tell on the tick the ring is laid, both by the role's word `beatLaid` (runner-la4.ts l.229, runner-la5.ts l.149; tests runner-la4.test.ts l.616, runner-la5.test.ts l.425); the Roc's takeoff is laid at the joint of the Cry's strike end (skylord-la4.ts l.172; test l.438; 0b7eac86, on main). MEASURED: those tests are in the whole run above, green.
- EARLIER WHOLE RUN, on the trial (MEASURED 3:21 to 3:46 AM MT, niced, nothing beside it): scratch e47d640700450bd35e322d5b5d826b3e3e0da359 = trial/t38 aeaaa6a4 merged with 010adfbf, never pushed: 866 files of 866; 12,887 passed, 6 expected fail, 52 skipped, 9 todo; build 0; mathcheck 0.
- A RUN THROWN AWAY (3:54:42 to 4:18:31 AM MT), a fault of my scratch and none of the code: on the scratch that holds B093's sender (below) npm test read 9 files red of 866, all nine tests/bots/*.test.ts, each `ENOENT ... research/round8/model/balance_model_corrected_output.txt`: that worktree's sparse checkout did not hold the one file of research/ the bots read. The line is added there; the run is not counted for anything.

### WHAT FOLLOWS, not in this sha
- NAMED LIMITS FOR MY SIGNATURES' TESTS (the lead's word of 3:17 AM MT, STATED by J2's mail of 4:35 AM MT: "no test file stands on vitest's own 5,000"): my sixteen files tests/sim/boss/<role>-la<2..5>.test.ts on this branch and the four cards' tests name none. The line "unchanged (STATED, read ...)" of the section of 1:52 AM MT below read the rule too narrowly. Next rev, tests alone, with a test that keeps them to it.
- B093'S SENDER (the sound's ask of 11:33 PM MT Dec 3; the lead's word of 3:23 AM MT: it rides with the data's DV35 in one trial): BUILT on a scratch over DV35 d4683794, never pushed. In `lays` of bombardier-la2.ts, after the role's clocks: `sayMoment(ctx, body, 'B093')` on the tick the lob's last ring bursts where the second rim stands on it; it lays no ground and keeps no state. MEASURED there: four new tests red first (4 failed, 21 passed), then 25 of 25; twelve mutants by hand, all caught (two lived until two lines more were added); on the union the sound's owed test reads one red (`no listed line sounds`) until the sound's own tool lowers owed.json by the Sporemother's one line, then green. It comes as a branch of its own over this sha; alone, without DV35, it is red (the data does not hold the moment). So the line "B093 WAITS" of the section below is overtaken: the data keys it in DV35 (8cb31f8f).
- THE FOUR CARDS: J2's HOOK 4 (agent/boss-2 cbacdd351db81f3351689e8e7bd81c59532a47a9, STATED by J2's mail of 4:35 AM MT) holds dc798e42 with the hand in roles.ts. DV31's twelve names are on main with the stand-in's values (MEASURED by reading both files: 12 of 12 the same number); the stand-in is dropped. The branch merged with main is not measured yet.

### CORRECTIONS
- Two mails of the section below are stamped "about 2:23 AM MT" and "about 2:24 AM MT": the clock was not read before they were written; the times are within a minute or two and UNKNOWN closer.

## SIGNS A for T39, before the T38 landing: the reach's hole filled, Backdraft Bloom's farthest ring CORRECTED, the four cards' sha. Dec 4, 2026, 2:52 AM MT
- THE REACH'S HOLE FILLED (J2's ask of 2:08 AM MT, for the contract's flip of Hazard.shape to HazardShape): d23261b4ee9b6d02af9ed5cbe1d1319a7b5f377a over f1acc166, one file: src/sim/boss/runner-la2.ts, gapOf reads `reachOf(wholeOf(hazard.shape))` (wholeOf of src/sim/contract/index: a reach fills a hole, wrong toward danger only). The same change is 348f78bc188236f1b87b1349a542316e678d2741 on agent/signs-a-told (over J2's 862e84d4), mailed to J2 at 2:16 AM MT for the t39 hook.
- THE PROBE (J2's: Hazard.shape and LaidShape.shape flipped to HazardShape, tsc, src/sim/contract checked out again, never committed), MEASURED on d23261b4, on 348f78bc and on the cards' dc798e42: 0 lines for every file of mine (the la2..5 signatures and tests, src/sim/cards, src/sim/chests, the four cards). tsc is clean before the flip on all three. STATED: the probe still reads lines in files not mine.
- QUICK LIST on d23261b4 alone (MEASURED 2:48 to 2:51 AM MT, niced, nothing beside it): tests/sim/boss + tests/sound exit 0, 163 files of 163; 2,804 passed, 10 skipped, 8 todo. tsc clean. runner-la2's two test files 42 of 42.
- WHOLE RUN ON THE SCRATCH (the lead's wait rule of 1:53 AM MT; MEASURED 2:24 to 2:48 AM MT, niced, nothing beside it on the machine) on 2853b520c411a8a789da31b562ee6860bd59e644 = origin/trial/t38 aeaaa6a4cc4fa9bafb5ac09426ac0d6d249e050d merged with d23261b4 (never pushed, never handed in): npm test exit 0, 866 files of 866; 12,887 tests passed, 6 expected fail, 52 skipped, 9 todo (12,954). npm run build exit 0. npm run mathcheck exit 0.
- NOT MEASURED yet: tsc and the quick list on the landed merge; they come in the section over this one at the landing mail.

### BACKDRAFT BLOOM'S FARTHEST RING, CORRECTED (BUILD-41C 7 (c); the lead's ask of 1:56 AM MT; mailed to the lead in one line about 2:23 AM MT)
- MEASURED 2:22 AM MT on origin/trial/t38 aeaaa6a4 (a scratch never pushed), by a sweep through the role's maker that is not committed: she stands still, the rider beyond the cloud on her line; the lob's last ring's middle set 3.00 to 4.70 L from her middle in steps of 0.01 L, 171 distances, for each of loops 1 to 4.
- FIRST LOOP: the opening is earned with the last ring's middle at most 3.60 L from her middle, at none from 3.61 L on. EVERY LATER LOOP (2, 3 and 4 read the same): at most 4.23 L, none from 4.24 L on.
- WHY: the cloud ends 180 ticks after impact (sporemother.cloud_life_s, the one lever); the ball goes live 163 ticks after impact in the first loop (17 ticks beside a live cloud) and 151 in a later one (29 ticks); its lane is 7.000 L in 132 ticks. The first loop's tell is the longer (the role's own sum).
- THIS CORRECTS two older lines of this report: "the same 29 ticks, the same 4.25 L (STATED, read)" for a first loop, and the measure of Dec 3, 10:27 PM MT (4.24 L, "cloud's end 192 ticks after"): that one was a first loop on the tree before the cloud became the role's told ground (`Ground.told`). The same sweep read the same 342 lines on the cards' tree 31ef5d64 at 1:55 AM MT (over stand-in data).
- Nothing is built by it (the manager: Backdraft Bloom stays as written; it goes to Brandon with this number and the lever).

### THE FOUR DV31 CARDS FOR THE T39 HOOK (J2's; mailed to J2 about 2:24 AM MT)
- agent/signs-a-cards-dv31 dc798e422c1011331848c84221a87fa8b5a99e13: Chain Blast (bombardier-la4.ts), Ice-Spike Box-In (bombardier-la5.ts), Sun-Mirror Flank (marksman-la4.ts), Wall-Shatter Ricochet (marksman-la5.ts, on `travels` as a list). Built over J2's 862e84d4; no data rev; ALONE it is red by tsc until DV31's twelve names are on main (STATED). marksman-la2.ts and marksman-la3.ts there say RULED BUILD-41B 3 at the line where an M1 line ends (31ef5d64).
- MEASURED 2:18 to 2:22 AM MT on a scratch never pushed, trial/t38 aeaaa6a4 merged with dc798e42 (3dddd9e50ded1b42077145884777ef9cf404e4e2), niced, alone: tsc clean with DV31's own data; tests/sim/boss + tests/sound 185 files, 183 pass; 3,232 passed, 12 red, 10 skipped, 8 todo. The 12 red are roles-table.test.ts 6 and roles-wired.test.ts 6 (the four files handed to no role yet): J2's to turn by the table. The four cards' own tests 85 of 85.
- B093 (the second rim's cue) WAITS: on trial/t38 the data keys B093 as the Keg Lob's strike still, and the sound's pairing-ahead.json holds the body's own beat; `sayMoment(ctx, body, 'B093')` is red by beats.test.ts until a data rev keys it (STATED, read).

## SIGNS A: the named time limits of my tests (the lead's rule 1 of 1:22 AM MT), and a whole run on the landed merge. Dec 4, 2026, 1:52 AM MT
- b5edc9d085123d3cd0ab8132852436c24049fded, over the hand-in for T38 (da7d88f9, the section below), tests alone, no file of the game: every test file of tests/sim/cards and tests/sim/chests and tests/sim/boss/warlord-la7-ride.test.ts says a named limit at its head (`vi.setConfig({ testTimeout: NAME })`): REAL_RIDE_MS (240,000) in the 12 files that ride the real rules (createSim, themselves or through the chests' fixtures), CARRIED_FILE_MS (60,000) in the 6 that read the plan's carried tables or kept outputs; the two names live in tests/sim/cards/helpers.ts (the ridden game of land 7 has its own). They are the machine's milliseconds, the lead's own words, no number of the game.
- tests/sim/cards/limits.test.ts (new, 21 tests) keeps the two folders to it: each test file says exactly one of the two names, the ride's where it rides; and a test is in fact given the limit its file says (read off the test's own task). MEASURED by hand: a file with the wrong name, and a file with none, each turn it red (1 failed, 20 passed).
- My signatures' tests (tests/sim/boss/*-la*.test.ts) ride the role's fixture, not the real loop, and read no file: unchanged (STATED, read; warlord-la7-ride is the one that rides).
- WHOLE RUN ON THE LANDED MERGE (MEASURED 1:28 to 1:51 AM MT Dec 4, niced, nothing beside it on the machine) on b5edc9d0 = the landed main 43ae4af6 + da7d88f9 + this rev: npm test exit 0, 808 files of 808; 12,128 tests passed, 1 expected fail, 52 skipped, 9 todo (12,190). npm run build exit 0. npm run mathcheck exit 0.
- So the line "NOT MEASURED: a whole run on the landed merge" of the section below is answered for the tree that holds da7d88f9 whole.
- The sha handed in holds this section over b5edc9d0: a commit of this file alone.

## SIGNS A for T38, on the landed main: the quick list on the merge, and BUILD-41B 3. Dec 4, 2026, 1:24 AM MT
- THE MERGE: agent/signs-a 69144c21b02669e51a121ea3c703996e2adfd402 = 8792dbd9 merged with the landed main 43ae4af65b8599bed82c3db995d1442215cdc460 (T37; e1805048) and with the takeoff's move 0b7eac86 and the report (never rebased). Over main it changes five files: src/sim/boss/skylord-la4.ts, src/sim/boss/warlord-la5.ts, their two tests and this report; none that the landing made anew (STATED: git diff --name-only origin/main).
- QUICK LIST ON THE LANDED MERGE 69144c21 (MEASURED 1:21 to 1:24 AM MT Dec 4, niced, nothing beside it): tsc clean; tests/sim/boss + tests/sound exit 0, 163 files of 163; 2,804 tests passed, 0 failed, 10 skipped, 8 todo.
- THE WHOLE RUN is the one on the scratch union with trial/t37 (WHOLE RUN 2 of the section below, 5c8af135: 807 files of 807; 12,107 passed, 1 expected fail, 52 skipped, 9 todo; build 0; mathcheck 0), by the lead's rule of 11:29 PM MT. NOT MEASURED: a whole run on the landed merge itself.
- The sha handed in holds this section over 69144c21: a commit of this file alone.

### THE CARDS: BUILD-41B 3 of the manager (the lead, 1:12 AM MT), WHERE AN M1 LINE ENDS
- RULED: the pick STANDS. Thorn Stakes' stake (LA2) and Acid Backwash's pool (LA3, marksman-la3.ts, THE POOL'S PLACE) stand whole inside the ring, the edge at the wall (boss-cards/LA3-blighted-mire.md l.60, l.61; ENEMIES-bosses.md l.336, l.154, l.315: the line reaches the wall and the thing stands at its end, inside). NO NUMBER IS MOVED.
- PLAY REVIEW: Acid Backwash joins the signatures that most need play review. By the manager's sums (STATED, not run by me) the opening is narrow: the landing spot lies 1.00 L in and the pool reaches 1.20 L in, so the wake's landing end goes at most 0.20 L into the pool.
- The PICK mark at its line will say RULED BUILD-41B 3 with the cards' next sha (a comment alone; marksman-la3.ts and marksman-la2.ts are not on main: they ride J2's hook).

## SIGNS A for T38, the hand-in: the takeoff's move, the cards on J2's doors, the two runs. Dec 4, 2026, 12:55 AM MT
Branch agent/signs-a. It holds the section below (7 (d), 9 (b)) and the takeoff's move; no card of the Marksman's or the Bombardier's.

WHOLE RUN 1 (MEASURED 11:32 to 11:55 PM MT Dec 3, niced, alone) on the SCRATCH UNION 261302fc5200f8125ba358ecd28e4aa2ffd45f4c = agent/signs-a 8792dbd9 merged with trial/t37 8bfbdb14 (never pushed, never handed in; the lead's rule of 11:29 PM MT): npm test exit 0, 807 files of 807; 12,105 tests passed, 1 expected fail, 52 skipped, 9 todo. npm run build exit 0. npm run mathcheck exit 0.
WHOLE RUN 2 (MEASURED 12:10 to 12:33 AM MT Dec 4, niced, alone) on the SCRATCH UNION 5c8af13594bd03cc5e28a9e4fd0e3e0060d2a762 = the first union merged with the takeoff's move 0b7eac86 (never pushed): npm test exit 0, 807 files of 807; 12,107 tests passed, 1 expected fail, 52 skipped, 9 todo. npm run build exit 0. npm run mathcheck exit 0.
QUICK LIST on the landed merge: in the section added over this one at the landing mail (the lead's rule of 11:29 PM MT).

CORRECTION to the section below (7 (d)): the mutants by hand were 8, not 9; 8 of 8 caught. "The lines not cleared" LIVED first and was caught after one line more in the test, before the tests were pushed.

### THE TAKEOFF'S MOVE (J, 10:21 PM MT: once cardOf in stoodFor, agent/boss-37 89a39c5d, is on main; it is in trial/t37, MEASURED by merge-base)
- 1081ab8f the tests alone (MEASURED 11:55 PM MT on the scratch union: 18 failed, 8 passed); 0b7eac86 the mend in src/sim/boss/skylord-la4.ts (MEASURED: 26 of 26; tsc clean; tests/sim/boss + tests/sound 163 files, 2,804 pass, 0 fail, 10 skipped, 8 todo, 11:58 PM MT).
- What moved: the takeoff answers the joint `last` 'call', `next` 'recovery' (it was `next` 'rest'), and stands IN THE PLACE of the Rookery Call's kit recovery (`instead: true`); the role then sets him in the air and rests. LA4-scorched-wastes.md l.124 and l.128.
- So the Cry's recovery is said once, on the tick the takeoff's tell begins (B183 is keyed `enemy_la4_great_roc|Rookery Call|recovery`), and not before it: MEASURED by a test through the frame's own sender.
- 9 (b) with it: he stands on the ground through the whole takeoff and the Stall (air 'ground'), and is in flight from its end; the takeoff still moves him nowhere (the test of e47dd7de stands, 26 of 26).
- Mutants by hand: 4 of 4 caught (MEASURED 11:59 PM MT).
- RED ALONE on a tree without 89a39c5d (the role has no joint `call` to `recovery` for a card there). agent/signs-a-takeoff 0b7eac8627adef6318ef3600a559279a25b6946a was the backup of it (no data rev, no trial merge).

### THE CARDS ON J2'S DOORS (not on agent/signs-a; J2 hands them, card by card, with the two table tests)
| Branch | Sha | What | MEASURED |
|---|---|---|---|
| agent/signs-a-told | 0b2422acf18c6f98381a683fb26a0c7a193f4958 | Thorn Stakes on `ended` (A7), over J2's ceb68fe5: 245be611 the red test alone (1 red of 20), 0b2422ac the mend: at `ended` every standing stake is lowered through the field, the tether dropped, nothing reserved or earned left. In J2's agent/boss-2 (1ec33d4a), for hook 3. | 12:08 to 12:10 AM MT: marksman-la2 21 of 21; tsc clean; 6 hand mutants of 6; tests/sim/boss + tests/sound 166 files, 165 pass; 2,999 pass, 1 red (beats.test.ts: runner-la2.ts names B643; red on ceb68fe5 alone, 26 of 27: the data that keys B643 rides trial/t37) |
| agent/signs-a-told | b426a124e1a32d289e4ee363e2afd861dc18c018 | A comment alone over it: False Moorings' head no longer says it waits for `lays`. | 12:54 AM MT: bombardier-la3 20 of 20; tsc clean |
| agent/signs-a-cards-dv31 | 43f61ff022febe4775f0e0401eb311a3b0601420 | BACKUP, RED ALONE (tsc: it reads DV31's twelve names, which are not on main; it holds NO data rev): J2's cbf08812 (`travels` as a list, merged over 75e85315, which stood on J2's 06dc9c08) and the four cards below on J2's doors. Not handed in; the hand-in follows DV31 onto main (t39's, J2 12:57 AM MT). | 1:02 to 1:05 AM MT over my scratch stand-in of the twelve names (never committed): tsc clean; tests/sim/boss + tests/sound 171 files, 168 pass; 3,140 pass, 13 red, 10 skipped, 9 todo. The 13: beats.test.ts B643 (as above), roles-table.test.ts 6 and roles-wired.test.ts 6 (the four files are handed by no role until J2's hook) |
DV31's twelve names on origin/agent/data-views 4fc5848f are equal to my stand-in's, 12 of 12 (MEASURED 12:34 AM MT).

The four, each red first where the door changed what the card does:
- Sun-Mirror Flank (marksman-la4.ts; LA4-scorched-wastes.md l.69 to l.75), NEW. 23 tests; 16 generic mutants of 16 and the hand mutants caught (five lived first, each mended by a test or by taking the dead line out; one left equal but at the hair: `>` for `>=` at exactly sunarcher.flank_range_L). On `ended`: the mirrors are raised ONCE and lowered at his death (4 red of 23, then 23 of 23; of 8 hand mutants 7 caught, the one that lived was a dead line, taken out). B170 by one sayBeat at the Flank's tell; B171 is keyed by the data to that same tell (the sound, 11:33 PM MT, STATED), no second call; B172 by sayMoment.
- Chain Blast (bombardier-la4.ts; l.98) on `staggersInStand`: a husk's burst that catches him while he stands in the kit's stun (the card's own case, l.101: one keg lights the Skitterer under him and catches him too) takes the share again and he stands open dungroller.overturn_open_s from the burst, never shorter than the stand he stood in (l.100 "overriding the kit's 1.5 s self-blast stun"). 2 red of 22, then 22 of 22; 7 hand mutants of 7.
- Ice-Spike Box-In (bombardier-la5.ts; LA5-frostpeak-pass.md l.79) on `ended`: the clusters are lowered and a box-in not yet given is dropped. 2 red of 21, then 21 of 21; 6 hand mutants (one lived: a guard of a cluster with no solid; the guard is gone).
- Wall-Shatter Ricochet (marksman-la5.ts; l.53) on `Ground.shared` and `groundLaid`: the pair is one cast by the role's word; each shard has its hazard and clock from the role. The card's own search of its hazards and its write of `group` are gone. 17 of 17; 12 generic mutants of 12; 9 hand mutants (one lived, mended by a test line; one equal: which pair is the one just handed).
- The same on `Ground.travels` as a list (J2's cbf08812, built on my ask of 12:30 AM MT): each shard flies its own line as a shot by the role's word, and the file writes NOTHING on a hazard. d39b779f the red tests alone (2 red of 18), 625db5ba the mend, 43f61ff0 one test more (MEASURED 12:59 AM to 1:02 AM MT: 19 of 19; tsc clean; 9 hand mutants of 9; generic 11 of 12 first: "a line in its tell reaches nobody" LIVED once the lines' shapes were the role's, and is caught by the test of 43f61ff0, he on the wall impact itself).

PICKS (in the files, each with its line):
- A Rise again (ENEMIES-bosses.md l.1263, D17: "a revive clears every shot and mark ... and restarts the boss's loop"; it names no solid): Thorn Stakes' stakes and Ice-Spike Box-In's clusters are lowered at a Rise again as at his death (things of one attack, with a life of their own); Sun-Mirror Flank's mirrors stand through it (they "stand" for the fight, l.70). To undo, each: act on `why` 'died' alone, or lower on 'rose' too.
- Sun-Mirror Flank: the axis the mirrors stand on; the line the 45 degrees are taken from; a mirror's reach; its solid as a capsule; which face (the nearer, of two as near the first); the middle of the face; no gold face turned toward him: the kit's own third shot; the shaded side; flank range middle to middle; the way round the slate back is not asked. The mirrors' `until` is the last whole number there is (as the Breaker's stand of land 7: no number of the game).
- `drops` (J2's door, d9995b5b) is NOT used: a rider on the shaded flank staggers him, and the role's stagger clears the lines not yet live by the plan's own rule (ENEMIES-bosses.md l.161); in the Burst's tell and strike `staggers` is asked on every tick (STATED: marksman.ts, move).

WAITS (J2's; the list of ways asked at 12:30 AM MT is built, above):
- In the kit's own opening and in a beat neither `staggers` nor `staggersInStand` is asked: a husk's burst that catches him only then takes no share.

### OWED OF SOUND (nothing built)
- B093 (the sound, 11:33 PM MT; agent/sound 3e1b7828, WIP for t38): to be keyed as the Sporemother's own beat; then Backdraft Bloom says it by `sayMoment(ctx, body, 'B093')` in bombardier-la2.ts on the tick the last ring's strike begins, where that ring carries the second rim. Not built: beats.test.ts is red on a moment the data does not hold, so the call follows the data onto main.

## SIGNS A for T38: BUILD-37 7 (d) and 9 (b), the cards on the hook, three cards more (local). Dec 3, 2026, 11:24 PM MT
Branch agent/signs-a. WHOLE RUN: see the line added under this head after the landed main is merged (rule 5 of the lead's 10:28 PM mail).

### BUILD-37 7 (d), THE MAMMOTH'S RATTLE (the manager, 10:45 PM MT; HIS RULING, built red first)
- The first part stands as built (the beat missed is the next crew beat, the next loop's first after a loop's last; once a loop by the loop the rattle fell in): no change.
- THE SECOND IS TURNED: the beat a silenced crew misses now PASSES, as a silent beat. 20cb885a the two tests alone, red (MEASURED 11:10 PM MT: 2 failed, 23 passed); 3290c470 the mend in src/sim/boss/warlord-la5.ts (MEASURED 11:14 PM MT: 25 of 25; tsc clean; tests/sim/boss and tests/sound 154 files, 2,735 pass, 0 fail, 11:17 PM MT).
- What a silent beat is: a beat of its own name (`PLATFORM_CREW_SILENT`, not the card's), no mark, the Bolt line's time as its tell (the first loop's longer tell with it, as a thrown beat), one step of strike, the crew's recovery; so no Bolt line, no throw said (B236 is keyed to the card's name), no rattle window (`hit` reads the card's name), and the loop is tick for tick the loop of a Mammoth never rattled (MEASURED by the test, both forms).
- PICK (the ruling's "the loop keeps its length"; LA5-frostpeak-pass.md l.137 names the window, not the throw's tick): as long TO THE TICK as a thrown beat, whose least strike is one step; written as the whole thousandths of a second in a step (a step is not a whole thousandth at sim_step_hz, and 1 / stepHz rounds up to two steps: MEASURED, a mutant of the test).
- Mutants by hand (MEASURED 11:15 PM MT), 8 of 8 caught (CORRECTED Dec 4: this line said 9 of 9): the silent name as the card's; strike 0; strike 1 / stepHz; tell 0; recovery 0; the old answer (no beat); the silence not cleared; the lines not cleared.
- O52's second row of the T37 table (the missed beat's window does not pass, 18f341bb) is overturned by this.

### BUILD-37 9 (b), THE GREAT ROC and a map's wall: the takeoff's line
- NO: the takeoff (src/sim/boss/skylord-la4.ts) cannot set him past a wall. It moves him nowhere: its beat names no place (no `under`, no `guardsTo`, not `instead`), and the file never writes his place. MEASURED (e47dd7de, tests/sim/boss/skylord-la4.test.ts, 24 of 24, 11:23 PM MT): through the role his middle stands tick for tick where the cry left it through the whole takeoff and the Stall, a wall of the map a hair beyond his body or none, bucked or whole.
- The cone's root (his chest) is on a bearing with greatroc.gust_clear_L clear of the first wall, a map's wall among them (STATED: chestAt, toFirstWall; MEASURED by the test of T35 at l.257).
- Where he stands when the cry ends, and where he hangs aloft, is the role's: src/sim/boss/skylord.ts, OWNER J2.
- Not yet done (J, 10:21 PM MT): the takeoff moves to the joint `last` call, `next` recovery once cardOf in stoodFor (agent/boss-37 89a39c5d) is on main.

### The cards on J2's hook (not on agent/signs-a; J2 hands them)
| Branch | Sha | What | Label |
|---|---|---|---|
| agent/signs-a-cards | 8b9546f53021fbaa75f97e78151c7aa15a240cfb | main 36e6bd11 + the four cards; one tsc stop mended (a reader of Hazard.shape takes AnyShape) | MEASURED tsc clean, 10:32 PM MT |
| agent/signs-a-told | cb15fb010c109489aced6ad87a4f3ba0cdf0642e | J2's 030d306a + `told: true` on the acid pool and the bloom's cloud; six tests turned; owed.json by the sound's own tool (B094 falls) | MEASURED 11:05 to 11:09 PM MT: tests/sim/boss + owed.test.ts 158 files, 2,909 pass; 2 red that are red on 030d306a itself (beats.test.ts B643 of runner-la2.ts; marksman-la8.test.ts l.499) |
| agent/signs-a-told | 09d35ac88aba9cdbe96f1c921a26eb2b57c4843d | J2's c0ea47e6 (fast-forwarded) + `lands: true` on the pool's ring (J2's ask of 11:16 PM MT): the fan's lock counts the ring in its one check | MEASURED 11:18 to 11:22 PM MT: marksman-la3.test.ts 11 red before, 25 of 25 after; tests/sim/boss + tests/sound 166 files, 2,991 pass, 1 red (beats.test.ts B643, red on c0ea47e6 itself) |
agent/signs-a-told is a branch over J2's tree, made for J2's ask; it is not merged into a branch of mine that is handed in.

### Three cards more, LOCAL (never pushed: they read DV31's twelve names, which are not on main)
| Card | File | Sha (local) | MEASURED |
|---|---|---|---|
| Ice-Spike Box-In (LA5) | bombardier-la5.ts | 319943db | 19 tests pass, mutants caught |
| Chain Blast (LA4) | bombardier-la4.ts | 53a1128d | 20 tests pass, tsc clean, 11 generic mutants of 11 and the hand mutants caught |
| Wall-Shatter Ricochet (LA5) | marksman-la5.ts | d935889c | 17 tests pass, tsc clean, 13 generic mutants (3 lived, mended by tests or removal), hand mutants caught |
They run over a scratch stand-in of the data's twelve names (never committed). When DV31 is on main: the stand-in dropped, the three commits picked onto a branch of main alone, tests, sha to J2 and the lead.
PICKS (in the files, with the card's line). Chain Blast: the husk's hold is its stunUntil; a husk caught again keeps its clock; a ring taken off kills the helper with no pop; a husk the knight fells still bursts. Wall-Shatter Ricochet: an arrow that hit the knight strikes no wall; a spent shard flies no more; a shard is not stopped by the boss.
WAITS (asked of J2 for after hook 2): Ground with marks that share one hit (`group`) and a mark that flies its line (the Ricochet writes `group` and `shape` on its own hazards meanwhile); `staggers` asked during the kit's own blasted stand (a husk's burst under him then cannot flip him).
STILL TO BUILD: Sun-Mirror Flank (marksman-la4.ts). `ended` and `drops` (J2's doors after hook 2).

## SIGNS A, after the hand-in: the one number MEASURED (4.24 L, not 4.25), cards rev 2. Dec 3, 2026, 10:27 PM MT
Report alone; the code handed in for T37 is 727547d6 (head 0dede66c) and is not changed.

THE ONE NUMBER, CORRECTED: 4.24 L (4.2379), not 4.25. MEASURED 10:26 to 10:27 PM MT on agent/signs-a-cards 2cfad3b8 by
a scratch sweep through the role's maker (never committed; 81 fights, the last bulb landed 3.90 to 4.70 L
from her middle in steps of 0.01 L, the rider beyond the cloud on her line, she standing still, first loop):
earned at every distance to 4.23 L, at none from 4.24 L on. In each fight: cloud's end 192 ticks after
impact, the ball live 163 after impact (both with the first loop's 12), 29 ticks beside a live cloud, the
lane 7.000 L, its travel 132 ticks. My arithmetic below took 131: the role's ticks round 2.1875 s (131.25
ticks) up. So the front is 7 x 29 / 132 = 1.538 L and 0.8 + 1.538 + 1.9 = 4.238 L.

CARDS REV 2 (mailed to J2 and the lead, 10:26 PM MT): agent/signs-a-cards
2cfad3b80169a008094a13844c0fc5a265f8391f = main 36e6bd11 and the eight files, nothing else (MEASURED: 8 A in
git diff --name-status origin/main). agent/signs-a-mb f7e1326b holds main merged and the same four.
MEASURED on 2cfad3b8 (10:25 PM MT, tests/sim/boss and tests/sound/owed.test.ts, not a whole run): tsc clean;
150 files, 148 pass; 2,739 tests pass, 11 fail, 10 skipped, 9 todo; the 11 are roles-table.test.ts 6 and
roles-wired.test.ts 5, until J2's hook.
FACT 5 (MEASURED): over the landed main 5 tests of the Marksman's two cards were red: they read a line's end
off the hazard's told shape, and the told lane (role.ts, laneTold) now ends half a width short of the wall.
Fixed in the two tests alone (they read the shot's own line); no card's source changed.
The Roc's takeoff: J's cardOf in stoodFor is on agent/boss-37 89a39c5d (J, 10:21 PM MT, STATED); the takeoff
moves when that is on main.

## SIGNS A for T37: O678, O52, O677's rides, O820, and four of the eight new cards. Dec 3, 2026, 10:19 PM MT
Branch agent/signs-a, head this commit (the code is 727547d6), which holds main 36e6bd11 (T36's landing) merged (c8eb1f39), never rebased.
The cards are on their own branches (below): no file of the Marksman's or the Bombardier's is on agent/signs-a.

WHOLE RUN (MEASURED on 727547d6, niced, alone, tree clean, 9:57 to 10:18 PM MT): npm test exit 0, 775 files of 775; 11,691 tests passed, 1 expected fail, 52 skipped, 9 todo (11,753). npm run build exit 0. npm run mathcheck exit 0. The report alone follows it.

### The rows (OWED 40; the mapper closes rows, not I)
| Row | What | Sha | Label |
|---|---|---|---|
| O678 | The Gold-Thief's restart answers the role's word `skip` at the joint `opening`: no tick between the collapse's opening and the loop. Built as HIS RULING (BUILD-31, 5). | 15951d6d | MEASURED: its tests green in the whole run |
| O52 | The Mammoth's two tests of the rattle (THE LEAD'S PICK, mail 13, 1 (c)): a rattle at the loop's last crew beat; the missed beat's window does not pass. | 18f341bb | MEASURED, the same |
| O52 | The Reliquary on a fusion: Stormward Snares keeps the Snares' armed life and the relic lengthens it (BALANCE-weapons.md l.1239). | d229f438 | MEASURED, the same |
| O677 4 (e) | Rides of the Roc's downdraft, counts below. Nothing of code. | none | MEASURED 8:35 to 8:51 PM MT |
| O820 | B656 and Cut Loose's tell said on the tick the beat is laid, by the role's word `beatLaid` (J2's seam). PICKS 4 and 5 of the section below are gone. | 727547d6 | MEASURED: red first 2 of 51, then green; 6 of 6 hand mutants caught |
| O851 | The boss agent's row: my one-liners went to J. Nothing of mine owed. | none | STATED |
| O336 | The painter's measure (the lead, 8:30 PM MT). Nothing of code owed. | none | STATED |

O820, what waits: the Roc's takeoff (`Buck the Downdraft|tell`) stays as built. On the landed main `stoodFor`
(src/sim/boss/index.ts l.3145, J's) still finds the card by the kit's own word (`kit[it.next]`), not by the
role's `cardOf`, so the takeoff is not moved; it waits on J's half of the row (STATED, read on 36e6bd11).

O677 4 (e), the rides (MEASURED on d229f438 with roles.ts hooked by hand in a scratch tree, never committed;
60 rides, 60 clear, 0 thrown):
| Scene | Rides | Downdrafts | At bearing | Turned (max) | Not shown | Stalls (rides) | Nearest wall | Rings across a wall |
|---|---|---|---|---|---|---|---|---|
| Open Field LA4.7 | 20 | 54 | 52 | 2 (10.31 deg) | 0 | 10 (8) | none | none |
| Courtyard LA4.3 | 20 | 21 | 20 | 1 (10.31 deg) | 0 | 2 (2) | 3.20 L | 0 |
| Courtyard LA4.9 | 20 | 59 | 57 | 2 (30.94 deg) | 0 | 6 (6) | 1.13 L | 0 |
| Total | 60 | 134 | 129 | 5 | 0 | 18 (16) | | 0 |

PICKS kept from the senders' section: B644 (PICK 1), B152 (PICK 2), B190 (PICK 3), B239 (PICK 6).

### The Marksman's and the Bombardier's signatures of LA2 to LA5 (the lead's ruling of 8:26 PM MT)
Four of eight built, red first, one file a card, each test calling the maker itself. By the lead's word of
8:39 PM MT no file of them is listed alone: the sha goes to J2 and the lead, J2's hook rev holds it and adds
the hand in roles.ts and the two roles in the table's tests. I touched none of roles.ts, roles-table.test.ts,
roles-wired.test.ts, tests/sound/owed.json.
Branch agent/signs-a-mb 5987249d (on d229f438); the main-only branch J2 asked for (9:27 PM MT): agent/signs-a-cards bc829fb0 (four cherry-picks; its tests there NOT RUN at this stamp) = main 36e6bd11 and the eight files, nothing else.

| Card | File, maker, key | Tests | Mutants caught (generic + by hand) |
|---|---|---|---|
| Acid Backwash (LA3 l.57) | marksman-la3.ts, `acidBackwash()`, 'marksman.la3' | 24 | 17 of 17 + 8 of 8 |
| Backdraft Bloom (LA2 l.85) | bombardier-la2.ts, `backdraftBloom()`, 'bombardier.la2' | 21 | 8 of 9 (the live one a type guard, an equivalent) + 10 of 10 |
| Thorn Stakes (LA2 l.58) | marksman-la2.ts, `thornStakes()`, 'marksman.la2' | 18 | 19 of 19 + 13 of 13 |
| False Moorings (LA3 l.84) | bombardier-la3.ts, `falseMoorings()`, 'bombardier.la3' | 20 | 16 of 16 + 20 of 20 |
MEASURED on 5987249d (9:35 PM MT, tests/sim/boss alone, not a whole run): 143 files, 141 pass; 2,612 tests
pass, 11 fail, 10 skipped, 9 todo; tsc clean. The 11 are the red the lead named, until J2's hook:
roles-table.test.ts 6 and roles-wired.test.ts 5, each naming the four files handed to no role.
NOT BUILT, waiting on the data's twelve names (DV31, T38): Sun-Mirror Flank, Chain Blast (LA4),
Wall-Shatter Ricochet, Ice-Spike Box-In (LA5).

No hazard that hurts is laid as a box: pool, cloud and pocket rings are circles; the stakes are the field's
solid circles and no hazard.
M9, the ground marks: Acid Backwash 1 neutral ring + 1 Graze disk. Backdraft Bloom 1 neutral rim + 1 Graze
cloud. Thorn Stakes 3 neutral marks (2 sprouts, 1 vine), 2 solids. False Moorings up to 3 Heavy Landing
rings in a fight (one a pocket); its 3 inert rims and the trench are the signature's own state
(`mooringsOwn`), read by the painter, no mark of the role's.

PICKS (each at its line in the file, with the card's line):
- THE LEAD'S PICK (8:54 PM MT), both LA2's stakes and LA3's pool: the thing stands whole inside the ring, its
  centre one radius of its own in from the wall along the M1 line (`STAKE_CENTRE_IN`, `ACID_CENTRE_IN`, one
  test of the centre each). Reach: the pool reaches 1.20 L inside the wall by the two names (0.60 L twice),
  0.20 L past M3's 1 L. The opening is earned once through the role in a staged test; a ride: NOT RIDDEN.
  FACT (MEASURED): on a line that meets the wall aslant the disk's rim passes the wall a little (0.037 L in
  the test's scene); "whole inside" holds on a square line only.
- Acid Backwash: the ring on the fan's first line; no ring on a line shorter than the disk is across; the
  wall's first volley = its outer lines; "live" = live on the tick the wake locks; "through" = the wake's
  middle line within the disk's radius of its middle.
- Backdraft Bloom: the last ring = the card's last (a lob cut short has none); a Thrall's "contact" = the
  cloud reaches its hurt circle; the ball's leading part is its lane's width across and the card's leading
  length along. The cloud is laid when the blast's strike is over and ends cloud_life_s after the impact.
  FACT (MEASURED, 60 ticks a second, LA2): the cloud ends 180 ticks after impact; the lob's recovery 36, the
  rest 46 and the Roll's tell 60 leave the ball 29 ticks, about 1.55 L of travel: earnable only when the
  last bulb lands near her, not from the wall with the knight mid-ring. Nothing changed for it: THE CARD
  BINDS (the lead, 9:56 PM MT; l.87, l.89).
  THE ONE NUMBER (the lead's ask; CORRECTED above to 4.24 L, measured): the last ring's middle may lie at most 4.25 L from her middle at the
  Roll's lock, on the Roll's own line, for the opening still to be earned. COMPUTED from the data's names
  (the ticks are the measured ones above; no ride of it: NOT RIDDEN):
    cloud's end = impact + sporemother.cloud_life_s 3.0 s = 180 ticks at sim_step_hz 60;
    ball live at impact + Bo1 Strike 0.15 s (9) + Bo1 Recovery 0.6 s (36) + boss_rest_by_land_s[2] 0.764 s
      (46) + bombardier.roll.tell_s 1.0 s (60) = 151; ticks the ball rolls beside a live cloud = 180 - 151 = 29;
    ball's travel of the whole lane = Bo2 long_L 7 / (speed_run 0.8 x knight_ride_speed_L_s 4 = 3.2 L/s)
      = 2.1875 s = 131 ticks; its front after 29 ticks = 7 x 29 / 131 = 1.55 L from the lane's start;
    the lane starts at her front edge, enemy_boss_hurt_radius_L 0.8 L from her middle;
    the leading part reaches a cloud whose middle is within the ring's radius_L 1.4 + half the lane's
      wide_L 0.5 = 1.9 L of it;
    0.8 + 1.55 + 1.9 = 4.25 L. Off the line by y the last term is sqrt(1.9^2 - y^2). In a first loop the
    Roll's going live and the cloud's end both move by boss_first_loop_extra_tell_s (beat.ts l.682: the
    cloud's end is its going live plus its life): the same 29 ticks, the same 4.25 L (STATED, read).
- Thorn Stakes: the reserved lines = the fan's first and last; the vine a line of no width; offered only
  when the Burst follows and the stakes' life covers the fan's recovery, the land's rest and the Burst's
  first tell; the plain fan where the fan has fewer lines than stakes, two end points are nearer than a
  stake is across, or a line is too short; any shot of the Burst flown while the tether stands cuts, a shot
  that landed too; the cut is judged when the shot's flight is over.
- False Moorings: the trench joins the first two of the set (turned at random by one number of `boss.loop`);
  "touches" = the blast's ring reaches the pocket's own ring; where he stands open (any opening) when the
  trench's blast is over nothing is earned; a warning taken off before it vents (a Rise again) leaves its
  pocket inert.

WAITS (J2's doors, its answer of 8:59 PM MT; A1 is J's):
- `Ground.told` (A3): pool and cloud are laid with a tell of none, so in a first loop the role adds
  boss_first_loop_extra_tell_s before they go live, and runs a second way-out check (a knight standing
  inside gets no pool, no cloud).
- `lays` (A2): False Moorings hands the partner's warning at `lays`; the role does not ask it yet, so in a
  fight the trench earns nothing until the door is built (its test lays the answer by hand behind a check
  that the role did not ask). And a pocket's warning begins when the touching ring's strike is over, not at
  its impact.
- `ended` (A7): the stakes stand to their life's end over a Rise again.
- A1 (the frame's): no way-out check with a solid not yet raised (Thorn Stakes' "legal aiming and exit
  route"); False Moorings checks each warning alone, not "both warnings" together.

SOUND LINES (named to the sound agent, 9:32 PM MT): B086 (`sayBeat`, the fan's lock), B087, B094, B130, B556
(`sayMoment`, one place each); B134 and the pool's and the cloud's beats by the looking of beats.ts, the
hazard carrying the signature's name. No row for the Hydra's "pool fizz". FACT: B093's key is the Spore
Lob's every strike, not the last ring's alone.

## SIGNS A SENDERS (O704): the twelve signatures of lands 2 to 5 say their sounds. Dec 3, 2026, 6:17 PM MT
Code ca916014 (22 files: eleven signature files of mine and their tests), 4932ba27 (tests/sound/owed.json
alone, by the lead's word of 5:46 PM MT) and fd975b6e (the Roc's takeoff, two files), on ae6001a8, which holds main fc03d98d (T34's landing), merged,
never rebased. The seam is J's (src/sim/boss/beats.ts, on main): `sayBeat` for a signature's beat that lays
no hazard, `sayMoment` for a bossBeat moment, each cue named at one place of the folder.

WHAT WAS FOUND FIRST (MEASURED 5:25 PM MT on ae6001a8, a scratch test never committed: each of my twelve
bodies ridden through its role, standing, chasing, sweeping, killing; the attackBeat events listed):
- Five of J's six "tells with no hazard" already sound by the looking of beats.ts, the hazard carrying the
  signature's name: Bare-Wing Volley (B098), Broken Hunt Count (B100), Feeding Reach (B139), Committed
  Landing (B151), Interruptible Frost Breath (B230). Nothing is built for them. Platform Crew the same.
- One lays no hazard and has a line: the Gold-Thief's dig, `Sand-Plunge Collapse|tell` (B197). Built.
- Three more lay no hazard and have NO line in the data today (STATED, src/data/sound-triggers.json read):
  the Bell-Captain's toll (`Empty-Bank Clapper|tell`), the Sled-Robber's release ring (`Cut Loose|tell`)
  and the Roc's takeoff (`Buck the Downdraft|tell`; its cone is `class: null`). Said all the same (rule 2
  of the seam): they sound nothing until a row keys them.

BUILT (file l., the cue's words of game-plan/sound/cues.tsv, the tick):
| Cue | Where | Said |
|---|---|---|
| B489 | skylord-la2.ts l.157 | the tick the quills go live (the wing is settled there) |
| B644 | runner-la2.ts l.217 | the tick of the hit on the hinge (PICK 1) |
| B140 | skylord-la3.ts l.142 | the first tick of the Feeding Reach's strike |
| B141 | skylord-la3.ts l.151 | the tick the feeding opening starts; never when she smelt him |
| B152 | runner-la3.ts l.137 | the tick the end ring goes live (PICK 2) |
| toll, no line | warlord-la3.ts l.154 | sayBeat, the tick the toll is told; liveAt its tell's end |
| B146 | warlord-la3.ts l.217 | the tick the hit on the clapper counts |
| takeoff, no line | skylord-la4.ts l.178 | sayBeat, the tick the takeoff is laid, cone or no cone; liveAt the tick the wingbeats begin |
| B184 | skylord-la4.ts l.228 | the tick the takeoff breaks and the Stall opens |
| B190 | warlord-la4.ts l.227 | once an Outrider, the first tick the Khan is moved with it fallen (PICK 3) |
| B197 | runner-la4.ts l.201 | sayBeat, the dig's first tick; liveAt the dig's end |
| B198 | runner-la4.ts l.246 | the tick the dig collapses |
| B656 | runner-la4.ts l.234 | one tick after it goes under (PICK 4) |
| B199 | runner-la4.ts l.236 | the first tick of the breach's strike |
| ring, no line | runner-la5.ts l.158 | sayBeat, one tick after the ring shows (PICK 5); liveAt the ring's end |
| B239 | runner-la5.ts l.169 | the tick the ring ends and the traces part (PICK 6) |
| B231 | skylord-la5.ts l.124 | the first tick of the breath's strike |
| B232 | skylord-la5.ts l.147 | the tick of the blow that cuts the breath |
| B236 | warlord-la5.ts l.172 | the tick the javelins go live |
| B237 | warlord-la5.ts l.200 | the tick of the blow that rattles the platform |
Sixteen moments, four tells (one with a line, B197). warlord-la2.ts is untouched (its tell sounds by the looking; no bossBeat line).
One new field of state: `parted` in the Outrider Fork's own bag (warlord-la4.ts), the Outriders whose chime
is said. No number of the game is typed; no seam of the role is new; no role file is touched.

PICKS (each a comment at its line, with the plan's file and line and how to undo it):
1. B644 (cues.tsv l.946 "start of the 1.5 s opening"): said on the hit's tick; the role may hold an earned
   opening to the end of the beat under way, and this file knows the hit's tick alone.
2. B152 (cues.tsv l.464 "landing or hit"): once, as it lands, hit or miss; a landing with no ring says nothing.
3. B190 (boss-cards/LA4-scorched-wastes.md l.157): in the window or after it (the ribbon is the Outrider's,
   the window the opening's, l.158); an Outrider of a fork a later call replaced says nothing.
4. B656 (cues.tsv l.958): the role may refuse a dive with no way out and tells no signature that a beat was
   laid, so it is said on the dive's first stepped tick: ONE TICK LATE.
5. The release ring's tell (boss-cards/LA5-frostpeak-pass.md l.159): the same cause: ONE TICK LATE.
6. B239 (cues.tsv l.551, "two moments"): the one shot at the slash is said; the panting loop is no bossBeat
   moment and has no line of its own.

NOT BUILT, AND WHY:
- B183 (cues.tsv l.495, the Roc's downdraft boom): its line is `Rookery Call|recovery`, the role's, and it
  sounds today (MEASURED, the plain Roc, first loop: said at tick 741, the ring's end; my downdraft beat is
  laid at 777, after the role's S3 recovery). I say nothing there: it would sound twice. The takeoff stands
  36 ticks after its boom: asked of J2 as a joint at the call's strike end (LA4 l.124, l.128). The
  takeoff's own beat is said (the table), under its own name, which no line keys: no second boom.
- B145 (cues.tsv l.457, "tell of the signature Empty-Bank Clapper") is keyed `Rallying Roar|tell` in
  src/data/sound-triggers.json: it sounds at W2's tell, not at the toll. B643 (l.945, "last beat of the
  linked R1 tell") is keyed `Caltrop Spill|tell`: it sounds at every R1's first tick. Both STATED (the data
  read); the data is not mine: for the data agent through the lead.

TESTS: 34 new tests in eleven files of tests/sim/boss (skylord-la2 2, -la3 2, -la4 4, -la5 4; warlord-la3 3,
-la4 3, -la5 3; runner-la2 2, -la3 3, -la4 5, -la5 3). No cue id is typed in a test: the moment is found by
the plan's words (`momentOf`), the tick is read from the state.
- RED BEFORE (MEASURED, the source held in a stash, the tests in the tree): every new describe red, each
  red test on its positive line ("expected [] to deeply equal [tick]", "to have a length of 1"). Counted in
  the six files of lands 4 and 5: 14 red of the 18 new; the takeoff's 2 of 2 (before fd975b6e's source).
  The five files of lands 2 and 3 were red the same way earlier today; their count was not kept. The
  tests that hold only a "says nothing" line are green before, as they must be: the mutants hold them.
  With the source back four tests were red by MY FAULT IN THE TEST (the "not yet said" line read after
  the tick it is said on): mended in the test, no source changed. Two more tests came after the mutants
  (below): red by mutant, not by stash.
- MUTANTS, by hand, of the new lines alone (a sender left out, said every tick, a tick late, in the wrong
  part, before its rule, one cue for another, the tell's class, place and liveAt): 69. First run 66 caught,
  3 lived (B231 of any beat; B236 of any beat; B236 on every strike tick: the fixtures hold one signature,
  and the crew's strike is one tick). Two tests at the seam added; the 3 run again with their kin: 6 of 6
  caught. So 69 of 69; and 8 of 8 of the takeoff's line (fd975b6e): 77 of 77. The old mutants of the eleven files (a number for another, a rule off): 143, 140
  caught; the 3 that live swap two names of one value (5 and 5, 2.0 and 2.0, 1.5 and 1.5), as before.
- tests/sim/boss/beats.test.ts (each cue named once, each a moment of the data) passes with the 16.

THE OWED LIST (tests/sound/owed.json, the sound agent's; lowered by `SOUND_OWED_WRITE=1 npx vitest run
tests/sound/owed.test.ts`, its own commit 4932ba27, by the lead's word of 5:46 PM MT). MEASURED: red on my
tree before ("is asked for now", ten lines); 140 lines become 130, 54 bosses 53 (the Mosquito Queen's list
is empty and gone); out: B489, B140, B141, B152, B197, B198, B199, B656, B236, B231; no line added, no
other line moved, the note the same (the two files read and held line against line).
Seven of my sixteen moments stay in the list: B644, B146, B184, B190, B232, B237, B239. MEASURED: the
sound's rides do not ask for them; each is said in my own test through the role. Why the rides do not
reach them is UNKNOWN (not measured); by the cards each needs an act of the knight.

WHOLE RUN: MEASURED on fd975b6e (ae6001a8, which holds main fc03d98d, and the three commits of this rev;
the tree clean), niced, nothing beside it, 5:58 to 6:17 PM MT:
- npm test exit 0: 707 files, 707 passed, 0 failed; 10,886 tests passed, 0 failed, 1 expected fail,
  47 skipped, 10 todo (10,944 in all); 1,083.04 s.
- npm run build exit 0: "dist/ holds 3338 files, 93544832 bytes". npm run mathcheck exit 0.
- Against the lead's count on main fc03d98d (STATED, his mail of 5:19 PM MT: 10,832 passed, 46 skipped, 13
  todo; 10,892 in all): 52 tests more, which are this rev's 34 and O52's 18 (0466485a, in t35, not on
  fc03d98d); 3 todo fewer (O52's). One more is skipped here than there: UNKNOWN why, not measured;
  tests/ui/carry.test.ts skips 2 in my partial clone, by what the clone holds (its own words).
- `npx tsc --noEmit -p .`: no output. A first whole run on 4932ba27 was stopped by me at 5:57 PM MT,
  unfinished and never counted, to build the takeoff's line before the hand-in.

ASKED OF J2 (one mail): (a) a joint at the Roc's call's strike end; (b) a word of the role on the tick a
beat is laid, which takes the one tick off PICKS 4 and 5.
WAITING, not mine to end: `Beat.skip` on main (then `restart` of runner-la4.ts answers it at the joint
`opening`, test first); the manager's ruling on the Mammoth (BUILD-32 2 (c)), its two tests; the riders'
cure of LA4.9 seed 8, then my ride again; the fusions' proof only if the manager names a row.

## SIGNS A O52: the Reliquary's three proofs in play; the Origin line's citation. Dec 3, 2026, 4:20 PM MT
Code 05b2b7b8 (two files), merged with main f7c9f80a (T33D's landing) as ec2a15b0. Ordered by the lead, 2:51 and 2:52 PM MT.

WHAT (tests/sim/cards/relics.test.ts, `relic_reliquary`): the three `it.todo` of OWED O52 are tests now.
The plan's table (BALANCE-weapons.md l.1218, the column "Duration (Reliquary)") marks three weapons: Iron
Snares "armed life", Rune Stones "stone life", Plague Mire "pool life". Each is ridden with the relic given
as a card gives it (cards.grant), at no rank and at every rank of the relic's row, the weapon alone at its
first rank, the knight still, step 7 alone; the life is read in play, from state.shapes: the ticks the
weapon's first shape stands in the phase its life is (a snare `armed`, a stone and a pool `live`). Expected,
none typed: the row's seconds (`w_snares_armed_s`, `w_runestones_life_s`, `w_mire_life_s` at the first rank)
times min(`weapon_duration_mult_cap`, 1 + the relic's row at the rank), to the tick (BALANCE-build.md l.37,
l.47). A second test a weapon: each rank's life is longer than the rank's before it. The list test now
fails where the plan marks a weapon this file reads no life of, or the file reads one the plan does not mark.
The file: 123 tests, 0 todo (before: 105, 102 passed and 3 todo, MEASURED by the file of eabd878a run in the scratch tree).

NO RULES CODE CHANGED: the three weapons' files (the weapons agent's) already read build.derived.durationMult.
So the tests were not red before on the tree as it stands; THE RED CONTROL is seven mutants of the weapons'
files in a scratch tree (never committed), each run alone against relics.test.ts, MEASURED 2:55 PM MT:
7 of 7 red, and the clean tree 123 passed before and after.
- iron_snares.ts, rune_stones.ts, plague_mire.ts: the life without `* f.d.durationMult`: red, each.
- stats.ts: durationMult without the relic: red.
- iron_snares.ts: the life run from the drop and not from the arming: red. plague_mire.ts `age > p.life`
  and rune_stones.ts `f.now > s.until` (one tick more): red, each.

THE CITATION (src/sim/boss/skylord-la5.ts l.75, a comment's words; BUILD-32 1 (c), J's line and the lead's):
"Origin" is ENEMIES-bosses.md l.153; l.152 is "Lock". Read: both lines. No code changed.

OWED rev 15, my rows, as they stand on this tree (MEASURED by `rg` and by the folders' run):
- O52: built here. O54 and O53: tests/sim/cards and tests/sim/chests run 17 files, 415 passed, none skipped:
  the 40 that waited on the registry all run, and no weapon of the pool is without a file.
- O56: done since 4f5caaaf (on main): `payUnopened` no longer calls `cards.gainXp(..., 'clear')`;
  src/sim/field/index.ts l.731 calls `cards.atClear`.
NOT DONE: the fusions that take a parent's duration (BALANCE-weapons.md l.1239, "Stormward Snares as
Snares") have no proof with the relic in this file: the plan's table has no row of them, and the todo named
the three alone. The Mammoth's two tests wait on the manager (BUILD-32 2 (c)).

MEASURED: one whole run, niced, alone, 4:02 to 4:20 PM MT, on a scratch never pushed, 04666c3e, whose
parents are ec2a15b0 (this branch: main f7c9f80a merged, never rebased) and trial/t34 5e001e6f (the lead's word
of 3:40 PM MT: a run owed for the trial after t34 is run on t34's tip and the rev; the scratch differs from
5e001e6f by this rev's two files and this report). npm test exit 0: 707 files, 707 passed, 0 failed; 10,852
tests passed, 0 failed, 1 expected fail (not mine), 47 skipped, 10 todo. npm run build exit 0 (3,338 files,
93,543,785 bytes). npm run mathcheck exit 0.
A FIRST RUN ON THE SAME SCRATCH WAS RED, MY SCRATCH'S FAULT (3:43 to 4:01 PM MT): 9 files of tests/bots
failed at their load, "ENOENT ... research/round8/model/balance_model_corrected_output.txt": the scratch's
sparse checkout left that one file out (this worktree's holds it). 698 files passed, 10,702 tests passed,
none failed. The file checked out, the whole run was made again: the green one above.
NOT RUN WHOLE: ec2a15b0 by itself (a run on main f7c9f80a and the rev was begun at 3:37 PM MT and stopped
by me at 3:42 PM MT when the lead's word named t34's tip). On ec2a15b0's tree before the merge of main:
tsc 0; tests/sim/cards, tests/sim/chests and skylord-la5.test: 18 files, 432 passed (MEASURED 2:56 PM MT).
The mutation check was not run again after the merges: the weapons' three files and stats.ts are
byte-equal on 05b2b7b8 and on the scratch (MEASURED by git diff, below).

THE WALLED COURTYARD AGAIN, ON J2's d220caab (asked by J2 and the lead, 3:16 PM MT; mailed to both 3:37 PM MT).
MEASURED 3:17 to 3:36 PM MT: the kept-alive rider, window wide, seeds 0 to 19, LA4.3 and LA4.9; a scratch
never pushed: the 2:30 PM tree with `agent/boss-2` d220caab merged, roles.ts wired by hand, skylord.ts
`cmp` equal to d220caab's, my two LA4 files rev 2's.
- The Roc's middle outside state.field.bounds on the beat's first tick: 0 of 77 downdrafts (before: 14 of
  80, the farthest 1.96 L beyond). The nearest now: 0.14 L inside a wall (LA4.9 seed 11, tick 13,365); 15 of
  the 77 less than 1 L inside, measured square to the nearest wall and not along the lane.
- LA4.3: 20 rides, 20 cleared; 23 downdrafts (before 23): 23 at the rider's bearing, 0 turned, 0 not shown;
  1 Stall. LA4.9: 20 rides, 19 cleared, 1 threw (seed 8, as before); 54 downdrafts (before 57): 54 at his
  bearing, 0 turned, 0 not shown; 8 Stalls in 8 rides (before 7).
A CLASH, said to J2 and the lead: d220caab's part (b) edits my two files (src/sim/boss/skylord-la4.ts and its
test) on main's text; with rev 2 both conflict (MEASURED by the merge), and (b)'s test expects no downdraft
at a map's wall, the PICK the manager overturned in BUILD-31 4 (c). (b) was NOT ridden: the scratch holds
rev 2's two files. With (a) alone over rev 2, MEASURED: tsc 0; skylord.test, skylord-la4.test and
skylord-map-wall.test 3 files, 48 passed. Asked of J2: (b) out, (a) kept.
MY FAULT: the rides were started twice (a command I took for dead had gone on); two sets ran side by side
for 13 minutes, one part's file was lost and ridden again 3:33 to 3:36 PM MT. The counts are of 40 whole rides.

## SIGNS A, BUILD-31 item 4 (e): the Walled Courtyard's counts on rev 2. Dec 3, 2026, 2:41 PM MT
(b11fa5dd stamped this section 2:42 PM MT while the clock read 2:41:15: the stamp was typed before the clock
was read, a fault of mine; mended here.)
A report alone: the code is c2e9dee2 as handed in (4278b784); nothing of src/ or tests/ changed, no run owed.

MEASURED 2:30 to 2:40 PM MT (the riders' own ride, bots/levels-ride.ts, the kept-alive rider, window wide,
seeds 0 to 19 of LA4.3 and of LA4.9; the scratch tree of the section below with rev 2's skylord-la4.ts,
`cmp` equal to c2e9dee2's; never committed). The rider `expected` was not ridden.
- Walled Courtyard, LA4.3: 20 rides, 20 cleared; 23 downdrafts: 23 at the rider's bearing, 0 turned, 0 not
  shown; 1 Stall, in 1 of the 20 rides.
- Walled Courtyard, LA4.9: 20 rides, 19 cleared, 1 threw (seed 8, the Warlord's fight, as below); 57
  downdrafts: 57 at the rider's bearing, 0 turned, 0 not shown; 7 Stalls, in 7 of the 20 rides.
- Both: 80 downdrafts, 80 at his bearing, 0 turned, 0 not shown; 8 Stalls in 8 of 40 rides. The same counts
  as before the mend: in these rides the mend changed no downdraft.
- With the Open Field's (below): 143 downdrafts in 60 rides: 142 at his bearing, 1 turned (30.94 degrees), 0
  not shown; 14 Stalls, in 14 of the 60 rides.
- Why none turned on the courtyard (read from the same rides): the ring lay across a wall of the map at 47
  of the 80 downdrafts (LA4.3 6 of 23, LA4.9 41 of 57), but the rider is inside the walls and the cone goes
  toward him, so the wall is behind him; it fails l.131 only where he stands between the chest and a wall
  nearer than `greatroc.gust_clear_L`, which no ride did.

A FINDING, not mine to mend (the Skylord's role, J2's): at 14 of those 80 downdrafts the Roc's middle stood
OUTSIDE state.field.bounds on the beat's first tick: LA4.3 1 (seed 17, 1.96 L beyond the wall), LA4.9 13 in
8 rides (the farthest 1.92 L beyond). The cone is then laid from a chest outside the map's wall, inward
across it. Whether the Great Roc may stand beyond a courtyard's wall after its cry is UNKNOWN to me (it
flies); `toFirstWall` counts no wall the aim runs away from, so such a cone is shown whole.

## SIGNS A LA4 3 rev 2: the Roc's cone and a wall of the map; the counts of BUILD-31 item 4 (e). Dec 3, 2026, 2:31 PM MT
Branch agent/signs-a (agent/cards-chests is the same history, one report), code rev c2e9dee2 on top of LA4 3
9e5969e1 (code 4d8ad3cc): holds main 470a8a74, merged, never rebased. It takes LA4 3's place on t34's list
(the lead's ruling of 2:09 PM MT: 9e5969e1 held until this rev is handed in with its whole run).

THE GAP, mine, found reading the code for the courtyard's counts: 4d8ad3cc's clear approach of LA4 l.131
("never aims the Sand Downdraft straight into a wall or pillar with less than 2.0 L of clear approach") asked
the ring's wall and the solids, and not a wall of the map. The ring locks at the knight's place
(src/sim/boss/index.ts, `lockSpot`), so on a Walled Courtyard it can lie across the map's wall
(state.field.bounds, contract 3, S3), and there the cone could be aimed into that wall from nearer than
`greatroc.gust_clear_L`.

What changed (two files, mine):
- src/sim/boss/skylord-la4.ts `chestAt`: the role's own `toFirstWall(state.field.bounds ?? null, fight.ring,
  chest, face)` (role.ts l.395, J2's, unchanged) in place of `toRingWall`. With no wall of a map it is the
  length to the ring's wall, bit for bit (role.ts's own word), so an Open Field plays as before.
- tests/sim/boss/skylord-la4.test.ts 18 tests to 19: "nor into a wall of the map (LA4 l.131 'a wall'; a Walled
  Courtyard's wall where the ring lies across it): ...": the map's wall set a hair nearer the chest than
  `greatroc.gust_clear_L`, the ring's wall clear on every bearing: the cone turns; a hair farther: it blows
  straight at him. The test's own geometry (`clearAt`) reads the map's walls too.

The red control is what was built before (MEASURED 2:07 PM MT: the new test on 4d8ad3cc's code): 1 failed |
18 passed (19), "expected -0.18 to be close to +0": the cone blew at the rider, into the map's wall.

MEASURED:
- On c2e9dee2 (this rev is c2e9dee2 and this report): `npx tsc --noEmit -p .` exit 0; the two files 42 of 42
  (2:07 PM MT); the twelve tests/sim/boss/skylord* files 220 passed, 2 todo (2:08 PM MT).
- One whole run on c2e9dee2, niced, nothing beside it, 2:11 to 2:30 PM MT: npm test exit 0: 620 files, 620
  passed, 0 failed; 9,512 tests passed, 0 failed, 1 expected fail (not mine), 47 skipped, 13 todo. npm run
  build exit 0 (2,911 files, 77,475,610 bytes); npm run mathcheck exit 0.
- Mutation: by hand, the one line back to the ring's wall alone is the red control above (1 red). The
  script and the other hand mutants were run on 4d8ad3cc (the section below) and not again: the line they
  did not reach is this one.

PICKS: none new, none gone; 18 in the two files as before. The PICK of `chestAt` ("straight into" has no
measure: the middle line) now says "the first wall": l.131 says "a wall" and names neither the ring's nor
the map's.

4 (e), THE COUNTS (MEASURED; the riders' own ride, bots/levels-ride.ts, the kept-alive rider, window wide,
seeds 0 to 19 of each level; a scratch tree, never committed: main 470a8a74 + my Clapper + the riders'
9967ae66 + src/sim/boss/roles.ts wired by hand to `skylord(frame, [stoneOnStone(), buckTheDowndraft()])`
with the two seams told to a counting command of mine in out/work/). A downdraft is one answer of the seam
`beat`; "turned" is the bag's `turn` not 0; a Stall is one answer of `beatTick`.
- Open Field, LA4.7, on 4d8ad3cc's files (1:16 to 2:11 PM MT; with no map wall rev 2 plays the same): 20
  rides, 20 cleared; 63 downdrafts: 62 at the rider's bearing, 1 turned (30.94 degrees: three steps of the
  search; seed 10, tick 17,654), 0 not shown; 6 Stalls, in 6 of the 20 rides.
- Walled Courtyard, LA4.3 and LA4.9, on rev 2's files: the 40 rides started at 2:30 PM MT; their counts go
  to the lead by mail and into this report's next section. NOT MEASURED yet.
- Before the mend, on 4d8ad3cc's files (1:16 to 2:11 PM MT), the courtyard counted: LA4.3 20 rides, 20
  cleared, 23 downdrafts, 23 at his bearing, 0 turned, 0 not shown, 1 Stall; LA4.9 20 rides, 19 cleared, 1
  threw, 57 downdrafts, 57 at his bearing, 0 turned, 0 not shown, 7 Stalls in 7 rides.
- The riders agent's UNKNOWN of 12:50 PM MT, answered by reading (STATED): the rules do hold the courtyard's
  walls: src/sim/field/maps.ts `wallsOf` and `boundsOf` (`courtyard_size_L`), written to state.field.bounds.

THE THROW of LA4.9 seed 8 (MEASURED 2:02 and 2:05 PM MT): with the stock table the same seed clears, 3 of 3
fights killed. With the downdraft wired the Roc is killed (fights 0 and 1 killed; 2 downdrafts) and the
level's LAST fight never ends: a Warlord by the plain kit (cards W1, W2, W4; no signature of mine wired
there), its body at (-4.24, 9.04) on all 36 samples from tick 42,000 to 147,000, the rider about 9 L from
it and never below 61 health, the Warlord's health 9,099 to 6,245 in those 105,000 ticks: the ride's guard
of 288,000 steps (bots/play.ts l.155) comes first. The downdraft only changed the ride's course before it.
Whose it is: UNKNOWN to me; the lead asked the riders agent and J2 (2:09 PM MT); the riders agent has my
lines and command (2:12 PM MT).

STANDING, from others' mails:
- J2, 2:14 PM MT: the Thief's one tick goes with a word 'skip' the seam `beat` may answer at a joint
  (beat.ts, his next rev); `restart` answers it then. Not built: the beat of no seconds stands until his sha.
- J (the first boss agent), 1:42 PM MT: beats.ts (2cbabb62) is built and not on main; mine after it lands:
  the signature tells with no hazard (B098, B100, B139, B151, B197, B230) and the bossBeat moments of the
  Skylord's, Warlord's and Runner's signatures of lands 2 to 5.
- The lead, 2:00 PM MT: the roles' table is J's to wire; my twelve export names were mailed to him at 2:02 PM MT.

FAULT, mine: the gap above rode in a rev I had handed in (9e5969e1) for 12 minutes before I said so.

## SIGNS A LA4 3: BUILD-31 items 4 and 5 (the Roc's turned cone and whole takeoff; the Thief's one opening). Dec 3, 2026, 1:56 PM MT
Branch agent/signs-a (agent/cards-chests is the same history, one report), code rev 4d8ad3cc, on top of the
Clapper's rev 0e81266a: holds main 470a8a74 (T32's landing), merged, never rebased.

The rulings, built as HIS RULING and not as picks (the manager's BUILD-31 of 12:23 PM MT, as the lead's mail of
12:29 PM MT quotes it; I did not read the manager's mail itself, its file is not on my machine):
- 4 (c): "where the rider's bearing fails LA4 l.131 the Roc turns to the bearing nearest his that has the
  clear approach, locked and shown as today; the step of the search is yours, logged as a PICK; no cone only
  where no bearing is clear".
- 4 (d): "with no cone the takeoff stays whole (two wingbeats over 1.2 s, B183)".
- 5 (d): "after a collapse ONE opening of goldthief.collapse_open_s, then the loop restarts".

What changed (four files, all mine; no file of the roles touched, no ask of J2):
- src/sim/boss/skylord-la4.ts. `chestAt`: the clear approach of l.131 at a bearing (the ring wall no nearer
  than `greatroc.gust_clear_L` along the middle line from the chest, no solid on it that far), as before.
  `turnOf`: the rider's bearing first, then a step at a time to either side up to half a turn; the first
  bearing with the clear approach is the cone's, locked and shown as before (one neutral sector, the beat's
  face). Where none is clear `beat` answers the same beat with no mark: recovery `greatroc.gust_s`, no tell,
  no strike, not open (before: null, and the wingbeats were not played). `beatTick` answers no Stall while no
  cone is shown. The bag holds two new words for the counts of 4 (e): `shown`, and `turn` (radians from the
  rider's bearing, 0 when not turned).
- src/sim/boss/runner-la4.ts. `restart`: asked at the role's joint `opening` after a collapse of this loop, it
  answers a beat played instead of the loop's opening, with no mark, no opening and no seconds; the role
  restarts the loop at its end. The collapse's BeatEnd is as it was (`goldthief.collapse_open_s`,
  `goldthief.collapse.coins`, R3 passed).
- tests/sim/boss/skylord-la4.test.ts 12 tests to 18; tests/sim/boss/runner-la4.test.ts 21 to 23.

The red control of each mend is what was built before (MEASURED 12:39 to 12:41 PM MT: the new tests run on
the old code of the two files, tree cec89881):
- Item 4: 9 of 17 red. (c): "never aimed into the wall ...: the Roc turns to the bearing nearest his" (the
  beat was null), "nor into a pillar ...: it turns off it" (null), "of two bearings as near, the other ..."
  (null), and through the role "a pillar on the rider's bearing at the cry's end: the cone is shown turned
  off it, and the rider who comes up the turned cone stalls it" (no beat, the rest followed the cry). (d):
  "no cone only where no bearing is clear, and then the takeoff stays whole" (null), "a downdraft after one
  with no cone is shown again" (null), and through the role "no bearing clear at the cry's end: no cone, and
  the takeoff plays whole" (no beat, the rest followed). The other 2 were red for the bag's two new words
  alone. The 18th test ("it turns as far as half a turn") was written after the code.
- Item 5: 3 of 23 red. The seam: "after a collapse ONE opening, the collapse's ...: at the loop's opening it
  answers a beat played instead, of no mark and no seconds, in a first loop too" (null), "the loop's own
  opening stands where the dig was not collapsed, and in a loop that did not dig" (null where a beat is due).
  Through the role: "collapsed: ... ONE opening of goldthief.collapse_open_s, no opening of the loop after
  it, and the loop restarts" (the loop's opening of `runner.opening_s` followed the collapse's).

Every number by its name in the data: `greatroc.gust_clear_L`, `greatroc.gust_s`, `greatroc.gust_len_L`,
`greatroc.gust_cone_deg`, `greatroc.gust_close_L`, `greatroc.stall_open_s`, `rider_body_radius_L`;
`goldthief.collapse_open_s`, `goldthief.collapse.coins`, `runner.opening_s` and
`boss_first_loop_extra_tell_s` (the two last in the tests alone). No number of the game is typed in the two
files or their tests; the tests' expected turn is worked from the two names of the step.

MEASURED:
- On 4d8ad3cc (this rev is 4d8ad3cc and this report): `npx tsc --noEmit -p .` exit 0;
  tests/sim/boss/skylord-la4.test.ts 18 passed, tests/sim/boss/runner-la4.test.ts 23 passed (1:14 PM MT);
  before the commit, on the same tree, all of tests/sim/boss: 121 files, 2,154 passed, 0 failed, 10 skipped,
  9 todo (1:11 PM MT).
- One whole run on 4d8ad3cc, niced, nothing beside it, 1:36 to 1:55 PM MT: npm test exit 0: 620 files, 620
  passed, 0 failed; 9,511 tests passed, 0 failed, 1 expected fail (not mine), 47 skipped, 13 todo. npm run
  build exit 0 (2,911 files, 77,475,610 bytes); npm run mathcheck exit 0. (The run before it was red: FAULTS.)
- Mutation (1:11 to 1:14 PM MT, on the two files as committed in 4d8ad3cc): the script, 35 mutants, 33 caught;
  the 2 that live are swaps of two names of one value (`greatroc.stall_open_s` for `greatroc.gust_clear_L`;
  `goldthief.collapse.coins` for `goldthief.wake_L`), each doubled by hand at 12:45 PM MT: caught. By hand,
  the Roc 18, caught 17: the one that lives is the same code written another way (`chestAt(his) ??
  aim.chest`). By hand, the Thief 8 of 8 (the joint's answer gone; the first loop's tell left in; each half
  of `restart`'s condition; `instead` false; an opening given to the beat; a recovery given to it; the coins
  doubled).

PICKS: 18 in the two files (11 the Roc, 7 the Thief). New in this rev, 4:
1. src/sim/boss/skylord-la4.ts `turnOf` (BUILD-31 item 4 (c) "the step of the search is yours"; LA4 l.131):
   the step is the angle the rider's half width fills at the clear approach's end,
   `rider_body_radius_L` / `greatroc.gust_clear_L` radians, so that no approach he could ride up lies between
   two bearings tried; the search goes to half a turn either side. To undo: one line, the step's two names.
2. `turnOf` (item 4 (c) "the bearing nearest his"; l.131): of two bearings as near, one to each side, the one
   counted first, toward the greater angle. To undo: the order of two words in one line.
3. `beat` (LA4 l.128; item 4 (d) names no facing): with no cone the Roc faces as it stands. To undo: one word.
4. src/sim/boss/runner-la4.ts `restart` (ENEMIES-bosses.md l.146): the beat in the opening's place warns of
   nothing, so the first loop's longer tell is taken out of it; its name is '', the role's word of a stand.
Gone, 2, each replaced by HIS RULING: "with no clear approach there is no downdraft" (LA4 l.131); "after the
collapse's own opening the loop's opening follows" (LA4 l.187, l.192).
Standing, 14, as mailed before: the Roc 8 (the joint after S3, the cry's own recovery not cut: the lead put
LA4 l.124 to the manager at 12:37 PM MT; the wingbeats as the beat's recovery; the direction and the chest;
the middle line as the measure of l.131; every solid of solidsOf; "from outside the 3 L ring"; "straight
up"), the Thief 6 (the wake's line; the fill as the dive's last part; the first loop's time to the fill; the
dig as the beat's tell; the rest right before R3; the rider's middle in the swirl).

KNOWN, said to the lead:
- The Thief's loop restarts one sim tick after the collapse's opening ends: the role steps a beat on the
  tick after it is laid (beat.ts, `step`). The opening itself is `goldthief.collapse_open_s` whole, from the
  tick of the collapse. A word of the role's on the collapse's end (BeatEnd) would take the tick away: J2's.
- In a first loop the role adds `boss_first_loop_extra_tell_s` to every beat, so the takeoff with no cone
  lasts that much longer there, as the downdraft with a cone does (standing, said to the roles' owner).
- STATED (main 470a8a74, src/sim/boss/roles.ts l.30 to l.32): the game builds the Skylord with land 1's signature
  alone, and the Runner and the Warlord likewise. A ride of the game plays the Roc and the Thief by the
  plain kit: nothing of this rev is played there until the roles' table names the signatures (not my file).
- STATED: no middle-boss role sends an attackBeat; B183's trigger (`enemy_la4_great_roc|Rookery Call|recovery`)
  is sent by nothing in src/sim for the Roc. The lead asked the sound agent (12:37 PM MT).

- J's seam for the beats' events (mail of 12:56 PM MT): src/sim/boss/beats.ts is the one sender; a
  signature's hazard is to carry `attack` = the signature's name, and a beat with no hazard is said through
  `sayBeat`. Nothing of it is built here: nobody calls it before beats.ts is on main (J's word, the lead's
  word). So B183 does not sound for the Roc in this rev, cone or no cone (the sound agent's measure in the
  lead's mail of 12:48 PM MT). OWED by me after beats.ts lands: the cone's `attack`, the takeoff's beat.

4 (e), THE COUNTS SO FAR (MEASURED 1:16 to 1:35 PM MT; 15 rides of the 60, the other 45 are riding now and
their counts go to the lead by mail and into this report's next section):
- The tree: a scratch tree, never committed: 4d8ad3cc's two files, the riders' rev 9967ae66 merged (their
  word: before it the rider gives way to harmless marks), and src/sim/boss/roles.ts wired by hand to
  `skylord(frame, [stoneOnStone(), buckTheDowndraft()])`, the two seams told to a counting command of mine
  (out/work/, ignored). The rides are the riders' own (bots/levels-ride.ts, the rider kept alive, window
  wide), seeds 0, 4, 8, 12 and 16 of each level. The map of each ride is read from src/sim/field/maps.ts.
- Open Field, LA4.7: 5 rides, 5 cleared; 14 downdrafts: 14 at the rider's bearing, 0 turned, 0 not shown;
  0 Stalls.
- Walled Courtyard, LA4.3: 5 rides, 5 cleared; 5 downdrafts: 5 at the rider's bearing, 0 turned, 0 not
  shown; 0 Stalls.
- Walled Courtyard, LA4.9: 5 rides, 4 cleared, 1 threw (seed 8: "the run reached no end in 288000 calls of
  step() (wave clock 600 s, phase live)"); 14 downdrafts: 14 at the rider's bearing, 0 turned, 0 not
  shown; 1 Stall, in 1 ride.
- UNKNOWN: whether the throw of LA4.9 seed 8 is the signature's doing or happens with the plain kit too; I
  ride that seed with the stock roles.ts after the 45.
- UNKNOWN (the riders agent's word): whether today's rules build the courtyard's walls at LA4.3 and LA4.9.

FAULTS, mine:
- A first whole run on 4d8ad3cc (1:14 to 1:35 PM MT) was red: 1 failed of 9,572, tests/world/kit/
  ui_kit.contrast.test.ts, "Test timed out in 5000ms", a test not mine. I had a ride of 4 (e) going beside
  it on the same machine, which I should not have. Alone the file passes (6 of 6, 1:35 PM MT); the whole run
  was run again with nothing beside it, and that one is the measure above.
- My mail to /root/riders_builder was stamped 12:47 PM MT when the clock read 12:45:58: the stamp was not
  read from the clock.

## SIGNS A, the Clapper's size: addendum 012, rule 2. Dec 3, 2026, 1:09 PM MT
Branch agent/signs-a (agent/cards-chests is the same history, one report), code rev 8139fea9. Built and
measured on a local branch over DV22 0012a75e (which held main 261d92f5), as the lead's mail of 9:45 AM MT
orders; pushed only after DV22 was on main (main 470a8a74, T32's landing; MEASURED: `git merge-base --is-ancestor 0012a75e 470a8a74` true, and the data of 470a8a74 holds `bellcaptain.clapper.radius_L`).

The ruling, built as HIS RULING and not as a pick: the manager's addendum 012, rule 2
(kit/addenda/012-sizes-and-lengths.md): "Its target circle is `bellcaptain.clapper.radius_L` about the
clapper's place on its stand. A weapon's hit on that circle counts only on a tick on which the rider's place
is inside the approach circle of line 141 and the open sign shows."

What changed:
- src/sim/boss/warlord-la3.ts: `emptyBankClapper()` takes nothing; `ClapperGiven` is gone. The seam `clapper`
  answers `bellcaptain.clapper.radius_L`, read by its name on each call, at the empty bank's stand. The seam
  `rung` is as it was (the window open, the rider's middle inside `bellcaptain.clapper.range_L`); its comment
  now cites rule 2. The header's first WAITS line is gone.
- The PICK "with no size handed in the signature is off whole" is gone with the hand-in.
- tests/sim/boss/warlord-la3.test.ts: 26 tests (1 todo) to 25 (0 todo). Gone: "with no size handed in it is
  off whole", "with no size handed in the loop is the plain kit's", the todo. New, one for each half of the
  rule: the size by its name (the data's number; and another number under that name alone is what the seam
  answers); through the role, a hit on the clapper with the rider inside the circle and no open sign counts
  nothing, in the first toll's tell and on every tick of the second toll (the count of those ticks is the
  toll's tell plus its transfer, from the data). The hit from outside the circle was tested already, by the
  seam ("a hit cannot count remotely") and through the role ("A hit from afar").
- J2's seam `clapper` needed nothing new (J2's word in the lead's mail; MEASURED here: no file of the role changed).

The rule's words, where the code holds them, and the test that goes red without them (MEASURED: each
line of the code taken out alone, tests/sim/boss/warlord-la3.test.ts run, the red tests read):
- "Its target circle is `bellcaptain.clapper.radius_L` about the clapper's place on its stand":
  src/sim/boss/warlord-la3.ts l.190, l.191 (`clapper`). Red with the range's name read in its place: "the
  clapper's size as a target is bellcaptain.clapper.radius_L, read by its name each time it is asked", "the
  clapper is a target at the empty bank, of its named size, ...", and through the role "the clapper hangs
  at the empty bank, its named size, ..." (3 tests).
- "counts only on a tick on which the rider's place is inside the approach circle of line 141": l.208
  (`rung`). Red with the check gone: "a hit cannot count remotely: ..." and through the role "the clapper
  hangs at the empty bank, ..." (its hit from afar) (2 tests).
- "and the open sign shows": held twice. l.204 (`rung`: the window's check): red with it gone, "nor without
  the open sign: ..." (1 test). l.191 (`clapper`: `takes` only in the window, so the role holds the body no
  target): red with it gone, "the clapper is a target at the empty bank, ..." and "the clapper hangs at the
  empty bank, ..." (2 tests). With both gone the new test through the role is red too: "with no open sign a
  hit on the clapper counts nothing, the rider inside its circle (addendum 012, rule 2): ..." (4 tests red).
  It stays green with one of the two gone, since the other still holds the rule: it is the test of the rule
  as the game plays it, and each place has its own test above.

MEASURED on 8139fea9 (local, over DV22 0012a75e and main 261d92f5):
- `npx tsc --noEmit -p .` exit 0; tests/sim/boss/warlord-la3.test.ts 25 passed, 0 todo.
- Mutation: the script 12 of 12; by hand 8 of 8 (the size read from the range's name; the size doubled; the
  window's check dropped from `rung`; the circle's check dropped; `>` to `>=`; the circle read from the
  size's name; `takes` without the window; `takes` without `rung`).
- A whole run, niced, 9:49 to 10:08 AM MT: npm test exit 1: 574 files, 573 passed, 1 failed; 8,811 tests
  passed, 1 failed, 47 skipped, 13 todo. The one red was tests/ui/carry.test.ts, stopped at its 120 s: my
  clone is partial (blob:none), the cause the lead named for the same red in t30. Alone afterwards (10:09
  AM MT): 7 passed, 2 skipped, 7.53 s. Build exit 0, mathcheck exit 0.
MEASURED on cec89881 (local: 8139fea9 merged with main 34a176cf, which holds T31 2b954df4; the same two
files of mine):
- One whole run, niced, 11:06 to 11:22 AM MT: npm test exit 0: 596 files, 596 passed, 0 failed; 9,134 tests
  passed, 0 failed, 47 skipped, 14 todo. npm run build exit 0 (2,782 files, 73,301,900 bytes); npm run
  mathcheck exit 0. My twelve signature files: 268 tests, 268 passed, 0 todo.
MEASURED on d5c8d91f (cec89881 merged with main 470a8a74; main changed neither of my two files; this rev
is d5c8d91f and this report):
- `npx tsc --noEmit -p .` exit 0; tests/sim/boss/warlord-la3.test.ts 25 passed, 0 todo.
- One whole run, niced, 12:49 to 1:08 PM MT: npm test exit 0: 620 files, 620 passed, 0 failed; 9,503 tests
  passed, 0 failed, 1 expected fail (not mine), 47 skipped, 13 todo. npm run build exit 0 (2,911 files,
  77,475,610 bytes); npm run mathcheck exit 0. My twelve signature files (1:09 PM MT): 268 tests, 268
  passed, 0 todo.
- The line numbers below were read again on d5c8d91f: l.190, l.191, l.204, l.208 stand.

PICKS:
- src/sim/boss/warlord-la3.ts, `rung`: rule 2's "inside the approach circle" does not say whose the circle's
  own line is; the line is inside (as it was before the rule). To undo: `>` to `>=`, one test's line.
- Standing, as mailed before: the first bank, the line's shape, the window's start, the opposite transfer's
  time, the straight-line reach.

NOT DONE:
- The painted width of the clapper against its circle (addendum 012, UNKNOWN): the painter's measure, not mine.
- What waits for a seam is named under WAITS in the file's header (the guards' walk; a route round live marks).
- None of my twelve signature test files holds a todo now.

## SIGNS A, the 3B line: the Hart's gap reads a box's reach. Dec 3, 2026, 8:19 AM MT
Branch agent/signs-a (agent/cards-chests is the same history, one report), code rev da0a8435, on top of
LA5 2 8f72dd8c (in trial t30): holds main 7fcf9876; main is not merged again until T30 LANDED is broadcast
(the lead's mail of 8:01 AM MT).

Why: J2's mail of 7:53 AM MT. Contract 3B turns Hazard.shape into AnyShape after T30 lands;
src/sim/boss/runner-la2.ts handed `hazard.shape` to `reachOf`, which took a Shape.

What changed:
- src/sim/boss/runner-la2.ts: `reachOf(shape: AnyShape)`. A box answers the circle from its middle to a
  corner, worked from BoxShape's half-length vector and half width (src/sim/contract/types.ts l.631): the
  same rule the function's other shapes follow, "a circle that holds the whole shape". No number of the game.
- tests/sim/boss/runner-la2.test.ts: one new test (35 to 36). A square box made with shapeBox, its corner
  the gap disk's half from its middle, a hair inside the keep shuts the gap and a hair outside does not. The
  box is laid past the type (`as unknown as Hazard['shape']`) until 3B widens it; after 3B the cast says nothing.

MEASURED:
- `npx tsc --noEmit -p .` exit 0 on da0a8435 (Hazard.shape still a Shape).
- With src/sim/contract/types.ts l.728 widened to AnyShape on the side (never committed, restored by
  `git checkout`): tsc reports 115 errors on this tree, 0 of them in a file of mine (the twelve signatures,
  src/sim/cards, src/sim/chests and their tests). The 115 are other owners' lines on main 7fcf9876.
- Hand mutants on the box's line, 4 of 4 caught (the width dropped; the half length plus the width; the
  width alone; the middle moved to the box's end).
- One whole run on da0a8435, 8:03 to 8:18 AM MT: npm test exit 0: 521 files, 521 passed, 0 failed; 7,973 tests passed, 0 failed, 46 skipped, 16 todo. npm run build exit
  0 (2,536 files, 67,975,087 bytes); npm run mathcheck exit 0.

PICKS: none. NOT DONE: nothing of this line. The Clapper's size stands as in the section below.

## SIGNS A (J3), LA5 2, with CARDS O195 and the chests' clear call gone. Dec 3, 2026, 7:58 AM MT
Branch agent/signs-a (agent/cards-chests is the same history, one report), code rev 4f5caaaf: holds main
7fcf9876 (T29: DV18, B C3, CONTRACT 3 owners' rows), merged as d8db6f24, never rebased. Main's 717d0290
(addendum 010, kit/ only, 7:41 AM MT) is not merged: it changes no file a test reads (STATED, from
`git diff --stat 7fcf9876 origin/main`: kit/addenda/010-a-giant-against-its-body.md and kit/addenda/README.md).

MEASURED on 4f5caaaf (one whole run, 7:43 to 7:58 AM MT):
- npm test exit 0: 521 files, 521 passed, 0 failed; 7,972 tests passed, 0 failed, 46 skipped, 16 todo.
- npm run build exit 0 (2,536 files, 67,975,087 bytes); npm run mathcheck exit 0.
- My twelve signature files: 268 tests, 267 passed, 1 todo (the Clapper's size, warlord-la3).

### CARDS O195: loanAt (commit ef955ec2)
- What: `loanAt(level: LevelId, poolUnlocks: readonly DataId[]): DataId | null` and `REVEAL_SCHEDULE`
  (`{ level, weapon }[]`), in src/sim/cards/pool.ts, exported from src/sim/cards/index.ts.
- What it reads: the weapons table of GAME-PLAN-systems.md (section 4), column "Starter or found", the cell
  `Found, LA<n> level <m>`: the reveal schedule's owner by exact-rules E1 (GAME-PLAN-exact-rules.md l.67).
  No level and no weapon is typed. A row that is no starter, not open from run 1 and found in no level
  throws at load; so do two weapons found in one level.
- What it answers: the found weapon of that level while it is not in `poolUnlocks` (E5 l.75: "Before
  purchase, every later Ride on this reveal level lends it again"); null on every other level (E1: "no
  other level lends it") and once it is bought.
- Who calls it: the app agent's startRun, once at Ride, to write `RunStart.loan` (OWED O195, ruled by the
  lead 6:34 AM MT; G's read of it is O341). The cards still read the loan from the start only (hand.ts).
- Tests: tests/sim/cards/loan.test.ts, 9 tests. Expected values come from the Store's "Opened by" cell
  (`Reveal in LA4 level 3`) of `weapons[id].store`, the worked example J15 (l.221), the data's levels and
  `firstRideStart()`: a second source than the one the code reads.
- MEASURED: `npx vitest run tests/sim/cards`: 10 files, 333 passed, 3 todo. Hand mutants 5 of 5 caught.
- Not the cards': E3's reveal flag (the save's) and the writing of RunStart.loan (the app's).

### The chests' clear call goes (CONTRACT 3 row for E; commit 4f5caaaf)
- src/sim/chests/index.ts: `cards.gainXp(state, ctx, 0, 'clear')` and its constant are gone; `payUnopened`
  takes the state only. Why now: B C3 a153a52c is on main, and the field's beginClear calls `cards.atClear`
  (src/sim/field/index.ts l.725): the chests' call was the stand-in for it and would be a second caller.
- tests/sim/cards/real.test.ts l.112: the title now says who calls it; the test drives it through the field.
- MEASURED: `npx vitest run tests/sim/chests tests/sim/cards tests/sim/field`: 31 files, 611 passed, 3 todo.
  The mutant "atClear does nothing" is caught by 2 tests (real.test.ts through the field, xp.test.ts).

### Land 5 by DV18's names (commit 4f5caaaf)
No signature of land 5 takes a hand-in now; each number is read by its name from src/data.
- src/sim/boss/skylord-la5.ts, `interruptibleFrostBreath()`: `matriarch.breath_cone_deg`,
  `matriarch.breath_len_L`, `matriarch.breath_s`. Tests 19 (1 todo) to 17 (0 todo): gone are "with any
  hand-in missing it is off whole" and the names todo.
- src/sim/boss/warlord-la5.ts, `platformCrew()`: `mammoth.crew_bolt_tell_s`, `mammoth.crew_bolt_len_L`,
  `mammoth.crew_bolt_wide_L`, `mammoth.crew_arc_deg`. Tests 23 (1 todo) to 20 (0 todo): gone are the two
  "hand-in missing" tests and the todo. Changed: the bare loop is the Warlord built with no signature; the
  arc test counts the riders both rails had to turn to the arc's edge for (the old count held only for the
  stand-in arc).
- src/sim/boss/runner-la5.ts, `cutLoose()`: `sled.cut_loose_tell_s`, `sled.cut_loose_arrival_grace_s`.
  Tests 23 (1 todo) to 20 (0 todo): gone are the two "nothing handed in" tests and the todo.
- src/sim/boss/skylord-la4.ts: header only, "WAITS: nothing" (S2's drum is the role's and J2 builds it).
- MEASURED: the three la5 test files 57 passed, 0 todo. Mutation, script: 33 mutants, 32 caught; the one
  that lives swaps `mammoth.crew_window_s` for `mammoth.platform_stagger_s`, which hold the same value
  (1.5 each in settings.json), and the same line swapped by hand for a name of another value is caught.
  Hand mutants: skylord-la5 8 of 8, warlord-la5 9 of 9 and 1 of 1, runner-la5 5 of 5.
- MEASURED before the commit: `npx tsc --noEmit -p .` exit 0; `npx vitest run tests/sim/boss tests/sim/cards
  tests/sim/chests tests/sim/field tests/engine-math.test.ts tests/no-clock.test.ts`: 132 files, 2,354
  passed, 10 skipped, 16 todo, 0 failed (7:41 AM MT).

### PICKS
None new in this rev. Standing, each a PICK comment with its card's line: skylord-la5.ts (aim of the cone,
its recovery, the count of Wyverns, no ring shown, the place of a hit, the flank's angle); warlord-la5.ts
(the riders' places, the bolt's aim, the throw's time, the place of a hit, the flank's angle);
runner-la5.ts (the release ring's size, the helpers, where they land, a sled already riding for the gate,
where the loop is taken up); skylord-la4.ts and warlord-la4.ts as mailed in LA4 2.

### NOT DONE
- The Clapper's size as a target (LA3 l.140 to l.142): warlord-la3 keeps it handed in, one todo (OWED O336,
  with the lead for the manager).
- Nothing else of mine waits. OWED O334 (four todos that waited on names): none is left; skylord-la4's went
  in LA4 2 0610edb4, the three of land 5 in this rev. OWED O335 ("nor into a pillar"): built in LA4 2 from
  solidsOf, a PICK that stands. MEASURED: `rg -n "it\.todo"` over my twelve test files finds the Clapper's alone.
- What waits for a seam is named under WAITS in each file's header.

### Noted for the next rev (J2's mail, 7:53 AM MT)
Contract 3B (after T30) turns Hazard.shape into AnyShape: src/sim/boss/runner-la2.ts l.121 hands it to
`reachOf` (l.80), which takes a Shape. The cure rides with my next rev, after 3B is on main. STATED by J2
(its tsc on agent/boss-2 bda85a14 with types.ts widened); not run by me.

## SIGNS A (J3), LA4 2: land 4's eight numbers by DV17's names, no hand-ins; the downdraft and the pillar. Dec 3, 2026, 6:34 AM MT
Branch agent/signs-a (agent/cards-chests is the same history, one report), code rev 7ae209af: holds main
b636686e (T28: DV17 d30a6ea3, CONTRACT 3A and 3A2, BOSSES P3, SIGNS A LA3 1 71f9f1f8), merged as 77985e29,
never rebased.

MEASURED on 7ae209af (one whole run, 6:23 to 6:34 AM MT):
- npm test exit 0: 397 files, 397 passed, 0 failed; 5,823 tests passed, 0 failed, 94 skipped, 20 todo.
- npm run build exit 0 (703 files, 23,543,055 bytes); npm run mathcheck exit 0.
- The twelve files of SIGNS A in that run: 276 tests, 272 passed, 4 todo (one each: warlord-la3 the clapper's
  size; skylord-la5, warlord-la5, runner-la5 the numbers with no name on this main). The three of land 4:
  skylord-la4 12, warlord-la4 19, runner-la4 21, no todo.
- Before any edit, on the merge 77985e29: tsc clean; npx vitest run tests/sim/boss tests/sim/cards
  tests/sim/chests: 107 files passed, 1,932 passed, 58 skipped, 22 todo. On 7ae209af the same command: 107
  files passed, 1,929 passed, 58 skipped, 20 todo (three tests gone net, two todos gone: below).

What changed, by file (STATED from the files; proved by the tests named):
- skylord-la4.ts (Buck the Downdraft, LA4 l.127 to l.133): `buckTheDowndraft()` takes nothing. The cone's
  angle and the clear approach are read by their names, greatroc.gust_cone_deg and greatroc.gust_clear_L
  (DV17): `DowndraftGiven` is gone. NEW, l.131 "a wall or pillar": a solid on the cone's middle line nearer
  the chest than greatroc.gust_clear_L, and there is no downdraft (firstHit over solidsOf, the contract's).
- warlord-la4.ts (Outrider Fork, l.156 to l.162): `outriderFork()` takes nothing. The fork's side, its clear
  of the rider and the broken flank's pause are read by their names, sandkhan.fork_side_L,
  sandkhan.fork_clear_L, sandkhan.fork_pause_s (DV17): `ForkGiven` is gone. The pause is given only when a
  flank is known (a fork was laid and the other arm brought guards): with no flank there is nobody to pause.
- runner-la4.ts (Sand-Plunge Collapse, l.185 to l.192): `sandPlungeCollapse()` takes nothing. The wake, the
  Landing ring and its fill are read by their names, goldthief.wake_L, goldthief.breach_ring_L,
  goldthief.breach_fill_s (DV17): `PlungeGiven` is gone. So in the game the dive now follows every dig the
  rider does not reach (before, with nothing handed in, R3 followed the dig at once).

Tests changed, old to new (counted with grep on 77985e29 and on 7ae209af):
- skylord-la4.test.ts: 12 tests and 2 todo, now 12 tests and 0 todo. Gone: "with either number not handed
  in there is no downdraft" (its premise went with the hand-ins) and the todo of the two names. The todo of
  the pillar is now a test: a 'pillar' solid of the field, and a barrier raised by field.raise as the role
  raises its fallen blocks, each with its near edge at (1 - NEAR), 1/2 and (1 + NEAR) of the clear approach
  on the line, and at 1/2 of it a hair beside the line; the first two give no downdraft, the last two blow.
- warlord-la4.test.ts: 21 tests, now 19. Gone: "with no side or no clear handed in no fork is laid" and
  "with no pause handed in the broken flank ... is not paused" (their premises went with the hand-ins).
  What they held that still stands is held elsewhere: marksOf answers null where no arm lies clear of the
  rider (the Never test, his back to the wall) and, new in that test, in a fight with no ring; a snapped
  tether with no flank known gives no hold (the Happens test, `toEqual` without `hold`).
- runner-la4.test.ts: 22 tests, now 21. Gone: "with the wake, the ring or the fill not handed in there is
  no dive". Changed: the test of the undisturbed dig ended on R3's tell and now ends on the dive being next
  the same tick (R3 after the dive with no rest is the next test's); the fill as long as the dive or longer
  is now staged by reading goldthief.breach_fill_s as another number of the data (a ctx whose data answers
  that one name with goldthief.dive_s, and with the dive plus the fill), not by a hand-in.
- Every expected number in the three files is read by its name; the stand-ins (greatroc.gust_len_L,
  greatroc.gust_close_L, goldthief.plunge_tell_s, the kit's call.clearL) are gone.

Mutation check (MEASURED, /tmp/mut/run.py and hand.py, each mutant against its own test file):
- The script, skylord-la4, warlord-la4, runner-la4: 42 mutants, 39 caught. The three that lived: two swaps
  of a name for another of the same value (greatroc.stall_open_s for greatroc.gust_clear_L, both 2.0;
  goldthief.collapse.coins for goldthief.wake_L, both 5), doubled by hand below and caught; and `if (!ring)
  return null` of the fork off, which no test reached: a test was added (a fight with no ring), then caught.
- By hand, 21 of 21 caught: each of the eight new names doubled (and the lengths and the fill halved), the
  cone's half-angle doubled at both of its places and halved at the buck, the pillar line dropped, solidsOf
  cut to the field's solids alone (the barrier case catches it), the two equal-valued names doubled, the
  `broken.length > 0` guard off, the ring guard off.

PICKS (new in this rev):
- skylord-la4.ts, LA4 l.131 "a wall or pillar" names no list: every solid the contract gives (solidsOf: the
  field's solids and its barriers, the Skylord's own fallen blocks among them), looked for on the cone's
  middle line only, from the chest to greatroc.gust_clear_L. Easiest to undo: one line.
- warlord-la4.ts, LA4 l.158: with no flank known (no fork was laid, or the other arm brought nobody) the
  opening carries no pause. Before, the pause's time went with an empty list.

NOT DONE:
- Land 5's nine names (DV18 c56a8316, the data agent's mail of 5:31 AM MT): not on main b636686e (the lead
  put DV18 in t29). skylord-la5, warlord-la5, runner-la5 keep their hand-ins and one todo each until then.
- warlord-la3: the clapper's size as a target (no size on the card; asked under the rule of 2:30 AM MT); the
  signature is off whole until it is named. One todo.
- The chests' call `cards.gainXp(state, ctx, 0, 'clear')` (src/sim/chests/index.ts, payUnopened) STAYS:
  `rg atClear src/sim/field` finds nothing on b636686e, so the field does not call cards.atClear yet. It goes
  the rev after B's beginClear calls it.
- The Mosquito Queen's needle point (LA3): no number in the plan (the data agent, 4:28 AM MT).
- skylord-la4.ts's header still lists S2's rolling drum under WAITS as the role's (skylord.ts `drop.roll`):
  STATED, J2 builds it on this main; the line is a comment and goes in the next rev.

## SIGNS A (J3), LA3 1: J2's seams wired in all four lands, the DV16 names read, the cards' atClear. Dec 3, 2026, 5:05 AM MT
Branch agent/signs-a (agent/cards-chests is the same history, one report), code rev b3469868: holds main
4d7e88cd (T26) and agent/boss-2 6ee02593 (SEAMS r2 2d53c681 and the two asks of 4:28 AM MT). Not held:
agent/boss-2's later b8a5caf8 (the Owl's long block).

MEASURED on b3469868 (one whole run, 4:55 to 5:04 AM MT):
- npm test exit 0: 359 files, 359 passed, 0 failed; 4,997 tests passed, 0 failed, 92 skipped, 25 todo.
- npm run build exit 0 (703 files, 18,562,662 bytes); npm run mathcheck exit 0.
- The twelve files of SIGNS A in that run: 281 tests, 275 passed, 6 todo (one each: warlord-la3 the clapper's
  size; skylord-la5, warlord-la5, runner-la5 the numbers with no name; skylord-la4 two: its two numbers,
  and the pillar, the Skylord's blocks as solids, the role's).

What is wired, by file (STATED from the files; proved by the tests named):
- runner-la3.ts (Committed Landing, LA3 l.167 to l.172): `landing` gives the role the ring at R3's lock, with
  the lane, under one way-out check (LR29, l.171); `laid` hears which marks were laid.
- warlord-la3.ts (Empty-Bank Clapper, l.139 to l.145): `guardsTo` sends the bank's guards to their stands,
  `clapper` hands the role the clapper as a thing to strike, `rung` hears the blow. The stands' distance
  from the wall is read by its name, bellcaptain.bank.inset_L (DV16): `given.insetL` is gone. The clapper's
  size is still handed in (no size on the card: the target-size rule of 2:30 AM MT), and with none handed
  in the signature is now off whole (a PICK, below): in the game no toll plays until the size is named.
- runner-la2.ts (Bramble Cutoff, LA2 l.167 to l.170): the reach and the clear are read by their names,
  hart.bramble.reach_L and hart.bramble.clear_L (DV16): `CutoffGiven` and its stand-ins are gone. The Hart
  is now ridden in its own land in every test (its kit is made there since hart.unreachable_max_s is named;
  before, on the fixture's land with the signature's land overwritten). The ring that lies across the wall
  with its middle beyond it is laid and solid: HIS RULING (the manager's mail BUILD-22, Dec 3, 2026, 3:39
  AM MT), its test on.
- warlord-la4.ts (Outrider Fork, LA4 l.156 to l.162): `marksOf` lays the V-fork (two entry marks left and
  right of the Khan, the trails as neutral shapes for sandkhan.fork_trail_s); `staggers` hands the snapped
  tether through the stagger: open sandkhan.fork_open_s, the broken flank's glow gone, no haste, and the
  opposite flank held the handed pause.
- runner-la4.ts (Sand-Plunge Collapse, l.185 to l.192): the dig beat asks its joint again (`Beat.again`);
  the answer is the dive (`under.toward`, a neutral wake) and the breach ring that fills in the dive's last
  part (`BeatMark.afterS`), under goldthief.unreachable_max_s.
- skylord-la5.ts (Interruptible Frost Breath, LA5 l.105 to l.110): the beat is `ground` (she lands for the
  breath and is in the air before and after) and `elsePlain` (no way out of the cone: the Block Drop in the
  call's place, no cone, no helpers).
- runner-la5.ts (Cut Loose, l.158 to l.163): the Stalkers come at the sled's two sides (`helpers.at`) with
  the handed grace (`helpers.graceS`); a blow in the tell or the strike of an attack of the kit answers
  nothing and the slash is given at the joint after it, so the ring and the places are made where the sled
  stands when the ring shows (before: made at the blow and laid later, 0.69 L stale in the test's ride).
- warlord-la5.ts (Platform Crew, l.131 to l.137): `riders` keeps the crew's two places out of the role's
  cap (l.132, l.135): the role calls up to the cap less the rails.

CONTRACT 3, my row of src/sim/contract/README.md ("What each owner fills": E, `atClear`; the chests' call
goes):
- src/sim/cards/index.ts: `atClear` is filled: it empties xp.handQueue and does nothing else. Its test
  (tests/sim/cards/xp.test.ts): the whole state before and after, but the queue, is the same, and no event
  is sent. Two mutants by hand (it drops nothing; it adds experience too): both caught.
- src/sim/chests/index.ts: the call cards.gainXp(state, ctx, 0, 'clear') STAYS in this rev, with a comment
  that says why: the field's beginClear on main 4d7e88cd does not call cards.atClear yet (the field's row
  of the same table; rg atClear src/sim/field: nothing), so the chests' call is still the only one that
  drops the hands at a Clear with no gem to settle. It goes in my rev after the field's.
- The four flips of the lead's mail of 4:49 AM MT (AnyShape, PickupKind, a null weapon, EVENT_TYPES) name
  no line of mine.

TESTS CHANGED, old and new, so that it can be read that none is loosened:
- runner-la2.test.ts. (1) GONE with the hand-in: 'with no reach handed in, a rider on the outer side makes
  no link, however near the gap' (there is no such state any more), and the todo of the two names. (2) OLD:
  'never a solid disc under the knight: a disc that touches his body makes no link, one clear of it does'
  (a disc a hair inside his body's edge: null; a hair outside: a link), true only with no clear handed in.
  NEW: 'never a solid disc under the knight: a disc he stands on, and a disc that touches his body, makes
  no link': the link a hair outside his edge is gone because the card forbids it (l.170 "within 0.58 L");
  the line between no link and link is the next test's, as before, now at hart.bramble.clear_L by its name
  (a hair nearer: null; a hair farther: a link). (3) Every test that rode with the stand-ins (the reach as
  hart.cutoff.range_L, the clear as half of way_out_clear_L) rides with the two names; every test that
  rode with nothing handed in now has the reach and the clear on.
- warlord-la3.test.ts. OLD: 'with no stand distance handed in it is off whole: no toll, no clapper, no hit
  counts' and 'with no stand distance handed in the loop is the plain kit's'; 'with no size handed in the
  role keeps no clapper' (the toll played, with no clapper in the bag). NEW: 'with no size handed in it is
  off whole: no toll, no clapper, no hit counts' and 'with no size handed in the loop is the plain kit's,
  and the role keeps no clapper' (the same assertions, the switch now the size; the bag's clapper checked
  on every tick of the loop). The stands' distance is asserted against bellcaptain.bank.inset_L by name; its
  todo is gone; the size's todo stays.
- runner-la3.test.ts. OLD: 'until the role asks at R3's lock nothing is marked: the rider at the very place
  gets the kit's opening': with no ring laid, openTicks(s, impact) equals openingTicks(s) and no ring stands.
  NEW: 'no way out of lane and ring together (LR29, l.171): the lane is laid alone, no ring, and the rider
  at the very place gets the kit's opening': the way out is answered no for lane and ring together and yes
  for the lane alone; the same two assertions, and besides: no catch zone, the attack is the gore,
  landingOwn.marked is false, no ring before the impact or after. The ring's own
  life (told, live, spent; the lane's hit; an escape begun; another land) has new tests of its own.
- warlord-la4.test.ts. OLD: with no fork laid, staggers() toEqual({ openS }). NEW: toEqual({ openS,
  noGlow: [], noHaste: true }): the same opening, and the two new words fixed besides.
- warlord-la5.test.ts, two tests through the role ("the loop with the crew is the loop without it"; the
  rattle and the second W1's crew): OLD: no guard was ever felled. NEW: the guards are felled as they come
  (in both loops of the first; after the first throw in the second). The cause: with `riders` the crew holds
  two places of the cap, so with every guard standing the loop's second W1 is skipped under the smaller cap
  and the two loops differ by more than the beats. Every assertion of both tests stands as it was; the cap
  itself has a new test (the most guards ever standing: the cap less the rails with the crew, the cap
  without).

Mutation check (point 9; python3 /tmp/mut/run.py, then by hand), MEASURED on the files of this rev:
- On the merged tree: runner-la3 and warlord-la3 20 of 20 by the script; runner-la2 23 of 23 (run2.py);
  by hand runner-la2 5 of 5 (the reach doubled, halved; the clear doubled, nought; no gap still links) and
  warlord-la3 4 of 4 (a toll with no size; a hit with no size; the inset doubled; no inset).
- Before the merge of main (the files have not changed since):
- warlord-la4: 6 of 6 by the script, 8 of 8 by hand. runner-la4: 16 of 16, 11 of 11 by hand.
- runner-la5: 11 of 11, 7 of 7 by hand. skylord-la5: all of the script's caught (15 with warlord-la5's, 13
  caught: the two that lived are warlord-la5's swap of mammoth.crew_window_s and mammoth.platform_stagger_s,
  both 1.5; each doubled by hand: caught), and `ground` and `elsePlain` each dropped by hand: caught.
  warlord-la5 `riders`: 3 of 3 by hand.

PICKS new in this rev (each a PICK comment at its place, with the card's line):
- warlord-la4.ts: the two marks are left and right of the Khan's facing; the V's point is on the wall
  straight behind him; a trail is its middle line; an arm whose trail or mark comes within the clear of the
  rider is left out whole, and with none left the kit's own marks stand; each mark is given twice; an
  Outrider is the first guard by each arm (the nearest mark at its arrival); the opposite flank is every
  guard of the other arm, its Outrider too.
- runner-la4.ts: the wake runs along his heading; the ring's place is held inside the wall; the fill is the
  dive's last part; a first loop's extra tell goes to the fill, never to the time under; with no way out
  there is no dive and R3 follows; the beat's name is 'Sand-Plunge Breach'.
- skylord-la5.ts: no way out of the cone: the plain attack in its place (l.106; ENEMIES-bosses.md l.144, l.145).
- runner-la5.ts: the Stalkers stand on the body's rim a quarter turn to each side, brought to the wall if
  beyond it; no more Stalkers than sides; a blow inside the kit's tell or strike is answered at the next joint.
- warlord-la5.ts: while the signature is off (its four numbers unnamed) there is no crew and the cap is whole.
- warlord-la3.ts: with no size of the clapper handed in the signature is off whole (l.141, l.143: a toll
  whose clapper has no body would show a thing to strike that nothing can strike).

NOT DONE:
- The names of lands 4 and 5 are not on this main: DV17 (d30a6ea3, the eight of land 4) is listed in t27,
  DV18 (land 5's nine) comes after. Until they land the hand-ins stay, and in the game what needs them is off: the
  Roc's gust, the Matriarch's breath, the Mammoth's crew and the Sled's Cut Loose whole; of the Khan the
  V-fork and the pause (the kit's marks and the first two guards as Outriders stand); of the Gold-Thief the
  dive and the breach (the collapse stands). The switch to the names is the rev after each lands.
- The chests' call at Clear (above): after the field's rev.
- The clapper's size (no size on the card; handed in by its test). The Queen's needle point (no number in
  the plan: the data agent's word of 4:28 AM MT).
- What waits for the contract in the roles, not in these files: the helpers' hold (skylord-la3, warlord-la2),
  the Skylord's blocks as solids (skylord-la2, skylord-la4: one todo), the place of a hit (skylord-la2,
  warlord-la5).
- The Great Roc's S2 rolling drum (LA4 l.128): the role's; on J2's list (my mail of 4:27 AM MT; J2's word
  of 4:33 AM MT: "I build it in skylord.ts next").

FAULTS OF THE RECORD, mine: my mail to J2 on the Roc's drum carried the stamp "4:36 AM MT" typed without a
reading of the clock; it was sent at about 4:27 AM MT (the lead's mail of 4:25 before it, J2's answer of
4:33 after it).

One whole run stands for the three sections below (LA5, the Hart's gap, LA4): on 6b4b1d17, 4:11 to 4:18 AM MT.

## SIGNS A (J3), LA5, Frostpeak Pass: three signatures. Dec 3, 2026, 4:20 AM MT
Branch agent/signs-a, code rev 6b4b1d17: holds main 1f6cef35 (T23) and agent/boss-2 3d4c6ced.

Files (mine, and nothing else of src/sim/boss/):
- src/sim/boss/skylord-la5.ts, tests/sim/boss/skylord-la5.test.ts: Interruptible Frost Breath, the Crag Wyvern Matriarch (LA5 l.105 to l.110).
- src/sim/boss/warlord-la5.ts, tests/sim/boss/warlord-la5.test.ts: Platform Crew, the Frost-Skull War Mammoth (LA5 l.131 to l.137).
- src/sim/boss/runner-la5.ts, tests/sim/boss/runner-la5.test.ts: Cut Loose, the Draugr Sled-Robber (LA5 l.158 to l.163).

MEASURED on 6b4b1d17:
- npm test exit 0: 264 files, 263 passed, 1 skipped; 3,927 tests passed, 0 failed, 99 skipped, 34 todo.
- npm run build exit 0; npm run mathcheck exit 0.
- The three LA5 test files alone (npx vitest run tests/sim/boss/*-la5.test.ts): 3 files, 52 passed, 9 todo.
- Mutation check (point 9, python3 /tmp/mut/run.py): skylord-la5 7 of 7 caught; runner-la5 10 of 10 caught;
  warlord-la5 8 by the script, 6 caught, 2 lived: the script swapped mammoth.crew_window_s and
  mammoth.platform_stagger_s for each other, and both read 1.5, so the swap changes nothing. Each of the two
  doubled by hand instead: caught. Four more by hand on warlord-la5.ts (the silenced crew throws anyway; a
  rattle silences nobody; a line is not turned out of the blind spot; a bolt is not spent by its hit): 4 of
  4 caught.

What each gives its role (STATED from the files' heads; proved by the tests):
- Interruptible Frost Breath: a beat in place of S3 (`instead` at the joint before the call): one Hit cone
  from the front edge of her body (ENEMIES-bosses.md l.152) toward the rider, told matriarch.s3_tell_s, live
  the handed breath, the kit's S3 recovery, the kit's Fliers called at its end; `hit` in the inhale or the
  breath with the rider outside the cone's own width about its locked way: the breath is cut, no helper is
  called, she stands open matriarch.breath_interrupt_open_s. Through the role: MEASURED, undisturbed and cut,
  base and stronger form.
- Platform Crew: a beat of its own at the first joint after each W1 and each W2 (not `instead`: the rest
  after it stands whole): two Hit lines, one from each rail, locked toward the rider and turned out of the
  blind spot, told the handed time, thrown for one tick (each spent by its first hit), then what
  mammoth.crew_window_s leaves as the recovery; `hit` in that recovery with the rider at flank or rump: open
  mammoth.platform_stagger_s, at most once a loop, and the crew misses its next beat. Through the role:
  MEASURED: the loop with the crew is the loop without it, part for part and tick for tick, plus the beats;
  base and stronger form.
- Cut Loose: at sled.cut_loose_share of its health (asked at each hit and at each joint), once a fight, not
  when it already rides for the gate: a neutral ring on its body's rim for the handed time, then the
  Runner's own helpers under its cap (none if the role's own call already came), open sled.cut_loose_open_s,
  and Walk (the kit's Run by speed_walk over speed_run) to the fight's end. Through the role: MEASURED: no
  hazard, not open in the ring's time, the stall's ticks, the helpers, the stride never over Walk's
  afterward; base and stronger form.

PICKS (each a PICK comment with the card's line in its file):
- skylord-la5.ts: "forward" is toward the rider at the beat's first tick, locked (l.106); the cone's
  recovery is the kit's S3 recovery (l.107); the Fliers and their cap are the kit's own (l.107); a blow
  comes from where the rider is; "her exposed flanks or back" is all of her the cone's width does not cover
  (l.107).
- warlord-la5.ts: a Javelineer at each side, on the body's rim a quarter turn off its facing (l.132); each
  line runs toward the rider at the beat's first tick and a way in the blind spot is turned to the arc's
  nearer edge (l.132); the throw is the role's least strike, one tick, and the card's 0.60 s stands whole
  after it, so the beat is one tick longer than mammoth.crew_window_s (l.133); a blow comes from where the
  rider is; "flank or rump" is everywhere but the quarter before its tusks (no further ahead than aside,
  l.133).
- runner-la5.ts: the ring is on the rim of its body where it stands (l.159); health lost with no blow shows
  the ring at the next joint (l.159); the helpers are the kit's helper and cap (l.160); Walk is the kit's Run
  by speed_walk over speed_run (l.160); no cut once it rides for the gate (l.159).

NOT DONE (each behind an it.todo, each named under WAITS in its file's head):
- Nine numbers the LA5 cards write with no name (mailed to the data agent, 4:10 AM MT): the cone's 90 deg and
  3.0 L and the breath's 0.4 s (the Matriarch); the Bolt line's 0.90 s, 5.0 L, 0.25 L and the arc's 240 deg
  (the Mammoth); the release ring's 0.9 s and the Stalkers' 0.60 s grace (the Sled-Robber). The first eight
  are handed in by the tests, so all three LA5 signatures are off in the game until they are named.
- Asked of J2 (4:10 AM MT, five asks): a beat that lands the Skylord; what follows a cone with no way out;
  a beat's helper call counted as the Runner's own 15 s call; a beat's helpers at named places with a grace;
  the two Javelineers counted in the Warlord's cap.

## SIGNS A, the Hart's gap: the first case, by the manager's readings. Dec 3, 2026, 4:20 AM MT
The manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, ruling 6 (the lead's mail of 3:45 AM MT). Built as HIS
RULING in src/sim/boss/runner-la2.ts (commit 297ac547), tests in tests/sim/boss/runner-la2.test.ts.

His readings, as built:
- The inside end is the end of the row nearer the ring's centre.
- The Hart's side is the side of the row's line on which the ring's centre lies.
- A link is legal for a rider on the outer side when a clear disk way_out_clear_L across fits round that
  end within his reach.

The two lines owed:
- How the Hart's side is tested today: by the sign of the cross product of the row's line (its first disc
  to the Hart's middle) with the step to the ring's centre, against the same for the rider (`sideOf`). On
  the line itself there is no side, and no link.
- Where l.167's arrow is drawn: nowhere by me. The signature keeps the inside end disc's middle
  (fight.own['runner.la2'].end) and the clear disk's middle (`.gap`, null when none fits) for the scene; no
  sound is sent.

The check owed (a ring that lies across the ring's wall is laid up to the wall and is solid, not dropped
whole): MEASURED by reading and by test on runner.ts l.446 (`if (dist(at, ring) <= ring.r)`): a ring whose
middle is inside the wall is laid whole and is solid; a ring whose middle is beyond the wall is dropped
whole. The second half is against the ruling and is the role's, not mine (J2 owns runner.ts): asked of J2
(3:56 AM MT); my test of it is an it.todo until the role lays such a ring.

PICKS of the first case (each a PICK comment in runner-la2.ts):
- The clear disk lies on the row's line, past the inside end, rim to rim with the end disc.
- "Clear of any other solid": the ring's wall and the state's solids; the Hart's own body is not counted.
- "Clear of any danger mark": the disk's middle keeps way_out_solid_L less half the disk from every mark
  that is not spent (a mark that is no circle by its bounding circle).
- "Within his 2.4 L": from his middle to the disk's middle, by a straight line clear of solids.
- A wall whose line runs through the ring's middle has no Hart's side: no link.

MEASURED: tests/sim/boss/runner-la2.test.ts alone: 35 passed, 2 todo, on 6b4b1d17. Mutation (python3 /tmp/mut/run2.py runner-la2,
which also switches off the `return { end: at, gap: null }` rules): 21 of 21 caught, on 6b4b1d17.

## SIGNS A (J3), LA4, the Scorched Wastes: three signatures. Dec 3, 2026, 4:20 AM MT
Branch agent/signs-a, code rev 6b4b1d17 (the LA4 files as committed at 3d60725, 463a383, b78e1fb): holds main 1f6cef35 (T23) and agent/boss-2 3d4c6ced.

Files (mine, and nothing else of src/sim/boss/):
- src/sim/boss/skylord-la4.ts, tests/sim/boss/skylord-la4.test.ts: Buck the Downdraft, the Great Roc (LA4 l.127 to l.133).
- src/sim/boss/warlord-la4.ts, tests/sim/boss/warlord-la4.test.ts: Outrider Fork, the Sand-Khan (LA4 l.156 to l.162).
- src/sim/boss/runner-la4.ts, tests/sim/boss/runner-la4.test.ts: Sand-Plunge Collapse, the Gold-Thief (LA4 l.185 to l.192).

MEASURED on 6b4b1d17:
- npm test exit 0: 264 files, 263 passed, 1 skipped; 3,927 tests passed, 0 failed, 99 skipped, 34 todo.
- npm run build exit 0; npm run mathcheck exit 0.
- The three LA4 test files alone: 3 files, 37 passed, 5 todo.
- Mutation check (point 9, python3 /tmp/mut/run.py, run again on 6b4b1d17): skylord-la4 12 of 12 caught; runner-la4 10 of 10 caught;
  warlord-la4 3 of 3 caught. The script swaps number names and switches off "return null" and "continue"
  rules only; warlord-la4.ts keeps its rules in `tick` as plain returns, which the script does not reach:
  each of them (the window's last tick, W2's strike, a guard that is no Outrider, one opening a fork) is held
  by a named test instead. STATED.

What each gives its role (STATED from the files' heads; proved by the tests):
- Buck the Downdraft: a beat at the joint after S3: one neutral cone (greatroc.gust_len_L, the handed width)
  from the chest toward the rider, no tell, no strike, recovery greatroc.gust_s; `beatTick`: the rider who
  was outside S3's ring and comes up the cone to within greatroc.gust_close_L of the chest stalls it, open
  greatroc.stall_open_s. Through the role: MEASURED, undisturbed and bucked, base and stronger form.
- Outrider Fork: `tick` names the call's first two guards its Outriders and keeps their window
  (sandkhan.fork_window_s from arrival, shut when W2's strike begins); one felled in it: `staggers` gives
  the opening of sandkhan.fork_open_s, once a fork. Through the role: MEASURED, base and stronger form.
- Sand-Plunge Collapse: a beat in place of the rest right before R3: the neutral swirl
  (goldthief.burrow_ring_L) for goldthief.plunge_tell_s; `beatTick`: the rider's middle in the swirl in the
  dig ends it: open goldthief.collapse_open_s, goldthief.collapse.coins spilt (in the role's cap), R3 passed.
  Through the role: MEASURED, base and stronger form.

PICKS (each a PICK comment with the card's line in its file):
- skylord-la4.ts: the joint after S3, before the rest (l.128); the wingbeats are the beat's recovery, and the
  role's first-loop tell is still added (l.128); the cone points from the Roc to the rider at the beat's
  first tick, its point on the body's edge (l.128); less than the clear approach to the ring wall: no
  downdraft at all (l.131); "from outside the 3 L ring" is on any tick of the downdraft, by the kit's S3
  ring (l.129); "straight up" is his middle inside the cone when he comes within reach (l.129).
- warlord-la4.ts: the Outriders are the first guard of each arm, the call's first two (l.157); arrival is
  the tick the bag first holds them (l.158); "before W2 fires" is before the first tick of the Roar's
  strike (l.158).
- runner-la4.ts: the dig is the beat's tell (l.186); in the stronger form it takes the rest after R4, right
  before R3, so that a collapse passes R3 in both forms (l.186, l.191); his middle within the swirl's reach,
  from the dig's first tick (l.187, l.188); after the collapse's opening the loop's own opening follows
  (l.187 against l.192, said to the lead).

NOT DONE (each behind an it.todo, each named under WAITS in its file's head):
- Eight numbers the LA4 cards write with no name (mailed to the data agent, 3:42 AM MT): the cone's 60
  degrees and the 2.0 L clear approach (the Roc: handed in, so Buck the Downdraft is off in the game until
  they are named); the fork's 4.0 L, 2.0 L and 1.0 s (the Khan); the wake's 5.0 L, the Landing ring's 1.4 L
  and its 1.0 s fill (the Gold-Thief).
- The Gold-Thief's dive and breach (l.187): needs those three numbers and a beat that takes the body under
  (asked of J2, 3:42 AM MT). Until then a dig the rider does not reach ends with no dive and R3 follows.
- The Khan's V-fork marks and trails (l.157) and what the snapped tether does to the guards (l.158): the
  role's (asked of J2 in the same mail).
- The Roc: no pillar is measured for the clear approach (CONTRACT 3); S2's rolling drum (l.128,
  greatroc.roll_*) is the land's own S2, the role's kit, not built by me.

## SIGNS A (J3), LA3, the Blighted Mire: three signatures. Dec 3, 2026, 3:31 AM MT
Branch agent/signs-a, rev 1122d96: holds agent/boss-2 09be63f and main fa0ae7a1 (T22).

Files (mine, and nothing else of src/sim/boss/):
- src/sim/boss/skylord-la3.ts, tests/sim/boss/skylord-la3.test.ts: Feeding Reach, the Mosquito Queen (LA3 l.109 to l.114).
- src/sim/boss/warlord-la3.ts, tests/sim/boss/warlord-la3.test.ts: Empty-Bank Clapper, the Drowned Bell-Captain (LA3 l.139 to l.145).
- src/sim/boss/runner-la3.ts, tests/sim/boss/runner-la3.test.ts: Committed Landing, the Toadback Smuggler (LA3 l.167 to l.172).

MEASURED on 1122d96 (the code's rev; the report's own commit changes this file only):
- npm test exit 0: 245 files, 244 passed, 1 skipped; 3,442 tests passed, 0 failed, 51 skipped, 14 todo.
- npm run build exit 0; npm run mathcheck exit 0.
- The three LA3 test files alone (npx vitest run tests/sim/boss/*-la3.test.ts): 3 files, 58 passed, 4 todo.
- Mutation check (point 9; python3 /tmp/mut/run.py, each number's name swapped for another, each rule's
  "return null" or "continue" switched off): skylord-la3 12 of 12 caught; runner-la3 8 of 8 caught (a first
  run: 9, 8 caught, 1 lived: a guard in `shies` that the rule after it already covers; removed); warlord-la3
  11 of 11 caught. The script does not switch off a "return false": the three such rules of `rung`
  (warlord-la3.ts) are each held by a named test instead (the window, the range, the second hit). STATED.

The lead's question on LA2 (2:40 AM MT), which guard lived and why none stands: warlord-la2.ts, in `beat`,
`if (!ring) return null` on `fight.ring`. A boss fight always has its ring (the role lays it before any seam
is asked), so no test can reach the line and its mutation lived. The guard was removed before a3854b5 (the
line reads `const ring = fight.ring!`), so the 41st mutation no longer exists: 40 of 40 stand caught. MEASURED
at a3854b5.

What each gives its role, by the seams (STATED from the files' heads; proved by the tests named above):
- Feeding Reach: a beat at the joint after the Whine, before the rest: a Hit sector from her body's edge
  toward the rider (queen.meal.cone_L, cone_deg), a neutral scent circle (scent_L), clearOf the rim and the
  cone; `beatTick` smells the rider at any strike tick and, with nothing smelt, opens her queen.meal.open_s.
- Empty-Bank Clapper: after W2 a toll's beat (neutral line to the chosen stand, neutral approach circle of
  the empty bank's clapper; tell bellcaptain.bank.tell_s, then the window bellcaptain.clapper.window_s as
  the beat's recovery); on expiry the second toll to the other bank; struck in the window from inside
  bellcaptain.clapper.range_L, `beatTick` ends the toll, opens him bellcaptain.clapper.open_s and no second
  toll shows. Through the role: MEASURED, the parts run tell, recovery, tell, recovery with the data's ticks.
- Committed Landing: at R3's lock the end ring (smuggler.hop.radius_L, a Hit for smuggler.hop.impact_s) and
  the neutral inside tick; `tick` watches the catch zone (smuggler.hop.catch_range_L) in the standard
  opening after the ring stops hurting; `shies` then holds him for the rest of smuggler.hop.open_s from the
  impact. Through the role: MEASURED, open ticks(smuggler.hop.open_s) unbroken from the impact.

PICKS (each a PICK comment with the card's line in its file):
- skylord-la3.ts: the joint is the first after the Whine before the rest (l.110); the cone's point is on her
  body's edge toward the rider (l.112); "inside the rim" is the rider's middle, the rim's line inside (l.113).
- warlord-la3.ts: the stands are the two ends of the ring's level line (l.140); every sequence's first toll
  points to the first stand, the second to the other (l.140, l.135); the neutral line is one line of no
  width from the Captain to the stand (l.140); the window is the first toll's recovery and the circle shows
  from the toll's first tick (l.141); the opposite transfer is held bellcaptain.clapper.window_s too (l.141,
  l.145); "cannot be reached" is the straight line at the build's riding speed (l.142); "from inside its
  circle" is the rider's middle (l.142).
- runner-la3.ts: the ring's middle is the lane's end (l.168); the inside tick is on the ring's rim toward
  the arena's middle (l.168, l.170); the catch zone is a circle of catch_range_L about the tick (l.170);
  "arrives" is his middle in the zone on a tick of the standard opening after impact_s (l.170).

NOT DONE (each behind an it.todo, each named under WAITS in its file's head):
- The Smuggler's end ring as a hazard: the Runner's role does not ask at R3's lock; `landing` is asked of J2
  (mail 3:13 AM MT). Until then no ring is marked in the game and, by l.171, no special opening is held.
- The Bell-Captain's guards (walk to the bank, harmless, held) and the clapper as a target with its hit
  brought to `rung`: asked of J2 in the same mail.
- `bellcaptain.bank.inset_L` is not in src/data on this tree (asked of the data agent, 3:13 AM MT; answered
  3:28 AM MT: it is in DV16 d79eb59, not yet on main): the signature takes the distance by hand-in and is off
  in the game until that rev is on main; then the hand-in goes for the named read. The same rev names the
  three LA2 numbers (hart.bramble.reach_L, hart.bramble.clear_L, hart.unreachable_max_s): runner-la2.ts
  reads them when it lands. STATED from the data agent's mail.
- The clapper's size as a target: no card line gives one (LA3 l.139 to l.142; l.122 and l.125 name the
  bells, no width in L): the manager's to name, by the lead's rule of 2:30 AM MT; handed in by the test.
- The Queen's helpers' hold (CONTRACT 3) and her needle's weapon point (data).
- One merge commit of this branch, a3c61b9 (the merge of agent/boss-2 09be63f), was pushed without the
  trailer line: pushed work is not rewritten, so it stands; every other commit of mine ends with it. MEASURED:
  git log --merges --format='%h %(trailers:only)'.

## O55, the loan under the real rules: one new test file. Dec 3, 2026, 2:42 AM MT
Branch agent/cards-chests, on 1b91a26 (holds main d3960359). Row O55 of work/OWED.md rev 1 (the mapper's mail of 2:40 AM MT).

File: tests/sim/cards/loan.real.test.ts (new; no rule changed, src/ untouched).

What it rides (createSim with buildModules(), the real rider, field and weapons; the hand earned by a gem of a
level's need under the rider; every ride checked by checkReplay):
- A3, E1: each of the eight found weapons, lent, is in the run's pool and a legal pick at Ride, takes no slot, and
  adds nothing else to the pool; not lent and not bought it is not in the pool.
- B2, E2, E3: on every seed the first hand holds the loan first, a new weapon at the first rank that meets the
  guarantee, and the handOpened event of that step names it; with no loan no found weapon shows; with the weapon
  row full the loan is not reserved and no weapon is put out.
- J15, C2, E4: Reroll leaves the loan in its place, spends one Reroll, changes an unprotected card.
- E4: Hold reserves it for the next hand (shown held, still new, not owned); Banish (after its confirm) takes it
  out of this run's legal picks and out of the later hand, its place filled; Skip spends no charge, takes no loan,
  and the loan is then an ordinary card (a later hand shows it on some seeds, not on all).
- E2, the pick: one test a found weapon, skipped while the weapon has no file (the registry throws on a pick of
  it); they start by themselves when the files stand.

MEASURED:
- npx vitest run tests/sim/cards/loan.real.test.ts: 24 passed, 8 skipped (the eight picks: no found weapon has a file on this tree).
- Mutation check on src/sim/cards/hand.ts (each run on a changed copy, the file restored after; git status clean of it):
  5 mutations (the loan not admitted to the pool; not reserved on the first hand; reserved without asking legality;
  reserved on every hand; not kept by a Reroll), 5 caught, 0 lived.
- The whole run on this tree (the commit adds the report's own lines after it): npm test exit 0: 193 files passed,
  2,859 tests passed, 0 failed, 83 skipped, 3 todo (before this file: 192 files, 2,835 passed, 75 skipped).
  npm run build exit 0. npm run mathcheck exit 0.

NOT DONE, and whose:
- STATED (rg of src/ for "loan": src/sim/cards/hand.ts, src/sim/contract/types.ts and state.ts only): nothing in
  src/ reads the reveal schedule (E1) to write RunStart.loan at Ride; createState leaves it null. The tests give
  the loan in the start, as the contract gives it. Who writes it at Ride is not the cards' (the run's start).
- E3 (the reveal flag, the Armoury, the Store and Loadout sale, "Weapon revealed" on Results) and E5 (the buy) are
  the save's and the screens': the sim's part is the handOpened event, held above.
- E2 "the loan remains eligible later if space opens": no ride frees a weapon slot here (a fusion would); held on
  the rig only (tests/sim/cards/weights.test.ts).
- The pick of a loan in a real ride: UNKNOWN until a found weapon has a file (8 tests skipped).
After it, on agent/cards-chests: the merges of main d8ad8b5b (824ae5a) and fa0ae7a1 (2eb1655). MEASURED on 2eb1655,
3:16 to 3:23 AM MT: npm test exit 0: 236 files, 235 passed, 1 skipped; 3,371 tests passed, 0 failed, 91 skipped,
3 todo; npm run build exit 0; npm run mathcheck exit 0. (This section is copied here from that branch's report
so that both branches' reports agree.)

## SIGNS A (J3), LA2, the Blackwood Weald: three signatures behind the beat seams. Dec 3, 2026, 2:38 AM MT
Branch agent/signs-a, cut from origin/agent/boss-2 7e69325, merged with it at 8781c30 (holds main d3960359).

Files (mine, and nothing else of src/sim/boss/):
- src/sim/boss/skylord-la2.ts, tests/sim/boss/skylord-la2.test.ts: Bare-Wing Volley, the Hollowmoon Owl (LA2 l.112 to l.117).
- src/sim/boss/warlord-la2.ts, tests/sim/boss/warlord-la2.test.ts: Broken Hunt Count, the Wolfmother Thane (LA2 l.139 to l.144).
- src/sim/boss/runner-la2.ts, tests/sim/boss/runner-la2.test.ts: Bramble Cutoff, the Reliquary Hart (LA2 l.166 to l.171).

MEASURED on this tree (before the commit; the commit adds this report only):
- npm test, exit 0: 198 files passed, 2,864 tests passed, 0 failed, 35 skipped, 12 todo.
- npm run build, exit 0. npm run mathcheck, exit 0 (the same bits in Node and Chromium on 15 lists).
- npx vitest run of the three LA2 test files: 82 passed, 3 todo. npx tsc --noEmit: exit 0.
- Mutation check (point 9), 41 mutations over the three files (each number's name swapped for another, each
  rule's "return null" or "continue" switched off): 40 caught by a test, 1 lived (a guard on a ring that can
  never be missing in a fight, in warlord-la2.ts); the guard is removed, so no live mutation stands.
  The run before the seams: 47 mutations, 44 caught, 3 lived; each of the three then got a test or a rule change.

What plays through the role (role-driven tests on roleFixture, J2's seams of beat.ts):
- The Owl: the volley is one beat in the place of the second Swoop's perch, six Hit lanes, three a wing; a hit on
  the stripped side in the counter window opens it for owl.feather.open_s.
- The Thane: after the whole Rallying Roar a beat for each counted wolf (at most wolfmother.hunt.max_wolves), the
  wolf's Cut-in lane by the enemy card's own numbers; a hit on her in the first wolf's recovery blanks the count
  and opens her for wolfmother.hunt.open_s.
- The Hart: at R1's lock the rings link into the neutral wall for hart.bramble.life_s (spill seam); a hit on the
  hinge from the inside flank within hart.cutoff.range_L, once a link, opens it for hart.cutoff.open_s.

PICKS (each a PICK comment with the card's line):
- skylord-la2.ts: it faces the ring's centre (l.113); the quills leave the body's edge (l.113); the hit's side is
  the rider's side at the hit (l.115, the role tells no place of a blow); no volley unless every quill can fly (l.116).
- warlord-la2.ts: the count starts at the rest's joint after the whole W2 (l.140); the order is the order she
  called them in (l.140); the bearing is wolf to rider, locked when the lane shows (l.141); the lane starts at the
  wolf's middle (l.141); a wolf whose lane would cross the ring wall is not counted (l.134, l.143); a hit in the
  first wolf's recovery opens her with one wolf as with two (l.142); the wolves are her guards of the Pack Flanker.
- runner-la2.ts: the wall is the rings R1 lays, fewer than five where a ring would fall beyond the ring wall (l.168
  against ENEMIES-bosses.md l.154); the Hart's side and the inside of its bend are the ring-middle side of the
  wall's line (l.168); the range is middle to middle (l.169); "from the side" is nearer the line across its body
  than its heading (l.169); the blow comes from where the rider is (the role tells no place of a blow).

FAULTS of the plan, with my pick:
- LA2 l.168 "a wall 6.0 L long" of five rings against ENEMIES-bosses.md l.154 (no ring beyond the ring wall): by
  the role's flight along the ring wall some of the five fall outside. Pick: the wall is the rings laid.
- LA2 l.168 names no place of the gap, and R1's line points from the Hart at the rider who chases it, so a disc
  lies under or beside him and a link is rarely legal. Pick: a link only for a rider already on the Hart's side.

NOT DONE (3 todo tests in tests/sim/boss/runner-la2.test.ts):
- The reach to the gap, 2.4 L (l.168): no name in src/data; its line is with the data agent.
- "within 0.58 L of his body's edge" (l.168, l.170): no name in src/data; its line is with the data agent.
- The gap's own check (EscapeGap, l.168): waits for the gap's place.
- The Hart is proven on the land-1 fixture with the signature's land swapped: the Runner's kit throws for land 2
  ("names no setting that ends in .unreachable_max_s", LA2 l.172 writes zero with no name). Told to J2 and to the data agent.

WAITS (named in each file's header): the place of a hit (the role's hit tells the damage only); a ring as a real
solid, the wolf's body down its lane and the other guards' hold, the Owl's log as a solid (all CONTRACT 3).


## CARDS P2 (E1), wave 0: new test files only. Dec 3, 2026, 12:59 AM MT

Branch `agent/cards-chests`. Four new test files; no file of `src/` and no older test file is touched
(wave rule 2: new files only until T21 LANDED). `src/data/MANIFEST.json` is not moved.

### What each file holds

**1. `tests/sim/cards/relics.test.ts`: a test a relic (12), its effect whole against the plan's row.**
105 tests: 102 passed, 3 todo (MEASURED: `npx vitest run tests/sim/cards/relics.test.ts`).
Each relic is given through `cards.grant`, rank by rank (the row's columns "Rank 1" to "Rank 5" of the data,
BALANCE-build.md l.9 to l.22); the effect is then measured where it lands, with the real module that owns it
(the weapons' Longbow and Greatsword against a recording enemies module; the real rider; the real field; the
real chests), and the expected number is computed from the row and the stat order (BALANCE-build.md l.28 to l.43).

| Relic | Proved by (test names, a rank each) |
|---|---|
| `relic_whetstone` | "rank N: the Longbow's arrow lands the row's hit times one and the relic's share" |
| `relic_hourglass` | "rank N: the Longbow looses once every row period over the rate, to the tick" (rank 0 to 5); "each rank looses sooner than the rank before it" |
| `relic_grimoire` | "rank N: the Greatsword's cut reaches the radius times one and the relic's share" |
| `relic_fletching` | "rank N: the arrow is there sooner by the row's speed times one and the relic's share, and flies no farther"; "rank by rank the arrow is there no later, and sooner at the cap than at the first rank"; "rank N: one arrow hits one foe, the row's pierce more, and the relic's pierce more again" |
| `relic_quiver` | "rank N: a shot looses the row's arrows and the relic's more, each bonus arrow at its rank's share of the hit"; "rank N: on a lone foe one bonus arrow of a shot hits and the others do not" |
| `relic_reliquary` | "rank N: the stat order holds the duration: one and the relic's share"; "the plan gives a duration to weapons of the armoury alone; each is owed its proof below"; 3 `it.todo`, one a weapon the table marks (see NOT WHOLE) |
| `relic_barding` | "rank N: a Hit, a Heavy hit and a Graze each take so much less of the rider, never under the floor's share"; "rank N: a hit no greater than the armour still takes the floor's share of itself" |
| `relic_gilded_spurs` | "rank N: the knight rides the ride speed times one and the relic's share, under the cap" |
| `relic_trolls_heart` | "rank N: a wounded knight's maximum rises to the row's share and his health by the same"; "rank N: the wound mends by the row's health a second, and no further than the maximum" |
| `relic_lodestone` | "rank N: the real field pulls in every gem and every coin inside the reach times one and the relic's share, and none outside" (rank 0 to 5) |
| `relic_scholars_crown` | "rank N: a gem the real field collects and the fight's payout are credited at one and the relic's share; Skip's credit is not" |
| `relic_gamblers_bones` | "the table's crit column is the row of the data on the base chance, under the cap"; "rank N: each arrow that lands crits exactly when its own roll of the crit stream falls under the table's chance" (rank 0 to 5); "more arrows crit at the cap than with no relic, on the same rolls"; "rank N: the real chests drop a chest from an elite on the table's odds, roll for roll, and keep its gold"; the same "from a later middle boss"; "Bones taken after the drop do not move a chest already on the ground" |
| all | "every relic of the plan's table has its test above" |

**2. `tests/sim/cards/tools.real.test.ts`: the tools, used, under the real loop.** 8 tests, 8 passed (MEASURED).
Rides of `createSim` on the registry of the game; every press is an input of the loop and is in the replay.
- "a Ride is given starting_rerolls, starting_banishes, starting_holds, and extra_reroll_charges and chest_redraw_charges when owned" (C1, D6)
- Reroll (C2): "each Reroll spends one charge on the redraw, gives a different legal set with no item twice, keeps the guarantee, and starts the guard anew; at zero it does nothing"
- Hold and Skip (C3, C5): "Hold spends one charge, badges the card and keeps the hand open; a Reroll leaves it in its place; Skip pays its share of the hand's cost, unmultiplied; the item lands held in the next hand and is not held on"; "picking, in the same hand, the very item just reserved releases the reserve and refunds the charge"
- Banish (C4, C6, A5): "asks first, Cancel does nothing; Confirm spends one charge, flags the item for the run, refills its place once with a fresh item of the old guarantee, keeps the other cards and the hand; no later hand shows it"; "a carried item banished keeps its slot and its rank, and nothing gives it a rank more: no hand, and no place of the chest that follows"
- The whole ride: "Reroll, Hold, Banish and Skip are used in the hands and Redraw in the chest: each event is counted, each charge is spent once, and Collect gives the redrawn places" (toolUsed reroll 1, hold 1, banish 1; handSkipped 1; chestRedrawn 1; the inputs of the replay file in the order pressed; equal on replay); "the same seed gives the same ride with its tools; another seed another"
The chest's Redraw has its own older tests under the real loop in `tests/sim/chests/five.test.ts` (E FIVE).

**3. `tests/sim/chests/fusions.real.test.ts`: a chest fuses each of the six.** 13 tests: 5 passed, 8 skipped (MEASURED).
Two tests a fusion, in the catalogue's order, each `it.skipIf` the fusion or a parent has no file in
`src/sim/weapons/registry.ts`. Today Unbroken Charge and Comet Flail run; Stormward Snares, Frostfire Maelstrom,
The Wild Hunt and Cathedral of Dawn are skipped and go live when their weapons stand.
- "<Fusion>: with <parents> at rank_cap the chest offers it beside Not now; chosen, it takes the first place; Collect fuses, into the earlier parent slot, and both parents close" (D3, D4, D5, D6: the Redraw keeps the fusion; nothing before Collect; both elements at the final stage; the fused weapon fires a second of ticks; equal on replay)
- "<Fusion>: Not now keeps every place for ranks and the recipe for a later chest; an evolved parent still counts; the choices stand in the weapons' list order" (three chests in one ride)
- "the plan names six fusions, each with two parents of the armoury; the two of Phase 1 stand, and each one that stands is fused above"

**4. `tests/sim/cards/armoury.real.test.ts`: every weapon (18) and relic (12) through the hand and the chest.**
141 tests: 109 passed, 32 skipped (MEASURED). The 32 skipped are the eight weapons of Phase 2 (cinder_hatchets,
pyre_nova, rime_glaive, iron_snares, rune_stones, storm_falcons, saints_ray, plague_mire), four tests each;
their fifth, the deal, runs today.
- the pool (A1, A3): "with every unlock bought the pool is the 18 weapons and the 12 relics, in the stable order, and no fusion or evolved form is a card"; "with none bought the pool holds the starter, the weapons open from run 1 and the relics, and no found weapon"
- the hand, an item: "<Item>: in the pool from run 1 | only with its unlock bought; a hand deals its card with the exact rank the pick gives" (all 30 run); "<Item>: picked, it takes a <kind> slot at the card's rank and the world rides on with it"; "<Item>: the one legal pick of a full build, each hand shows it one rank higher; at rank_cap it is dealt no more and the hand is the fallbacks"
- the chest, an item: "<Item>: a chest gives it one rank a place, up to rank_cap, and gold for a place past it"
- the chest, a weapon: "<Weapon>: at rank_cap with <relic> carried the next chest offers <evolved id>; Collect evolves it in its own slot, and it is no card and no rank target after"
- "the catalogue names 18 weapons, each with a relic of the 12 and an evolved form; the ten of Phase 1 stand"

### NOT WHOLE, and what I found

1. **Reliquary has no effect in play today.** MEASURED: `rg durationMult src/sim/weapons` names `stats.ts` alone
   (the writer); no weapon file reads `build.derived.durationMult`. STATED: the plan gives a duration to three
   weapons only (BALANCE-weapons.md l.1218, column "Duration (Reliquary)": Iron Snares' armed life, Rune Stones'
   stone life, Plague Mire's pool life), and none of the three has a weapon file. So the test proves the stat
   order's value a rank and holds three `it.todo`, one a weapon. The proof in play is owed with those three
   weapons (the weapons agent's files; my test file takes the three tests when they stand).
2. **A found weapon without a file cannot be picked.** STATED (src/sim/weapons/registry.ts: `weaponOf` throws on
   an item no file is written for): a run whose `poolUnlocks` names one of the eight is dealt its card (MEASURED:
   the deal tests of all 18 pass) and would throw at the pick. Not reachable from a screen today (UNKNOWN whether
   any screen can buy an unlock yet); closed when the eight stand.
3. The skipped tests (8 of the fusions, 32 of the armoury) were never run: whether they pass with the new
   weapons is UNKNOWN until those stand. They read the registry, so they start by themselves.
4. The Longbow and the Greatsword stand for "a weapon" in the relic tests (one opted-in weapon a stat). That
   every weapon opts in as its own row says is the weapons' own tests, not these.
5. The loan (exact-rules, section E) has no ride of the real rules here; its rules are held on the rig in
   `tests/sim/cards/hand.test.ts`.

### PICKs of this rev

None new: the four files are tests and settle no rule. The standing PICKs of the rules are unchanged (list in
the E REV section of my earlier mails; `work/PICKS.md` is the lead's).

### CONTRACT 3, item 8 (the call of the cards at a Clear)

Mailed to /root/phase1_mapper, Dec 3, 12:40 AM MT: CHANGE. `CardsModule.atClear?(state, ctx): void`, optional;
the field calls it in beginClear after it sets the phase 'settling' (exact-rules l.85, F4). Striking the ask
loses no behaviour: the stand-in (`cards.gainXp(state, ctx, 0, 'clear')` from the chests' payUnopened) is held
by `tests/sim/cards/real.test.ts`, "a hand pending at a Clear that settles no gem is dropped too...".

### Whole run

MEASURED on 96d0e77 (the head under this report's own commit; main 89d4251 merged in), Dec 3, 12:55 to 12:58 AM MT:
- `npm test`: exit 1. The plan-values check passed; `tsc --noEmit` clean; vitest: 168 files, 167 passed, 1 failed;
  2558 tests: 2482 passed, 1 failed, 72 skipped, 3 todo.
- The one red is `tests/sim/boss/ring.test.ts`, "he slides along it: what he rides along the wall stays, what he
  rides into it is lost". It is not of this package: it came into this branch with the rider's solids (ba5868b,
  merged for E SOLIDS) and was red on 580a43f before any file of this wave (164 files, 1 failed, MEASURED then).
  STATED: its cure is on origin/agent/boss (4cd96e2); it goes with T21.
- The 72 skipped: 32 that stood before this wave, 8 of the fusions, 32 of the armoury. The 3 todo: Reliquary.
- `npm run build`: exit 0 (dist/ 698 files, 13.04 MiB; 0 outside addresses).
- The commit of this report adds this file alone; nothing run changed after the measure.
