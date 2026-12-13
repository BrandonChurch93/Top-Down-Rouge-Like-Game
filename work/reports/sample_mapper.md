# The land rules of lands 7 and 8 (L2), agent sample_mapper, branch agent/land-rules-78

Newest on top. Times in Mountain Time. MEASURED means I ran it and read the output; STATED means a line of
the plan or of a mail; UNKNOWN means neither. One report file, one history: below the land rules' entries
stand the entries of the lords of lands 5 to 8 (branch agent/lords-2, to its rev 10, 6c0fc5f2), copied
whole from that branch on Dec 3, 2026 (this branch's own copy of the file was older than rev 7). The
frame of the land rules is the enemies' agent's (work/reports/enemies_builder.md).

## O3141, MY PART: the Giant Marble Acolyte enters as a file; the land rule answers the sixth word; two commits over the contract builder's word, for a round after the tenth; the card stays OWED on the boss's side (Dec 13, 2026, 10:11 AM MT, clock read now)

- THE RULING, STATED (the lead's kp133 (2) and ct151, from my own mail): the card `game-plan/boss-cards/LA8-dawnreach-terrace.md` l.220 stands as written and is OWED; "ONE PIECE for a round after the tenth, a failing test first"; the part in gridPart of `src/sim/enemies/formation.ts` and its test are mine, the word `landRuleArrival` the contract builder's, the call at the arrival the boss builder's, the read of the whole floor reader 9's.
- THE HEAD: branch `agent/sample-mapper-o3141-arrival` = `61f39074f1560a1c0d881ccfeb74a8cbbc11eac5` at origin (MEASURED by one read back, 10:05:09 AM MT), over `fa79d8d1abe2ddcbef29354663b886aeb0374b44`, over the contract builder's `79c30f9c82c572bef4320c77c1bc42c11d91caf4`. Both commits PASSED by floor reader 2 for the prober (9:52:35 and 10:01:36 AM MT). Not joined with main `48c727d8190b75617725200e34f229c76987478a`.
- `fa79d8d1`: ONE path, `tests/sim/enemies/formation.giant.test.ts` (222 in, 4 out; 58 tests), the failing test, RED on its own tree by intent. The red that was RIDDEN was of an older text of 56 tests (9:16:01 to 9:16:04 AM MT: 11 failed, 45 passed, each by "formation.arrival is not a function"); the text as committed was not ridden on a tree without the cure.
- `61f39074`: six paths: `src/sim/enemies/formation.ts` (129 in, 13 out: `arrival`, and gridPart's part for the giant while the rule holds it); the door's three places, lines added beside, on the enemies builder's yes by path (8:56:16 AM MT; his read of the diff by sha, 10:02:02 AM MT: no line against): `src/sim/enemies/frame.ts` (10 in), `src/sim/enemies/rules.ts` (9 in), `src/sim/enemies/index.ts` (6 in, 1 out); `tests/sim/enemies/land-rule-door-arrival.test.ts` (new, 80 lines); `tests/sim/integration/stub-beside-real.test.ts` (ONE line in: the contract builder's, letter for letter, on his yes by path of 9:19 AM MT, given once more from his own hand at 9:52:57 AM MT).
- WHAT IS NOT BUILT: no line of `src/sim/boss` asks `landRuleArrival` on that tree (MEASURED: a search of the folder for the word finds no file). No giant is held in play, and no ride of Land 8 moves, until the boss builder's call lies over this head. A MOVER from the tick a rule first answers true, named so in the commit's message; no stored ride is made anew before the lead's GO (floor reader 2, STATED).
- FOUR PICKS, WORKING picks (the lead's pr247 (1), STATED; read by floor reader 2 against the card), each marked at its line with its undo. In the comment of `arrival` in `src/sim/enemies/formation.ts`: (1) the bearing: l.220 says "straight along the grid bearing" and names none of the four; the floor axis that leads most toward the rider at the first asking. (2) l.220 names no giant born within the release length of the rider; such a giant is never held. (3) l.220, "when its footing is blocked", names no footing; the stride is clipped as a push is, by the solids that stand and a locked ring's wall. In `tests/sim/enemies/formation.giant.test.ts`, above its test: (4) l.220 says "when it is hit" and names no tick; a hit by a Sapper's blast after the rule's tick of a step and before the boss's question is answered false on that very asking. Its undo: the test out.
- MEASURED, each file alone on the tree with the paths laid (Dec 13, 2026, AM MT): `tsc --noEmit` on the committed text 9:57:34 to 9:58:38, exit 0, no print (an earlier check, 9:23:40 to 9:25:38, rode before the last two turns of the tests); `formation.giant.test.ts` 58 passed (9:46:10 to 9:46:15); eleven controls, each ONE place of the code turned, ONE ride, the place laid back, each red at the count and the lines written down before (9:46:18 to 9:47:31); `land-rule-door-arrival.test.ts` FIRST RED at 9:25:59 (1 failed, 2 passed: a fault of the new test's own two lines, cured in the test on floor reader 2's read, no line of src turned), then 3 passed; and green between 9:29:15 and 9:30:03, BEFORE the test of the hit came in and not again after: `land-rule-door.test.ts` 9, `tests/sim/contract/land-rule-arrival.test.ts` 5, `formation.test.ts` 55, `formation.called.test.ts` 5, `formation.giant-call.test.ts` 14, `formation.giant.loop.test.ts` 4, `tests/sim/integration/stub-beside-real.test.ts` 134.
- A DOUBLE HOLD, the keeper's row O3720 (mine): the NEAR half of the release line of `arrival` is held by the rule's tick too and, at the first asking, by a clause of `taken`; no test asks it alone, since no caller was found by which a giant comes within the release length between the rule's tick and the boss's question. The line stays; neither cut nor tested until the boss builder's call stands. The HIT half is held by pick (4)'s test (its control fell red there).
- UNKNOWN: where in its tick the boss will ask the word. FOR A JOIN, STATED (the enemies builder, 10:05:48 AM MT): my diff of the door lies clean over main; with his line `agent/enemies-tenth` the two imports of `./rules` and `./plan` in `src/sim/enemies/index.ts` may knot, and the cure is both lines kept.
- NOT RUN: the whole `npm test`; every other file of the tree; every ride of Land 8 and every stored ride; the built game; a browser. src/data/MANIFEST.json not moved by me.

## agent/sample-mapper-o3320 (c8524023) IS DEAD: a mend of my own test, WITHDRAWN by me; the red of row O3320 was the rider standing on a food, cured at its root by the rider's head (Dec 12, 2026, 3:39 AM MT, clock read now)

- THE NAME STAYS AT ORIGIN, DEAD (the lead's sm81 of 3:37 AM, STATED: "no remote name is removed"; "say in your record that it is dead and why"): branch `agent/sample-mapper-o3320` = `c8524023ae02162a1f9eefa2d60ae3b9e9cdbadb`, ONE commit over the eighth round's cut `13e37adf6c3c4b579e45169c0d83296da99a8092`, one path, `tests/lands/look/weapon-shapes-under-the-knight-in-ten-minutes.test.ts`. IT IS TAKEN BY NOBODY AND LANDS NOWHERE. It is off the lead's lists; the landing builder and the keeper are told.
- THE ROW, STATED (the keeper's O3320, 1:52 AM and 2:10 AM): on the cut my file fails 1 of 20 at l.198, the Cathedral of Dawn's beams not met inside the ten minutes on the ride whose starter is the Saint's Ray (the star of O2636).
- MEASURED on the cut, my list of 13 lines (md5 `ae2aea16938565e39e6cd4ba14efba34`), the file alone, twice: 1 failed, 19 passed of 20, at l.198. The file is the same blob on main and on the cut.
- WHAT I SAID AT 2:21 AM, AND IT WAS WRONG AS THE WHOLE CAUSE: I read that a chest lists the evolutions before the fusions (`src/sim/weapons/recipes.ts`, `readyIn`) and the rider takes the first (`bots/policy.ts`), saw the last chest of the ride go to an evolution, and my probes (STATED, held by no test: 12 rides, 11 pairs of a seed and a starter) met the Cathedral on none. I called it "no fault of the game, a witness of one ride of old main" and asked the lead to turn the clause from held to printed. That reading of the rules is true; it was not the cause. I did not ask WHY the rider had one chest too few. My probes wrote down no place of the rider and no pickup; every one of those rides ended at full health, which I did not weigh.
- THE MEND I MADE (the lead's sm79 of 2:25 AM, my pick): the Cathedral's pair on that ride printed, held listed under the knight where met; pushed on the prober's line. On the cut, as committed, the file alone twice: 20 passed of 20; `tsc --noEmit` once, exit 0. It turned a red to green by asking less.
- THE ROOT, STATED (the lead's sm80 of 2:42 AM; the lords' builder's measure of 2:33 AM): on the cut the test rider stands on a Roast Haunch that the food's ruling of row O1949 leaves lying for a knight who misses no health; a rider who stands does not climb to the Cathedral. Cured by the riders' builder: `agent/riders-haunch` = `5403845b10b1a04e760aa3bb43589e58f073572e`, two commits over the cut (the failing test `tests/bots/haunch.test.ts`, then `bots/policy.ts`; its row O3326).
- MEASURED on `5403845b10b1a04e760aa3bb43589e58f073572e`, my list of 13 lines lacking nothing there, the file AS THE CUT HOLDS IT (blob `8ec114c5e616f0bff97912d8866187fb58f7b87c`, WITHOUT my mend), alone, twice: 20 passed of 20. Both rides print the Cathedral of Dawn's beams met first at 8:11.2, listed under him, never over him.
- SO: the clause at l.198 stays HELD as it was, on the real ride; the star of O2636 stands met. My word to the keeper to strike it and my line to the landing builder ("it comes in by one merge") are withdrawn (3:24 AM). The lead: "said, closed".
- WHAT I KEEP OF IT: a red in a test that rides the real loop is asked of the rider first (where he stood, what he took) before the clause is called a witness grown old; a probe that is to judge a ride writes down the rider's place. The reading that `tests/scenes/level/cathedral-ground.test.ts` holds the Cathedral's beams under the knight with the fusion given by the test's own hand stands (the lead's sm80; on the cut 6 passed of 6, once, MEASURED); it is the scene's list, not the real loop.
- NOT RUN: `tests/bots` (the rider's own files); the whole `npm test`; any other file on the rider's head; the built game; a browser. src/data/MANIFEST.json not moved by me.

## THE EIGHTH'S KNOT CLOSED: main e6621f0f joined under agent/land-rules-o3161 by ONE merge, the one clash in my own by-name test closed by my hand (Dec 11, 2026, 9:21 PM MT, clock read now)

- ORDER, STATED (the landing builder, 9:08 PM): my `2f6dd86c563a0b17af341d052fa08fb250f20ab6` (3 over `c8fa7029`, 282 behind) clashes with the new main `e6621f0fdf6f2c4562263d43346b18fddb1ead77` in ONE file, `tests/sim/enemies/land-rule-measures-by-name.test.ts`, one hunk (main's side by `b4f8b6a4`, O2597; mine by `b4e2d77f`, O3161); "name ONE head over the new main with the knot closed by your hand (join of main by the probers road ...)". The prober's word for the join: 9:09 PM, and for the draw of the blobs 9:11 PM.
- THE ROAD, MEASURED: not shallow; ls-remote main = `e6621f0f`, my name = `2f6dd86c`; fetch of `e6621f0f` without blobs; merge-base --all = `c8fa7029d88c70e47457b27133c6221084672c38` alone; main moved 328 paths, 311 inside my list of 13 lines (md5 `ae2aea16938565e39e6cd4ba14efba34`), 17 outside (assets-src pictures and tools, not drawn); 297 blob ids on stdin of the prober's fetch, 311 of 311 held after; `git merge --no-ff --no-stat --no-commit` with merge.renames=false, the flag GIT_NO_LAZY_FETCH=1 exported throughout. ONE knot, no second; of my 11 paths over `c8fa7029` main had moved that one alone.
- THE KNOT, as closed: both sides wrote at one place of the file's head. Main's side reworded the sentence of `fileGap_L` (held elsewhere, by the deed, since O2597); mine set a paragraph of O3161 beneath the old sentence. The joined text is main's sentence whole, then my paragraph whole. Against main's side the file differs by my O3161 lines alone (the paragraph, the import of `formationMeasures`, the three names asked, the test of the three); against my side by main's O2597 lines alone (the sentence, `HELD_ELSEWHERE` for `NOT_THE_RULES`, the title of the last test). No line of either is dropped, none new is written.
- src/data/MANIFEST.json: main did not move it from `c8fa7029` to `e6621f0f` (one blob, 7023965c); the join holds the data hand's `8cab9691`'s (1de2c2cf), as my head did. It moves against main as `8cab9691` moves it and no other way; not by me.
- MEASURED on the joined tree before the commit (ON MY LIST OF 13 LINES, each file alone and niced, the flag exported): `node tools/plan-values.mjs --check` exit 0; 32 test files, each exit 0, 407 passed, none failed, none skipped: the 31 of the entry below and main's new `tests/sim/enemies/formation.giant-call-by-name.test.ts` (2 of 2); the by-name test 8 of 8; `tests/data/seam-names.test.ts` among them. `tsc --noEmit` once, alone: exit 0, 0 lines.
- NOT RUN: the whole `npm test`; any build; the browser; any test file beyond the 32; `tests/world/kit/ui_kit.lay.test.ts`; anything on the common 12 lines.
- NOT JOINED BY ME: the data hand's `a46370cf` (O35, over `8cab9691`); it lands over this join as its builder's own.

## O3161: the Geometric Formation's two sideways bounds are asked of the data by name; ONE commit over the data hand's 8cab9691, to land with or after it (Dec 11, 2026, 8:02 PM MT, clock read)

- THE ROW, STATED (the map's O3161; the data's builder to me, 7:47 PM): "`formationMeasures` IN `src/sim/enemies/formation.ts` READS TWO SIDEWAYS BOUNDS BY THEIR PLACE AND NOT BY A NAME"; "the data names the Geometric Formation's two sideways bounds apiece ... boltSide_L ... and ramSide_L ... Values equal to what formationMeasures reads by place today, none changed"; "YOUR SWAP ... stands over 8cab9691 or lands after it; on plain main the two names are not in the data."
- THE HEAD: branch `agent/land-rules-o3161`, ONE commit of mine and this report over `8cab969176a0e91e98670a226d1c2020de58bef1` (the data hand's `agent/pipeline_builder-o3161-names`; MEASURED by the API's compare: 1 commit ahead of main `c8fa7029d88c70e47457b27133c6221084672c38`, 0 behind, 8 paths). Not over plain main: there the type `LandRuleAttackMeasure` holds neither name. Named to the lead before I began (sm134, 7:49 PM).
- THE DEED: `formationMeasures` asks `landRuleAttackNumber(CARD, 'boltSide_L')` and `landRuleAttackNumber(CARD, 'ramSide_L')`; the hand `whenLength` (a length of the card's When by its place) and the import of `measure` are gone, no reader left. The PICK that read by place is undone by its own line ("To undo: the two places below, when the data names them"). No other line of the file moves.
- THE TEST, mine (`tests/sim/enemies/land-rule-measures-by-name.test.ts`): the Formation's test of its measures now holds three (the two sideways bounds with the length at which a file lets go), each the number that stands in the data's place and not the card's own; the last test counts the two new names as asked by the rule's hand. MEASURED before the swap, on 8cab9691's own bytes: 7 of 8 passed and 1 failed (the last test: the view holds two names the file did not count), so the data hand's head alone leaves this file red; with the swap 8 of 8.
- THE EXITS, MEASURED by me on this head's tree, one file at a time, niced, on my seat's list of 13 lines (md5 ae2aea16938565e39e6cd4ba14efba34, not the common 12): 31 test files, 31 exit 0, 405 tests passed, none failed or skipped: the 13 of `tests/sim/enemies` that hold the Formation and the land rules (the by-name test, `formation.test.ts`, `.aims`, `.called`, `.edges`, `.giant-call`, `.giant`, `.giant.loop`, `.share`, `land-rule-door`, `land-rules-ride`, `rule-carriers-lessons`, `rule-keep`); `tests/data/seam-names.test.ts`, `seam-names-in-play.test.ts`, `land-rule-attacks-in-play.test.ts`; `tests/sim/boss/giant-death-land-rule-la6-la8.test.ts`, `land-rule-real.test.ts`; `tests/no-clock.test.ts`; the 12 test files of `tests/lands/la8`. `tsc --noEmit`, once, alone: exit 0, no line; `node tools/plan-values.mjs --check`: exit 0.
- THAT NO NUMBER MOVED is held by the data's own test (`tests/data/seam-names.test.ts`: each name equals the length of the card's When at the place the hand read) and by the rides of Land 8 above, which pass unmoved.
- NOT RUN by me: the whole `npm test`; `npm run build`; `npm run replay`; the pipeline's own tests and `node pipeline/data.mjs --check`; any test that needs the pictures of `assets-src` (my tree holds 1,650 of its 14,064 files); any browser.
- `src/data/MANIFEST.json`: MOVED ON THIS HEAD BY THE DATA HAND'S COMMIT 8cab9691, by no commit of mine.
- A LINE GONE STALE IN ANOTHER OWNER'S FILE, said to him, not touched by me: `tests/data/seam-names.test.ts` l.173 to l.174 says formation.ts "reads them by place".
- HOW THE SEAT GOT THE HEAD (said whole to K1): the commit fetched by its full sha without blobs; its 8 blobs I read by the API and wrote with `git hash-object -w`, each id equal to the tree's, BEFORE K1's word came that this road is ruled by nobody; they stay as they are until the lead has spoken; I write no more into the store by hand.
- ADDED TO THIS RECORD AFTER THE COMMIT b4e2d77fb22768e579c8f48422c6b10340ebf8e5, a commit of the record alone (8:04 PM MT, clock read), on K1's word of 8:03 PM:
  - THE FLAG: the 31 test files, `tsc --noEmit` and `plan-values --check` above ran with `GIT_NO_LAZY_FETCH=1` exported in their shell; no test failed for the flag. ONE run stood without it, before K1's word of 7:50 PM: the by-name test on 8cab9691's bytes (the 7 of 8 above); MEASURED after it: no pack and no tmp_pack came of it (53 packs, the newest the fetch's of 7:50 PM).
  - THE 8 IDS WRITTEN BY HAND (`git hash-object -w`, each reckoned first without `-w` and equal to the id in the tree of 8cab9691, 8 of 8): `5e9cd8cf6ba0db34f3462b6758995ebbc9b751a8` pipeline/README.md; `bd843833adf65bb6bb153d32f4939dabd440dea6` pipeline/landrule-numbers.where.tsv; `1de2c2cfcf0e2245695da175b5299260d23d6109` src/data/MANIFEST.json; `6bfe4ee50e6ff232070e1029842c0d1ae51fc757` src/data/provenance/views.json; `f0288804ccbd6c183046cab05dfab04e8411210b` src/data/views.json; `5d9761734af661268cd1ceed3943f99ceed845ad` src/data/views.ts; `0d26583a0ba55d1fb403a809fc81bfba5a4c3f22` tests/data/seam-names.test.ts; `e11cfe0df188d99bcc0898cbeea2ac430cc21f4e` work/reports/pipeline_builder.md. All 8 paths lie inside my list of 13 lines.
  - THE LEAD'S YES, STATED (his sm76, 8:02 PM): "THE 8 BLOBS YOU WROTE BY HAND STAY: each id was reckoned first and equals the id in the tree of the data builders 8cab9691 ... nothing is taken out again. FROM NOW nothing is written into a store by hand on any seat; the road is the probers fetch of ids, and the flag stands in every shell. YOUR PUSH of agent/land-rules-o3161 MAY GO". The fault was mine; I do not repeat it.
  - THE PUSH: b4e2d77f was pushed plain at 8:03 PM on the lead's sm76, BEFORE K1's word of 8:03 PM reached me that the record must first hold these lines; MEASURED: exit 0, `ls-remote` read b4e2d77f back, 53 packs before and after. This commit of the record follows it by a second plain push.
- PICKS: none of the game; one PICK fewer. No number of the game is typed.

## ONE HEAD IN THE PLACE OF ad939708: the data's line bb6ccb08 and the lords' builder's O397 5acc37a8 under my line by one merge each; the by-name test holds by name for the frame too (Dec 10, 2026, 8:01 AM MT, clock read)

- ORDER, STATED (the lead's sm25, 7:54 AM): 76e2b79d is not listed (it held the data's line at 67f3bb8f; the knot with 5acc37a8); "lay bb6ccb08 and 5acc37a8 under your line by ONE merge each, never a rebase; cure the test so that it holds by name; run it and your own files alone; and name ONE head in the place of ad939708, with the exits." His order came while the entry below was being pushed; it stands as what was done at 7:54, and this entry is over it.
- THE HEAD: branch `agent/lords-followup`, over `aa419815ed2abb7cd925644c38a50aab455795e1` (the entry below): the merge of the data's line `bb6ccb08e205a57e15c024ea2157b8914103a144`, clean: `efd833ede80d9f071c9dd5e23afc3896181f8359`; the merge of the lords' builder's `5acc37a85a9dd0f1d921f25cf3ced0c214b22c39`, clean: `07e4ea0c5b20eafbeac542411246ebc67bfb95a6`; the test's cure `ab26f9b5fa6a808373af53a354cff48c4444f447`; this report. Under it, unchanged: ad939708 (O375, with O2597), the one merge of main 57b00891 (`6024d5b6`), the follow-up's word (`f61d4b11` red, `d4a2b22e` the swap), the two mends of the entry below. TOLD PLAINLY: the data's line is merged twice in this history, at 67f3bb8f (7:15 AM, before it was handed in) and now at bb6ccb08 (two commits over it); to have it once would take a rebase, which is barred. `agent/lords-o375` `e7df1eb1` (pushed 7:53 AM) lies under this head and is no second head.
- THE CURE OF THE TEST, test only: with O397 under this head the frame asks `open_s` by its name and reads no raw words of a Recovery, so the leave the test gave the frame is gone. For the cards of the four lords, while they are built as the frame builds them: (1) no measure is read by its place at all; (2) every name the view holds, `open_s` among them, is asked of the data by that name (what was asked is kept to the four lords' own cards: the frame's two shared cards are held by the lords' builder's `reads-by-name.test.ts`); (3) the raw words of a card are read by no one. The mends of 7:53 (the frame left free) are superseded by this in the same file. SHOWN TO BITE, MEASURED: with main's `cards.ts` (the frame by place) laid over for one run, 3 failed of 6 (12 reads by place; asked 143 against held 155; 29 raw reads); taken off again, status clean.
- THE EXITS, MEASURED by me on this head's tree, one run at a time: `tests/sim/boss/lords/late-lords-by-name.test.ts` 6 of 6; every test file of `tests/sim/boss/lords` (103 files: the four late lords', the lords' builder's with his four of O397) and `tests/data/seam-names-in-play.test.ts`: 104 files, 103 passed and 1 skipped; 1,586 tests passed, 19 skipped, 0 failed; `node tools/skips.mjs --check` PASS; `node tools/plan-values.mjs --check` passes; `npx tsc --noEmit -p .` exit 0. Which file skips I did not look up (the skips check holds the kept list).
- NOT RUN by me: the whole `npm test`; `npm run build`; the stored rides and `tests/lands`; the pipeline's own tests and `node pipeline/data.mjs --check`; any browser.
- `src/data/MANIFEST.json`: MOVED ON THIS HEAD BY THE MERGES OF THE DATA'S LINE, by no commit of mine; MEASURED: the file is byte for byte bb6ccb08's (sha256 begins ccb835e688a6b04a; main's begins f5ca914022190707).
- PICKS: none of the game. Of the build (rule 24): the test now holds the frame's deed for my lords' cards, by the lead's word; to undo, the mend of 7:53 (`f9540d41`) is the file with the frame left free. No number of the game is typed.

## THE KNOT WITH THE LORDS' BUILDER'S O397, MENDED IN MY TEST: the by-name test holds the four hands' own and leaves the frame free; two heads move, each by a test alone (Dec 10, 2026, 7:54 AM MT, clock read)

- THE KNOT, STATED by the pipeline builder (7:46 AM) and then MEASURED by me: over the lords' builder's `agent/lords-nine` `5acc37a85a9dd0f1d921f25cf3ced0c214b22c39` (O397), which turns the frame to the name too (`cards.ts` `timesOf` asks `open_s` by name and reads no raw words of a Recovery; `numbers.ts` `lordKit` asks the five numbers of the two shared cards by name), `tests/sim/boss/lords/late-lords-by-name.test.ts` was red: as pushed on `76e2b79d`, 2 failed of 6 ("expected [ ...(160) ] to deeply equal [ ...(143) ]"; "expected [] to deeply equal [ 'Recovery' ]"); as on my LISTED head `ad939708`, 1 failed of 3 (the first of the two). The fault was my test's: it held what the frame does, and the frame is not these hands'.
- HOW MEASURED: no fetch, no new tree. His seven files of `src/sim/boss/lords/` (baron, cards, frame, numbers, pharaoh, vane, warden) and his `reads-by-name.test.ts` read at 5acc37a8 by `gh api` and laid over my tree for the run, then taken off again (`git status` clean after each). His head changes no file of mine (STATED by the compare: 9 ahead of main 57b00891, 0 behind). It is NOT the merged tree of the two heads; the pipeline builder's scratch merge was that (his word: clean).
- THE MEND, test only, no code of the game moves: (1) in "every name the view holds ... is asked of the data by that name": what was asked is kept to the four lords' own cards and to names that are not the frame's own, so the frame may read `open_s` by its place or ask it by its name and may ask what it likes of cards that are not these lords'; a name asked of one of their cards that the view does not hold, or a held name not asked, is red as before. (2) in "the raw words of a card ... are read by the frame alone": no field but the frame's own may be read, and the frame may read it or not; the count clause (no oftener for a card that holds a word) stands.
- TWO HEADS, PICK of the build (rule 24, inside my piece; no line of the plan): (a) `agent/lords-o375` = `e7df1eb188cd5a8ff60ba022e67477d7d1721f87`: ad939708, then the ONE merge of main 57b00891 `6024d5b68d388425d0b634ad0e54a2a0d7b9d972` (the same commit that already stood under the follow-up's head), then mend (1). It is O375 with no line of the data under it, for a landing of O375 by itself; ad939708 stays as named and is its ancestor. (b) `agent/lords-followup` = this head: 76e2b79d, the merge of (a) `768985acbe7d8c62308b563bdef3907d10a99e11` (clean), mend (2) `f9540d4196de5eacceb1517f3b78835ee4661d11`, this report. Either order of landing with the lords' builder's head then holds; neither head asks anything of his.
- MEASURED by me, single files, one run at a time: on (a)'s own tree (switched to): the file and the eleven files of the four lords, 12 files 233 tests green; `node tools/skips.mjs --check` PASS; `npx tsc --noEmit -p .` exit 0; with his seven files laid over, and his `reads-by-name.test.ts` added, 13 files 288 green. On (b)'s tree: the file 6 of 6 within 13 files 241 green (the eleven and `tests/data/seam-names-in-play.test.ts`); skips PASS; tsc exit 0; with his seven files laid over, 13 files 291 green (his reads-by-name in), and tsc exit 0 on that laid tree with the mend as first written (the same code; the comment moved since).
- NOT RUN by me: the whole `npm test`; `npm run build`; the stored rides; the pipeline's tests; his other three test files (hazard-card, head-turn, numbers) over my heads; the true merge of the heads.
- `src/data/MANIFEST.json`: on (a) not moved by me and not moved at all against main. On (b) moved only by the merged commits of the data's line, as before.
- A SLIP OF MINE, told: building (a)'s commit without a checkout I wrote the tree of a whole (not sparse) scratch index without `--missing-ok` (my own helper has it; I typed the steps by hand). Git began to fetch every blob the clone does not hold and filled the disk to 0 MB free (a `tmp_pack_*` of 1,799 MB in `.git/objects/pack`, "No space left on device"). No git was running after it died; I removed that one unfinished temp file and the scratch index and the disk stood again at 1,727 MB. No gc, no repack, no prune typed; no ref had moved; the tree was clean. The step was then done with `GIT_NO_LAZY_FETCH=1` and `--missing-ok`.
- No number of the game is typed.

## THE FOLLOW-UP'S WORD BY NAME: the last pattern typed in the hands of the lords of lands 5 to 8 is gone; a new small head over my listed head, main and the data's line (Dec 10, 2026, 7:26 AM MT, clock read)

- ORDERS, STATED: the pipeline builder's mail of 6:52 AM: he takes the map's rows O2543 (archon.ts) and O2544 (queen.ts) as BUILT by my O375 and offers "the follow-up's word as a named word of the data ... the swap in archon.ts and queen.ts stays yours". MY PICK (rule 24, inside my piece; no line of the plan): YES, said to him at 6:54 AM, with a third file he had not named (monarch.ts). His mail of 7:09 AM: built, `agent/data-views-words` = `67f3bb8fc53891416c609f2398f32c453eadc4e7` over main `57b00891ece29f0883179de1aeb3f2093a1a3a6c`; `lordWord(card, 'followUp')` of src/data; FOUR cards say it, the fourth (D6, the Pharaoh, pharaoh.ts) is the lords' builder's file and not mine.
- THE HEAD: branch `agent/lords-followup`, four commits of mine over my listed head `ad93970848dc96ccc28642a18eb67f6538170aa4` (which stays as named and is not touched): ONE merge of main `57b00891` (`6024d5b68d388425d0b634ad0e54a2a0d7b9d972`, clean, the tree `ec50dce27e9ebee8a88ce6c75842b2b405acac9e` that I measured at 6:36 AM), one merge of the data's line `67f3bb8f` (`79ca7468cfc2ac08a802ba98f392db8e6c40c98a`, clean), the red `f61d4b11152021188a8193480817137000f9f5eb`, the swap `d4a2b22ef1810a0b1c159ab5937322b34fd2f14d`, and this report. The trailer once on each. So this head HOLDS THE DATA'S LINE UNDER IT and lands with it or after it, never before.
- `src/data/MANIFEST.json`: MOVED ON THIS HEAD BY THE MERGE OF THE DATA'S LINE (the pipeline builder's commits; his word: to `f1b4fb7e...`), by no commit of mine. No file of src/data, of the pipeline or of the stored rides is edited by me.
- WHAT MOVED, by me: `src/sim/boss/lords/by-name.ts` gains `wordByName(heading, name)`, the same door as `byName` for a word (it throws by name where the view holds no such card; `lordWord` throws where the card holds no such word). `archon.ts` (R8, the Strike), `queen.ts` (G7, the Strike), `monarch.ts` (A5, the Recovery): the one line that read the follow-up's code off the card's raw words by a typed pattern asks the door; the three no longer import `words`. `sovereign.ts` held none. No number moves: the word is a card's code.
- THE TEST, red first: three new tests in `tests/sim/boss/lords/late-lords-by-name.test.ts`, by the deed (the lords are built as the frame builds them; what they ask is recorded), each with the named limit of the file (60,000 ms: it reads the made data; none rides the loop). EQUALITY: every word the view holds on a card of the four lords is the word the pattern of the data's own record finds in the card's raw words. THE HANDS: every word the view holds for a card of the four lords is asked of the data by that name. THE HANDS: the raw words of a card of the four lords are read by the frame alone: its own field and no other, and that field no oftener for a card that holds a word than for one that holds none (the frame's field is taken from the data's record of the frame's own measure; none is typed).
- MEASURED by me, single files, one run at a time, on this head's tree: at the red commit the file gives 2 failed, 4 passed (the equality holds already: the data is in). After the swap 6 of 6. The third test's last clause proved by itself: with monarch.ts alone put back it fails by name ("A5 ...: expected 2 to be less than or equal to 1"), then the file restored. 13 files, 238 tests green: that file, `tests/data/lord-words.test.ts`, and the 11 files of the four late lords (cards, fights, fronts). `tests/data/seam-names-in-play.test.ts` 5 of 5. `npx tsc --noEmit -p .` exit 0. `node tools/skips.mjs --check` PASS. `node tools/plan-values.mjs --check` passes.
- NOT RUN by me: the whole `npm test`; `npm run build`; the stored rides (no ride is stored anew: the word asked is the word read before, held by the equality); the pipeline's own tests and `node pipeline/data.mjs --check` (the pipeline builder's, STATED by him: 316 of 316, check 0). The data's line moved after my merge by one commit of a test alone (`3bc86cfee4fc98cb54fe3616a078d7fd4fb28a6f`, his mail of 7:21 AM): not merged, no need.
- A SLIP OF MINE, told: looking for a check of the seam of the data I started `node tools/seams.mjs`, which is the store seams' commands on dist (a browser), not that; I stopped it. It wrote nothing in the tree (status clean but my four files).
- PICKS: one, named above (the yes to the offer; the door's form follows `byName`). No number of the game is typed, in the code or in the test.

## O375: the lords of lands 5 to 8 ask the data for the numbers of their cards by name; a head of two commits and this report over the O2597 head, for the round after C (Dec 10, 2026, 5:04 AM MT, clock read)

- ORDERS, STATED: the keeper's mail of 4:33 AM: "ONE ROW of yours newly on nothing: O375 (the seam of the data: calls of measure(card, field, unit, nth) in sovereign.ts, monarch.ts, queen.ts, archon.ts, read by place and not by a name): its wait on the data is over ... What is left is your own calls." The lead's sm22 (4:45 AM): "Go on with what waits on nothing else".
- THE HEAD: branch `agent/lords-o375`, two commits and this report over `cc67f2416ff1aba89aad9b94dd14c3323a260239` (my O2597 head, whose base the lead named at 4:13 AM); so it HOLDS O2597 UNDER IT and is one head with it. The trailer once on each. `src/data/MANIFEST.json`, `src/data` and the stored rides: not moved.
- COMMIT 1, the test alone, RED by 2 of 3: `72bbbc396c27e0d80c2cbfb94245ac69cd86eddd`, `tests/sim/boss/lords/late-lords-by-name.test.ts`, each test under its own named time limit. EQUALITY (green before the cure): every name `views.lordNumbers` holds on a card of the four lords is the number the old reading gives, by the place or the pattern the data's own record names (`src/data/provenance/views.json`). THE HANDS (two tests, red before the cure: 135 reads by place left, none of 143 names asked): while the four lords are built, no measure of a card of theirs is read by its place but the frame's own, and every other name the view holds for their cards is asked of the data by that name.
- COMMIT 2, the cure: `dfb3e6081e358ced8cdbdb6f5e59e5d99de3a8ef`: `src/sim/boss/lords/by-name.ts`, new, `byName(heading, name)`, the one door to `lordNumber` of src/data; in `sovereign.ts`, `monarch.ts`, `queen.ts`, `archon.ts` each of the 137 calls `measure(card, field, unit, PLACE)` is the same number asked by the name the data gives that place (`pipeline/lord-numbers.where.tsv`), and the eight counts read off a word of a card's prose (`rays`, `turnedInPhase`, `diagonalInPhase`, `slabs`, `sides`; `windupKeys`, `stepFromKey`, `stepToKey`) are asked by name too. What only those readings used went with them (`SEVENTH`, `ROMAN`, `phaseOf` of archon.ts; `ORDINALS`, `ordinal` of queen.ts). No number of the game is typed.
- NO PICK of the game: no number and no behaviour is chosen. PICK of the build (rule 24, inside my piece; no line of the plan): one small file of mine, `by-name.ts`, and not a change of the frame's `numbers.ts`. To undo: the four hands call `lordNumber` themselves.
- NOT MINE, not moved: `numbers.ts` and `cards.ts` (the lords' builder's frame; `timesOf` still reads the open stretch of a Recovery by its place: the data's name `open_s`, three cards a lord here), the first four lords (vane.ts, warden.ts, baron.ts, pharaoh.ts and their reads in cards.ts: not this row's four files), `tests/world/floors/dev/block.ts`, `tests/lands/la7/queen-loop.test.ts` (tests that call `measure` themselves).
- MEASURED by me, runs alone, on the tree of `cc67f241` (`src/`, `tests/`, `tools/` and four tsv of `pipeline/` laid by path) with my six files: the new file 3 of 3; with the four lords' cards, fight and front files and `numbers.test.ts`, 13 files, 251 of 251; `node tools/skips.mjs --check` exit 0 (147 rows); `node tools/plan-values.mjs --check` exit 0; in ONE run of 33 more files (the rides of the four lords' levels `ride-la5-10` to `ride-la8-10`, the late lane, march, m9, over-ride and sound files, `tests/data/lord-numbers.test.ts`, `tests/data/seam-names.test.ts`, three files of `tests/lands/la7`, seven of `tests/lands/la5`, `tests/tools/picks-unnamed.test.ts`, `tests/tools/parts-attacks.test.ts`, `tests/scenes/level/lord-props.test.ts`): 700 passed, 1 failed of 701.
- THE ONE RED IS NOT OF THIS HEAD: `tests/lands/la5/boss-cards-ride-2.test.ts`, "Dread Mammoth Bull: l.133: a rattle staggers the Mammoth open" ("the ticks from the throw to the rattle: expected 49 to be less than or equal to 36"). MEASURED the same red, the same words, with the four hands put back as they stand in `cc67f241` and `by-name.ts` taken out (the test alone, 1 failed, 68 skipped of 69). Whether it is red on the join itself or only on my partial lay of it: UNKNOWN; told to the lead.
- MEASURED in a scratch test (deleted, in no commit): the four hands of `cc67f241` beside the new ones, each lord built by both: 137 reads, the same card, field, unit and place in the same order (the new ones through the data's record of each name), and the made cards' plain values equal.
- NOT A TRUE RIDE: `npx tsc --noEmit` on the partial tree ends with the same 4 lines as before (`tests/world/effects/maelstrom.test.ts`, `tests/world/kit/ui_kit.test.ts`, which read folders I did not lay); none names a file of mine.
- NOT RUN: the whole `npm test`; the stored rides' re-capture; `npm run build`; any page; `pipeline/tests`; the other lands' rides.
- FOR THE DATA'S BUILDER (his file, not touched): `node pipeline/data-unread.mjs` (a list, no gate) now says of `pipeline/data-unread.read.tsv` l.23 (`views.lordNumbers`, read by hand) "may go": the game takes the view by `by-name.ts`.

## THE TRUE CURE OF O2597: the three counts of the two land rules are asked of the data by name; a head of two commits and this report, held for the round after C (Dec 10, 2026, 4:08 AM MT, clock read)

- ORDERS, STATED: the landing builder's mail of 3:36 AM: my cure head `5897cf2220291191c969a100f502e5cb502aa919` is TAKEN for round C (his merge `87bc0cb8`; the lead's lb52: "the three expected fails O2597 stand for this round, the true cure is yours in the round after"). The data's builder's mail of 3:57 AM asked my YES to change my three functions under the lead's pb20 (rows O2539, O2541); answered NO at 3:57 AM: the files are mine, I make the changes; his lines of equality came at 4:02 AM, and what they hold is held below in my form (the data's number is the count of the card's word), with the same three patterns.
- THE HEAD: branch `agent/land-rules-o2597`: the cure `c3c019172399f20132c609b863b8c53a440afcc5`, two commits over `5897cf22`, and over it ONE commit of this report alone (its sha is in my mail); the trailer once on each. BASE: a child of the cure head, which is a child of the join `01ed7086e1347ff52c001c4fe75c6e49fc3c19a4`; the base of its landing is the lead's to name.
- COMMIT 1, the equality first: `de3ccc28b45690d0a257d9bb165514a2346fa405`, the test alone: for `lessonCap`, `fileMost`, `parallelLancers` the data's own number (the real data, not the test's stand-in) is the count of the word the card writes where the hand read it (`cap ... in lessons`, `up to ... bodies per file`, `at most ... parallel Lancers`). The three expected fails stand in it: they are the red of the cure. MEASURED: the file 5 passed, 3 expected fail of 8.
- COMMIT 2, the cure: `c3c019172399f20132c609b863b8c53a440afcc5`: `src/sim/enemies/glamour.ts` `lessonCap()`, `src/sim/enemies/formation.ts` `fileMost()` and `parallelLancers()` return `landRuleAttackNumber(CARD, name)`; no count is read off a card's raw words in the two files (`COUNT_WORDS` is imported by neither). The test: the three `it.fails` are plain tests; the last test still counts every name of the view (asked by a hand of the rule, or another hand's: `fileGap_L`). `tests/tools/skips.list.ts`: the three rows out, a TAKEN OUT paragraph.
- NO PICK: no number and no behaviour is chosen; by commit 1 the numbers are the same before and after.
- NOT MINE, the same row: `fileGapL()` and `fileMost()` of `src/sim/director/file.ts` (the data's builder says his half is built on his line, unpushed) and the readers of `src/sim/boss/bombardier-la8.ts` l.129 to l.136 (the fight's).
- MEASURED by me, runs alone, on the join's `src/`, `tests/`, `tools/` laid by path with my four files: the test file 8 of 8; `node tools/skips.mjs --check` exit 0 (147 places, was 150); `node tools/plan-values.mjs --check` exit 0; in ONE run the 28 test files that name the two hands or the three functions and `tests/tools/skips.test.ts`: 29 files passed; 507 tests passed, 1 expected fail (another owner's, D6 of `tests/lands/la8/helper-files-ride.test.ts`, in the kept list), 4 skipped by their own `skipIf` (3 of `tests/sim/boss/land-rule-stored.test.ts`, 1 of `tests/sim/enemies/elites/glamour-pair.test.ts`), of 512. The stored rides those files read were read, not re-captured.
- NOT A TRUE RIDE: `npx tsc --noEmit` on the partial tree ends with the same 4 lines as before the cure (`tests/world/effects/maelstrom.test.ts`, `tests/world/kit/ui_kit.test.ts`, which read folders of the join I did not lay); none names a file of mine. `tests/data/seam-names.test.ts` reads four `pipeline/*.tsv` of the join: red 4 of 4 without them (no such file), 4 of 4 with those four files laid by path.
- NOT RUN: the whole `npm test`; the stored rides' re-capture; `npm run build`; any page; `pipeline/tests`. `src/data/MANIFEST.json`, `src/data` and the stored rides: not moved.

## A RED OF MY TEST AT THE JOIN OF ROUND C, cured on the test's side with three expected fails (the map's row O2597) (Dec 10, 2026, 3:11 AM MT, clock read)

- ORDER, STATED: the landing builder's mail of 2:57 AM: at the join `01ed7086e1347ff52c001c4fe75c6e49fc3c19a4` (`trial/t63-join`, main `817cc4b7` with 36 heads, mine `cd5cc344` under it) `tests/sim/enemies/land-rule-measures-by-name.test.ts` is red, 2 failed of 3 (found by floor reader 3, MEASURED by him at 2:56 AM); ONE cure head, a child of the join, the test's side alone, nothing of `src/`; if the true cure is a hand's, the expected fails with their rows in `tests/tools/skips.list.ts`.
- MEASURED by me on the join's `src/`, `tests/` and `tools/` (the join fetched by its full sha; its three folders laid in my tree by path, no other folder): the file alone, 2 failed and 1 passed of 3, as he says.
- THE CAUSE, READ: the data hand's `0cae80560c14a3645ce110d580d608ea1989ba77` names four more numbers in `views.landRuleAttacks`: `lessonCap` (Fae Glamour), `fileMost`, `parallelLancers`, `fileGap_L` (Geometric Formation). My test asked that the hands give EVERY name the view holds for their card. The hands still read three of them off the card's raw words: `lessonCap` (`src/sim/enemies/glamour.ts` l.212), `fileMost` and `parallelLancers` (`src/sim/enemies/formation.ts` l.106, l.124). `fileGap_L` is asked by no hand of a land rule: its readers are `fileGapL` of `src/sim/director/file.ts` (l.38; `fileMost` there too, l.45) and `src/sim/boss/bombardier-la8.ts` (l.129 to l.136), both by place or by word.
- THE TRUE CURE IS THE HANDS' (mine for the two land rules; the director's and the fight's for theirs): O1882 again for new names. It cannot ride round C. The keeper's row: O2597 (his mail of 3:05 AM, fixed, laid in his rev 238).
- BUILT, the test's side alone: the six measures of O1882 stay held as they were (each still must be the number that stands in the data's place); three `it.fails` named EXPECTED FAIL O2597, one a name (`lessonCap`, `fileMost`, `parallelLancers`), each with its row in `tests/tools/skips.list.ts` (owner `sample_mapper`, lifts `O2597`); a last test counts every name the view holds for the two cards as asked, owed or another hand's, so a new name turns it red again. PICK (no line of the plan; the lead's rule R47 names the mark and the row): the three marks are by name and not one mark for all, so that each comes out with its own cure.
- MEASURED by me, each run alone, on the join's three folders with my two files: the file 4 passed and 3 expected fail of 7; with `it.fails` read as `it` in a scratch copy (deleted) the three fail by the deed: the hand gives the card's own number (1, 3, 2 by the made data) where another stands in the data's place; `node tools/skips.mjs --check` exit 0 (150 places, 150 rows); `tests/tools/skips.test.ts` with the file: 18 passed and 3 expected fail of 21.
- NOT A TRUE RIDE: `npx tsc --noEmit` on my tree ends with 4 lines, all in `tests/world/effects/maelstrom.test.ts` and `tests/world/kit/ui_kit.test.ts`, which read `assets-src/` and `pipeline/` of the join that I did not lay (the disk); no line names my two files. The landing builder's machine holds the whole join.
- NOT RUN: the whole `npm test`; any other file; `npm run build`; any page. `src/data/MANIFEST.json`, the stored rides and all of `src/`: not moved.
- THE FETCH (the lead's rule of the disk): free 1,821 MB before; the join by its full sha with my two heads named as tips wrote 13 MB; the three folders by path took 11 MB more; free 1,798 MB after.

## LENT to the screens app builder (sm20): five rows of the composer's words handed in as ONE head; round B2 LANDED and the list at its twenty-sixth text, 16 of the 74 lines stand (Dec 10, 2026, 2:54 AM MT, clock read)

- ORDERS, STATED: the lead's sm19 (10:20 PM, Dec 9): my head `cd5cc3449f38a925f8c0e24d071159278373c009` is taken for the round after B2; the sample is later than 11:45 PM, say the forecast or UNKNOWN. The lead's sm20 (1:54 AM): rule 24, lent to the screens app builder (G) for the rows O639, O654, O656, O2183, O2184 of the keeper's rev 235 (`7a6e7afedd246f03a9fffd2e6efa83d799fc1f7f`); G's brief at 2:01 AM (the files that are mine alone; the head to stand on: main `817cc4b7e9933ebde92fd85ac76a8306f95982e7`); the third screens helper's YES for two of his seams at 2:05 AM, with his bounds.
- THE LENT HEAD: `83b6fe8a34a25095c286fb5da0bce67173657f82` on `agent/sample_mapper-lent`, seven commits over that main, the trailer once on each, pushed and READ back at GitHub; handed to G at 2:23 AM. `src/data/MANIFEST.json` and the stored rides: not moved.
- O2183, BUILT: red `b7459b4ec6de3ddd41df45222a0edd8d1d33c38c` (`tests/ui/compose-cut-hair.test.ts`, 4 failed of 8: of 216 whole words 24 to 48 a family carried a clip), green `69016ccf6b3bf2ca47435be78ac60e9d871e7677`: in `src/ui/compose.ts` the function `cut` alone compares by the file's own `HAIR`. PICK marked in the code with its plan line. 8 of 8 MEASURED.
- O654, BUILT: red `630a6185bab4687a207c6d04edb0882078f35545` (`tests/ui/line-height-by-name.test.ts`, 2 failed of 3), green `92a09f399e7b05d1b09b2b2adbf627065ec28649`: `src/ui/own-words.ts` l.52 and `tests/ui/fit/measure.ts` read `composeDefault('line_height')` by name. 3 of 3 MEASURED. The words for the stale comment of `src/ui/compose.ts` l.606 to l.618 went to G to lay (the file is his).
- O2184, BUILT: red `d8cb88abb2caee2385a975b74f329cef699b3551` (`tests/ui/moved-cut-word.test.ts`, 7 failed of 8 on made things; the clause over the carried files was green: 3,471 files, 14 clipped words moved by `capsOnPlates`, none breaks the rule), green `2b57f26a4078ee92f98da5078cce1a8deda0fa20`, the picks' comment `83b6fe8a`: in `src/ui/strip-words.ts`, `capsOnPlates`, one `stand(word, y)` beside `shift` moves a word and its clip together; seven moves of a rect alone go through it. 8 of 8 MEASURED.
- O639, O656, FOUND HELD, nothing built: on bare main `817cc4b7` `tests/ui/compose-treatment.test.ts` 6 of 6 and `tests/ui/paint-treatment.test.ts` 26 of 26, MEASURED; the keeper of what is owed and G told at 2:24 AM. The pixel measure of O656: not made (G: not now).
- MEASURED by me, each run alone: `npx tsc --noEmit` exit 0 on the head; the four files above 44 of 44 on the head; on `2b57f26a` the 40 files of `tests/ui` that read `strip-words`: 39 passed, 1 skipped by its own `skipIf`, 405 tests passed, 4 skipped; 18 more files 385 of 385.
- STATED (a probe of mine, held by no test): the composer's answer for all 3,471 carried files is the same byte for byte before and after the cure of O2184.
- SEEN and not touched, told to G and the third screens helper: `src/ui/strip-words.ts` l.1933 and l.1938 (a plate grown), l.2032 (a piece raised), l.2276 (`capRooms`, a word moved across): moves of another kind than the row's.
- NOT RUN on the lent head: the whole `npm test`; `tests/ui` whole (the third helper's bound; named to G as his to have made); `npm run build`; any page; any pixel measure.
- THE LOOK SAMPLE: text 26 at `ae838363880085dc6424a3d5c54664a9fd3b243e` on `agent/look-sample` (texts 24 `423d47d931397179bc7e1571aa87dad7a6eaad51` and 25 `b5e9b37a6c234b3e34e6f840d7f4ea17200af084` before it laid the owners' words of 10:22 PM to 11:56 PM); the lead mailed at 2:54 AM because the count moved, 17 to 16: round B2 on main `817cc4b7` carries the light of evolve_fuse_choice.147. MEASURED by me on that main (P8 of the list), one run at a time, 1:57 to 2:04 AM and 2:23 to 2:51 AM: `npm run build` exit 0; `tests/ui/binders/change-light.test.ts` 5 of 5; the four new judged tapes of LA1.1 each played to its end in its own window, no fault of the page, the light SEEN on the real ride in all four windows; the page's list of the scene's stand-ins names `level.weapon.trace` alone; the two views compared: the computer's tape 147 steps and 80 more, the iPad's 30, the upright phone's 29, the sideways phone's 30, NONE differs (the computer's first run fell at step 48000, which the new tape does not hold, after its 147 steps). A FINDING beyond the 74 (F7): on the choice of two changes the second card's tag stands on the plate cut for the other word; by the third screens helper's word of 2:38 AM it is row CP2, G2's, cured in G2's `5293cdbed7e9a6d037231dff05575458553f1762`, not landed. NOT RUN for the list: the whole `npm test`; no ride by hand; where the rider stands inside a foe's mark on the new tapes was not sought.
- OPEN: G's answer on the lent head; the look sample waits on the lead's next landing (the round after B2), 11 lines; forecast UNKNOWN.

## THE LEAD'S THREE ROWS THAT WAIT ON NOTHING (sm18): O1882 and O1627 built red first, O1554 found held; the list at its twenty-third text, 17 of the 74 lines stand (Dec 9, 2026, 10:13 PM MT, clock read)

- ORDER, STATED: the lead's mail of 10:00 PM (sm18): by the keeper's rev 227 I own O1554, O1627 and O1882; a failing test first; ONE head over my last. The one line on the look sample went to the lead at 10:01 PM.
- THE BRANCH: main `c0a13e39f2aabd74fc3f4a2c3aac4ce7e821b6f0` (round B1) merged under `agent/land-rules-grace` (`c6f3da2edcf387c347344711424ea7ace1cfa3ea`; the tree is main's with this report; no file of main's changed by the merge).
- O1882, BUILT: red `eb13234f50eb7e032bbbcdee9ebb301f8a2163a6` (`tests/sim/enemies/land-rule-measures-by-name.test.ts`: another number is put in the view's place and the rule must follow it; 2 failed of 3), green `5e0d0297b9ed94b4b224f2fc62e6c8d3a93c72c0`: `glamourMeasures` (`src/sim/enemies/glamour.ts`) and `fileRelease` (`src/sim/enemies/formation.ts`) ask the data's view by the card's name and the measure's key (`landRuleAttackNumber`), no longer by place in a list. No number of the game is typed.
- O1554, FOUND HELD, nothing built: main holds it in `tests/sim/enemies/glamour.hold.test.ts` (MEASURED 18 of 18 at 10:05 PM). The keeper of what is owed was told at 10:06 PM.
- O1627, BUILT: red `cdc9d16a29146bdacc015d22f038fd4cf30ff3aa`, green `77ab9b39505aa450cf8a70998e44f2bf049096be`, the head. FOUND: the one cut-short of a ruled Giant Ram in play is the knight's Rise again (`BossModule.rest`); the boss says no end of it, by the seam's own word. MEASURED before the cure in the real loop: the rule counted the giant on 119 of the 119 ticks from the Rise to its next card; after the cure on none.
- PICK in O1627 (`game-plan/ENEMIES-behaviours.md` l.605, "each through the end of its pattern", names the end and not who says it; `game-plan/ENEMIES-bosses.md` l.196): a lane laid whose body's act (the contract's E15, `Enemy.act`) says 'move' was cut short; the rule's next tick closes the lane and the axis with it. An act not written reads as 'move', as the contract says. To undo: `cutShort` and its one line in `giantLanes`. The old net (the giant's next asking closes an open lane) stays.
- MEASURED by me, each run alone: the two files of the giant's Ram 50 of 50; then 20 files of the land rules, the boss's askings and the boss's rest together, 438 of 438, exit 0; `npx tsc --noEmit` exit 0 with no line.
- NOT RUN: the whole `npm test`, `tools/plan-values.mjs --check`, `npm run build`, any browser; no file outside those 20 was run after the change.
- STATED, for their owners, not mine to edit: the header comments of `tests/data/land-rule-attacks-in-play.test.ts` and `tests/data/role-names.test.ts` still describe the two PICKs as read by place.
- THE LOOK SAMPLE, unchanged since 8:59 PM: text 23 at `b526952eba89611e85d8b97c88cdbe3652bcc170` on `agent/look-sample`; 17 lines stand; the latest forecast about 11:45 PM (STATED by the app builder); nothing new on a main.

## The list at its twenty-first text: three ONE heads handed in, the latest forecast moved to about 11:45 PM; 17 of the 74 lines stand (Dec 9, 2026, 8:37 PM MT, clock read)

- DONE: text 21 of the list at `3d4fd34ef00fbfc9aa3a812ae131f6afdf4ac428` on `agent/look-sample`; the lead mailed at 8:36 PM because the latest time moved.
- STATED by the owners and laid: G's ONE head `774bae5936b4dc6ac9c42cc5caae4fb9c12ab82e` (8:34 PM), G2's `d7fe042bf0db8c5717f260362b997c5b0c71b434` (7:47 PM), G3's `440bf72782ee4e5038310e2c3a4bd26883c51899` (8:35 PM); G's next head (level_up.131 and the rim of settings.172) "about 11:45 PM"; title.101 no hour.
- MEASURED by me, read at GitHub with no fetch: each line names its sha; G's head stands behind main `c0a13e39f2aabd74fc3f4a2c3aac4ce7e821b6f0`; G2's and G3's hold it; the kit's child `5600b358b22e1ba84877ed5350c84ef7f05054f0` holds it; KIT 123 stands over the child.
- NOT RUN: no test, no build, no probe since 7:08 PM; no head fetched; nothing of these heads is seen by me on a built page.
- OPEN: 12 lines wait on the lead's landing; then I build the then main, measure again and close rows; asked and not answered: the kit builder (which sha is handed in, KIT 123, the hour of KIT 122).

## The list at its twentieth text: chest.281 measured in the four windows, KIT 121 handed in; 17 of the 74 lines stand (Dec 9, 2026, 7:09 PM MT, clock read)

- DONE: text 20 of the list at `5e16ef6eb3e02d78b58cecc813707c4e1e245fc8` on `agent/look-sample`; the lead mailed at 7:08 PM (the count and the latest time did not move).
- MEASURED by me on the page built from main `c0a13e39f2aabd74fc3f4a2c3aac4ce7e821b6f0`: the pointed rule on the real chest's summary in all four windows (each still looked at); the page's list of the scene's stand-ins names `level.weapon.trace` alone in the four windows; the views `none` and `standins` differ at no step sampled (148 on the computer, 30 on each other window).
- STATED by the owners and laid: KIT 121 handed in at `b5ff70557e63505bf919781440df1078027fbae4` (the kit builder, 6:51 PM); G3's and G2's new words on their heads; banish_confirm.78 laid by the weapons helper in `1b3f632283154e6f25213028573bffdb5092910a` (G's word to G3).
- NOT RUN: no test of the repo.
- OPEN: as below; the latest forecast among the owners stays about 10:00 PM.

## ROUND B1 LANDED: the two leaves drawn anew, chest.281 out of the count, 17 of the 74 lines stand; the list at its nineteenth text (Dec 9, 2026, 6:49 PM MT, clock read)

- ORDER, STATED: the lead's mail of 6:26 PM (sm16): round B1 is on main `c0a13e39f2aabd74fc3f4a2c3aac4ce7e821b6f0`; draw the two leaves anew over it; do not merge main under without need (the disk).
- DONE: free disk said first (3,048 MB); that main fetched by its full sha and checked out by itself, no merge; `npm run build` exit 0; the sheet (four windows) and the second leaf (computer, upright phone) drawn anew and sent to the lead at 6:43 PM; text 19 of the list at `eb9b1cdc02be58e5dfb2b66118110bad7278af7c` (the list and the two leaf scripts, which take the main's name as an argument); the lead mailed at 6:48 PM.
- MEASURED by me: the new leaves against the old pixel by pixel: the second leaf, no cell differs; the sheet, one cell, in the edge of a boss's name only. The register at that main: the four weapons of the sample say built, `level.rider` says fallback. The judged tapes of the computer and the upright phone reach a real chest and end on the real Victory: on the chest's summary the pointed rule is laid (chest.281, told by eye on the stills). The door `openScreen` shows a moment unbound: the old divider stands there pixel for pixel.
- STATED: G2's words on chest.283 (by code at main, not met on level 1, cured in his head) and on his struck file (it turns `tests/tools/parts.test.ts` l.307 red; passed by me to the keeper of what is owed at 6:39 PM, whose test it is).
- NOT RUN: no test of the repo. NOT MEASURED: a real Defeat, Pause, Settings or Banish prompt (no judged tape of level 1 reaches one); the iPad and the sideways phone on the real chest (running).
- OPEN: the measure of the page's list and of the two views on this main (running); G3's hour for banish_confirm.78 and evolve_fuse_choice.145 (asked 6:47 PM); the owners' heads of tonight (KIT 121 at 7:30 PM, G's head about 7:30 PM, the latest about 10:00 PM); the four stills and the one final mail when the list is whole; O1882 and O1554.

## MEASURED AGAIN ON THE NEW MAIN (round A landed): F1 is gone; the list stands at its eighteenth text, 18 of the 74 lines still stand (Dec 9, 2026, 6:05 PM MT, clock read)

- ORDER, STATED: the lead's mails of 5:27 PM (sm14: Brandon has picked the Title's lettering, take 1) and 5:44 PM (sm15: main is `29327d4d17f780b551a3475fda78c420125915fb`, round A landed; round B1 lands next).
- DONE: main fetched by its full sha (free disk said first, 3,526 MB) and merged into `agent/look-sample` (a merge, no rebase); `npm run build` exit 0; the list's texts seventeen and eighteen, the eighteenth at `26d9ebcb072035c829f30d1b0735ade8c9d6c657`; the lead mailed at 6:05 PM.
- MEASURED by me on that main, the four judged tapes of LA1.1 each in its own window, one run at a time: the views `none` and `standins` compared pixel by pixel: the wide tape 148 steps, the iPad and the two phones 30 steps each, none differs (F1 is gone); the page's list of the scene's stand-ins names `level.weapon.trace` alone in all four windows; in `parts/PARTS.json` no line flagged for the sample moved against `988badfc`.
- THE LIMITS: the first step sampled after the page opens still reads the long list; one step in 400 or in 1600 misses what lives a few ticks. My probes lie outside the repo.
- STATED: Brandon's pick of take 1 (the lead's mail; not read by me); the giants' painter's `e31731a2d9d6d63664a9405187575dc380e771f4` (take 1 made ready, not bound, not laid).
- NOT RUN: no test of the repo. NOT DRAWN ANEW: the sheet and the second leaf (they wait on round B1's landed head by the lead's order).
- OPEN: round B1's landed head, then the leaves anew; the owners' heads of tonight (the latest forecast about 10:00 PM); the four stills and the one final mail when the list is whole; O1882 and O1554 (the enemies' builder's carve is not checked on this main yet). Update 38, reader 6's table 28 and the effects painter's line for `kit/REQUESTS.md` still wait for the lead's order.

## THE LEAF IS RULED; the list stands at its sixteenth text, 18 of the 74 lines still stand, the latest forecast about 10:00 PM (Dec 9, 2026, 5:06 PM MT, clock read)

- ORDER, STATED: the lead's mails of 3:17 PM (sm8: his ruling on my second leaf), 4:37 PM (sm9: say in at most eight lines what the sample still lacks; draw the leaves anew from the landed head), 4:42 PM (sm10, R55), 4:55 PM (sm11, R56) and 5:05 PM (sm12: R56 stands, send the sixteenth text).
- RULED BY THE LEAD on the leaf: hud.160 falls in two (the boss's edge marker kept by code; the elite's marker to be the kit's gold arrow alone, ordered of the screens app builder); level_up.132 is not kept (the hand's strip takes the HUD's slot; the rank places by code are kept). Both stay stand-ins met.
- DONE: the eight lines of what the sample lacks, mailed at 4:38 PM and set right at 4:39 PM; my one-line answer of 4:43 PM that the Title's rider can be shown with the lettering by code (READ in `src/app/title-art.ts` and `src/ui/layouts/title`, not measured on a still); texts fourteen to sixteen of the list, the sixteenth at `3f092d9fc242032606ed99f5c244a3659b510d43` on `agent/look-sample`.
- THE HOURS, STATED, the owners' words: KIT 121 at 7:30 PM; the screens app builder's one head at about 7:30 PM (settings.170, settings.173, hud.160, level_up.132, level_up.134); the third screens helper's evolve_fuse_choice.146 one hour after KIT 121; the second screens helper's chest.282 by 6:30 PM and his plain rule two hours after KIT 121; the app builder's third head about 10:00 PM (level_up.131). No hour: settings.172 (the scaffold builder) and title.101 (KIT 122, then a laying). By the lead's R56 banish_confirm.79 and level_up.138 come cured with KIT 121 and need no laying.
- NOT MINE, SAID SO: the enemies' builder named me the owner of `src/sim/enemies/shards.ts` for the Giant Snow Stalker's line; I did not build that file; my yes that Land 5's team writes the cure went to both at about 4:39 PM.
- A FAULT OF MINE: three low mails of about 4:39 PM carry the stamp 4:40 PM, written without a clock read.
- NOT RUN: no test of the repo; no fetch; the leaves are not drawn anew (main still reads `988badfcc1f3260a6bc346f61221a67cef699955`).
- OPEN: the landed head the lead names, then the fetch (free disk 3,526 MB, under 4 GB), the merge, the build, the two leaves drawn anew and the measure again; the four stills and the one final mail when the list is whole; O1882 and O1554 once the enemies' builder's carve `e4963e9b80bae81e12df763e79f4c642c871e572` is on main. Update 38, reader 6's table 28 and the effects painter's line for `kit/REQUESTS.md` still wait for the lead's order.

## THE SECOND LEAF WENT TO THE LEAD; the list stands at its thirteenth text, 18 of the 74 lines still stand (Dec 9, 2026, 3:13 PM MT, clock read)

- ORDER, STATED: the lead's mails of 2:55 PM (sm4: the five by-code parts are kept by code and leave the count; a second leaf on hud.160 and level_up.132, computer and upright phone alone; title.99 waits on Brandon under a head of its own; one line more at the head of the list on what waits on his word or Brandon's), 3:00 PM (sm5), 3:05 PM (sm6: move my four weapon lines by what I read in the rule's rev; name a line that a hand would bring earlier) and 3:10 PM (sm7: the twelfth text taken).
- DONE, the leaf: ONE JPG (2600 x 8034), mailed to the lead at 3:11 PM, no picture laid in the repo. On the built page of main `988badfcc1f3260a6bc346f61221a67cef699955`, computer and upright phone at true size, each with a 300 percent crop and one line on how it was reached.
- MEASURED by me on the judged tape of each window: an elite's edge marker at an edge and at a corner in both windows; the boss's marker at an edge on the upright phone; the strip of the last hand of the ride and the HUD's slots of the ask before it. Opened by the page's door `openScreen`, a fixed state and not a ride: the composed boss marker of the two warning moments.
- NOT REACHED: the boss's marker at a corner in either window; any marker of the giant or the boss by a ride on the computer; the giant's on the upright phone (out by its foot at one step and no marker laid; the reason is READ in `src/ui/edge-marker.ts`, held by no test of mine).
- STATED, my own probe, held by no test: every box of the leaf; the boxes on the approved pictures are by my eye; a marker is found by what the interface laid over the field alone.
- A CLAIM OF MINE WITHDRAWN: that the HUD stands higher than its carried file on the iPad and the phones. The screens' app builder measured the tracks at their files' tops to the px in windows opened by name; my small figures were the fill's place plus a seek of my own script. Set right in the list and to the lead at 3:07 PM.
- DONE, the list: texts nine to thirteen on `agent/look-sample`, the thirteenth at `223f650c2dbc3a7b2ae4ca6610a79143d0c290ba` with the leaf's two scripts (`work/reports/look-sample-leaf.mjs`, `work/reports/look-sample-leaf.py`). The count: built or gone 38 (the four weapons by the rule at `c25d6ba9da24e4dad8c4d2bd5e2c0b8cf9c612d1`, READ by me in its `parts/PARTS.json`, not on main), kept by code on the lead's look 15, stand-ins met 18, not met on level 1 two, waits on Brandon one. The latest forecast among the owners: KIT 121, "by 8:15 PM MT, ONE sha" (the kit builder to me, 3:07 PM).
- TAKEN AS MINE: row O1554 of the list of what is owed (rev 219, `874784f8bdff0344080d8509305824f37370e2ef`, READ): by rule 24 the question on the Fae Glamour's copy while its carrier is frozen or stunned is mine to decide, my pick standing; NOT BUILT yet, it waits with O1882 for the enemies' builder's carve of `landrule.ts` to land.
- NOT RUN: no test of the repo, no lint or typecheck over the two scripts, no ride by hand.
- OPEN: the lead's ruling on the leaf; the owners' heads and their landing; round A's landing, then the measure again and the four stills of level 1 on the then main; O1882 and O1554. Update 38, reader 6's table 28 and the effects painter's line for `kit/REQUESTS.md` still wait for the lead's order.

## THE SHEET OF THE FIVE BY-CODE ROWS WENT TO THE LEAD; the list stands at its eighth text, 38 of the 74 lines still stand (Dec 9, 2026, 2:47 PM MT, clock read)

- ORDER, STATED: the lead's mails of 2:26 PM (sm2: one line at the head of the list on what still stands, kept true at every text) and 2:33 PM (sm3: I am the second hand for the stills of the sheet of the five by-code rows of the kit; yes to my pick on F5, one line of `RULED` for the kind `screen_stand_in`, written by the keeper of what is owed).
- DONE, the sheet: ONE JPG (4176 x 8461), mailed to the lead at 2:46 PM, no picture laid in the repo. Eight lines in the four judged windows on the built page of main `988badfcc1f3260a6bc346f61221a67cef699955`: each part at true size, a part of it at 300 percent, the approved picture beside it where one shows it, one line on how it was reached.
- MEASURED by me: `bar.fill.red` (the HUD's health bar, the giant's bar of the first fight) and `bar.fill.cyan` (the experience bar) reached by the four judged tapes of LA1.1; the five approved pictures fetched at main have the sha256 of `references/approved/MANIFEST.sha256`.
- NOT REACHED by a tape or by hand, opened by the page's own door `openScreen` at the carried moment: `bar.fill.gold` (a slider of Settings; the Runner's gate clock running), `bar.fill.steel` (that clock paused), `button.tool.spent` (a spent tool of the Level up hand; the chest summary's Redraw with none left). No approved picture shows a gold fill, a steel fill or a spent tool (UI3-1 looked; the chest pictures UI13 not opened).
- STATED, my own probe, held by no test: where a ride's HUD stood off its carried file on the iPad and the phones, the sheet finds the bar by the fill's colour and says so under the cell.
- DONE, the list: texts three to eight on `agent/look-sample`, the eighth at `78bc03eaf02875dddb55a2b00610ed2a0a9a6635`; the two scripts of the sheet (`work/reports/look-sample-sheet.mjs`, `work/reports/look-sample-sheet.py`) at `b02644394386169d61012c36031ceedfe57f5184`. The count: built or gone 34, wait on a rule 4, stand-ins by the rule of the by-code rows 14, stand-ins met 20, not met on level 1 two. The latest forecast among the owners: the kit builder's KIT 121, "ONE sha by 10:30 PM MT tonight"; six lines wait on the lead's word and have none.
- NOT RUN: no test of the repo, no lint or typecheck over the two scripts, no ride by hand.
- OPEN: the owners' heads as they are named to me; the rule's rev of the keeper of what is owed; round A's landing, then the measure again and the four stills of level 1 on the then main; O1882 (owed by me; the enemies' builder is carving `landrule.ts`, so it waits for his carve to land). Update 38, reader 6's table 28 and the effects painter's line for `kit/REQUESTS.md` still wait for the lead's order.

## WOKEN AS THE KEEPER OF THE LOOK SAMPLE: the first list of the 74 stands on `agent/look-sample` (Dec 9, 2026, 2:24 PM MT, clock read)

- STATED, the lead's order of 1:51 PM MT Dec 9 (sm1): keep the one list of the look sample (Borderland Keep level 1) in `work/reports/look-sample.md` on a line of my own; name each id its owner; measure on the built page of main what a player of level 1 still meets as a stand-in; no painting by me, no stored ride and no MANIFEST moved.
- DONE: the branch `agent/look-sample` over main `988badfcc1f3260a6bc346f61221a67cef699955`; the list at `728434632327db96dd85a27dc63ff8815c4bdfd6` (2:17 PM) and `6e5d857ff20ca0b40228a552c5eb72b7eb096102` (2:23 PM); the first mail to the lead at 2:18 PM and a correction at 2:24 PM. The list holds every measure, every owner's word and what I did not run; it is not copied here.
- MEASURED by me: `npm run build` on main; the page's own list of the scene's stand-ins in the four windows on the four judged tapes of LA1.1; the pictures of the views `none` and `standins` compared pixel by pixel (my probes lie outside the repo).
- A CLAIM OF MINE SET RIGHT: my pick of 2:15 PM that a flagged fan in the fights was a stand-in met was wrong; the effects painter named it a painted look wrongly flagged on main (row O2188, cured in round A). Withdrawn in the list and to the lead.
- ROWS PASSED: to the first mapper at 2:16 PM: the rule for the kind `weapon`, a state by land, and my line on O1882 (OWED by me: the swap to the named view with a test, after the first list).
- OPEN: G's 15 lines; the kit builder's KIT 120; the scene builder's head with the nine FALLBACKS; the bodies' test; the four stills on the then main when the list is whole. Update 38, reader 6's table 28 and the effects painter's line for `kit/REQUESTS.md` still wait for the lead's order.

## THE LEAD'S RULING ON THE SECOND READING RECEIVED: (o), (am) and (aw) struck in update 38; update 38 waits for the movers' round (Dec 7, 2026, 1:48 AM MT, clock read)

- STATED, the lead's mail of 1:48 AM MT Dec 7: "(o), (am) and (aw): STRUCK in update 38, all three, written as you pick: the block names no ruling changed. The other findings set right there as you list them, nothing of 302 rewritten; the counts stand as you corrected them (15 differ, 54 do not; 27 things flagged by the program). b443cc81 rides the movers round as it is. UPDATE 38 is laid after the movers round lands: I mail the mains full sha."
- OWED BY ME until then, by the same mail: the draft of update 38 read once more against his blocks 166 to 169 when he sends the extract after the cut.
- DRAFTED outside the repo, not laid: the paragraph of the second reading for the head of the next Decision (its point on the three lines now says STRUCK by that mail); the mend of the backslash in the lettered lines of Decisions 300 and 301, counted on the file of update 37 by my program (STATED): 148 places in Decision 300, 270 in Decision 301, no other backslash in the two lines.
- NOT DONE: nothing laid, nothing run in the repo, no test.

## A FINDING ADDED TO THE SECOND READING OF DECISION 302: line (am) is of the same kind as (o) and (aw); 15 lines differ, not 14 (Dec 7, 2026, 1:46 AM MT, clock read)

- A FAULT OF MY READING, found by me while drafting update 38 (1:43 to 1:46 AM MT): the ground "the block names no earlier ruling as changed" was applied by eye to (o) and (aw) and missed in (am). The nine lines that say THIS CHANGES, NARROWS, WIDENS or OPENS AGAIN of a lead's ruling were read again on that one point, each against its own block (STATED, my reading).
- (am): "THIS NARROWS the lead's ruling of 9:02 PM MT (each of the panel's two buttons prints its key cap)" is the scribe's own reading; the block of 10:25 PM names no earlier ruling (it says "QUESTION row (3), the panel's key caps" and "his pick YES as a working value of mine, no new binding"); the hour 9:02 PM is by the block of 9:03 PM.
- (bc): its block of 11:22 PM says "MY SENTENCE FOR ADDENDUM 048 CHANGES"; the word NARROWS and the hour 10:05 PM (by the block of 10:09 PM) are the scribe's.
- (bn): its block of 12:41 AM says "NOT RULED by me yet; A FAULT OF MY RULING of O1885"; the hour 12:28 AM of that ruling is by the block of 12:29 AM, not in the line's own block.
- (a), (p), (y), (af): the block itself names the earlier ruling or word. WIDENS in (p) is the scribe's word for the block's "A GIANT TAKES THE SAME CAP AS A BOSS".
- ALSO, a thing I said too simply in the section below: the program's pass flagged 27 things not in a line's own blocks, not the five kinds listed there; the others are hours and quotations of a neighbouring block or line that the line itself names (in (w), (ai), (am), (ar), (aw), (bc), (bg), (bj), (bk), (bn), (bp)). One hit of the program was false: "6:44 PM" of (o) found inside "8:56:44 PM" of the block of 9:03 PM; that hour stands in no block of the 58.
- SO: 15 lines differ, 54 do not. The section below says 14 and 55 and is left as it was written. A mail to the lead (low) says it.
- NOT DONE: nothing laid, nothing run in the repo.

## THE SECOND READING OF DECISION 302 BY EYE IS DONE: all 69 lines (a) to (bq) against their blocks; nothing new laid, the findings wait for update 38 (Dec 7, 2026, 1:42 AM MT, clock read)

- ORDER: the lead's mail of 1:35 AM MT Dec 7 (update 37 `b443cc81b7e8b89b594e6991dcb7f89fbe3e887b` TAKEN for T56; my four picks ruled yes; "NEXT, low: the second reading by eye of the 69 lines against their blocks; the backslashes of Decisions 300 and 301 are mended in update 38 with a line that says so").
- HOW (STATED, my own probe outside the repo, held by no test): by a program first, every sha, quotation, hour and figure of each line looked for in the block or blocks the line is drawn from; then by eye, 1:36 to 1:41 AM MT, each of the 69 lines whole against its block or blocks printed whole (the 58 blocks numbered 106 to 163 of the extract, stamped 8:13 PM Dec 6 to 12:55 AM Dec 7), in 18 batches, the findings written down after every batch (`/tmp/u43/second302.txt`).
- THE PROGRAM found nothing outside a line's own blocks but, by design: (e) a quotation of the other block stamped 8:35 PM; (o) `906ab271` cited from Decision 301 (ar); (ai) and (bj) the quotations of statuses 95 and 97; (bq) the lead's mail of 1:06 AM.
- FINDINGS BY EYE (line: what differs; the block stands), 17 entries:
  - (b): "NOT looked at: six things named in the block" is a wrong count of mine; the block names: the second props sheet (tick 11641), the capture builder's rally crops, two whole views and two clips, G3's three other got-away sheets.
  - (b): "by ten seats" (the disk lines) is my own count of the block's list, right by the block, but a figure the block does not state.
  - (j): "faults he sees, \"the pictures' own\": five named" is a wrong count of mine; the block of 8:55 PM names six (fire 1 to 3; steel 1 and 2; blight 1; holy 1 and 2; every stage the knight on the Destrier; the cues too small).
  - (l): "the weapons follow THE WAY HE RIDES" is said too wide; the block of 9:03 PM (6) names the sword, the lance, the horn and the mount's breath; the censer and the flail strike all round, the bow and the curse go to the nearest foe.
  - (k): the line says "its points (1) to (5)"; of point (1) (the scene's builder's dropped cache, low) it tells nothing.
  - (o): its "THIS CHANGES the lead's ruling of 6:44 PM MT" is the scribe's own reading from Decision 301 (ar); the block of 9:14 PM names no earlier ruling as changed (the head of Decision 302 says the sha is cited from Decision 301).
  - (ag): "the warm white of his second sheet" is wrong; the block of 10:09 PM names eight sheets of the hit's colour and four colours, and the colour ruled is the second of the four colours named (the one he calls deadFuse), not a second sheet.
  - (ad): the hour 9:54 PM of addendum 046 is not in the extract; the line says so and labels it MEASURED by the scribe from the host's record of the commit. It is a figure outside the extract and the statuses.
  - (ao): "The sheets' builder (10:33 PM)": the block of 10:34 PM gives his mail among those "RECEIVED 10:31 to 10:33 PM"; the single hour is not in the block.
  - (av): "LOOKED AT ... three of the effects' sheets" leaves out that the block of 10:53 PM says the sparks' sheet was looked at in its upper part only (the two wings' sheets whole).
  - (aw): the giants' painter's answer (Q3B YES) stands in the line under "SENT 10:54 PM"; the block of 10:59 PM gives it "SENT 10:55 PM".
  - (aw): "the two colour-blind palettes" is the scribe's own word; the block names the palettes default, red_green and blue_yellow and does not call them so.
  - (aw): its "THIS CHANGES the lead's ruling of 9:12 PM MT in its ground" is the scribe's own reading from an earlier block; the block of 10:59 PM names no earlier ruling as changed.
  - (ay): the line names the block of 11:14 PM alone; its bracket "11:14 PM: THE WALL STUN CAME, no finding ... the stun's picture a row for the Ogre's pictures" is of the block of 11:16 PM (received 11:14 PM, the lead's look and his low mail 11:15 PM), which the line does not name.
  - (bc): "TAKEN BACK by him two rows" is the scribe's word; the block of 11:22 PM names two figures taken back (the fan's px, the disk's chords), which the lead's mail of 11:08 PM had given as one row.
  - (bl): the apps' hand-in `1804c2a0` is given as holding the second head with "MEASURED by him: tsc 0, build 0, hostcheck 0, the whole page check exit 0 ..."; the block of 12:20 AM says those measures are of c8ee9f5d, "the first head merged, with his piece", not of the sha handed in. The line leaves that out.
  - (bm): "NOTED the peak of picture memory near its line" is the scribe's word; the block of 12:32 AM gives the peak's two figures and no word "near".
- NOTHING DIFFERS in the other 55 lines (the findings touch 14 lines): (a) (c) (d) (e) (f) (g) (h) (i) (m) (n) (p) (q) (r) (s) (t) (u) (v) (w) (x) (y) (z) (aa) (ab) (ac) (ae) (af) (ah) (ai) (aj) (ak) (al) (am) (an) (ap) (aq) (ar) (as) (at) (au) (ax) (az) (ba) (bb) (bd) (be) (bf) (bg) (bh) (bi) (bj) (bk) (bn) (bo) (bp) (bq). My own counts in (b), (e), (f) and (bo) are right by their blocks but are figures the blocks do not state.
- NOT DONE: nothing laid, nothing run in the repo, no test; the lines not read against the builders' own mails or against the files they name (the blocks alone); the statuses 93 to 97 not read again; the head of Decision 302 (the second reading of 300 and 301) not read again. A reading by eye at this pace can miss a figure the program does not hold; the program holds shas, quotations, hours and figures, not the sense of a paraphrase.
- NEXT: update 38 on the lead's order, as ONE sha over the main he names: this second reading at the head of the next Decision, the findings above set right there (nothing of Decision 302 rewritten), and the mend of the backslash before the inner quotation marks in the lettered lines of Decisions 300 and 301 with a line that says so.

## UPDATE 37 HANDED IN: `b443cc81b7e8b89b594e6991dcb7f89fbe3e887b` on `agent/lead-u37`, one commit over main `82bb60995024b81c7349015be89c2c66b506280a` (Dec 7, 2026, 1:28 AM MT, clock read)

- MEASURED by git: one commit, one parent (that main), tree `4f8cd00ec05bbf8e141899c19b2a4564077179b0`; nine paths, 621 insertions and 4 deletions: `kit/PROGRESS.md`, `work/lead/ledger-dec5-e.txt`, `work/lead/statuses-dec6/status-93.md` to `status-97.md` (new), `work/readers/README.md`, and the floor reader 6's twenty-seventh table as a text under `work/readers/` (new). Pushed 1:27 AM MT to a new branch, no force; `git ls-remote` read the sha back; the trailer check over that main gave one line with no empty field; `git status --short` empty on the child.
- MEASURED on the child's own tree, alone: `npx vitest run tests/tools`, 35 files, 675 tests passed, exit 0 (1:27 AM MT). NOT RUN: the whole npm test, the gate, the build, `judged --check`, any ride.
- WHAT IT HOLDS: Decision 302, 69 lines (a) to (bq) from the lead's 58 blocks (8:16 PM MT Dec 6 to 12:55 AM MT Dec 7), each with its hour and its builder; at its head the second reading of Decisions 300 and 301, the lead's faults word for word from the statuses 93 to 97, and the one ruling of the manager's that is changed (the camera through a boss's warning; addendum 048, not on main). Beside it the Status lines, Latest pictures, Addenda applied (046, 047, 048 written and not on main), Open items 189, For Brandon to decide, Running jobs (T55 landed 12:50 AM MT; the play copy renewed 1:01 to 1:03 AM MT by the lead's mail), the Push log and the Session log. The ledger's file goes from 335 to 393 blocks.
- STATED (my own probe, held by no test): every quotation and every sha of the 69 lines is found in the extract or in the five statuses, but `906ab271`, which a line cites from Decision 301 (ar). NOT DONE: a second reading by eye of the 69 lines against their blocks; the head of Decision 302 says so, and where a line and its block differ the block stands.
- MY PICKS, sent to the lead to rule (Open items 189 (f)): reader 6's table 27 laid as his text and his nine pictures not; the statuses 93 to 97 laid whole though the order says "from" them; the landing commit's paragraph of known reds named without its figures, since the order lets me state no figure outside the extract and the statuses; the shas taken for the round after not listed in Running jobs.
- WHERE TWO BLOCKS DISAGREE: the block of 11:37 PM MT calls the second head's trial the second; later blocks and the landing commit call it the third; the later stands and both are named.
- FAULTS OF MINE: the gap in this file's pushes named in the section below; in Decisions 300 and 301 as I laid them a backslash stands before each inner quotation mark (not rewritten; Decision 302 has none); two of my script's checks were written too narrowly and stopped the build of the text twice before it ran clean.
- DISK: free 6,031 MB before I stood on the child; the checkout drew about 440 MB of T55's files; free 5,585 MB after the push. No new clone or tree.
- ONE mail to the lead at 1:28 AM MT with the sha. NEXT: his word on the picks; nothing else is in hand.

## UPDATE 37 in hand: the lead's order of 1:06 AM MT Dec 7 received (T55 on main `82bb60995024b81c7349015be89c2c66b506280a`); the extract of 58 blocks being read, 19 records written, nothing laid (Dec 7, 2026, 1:11 AM MT, clock read)

- A FAULT OF MINE against the 30-minute rule: no push of this file between 10:42 PM MT Dec 6 and this one. In that time I held for the lead's word, as his mail of 10:00 PM MT ordered ("nothing to write before then"), and pushed nothing; the rule asks a push all the same. This is the third such gap I name.
- MEASURED: main `82bb60995024b81c7349015be89c2c66b506280a` fetched by its full sha at 1:06 AM MT (free disk 6,047 MB before, 6,045 MB after); update 36 `ad1cbd7622c096cd334426d2232ea21da629ce0e` is its ancestor; `kit/PROGRESS.md`, the ledger file, `work/readers/README.md` and `kit/REQUESTS.md` on it equal update 36's blobs.
- STATED (my own count): the extract holds 58 blocks, 106 of 8:16 PM Dec 6 to 163 of 12:55 AM Dec 7; blocks 106 to 123 are read and written as 19 records of Decision 302 in my scratch file; blocks 124 to 163 and the five statuses' texts are NOT READ yet.
- NOT RUN: any test. Nothing is laid, nothing pushed but this file.
- NEXT: the rest of the blocks, the statuses 93 to 97, the landing message of T55, then update 37 as ONE sha over that main and one mail to the lead.

## UPDATE 37 in hand: addendum 047 received and drafted beside 046, nothing laid; the blocks after 8:12 PM still come when T55 lands (Dec 6, 2026, 10:42 PM MT, clock read)

- The lead's mail of 10:42 PM MT: ADDENDUM 047 is `8fb771138ae855a7863cf72ca9156dcb4b2b7378` on `agent/lead-addenda-047`, ONE commit over addendum 046 `f90cce81`, two paths; one new setting `HitFlash_rgb` (its value is a number of the game and is not typed by me); it rides the round after T55; "ruled 10:02 PM, the name the data builders of 10:06 PM, written 10:41 PM"; the blocks from 8:12 PM on still come when T55 lands.
- MEASURED by me, nothing fetched (the host's own record of the commit and ls-remote, 10:42 PM): `8fb77113` has one parent, `f90cce81153023b554ca01a0c36d3d5d076bce64`; two paths (`kit/addenda/047-a-hits-pulse-is-warm-white.md` added, one line added to `kit/addenda/README.md`); the commit's own time 10:41 PM MT; the trailer once; `refs/heads/agent/lead-addenda-047` reads that sha; `refs/heads/main` still reads `6315bbcc97e4cf4e9a13a6d21c09ab17534590d8`. The addendum's file NOT READ by me. Its line for Addenda applied is drafted beside 046's at `/tmp/u42/draft/extra.py`.
- SEEN BESIDE IT, MEASURED by the same ls-remote: `refs/heads/trial/t55` reads `9909ab68e4cf39ee658bd6d89d853088275ffc59` (the commit's own time 10:25 PM MT, one parent `6f0a18a8c4ae35a92f5a3dee7bddcc04688b0608`), not the head `83d124561273f626087850c4a1b7287762668945` of the lead's mail of 10:00 PM; how the two stand to one another is UNKNOWN to me (not read; the lead's blocks will tell).
- A FAULT OF MINE AGAINST THE 30-MINUTE RULE, the second: no push between 10:02 PM and this one; my turn had ended to wait and no mail woke me until 10:42 PM. Nothing unpushed lay in the clone (the worktree clean on update 36).
- NOT DONE: nothing laid, nothing pushed but this report; no test run in this stretch. Free disk 6,048 MB.

## UPDATE 37 in hand: addendum 046 and reader 6's table 27 received and drafted, nothing laid; the blocks after 8:12 PM come when T55 lands (Dec 6, 2026, 10:02 PM MT, clock read)

- A FAULT OF MINE AGAINST THE 30-MINUTE RULE: no push between 8:57 PM and this one; my turn had ended at 8:58 PM to wait for the lead's blocks and no mail woke me until 10:00 PM. Nothing unpushed lay in the clone in that hour (the worktree clean on update 36 `ad1cbd7622c096cd334426d2232ea21da629ce0e`).
- The lead's mail of 10:00 PM MT: (1) ADDENDUM 046 is `f90cce81153023b554ca01a0c36d3d5d076bce64` on `agent/lead-addenda-046`, one parent `main` 6315bbcc, "it rides the round after T55; list it where you list the addenda"; (2) T55 on trial since 9:45 PM (head `83d124561273f626087850c4a1b7287762668945`, 21 pieces: STATED by the lead); the blocks from 8:12 PM on come when it lands; "nothing to write before then".
- MEASURED by me, nothing fetched (the host's own record of the commit and ls-remote, 10:01 PM): `f90cce81` has one parent, `main` `6315bbcc97e4cf4e9a13a6d21c09ab17534590d8`; two paths (`kit/addenda/046-at-a-let-go-he-keeps-the-way-he-rode.md` added, one line added to `kit/addenda/README.md`); the trailer once; `refs/heads/agent/lead-addenda-046` reads that sha; `refs/heads/main` still reads `6315bbcc`. The addendum's file NOT READ by me. Its line for Addenda applied is drafted at `/tmp/u42/draft/extra.py`.
- The floor reader 6's mail of 8:58 PM MT (low): TABLE 27, the first two minutes of level 1 on the hosted play copy of the landed main (16,929 bytes, 175 lines), with nine pictures. MY PICK (no plan line: a rule of the record; the lead's word of 8:42 PM on his three texts before it, "your pick STANDS"): the text is laid with update 37 under `work/readers/` beside his earlier ones, byte for byte, named by the folder's way; the nine pictures are NOT laid; said to the lead with the hand-in and as a line of Open items 189. MEASURED: the text holds no web address (no http, no www, no host name by a search) and no character outside plain ASCII.
- NOT DONE: nothing laid, nothing pushed but this report; no test run in this stretch. Free disk 6,049 MB.

## UPDATE 37 in hand: Decision 301 read line by line against the lead's own mails; five more things to set right; the blocks after 8:12 PM still awaited (Dec 6, 2026, 8:57 PM MT, clock read)

- STATED (my own probe in `/tmp/u41`, outside the repo, held by no test): after the report of 8:52 PM each of the 65 lines of Decision 301 was read by eye against the parts of its blocks that begin at the words MAILED, SENT, RULING, ANSWERED or SPAWNED (98 parts; the lead's own words to the builders). NOT read word for word: the parts of the 72 blocks that tell the mails RECEIVED; a difference there may still stand.
- FOUND beside the eight of the entry below, to stand as (9) to (13) at the head of Decision 302: 301 (e) adds the file's name `ENEMIES-bosses.md` to the lead's "PICK marked at l.397", the block of 4:56 PM names none there; 301 (q)'s title "TEN PIECES TAKEN FOR T54 IN ONE HOUR OF MAILS" is my count and my words, the block of 5:22 PM gives none and the line itself names seven (MY FAULT); 301 (aj) says the capture's builder adds reader 3's two red files, the lead's mail of 6:16 PM names `tests/ui/words-made.test.ts` and `tests/sim/boss/skylord-block-what.test.ts`; 301 (ba) says "his three picks YES" where the block says "his picks (3) YES", which it means UNKNOWN; 301 (ar) and (at) leave out who stores ELITES 49's one ride anew: the block of 6:44 PM says the capture's builder, the mails of 6:48 PM say the riders' builder records it and the capture's builder checks the judged eleven; the later stands, both named.
- No reversed ruling found in either Decision. The text at `/tmp/u42/second.txt` now holds thirteen things set right and one paragraph of what the lines leave out. NOT DONE: nothing laid, nothing pushed but this report; no test run in this stretch; the base of update 37 and the blocks after 8:12 PM are the lead's to name and send.

## UPDATE 37 in hand: the second reading of Decisions 300 and 301 done, not yet laid; the blocks after 8:12 PM awaited (Dec 6, 2026, 8:52 PM MT, clock read)

- The lead's mail of 8:42 PM MT: update 36 `ad1cbd7622c096cd334426d2232ea21da629ce0e` TAKEN FOR T55; Open items 188 (f) my pick stands; 188 (c) the effects' two lines are rows owed by the lead, none laid; the Judged rows stand; update 37: the second reading first, then the blocks from 8:12 PM on, sent at the cut.
- THE SECOND READING, STATED (my own probe in `/tmp/u41`, outside the repo, held by no test). By a program: every sha, quoted string and figure of the 21 lines of Decision 300 from the block of 3:54 PM on ((gj) to (hd)) and of the 65 lines of Decision 301 looked for in the blocks; none absent from the ledger's file but the hour 8:19 PM (the lead's mail, in no block); 29 stand in a block beside the one the line names; 82 ruling hours of the 72 blocks, each in a line of Decision 301. By eye: the 21 lines of Decision 300 each whole against its blocks; of Decision 301 the flagged clauses (about 200), NOT every line word for word.
- FOUND, to be set right at the head of Decision 302 (nothing of an older line rewritten): 300 (gm) names the data's builder among those the mail went to, no mail of 3:56 PM went to him (MY FAULT); 300 (gj) holds a word to the capture's builder and does not name him; 300 (gv) and (gx) put the word RULED and the hour 4:29 PM on the sentence that the landing waits, the block gives it no hour (MY FAULT); 300 (hc) gives the reader's L1 to L6 and leaves out the lead's "rulings on M1 to M3 and L1 to L3 after the leads look"; 301 (v) adds the file's name `ENEMIES-lords.md` to the lead's ruling, the block of 5:42 PM names none (MY FAULT); 301 (be) leaves out the lead's words beside NOT RULED YET; 301 (n) and (v) say MARKS 81 where their blocks say `7ef74ef0`; 301 (ba) leaves out ROW OWED BY ME.
- The text for the head of Decision 302 is drafted at `/tmp/u42/second.txt` (not in the repo). NOT DONE: nothing laid, nothing pushed but this report; no test run in this stretch.

## UPDATE 36 laid as the lead's scribe after the landing of T54, for T55: the lead's rulings of 4:48 to 8:12 PM, the texts of six statuses, three texts of reader 6, handed in (Dec 6, 2026, 8:35 PM MT)

- On the lead's mail of 8:19 PM MT. ONE sha `ad1cbd7622c096cd334426d2232ea21da629ce0e` (tree `0eb6a131c9bf187aba2720a1651c15e712b0c262`), one child of `main` `6315bbcc97e4cf4e9a13a6d21c09ab17534590d8`, pushed to `agent/lead-u34` (fast-forward from `98acb08c`), read back by `git ls-remote`. Mailed to the lead after a clock read of 8:35:40 PM MT; the minute named to it at 8:22 PM was 9:25 PM.
- MEASURED by `git diff --name-status` against that `main`: 12 paths. Changed: `kit/PROGRESS.md`, `work/lead/ledger-dec5-e.txt`, `work/readers/README.md`. Added: `work/lead/statuses-dec6/status-86.md`, `status-87.md`, `status-89.md`, `status-90.md`, `status-91.md`, `status-92.md`, and three texts of the floor reader 6 under `work/readers/` (his tables 24, 25, 26). `kit/REQUESTS.md` not touched. `src/data/MANIFEST.json` not moved.
- Decision 301: 65 lines, (a) to (bm); all 72 blocks of the lead's extract lined in order through the block stamped 8:12 PM MT; the lead's four faults stand at its head word for word from its mail. The ledger's file: 335 blocks (MEASURED by a count of its stamps), the extract laid whole.
- SAID PLAINLY: the lines were drawn once and NOT read a second time against their blocks (the head of the Decision says the block stands where they differ). From the block of 7:24 PM MT on, mails received and not ruled are gathered several blocks to one line, not one line a mail.
- The line of the merge `0a1626bf86b9fb9fa7825fe9d041969433a21589`: its hour is 7:05 PM MT; the block's own text says 7:08 PM and the next block corrects it; both words are named, the lead's fault of the guessed hours kept by name.
- The text of the status 88: written UNKNOWN on the lead's word; the piece of it sent at 5:20 PM MT is not laid.
- PICK of mine, to be ruled (Open items 188 (f)): the lead's mail says the tables 24 to 26 of reader 6 "lay from the extract"; the reader had mailed the three texts to me himself and I laid his three texts under `work/readers/`. PICK of mine: two rows at the foot of the Judged list, drawn from the config of that `main`.
- QUOTED BACK, NOT PLACED (Open items 188 (c)): two lines of the effects' painter for `kit/REQUESTS.md` (5:36 and 5:48 PM MT) came to me with no word of the lead's; no row laid.
- MEASURED on its own tree (the worktree detached on `ad1cbd76`, `git status --short` empty), 8:34:28 to 8:35:19 PM MT: `npx vitest run tests/tools` exit 0, 31 files passed, 625 tests passed, 0 failed.
- The trailer check in the lead's format over `6315bbcc..ad1cbd76`: one line, its middle field filled. Run against the sha, because the name `origin/main` in my clone is old (I fetch `main` by its sha).
- NOT RUN: the whole `npm test`, the gate, `judged --check`, `picks --check`, tsc, the build, any page check.
- NOT DONE, owed in update 37: the second reading of Decision 300 (from the block of 3:54 PM MT on) and of Decision 301 against their blocks; the blocks after 8:12 PM MT when the lead sends them.
- Disk: 6,080 MB free after the push (MEASURED by df).

## UPDATE 35b: R202 to R207 laid in `kit/REQUESTS.md` on the lead's file, handed in (Dec 6, 2026, 5:16 PM MT)

- The lead's mail of 5:14 PM MT: update 35 `3f64b224` TAKEN for T54; the six lines I had quoted back came as his file `requests_six.md`; lay them as R202 to R207 as ONE child over `3f64b224`, nothing else in it.
- HANDED IN: `98acb08cf0e2b5338fc1248fbefebba15e09b103` on `agent/lead-u34`, one child of `3f64b22440b8a3e44bdd1778e0f4c13611e1c00f`, pushed and read back (MEASURED); one file, `kit/REQUESTS.md`, 6 lines in. `src/data/MANIFEST.json` not moved by me.
- The words asked are word for word from between the file's marks BEGIN and END; each state is the lead's. R203 (`bigDeathBoxL`): the lead does not hold that line; laid word for word from the giants' painter's report at `7ab115f7d850c016416a41a9e65f13dae71d2c20`, l.152 (read by `gh api`, no fetch).
- PICK (the lead's "lay them ... nothing else in it"): the columns To and Files hold only what the lead's heads, lines and states name; Blocks reads "not told in the lead's file".
- LEFT STANDING: `kit/PROGRESS.md` untouched, so Open items 187 (c) still says no row is laid for the six; owed in update 36.
- RAN, alone: `tests/tools`, 21 files, 481 passed, on my tree `1c1d942e` with update 35's files and this file laid over it, then restored clean (MEASURED 5:16 PM MT). NOT RUN: `tests/tools` on `main`'s tree, the whole npm test, the gate, the build.
- Mailed to the lead at 5:16 PM MT.

## UPDATE 35 laid as the lead's scribe after the landing of T53, for T54: the lead's rulings of 12:04 to 4:47 PM, R201, nine Judged rows, handed in (Dec 6, 2026, 5:12 PM MT)

- The lead's orders of 12:16, 4:46 and 4:48 PM MT: update 35 of `kit/PROGRESS.md` as ONE sha over `main` `d76bc4f5fa369c3bba11f42389b0def180772ee1` by 5:35 PM MT; his extract of the ledger (77 blocks, 12:20 to 4:47 PM MT, 314,209 bytes) laid whole, every ruling one line in Decision 300.
- HANDED IN: `3f64b22440b8a3e44bdd1778e0f4c13611e1c00f` on `agent/lead-u34`, one child of that `main`, a fast-forward of `0f68e025`, pushed and read back (MEASURED); docs only, 21 paths (4 changed, 17 added). `src/data/MANIFEST.json` not moved by me.
- `kit/PROGRESS.md`: Decision 300, 212 lines lettered (a) to (hd), drawn through the last block (4:47 PM MT); the lead's faults kept by name. NOT DONE: the lines from the block of 3:54 PM on were drawn in haste and not read a second time against their blocks; the Decision says at its head that the block stands where they differ. A second reading is owed in update 36.
- The ledger's file: 263 blocks (184 + the blocks of 12:04 and 12:11 PM + the 77). Open items 187. `kit/REQUESTS.md`: R201, the effects' painter's line word for word. `work/lead/statuses-dec6/`: the statuses 83, 84, 85, byte for byte. `work/readers/`: fourteen texts of the floor reader 6 (tables 13 to 23 and the record of the dropped walks; no picture).
- The Judged list: one line at its head (the config is the authority) and nine rows, figures from `config/showcase.json` on `main`. MEASURED 12:18 PM by grep over the then `main` `7e5612b0` (3,006 code files): no tool or test reads the second of a Judged row. Not read again on `d76bc4f5`.
- QUOTED BACK to the lead, not guessed: his lines of 12:56 PM for `work/OWED.md` (the first mapper's file; passed to him word for word); the blocks' "R200" for the batch's clamp (the repo's R200 is the marks' painter's line); six lines the blocks say are laid or to lay in `kit/REQUESTS.md` and that are not in my hand (the batch's clamp, the giants' painter's two, R-MARKS-RIDE, the floors' `solids`, the key `WorldItem.seen` spent): no row laid.
- RAN, alone: `tests/tools`, 21 files, 481 passed, on my tree `1c1d942e` with the 21 files laid over it, then restored clean (MEASURED 5:12 PM MT). NOT RUN: `tests/tools` on `main`'s tree, the whole npm test, the gate, `judged --check`, `picks --check`, the build, the page check.
- STATED, held by no test: the counts of lines, letters and blocks are my script's own asserts (`/tmp/u38/up38.py`).
- FAULTS OF MINE: two mails stamped 4:49 and 4:55 PM MT ahead of the clock; "six texts" said of the reader's tables 18 to 23 where there are seven; both named in the update. A fallback commit `cdc82625` (stopped at 2:51 PM) was made locally and never pushed.
- NOT IN MY HAND: the texts of the statuses 86 to 89; the floor reader 7's tables after his twelfth; addendum 045.
- Mailed to the lead at 5:12 PM MT.

## UPDATE 34 laid as the lead's scribe after the landing of T52, for T53: the lead's rulings of 7:58 to 11:56 AM, R200, five Judged rows, handed in (Dec 6, 2026, 12:11 PM MT)

- The lead's order of 11:57 AM MT: lay `kit/PROGRESS.md` from the ledger's lines 1930 to its end (31 new blocks, 8:01 to 11:56 AM MT) on my own branch over `main` `7e5612b0fc7f53c9d56addfdd78797b7e3e184ee`, one sha, its faults kept by name. With it its orders of 8:09 AM (the statuses 80 to 82, the twelfth tables of the floor readers 6 and 7) and of 8:33 AM (the Judged rows, R200).
- HANDED IN: `0f68e025ee864fe15faa2e325ea559bdef79df04` on `agent/lead-u34`, one child of that `main`, pushed and read back (MEASURED); docs only, nine paths (4 changed, 5 added). `src/data/MANIFEST.json` not moved.
- `kit/PROGRESS.md`: Decision 299, 160 lines lettered (a) to (fd), each with its hour, its builder and the word on the manager's rulings; 13 lines say THIS CHANGES of the lead's own rulings; the lead's faults in its head. Status, Latest pictures, Addenda applied, Open items 186, For Brandon to decide, Running jobs (the round T52 as landed, the ten known reds of the landing's message, the shas taken for T53), Push log, Session log. Nothing older rewritten.
- The Judged list: five rows laid (`screens-run.still5` to `still8`, `land-1.still2`); the figures read from `config/showcase.json` on `main`, the words from the capture's builder's report. MEASURED with `main`'s own `judgedNames` (`tools/lib/gate2.mjs`) on `main`'s config: before, the list lacked still5 to still8 and the film's five names; after, the film's five alone, which the gate's reader leaves out; no name over.
- PICK (`kit/07-QUALITY-BAR.md` l.97, the config holds the views; the lead's "nothing of an older update rewritten"): the older row of `land-1.still2` ("not set") stands and the new row stands under it. To undo: one script writes the list anew from the config.
- `kit/REQUESTS.md`: R200, the marks' painter's line word for word from the lead's mail. The ledger's file: 184 blocks. `work/lead/statuses-dec6/`: the texts of the statuses 80, 81 and 82, byte for byte. `work/readers/`: the two twelfth tables and the README's lines.
- QUOTED BACK to the lead, not guessed: the block of 10:59 AM asks rows for still5 to still14; still9 to still14 are no view of `main`'s config, so not laid. MEASURED: 19 of the 22 older Judged rows that name a second name another than `main`'s config holds; left as written, said in the file. The sha `44a276a6` of the sheets' builder and the commit `7dd7d16c` of the marks' painter stand UNKNOWN as the blocks have them.
- HELD, not laid: the floor reader 6's tables 13 to 17 and his record of dropped walks (no order of the lead's names them). NOT IN MY HAND: the texts and the pictures' names of the statuses 83 to 85, written UNKNOWN; the addenda 042 to 044, not read by me, their words in the file are the ledger's.
- RAN, alone: `tests/tools`, 21 files, 481 passed, on my tree `1c1d942e` with the nine files laid over it, then restored clean (MEASURED). NOT RUN: `tests/tools` on `main`'s tree, the whole npm test, the gate, `judged --check`, the build, the page check, tsc.
- STATED, held by no test: the counts of the lines and letters are my script's own asserts (`/tmp/u36/up36.py`).
- Mailed to the lead at 12:11 PM MT.

## A blocker of T52's join found and its cure built: `kit/REQUESTS.md` R196 to R199 (Dec 6, 2026, 8:12 AM MT)

- The lead's mail of 8:09 AM MT: update 33 `ada8d3ae` TABLED for T52; the four lines I quoted back are answered (the nine reds and the three later lines stand; the knight's turn as status 79 put it stands; my R193 stands). Ordered for UPDATE 34, for T53: R196 and R197 (the effects' painter's two), R198 and R199 (the marks' painter's R-SWEEP-3 and R-SWEEP-4), the texts and picture names of statuses 80 to 82 (three files received), the twelfth tables of the floor readers 6 and 7 alone, a new ledger extract to come.
- MEASURED by `git merge-tree`, 8:10 AM MT: update 33 `ada8d3ae` and the effects' painter's `9463f81a528e742f439d908ed9a889759764c23b` do not join: a conflict in `kit/REQUESTS.md`, that one file. He wrote a row of his own, numbered R193, after R192 on his branch.
- BUILT, the cure: `becd34699ab12664ad4c1452d1317feda798c2e1`, one child of `ada8d3ae`, pushed as the new branch `agent/lead-u34` and read back; one file, `kit/REQUESTS.md`, 4 rows in. `agent/lead-u31` still stands at `ada8d3ae`.
- PICK (the lead's mail of 8:09 AM, "read both word for word from work/reports of his sha ... if a word is not there, lay nothing and say so"): the painter's report does not hold the row's words for R196, his own `kit/REQUESTS.md` at that sha does. I laid that row as he wrote it, the number changed and one clause added to its first cell that says so. Told to the lead to strike if wrong.
- R197 is word for word from the painter's report, its entry of 7:56 AM MT. R198 and R199 are word for word from the lead's mail; owner and files read "not named in the lead's line".
- RAN, alone, with that file in my tree and then restored clean: `tests/tools`, 21 files, 481 passed (MEASURED). NOT RUN: the join itself, `tests/tools` on main's tree, tsc, the whole npm test.
- STATED: the child still conflicts with the painter's sha by merge-tree, as both sides hold the row; its blob `87354d5ae4d97ea5759124b1fdffd757c3c6ae14` is the resolution I offered the lead.
- Mailed to the lead at 8:12 AM MT. Owed for update 34: the statuses' texts and names, the two twelfth tables (reader 6's file and reader 7's not yet come), the new ledger extract.

## UPDATE 33 laid as the lead's scribe for the cut of T52: T50 and T51 landed, the lead's rulings of 4:11 to 7:56 AM, R193 to R195, handed in (Dec 6, 2026, 8:08 AM MT)

- MEASURED: `ada8d3ae401b70dca2b72c528a2d729f2a582b07` on `agent/lead-u31`, one child of main `fe55e8f662cc799016622cd89effe24964f967b4` (the landing of T51), pushed fast-forward from update 32 `40dd94b8ba2ebefcea6637c78216cc909836b6b2` at 8:07 AM MT and read back. Docs only; 5 paths, 4 changed and 1 new; 135 lines in, 5 out. The order: the lead's mail of 7:57 AM MT with its ledger of 4:11 to 7:56 AM (25 lines, 24 of them new blocks).
- `kit/PROGRESS.md`: Decision 298, 84 ruling lines (a) to (cf), each with its hour, the builder it went to and the word on the manager's rulings. The ledger names no ruling of the manager's as changed; 83 lines read "Changes no ruling of the manager."; line (j), the bar ruling of 4:21 AM, says by the ledger that it changes the working way of ELITES 41 and 42, and whether that touches the manager's BUILD-37 point 5 is written UNKNOWN. Eight lines say THIS CHANGES an earlier ruling of the lead's: (j), (u), (ak), (am), (aw), (bi), (bk), (bl).
- Also in it: four lines at the head of Running jobs (the cut of T52 at 8:45 AM; the known reds and faults on main; the round T51 with its four heads, its trial and what it holds; the round T50); the Status lines (status 82; the copy for play renewed 7:31 to 7:34 AM; addenda 033 to 041 on main, MEASURED by git); a paragraph of the pictures of statuses 80 to 82; Addenda applied 039 to 041; Open items 185; For Brandon to decide (Level Up's letter, land 2's ground, the knight's turn, a real phone's reading of a self pause).
- `kit/REQUESTS.md`: R193 (the ring wall's standing pieces, the scene's builder, T52), R194 (the state's two words, the apps' builder with the contract's, T52), R195 (the Dead Fuse's pop as an item, the lead's quoted line word for word), and R192's Files cell, each on the lead's mails of 4:21 and 4:39 AM.
- `work/lead/ledger-dec5-e.txt`: 24 blocks appended as the lead wrote them, 153 blocks now; two carry the stamp 7:44 AM. `work/readers/`: the floor reader 1's table of the sideways phone, byte for byte (15,392 B), and README lines.
- QUOTED BACK to the lead, not guessed: (1) the ledger's last block holds no list of the known reds; I laid the nine of the landing commit's own message and three later ledger lines; (2) "the knight's turn" has no line in the 24 blocks, laid as status 79 put it; (3) "R193 thread_swings_per_s" of the effects' painter's hand-in is not placed, my R193 being the ring wall; (4) the REQUESTS line "the bars over the smoke" and the R-SWEEP requests have no words in my hand, no row.
- NOT LAID, said in Open items 185 and the mail: the texts and the pictures' whole names of statuses 80 to 82 (not in my hand); the floor reader 6's eight later tables, fifth to twelfth (no order of the lead's; my PICK: lay on the lead's word).
- STATED, not measured by me: every figure of the round copied from the ledger and the landing's message carries its label there (the whole npm test in four quarters is "as mailed, not measured by the lead").
- RAN, alone, with the five files laid in my tree at `1c1d942e` and then restored clean: `tests/tools`, 21 files, 481 passed (MEASURED). NOT RUN: `tests/tools` on main's own tree (28 files there), tsc, the build, the gate, the whole npm test (the ruling of 3:31 AM), any picture.
- Mailed to the lead at 8:08 AM MT, headed T52 CUT. Next: the lead's word on the four quoted lines and on the reader's tables.

## UPDATE 32 laid as the lead's scribe: the lead's rulings of 3:50 to 4:13 AM, statuses 77 to 79, the readers' tables, R192, handed in (Dec 6, 2026, 4:18 AM MT)

- MEASURED: `40dd94b8ba2ebefcea6637c78216cc909836b6b2` on `agent/lead-u31`, one child of update 31 `f8b4d9215627730bd69265d9535aa4e277668d7c`, pushed fast-forward and read back; main `06f459f606e86668a4520d2e1f8d8023a53359e4` at that reading. Docs only; 10 paths, 3 changed and 7 new. The order: the lead's mail of 4:11 AM MT, which took update 31 as T51's paperwork.
- `kit/PROGRESS.md`: Decision 297, the lead's rulings of the stretch, 29 lines (a) to (ac), from three blocks of the ledger (stamps 4:00, 4:06 and 4:11 AM) and the lead's mail. The newest, named first in its head: the bound of a bevelled plate is its lit flat face and a tail may not touch a rim (y); the third screens helper's hand-in is never `bb71e1407` as it is (z). Lines that say THIS CHANGES: (f), (y), (ab). UNKNOWN is said in (j) and (aa). Also the Status line (the seventy-ninth status), the pictures of statuses 77 to 79 by their whole names (highest: Screenshot 88), Open items 184, a paragraph each of For Brandon to decide and of Running jobs, the Push log, the Session log.
- `kit/REQUESTS.md`: R192 appended on the lead's order (the Pyre Nova's ring listed twice; owner the scene's builder; round T52); its Files cell reads "not named in the lead's line". R135's state now begins DROPPED BY THE LEAD; the row is kept.
- PICK (the lead's mail of 4:11 AM, "mark that row DROPPED BY THE LEAD in the file with the next update, do not delete it"): the row is R135, the only row I found that names a drop at 1:34 AM of Dec 5. STATED, not checked against the first mapper's rev 144, which I did not read; told to the lead to strike if wrong.
- `work/lead/ledger-dec5-e.txt`: 3 blocks appended as the lead wrote them, 129 blocks now. The first two carry a second stamp in their own headings (4:01 and 4:08 AM); both are named in Decision 297's head.
- `work/lead/statuses-dec6/`: status 79 (laid as delivered 4:06 AM; its own Status line says 4:08, both named), status 78 (2:54 AM by the lead's mail, 2:55 by the ledger, both named), status 77 as THE DRAFT kept at 1:27 AM, said so. Each is the lead's file, byte for byte.
- `work/readers/` (new; no reader's table lay in the repo before): the floor reader 6's two tables, the floor reader 7's upright table byte for byte, and a README. The reader 7's table was written before the lead's ruling of 4:09 AM, by his own word; the README says so.
- Corrections I made and named to the lead: the manager's BUILD-37 point 5 is written as one ruling changed anew, by the block of 4:06 AM and status 79, against the lead's word of 3:50 AM "none new"; the head of Decision 295 is left as laid and corrected in Decision 297 (ab). SOUND 40 stands beside SOUND 39. Decision 295 (df) is marked changed by the ruling of 4:09 AM.
- NOT LAID: the reader 7's picture sheet (a jpg of 989,901 B) and his sideways half; no picture file of any status.
- UNKNOWN in the text: whether sound's hand-in `84d0aba2` is taken; the lead's answer on seed 3; the kinds and hashes of the statuses' pictures; whether status 77 as sent differs from its draft.
- RAN, alone, with the ten files laid in my tree and then restored clean: `tests/tools`, 21 files, 481 passed (MEASURED). NOT RUN: tsc, the build, the whole npm test (the ruling of 3:31 AM), any picture.
- Mailed to the lead at 4:18 AM MT. Next: T51's cut and landing mail, then a further child that writes the landing.

## UPDATE 31 laid as the lead's scribe: the lead's rulings and faults of 12:52 to 3:52 AM, handed in (Dec 6, 2026, 4:08 AM MT)

`f8b4d9215627730bd69265d9535aa4e277668d7c` on `agent/lead-u31`, one child of the landing child
0c75bb0d1bc8a3d08d8bdd7e11b250b4da78ee0d; pushed fast-forward and read back (MEASURED). Two paths:
`kit/PROGRESS.md` and `work/lead/ledger-dec5-e.txt`. Docs only. Mailed to the lead 4:08 AM MT.

- Decision 295: the lead's rulings of the stretch, 121 lines (a) to (dq), from the ledger's 39 blocks of
  1:05 to 3:50 AM and the lead's mails of 1:12, 2:39, 3:36 and 3:50 AM; the last 9 lines from the 3:50 mail alone.
- Decision 296: the lead's own faults of the stretch, 17 lines.
- The ledger's file carried on by 39 blocks to 126 (the attachment held 40 lines, the first already laid).
- Status (last status 78, the copy for play renewed from 06f459f6, addenda 037 and 038 by the data's
  hand-in 3a1bf365, STATED); the pictures of statuses 77 and 78 as the blocks name them; Brandon's words of
  12:18 AM as the block of 2:13 AM quotes them; Open items 183; For Brandon to decide; Running jobs.
- MEASURED: `npx vitest run tests/tools` with both files laid: 21 files, 481 passed, exit 0.
- NOT RUN: tsc, the build, the whole `npm test`, any other folder.
- NOT LAID: no row of `kit/REQUESTS.md`; the texts of statuses 77 to 79 (not in my hand); the floor reader
  6's two mails of 4:03 and 4:06 AM (no order of the lead's for them in my hand).
- NEXT: the landing of T51 as a further child, on the lead's landing mail (addenda 037 and 038 MEASURED then).

## T51 HAND-IN 1c1d942e, and the landing of T50 written into PROGRESS (Dec 6, 2026, 3:46 AM MT)

`src/data/MANIFEST.json` not moved by me. Both mailed 3:45 AM MT.

T51 HAND-IN: ONE sha 1c1d942ec4bafa69bce6620e80ad8b9ff1860e70 on `agent/land-rules-t51` (pushed, MEASURED by
ls-remote), the merge of main 06f459f606e86668a4520d2e1f8d8023a53359e4 (T50 landed 3:28 AM MT) into the row.
MEASURED by git: its tree is main's with one path, `tests/sim/enemies/glamour.test.ts`.

- WHAT: the Gloam Hound's real loop test turns `rider.dir` with `rider.facing` (addendum 036, rule 6; the
  enemies' builder's row of 1:11 AM MT). One line and three of comment; no expect moved; no src.
- MEASURED on 1c1d942e, alone, 3:39:41 to 3:44:47 AM MT: tsc --noEmit exit 0; tests/sim/enemies whole, 160
  files of 160, 5,164 tests passed, 1 skipped, 226 s; the quick list (tests/tools and seven files outside
  the folder that name my rules), 28 files, 842 passed; npm run build exit 0.
- NOT RUN: the whole npm test on 1c1d942e, by the lead's ruling of 3:31 AM MT (the quarters run it on the
  cut's head).
- THE WHOLE RUN ON 777bfc50 (the entry below said UNKNOWN), MEASURED, alone, 1:16:45 to 2:31:41 AM MT: RED,
  exit 1; 7 files failed of 1,467, 28 tests failed, 23,584 passed; 4,485 s; the build exit 0. The seven:
  tests/app/review-zoom (3), tests/capture/players-ride (10), tests/sim/director/walls-ride (1),
  tests/sim/integration/stored-rides (1), tests/sim/rider/field-zoom (8), field-zoom-ride (4),
  field-zoom-ridden (1). None under tests/sim/enemies. MY FAULT, the base: rev 30 plus the rider.dir writer
  f8ab8803 is a piece of T50 without the rest (the stored rides' hashes move; no setting field_zoom_start),
  and I began 75 minutes on it without asking whether that base could be green. That the seven are the
  base's and not the line's is my reading of their names, not a run of the base.
- A SECOND WHOLE RUN, on df29b865 (the first trial's head b3531f06 plus the line), begun 2:33:38 AM MT, was
  STOPPED at 3:39 AM MT by the lead's ruling of 3:31 AM MT; it had four red files then (players-ride,
  ride-list, words-made, results-line-row) on a tree that did not land. I claim nothing from it.

THE LANDING OF T50 IN PROGRESS: 0c75bb0d1bc8a3d08d8bdd7e11b250b4da78ee0d on `agent/lead-u31` (pushed), one
child of main 06f459f6, `kit/PROGRESS.md` alone: the one line of Running jobs changed, Decision 294, Open
items 182, two lines of the Push log, one of the Session log. From the lead's landing mail of 3:29 AM MT and
from git. MEASURED by git: addenda 037 and 038 are not on main; 033 to 036 are; the paperwork child
4e721c27 rode the second trial `trial/t50b`. tests/tools green with it laid. Held for update 31: the lead's
rulings of 1:08 AM, the fifteen of its mail of 2:39 AM, and a mail still to come.

## The paperwork of T50 as cut and on trial, and the first T51 row (Dec 6, 2026, 1:18 AM MT)

`src/data/MANIFEST.json` not moved by me. Two things, both mailed.

THE PAPERWORK OF T50 (the lead's order of 12:57 AM MT; mailed 1:14 AM MT). ONE sha
4e721c27d4067c3baabffd85063c59df726be42f on `agent/lead-u30` (pushed, MEASURED by ls-remote), one child of
the merge c05b9f003f5c6eea2f76bba45652e8a2fd1b005b of `trial/t50` b3531f0640d31f2642c75d8a277eb87457a5992a
into the draft of update 30, 9c48080e59f6ae3f3001464a2f4bf3c5624846b2.

- MEASURED by git: the merge had no conflict; the child moves five paths: `kit/PROGRESS.md`,
  `kit/REQUESTS.md`, `work/lead/ledger-dec5-e.txt`, and adds `work/lead/statuses-dec5/status-75.md` and
  `work/lead/statuses-dec6/status-76.md`. The 15 attached ledger blocks are byte-equal after the 72 that
  stood (87 blocks); both statuses byte-equal to the files sent. No file of src, tests, data or assets.
- WHAT: Decision 291, the lead's rulings from 10:24 PM Dec 5 to 12:52 AM Dec 6, 82 lines lettered (a) to
  (cd) (PICK: one Decision with letters, as 288); Decision 292, 10 faults or corrections of the lead's own;
  Decision 293, the round as cut, 44 rows; Brandon's words of 10:26 PM, 12:16 AM and 12:18 AM; addenda 033
  to 038 named as written and waiting on the lead's lines, none copied; Open items 181; R185 to R191 (R188
  and R189 my PICKS; R190 and R191 the lead's two rows of 1:12 AM MT). The one line that changes when the
  round lands is the single bullet under Running jobs.
- CHANGES OF EARLIER RULINGS as I read them: none of the manager's; LR494 (2)(h) (the lead's own reading);
  six more of the lead's own words of this build, each marked in its line for the lead to strike.
- NOT PLACED, written UNKNOWN: the hour and mail of four rulings told only in status 76; two of the five
  mails of 11:09 PM; which mail the weapons helper's 71 minutes means; bytes and sha256 of the seven
  pictures; Brandon's words of 12:16 and 12:18 AM word for word; which ruling the capture's builder's
  "ruling (a)" is; a Vane picture the block of 11:37 PM names for status 76 that the status does not hold.
- RUN, MEASURED: tests/tools with the child's five files laid, 21 files, 459 tests passed; the clone put
  back clean. NOT RUN: the whole npm test and the build (docs only).
- NOT IN IT: the lead's two rulings of 1:08 AM MT (door.coming(level) alone from 0; the words never over the
  top strip above a quarter of its strength): update 31 holds them.

THE FIRST T51 ROW (the enemies' builder's mail of 1:11 AM MT). Branch `agent/land-rules-t51`, sha
777bfc508a3bd79cc0450b899e85b1ba945f0550 (pushed, MEASURED by ls-remote), one child of the merge
315574b523980f6cf13eea28e2450c2beb762002 of the rider.dir writer f8ab88035a60cc5f78e7ba4847dc473c26dbd195
into rev 30 34a7493288ebe3362b61469fd07503bcabd35a11 (no conflict, no file by hand).

- WHAT: `tests/sim/enemies/glamour.test.ts`, the Gloam Hound's real loop test (l.595 of the behaviours):
  the test turned the rider by `rider.facing` alone; by addendum 036, rule 6, the Pack Flanker's line
  against a rider who stands is `rider.dir`. The test now turns both. One line and its comment; no src.
- PICK, the base: main's Rider has no `dir` (READ on rev 30), and npm test types the tests, so the line
  needs a base that holds the word; the smallest such base of mine is rev 30 plus f8ab8803.
- MEASURED on 777bfc50: tsc --noEmit exit 0; glamour.test.ts 62 of 62. STATED by the enemies' builder: 62
  of 62 on his T51 tree with the line, red without it.
- THE WHOLE npm test AND THE BUILD on 777bfc50: begun ALONE 1:16:45 AM MT; result UNKNOWN at this entry,
  told in the next.

## The bound of the hold test, handed in FOR T50, and rev 30's whole run GREEN (Dec 5, 2026, 11:09 PM MT)

`src/data/MANIFEST.json` not moved by me. Branch `agent/land-rules-hold-bound`, ONE sha
cb15fb894b37e1b343b2cd8d77bb3bad7e3f7055, ONE child of the rider and field builder's
36dd9737111279b2faae777bef6abd90785b1a2d (which is one child of main
054cb0eab64119687111e5304adfd9751b198574). Pushed (MEASURED by ls-remote). One path, tests only:
`tests/sim/enemies/glamour.hold.test.ts`. Ordered by the lead (10:05 PM and 10:20 PM MT). Mailed 11:09 PM MT.

- WHAT: the loop that walks a body through its grace takes the grace and one tick, read by name, and then
  throws. PICK, no plan line: the count is the one `begun` of the same file uses. His view laid by name
  (`ZOOM_NONE`) is untouched; no expect moved.
- MEASURED, each run alone, src equal to 36dd9737's (its three src files laid over my tree, the src diff
  empty): view 1.00, 18 of 18 passed; `field_zoom_start` 0.75 laid, 18 of 18. Over rev 30's src: 18 of 18 at
  both. tsc 0 with the file laid.
- MEASURED, the proof (0.75 laid, his three view lines taken out): bounded, the file ends in under a second,
  6 failed and 12 passed, one of them the throw; the loop as it was did not end and was stopped by timeout(1)
  at 90 s (exit 124).
- THE WHOLE `npm test` ON REV 30 34a7493288ebe3362b61469fd07503bcabd35a11, ALONE, 9:51:06 to 11:05:40 PM MT,
  MEASURED: exit 0; 1,459 files passed of 1,459; 23,572 tests passed, 10 expected fail, 102 skipped, 15 todo;
  4,462 s. Green as one run: the six timeouts of the run on b7998d10 did not come back.
- tests/tools, MEASURED: on update 29 1b0fbed5d887cb8637f468482afe36bff75cce20 (its 21 paths laid) 21 files,
  459 tests passed; the same with the draft of update 30 laid.
- NOT RUN: the whole `npm test` and `npm run build` on cb15fb89; `npm run build` again on 34a74932; the page
  check; no checkout of 36dd9737 itself.
- Update 30 (the paperwork of T50, as the lead's scribe): the draft assembles as one child of 1b0fbed5; NOT
  pushed at this entry; it waits for the lead's second attachment at the cut of T50.

## LANDRULES rev 30, handed in FOR T50 with a whole run that is NOT green as one run: the swept weapon and the giant's Ram down the axis (Dec 5, 2026, 9:51 PM MT)

`src/data/MANIFEST.json` not moved by me. Branch `agent/land-rules-swept`, ONE sha
34a7493288ebe3362b61469fd07503bcabd35a11 = the merge of main 054cb0eab64119687111e5304adfd9751b198574 (the
stick round landed) into b7998d10dd0d046425025a9e06d41744a914099b (the merge of main
bb9f84f150ca31cc1bc0f703a460adb27c46fc08, T49, into b5e0c9df7c1a41f198400b60397b8c5f1802b415). Pushed
(MEASURED by ls-remote). Against main: six files, all mine (`src/sim/enemies/glamour.ts`, `formation.ts`,
`ruleland.ts`; `tests/sim/enemies/glamour.weapon.test.ts`, `formation.giant.test.ts`,
`formation.giant.loop.test.ts`). Mailed to the lead 9:51 PM MT.

- O1506, a failing test first: 799d9307012f15b293c76307c30a642bd48bca84 (tests only, 3 red by design), then
  8b6cac6b73a4583f08f00e1ca360c9db753384d8: Fae Glamour reads a rider weapon's circle that hits under one id on
  two ticks as the capsule between its two middles. PICK: ENEMIES-behaviours.md l.597 "a swept rider weapon
  hitbox" (l.594). NEW HASHED STATE: `own.ways` on a copy's hazard; the stored rides (all LA1.1) stayed equal.
  The figures of my probe (the ball's step per tick, the strip missed) are STATED: no test holds them.
- O1509, a failing test first: a15039a5a39b8b351d148e14f2bc818445b8ca0e (tests only, 8 red by design: 7 on the
  bed, 1 in the real loop), then 6e0798f894261d3a18f5f9a1f62a52a1f96c1f8d: a giant's Ram is counted only where
  the lane the boss printed runs down the note's axis; a later card closes the axis. PICKS: l.605 "each
  announced or travelling axis Bolt or Ram", l.609 "a denied formation may fall back to the fully warned plain
  parent move"; a hazard with no lane box is read as before (PICK, no line). MEASURED in the real loop (LA8.2):
  ticks counted with no Ram of an axis open, 113 before, 0 after. The plain Ram in the turned one's place is
  held ON THE BED ONLY: it was not met in five probe rides. One earlier expectation of mine turned (a card
  told a tick after the axis is not counted).
- A RED OF MY OWN, found by the whole run and mended: the whole `npm test` on 6e0798f8 (alone, 6:11:54 to
  7:17:37 PM MT): 1,374 files, 1 failed, 22,382 passed, 3,934 s; the one red `tests/engine-math.test.ts`,
  `formation.ts` `Math.hypot`. Mended in b5e0c9df7c1a41f198400b60397b8c5f1802b415.
- THE WHOLE `npm test` IS NOT GREEN AS ONE RUN. On b7998d10 (the handed-in tree less the stick round's 20
  paths), alone, 7:38:57 to 9:07:12 PM MT: 1,451 files, 6 failed, 1,445 passed; tests 6 failed, 23,502 passed,
  8 expected fail, 102 skipped, 15 todo; 5,282 s. All six `TestTimeoutError`, none mine:
  `tests/app/land-rule-ride.test.ts`, `tests/app/no-dead-control.test.ts`, `tests/ui/words-made.test.ts`,
  `tests/sim/weapons/frost_horn.real.test.ts`, `tests/sim/weapons/rune_stones.real.test.ts` (240,000 ms each),
  `tests/app/map-focus.test.ts` (45,000 ms). The six alone after, one file at a time (9:09 to 9:20 PM MT):
  6 files passed, 34 tests, exit 0, 616 s. Cause of the timeouts: UNKNOWN.
- MEASURED on 34a74932 (9:45 to 9:49 PM MT): tsc exit 0; `tests/engine-math.test.ts`, `tests/sim/enemies`,
  `tests/sim/contract` and the stick round's seven new test files: 222 files, 4,347 passed, 2 expected fail,
  1 skipped, exit 0; `npm run build` exit 0.
- THE CLOSER VIEW (`field_zoom_start` 0.75 laid over `src/data/settings.json` in the working tree, then put
  back; never committed), MEASURED: my rev's three test files green, 86 tests. On my tree, which does not
  hold the enemies builder's change: `glamour.test.ts` 7 red, `glamour.hounds.test.ts` 1 red,
  `formation.share.test.ts` 1 red, `land-rules-ride.test.ts` 1 red, and `glamour.hold.test.ts` did not end in
  18 minutes (148 ms at 1.00; killed by me). STATED by reading: a `while` of mine with no bound waits for a
  body laid past the closer view's edge, and no test limit stops a loop that never yields. The enemies
  builder's hand-in (the files lent by the lead) lays the view of one in those files.
- NOT RUN: the whole `npm test` on 34a74932 (started 9:51 PM MT, alone); the gate; a browser.
- OPEN: O1627 unchanged. NEXT, my pick: bound that loop once the enemies builder's change lands; then the
  files that marched unseen at the closer view on LA8.3 and LA8.4 (the enemies builder's probe, STATED;
  cause UNKNOWN).

## UPDATE 29 made ready for T50: the lead's one edit and main merged, handed in (Dec 5, 2026, 7:36 PM MT)

`src/data/MANIFEST.json` not moved by me. The lead's mails of 6:06 PM MT (read and taken for T50 with one
edit) and 7:33 PM MT (T49 landed, main bb9f84f1). `agent/lead-u29` = 724432470588763638d0d1d082c8d48726671108,
a fast-forward of cdc5e3d7, pushed plain, read back (MEASURED).

- 4c38d5dcfd11ca404e8b94fa89d8e7a5c7b272d7: the one child of cdc5e3d7 with the edit, `kit/PROGRESS.md` alone,
  one line: Decision 284's head now says the manager's seat "had ended at 12:41 PM MT on Dec 4, 2026, before
  the ruling of 1:14 PM MT that (f) changes." PICK: the sentence stood without brackets, its form kept.
- 72443247: the merge of main bb9f84f1 into it, no conflict, made without a checkout (git merge-tree);
  against main it holds the same 21 paths and nothing else (MEASURED by git diff).
- TESTS (MEASURED): the 21 files laid on my branch's tree, the whole tests/tools folder: 21 files, 459 passed,
  exit 0, 7:35 PM MT, vitest's own limit; the files put back, tree clean. One reader found: tools/lib.mjs
  (unitsTable, kit/PROGRESS.md). NOT RUN: the whole npm test, the build (the lead's word).
- OWED BY UPDATE 30 (the lead's list): addenda 033 and 034, his rulings after 5:10 PM, the landing of T49 and
  of the stick round, statuses 69 and 70 with their pictures, Brandon's note of 4:36 PM with the answer of
  the sixty-eighth status. Lines 18 and 21 still say T49 is on trial.

## UPDATE 29 of kit/PROGRESS.md laid as the lead's scribe, handed in (Dec 5, 2026, 5:49 PM MT)

`src/data/MANIFEST.json` not moved by me. Not land-rules work: the lead's order of 5:13 PM MT (with his word
of 5:16 PM MT) lent his pen for `kit/PROGRESS.md`, `kit/REQUESTS.md` and `work/lead/` only, as ONE commit on a
branch of its own. `agent/lead-u29` = cdc5e3d75e67cb59e1a225edf859cd14f663c0fb, one parent, the trial head of
T49 06dea629de9dc0b458430ffc3a456b318d511d94; pushed plain, read back by ls-remote (MEASURED). Identity
Brandon Church, the trailer once (MEASURED). Mailed 5:49 PM MT.

- PATHS, 21 (2 M + 19 A; nothing outside the three places, MEASURED by git diff): kit/PROGRESS.md,
  kit/REQUESTS.md, work/lead/ledger-dec5-b.txt, -c.txt, -d.txt (86, 82 and 88 blocks, 12:51 AM to 5:09 PM;
  the three bodies joined are byte-equal to the 256 blocks of the archive), work/lead/statuses-dec5/
  status-53.md to status-68.md (byte-equal to the archive). work/lead/ledger-dec5.txt not touched.
- WHAT PROGRESS HOLDS: Status (T45 to T48 landed, main c2535c66; T49 on trial and NOT landed); the pictures
  of the statuses 53 to 68 (65 bullets; those of 53 to 58 named from the Attached lines, sha256 UNKNOWN);
  Decisions 282 to 284 as the lead's draft has them, 285 (180 letters, (a) to (fx)), 286 (23 fault lines and
  one line of five slips), 287 (the rounds); Notes from Brandon (his two messages byte-equal to the archive);
  Open items 179; For Brandon to decide (one open decision, the forward weapons, the lead's pick YES);
  Running jobs, Push log, Session log.
- REQUESTS: rows R134 to R169 (36). PICKS said in the mail: R135 laid as a line that says the number is not
  used; the marks' six asks as five rows; six lines left out as not owed or not yet given by the ledger;
  rows whose own words the ledger does not give say UNKNOWN.
- TESTS (MEASURED, with the two new files in place and then restored; vitest's default time limit):
  tests/tools/status.test.ts, review.test.ts, gate2.test.ts, gate.test.ts, keep.test.ts: 5 files, 173 passed.
  NOT RUN: the whole npm test, tsc, npm run build, any ride. No test reads kit/REQUESTS.md as a file.
- STATED, not held by a test: each sentence of the new blocks was read against the ledger or a status by my
  own check script, not by a second reader. The ancestry of the shas the blocks cite is MEASURED by git.
- The scripts (up29.py with asserts on the three base blobs, lay_u29.sh) are under /tmp/u29 on my machine,
  not in the commit. Next: O1506, then O1509.

## LANDRULES rev 29, handed in for T49: Fae Glamour asks the contract's shapeHits which weapon shape hits (Dec 5, 2026, 2:52 PM MT)

`src/data/MANIFEST.json` not moved by me. ONE sha, pushed: agent/land-rules-door
efdb06dc4ea8bd37de66fe0e75b83688b11d46ba, on main c2535c667522c30a533a7c697ab913909764f26d (T48, which holds
rev 28; no file of mine moved in T48). Red 8a321d105122d45121966c2f37a64f7b1ea9c42d (4 red), mend efdb06dc;
the trailer once on each. Mailed 2:52 PM MT.

- WHAT IT HOLDS, `src/sim/enemies/glamour.ts`: `hitbox(state, ctx, sh)` is a carried weapon's slot AND the
  contract's `shapeHits(state, ctx, sh)` (src/sim/contract/shapes.ts; the lead's ruling of 4:39 AM MT on the
  mapper's row O580; the contract's sha 461e781b, in T48). The rule's own guesses are gone: the phase read,
  the capsule of no width, GLAMOUR_FLIGHT_NO_HIT and its export. `weaponTouched` stays the one reader of
  state.shapes and now takes the ctx.
- PICK (1; ENEMIES-behaviours.md l.597, "a swept rider weapon hitbox"; l.594, "a rider or weapon touch pops
  it"): the slot test stays beside the door. A mutation line's shape is the mount's and pops no copy though
  the door says it hits (the weapons' builder's word, 1:22 PM MT: the door answers TRUE for a line's area
  that acts on every body in it). To undo: the left side of the `&&`. No time limit raised.
- TESTS (mine): tests/sim/enemies/glamour.weapon.test.ts, 6 new (a live shape the weapons call no box pops
  nothing; the weapons are asked of the state and the very shape of the list; a line of no width the weapons
  call a box pops; a flight of any weapon of the data the weapons call a box pops; a line's shape pops
  nothing though the door says yes; with no door a live shape pops and one in its tell does not). Removed,
  because the list they held is gone: the thread of no width, the three of "a flight that hits nothing", the
  real-loop "a flight the rule leaves out hits nothing". tests/sim/enemies/glamour.giant.loop.test.ts asks
  the same reader in place of the list.
- MEASURED, the whole run ALONE, 1:42:13 to 2:50:48 PM MT: npm test exit 0; 1,374 files (1,374 passed, 0
  failed); 22,485 tests (22,363 passed, 0 failed, 101 skipped, 6 expected fail, 15 todo); 4,059 s; build 0;
  tsc 0. Beside it: two git ls-remote and three reads of its log. Disk 9,611 MB free after it.
- MEASURED before the run: tests/sim/enemies and tests/sim/contract, 201 files, 4,159 passed, 1 skipped; the
  stored rides (tests/sim/integration/stored-rides, tests/sim/boss/warlord-stored-rides, tests/bots/replays,
  tests/sim/director/walls-ride, tests/sim/boss/run-stop), 5 files, 22 passed, 1 todo, 0 red: no stored ride
  moved.
- MEASURED on a local join with agent/weapons 4319bef676c241f3c004908a479e9e6dcc0707f4 (the weapons' fill of
  the door; the join never pushed, deleted): tsc 0; 65 files, 702 passed (my glamour and formation files, the
  weapons' shape_hits, the contract's, three stored-ride files). NOT RUN: a whole run on the join; a browser.
- THE WILD HUNT FAULT (the weapons' builder, 1:22 PM MT, STATED by him: a Wild Hunt dive in flight popped a
  copy, since my list named the Storm Falcons alone): cured only where this sha and 4319bef6 stand on one
  head. STATED, held by no test of mine: the weapons' own test names the dive; mine holds that the rule
  obeys the door.
- ON MAIN ALONE the door is unfilled and the contract reads the phase, so a falcon in flight and a Blight
  Curse thread pop a copy that rev 28 let stand. QUESTION to the lead with my pick: land this in the same
  round as 4319bef6; if that sha slips, hold mine. UNKNOWN until the lead rules.
- OPEN ROWS: O1506 (a flail's ball inside one tick); O1509 (the plain-Ram fallback over-count); the boss
  builder's ring-wall row (left this round by the lead); a field between its beats pops a copy (now the
  door's word, not mine).
- MY MACHINE: a fresh clone at 1:22 to 1:26 PM MT (the disk had fallen to 440 MB after T48's assets; the old
  clone held 12 GB of packs); gc off. Lost by it: a local scratch branch never pushed.

## LANDRULES rev 28, handed in for T48 with a whole run that is NOT green: the giant's Ram counted to its end; rev 27 on T47's main (Dec 5, 2026, 11:27 AM MT)

`src/data/MANIFEST.json` not moved by me. Two shas, both pushed, each holding main
1fe21cdc332245c9fd7e1812825e96689e230025 (T47) by a merge, no rebase, no force, the trailer once on each commit.

- REV 27 ON T47's MAIN: agent/land-rules-forming 7f486875c16060849a4478c73303f6555af1ad2c = a652f79d + that
  main. Mailed 9:56 AM MT. MEASURED: tsc 0; it differs from that main by my five paths, by name; 10 files,
  252 of 252. No file of mine moved in T47. NOT RUN on it: the whole npm test (the run that stands is
  a652f79d's). RULED, the lead, 10:05 AM MT (STATED): "7f486875, is TAKEN for T48 in a652f79ds place".
- REV 28: agent/land-rules-rev28 94ca9288ce1e65c040fa4b4132d7a257c4fbba1e = 7f486875 + merge c8aac7f1 (the
  giants' two real-loop files, 291d787d) + red 9a63c9c1528154683e6c775aaac91d8382a61140 + mend 94ca9288.
  Mailed 11:27 AM MT; taken for T48 by the lead at 11:29 AM MT (the ruling stands below).
- THE ROW (the mapper's O1510; my probe of 8:38 AM, STATED then, MEASURED now by
  tests/sim/enemies/formation.giant.loop.test.ts): the boss's one hazard of a Giant Ram leaves the list
  part of the way through the run, so the rule stopped counting the Ram while it still travelled. In the real
  loop (LA8, the Giant Dawn Lancer, 60 s): 17 Rams on the rule's axis, 16 ended by the boss's word, 565
  ticks between a tell and its end uncounted before the mend, 0 after; 0 counted after their end.
- THE MEND, `src/sim/enemies/formation.ts` alone: a giant's note holds its lane (none, asked, laid;
  LANE_STAGES, written for no other body); the rule's `tick` looks once, on the tick after an axis was
  given, for the boss's card told no earlier (laid) or not (the start was refused: none); `inPattern` of a
  giant is the hazard standing or the lane laid; the rule answers `ended` (LandRule.ended, said by the boss
  as its recovery begins, R89) and closes the lane. `giantAim`'s own guard stays the hazards alone.
- PICK (1 new in src, at LANE_STAGES; ENEMIES-behaviours.md l.605, "each announced or travelling axis Bolt or
  Ram, each through the end of its pattern", names the end and not who says it; the seam says an end "never
  for a cancelled one"): a Ram cut short says no end and stays counted until the giant is gone or is asked
  its next aim with no hazard of its own standing. To undo: the `laid` stage and `ended`.
- TESTS: formation.giant.test.ts 33 (11 new or changed were red first on 9a63c9c1; one old test, "the
  pattern is over when the card's hazard is spent", is replaced: it held the fault);
  formation.giant.loop.test.ts 2 (one new, red first); glamour.giant.loop.test.ts 3. The two loop files'
  limit is 240,000 ms (the lead's rule 1; a PICK). MEASURED on 94ca9288: tests/sim/enemies and the
  contract's shapes-one-reader, 147 files, 3,786 passed, 1 skipped, 138.62 s; tsc 0.
- THE WHOLE RUN, ALONE, 10:04:49 to 11:24:17 AM MT (MEASURED): exit 1; 1,289 files, 1,286 passed, 3 failed;
  21,217 tests, 21,099 passed, 1 failed, 6 expected fail, 95 skipped, 16 todo; 4,729.12 s; build 0. No "No
  space left" and no ENOSPC in the log. Beside it: the clock, df and reads of its log only. Disk 1,667 M free
  at its start, 1,464 M after.
- THE THREE REDS, none in a file of mine, each a time limit, each run again alone (the three together,
  11:24:41 to 11:27:00 AM, 13 of 13 green): tests/app/reveal-flag.test.ts 830,483 ms in the run (one test
  over its 240,000) against 3,821 ms alone; tests/ui/kit_lacking.test.ts 830,661 ms (a hook over 10,000)
  against 8,131 ms; tests/sim/director/lesson-late-tell.test.ts 970,315 ms (a hook over 240,000) against
  133,327 ms. Each lost about 825 to 837 s at once and the run is 822 s longer than rev 27's: one stall of
  my machine of about 13.7 minutes. CAUSE UNKNOWN. STATED by the pace of the log at my four reads (175 lines
  of passes at 10:21:55, 526 at 10:30:13, 1,121 at 10:59:01, 1,944 at 11:08:38): it fell between 10:30 and
  10:59 AM, not in the window of 10:08 to 10:10 AM the lead named for the builders' disk.
- FOR THE NEXT READER: the three are NOT flaky tests. One stall of the machine of about 13.7 minutes
  (MEASURED: each of the three lost 825 to 837 s at once; the run 822 s longer than rev 27's; 13 of 13 green
  alone after), its cause UNKNOWN. RULED, the lead, 11:29 AM MT (STATED): "LANDRULES rev 28: TAKEN FOR T48
  on your two lines"; "that is one stall of a machine and not a fault a test found"; "no precedent for a red
  of the code"; "THE JUDGE is the whole run on the joined head, on another machine."
- A SLIP OF MINE, mended before any push: the giants' merge was first committed on my local
  agent/land-rules-forming (the new branch's name was taken); I named the commit agent/land-rules-rev28
  and set the local branch back to 7f486875, the sha on the remote. Nothing was forced.
- NOT DONE: the contract's `shapeHits` door in glamour.ts: for T49, on the main that holds the contract's
  461e781b (agreed with its builder, 11:10 AM). A Ram cut short (the PICK above). The boss builder's row
  of 11:16 AM (STATED, its probe): a rider pressed on the ring's wall is never given the grid's Ram, since
  `giantWay(...) >= 1` reads 0.91 to 0.93 there; my pick, leave it this round. The rows of rev 26 stand
  (the flails' ball inside one tick, O1506; fields live between beats; the hounds' pinned copies, the
  boss's side). O1509 stands: where the turned aim fails the boss's check and the plain Ram runs, the note
  holds one lane too many, now through the end of that Ram.

## LANDRULES rev 27, handed in FOR T48: a held carrier and its outline (Dec 5, 2026, 8:36 AM MT)

`src/data/MANIFEST.json` not moved by me. Branch agent/land-rules-forming
a652f79d533f3303b90895c9c6794e0b7e0acecc = rev 26 (eff87435) + two commits, the trailer once on each: red
b21babdf869bcc871686238aff04093cf5525ea6, mend a652f79d. It holds main 5c604899 (T46); T47's main is merged
into it when the lead names it. Mailed to the lead at 8:36 AM MT. (The entry below named "rev 27, BEGUN" is
the giants' two real-loop files, 291d787d: they join this sha after T47 lands and ride the same number.)

- THE ROW: the enemies' builder's reading of 6:29 AM MT (STATED): the copy's `own.formedAt` is not shifted
  while its carrier is held. MEASURED by my reading and by the red tests: so it was, and more: a body held
  from its grace's end was shown a copy while held (12 of 18 red on b21babdf, 6 controls green).
- THE MEND, `src/sim/enemies/glamour.ts` alone: `held(state, e)` (a regular or an elite on a tick before its
  `Enemy.stunUntil`; never a giant), asked twice in the rule's `tick`: an outline that is not whole yet is put
  off one tick, and no copy is laid for a held body (it asks again on its first free tick).
- PICKS (2, marked at `held`; BALANCE-build.md l.94, LR80, "When a regular or an elite freezes, its body
  and all its clocks stop"; ENEMIES-behaviours.md l.594, l.595 and l.597 name the showing, the 0.25 s and
  the step, and nothing of a Freeze before the step): the showing is an act of the body; the threading in
  is a clock of the body. A third, in the test file: its limit 60,000 ms (the lead's rule 1).
- QUESTION to the lead, my pick built: is the copy's 0.25 s the body's clock (LR80) or the land's, as the
  shards' rays were ruled (Dec 4, 12:48 PM)? My pick: the body's. To undo: the two askings of `held`.
  RULED, the lead, 8:56 AM MT (STATED): "YES TO YOUR PICK AS BUILT, the Fae Glamour copys 0.25 s is the
  BODYS clock, so a held regular or elite is shown no copy and an outline begun does not thread in while
  its body is held. A giant, boss or lord follows LR67 (l.96) and is not touched by this." And: "LANDRULES
  rev 27 a652f79d533f3303b90895c9c6794e0b7e0acecc STANDS TAKEN FOR T48 as mailed." T47's landing is aimed at
  about 10:00 AM MT; my next three rows are each built on the landed main once it is named.
- TESTS: `tests/sim/enemies/glamour.hold.test.ts`, new, 18 tests over the three carriers, regular and
  elite: a control (never held: whole after the plan's time), held while threading (whole that many ticks
  later), held from the grace's end (no copy while held, one on the first free tick). MY THREE OLDER BEDS
  (`glamour.test.ts`, `glamour.hounds.test.ts`, `glamour.weapon.test.ts`) held a body by a stun from its
  grace's end and waited for its copy; they now stand it at a zero speed, free, until its copy is whole,
  and hold it from then. One test of `glamour.test.ts` is two (on the rider; behind a solid): a free body
  turns and begins its card, so each clause has its own bed. No expect of another owner's test moved.
- MEASURED: with the mend and the old beds, 37 of my tests were red (the beds, not the rule); with the new
  beds my 8 files green; tests/sim/enemies 140 files, 3,737 passed, 1 skipped (7:26:31 to 7:29:01 AM).
- WHOLE RUN ALONE on a652f79d, MEASURED, 7:29:33 to 8:35:16 AM MT (nothing beside it; I read its log at
  7:46, 8:02 and 8:19): npm test exit 0; 1,233 of 1,233 files; 20,495 tests (20,399 passed, 0 failed, 6 of
  the passed expected fails, 79 skipped, 17 todo); 3,906.91 s; tsc 0; npm run build 0. No test that reads
  a stored ride of T46's main went red. Disk 2,087 M free at the start, 1,951 M at the end, 2,086 M after
  dist and the old logs were freed.
- NOT DONE: the giants' real-loop files join after T47 lands; `formation.ts` answers the door's `ended`
  (a giant's travelling Ram); the contract's `shapeHits` door (its sha not yet mailed). NOT RUN: nothing
  on trial/t47. UNKNOWN: whether a ride recorded anew at T47's join moves under this rev; the whole run
  after the merge tells.

## LANDRULES rev 26 MERGED with T46's main and RIDING T47: eff87435 (Dec 5, 2026, 7:20 AM MT)

`src/data/MANIFEST.json` not moved by me. The lead, 6:08 AM MT (STATED): "T46 HAS LANDED at 5:59 AM MT, Dec 5:
main = 5c6048991dc6201c6fff1fdd63265e876e0c529c"; "EVERY BUILDER merges this main into its branch now (a merge,
never rebase, never force)". 6:15 AM: "eff87435 TAKEN for T47 in b1c2db72s place, on b1c2db72s whole run and
this merges tsc (your pick YES)". 7:03 AM: "T47 IS CUT at 7:00 AM MT: trial/t47
967c59379856ebc2b65d4579ca44dd50a3b15830 ... YOUR hand-in rides: eff87435."

- agent/land-rules-weapon eff87435a4cab43af403cff9f18d54ef9ea283dc: a merge of b1c2db72 and main 5c604899,
  merged clean, the trailer once on the merge commit. MEASURED: it differs from that main by two paths, by
  name (`src/sim/enemies/glamour.ts`, `tests/sim/enemies/glamour.weapon.test.ts`); tsc 0; my 7 test files
  221 of 221.
- DID A FILE OF MINE MOVE IN T46: none by another hand. MEASURED by git ls-tree: main's `glamour.ts` and
  `glamour.hounds.test.ts` are my rev 25's (5eecc884) blobs; `formation.ts` and `ruleland.ts` did not move.
- WHOLE RUN ALONE on eff87435, MEASURED, 6:10:05 to 7:17:42 AM MT (no other test, build or tree beside it; I
  read its log and the process list five times, nothing more): npm test exit 0; 1,232 of 1,232 files;
  20,476 tests (20,380 passed, 0 failed, 6 of the passed expected fails, 79 skipped, 17 todo); 4,023.24 s;
  tsc 0; npm run build 0. Disk 2,015 M free at the start, 1,932 M at the end (68 M under the 2 G bar at the
  end; no "No space left" in the log). It ended after the cut; the rev rode the cut on b1c2db72's whole
  run, by the lead's YES.
- SEEN, not mine, no fault called: `tests/sound/deaf.test.ts` was the last file standing, one process at
  full work for 17:55 by ps at 7:16 AM, green at about 7:17. Its rides run where the file is read (l.141),
  outside any test, so no test's time limit covers them. My whole run grew from 51:46 (b1c2db72) to 67:37 on
  this main; how much of that is this file is UNKNOWN (not timed alone). Named to the lead at 7:18 AM.

ROWS that came by mail while the run stood (none built yet):
- The enemies' builder, 6:29 AM MT (STATED, by its reading, not run): the copy's `own.formedAt`
  (`glamour.ts`, set where the copy is laid, read by `formed`) is not shifted while its carrier is frozen or
  stunned; the step is (`ai.ruleStep`, the module's standStill). MEASURED by my reading of eff87435: so it
  is; the rule's `tick` writes `formedAt` once and nothing moves it. The plan: BALANCE-build.md l.94 (LR80),
  "When a regular or an elite freezes, its body and all its clocks stop"; ENEMIES-behaviours.md l.595 names
  the 0.25 s of the outline and says nothing of a freeze inside it. MY PICK for T48, to be put to the lead:
  the outline's threading in is a clock of the body (it is the body's own show, and the copy "matches the
  carrier's approach gait"), so it stands while a regular or an elite is held; a giant's is the boss's.
- The contract's builder, 6:17 AM MT (STATED): its a10a0c03 (in T47) names `weaponTouched` of `glamour.ts`
  the one reader of `state.shapes`, held by `tests/sim/contract/shapes-one-reader.test.ts`; for T48 it
  builds `shapeHits(state, ctx, shape)` (`src/sim/contract/shapes.ts`) and I ask it in place of `hitbox`'s
  three guesses. My read of the list stays. No second file of mine reads the list.

## LANDRULES rev 27, BEGUN and not handed in: the two giants in the real loop (Dec 5, 2026, 5:33 AM MT)

`src/data/MANIFEST.json` not moved by me. Tests only; no line of src. Branch agent/land-rules-giant-loop
291d787d6b1a8f772867e82d0c317d6fdb035dbd, two commits over rev 26 (b1c2db72), the trailer on each.
The lead, 5:31 AM MT (STATED): "YES to the Giant Gloam Hound's copy in the real loop for the round after
T47, red first on a branch from the main T47 lands on; the scratch join stays unpushed."

- `tests/sim/enemies/glamour.giant.loop.test.ts` (3 tests) and `formation.giant.loop.test.ts` (1 test):
  createSim with every real module on the level of the data that holds the giant, from one tick before
  the fight's mark. RED BY DESIGN on this branch, MEASURED 4 of 4 red (no copy; 17 lanes, 0 along an
  axis): a main without the enemies' door and the boss's asking offers a giant no copy and no axis.
- MEASURED green, 4 of 4, on a SCRATCH JOIN in my clone that was never pushed: b1c2db72 + the enemies'
  door de68bf27dd0f677f5de47fe11a4619f165f5d7f1 + the boss's asking
  8b1ec86e7c24be01992019f675fb74be25864f8e (merged clean; tsc 0; my 7 older files and D's land-rule-door
  227 of 227; J's land-rule-ask 63 of 63). Not a whole run.
- READINGS printed by those tests on the join (held only as "at least one"): a weapon's touch alone pops
  the giant's copy for 6 of 18 weapons (cinder_hatchets, fireball, frost_horn, greatsword, plague_mire,
  spiked_flail); 17 lanes told, 17 along an axis, 11 away from the way at the knight.
- STATED, probes of mine I did not keep, on the same join: (a) on every tick of a giant's tell, the added
  attack's place too, the rule reads the giant as in a card (ruleland.ts, giantInCard), so J's row "the
  inherited card told in the place of the added attack asks the aim and never the start" fits by itself;
  (b) through the boss's STRIKE the rule reads the giant as in a card on few ticks (the Ram: 180 of 756 at
  place 0, none at place 1), so "a travelling axis Ram, through the end of its pattern" (l.605) is not
  counted through the travel; no other body stood in the ring in that ride, so nothing read the count.
  My cure for a later round, mine alone: formation.ts answers the door's `ended`.
- ONE ROW, J's and mine (J 56, 5:05 AM; the lead's YES 5:31 AM to leave it this round): where a giant's
  turned aim fails J's check and the plain Ram runs, the formation's note counts one instance and one lane
  too many until that Ram's hazard is spent.
- NEXT: when T47's main is named, merge it into agent/land-rules-giant-loop, the 4 tests green, tsc 0, and
  hand in for the round after.

## LANDRULES rev 26: a weapon's touch pops the Fae Glamour copy, the map's row O580 (Dec 5, 2026; HANDED IN 5:18 AM MT for T47)

`src/data/MANIFEST.json` not moved by me. This entry stands on agent/land-rules-grace alone (the report's
lineage); the rev is on agent/land-rules-weapon.

HANDED IN (5:18 AM MT): b1c2db72a386d030982870add0a2cec823d432b9 on agent/land-rules-weapon, 7 commits over
5eecc884 (rev 25, which holds main 739c642a341e7e1b8c9d7a00e1d868af4a47ebbf by a merge; origin/main read
5:17 AM MT: unmoved). The trailer once on each (MEASURED by git log's trailers).
- MEASURED whole run ALONE on b1c2db72 (nothing beside it), 4:25:40 to 5:17:26 AM MT: `npm test` exit 0,
  1,202 of 1,202 files, 19,824 tests (19,723 passed, 0 failed, 6 expected fail, 80 skipped, 15 todo;
  3,068.51 s); tsc 0; `npm run build` exit 0. 2.2 G free before, 2.1 G after. Log /tmp/whole30.log.
- MEASURED whole run ALONE on 12820410 (the rev before the weapons' builder's word), 3:32:11 to 4:22:57 AM
  MT: exit 0, 1,202 of 1,202 files, 19,821 tests (19,720 passed, 0 failed, 6 expected fail, 80 skipped, 15
  todo; 3,008.63 s); build 0. Log /tmp/whole29.log. Not handed in: mended on.
- THROWN AWAY: a whole run on 1e359868, begun 3:20:52 AM, stopped by me at 3:30:03 AM MT to mend the
  falcons' flight before it ended (the weapons' helper's mail). No count of it is used.
- NOT RUN by me on b1c2db72: the whole gate; the replay check at 30, 60 and 120 pictures a second; the page
  checks that stand outside `npm test`. No ride of replays/ or judged/ was added.

THE ORDER (STATED). The lead, 3:08 AM MT: "NEXT, your own pick of what is nearest of your list for T47".
My pick, O580; the lead, 3:19 AM: "YES, your pick. The copy's rule reads state.shapes"; the contract's
builder, 3:17 AM: "FIT, MY PICK IS YES" (it rewords its two sentences, types.ts l.452 and README l.382, and
adds a scan test that names my rule as the one reader, T47). The lead, 4:27 AM, on the turned pick below:
"YES until the record can tell a line's picture from its box".

WHAT IT HOLDS (two paths, both mine).
- `src/sim/enemies/glamour.ts`: `weaponTouched(state, at, r)`, called in `look` before the rider's sweep,
  against where the copy stood at the last tick's end: a hitbox of the contract's `State.shapes` that
  touches the copy's circle pops it (`game-plan/ENEMIES-behaviours.md` l.594, l.597, l.598, l.600). The
  list is read and never written. `hitbox(sh)`: phase 'live'; a carried weapon's (slot >= 0); a capsule
  with a width; no flight of a weapon named in `GLAMOUR_FLIGHT_NO_HIT` (exported: the Storm Falcons).
- `tests/sim/enemies/glamour.weapon.test.ts`, new, 30 tests: 27 on the enemies' bed with the list written
  by hand, 3 in the real loop (createSim, every real module but the director; the enemies' `damage`
  dealing nothing).
- Red first, each: e1a8e7cf (17 of 22 red) then 8713d8a4; 1e359868 (the mutation line, red against
  e1a8e7cf's rule); f28daec9 (1 of 27 red: the falcons' dive) then 12820410; a492059a (2 of 30 red: the
  mutation line turned, the line of no width) then b1c2db72.

PICKS (5).
1. The rule reads State.shapes (l.597; no word of the contract told a rule of a weapon's sweep). To undo:
   the one call in `look`.
2. What a hitbox is: 'live', slot >= 0, a capsule with r > 0 (l.597, "a swept rider weapon hitbox"). A
   mutation line's shape pops nothing: TURNED at 4:25 AM from my first pick, on the weapons' builder's
   word that some of the lines' 'live' shapes are pictures, which the record cannot tell from a box.
3. The Storm Falcons' dive in flight is left out by name (the weapons' helper's word, 3:30 AM; MEASURED by
   a test of mine in the real loop: on every tick such a flight alone covers the body, no hit is dealt).
4. The list is read one tick late (the enemies' step 6 stands before the weapons' step 7).
5. `FILE_LIMIT_MS` 240,000 in the new test file (the lead's rule of Dec 4, 1:22 AM).

STATED, NOT MEASURED BY ME. Which 'live' shapes hit: the weapons' helper for its six files (3:30 AM), the
weapons' builder for the rest (3:56 AM, "read line by line on 3fa5cd1b, no test made for it"). My probe,
no test beyond "at least one": a still knight, one Gloam Hound, each weapon at its first rank, 7 of 18 pop
the copy (censer, cinder_hatchets, fireball, frost_horn, plague_mire, pyre_nova, rime_glaive), measured on
8713d8a4 and not again after the two mends.

A FAULT OF MINE, mended by mail. To the contract's builder at 3:21 AM I wrote "no mutation line lays a
shape today, MEASURED": it was a cut-off search (the output stopped at 20 lines). mutation.ts lays shapes
on main 739c642a (l.351, l.555, l.582, l.596). Withdrawn by mail at 4:26 AM.

NOT DONE.
- The flails' ball crossing a copy inside one tick: the shape is the circle at the tick's end, the hit is
  the capsule of the path (the weapons' builder's note). Not mended.
- A field that stands 'live' between its beats (the mire's pool, the censer's smoke, the evolved snare)
  pops the copy on any tick: left so by the weapons' builder's pick and mine (l.597, "even if the hit
  would not damage the real carrier").
- A mutation line's true box (pulse, wing, sparks, breath, the fire's trail) pops no copy. THE REQUEST, laid
  in the hand-in on the lead's word: let a WeaponShape say whether it can hit on its tick; the rule then
  reads that word in place of slot, width and name.
- "its hounds' copies cannot be pinned" (LA7-gloaming-glade.md l.196): the boss side's, as in rev 25.

## LANDRULES rev 25: the Hob Horse-Thief's hounds carry Fae Glamour (Dec 5, 2026; built 1:38 AM MT, HANDED IN 3:08 AM MT for T46)

`src/data/MANIFEST.json` not moved by me. This entry stands on agent/land-rules-grace alone (the report's
lineage); the rev is on agent/land-rules-hounds.

HANDED IN (3:08 AM MT): 5eecc884c98d9b820f7651af01dfa6dafa07b21f (tree
9382fd09ae88ecad1422bf592d185fddb1335c02) on agent/land-rules-hounds, a merge of 4f7022bc and the main T45
landed on, 739c642a341e7e1b8c9d7a00e1d868af4a47ebbf (named by the lead 2:20 AM; merged and pushed 2:20 AM).
It differs from that main by my two paths alone (MEASURED by name).
- MEASURED whole run ALONE on 5eecc884 (nothing beside it), 2:20:50 to 3:07:37 AM MT: `npm test` exit 0,
  1,201 of 1,201 files, 19,794 tests (19,693 passed, 0 failed, 6 expected fail, 80 skipped, 15 todo;
  2,769.19 s); tsc 0; `npm run build` exit 0. 2.2 G free before and after. Log /tmp/whole27.log.
- THE UNKNOWN BELOW, READ BEFORE THE MERGE on the lead's order (1:43 AM): on origin/trial/t45 b36c46b9 the
  stored rides (replays/, judged/) are of la1-1 alone, none of LA7 (by name); and the trial's src, tests,
  replays and judged laid in my working tree under my two files, nothing merged or committed, ran green:
  tests/sim/boss, enemies, integration, contract, director, tests/bots, tests/tools/gate and gate2,
  1:46:09 to 2:06:20 AM MT, exit 0, 478 of 478 files, 9,224 tests (9,165 passed, 44 skipped, 15 todo).
- NOT RUN by me on 5eecc884: the whole gate; the replay check at 30, 60 and 120 pictures a second; the
  page checks that stand outside `npm test`.
- The lead, 2:24 AM MT (STATED): "in my hand with its whole run's counts by 3:14 AM it rides T46, else T47".

THE ORDER (STATED). The lead, 12:32 AM MT: the Horse-Thief's hounds and the copy is my line in my file
(`game-plan/boss-cards/LA7-gloaming-glade.md` l.199 against `carriesGlamour` refusing form 'helper'); the
Queen's pair stays without a copy (`game-plan/ENEMIES-lords.md` l.558). The lead, 12:51 AM MT: "YOUR PICK
YES: the Horse-Thief's hounds and the copy red first on a new branch from the main T45 lands on (I name it,
about 2:30 to 3:00 AM MT), for the round after."

THE SHAS (branch agent/land-rules-hounds, begun on the handed 16548ad2a646d59e5cbd0a26671cf13a73579d8f,
which rides T45 and holds main f66c178ee9f7fc7c641195aee51167059aedc21a).
- Red: 5f1bbd5841cd987dc3e714c74fd92ba23d16f2e0 (12:50 AM; the new test file, 7 of 15 red, tsc 0).
- Mend: d90df17eee7ff503d544418198a738ed789f3508 (`src/sim/enemies/glamour.ts`; three expects of my own new
  file set right after the red commit, said in the commit's message).
- The real fight's test: 4f7022bcfc6a3c1cff536a67175817d1201261ac (tree
  e5401295003db93699cf287fd754ddfda1be3845). MEASURED red against the red commit's glamour.ts ("expected []
  to deeply equal [ 2, 3 ]"), green on the mend.
- NOT YET HANDED IN: the main T45 lands on is not named as I write (origin/main is still f66c178e at
  1:37 AM). When it is named I merge it in and hand in that one sha.

WHAT IT HOLDS (two paths: `src/sim/enemies/glamour.ts`, `tests/sim/enemies/glamour.hounds.test.ts`).
- `GLAMOUR_FIGHT_HOUNDS` names the fight's card and the hound's body by their names of the data.
- A Gloam Hound born a helper of the enemies' module shows the regular's own copy while the Horse-Thief's
  fight stands in `State.boss`: same mark, same offset, same step, same pop, same cap shared with every
  other carrier, once per hound; it goes with the hound when the fight's helpers fade.
- Nothing else moves: `carriesGlamour` is as it was (no expect of `glamour.test.ts` touched); a helper
  outside that fight, a helper of another body, a helper in a lord's fight (the Queen's pair), a helper on
  another land's level: no copy.
- 16 tests, one clause each, the last in the real fight (the boss module and the enemies' together on the
  land's own level).

MEASURED.
- Whole run ALONE (nothing beside it on my machine) on 4f7022bc, 12:54:32 AM to 1:37:06 AM MT: `npm test`
  exit 0, 1,155 of 1,155 files, 18,542 tests (18,444 passed, 6 expected fail, 77 skipped, 15 todo, 0
  failed; 2,514.08 s); `npm run build` exit 0. 2.4 G free before and after.
- `npx tsc --noEmit`: 0 errors.
- No stored ride (replays/, judged/) moved on main f66c178e: the whole run is green.
- UNKNOWN until the merge: whether a ride new in T45 holds a Horse-Thief fight whose hounds now show
  copies. If one is red after the merge I say so to the lead and do not mend it.

PICKS (2, both in the two paths above).
1. A Gloam Hound born a helper is the Horse-Thief's while the Horse-Thief's fight stands in `State.boss`
   (the contract has no word on a helper for whose fight it was born; l.199 and l.271 GG7). To undo: read
   such a word in `fightHound`.
2. `FILE_LIMIT_MS`, 240,000 ms, the named limit of every test of the new file (the three rules of Dec 4,
   1:22 AM: a test that rides the real loop).

NOT DONE. "Its hounds' copies cannot be pinned" (l.196) is the boss side's (the Horse-Thief's own counter);
a weapon's touch on the copy, as before. The seam's door and asking (rev 24) are the enemies builder's and
the boss builder's, one round after T45.

## LANDRULES rev 24: R89, the four land-rule calls answered for the giants of LA7 and LA8 (Dec 5, 2026, 12:45 AM MT)

`src/data/MANIFEST.json` not moved by me. This entry stands on agent/land-rules-grace alone (the report's
lineage); the rev is on agent/land-rules-giants.

THE ORDER (the lead, Dec 4, 10:49 PM MT, STATED): "R89, the four land-rule calls for LA7 and LA8: YOUR PICK
YES, ORDERED. Write them as you named them, for T45; the sha to me and to the phase 1 mapper", and to say
whether the four calls rest on the seam and who builds its answer.

THE SHAS. Red: 7b7c14f25f4e90fca705b55212e57f2cc72da2c5 (11:07 PM; the two new test files, 28 of 34 and 9
of 20 red on main aad6367d, tsc 0). Mend: ee6f6f428a00aa93c1e316ee161573e3df56e3fb. HANDED IN:
16548ad2a646d59e5cbd0a26671cf13a73579d8f (tree a6b3ce1dd2c0e9c67dae5acbab17092b6f45350f), a merge of the
mend and main f66c178ee9f7fc7c641195aee51167059aedc21a (T44). TAKEN FOR T45 by the lead (12:00 AM, and
12:24 AM for the one red below).

WHAT IT HOLDS.
- `src/sim/enemies/ruleland.ts`: `isGiant` (owner 'boss', form 'giant'), `giantName` (the catalogue row's
  shown name), `giantInCard` (a hazard of the boss's for that body, not spent, with no effect key, told at
  or after a tick), `giantWay` (the contract's clip of a ground body against the solids).
- `src/sim/enemies/glamour.ts`: the Giant Gloam Hound carries the copy at its inherited Giant Cut-in. It is
  offered past the grace and in view and only where the module answers `landRuleStart`; the start asks the
  way out (`hasRoom`) and takes no place of the land; a giant's copy carries `own.giant` and is swept when
  its body is gone or dead.
- `src/sim/enemies/formation.ts`: the Giant Dawn Lancer is the ram's part; its axis by the Giant Ram's own
  range names of the data, the cap and the parallel lanes shared with the regulars; plain at once where no
  axis is legal. The Giant Marble Acolyte is given no word at its Giant Hook.
- Tests: `tests/sim/enemies/glamour.giant.test.ts` (34), `tests/sim/enemies/formation.giant.test.ts` (20).
  They ask through a stand-in of the door's four lines where the module answers none, taken off after each
  test. One expect of my own was loosened after the red commit (the copyStep beat carries more keys than
  the four I named); said in the mend's message.

THE SEAM (the lead's question). YES: all four calls rest on it. My rules reach a giant only through
`EnemiesModule.landRuleAim`, `landRuleStart`, `landRuleCarry`, `landRuleEnded`. The answer (the door, four
lines in `src/sim/enemies/index.ts`) is the enemies builder's; the asking is the boss builder's.
MEASURED by read (count 0 of the four names in `src/sim/enemies/index.ts` and `src/sim/boss/index.ts`):
neither stands on main f66c178e, boss-39 d85666ab, D SLOT 1 cc260154, ELITES 30 06c51521. So this rev alone
moves no ride. RULED (the lead, 12:00 AM): the door and the asking land in ONE round. D took the door
(12:32 AM, red first in his next rev, the round after T45); J builds the asking when named.

MEASURED.
- Whole npm test ALONE on ee6f6f42 (tree 7538dfe4361635b796e7b71df97a78ae4f0acc93, on main aad6367d),
  11:11:32 to 11:54:21 PM MT with the build, 2.6 G free before: exit 0; 1,127 of 1,127 files; 17,816 tests:
  17,718 passed, 0 failed, 6 expected fail, 77 skipped, 15 todo (2,532.85 s); build 0.
- On the merge 16548ad2: tsc 0; my five files and the contract's land-rule-seam test: 6 files, 179 passed.
- Whole npm test ALONE on 16548ad2, 11:57:28 PM to 12:42:34 AM MT with the build, 2.4 G free before and
  after: EXIT 1 by one file; 1,153 of 1,154 files passed; 18,526 tests: 18,427 passed, 1 failed, 6 expected
  fail, 77 skipped, 15 todo (2,660.71 s); build 0.
- THE ONE RED, not on a path of mine: `tests/world/kit/ui_kit.side.test.ts`, "the kit's own script finds
  every narrowed file whole ...": 61,509 ms in the whole run against the file's READS_MS of 60,000. Run
  again alone, 12:42:41 to 12:43:55 AM MT: 11 of 11 passed, that test 55,801 ms. A time-limit red under
  load; alone it stands 4,199 ms under its limit on this machine. The row went to the kit's builder (low).

PICKS (9 and 1 limit; glamour.ts, formation.ts, ruleland.ts, the two test files), each with its plan line
in the source: (1) the rule's note in the giant's `ai` under the rule's own key (the lead: STANDS; the row
to the contract builder); (2) no place of the land for a giant's step, the way out alone; (3) the copy's
side by the body's number; (4) facing = `Enemy.facing`, else to the rider; (5) "in a card" read from the
boss's hazards; (6) the gate on `landRuleStart`; (7) the Giant Ram's own range names; (8) plain at once,
never held; (9) no say at the Giant Hook; FILE_LIMIT_MS 240,000 in each new test file.

NOT DONE: the door (D); the asking (J); the giant's body turned to the copy (the boss's facing); a file of
one giant at its entrance (no moment in the seam); a weapon's touch on the copy.

J'S ROW (12:06 AM, answered): where an aim my rule turned fails the boss's second check, the giant may
rest; my rule does not expect the tell laid (nothing is counted without a hazard of the boss's, and the
next aim clears the note). My pick for the build: fall back to the plain aim first (l.609).

A FAULT OF MINE: I wrote "12:26 AM" in a low line to J without reading the clock; it was about 12:06 AM.
Set right in a second line to him. And my line to the lead headed "12:45 AM" and my line to the kit's
builder headed "12:46 AM" were both sent before 12:44:57 AM (the clock read then): the heads ran a minute
or two ahead of the clock; the times measured inside them were read from the logs and are right.

NEXT, by D's lines of 12:33 AM (the lead's ruling, STATED by D): the Horse-Thief's hounds of land 7 (form
'helper') get no copy today (`carriesGlamour`), against game-plan/boss-cards/LA7-gloaming-glade.md l.199;
my line in glamour.ts, red first, for the round after T45, on a branch over the handed sha.

## O958 read, not built: do the land rules' marks outlive a middle boss's clearing; the 4:12 PM asks (Dec 4, 2026, 9:33 PM MT)

No file of src or of tests changed. `src/data/MANIFEST.json` not moved by me. This entry stands on
agent/land-rules-grace alone; nothing is handed in.

THE ASK (the lead, 9:30 PM MT, STATED): "row O958, one line, read not built: do the land rules marks
outlive the clearing of the field at a boss warning (src/sim/enemies/index.ts, fieldClears)".

THE ANSWER, on main e72159e37b65f10ae78241cfa8d759b338da1fe3: NO for Fae Glamour (LA7) and Geometric
Formation (LA8).
- MEASURED (read): both rules keep their records in two places only: the carrier's own bag (`e.ai` in
  glamour.ts and formation.ts) and hazards a carrier owns (the copy; the bracket, owned by the file's first
  body). Both hazards carry the effect 'none' and no `own.stays`; neither rule holds a record on the state.
- MEASURED (read): `enemies.remove` goes through `leave`, which spends a body's hazards but for those with
  `own.stays`. `fieldClears`' four calls (shotsCleared, effectsCleared, broodsCleared, blastsCleared) and
  the boss's `clearField` (which spends the enemies' hazards with no effect) touch neither of ours.
- MEASURED (a probe of 2 tests that I did not keep; the tree put back clean): a Gloam Hound, a Will-o'-Wisp
  and a Glamour Changeling with a copy shown, removed by 'clearedOnScreen', 'silent' and 'withdrawn': the
  copy is spent on that same tick and no hazard is left. A whole file of Acolytes removed by
  'clearedOnScreen' in id order and in reverse: the bracket is spent on that tick, `formationInPlay` goes
  from 1 to 0, no bracket is left.
- MEASURED (read): an elite carrier withdrawn keeps its one-copy note by `LandRule.keep` (rev 20).
- A READING, no fault by my pick: a copy spent by a removal carries no `own.out` word (the bracket is given
  'gone' two ticks later by the rule's own tick). PICK (ENEMIES-behaviours.md l.598 names "pop, use, source
  death or exit" and no word for a removal): left as it is. To undo: `leave` or the rule's tick writes one.
- UNKNOWN: a lord's warning. `fieldClears` is not asked in it; that the lords' frame spends every hazard
  there is STATED by the comment over `fieldClears`, not measured by me.

THE 4:12 PM ASKS (the lead, STATED):
- The slab that lays no mark of its own: asked of the scene's builder at 9:33 PM MT (what the scene paints
  for a box with no `Hazard.mark`), no answer yet; the row sent to the mapper at 9:33 PM MT. The lords'
  folder is the lords' builder's to change now (the lead's mail of 6:32 PM MT), so a key the scene wants
  goes to it as a row.
- The next row of mine that waits on nothing: NONE of my ten in OWED rev 109 (origin/agent/phase2-map
  9c980225). O131 waits on the contract; O132, O374 and O444 on the lords' builder's shove (2bd22129, with
  the lead); O375 on the data's names; O525 on the ball's painted keys; O580 on the contract, then the
  weapons; O373, O504 and O608 are not owed.

THE ANSWERS (9:36 PM and 9:45 PM MT, STATED by their mails):
- The scene's builder: a box with no `Hazard.mark` is listed as a hazard with the look `capsule.<class>`,
  tell then live, "its rectangle is said whole ... square ends"; "it paints its own outline today and I want
  no key on the hazard". Not run by it on the Archon's slabs; how a square-ended lane looks painted is the
  marks' painter's (no still). The class must be one of the scene's rows: MEASURED (read on main e72159e3)
  the slab is laid by the frame's `lay` with the card's own class (`class: card.cls`), and `hazardLook`
  holds a row for every shape with every damage class, so it does not throw. No row for the lords' builder.
- The lead: the O958 reading is TAKEN; the copy's missing word STANDS as is; a lord's warning stays
  UNKNOWN in the map; R89's calls are built on its order when the door stands; "Until then nothing is owed
  by you: stay idle and spend no hours."

QUESTION sent with my pick: R89's four land-rule calls for LA7 and LA8 are built on the lead's order, when
the enemies' door stands, not before.

A FINDING OF ANOTHER AGENT, not mine to judge: the weapons' helper (6:35 PM MT) named a finding in "your
ridges.ts". `src/sim/enemies/ridges.ts` is not mine (my rules are LA7 and LA8; its commits are "Sand
Ridges" and "Lords", MEASURED by git log).

## LORD 5-8 rev 23 (branch agent/lords-58-slabs): the Dawn Archon's R4 Marble Sentence, a slab is the whole square (O526); my rows of OWED rev 98 ruled (Dec 4, 2026, 4:10 PM MT)

THE HAND-IN: origin/agent/lords-58-slabs f6ff4a86d7206a22ca71e091bcbbec30f5c13502. It holds this round's
head origin/trial/t41 19c2c122991fa47588853dd9fd7093ef282a8f51 by the merge 8b2b8060 (so main a5415529).
This entry is NOT in that sha: it stands on agent/land-rules-grace, over the grace order's entries, so that
the report keeps one history and the handed sha cannot meet the enemies' 6fed38f9 (which holds those
entries) in this file. Over 19c2c122 the handed sha moves three paths of the game, all mine
(src/sim/boss/lords/archon.ts, src/sim/boss/lords/late.ts, tests/sim/boss/lords/archon-cards.test.ts) and
this report's entry of 12:01 PM (19e307b0, the same commit the enemies' sha holds).

- THE ORDER (STATED, the lead's mails of 3:20 and 3:27 PM MT): take a row of mine that waits on nothing or
  a fault a player would see; "O526 (the Marble Sentence's four slabs as squares) is the right thing to
  take: red first, one sha over 19c2c122, whole run alone".
- THE FAULT (STATED by the card, ENEMIES-lords.md l.697: "four adjacent 2.25 L square slabs"; MEASURED by
  the red tests): a slab was the circle inside its square, a PICK made while the contract held no
  rectangle. The board's middle and every slab's corners hurt nobody. The wait is over: Hazard.shape is an
  AnyShape and the lords' frame lays a box (MEASURED by reading 19c2c122: types.ts l.786; frame.ts `lay`).
- RED FIRST, f76f02e8: three new tests of archon-cards.test.ts, MEASURED red, each for its own reason: the
  slab's four corners (expected 'box', got 'circle'); the hurt at the board's outer corners and beside its
  middle through the pair's beat (expected true, got false); the rider on a first-pair slab's outer corner
  through the first beat (expected 1 hit, got 0).
- THE MEND, f6ff4a86: archon.ts `board` lays each slab as the contract's box of the card's side
  (geometry.ts `laneBox`, the first lords' builder's, called and not changed). late.ts `firstLegal` takes
  any shape of the contract (its type alone). The hazard carries no `mark` of its own, as before.
- EXPECTS OF MY OWN MOVED, with the PICK they pinned: the helper `middles` asserted kind 'circle' and the
  radius; it reads the box and its two halves. The by-hand test's own model of the board was of circles; it
  is of squares. No expect of another owner's test is moved.
- MEASURED, a reading no test asserts (the by-hand test's own line, 432 places by 5 lengths of tell): with
  circles the diagonal layout was laid 20 times and 868 asks had no layout with room; with squares 32 and
  1,156. At the card's own tell every place has room in the gate-aligned layout (asserted, green): a
  knight's way off a square board is longer than off four circles, and only the shortened tells feel it.
- MEASURED on f6ff4a86, alone (nothing beside it on my machine but one loop that read the log's last word
  every 20 s): the whole npm test 3:32:06 to 4:09:15 PM MT: 1,047 files passed of 1,047; 16,670 tests:
  16,572 passed, 6 expected fail, 0 failed, 77 skipped, 15 todo; exit 0. npm run build 4:09:15 to 4:09:38
  PM MT: exit 0. Before it: tsc 0; tests/sim/boss/lords alone: 64 files, 926 passed, 0 failed.
- PICKS: none new; one undone (the circle). Raised limits: none. Stored or judged rides moved: none red in
  the whole run. src/data/MANIFEST.json not moved by me.
- NOT DONE: a mark of the slab's own (`Hazard.mark`): none is laid, as before; what the scene paints for a
  box with no mark is not read by me (UNKNOWN). O131 (a lane's round ends): the contract's wait is over, but
  the lanes' hurt is the frame's capsule by the lead's rule of Dec 3, 5:27 PM MT (geometry.ts l.91 to l.95:
  the box is the mark, the capsule hurts): the first lords' builder's file and the lead's rule, not mine.
- MY ROWS, RULED by the lead at 3:27 PM MT (STATED): closed: O822, O986, O548, my part of O563, O1159,
  O710, O762; not owed: O504; O525 stays open until the ball's keys are painted ("keep the mark in the
  code"); O444 and O374: no change of the lords' cards, the frame's soft shove (O132) parts them. The proofs
  went to the mapper by mail at 3:33 PM MT.
- STATED by the contract's builder (3:28 PM MT): R89's four optional calls of EnemiesModule (landRuleAim,
  landRuleStart, landRuleCarry, landRuleEnded) are on agent/contract-letters f52fa1bd; "nothing owed now
  (the lead orders its building)". Not read by me yet.
- MY DISK: 272 M were free after the checkout of the round's head; I deleted the picture sources
  (assets-src) of three old copies of the tree outside git (/home/user/workspace/dk-dev, dk-dev2, dk-dev3,
  of Dec 3; whether one of those three folders held a file that git does not hold is UNKNOWN: I did not
  compare them before I deleted them): 3.3 G free before the run.

## The larger trial landed: revs 20 (keep) and 22 are in main; the grace order rides the enemies' hand-in for the round after (Dec 4, 2026, 2:40 PM MT)

- STATED (the lead's landing mail, 2:39 PM MT): main is a54155291fac91162d53f0ffaf8e611070722d58 since
  2:35 PM; this round is trial/t41 aff077ff5f5a473d03c4adea86be2084a12bbd67, its list closed; taken for the
  round after so far: "the enemies' 6fed38f9" among others.
- MEASURED by git (merge-base --is-ancestor), 2:39 PM MT: origin/main and origin/trial/t41 hold the keep
  side a19d0655 (rev 20 keep with rev 22); the enemies' 6fed38f9 holds this branch's 2a5076cc (the eight
  cases and the Formation's mend); main and trial/t41 do not hold 2a5076cc yet.
- NOT MEASURED by me: any test on main a5415529 or on trial/t41 (the lead's whole run on the trial's tree
  is STATED in its mail: 985 files, 14,688 passed).
- Held by me for this mail: nothing. Open and not mine to begin: the Wisp's walk-on on 'wait' (the enemies'
  builder, after O1041); the giant's inherited attack (the contract's word is not laid); the Huntsman's
  whole-walk test (the elites' builder).

## The grace stands in a Freeze: eight cases of the Glamour's tests turned, the Formation's bracket asks the frame's one reading (Dec 4, 2026, 1:54 PM MT)

Branch agent/land-rules-grace, over the enemies' origin/agent/enemies-grace (88acbfb8, then 7394e40b merged).
The order is the lead's of 1:19 PM MT (STATED): BUILD-57 10 (c), "a tick a body is held (a Freeze, a stun)
inside its arrival grace is no tick of the grace"; (1) turn the eight cases, "no expect moved; your own
files alone"; (2) "the land rules' file keeps no reading of its own; it asks D's one function ... red first";
"NO whole run of your own (D makes it on the union)".

- (1) tests/sim/enemies/glamour.test.ts, commit 7559b5b7: eight cases held a carrier by Enemy.stunUntil
  from its first tick and waited for its grace to end. The hold was a means in all eight (a body that
  stands still), a claim in none. One helper, `stand` (with `brace`): the body stands through its grace by
  a zero speed (Enemy.slowMult) and is held from the first tick after it. No expect moved. Two cases needed
  more than the helper: "is not laid on the rider ..." takes the copy's point at the grace's last tick, as
  the hold begins (a body at zero speed still turns to its goal through the grace; a held one does not);
  "ends a copy that is not whole yet ..." is not held after the grace (its old hold ended with the grace too:
  MEASURED on the trial's head 0592589f, the body walked on the grace's first free tick).
  MEASURED on 88acbfb8 before: glamour.test.ts 8 failed (4 files: 8 failed, 115 passed). MEASURED on
  7559b5b7, alone: tsc 0; glamour, formation, formation.share, grace-freeze: 4 files, 123 passed, 0 failed.
- (2) RED FIRST, commit 4bd6953a: one new test of tests/sim/enemies/formation.test.ts, "holds the bracket
  through the ticks a body of the file is held inside its grace". MEASURED red on formation.ts's own
  reading: the bracket faded at tick 25 of the bed, expected 49.
- (2) THE MEND, on the enemies' 7394e40b (merge 0616ba13): src/sim/enemies/formation.ts keeps no reading of
  the grace; its own `graceOver` is deleted and the bracket's line asks `host.graceOver?.(e) ?? true`
  (Host.graceOver is the enemies' builder's, optional in the frame for stand-in hosts). The line still
  reads Enemy.onScreenTick once for "no member has come into view yet" (no bracket before that): that is
  the view, not the grace.
  PICK (ENEMIES-behaviours.md l.606; the enemies' builder's pick, taken): a stand-in host that hands no
  `graceOver` has no grace to speak of, every grace reads as over and no bracket stands. Marked at `tick`.
- MEASURED on the mend's tree, alone, 1:53 PM MT: tsc 0; glamour, formation, formation.share, grace-freeze:
  4 files, 126 passed, 0 failed; rule-keep, the director's file-budget, tell-planted: 3 files, 29 passed.
- NOT MEASURED by me, by the order: the whole npm test and the build (the enemies' builder makes them on
  the union and hands in one sha). UNKNOWN until then: every file beside the seven above.
- PICKS: 1 (src/sim/enemies/formation.ts). Raised limits: none. Stored or judged rides: not read by me here.

## The larger trial holds the keep side; my files read green on its head; nothing of mine is held for the round after (Dec 4, 2026, 12:01 PM MT)

- The lead's mail of 11:07 AM MT (STATED): "Land rules keep a19d0655 rides the trial (the fall-back 7ea391f4
  is not needed: D's final holds LandRule.keep)". MEASURED: a19d0655 is an ancestor of origin/trial/t39
  0592589fb65cbc9928d859da74709862bbc6639e (`git merge-base --is-ancestor`).
- The lead's mail of 11:58 AM MT (STATED): one red file in the trial, the riders' tests/bots/bar-view.test.ts
  (not mine); a hand-in for the round after is built on the trial's head by 2:15 PM.
- MEASURED on the trial's head 0592589f, checked out detached and read only (no branch of mine holds it),
  alone: tsc exit 0 (12:00:31 PM MT); my 19 test files (glamour, the two
  of formation, the 16 of the lords of lands 5 to 8) with rule-keep.test.ts and the elites' two pair files,
  12:00:36 to 12:01:21 PM MT: 22 files, 410 passed, 1 skipped, 0 failed. None of my test files reads
  replays/ or judged/ (searched by word), so the rides made anew move none.
- NOTHING OF MINE IS HELD FOR THE ROUND AFTER. What stays open is not mine to begin: the Will-o'-Wisp's
  walk-on while the rule waits (the enemies' hand, after its O1041); the giant's inherited attack (R89:
  the contract's word is in no file under src on the trial's head, MEASURED by search; no mail of it has
  come); the elites' test of the Huntsman's whole walk (its own, on the main that holds rev 22).

## The gates' main merged into both branches; rev 20 (keep) is the listed rev of the larger trial; the stride question read (Dec 4, 2026, 10:45 AM MT)

- The lead's mail of 7:58 AM MT (STATED): rev 20, the keep side, e09f9e7f "is TAKEN for the larger trial as
  the PAIR of the enemies' 90263d34 ..., in 40af1f84's place"; the one red (walls-ride, the stored ride
  la1-1-none-seed-3) "is the enemies' rev moving the stored rides"; "the trial reads those files as
  expected until then". The landing mail of 10:30 AM MT (STATED): main c4e49921, the list closes 11:15 AM,
  "merge this main into it, tsc, your quick list alone, and mail me the FINAL FULL SHA".
- agent/land-rules-78: main c4e49921 merged as 24b5f9517446836d12d0fb79b181e0eb98d7fee5 (no path of mine in
  the merge: MEASURED, `git diff --name-only 878347f4 origin/main` names none of glamour.ts, its test,
  formation.ts, ruleland.ts). MEASURED alone on 24b5f951: tsc exit 0 (10:31 AM MT); tests/sim/enemies,
  tests/sim/director, tests/sound, 10:31:54 to 10:37:45 AM MT: 140 files, 2,191 passed, 1 todo, 0 failed.
- agent/land-rules-78-keep: 24b5f951 merged as e0814f5bdb9d7bb56eaa8d67d9dfd87709af07ca. It compiles only
  with the enemies' LandRule.keep, which is not on main c4e49921 (MEASURED: frame.ts there has no `keep`).
  MEASURED alone on a scratch never pushed, 234aa827 = e0814f5b merged with the enemies' 90263d34: tsc exit
  0 (10:38 AM MT); the same three folders, 10:38:44 to 10:44:43 AM MT: 148 files, 2,249 passed, 1 skipped,
  1 todo, 1 FAILED: tests/sim/director/walls-ride.test.ts, the stored ride la1-1-none-seed-3 (13.1 s, no
  time limit): the one the lead's mail names as the enemies' rev's.
  SAID AS IT WAS DONE: that merge met two conflicts, neither in a file of mine, and the scratch alone holds
  my joining of them: src/sim/enemies/index.ts, one import line of the contract's names (main's gates added
  GATE_PASSER and stopsGround, 90263d34 added wholeOf: joined by name, all of both), and the enemies'
  report (theirs). The enemies' own final on this main makes that merge its own way; my branch holds
  neither file's change.
- STORED RIDES: my rev moves none (the rule asks nothing off LA7; all nine rides are LA1.1).
- THE LEAD'S QUESTION OF 7:58 AM MT, by reading, no run: "a way divided by a stride that a root or a full
  slow can bring to 0" in glamour, ridges, shards and the land rules: NONE. Every division of
  src/sim/enemies/glamour.ts, ridges.ts, shards.ts, formation.ts and ruleland.ts read (ruleland.ts has
  none). No stride is a divisor in any of them: formation.ts l.514 is the one line that reads a stride
  (`host.stride(e, fileGait())`) and it multiplies it (the file's march; a stride of 0 is a step of 0).
  glamour.ts l.545 and l.546 divide the way to the copy by Note.left, a count of ticks set to at least 1
  when the step begins and never read at 0 (the step ends on the tick it reaches 0), and a rooted body
  leaves the function before that line (l.540); l.210, l.211, l.398, l.399 divide by a length tested
  against 0 on the line before; l.219 by a length tested in the same line; l.276 by a length set to 1 where
  it was 0; l.406 by the point's distance, greater than the feet's, which is greater than 0. ridges.ts l.73
  and l.160 and shards.ts l.121 divide by a bearing's length tested above 0; ridges.ts l.106 and l.108 by
  the ridge's half thickness (the card's number) and a count of at least 1; shards.ts l.116 and l.129 by
  the flight's ticks and the flight's step (the card's numbers: no body's stride, no slow, no root).
  The lords of lands 5 to 8 (archon.ts, monarch.ts, sovereign.ts, queen.ts, late.ts): no line reads a
  stride, a slow or a root (searched by word).

## Rev 22's whole run and hand-in (TAKEN for t39); the walls' main merged; rev 20's union run: one red, the enemies' stored ride (Dec 4, 2026, 7:56 AM MT)

- REV 22 HANDED IN at 7:00 AM MT: agent/land-rules-78 40af1f84163bb986a0d40e5b7f15615a84398b2e. MEASURED,
  ALONE (nothing beside it on this machine), on 40af1f84, 6:35:16 to 6:59:33 AM MT: `npm test` exit 0: 865
  files, 12,944 tests: 12,878 passed, 6 expected fail, 0 failed, 51 skipped, 9 todo; tsc exit 0 (in it);
  `npm run build` exit 0. tests/world/kit/ui_kit.icon.test.ts did not red. TAKEN for t39 in 648a7b5e's place
  by the lead's mail of 7:17 AM MT (STATED): "Your pick on how the last case is told stands as marked. The
  Wisp walk-on stays with D after O1041".
- The elites' agent (6:59 AM MT, STATED): no line of its hand moves; its test of the Huntsman's whole walk
  comes in its first rev cut from the main that holds rev 22. The enemies' agent (6:40 AM MT, STATED): the
  Wisp's walk-on on 'wait' is "a rev of mine after O1041, red first".
- THE WALLS' MAIN 878347f4 merged into agent/land-rules-78 as c7cdc69d2f17f412d88a567371c07a58050405aa
  (7:18 AM MT; no path of mine in the merge). MEASURED alone on c7cdc69d, 7:18:44 to 7:24:34 AM MT: tsc
  exit 0; tests/sim/enemies, tests/sim/director, tests/sound: 139 files, 2,173 passed, 1 todo, 0 failed.
  No second whole run is made on it: the final sha is owed on the gates' landed main (the lead, 7:17 AM).
- A run thrown away, both times named: 7:01:06 to 7:18:18 AM MT, a whole run of the keep side's union on
  the main before the walls (scratch d41228de), stopped by me when the walls' landing mail came.
- REV 20 (the keep side), agent/land-rules-78-keep e09f9e7fa7144e2013d41e422c998a8317dc15b9 (4d3e4430 with
  rev 22 and main 878347f4 merged). MEASURED, ALONE, on a scratch never pushed, 84bb53ef = e09f9e7f merged
  with the enemies' handed 90263d348a36d4d987cc50c71d6cf46ed7114ebe and with ELITES 23
  05bf7aa690d9a15e3e853529857f50e4a0eecb44: tsc exit 0; the whole `npm test` from 7:25:05 to 7:51:54 AM MT,
  exit 1: 890 files, 13,392 tests: 13,321 passed, 6 expected fail, 1 FAILED, 52 skipped, 12 todo; `npm run
  build` exit 0.
  THE ONE RED, in no file of mine: tests/sim/director/walls-ride.test.ts, "WALLS: the stored ride
  replays/la1-1-none-seed-3.json of LA1.1 plays equal at every checkpoint and at its end" (index 24; 12.1 s,
  no time limit). RED WITHOUT ANYTHING OF MINE: MEASURED at 7:55 AM MT on main 878347f4 merged with 90263d34
  alone (scratch 3ce90ce2, never pushed): that file, 1 failed, 4 passed. The lead's mail of 7:17 AM MT names
  it (STATED): the enemies' t39 rev "moves all 9 stored rides by the lane's mark: the capture makes them
  anew at t39's push". On 84bb53ef after the run: glamour.test.ts, rule-keep.test.ts and the elites' two
  pair files: 4 files, 84 passed, 1 skipped, 0 failed.
  So the keep side is green but for the ride the enemies' rev moves. Laid before the lead with my pick.

## Rev 22: O1029, the other reading: the card's range is asked of the copy's point (Dec 4, 2026, 6:35 AM MT)

The lead's ruling of 6:12 AM MT (STATED, word for word in src/sim/enemies/glamour.ts at `start`): "While a
fully formed copy stands, the card's range is asked of the copy's point and not of the boots. A carrier
whose point is still too far goes on approaching with its copy though its boots are in range ..., then
steps, and gives its whole tell from there. The copy ends and the plain attack is tried from the boots ...
where the point fails by aim, terrain, view, the way out or the swept path; where it lies nearer than the
card's least range; and where approaching does not bring it into range: a carrier that can come no nearer
never holds its card for the copy. How that last case is told is the land rules' agent's marked pick".

- Code: 9daa2af4 (src/sim/enemies/glamour.ts and its test), cd5739e8 (one more test), merged with
  origin/main 94be93b7 as a4fa879d (main moved in no path of src or tests since 20f1bbd5: MEASURED,
  `git diff --name-only 20f1bbd5 origin/main -- src tests` prints nothing). Two files of mine, no other.
- WHAT THE RULE DOES NOW, in `start`, where the card may begin from the feet and not from the point: it
  takes the tick with no place (LandRule.start's wait, the frame's 'wait': "no card begins on this tick and
  the body moves as ever") while the point is only too far and the approach brings it in; else the copy
  ends ('end', no pop, no step) and the card is the feet's on that tick. Neither feet nor point: the copy
  stays, as before. The point in range: the step, as before.
- PICK (the ruling's own: "How that last case is told"; ENEMIES-behaviours.md l.595), three askings:
  1. `reaches`: the point stands farther from the rider than the feet, and the hand says yes to its card on
     the point's bearing at a distance the point comes to on the body's straight walk to the rider (the
     feet's own distance, or the nearest the point comes with the body pressed to the knight, whichever is
     farther). A no is the aim's, or a point no walk brings in.
  2. Note.came: the body came nearer the rider over the last tick (read in `look`, once a tick, before any
     body thinks). At a solid, rooted, held, strafing, outrun: the copy ends at the first asking after a
     tick that brought it no nearer; a carrier that stood there already is held no tick.
  3. The copy is whole and the body's way to it is free (as for the step).
  To undo: the branch's old two lines, named in the doc.
- RED FIRST (MEASURED, glamour.test.ts on rev 21's src 0f81fca5 with the new tests): 4 red of the 7 new:
  the Gloam Hound in the real loop (waits, comes nearer, steps, tells from the point), the straight walk by
  the test's hand (three waits, then the step on the first tick the point is in range), the Will-o'-Wisp's
  first thought in its band, the carrier at a solid. The three green there are the last case's, each red on
  a control: with `reaches` taken out, "pressed to the knight" (by hand) and the Glamour Changeling's walk
  (real loop) red, and the old aim test too; with Note.came taken out, the solid test and "stood at a solid
  already" red. On rev 22: glamour.test.ts 59 passed, 1 todo; tests/sim/enemies, tests/sim/director and
  tests/sound at 9daa2af4: 133 files, 2,103 passed, 1 todo, 0 failed (6:29 AM MT). tsc exit 0.
- One test of mine re-named, no expect of it taken out: "ends the copy and tells from the feet where ... the
  point is out of range" was in truth the aim's no (the point lay nearer than the feet, in range, across the
  rider's line from the Hound's half: MEASURED feet 1.594 L, point 1.357 L); it says so now and expects it.
- THE PAIR (MEASURED on scratches never pushed): rev 22 with the elites' 625ab109 (760be07e): tsc 0;
  tests/sim/enemies/elites and glamour.test.ts: 42 files, 789 passed, 1 skipped, 1 todo, 0 failed. With the
  elites' newer 82a18a40 (23396a9c): its two pair files and mine, 3 files, 73 passed, 1 skipped, 1 todo.
  NO LINE OF THE ELITES' MOVES. The Huntsman in the real loop on that union, walking at a standing rider
  (a probe, not kept): he waits from boots 4.190 L, comes on with his copy, and steps at boots 4.083 L with
  the point at 4.195 L (his card's range 4.20 L); his tell begins at the point. The ruling's own figures.
- THE THREE REGULARS in the real loop (MEASURED): the Hound waits and steps where its copy stands on its
  own half of the rider's line (its flank walk brings the point in); the Changeling's copy ends on the tick
  its feet are in range (pressed to the knight its point is hypot(body + rider, offset) from him, farther
  than its Snap reaches); the Wisp waits on its first thought in the band, and its hand then strafes
  (skirmisher.ts, "in the band with no place to shoot from", the enemies' file): it comes no nearer, and
  its Bolt begins from the feet 4 ticks after that first thought, the copy ended.
  NOT DONE, not mine: a Wisp that goes on approaching in its band while the rule waits is one line of the
  enemies' hand (on 'wait', the pursuit instead of the strafe). Told to the enemies' agent.
- THE STORED AND JUDGED RIDES THAT MOVE: NONE. All nine are of LA1.1 (MEASURED, each file's `level`:
  replays/la1-1-all-seed-0.json, la1-1-none-seed-0.json, la1-1-none-seed-3.json; judged/la1-1-none-seed-
  20261202-ipad, -phone-sideways, -phone-upright, -wide, 20261203-phone-upright, -wide), and the rule asks
  nothing of a body off LA7 (ruleland.ts; the test "asks the land first"). The capture's agent remakes none.
- The whole run alone on a4fa879d and the hand-in: the next entry.

## Rev 20's whole run on the union with the enemies' candidate: three reds, none of rev 20 (Dec 4, 2026, 5:48 AM MT); no file of the game moved; not handed in

Rev 21 (648a7b5e) is TAKEN for t39 in b970e87e's place (the lead's mail of 5:19 AM MT, STATED), one pair with
the elites' 625ab109. Rev 20 by the same mail: "rides t39 on its own sha beside this one, as a pair with D's
enemies-t39 rev that holds LandRule.keep, when its whole run on the union with D's handed sha is green".

- The keep side now holds rev 21 too: agent/land-rules-78-keep 155e4e11 (4d3e4430 merged with 648a7b5e).
- MEASURED, ALONE (nothing beside it on this machine), on a scratch never pushed, 05a1d456 = 155e4e11 merged
  with origin/agent/enemies-t39 0ca0f86d (not handed in by its owner; it holds the walls' revs) and with the
  elites' 625ab109: tsc exit 0 (5:17 AM MT); glamour.test.ts, the elites' two pair files, rule-keep.test.ts
  and kept-note.test.ts: 5 files, 79 passed, 0 failed, 1 skipped. The whole `npm test` from 5:17:31 to
  5:42:57 AM MT, exit 1: 889 files, 13,334 tests: 13,261 passed, 6 expected fail, 3 FAILED, 52 skipped,
  12 todo. `npm run build` after it: exit 0.
- THE THREE REDS, none in a file of mine, and each RED ON THE ENEMIES' 0ca0f86d ALONE (MEASURED 5:43 to
  5:47 AM MT on that sha checked out with nothing of mine, the three files alone: 3 failed, 15 passed):
  - tests/sim/director/walls-ride.test.ts, "WALLS: the stored ride replays/la1-1-none-seed-3.json of LA1.1
    plays equal at every checkpoint and at its end" (index 24); red there at 3:27 AM MT too (dac94f8b).
  - tests/sim/enemies/land-rules-ride.test.ts, "O771: on no tick does a crest stand with no live ridge of
    its footprint and its end under it" (expected 120 to be 0).
  - tests/sim/weapons/stormward_snares.real.test.ts, "the ride" (expected 'death' to be null).
  Told to the enemies' agent in one mail. No time limit among them (12.0 s, 0.01 s, 21.1 s).
- SO: rev 20 is not handed in. It waits for the enemies' handed sha; its whole run is made again on that union.

## LAND RULES 7-8 rev 21 (on agent/land-rules-78), Dec 4, 2026, 5:17 AM MT: the Huntsman's step and the cue that listens for it (the sound's finding on L078), one test; rev 20 (the kept copy) stands on a branch of its own

On rev 19 (b970e87e, TAKEN for t39 by the lead's mail of 4:46 AM MT, with its three picks; O1029 RULED there:
"KEEP, your pick, nothing built"). One commit of work, 00e9a2c5: tests/sim/enemies/glamour.test.ts alone.

- THE FINDING (the lead's mail of 4:50 AM MT, from the sound's agent, the map's row O758, STATED): "the
  Huntsman's L078 line has no sender: copyStep is sent at src/sim/enemies/glamour.ts l.409 alone, for the
  three regular carriers". That was main as it stood: the rule named the three regulars alone.
- THE ANSWER, MEASURED: the sender is that same line of the rule's `start`, for every carrier, and since rev
  18 the Huntsman is one; his hand reaches it through the frame (Host.ruleStart; the elites' side). No line
  of src moved. One test pins it from the rule's side ("the Huntsman of the Glade's step says the word once,
  by his own number and his body's id, and one line of the data's cues listens for that body's step"): the
  rule's start, asked as his hand asks it with his copy whole, says `copyStep` once with his id and his
  body; exactly one cue of the data's lines listens for `<his body>|copyStep`, and it is the cue of the three
  regulars' step (l.601, "the same ... cues"). No id of a cue is typed.
  RED CONTROL, 1 of 1: with his name taken out of the rule by a throwaway edit (main's state) the test is
  red; with rev 18's line it is green. glamour.test.ts: 52 green, 1 todo. Told to the elites' agent in one
  mail (4:52 AM MT): the line is mine, nothing for it to build; its own test of the pair measures the same.
- MEASURED, ALONE (nothing beside it on this machine), on 00e9a2c5 (rev 21 on main 20f1bbd5): the whole
  `npm test` (tsc first, exit 0) from 4:51:45 to 5:16:02 AM MT, exit 0: 865 files of 865, 12,937 tests:
  12,871 passed, 6 expected fail, 0 failed, 51 skipped, 9 todo. `npm run build` after it: exit 0.
- REV 20, NOT HANDED IN YET: branch agent/land-rules-78-keep 4d3e4430 (on rev 19): the rule's `keep: KEY`
  (l.598, "No second copy ... boss withdrawal"; ENEMIES-bosses.md l.71) and two tests in the todo's place.
  It is one side of a pair with the enemies' `LandRule.keep` (agent/enemies-t39, not on main) and does not
  compile alone on main. RED FIRST, 2 of 2, on a scratch never pushed (the tests with the enemies' b2b5c9d3,
  before the rule's word: [17, 'copy'] for [0, 'over'] in both); with the word and the elites' 625ab109 on
  that scratch at 4:48 AM MT: tsc exit 0; glamour.test.ts, the elites' two pair files, the enemies'
  rule-keep.test.ts and the director's kept-note.test.ts: 5 files, 78 passed, 0 failed, 1 skipped.
  (Without the elites' 625ab109 that union's tsc names one line, src/sim/enemies/elites/play.ts l.1005, a
  hazard's shape with a hole: not mine, and mended on the elites' branch.)
  A whole run of it was begun at 4:48:30 AM MT and STOPPED BY ME at 4:49:21 AM MT, unfinished, when the
  lead's line on L078 came: no count of it stands. Its whole run follows this entry's push.

## LAND RULES 7-8 rev 19 (on agent/land-rules-78), Dec 4, 2026, 4:37 AM MT: on the landed main (t38, 20f1bbd5); my readers of a hazard's shape take a shape with a hole; HANDED IN for t39

On rev 18b (92451843, its whole run in the entry below). Two commits of work and one merge: c25dbeb3 (rev 19's
code), dfe696b4 (origin/main 20f1bbd5 merged in, t38 landed by the lead's mail of 4:10 AM MT), then this entry.

- WHY (the lords' first builder's mail of 4:03 AM MT, STATED; the contract's probe, never handed in,
  origin/agent/contract-flip-probe 3923326e): the contract means to flip `Hazard.shape` from AnyShape to
  HazardShape (AnyShape or a shape with a hole, CONTRACT 3C). MEASURED by me on a scratch never pushed (rev
  18b merged with the probe; tsc): 114 lines in my files. 96 of them pass a shape to `inside` of
  tests/sim/boss/helpers.ts (not mine) and 3 pass a list to the lords' frame (not mine; STATED by its owner
  that its mends clear them). 15 were mine to mend: 13 in six lords' test files, 2 in src/sim/enemies/glamour.ts.
- BUILT, to compile on both sides of the flip (MEASURED: tsc exit 0 on this tree; on the scratch with the probe
  none of the 15 is left):
  - src/sim/enemies/glamour.ts, `meets`: the copy's "existing danger edge" (ENEMIES-behaviours.md l.594) on a
    warning with a hole is read by the contract's one rule, `touchesHoled`, over the frame's own test of the
    whole. PICK (l.594 names no shape with a hole; LA7-gloaming-glade.md l.53, l.54: the floor in the hole is
    clear): a copy whose whole disk lies in the hole stands on no warning; with any part over the hole's edge it
    is on it. To undo: the frame's test of `wholeOf(shape)`.
    RED FIRST, 1 of 1 (tests/sim/enemies/glamour.test.ts, "reads a warning with a hole by the contract's
    rule"): before the mend the copy stood on the body of such a warning (the frame's test read a shape it
    does not know as no touch); 51 green and 1 todo after it.
  - tests/sim/boss/lords/monarch-cards.test.ts, queen-cards.test.ts (`turned`, `room`) and archon-fight,
    monarch-fight, queen-fight, sovereign-fight (the bot's `marks`): the shape is read by `wholeOf`. PICK
    (CONTRACT 3C, wholeOf: "wrong toward danger only"): a hole is taken for no room and no shelter; no lord of
    lands 5 to 8 lays a shape with a hole, so no expect moved.
- MEASURED, ALONE (nothing beside it on this machine; a mail that came at 4:31 AM MT was read after it), on
  dfe696b4 (rev 19 merged with main 20f1bbd5), the tree handed in but for this entry: tsc exit 0 (4:10 AM MT);
  the whole `npm test` from 4:11:12 to 4:35:33 AM MT, exit 0: 865 files of 865, 12,936 tests: 12,870 passed,
  6 expected fail, 0 failed, 51 skipped, 9 todo. `npm run build` after it: exit 0.
  The landed main by the lead's count: 12,867 passed; mine holds three tests more (rev 18's two, rev 19's one).
- THE PAIR (the second hand's side, agent/elites; "The two sides ride ONE trial"): MEASURED at 4:11 AM MT on a
  scratch never pushed (dfe696b4 merged with origin/agent/elites 78f5fac3): tsc exit 0; glamour.test.ts with
  its glamour-pair.test.ts and glamour-step.test.ts: 3 files, 66 passed, 0 failed, 1 skipped, 1 todo. Its
  branch stands at 86e1a4c4 since (the landed main merged in, STATED by its subject). The whole run of the
  pair on the trial's tree is the entry below (868 files; vitest's line: 12,895 passed, 6 expected fail).
- A QUESTION OF THE GAME, laid under the lead by the mapper as O1029 (the second hand's finding, STATED in its
  report ELITES 22): a Huntsman who walks straight at a rider who stands never steps, because the copy stands
  beside his walk and so its point is always farther from the rider than his feet; on the first tick his feet
  are in range the point is not, and the rule ends the copy and tells from the feet. That is l.595 as written:
  range is named among the tests of the copy's point, and only "a slot or `StartGap`" keeps the approach.
  MY PICK: keep it, nothing built. The other reading, if ruled: a point that fails by being too far alone keeps
  the approach as a missing slot does (one branch of `start`; red first).
- NOT DONE: O548 (the copy kept over an elite's withdrawal: my side is built on a scratch on the enemies'
  `LandRule.keep`, which is not on main; the todo stands); F1 Boreal Sweep's mark; the Giant Gloam Hound and
  the Horse-Thief's named hounds (l.601) not asked of me; O504's second half UNKNOWN.

## Rev 18b's whole run, the pair as it rides (Dec 4, 2026, 4:07 AM MT); no file of the game moved

- MEASURED, ALONE (nothing beside it on this machine from its first second to its last; a mail that came at
  4:03 AM MT was read after it): a scratch never pushed and never handed in, 2dda70da = this branch's
  92451843 merged with origin/trial/t38 aeaaa6a4 and with the second hand's side origin/agent/elites
  83c757ce. tsc exit 0 at 3:40 AM MT; the whole `npm test` from 3:40:54 to 4:05:17 AM MT, exit 0:
  868 files, 12,962 tests: 12,901 passed, 0 failed, 52 skipped, 9 todo. `npm run build` after it: exit 0.
- The kit's `tests/world/kit/ui_kit.icon.test.ts` that timed out on vitest's own 5,000 in rev 17's whole run
  was green in this one; it still names no limit of its own on trial/t38 (not my file; for the landing mail).
- STATED by the second hand's agent (its report, ELITES 22): its own whole run of 83c757ce on the trial tree,
  and my mend measured with its side. Its branch moved since to 78f5fac3: MEASURED by `git diff --stat
  83c757ce origin/agent/elites`, one file, its report; the code I ran is the code it holds.
- KNOWN, not built (the lords' first builder's mail of 4:03 AM MT, STATED): when the contract's flip of
  `Hazard.shape` to `HazardShape` lands, 13 lines of my lords' test files read a shape that may be holed
  (monarch-cards 4, queen-cards 5, archon-fight, monarch-fight, queen-fight, sovereign-fight 1 each), and
  0 lines of my src. Measured and mended in the next entry if it can be written to compile on both sides.

## LAND RULES 7-8 rev 18b (on agent/land-rules-78), Dec 4, 2026, 3:40 AM MT: the Huntsman's copy test stands him out of his card's range (the second hand's agent's finding)

On rev 18 (4a202bae). One test of mine moved (tests/sim/enemies/glamour.test.ts); no file of src.

- THE FINDING (the second hand's agent's mail of 3:37 AM MT, MEASURED by it tick by tick on its scratch of
  its agent/elites 83c757ce and my 4a202bae): my new test "shows the Huntsman of the Glade no copy in his
  arrival grace and one on the first tick after it" stood him where his walk through the grace brought him
  into his Spear-Vault's range on the copy's own tick. On my sha alone his card began there and the test
  passed by one tick; with its side in, the hand asks the rule's `start` first, the copy is not whole, the
  card may begin from the feet, and the copy ends (l.595): [0, 'over', 0] for my [1, 'copy', 1]. The rule was
  right and the test's place was wrong.
- THE MEND: he is put farther to the side, and the test now says its own ground: on the copy's tick he
  stands farther from the rider than his Spear-Vault's `range_L` (read by name, elites/reads.ts), and a tick
  later he is between cards with his copy standing.
- MEASURED (3:40 AM MT): on this tree tsc exit 0, glamour.test.ts 50 green and 1 todo; on a scratch never
  pushed (this rev merged with origin/agent/elites 83c757ce) tsc exit 0 and glamour.test.ts with the second
  hand's glamour-pair.test.ts and glamour-step.test.ts: 3 files, 65 passed, 0 failed, 1 skipped, 1 todo.
- Rev 18's whole run was begun at 3:34 AM MT and STOPPED BY ME at 3:38 AM MT, unfinished, when the finding
  came: no count of it stands. The whole run of this rev is made on a scratch of this rev, origin/trial/t38
  and the second hand's side, as the pair rides ("The two sides ride ONE trial"), alone; in the next entry.

## LAND RULES 7-8 rev 18 (on agent/land-rules-78), Dec 4, 2026, 3:34 AM MT: the Huntsman of the Glade carries Fae Glamour (one side of a pair with the second hand's agent, for t39); rev 17's whole run

A candidate for t39, on rev 17 (7e977696). Asked by the second hand's agent (elites_builder; its mail of
3:24 AM MT, which quotes the lead's yes of 3:23 AM MT: "one rule and one cap ... no second copy of the rule in
your folder. The two sides ride ONE trial"; rows O451, O479, O643). Two files of mine moved:
src/sim/enemies/glamour.ts, tests/sim/enemies/glamour.test.ts. No file of another owner.

- `GLAMOUR_NAMED` (new, exported): 'Huntsman of the Glade' (ENEMIES-behaviours.md l.601; ENEMIES-elites.md
  l.439). `carriesGlamour` answers yes for him as a named elite of the enemies, on the rule's land (the
  rule's calls ask `onRuleLand` first, as before), and for no other form of his body; no other body carries
  the rule as a named elite. The answer for a named elite is kept apart from the body's as a regular.
- What follows from it in this file with no further line, MEASURED in the real module: after his arrival
  grace he is shown one copy, a circle of his radius with no mark, at the rule's offset for his radius, and
  it holds one place of `LandRule.FaeGlamourCap` beside the regulars' and the elites'.
- NOT MINE: where his Glamour Spear-Vault asks the rule's `start` (the step) is the second hand's file
  (elites/play.ts, by its mail). Until that side is in, his copy ends with no step when his first card
  begins (`look`: a copy whose body is in a card), as l.594 says of a card begun with no step.
- RED FIRST, MEASURED (3:29 AM MT): 2 red of 2 with the name written and not read; after, the file's 50 green
  and its 1 todo. No expect moved.

### MEASURED

- REV 17's WHOLE `npm test`, on the scratch 361c0030 (never pushed: 7e977696 merged with origin/trial/t38
  aeaaa6a4), niced and ALONE (nothing beside it on my machine but the loop that waited for its end),
  2:43:38 to 3:08:26 AM MT: exit 1; 865 files, 12,933 tests: 12,872 passed, 1 failed, 51 skipped, 9 todo.
  THE ONE RED is a time limit and no file of mine: tests/world/kit/ui_kit.icon.test.ts (on trial/t38, not on
  main), "the kit ships the web's files byte for byte under icon/ ...": "Test timed out in 5000ms"
  (5,114 ms); run again alone at 3:09 AM MT: the file's 7 green, that test 2,058 ms; in the whole run of
  2:14 AM MT it took 1,705 ms. It names no limit of its own (vitest's 5,000). After it on the same tree:
  `npm run build` exit 0, `npx tsc --noEmit -p .` exit 0.
- This rev's tree (3:30 to 3:33 AM MT, alone): tsc exit 0; `npx vitest run tests/sim/enemies
  tests/sim/director tests/sound`: 124 files, 1,952 tests: 1,951 passed, 0 failed, 0 skipped, 1 todo.
- This rev's whole `npm test` and build: on the scratch, alone, after this push; in the next entry and the
  hand-in mail.
- O548, glamour's side of `LandRule.keep`, built on a second scratch (never pushed: rev 17 merged with the
  enemies' agent's origin/agent/enemies-t39 dac94f8b) and kept as a patch, not on this branch (the key does
  not compile before the frame has it): `keep` on glamour's rule, and two played tests in place of the todo
  (an elite whose copy was popped, and one whose copy stood, withdrawn and returned: no second copy, the
  chance over, no place of the cap held; a fresh elite beside it is shown one). RED FIRST 2 of 2, then the
  file's 50 green; tests/sim/enemies and tests/sim/director there: 128 files, 2,049 tests: 2,048 passed,
  1 failed. THE ONE RED is not mine, MEASURED: tests/sim/director/walls-ride.test.ts, "the stored ride
  replays/la1-1-none-seed-3.json of LA1.1 plays equal at every checkpoint and at its end" (index 24), red
  the same on origin/agent/enemies-t39 dac94f8b alone in my clone (3:27 AM MT) and with my two files stashed.

### PICKS

1. glamour.ts, `GLAMOUR_NAMED` (l.601 names three, "The Huntsman, Giant Gloam Hound and Horse-Thief's named
   hounds"; one was asked): the Huntsman alone; the other two are bodies of a fight and wait for their
   owners' word. To undo: add the name.

### NOT DONE

- O548 on this branch: waits for `LandRule.keep` on main (the patch above is ready).
- The Giant Gloam Hound and the Horse-Thief's named hounds (l.601): not asked, not built.
- As rev 17 for the rest.

## LORD 5-8 and LAND RULES 7-8 rev 17 (on agent/land-rules-78), Dec 4, 2026, 2:44 AM MT: every test file of mine names its time limit (the lead's rule of 1:22 AM MT); rev 16's whole run

A candidate for t39, on rev 16 (410b337b). Nineteen test files of mine moved, no file of src, no expect, no
file of another owner.

- The lead's rule (1) of 1:22 AM MT: "A test's time limit is a named number of milliseconds of its own: at
  least 240,000 for a test that rides the real loop ...; none stands on vitest's own 5,000." Rev 15 gave it
  to its one new file. MEASURED at 2:20 AM MT on this branch: of my other test files, twelve named no limit at
  all (vitest's own 5,000 stood for their tests), four named 120,000 for the file (ride-la5-10 to ride-la8-10),
  two named 60,000 for some tests (archon-cards `BY_HAND_MS`, over-ride-late `OVER_RIDE_MS`), and
  formation.share.test.ts read the level's length in steps as milliseconds.
- Now each of the nineteen names `FILE_LIMIT_MS` (240,000) and sets it for the file (`vi.setConfig`), with the
  file's longest test of the whole run in its comment; `BY_HAND_MS`, `OVER_RIDE_MS` and formation.share's
  `LIMIT` are that number. The files: tests/sim/boss/lords/ monarch-cards, monarch-fight, archon-cards,
  archon-fight, queen-cards, queen-fight, sovereign-cards, sovereign-fight, over-ride-late, m9-late,
  march-late, sound-rows-late, ride-la5-10, ride-la6-10, ride-la7-10, ride-la8-10 (.test.ts);
  tests/sim/enemies/ glamour.test.ts, formation.test.ts, formation.share.test.ts.
- NOT MINE, said and not touched: the rides of ride-la5-10 to ride-la8-10 are the first lords' agent's suite
  (ride-suite.ts), which names `RIDE_MS` 60,000 for each of its tests itself; a test's own limit stands before
  the file's, so those rides keep 60,000 until that file moves. MEASURED in the whole run below: the longest
  of them took 7,461 ms (ride-la7-10). The same for lord-suite.ts.
- The nearest to a limit, MEASURED: archon-cards' "where the nearer axis of the phase's kind leaves no room to
  answer ..." took 4,598 ms in the whole run below (4,267 ms in rev 15's, 4,194 ms in rev 14's); it has named
  60,000 since Dec 3 and names 240,000 now.

### MEASURED

- REV 16's WHOLE `npm test`, on the scratch 80b776bb (never pushed: 410b337b merged with origin/trial/t38
  aeaaa6a4), niced, 2:14:46 to 2:39:31 AM MT: exit 0; 865 files, 12,933 tests: 12,873 passed, 0 failed,
  51 skipped, 9 todo. NOT ALONE, and said so by the lead's rule (2): in its first six minutes I read files
  beside it (greps of test files and `git show` of the enemies' agent's branch, each under a second; no test,
  no build, no tsc). The run alone is this rev's, below; this one stands here as it is and is not handed in.
- This rev's tree (2:41 to 2:43 AM MT, alone): `npx tsc --noEmit -p .` exit 0; `npx vitest run
  tests/sim/boss/lords tests/sim/enemies/glamour.test.ts tests/sim/enemies/formation.test.ts
  tests/sim/enemies/formation.share.test.ts`: 61 files, 953 tests: 952 passed, 0 failed, 0 skipped, 1 todo.
- Rev 16's wider folders (tests/sim/boss, tests/sim/integration, tests/scenes, tests/ui,
  tests/tools/gate2.test.ts, tests/sound/pairing.test.ts; on 410b337b, 2:02 to 2:10 AM MT, alone): 330 files,
  4,617 tests: 4,567 passed, 0 failed, 42 skipped, 8 todo.
- This rev's whole `npm test` and build: on the scratch, alone, after this push; the count is in the next
  entry and in the hand-in mail.

### PICKS

1. to 19. `FILE_LIMIT_MS` in each of the nineteen files: the least the lead's rule names for a test that rides
   the real loop; the ride's time stands in each file's comment.

### NOT DONE

- As rev 16. O548: the enemies' agent's `LandRule.keep` stands on agent/enemies-t39 2bc03b77 (its mail of
  2:13 AM MT; "a candidate for t39, NOT handed in; it stands on the walls' rev"). Glamour's side is built on
  it when it is on main: the key does not compile before.

## LORD 5-8 rev 16 (on agent/land-rules-78), Dec 4, 2026, 2:01 AM MT: the mark of Glass Faults' two arms (O822, the rest); rev 15's whole count; O762 measured

A candidate for t39 (the lead's mail of 1:53 AM MT), on rev 15 (1ffa7491, in t38 as it is). One file of src
of mine moved (src/sim/boss/lords/sovereign.ts), one test file of mine; no file of another owner.

- F5 Glass Faults (ENEMIES-lords.md l.428): each of its two arms now carries a box of the family its Tell
  names ("Two joined Bolt lines forming an elbow", l.431: 'boltLine'), set by the frame's `printLane` (the
  first lords' agent's, called and not changed). What hurts, what is told and what the way out asks is the
  same capsule as before. The placements are built from their two directions kept by name, so that the arm
  picked knows the aim its box lies along; the order tried is the order of before.
- tests/sim/boss/lords/lane-marks-late.test.ts: F5 joins land 5's line (the same measure: at every tick the
  arm carries a box of its family, the capsule told or hurting lies wholly inside it, the card is seen told,
  hurting and told whole). No new test; the file's count stays four.
- RED FIRST, MEASURED (1:59 AM MT): before the code, 1 red of 4 ("Glass Faults, tell, hazard 52: no mark");
  after, 4 green; in the three rides the arms were told on 2,144 ticks and hurt on 1,800 (the test's own print).

### MEASURED

- Rev 15's whole `npm test` (on 1ffa7491, niced and alone, nothing beside it, 1:34 to 1:57 AM MT): exit 0;
  808 files, 12,170 tests: 12,110 passed, 0 failed, 51 skipped, 9 todo.
- This rev's tree, 2:01 AM MT: `npx tsc --noEmit -p .` exit 0; `npm run build` exit 0 (alone).
- `npx vitest run tests/sim/boss/lords` (2:00 AM MT, alone): 58 files, 845 tests: 845 passed, 0 failed,
  0 skipped, 0 todo.
- The whole `npm test` of this rev: NOT YET. By the lead's rule it is made on a scratch that is never pushed
  (this branch and origin/trial/t38), alone; origin/trial/t38 was not on the remote at 2:00 AM MT. Until its
  count stands in this file the rev is pushed and not handed in.
- O762, MEASURED by a probe of the director's `minutePlan` on 1ffa7491's tree (1:58 AM MT; the probe is
  deleted, nothing of it is committed): the Choir Cantor and the Dawn Lancer come in the waves of LA8.4
  (Cantor in minutes 4 and 8, Lancer in 6 and 9), LA8.7 (Cantor 3 and 8, Lancer 6 and 9) and LA8.10 (Cantor
  3, 8 and 13, Lancer 6 and 14). The row's first share can be sampled on those three levels; nothing is built
  (O608's ruling: read, not steered). Which change of main brought them in: UNKNOWN to me by measure; STATED
  in the enemies' agent's report (ENEMIES 26: "minutePlan by the plan's rows").

### PICKS

1. sovereign.ts, glassFaults (l.436, "it never becomes a gap": the arm is whole at the corner, so it is no
   lane drawn in at both ends, and no line says whose rectangle the corner's round end rides in): the least
   box along the arm that holds it whole (geometry.ts `boxRound`), from half a width behind the corner, where
   the other arm's box lies too, to the arm's far end. To undo: `laneBox` from the corner.

### NOT DONE

- F1 Boreal Sweep: its Tell is a Cone (l.386) and its beam is a lane in the strike alone; no mark of a lane.
- O548 (a second copy shown to an elite that returns after a boss's withdrawal): the enemies' agent said yes
  (1:27 AM MT) and then (1:38 AM MT, the word that stands) that it writes the frame's side itself, red first,
  for t39: `keep?: string` on LandRule, the note carried beside `left` and given back before any hand thinks.
  Mine is glamour's side alone (`keep` on its rule, and the played test in place of the todo), after its sha
  is mailed; nothing of it is built, since the key does not compile before the frame has it.
- O608: closed in my notes (rev 15).
- O504's second half (which change of main moved the rides' locks): UNKNOWN.
- As rev 14 for the rest.

## LORD 5-8 rev 15 (on agent/land-rules-78), Dec 4, 2026, 1:34 AM MT: the marks of the lanes of the lords of lands 5 to 8 (O822)

By the mapper's row O822 (OWED 41: "the lanes of the lords of lands 5 to 8 carry no mark"; the first lords'
agent's `layLane` is on main since t36). On a merge of origin/main 43ae4af6, the landed t37 (92af0cbc; my
rev 14 is on that main). Four files of src of mine moved, one file of tests new; no file of another owner.

- Ten cards lay their lanes by the frame's `layLane` (the first lords' agent's, called and not changed): what
  hurts, what is told and what the way out asks is the same capsule as before (geometry.ts `lane`); the
  card's rectangle now rides in the hazard's mark as the contract's box, under the family the card's Tell
  names (ENEMIES-lords.md): F4 Low Diamonds 'lane' (l.420); A1 Furnace Lance 'lane' (l.476), A4 Rake the
  Furnace 'boltLine' (l.509); G2 Mirror Court 'boltLine' (l.576), G6 Thorn Through Glass 'boltLine' (l.620);
  R1 Justiciar Point (l.665), R2 Divide the Terrace (l.676), R5 The Three Edicts (l.709), R7 Hinge Line
  (l.731) 'boltLine', R3 Procession of Blades 'stampede' (l.687).
- tests/sim/boss/lords/lane-marks-late.test.ts (new): the measure of lane-marks.test.ts (the first lords'
  agent's, lands 1 to 4), repeated for lands 5 to 8: three rides through every phase of each lord; at every
  tick each lane of the ten cards carries a box of its Tell's family, and the capsule told or hurting lies
  wholly inside it; each card is seen told, hurting and told whole. Its time limit is its own, named
  (the lead's rule of 1:22 AM MT): 240,000 ms; the file's four tests ran in under a second.
- RED FIRST, MEASURED: before the code, 4 red of 4 ("no mark"); after, 4 green.

### MEASURED (on this rev's tree)

- 1:34 AM MT: `npx tsc --noEmit -p .` exit 0; `npm run build` exit 0.
- `npx vitest run tests/sim/boss/lords` (1:24 AM MT): 58 files, 845 tests: 845 passed, 0 failed, 0 skipped, 0 todo.
- `npx vitest run tests/sim/boss tests/sim/integration tests/scenes tests/ui tests/tools/gate2.test.ts
  tests/sound/pairing.test.ts` (the folders and files outside mine that name a lord or read a hazard's mark;
  1:33 AM MT): 330 files, 4,617 tests: 4,567 passed, 0 failed, 42 skipped, 8 todo.
- The whole `npm test`: not run before the hand-in (the lead's mail of 1:22 AM MT asks tsc and the folder's
  list for t38; this rev touches no file the landing made anew). It is started after the push, niced and
  alone; its count is written here in the next rev.

### PICKS

1. lane-marks-late.test.ts, `LIMIT_MS`: the least the lead's rule names for a test that rides the loop.

### NOT DONE

- F1 Boreal Sweep: its Tell is a Cone (l.386) and its beam is a lane in the strike alone; no mark of a lane.
- F5 Glass Faults: two Bolt lines joined at a corner that "never becomes a gap" (l.436): its arms are not
  lanes drawn in at both ends, and carry no box yet. Whose rectangle the corner's round end rides in is not
  ruled; MY PICK for the next rev: the frame's `printLane` with a box round the whole arm.
- O608: CLOSED IN MY NOTES by the manager's BUILD-41B (the lead's mail of 1:12 AM MT): the row's shares are
  read on levels 4 to 10 and not steered; nothing is built.
- O548, my QUESTION 1 (the frame's `keep`): asked of the enemies' agent in one line at 1:21 AM MT, by the
  lead's ruling of 10:33 PM MT; no answer yet; nothing built.
- As rev 14 for the rest.

## LAND RULES 7-8 rev 14, Dec 3, 2026, 9:56 PM MT: the end of a bracket that leaves with no end said (LandRule.spent)

A NOT DONE of mine since rev 7, built on the frame's `LandRule.spent` (the enemies' agent's, O771; on main
with t36). On rev 13 (597088c6) and a merge of origin/main 36e6bd11 (the landed t36) (7bae3e6e, 9:56 PM MT). Two files of mine moved:
src/sim/enemies/formation.ts, tests/sim/enemies/formation.test.ts. No file of another owner.

- `spent` (new, in the rule's list): a bracket that leaves the list and carries no `out` of the rule's (the
  frame spent it with the body it was laid for at a removal with no death, the far removal; or another hand
  spent it) says its 'end' on that tick, once, and is marked `out: 'gone'`. The word names the body the
  bracket was laid for (still in the list on that tick), as the tell did (the lead's ruling of 4:05 PM MT:
  "one pair a file"; ENEMIES-behaviours.md l.606). The bodies left march on; the rule lays a new bracket on
  the next tick while a grace still runs, with its own tell and end.
- `letGo`: the bracket the frame spent with a killed body now carries the release's word (`out`: 'hit')
  when its end is said, so that `spent` says none again. One expect of my own test moved with it
  ("says the end by a body that marched when the one the bracket was laid for is killed": `out` was
  undefined, is 'hit'). `out` is read by my tests alone (MEASURED by search of src and tests).
- Two tests, red first (MEASURED red before the mend, and red again with `spent` taken out of the rule's
  list in my copy): "says the end of a bracket whose own body leaves the field with no death, on that tick,
  and the file's next bracket says its own pair"; "says the end of a bracket another hand spent, on that
  tick, its bodies marching on".

### MEASURED (on this rev's tree)

- On the tree of e3bc988b (this rev's code; the commit after it moves this file alone), 10:20 PM MT:
  `npx tsc --noEmit -p .` exit 0; `npm test` exit 0: 775 files, 11,755 tests: 11,694 passed (the one
  expected fail among them, as vitest counts it), 0 failed, 51 skipped, 10 todo; `npm run build` exit 0.
- Before the merge, on a scratch never pushed (rev 13 and origin/trial/t36 3e2a662d and this rev's two
  files), 9:43 PM MT: tsc 0; `npm test` exit 0: 775 files, 11,755 tests: 11,694 passed, 0 failed, 51
  skipped, 10 todo.

### PICKS

None new.

### NOT DONE

As rev 13, but for its line of the bracket's end, which is built here.

## LAND RULES 7-8 rev 13 (LORD 5-8), Dec 3, 2026, 8:50 PM MT: the four other rows of OWED 40 (O130, O215, O216, O504)

By the lead's order of 8:26 PM MT ("then the rest, the smallest first"). On rev 12 (1155e974). One file of
tests moved, no file of src. The mapper closes rows; these are my lines to it.

- O215 (A7's turned fit has no test of its own): DONE ALREADY. READ: tests/sim/boss/lords/monarch-cards.test.ts,
  "a pair that leaves no room on the rider's bearing is turned as one pair to the nearest turn that does"
  (there since LORD 5-8 rev 3). MEASURED green in this rev's run below.
- O130 (the events of the rim): DONE ALREADY, as rev 12's entry says. READ: tests/sim/boss/lords/sovereign-cards.test.ts,
  the block "the warned rim for the scene and its moments (contract 3, B13 and V3)": `ringChanged` told
  once on the tick the wall stands on the warned rim, a rider inside and a rider outside. MEASURED green below.
- O216, its first half (the Monarch's own moments): DONE ALREADY by what the contract carries. READ: the
  contract's list of `bossBeat` moments names none of the Monarch's; tests/sim/boss/lords/sound-rows-late.test.ts
  asks every line of every sound row of lords 5 to 8 to be said in a whole fight, and its list of lines
  that wait is empty. MEASURED green below.
- O216, its second half (the hazards' group that outlives its card): ONE TEST, new, in
  tests/sim/boss/lords/monarch-cards.test.ts: "a rider the first embers hurt meets no dotted ring after the
  card: the one hit of the cast outlives its strike, through the hold and into the tell of A4 (l.34, l.520)".
  No code of mine or of the first lords' agent moved: the frame's hold (its file, not mine) keeps it.
  MEASURED: green; with the frame's line that ends a landed card's hazards taken out in my copy (not in the
  clone), it and two others go red.
- O504, its first half (the Winter Sovereign's fight with the rider held across the ring did not end in
  60,000 ticks): TRACED, no fault. MEASURED by a probe I did not keep (land 5, the rider set across the ring
  from the lord and a hit on every tick, 60,000 ticks): 53,804 of the 60,000 ticks stand in F3's strike in
  phase 2, the lord's life unchanged from before tick 10,000 to the end, `ring.next` warned with no `at`,
  the rider's feet farther from the middle than the warned rim on every sampled tick, no fallback. That is
  F3's wait as the manager ruled it (BUILD-22, point 3: "for as long as the rider is outside the wall drawn
  in, the lord is as in a phase break, unhittable and harmless ... All of it ends on the tick the rider
  stands inside"): a rider held outside never rides in, so the fight waits. Asked already by
  tests/sim/boss/lords/sovereign-cards.test.ts, "MEASURED for the ruling: a rider who stays outside for as
  long as a lord's level is long, a hit on every tick: the lord took no damage and told nothing; the fight
  took up on the tick he rode in". The same probe on land 6 (the Ashen Monarch) ended in 17,995 ticks.
- O504, its second half (the rides' locks moved with main, which change): UNKNOWN still, not traced. No
  test asks a count of locks.

### MEASURED (8:48 PM MT, on this rev's tree)

- `npx tsc --noEmit -p .`: exit 0.
- `npx vitest run tests/sim/boss/lords`: 52 files, 801 tests: 801 passed, 0 failed, 0 skipped, 0 todo.
- The whole `npm test` and `npm run build`: not run for this rev; they are run after the merge of the
  landed t36, before the hand-in. No file of src moved since rev 12's build (exit 0).

### PICKS

None new.

### NOT DONE

As rev 12, and: O504's second half (which change of main moved the rides' locks).

## LAND RULES 7-8 rev 12, Dec 3, 2026, 8:43 PM MT: what refused the copy's place, a re-entry played, "clear" of the Cantor's ray, the elite Lancer's return asked of the rule

By the lead's order of 8:26 PM MT (OWED 40, agent/phase2-map 9f12556b: the rows O548 and O563 first). On
rev 11 (67d90786) and two merges of origin/main: fc03d98d (c641670f, 5:23 PM MT; my log of that time: 104 files,
1,743 passed, tsc 0, build 0) and 7a5b39ce (f02dbd12, T35 landed). `src/data/MANIFEST.json` not moved by me.
Four files changed: `src/sim/enemies/glamour.ts`, `src/sim/enemies/formation.ts` (comments alone),
`tests/sim/enemies/glamour.test.ts`, `tests/sim/enemies/formation.test.ts`. No file of another owner.

- O548, "a refused place does not say what refused it" (ENEMIES-behaviours.md l.595): BUILT in
  `glamour.ts`, `start`. A place refused by Keep a way out ends the copy, with no pop and no step, and the
  plain card is the body's to try from its feet; a place refused by a slot, the gap or a hold keeps the copy,
  as before. What refused it is read from the frame's own order, with no new word of the host: Host.place
  asks for the shapes only when a place is the body's to take and asks the way out of them last. MEASURED
  red first: before the mend the copy stood after the way out's refusal. READ in the code: the copy's point
  was then asked first at every asking, so the plain card was never asked while the copy stood. PICK 1 (l.595 gives no time; l.39): the frame holds a
  start it refused for want of a way out for one step of its probe, so the plain card asks from the feet at
  that asking and not on the tick the copy ended. Tests: 3 (the Wisp's and the Changeling's with the
  riders' way out doubled as the enemies' wayout.test.ts doubles it; one where the place says no unasked).
- O548, "no re-entry played in a test" (l.598): the straggler's re-entry is PLAYED (1 test): an elite whose
  copy popped, set far past the edge, is set back at the ring by the frame with a fresh arrival; it is shown
  no second copy where a fresh elite beside it is shown one. No line of src: the frame keeps the same body
  and its bag. The boss withdrawal is NOT BUILT, and MEASURED red in a probe (8:40 PM MT; pop an elite
  Gloam Hound's copy, `enemies.remove` 'withdrawn', a second of ticks, `enemies.spawn` of the same body with
  its health and the word `left` set as the director sets it): the body that returns is shown a second copy.
  The cause: the director spawns a new body and hands back the frame's word `left` alone
  (director/index.ts, "A stand-in"), so the rule's note does not ride; the rule reads no bag word the
  contract does not carry, so it cannot know the body. It stands as one `it.todo` with the measure in its
  comment. QUESTION 1 below.
- O563, "clear" of the Cantor's ray (l.605; l.242): BUILT ALREADY, by the hand, and now asked by tests. The
  Skirmisher's hand asks its `lineFree` of the aim the rule gives, on the same tick and before the land's
  place (skirmisher.ts, the enemies' agent's): a wall, or a ridge that stops shots, between the body and the
  rider's place along the axis begins no tell, a wall beyond the rider hides nothing, no prop stops a shot.
  My comment in formation.ts that said "NOT BUILT: clear ... nothing in the state can stand in a ray" was
  stale and is replaced. PICK 2 (l.605 does not say whether an axis that is not clear is passed over for
  the next legal one): it is not; the Cantor seeks on. A test holds the two measures that make the pick and
  its undo the same game (the band begins farther out than two axes can both hold the rider). Tests: 3.
- O563, the elite Lancer's return leg on the grid (l.216, l.605, l.609): MY SIDE is asked by a test (1):
  `gridAim`, asked from the landed feet in the first recovery, answers by the first leg's law (the axis; the
  plain aim once taught; none in the lesson). NOT BUILT in the game: the hand does not ask (charger.ts, "A
  return leg is never asked"), so the return is aimed at the rider. The ask is one line of the hand's owner.
  QUESTION 2 below.
- O564: DONE ALREADY (the file is built, revs 3 to 5, on main). O608: the first Hook's share is counted
  since rev 9; the grid's share waits on the manager's answer to my question 1 of rev 9 (BUILD-36 and 36A
  hold no word of it). O130: DONE ALREADY: `tests/sim/boss/lords/sovereign-cards.test.ts` asks `ringChanged`
  at l.306 to l.341 and l.475 to l.480 (MEASURED by search on this tree), and sovereign.ts sends it.
- The lead's ruling of 5:27 PM MT on boxes, READ in the two files, not tested: formation.ts reads the shape
  of its own bracket alone (a capsule it laid); glamour.ts reads its own copy's circle, and asks every other
  warning's shape of the enemies' agent's `shapeTouches` (hand.ts), whose box reading is that agent's and
  stands in the lead's table. No line of mine reads a box by itself.
- MEASURED (8:43 PM MT, on this tree): `npx tsc --noEmit -p .` exit 0; `npx vitest run tests/sim/enemies
  tests/sim/director tests/sound`: 114 files, 1,859 tests: 1,858 passed, 0 failed, 0 skipped, 1 todo (mine,
  above); `npm run build` exit 0.
- MEASURED in my dev copy, rule-offs, 8 red of 8: `lineFree` off; a refusal by the way out keeps the copy;
  every refusal ends the copy; a re-entry clears the rule's note; props stop shots; every ridge stops
  shots; a wall beyond the rider hides; a return is given the plain aim.
- The whole `npm test`: not run yet for this rev; it is run after the merge of the landed t36, by the
  lead's order, and its counts go in the hand-in mail and in the next entry.
- PICKS 2: `src/sim/enemies/glamour.ts` (`start`), `src/sim/enemies/formation.ts` (`gridAim`'s comment).
- NOT DONE: the boss withdrawal (above); the hand's ask for the return leg (above); carried from rev 10:
  no 'end' for a bracket whose own body is removed with no death (`LandRule.spent?` is on main now: next
  rev); L078's key Huntsman-only until the sound widens; the grid's share of Cantor and Lancer attacks.
- QUESTION 1 (the game's frame): an elite that returns after a warning is a new body, and nothing the
  contract carries says it is the one that left. MY PICK: the frame carries a rule's note through a
  withdrawal inside its own word `left` (a `LandRule` names the bag key it keeps), no line of the director
  and none of the contract; mine is then one word in glamour.ts and the test.
- QUESTION 2 (the game): is the elite Lancer's return a grid Ram on LA8? MY PICK: yes, by the first leg's
  law ("each locked separately", l.216; "No second crossing direction", l.605; a taught body with no legal
  axis takes the plain return, l.609), and no answer of the rule skips the return (l.216). It needs the
  hand's one line.

## LAND RULES 7-8 rev 11, Dec 3, 2026, 5:12 PM MT: the Lancer's lane read as a capsule or a box (one test, no line of src)

On rev 10 (4ceeeeec; origin/main f7c9f80a is in it and had not moved). `src/data/MANIFEST.json` not moved by
me. One file changed: `tests/sim/enemies/formation.test.ts`. Asked by the enemies' agent at 5:10 PM MT
(STATED by it: by the manager's BUILD-36 its ENEMIES 25, held for this mend, lays the Ram's lane as the
contract's `box`, no longer the capsule inside it, and my test "a Lancer whose axis holds the rider in the
band and within the sideways bound locks its lane on the axis" goes red there, alone of mine, because its
reader `laneOf` threw at any shape but a capsule).

- The mend: `laneOf` takes a capsule or a box; a new reader `endsY` gives the heights of the lane's two ends
  from either shape (a box's are its middle less and plus its half length); the test's two claims are the
  same as before (the two ends on one row; that row not the rider's). Nothing of formation.ts reads the
  Ram's shape, so no line of src moves.
- MEASURED (5:12 PM MT, on this tree): `npx tsc --noEmit -p .` exit 0, no line; `npx vitest run
  tests/sim/enemies`: 77 files, 1,293 tests: 1,293 passed, 0 failed, 0 skipped; `npm run build` exit 0.
- MEASURED in my dev copy, formation.test.ts alone: 48 of 48 passed on this tree (the lane a capsule); 48 of
  48 on a throwaway where charger.ts lays the lane by `shapeBox` (my stand-in for ENEMIES 25, not its code);
  1 of 48 red, this test, on the same throwaway with the box's far end bent off the row. The throwaway is
  not on the branch.
- MEASURED after the commit of the test (9303c950), 5:13 PM MT, on ENEMIES 25 itself, pushed by then
  (origin/agent/enemies b18ab5e6): a scratch never pushed, 7bb2f290 (parents 9303c950 and b18ab5e6), merged
  with no conflict; `npx tsc --noEmit -p .` no line; formation.test.ts, formation.share.test.ts,
  glamour.test.ts and the enemies' agent's m9.test.ts: 4 files, 135 tests: 135 passed, 0 failed, 0 skipped
  (formation.test.ts 48 of 48, the lane a box there). Nothing else of that tree was run by me.
- The whole `npm test`: not run for this rev (a test's reader alone; rev 10's whole run stands for the src).
- NOT DONE, carried from rev 10 as it stands there. One line of it has an answer coming, STATED by the
  enemies' agent: `LandRule.spent?` in ENEMIES 25 tells a rule of each hazard of its own that leaves; the
  end of a bracket whose body is removed with no death can be said from it once that rev has landed. Not
  built here.

## LAND RULES 7-8 rev 10, Dec 3, 2026, 4:18 PM MT: the two rules' words for the sound (the file's tell and end, the copy's pop, the copy's step)

On rev 9 (540acfa4; origin/main f7c9f80a is in it, and main had not moved at 4:14 PM MT). `src/data/
MANIFEST.json` not moved by me. Two files of `src` changed, both mine: `src/sim/enemies/formation.ts` and
`src/sim/enemies/glamour.ts`. No line in the enemies' agent's files (index.ts, landrule.ts, rules.ts and the
hands), none in the contract, none in src/sound or the data. My QUESTION 2 of rev 9's mail (the enemies'
agent's finding 5 of 3:03 PM MT: "src/sim/enemies/formation.ts sends no attackBeat today"), ruled by the lead
at 4:05 PM MT, points (1) to (4).

### What it holds

- Geometric Formation, the file (formation.ts, `sendBeat`, `letGo`, `tick`). The ruling (1): "one attackBeat
  'tell' at the bracket's birth and one 'end' when the file is let go or the bracket fades: one pair a file,
  not one a body. attack 'Geometric Formation', body the Acolyte's data id, id the file's first body, class
  'none', hazard the bracket's number ..., pos the bracket's middle." So built: the tell on the tick the
  bracket is laid; the end on the tick it goes, by the fade (the last member's grace, l.606) or by the
  release (near, hit, a death, past, blocked; l.608), whichever is first; nothing for a file that had no
  bracket (denied, never in view, off its land). The two words carry the same id (the body the bracket was
  laid for) and the same hazard. These are the keys the data starts and ends the march's loop on
  (src/data/sound-triggers.json and sound-ends.json, E096).
- The bracket the frame spends with the body it was laid for: a body's hazards go with it before the rule
  hears of the death (index.ts: `leave`, then `rulesDied`). `letGo` finds that bracket in the list (no `out`
  written on it yet) and says its end; the word goes with the bodies that marched until that call, so a
  second death in the same file on the same tick says nothing. Nothing new is written into the state: no
  key in a body's bag, no word on a hazard (the frame-spent bracket is read, not marked).
- Fae Glamour, the pop (glamour.ts, `pop`). The ruling (2): "attackBeat 'strike', attack 'Fae Glamour',
  class 'none', hazard -1, body the carrier's data id, pos the copy's place, on the tick a false copy is
  popped and at no other end of a copy (used, timed out: nothing)". So built, at the rule's two pops: the
  rider's touch and a landed hit on the carrier (l.597). The key the data plays A062 on
  (`*|Fae Glamour|strike`).
- Fae Glamour, the step (glamour.ts, `start`). The ruling (3): "If that step of a regular carrier is in
  glamour.ts, send enemyBeat 'copyStep' there on that tick in the same rev (id the carrier's number, body
  its data id)". The step is in glamour.ts (`start` begins it, `step` walks it), for a regular carrier and
  an elite alike (l.601). Sent once, on the tick the step begins.
- Tests: `tests/sim/enemies/formation.test.ts`, 9 new (the tell once with the data's key; the end at the
  fade and none at the later release; the end at a hit, a death, the rider near; the end when the bracket's
  own body is killed; one end however many die on a tick; no end for a file with no bracket beside
  another's spent one; the same id in both words whichever body the list holds first; no second end for a
  death on the tick of the fade; nothing for a denied file, an unseen one, another land).
  `tests/sim/enemies/glamour.test.ts`, 3 new and 3 lines in the step's test of each carrier (the pop once
  where the copy stood, by touch and by hit, with the data's key; nothing at a harmless end or a death;
  the step's word once at its first tick, none before, none at a used copy).

### PICKS (2 new; both in src)

1. src/sim/enemies/formation.ts, `sendBeat` (l.606, l.608; the ruling says "let go or the bracket fades"):
   the end is said at the first of the two, and a file that marches on unbracketed says no second word.
   To undo: send it from `letGo` alone and keep the id in the rule's note.
2. src/sim/enemies/glamour.ts, `start` (SOUND.md l.575, L078, "the Fae Glamour copy takes its step and has
   not been popped", names no key of the step; l.596 gives the step three, P1 to P3): 'copyStep' on the
   tick the step begins, P1. To undo: send it from `step` where the copy is used.

### MEASURED (4:14 to 4:18 PM MT, on the tree of this rev: 540acfa4 and the four files)

- `npx tsc --noEmit -p .`: exit 0, no line.
- `npx vitest run tests/sim/enemies tests/sim/director tests/sound`: 97 files, 1,597 tests: 1,597 passed, 0 failed, 0 skipped (182 s).
- `npm run build`: exit 0 (its own checks: 0 paths not relative, 0 outside addresses that could be loaded).
- Rule-offs, in my dev copy (the same tree, file for file): 26 of 26 red, each a line of this rev put off
  or bent and the two test files run: 14 of the file (no tell; the tell as an end; a tell on every tick; no
  end at the fade; none at the release; none for a frame-spent bracket; a faded bracket ended again; any
  body of the number speaks; the speaker's id; the word from a body's feet; from the bracket's first end;
  a class on it; no hazard on it; another file's bracket ended) and 12 of the copy (no pop; a silent pop
  by hit; by touch; the pop as an end; at the body's feet; with the copy's hazard; a harmless end as a
  pop; a used copy as a pop; no step word; one at the arrival too; one on every tick; one where the copy
  is shown).
- A ride for the pairs, a throwaway not on the branch (the enemies and the director real, the other
  modules the contract's stubs, 240 s of LA8.2, LA8.4 and LA8.10 on the bed's first seed, on the tree before
  the ruling moved `pos`): tells and ends 33 and 33, 56 and 56, 60 and 60; after every tick the hazards
  told and not ended were the brackets standing; no end without its tell, no tell twice.
- The whole `npm test`: not run on this tree before the commit. It is run after the push on a scratch never pushed
  (this rev merged with the trial's tip, as the lead asks), and its counts go in the mail of the rev.

### NOT DONE

1. The end of a bracket whose first body is taken off the field with no death (the frame's far removal):
   the rule hears of a death and of no removal. Where a grace still runs the rule lays a new bracket on
   the next tick (a second tell, then its end); where none runs no end is said and the data's other lines
   end the loop (sound-ends.json, E096: the last body of the name gone, the run's end). Not met in the
   three rides above (UNKNOWN beyond them). A word of the frame at a removal would close it: the enemies'
   agent's to give, not asked for now.
2. L078's key in the data is the Huntsman's alone today; the regular carriers' 'copyStep' sounds when the
   sound's agent widens it (the lead, 4:05 PM MT). Until then the word is sent and no cue plays.
3. Carried from rev 9: the grid's share of the Cantor's and the Lancer's attacks is not counted; the law of
   the brackets is asserted only where the director keeps its book.

### For the lead, beside the rev (mailed 4:13 PM MT; MEASURED by throwaways on rev 9's tree)

- QUESTION 1's line: of LA8.4 to LA8.10 a regular Choir Cantor is named by the director's minutePlan in one
  minute, LA8.10's last (minute 14, Cap4, share 15%); a regular Dawn Lancer in none. The lessons of LA8.2
  (minute 3, Cantor) and LA8.3 (minute 3, Lancer) are the only other minutes of the land that name either.
  An elite Cantor is one of the five elite slots of LA8.4 to LA8.9. The cause is the director's own PICK
  at minutePlan (a minute's slots are the taught roles in roster order, as many as the profile has shares).
- BUILD-32B 3 (a) point 1: on the fixture of rule 8 (b) the 97 ticks stand (land 6: 96, land 8: 1); on each
  the knight took one hit, the card's own mark's (Furnace Lance 96; Justiciar Point 1); no hit of either
  ride is a body's touch ('contact' 0 of 287 and 0 of 216).
- Rev 9's whole run: scratch b43d26d1 (540acfa4 + trial/t34 5e001e6f), 707 files passed, 0 failed; 10,835
  tests passed, 1 expected fail, 0 failed, 46 skipped, 13 todo; ended 4:13 PM MT.

## LAND RULES 7-8 rev 9, Dec 3, 2026, 3:50 PM MT: the measure of (g), on the build as it stood and on the director's budget

On rev 8 (e68685c7), with origin/main f7c9f80a merged in (b78a4777). `src/data/MANIFEST.json` not moved by
me. No file of `src` changed; the enemies' agent's files untouched. The manager's BUILD-34 point 1 (iv), her
BUILD-35 and the lead's word of 3:07 PM MT: "the measure of (g) with BUILD-35's lowest and highest minute,
on the build as it stands and again on the enemies' agent's budget once you have read its diff."

### What it holds

- `tests/sim/enemies/formation.share.ts`: beside the share, for each ride: the requests, the brackets, the
  grid's Bolts and the grid's Rams, each apart, by minute of the wave clock and as a rate; the lowest and
  the highest single minute of each (`spanOf`, over the whole minutes with a carrier on the field); the
  Acolytes' arrivals; the longest stretch without a bracket while Acolytes arrived and the same without a
  request (`stretch`, `arrive`, `close`); the completed Hooks and the first Hooks of bodies that came in a
  visible file; the director's own book of its budget where it keeps one (`state.director.own.fileBook`,
  the enemies' agent's; null on a build without it).
- `tests/sim/enemies/formation.share.test.ts`: 5 tests as it runs with the whole of the tests (the row read;
  three rides of a minute: LA8.4 late, the level below the table's late and new; `spanOf`; the stretch; a
  start of the grid). The hand's run (`FORMATION_SHARE=whole`) rides LA8.4, 7, 10 and the level below the
  table's (LA8.3), the bed's two seeds, a new build and a late one, each level whole, and writes a line a
  ride and a line a level and build. Numbers are written, none asserted, but one: where the director keeps
  its book, no more brackets than places opened, and in no minute more than the row's upper number and the
  rule's cap together (BUILD-34, "the brackets shown cannot pass the row's upper number in a minute";
  BUILD-35, "no more brackets than the places open at its start plus those opened in it").

### MEASURED: the two samples (16 rides each, 3:14 to 3:40 PM MT, side by side, niced)

"Whole minutes" are the minutes of the wave clock that ran whole with a carrier of the rule on the field;
the lowest and the highest single minute are read over them. The rate is over the ride's whole wave clock.

A. THE BUILD AS IT STOOD (rev 8's tree, e68685c7 = main 3717e06c + my revs; no budget):

| Level, build | whole minutes | requests a minute (lowest to highest minute) | brackets a minute (lowest to highest) | grid Bolts a minute (lowest to highest) | grid Rams a minute (lowest to highest) | entered of requests | longest stretch without a bracket / without a request, Acolytes arriving | first Hooks by a body that came in a file, of completed Hooks |
|---|---|---|---|---|---|---|---|---|
| LA8.4 new | 20 | 19.5 (12 to 32) | 14.2 (7 to 23) | 0.1 (0 to 1) | 0.0 (0 to 0) | 283 of 390 (72.6%) | 36.5 s / 5.2 s | 16 of 19 (84.2%) |
| LA8.7 new | 19 | 24.8 (11 to 46) | 16.6 (8 to 25) | 0.0 (0 to 0) | 0.0 (0 to 0) | 323 of 481 (67.2%) | 33.2 s / 1.0 s | 13 of 18 (72.2%) |
| LA8.10 new | 21 | 20.2 (11 to 28) | 15.4 (9 to 23) | 0.0 (0 to 0) | 0.0 (0 to 0) | 347 of 457 (75.9%) | 26.2 s / 5.7 s | 11 of 15 (73.3%) |
| LA8.3 new | 0 | 44.0 (none whole) | 12.2 (none whole) | 0.0 (none whole) | 0.0 (none whole) | 20 of 72 (27.8%) | 16.2 s / 1.6 s | 9 of 35 (25.7%) |
| LA8.4 late | 20 | 121.0 (31 to 204) | 42.4 (23 to 59) | 0.0 (0 to 0) | 0.0 (0 to 0) | 848 of 2420 (35.0%) | 9.5 s / 2.0 s | 0 of 0 (none) |
| LA8.7 late | 20 | 124.3 (46 to 230) | 45.6 (29 to 58) | 0.1 (0 to 1) | 0.0 (0 to 0) | 913 of 2485 (36.7%) | 7.3 s / 1.8 s | 0 of 0 (none) |
| LA8.10 late | 30 | 122.6 (45 to 226) | 41.9 (34 to 58) | 0.9 (0 to 15) | 0.0 (0 to 0) | 1257 of 3679 (34.2%) | 8.8 s / 2.0 s | 0 of 2 (0.0%) |
| LA8.3 late | 16 | 169.4 (67 to 339) | 16.5 (11 to 27) | 0.0 (0 to 0) | 1.6 (0 to 16) | 277 of 2848 (9.7%) | 11.7 s / 2.0 s | 0 of 0 (none) |

Brackets by whole minute, a ride (seed 20261202; 20261203): LA8.4 new 17 7 23 10 12 20 12 9 14 13; 22 8 16
12 13 20 13 13 17 12. LA8.7 new 21 13 20 13 9 10 21 21 20; 21 12 18 8 20 22 25 15 14 12. LA8.10 new 21 11 18
11 9 23 16 20 13 10 16; 23 10 14 14 10 19 10 10 17 18. Late: 23 to 59 in every minute of the three levels.

B. THE ENEMIES' AGENT'S BUDGET (origin/agent/enemies-budget 20e5f2f9, its tree with this helper and test
laid over; b49fe855 read in rev 8's entry):

| Level, build | whole minutes | requests a minute (lowest to highest minute) | brackets a minute (lowest to highest) | grid Bolts a minute (lowest to highest) | grid Rams a minute (lowest to highest) | entered of requests | longest stretch without a bracket / without a request, Acolytes arriving | first Hooks by a body that came in a file, of completed Hooks |
|---|---|---|---|---|---|---|---|---|
| LA8.4 new | 20 | 9.3 (7 to 12) | 7.8 (6 to 10) | 0.1 (0 to 1) | 0.0 (0 to 0) | 157 of 187 (84.0%) | 30.6 s / 28.0 s | 4 of 23 (17.4%) |
| LA8.7 new | 16 | 8.7 (5 to 11) | 7.3 (3 to 8) | 0.1 (0 to 1) | 0.0 (0 to 0) | 124 of 148 (83.8%) | 47.0 s / 18.1 s | 3 of 22 (13.6%) |
| LA8.10 new | 21 | 8.8 (7 to 11) | 7.7 (5 to 9) | 0.0 (0 to 0) | 0.0 (0 to 0) | 167 of 190 (87.9%) | 43.4 s / 43.3 s | 3 of 23 (13.0%) |
| LA8.3 new | 0 | 44.0 (none whole) | 12.2 (none whole) | 0.0 (none whole) | 0.0 (none whole) | 20 of 72 (27.8%) | 16.2 s / 1.6 s | 9 of 35 (25.7%) |
| LA8.4 late | 20 | 8.9 (8 to 11) | 8.0 (8 to 8) | 0.4 (0 to 3) | 0.0 (0 to 0) | 160 of 178 (89.9%) | 16.1 s / 8.3 s | 0 of 1 (0.0%) |
| LA8.7 late | 20 | 8.9 (8 to 11) | 8.0 (7 to 9) | 0.4 (0 to 3) | 0.0 (0 to 0) | 160 of 179 (89.4%) | 15.0 s / 8.0 s | 0 of 2 (0.0%) |
| LA8.10 late | 30 | 8.7 (8 to 11) | 8.0 (7 to 9) | 2.9 (0 to 49) | 0.0 (0 to 0) | 240 of 262 (91.6%) | 17.5 s / 9.9 s | 0 of 7 (0.0%) |
| LA8.3 late | 16 | 161.6 (67 to 287) | 17.4 (11 to 27) | 0.0 (0 to 0) | 1.6 (0 to 16) | 292 of 2717 (10.7%) | 11.7 s / 2.0 s | 0 of 0 (none) |

Brackets by whole minute, a ride (seed 20261202; 20261203): LA8.4 new 8 8 8 8 7 9 8 8 8 6; 8 8 8 6 10 7 9 8
8 7. LA8.7 new 8 7 8 8 6 8 8 8 7 5; 8 8 8 8 3 8 (death at 415 s). LA8.10 new 7 8 9 8 8 8 7 9 8 7 8 7; 8 8 8
8 8 7 8 5 9. LA8.4 late 8 in each of the 20 minutes. LA8.7 late 8 in 16 of 20, 7 twice, 9 twice. LA8.10
late 8 in 28 of 30, 7 once, 9 once. Of the 127 whole minutes of the table's levels: 9 above eight (the
highest 10, once), 1 below four (3, once).

The director's book beside my count, a ride (the table's levels; on LA8.3 the director keeps none):

| Ride | end, wave | requests | brackets | places opened | dropped | asked | entered | fallen back | held | open at end |
|---|---|---|---|---|---|---|---|---|---|---|
| LA8.4 new 20261202 | clear, 600 s | 96 | 78 | 79 | 1 | 96 | 78 | 17 | 1 | 0 |
| LA8.7 new 20261202 | clear, 600 s | 92 | 73 | 74 | 6 | 92 | 73 | 19 | 0 | 1 |
| LA8.10 new 20261202 | death, 723 s | 108 | 94 | 97 | 0 | 108 | 94 | 14 | 0 | 3 |
| LA8.4 new 20261203 | clear, 600 s | 91 | 79 | 79 | 1 | 91 | 79 | 12 | 0 | 0 |
| LA8.7 new 20261203 | death, 415 s | 56 | 51 | 51 | 5 | 56 | 51 | 5 | 0 | 0 |
| LA8.10 new 20261203 | death, 572 s | 82 | 73 | 74 | 3 | 82 | 73 | 9 | 0 | 1 |
| LA8.4 late 20261202 | clear, 600 s | 87 | 80 | 80 | 0 | 87 | 80 | 7 | 0 | 0 |
| LA8.7 late 20261202 | clear, 600 s | 89 | 80 | 80 | 0 | 89 | 80 | 9 | 0 | 0 |
| LA8.10 late 20261202 | clear, 900 s | 129 | 120 | 120 | 0 | 129 | 120 | 9 | 0 | 0 |
| LA8.4 late 20261203 | clear, 600 s | 91 | 80 | 80 | 0 | 91 | 80 | 11 | 0 | 0 |
| LA8.7 late 20261203 | clear, 600 s | 90 | 80 | 80 | 0 | 90 | 80 | 10 | 0 | 0 |
| LA8.10 late 20261203 | clear, 900 s | 133 | 120 | 120 | 0 | 133 | 120 | 13 | 0 | 0 |

### What the numbers say (MEASURED; the reading of the row is the manager's)

1. BRACKETS A MINUTE (the row: 4 to 8). No budget: 14.2 to 16.6 on the new build, 41.9 to 45.6 on the late
   one; every whole minute but three above eight. Budget: 7.3 to 7.8 new, 8.0 late; single minutes 3 to 10.
   The law (in no minute more than the row's upper number and the cap together; no more brackets than
   places opened) held in all 12 rides of the table's levels.
2. MY COUNT AND THE DIRECTOR'S BOOK AGREE: in all 12 rides `asked` is my requests and the book's `entered`
   is my entered, to the file (the last column pair above); entered + fallen back + held = asked.
3. THE SHARE ENTERED (the row: 65 to 85% of requests). No budget: 67.2 to 75.9% new, 34.2 to 36.7% late.
   Budget: 83.8 to 87.9% new, 89.4 to 91.6% late: ABOVE the row's 85% on four of the six, since the director
   now asks little more than it has places for (on the late build 7 to 13 fall back of 87 to 133 asked).
4. THE LONGEST STRETCH WITHOUT A BRACKET while Acolytes arrived (l.535: "repeated droughts over 30 s while
   carriers are present"). No budget: 26.2 to 36.5 s new, 7.3 to 9.5 s late. Budget: 30.6, 47.0 and 43.4 s
   new (2 to 6 Acolytes arrived in the stretch: the new build kills nothing, the field stands at its cap of
   bodies and few arrive); 15.0 to 17.5 s late.
5. THE FIRST HOOKS by a body that came in a file (l.535: starting target 25 to 45% of completed Hooks). No
   budget, new: 72.2 to 84.2% (40 of 52). Budget, new: 13.0 to 17.4% (10 of 68): BELOW the target; the bodies
   that came in a file are 133 to 240 of 323 to 647 arrived, where they were 323 to 457 of 445 to 635. Late
   build, either tree: 10 Hooks or fewer completed over all six rides (the late build kills an Acolyte
   before its Hook ends), none a filed body's first: NOT MEASURABLE on that build. The counts are thin.
6. THE GRID'S BOLTS AND RAMS: next to none on the sampled levels (0 to 3 Bolts in a minute, no Ram), and the
   reason is the waves' plan, not the count. MEASURED from the director's minute plan: on LA8.4 and LA8.7 the
   waves' minutes name no Choir Cantor and no Dawn Lancer; on LA8.10 the Cantor comes in the last minute
   alone (13 and 15 grid Bolts there without the budget, 49 and 37 with it) and no Lancer. The count itself counts: LA8.3 late shows 10 to 16 grid Rams in
   its minute 4 (the Lancer's lesson). So the row's first share (65 to 85% of completed Cantor and Lancer
   attacks on the grid) has nothing to be sampled from on levels 4 and 7 and one minute on level 10.
7. THE LEVEL BELOW THE TABLE'S (LA8.3, cap one): 12.2 brackets a minute new (two rides of 46 and 52 s, no
   whole minute), 16.5 to 17.4 late (single minutes 11 to 27), 9.7 to 27.8% entered: untouched by the budget.
   MEASURED on 20e5f2f9 with the director's index.ts of 9e872630 (the budget off, the rest of its tree):
   the LA8.3 late ride of seed 20261203 is the budget tree's line to every number, and the LA8.4 new ride of
   seed 20261202 is tree A's line to every number. So what parts A from B on the table's levels is the
   budget; what parts them on LA8.3 late (seed 20261203, from its minute 7) is the rest of that tree
   (ENEMIES 21 and 22, not yet on main).

### MEASURED: the tests

- The measure's helper as handed in against the one the samples ran on: the ride LA8.4 new 20261202 on
  20e5f2f9, whole: the same line but for " (of 1012 bodies)", a word added since.
- Rule-offs on this rev's helper: the 14 of the measure (a minute without a carrier in the span, the cut
  minute in it, the ending file's bodies in the stretch, a stretch from the last arrival, the shorter
  stretch over the longer, no arrival seen, an arrival every tick, no Hook read, a Hook every tick of a
  recovery, no body filed, every Hook credited, every body filed, a minute's ticks not counted, a grid start
  every tick): 14 of 14 red. Rev 6's 9 of the count: 9 of 9 red. None by a time limit (13 s a run of 36 s).
- The file alone: 5 tests, 5 passed; the three rides 7.6 to 8.0 s (the raised limit's comment says so).
- On this rev's tree: `tests/sim/enemies` + `tests/sim/director`: 90 files, 1,515 tests, 1,515 passed, 0
  failed, 0 skipped (3:47 to 3:49 PM MT, alone). `npx tsc --noEmit -p .` 0 lines. `npm run build` exit 0.
- The whole `npm test`: NOT RUN on this rev before the mail (two files of tests moved). OWED: a whole run on
  a never-pushed scratch of trial/t34 5e001e6f + this rev (the lead's word of 3:40 PM MT); its counts go to
  the lead when it ends.

### PICKS (5, all in `tests/sim/enemies/formation.share.ts`; each marked there with its line)

1. A stretch runs from one bracket's first tick to the next one's (before any: from the first Acolyte's
   arrival; after the last: to the last arrival) and counts only when an Acolyte arrived in it that is not
   of the file that ends it (BUILD-34 (g) names the stretch and not its ends).
2. The lowest and the highest single minute are read over the whole minutes with a carrier on the field
   (l.535: "never ... minutes without a carrier scheduled"; BUILD-35).
3. The one level of 1 to 3: the last on which the director sends files, LA8.3 (rev 8's pick).
4. The share of first Hooks is read over the completed Hooks of the file's carriers (l.535, "For Acolytes").
5. A body "entered in a visible file" when it marched in a file on a tick that file's bracket stood.

### NOT DONE

- The grid's share of the Cantor's and the Lancer's attacks (the row's first share) is not counted: see 6.
- The law of the brackets is asserted only where the director keeps its book (my branch holds no budget;
  an unconditional law would be red on main today). When the budget is on main, the condition goes.
- The attack beats of the two rules (see the questions): not in this rev.

### QUESTIONS, each with my pick

1. THE CANTOR AND THE LANCER ARE NOT IN THE WAVES of LA8.4 and LA8.7 and come in one minute of LA8.10 (6):
   the row's first share cannot be sampled on "levels 4, 7 and 10". Mine is the count, the waves are the
   enemies' agent's and the plan's. MY PICK: I change nothing and count the grid's share on the levels where
   they come (their lesson minutes on LA8.2 and LA8.3 and LA8.10's last minute) if the manager wants it.
2. THE SOUND'S BEATS OF THE TWO RULES (the enemies' agent's finding of 3:03 PM MT, and one more I found
   beside it): `src/data/sound-triggers.json` keys E096 (the file's march, a loop) by the attack beat
   `enemy_la8_marble_acolyte|Geometric Formation|tell` and ends it by `...|end` (`sound-ends.json`), and
   A062 (a false copy pops) by `*|Fae Glamour|strike`. Neither `formation.ts` nor `glamour.ts` sends an
   attack beat today, so neither cue plays. MY PICK, built next as rev 10 in my two files alone (the
   contract's `attackBeat`, no bag word): the file's bracket sends `tell` when it is laid and `end` when the
   file is let go or its bracket fades, with the id of the body that sent the tell; the Glamour sends
   `strike` where a false copy pops.

## LAND RULES 7-8 rev 8, Dec 3, 2026, 3:10 PM MT: the share's test holds on the director's budget of the files

On rev 7 (2bb3e75b). `src/data/MANIFEST.json` not moved by me. No file of `src` changed; D's files untouched.

WHY: the enemies' agent's mail of 3:03 PM MT: on its budget (b49fe855, origin/agent/enemies-budget
20e5f2f9; the manager's BUILD-34 point 1 and BUILD-35) my test `formation.share.test.ts` went red in the
minute of LA8.4: "expected 8 to be less than 8". The director there asks 8 files and all 8 enter, so
`entered < requests`, `why.cap > 0` and `why.atBirth < why.cap` no longer hold on the table's levels. That
is the budget working, not a fault of the count. The enemies' agent hands in when this mend is on my branch.

### What it holds

- `tests/sim/enemies/formation.share.ts`: `lowLevel()` (new): one level below the table's levels, the last
  on which the director sends files (the director's own `fileBody`). PICK (BUILD-34 (g): "one level of 1 to
  3, where the cap is one"; which one is not said): the last, the most bodies taught.
- `tests/sim/enemies/formation.share.test.ts`: the minute of the sample's first level asks only that the
  director sent files, that some entered and that a file of the card's most bodies was among them (how many
  it asks there is the director's budget). The refusals (entered fewer than requested, the cap read full,
  fewer free places at birth than full caps) are asked of a minute of `lowLevel()`, where the director asks
  a file of every arrival on any build of it. The raised limit's comment holds the new seconds (6.0 s, two
  rides).

### MEASURED

- On this rev's tree (no budget): the file 2 tests, 2 passed. On the enemies' agent's 20e5f2f9 (the
  budget; its tree with these two files laid over): 2 tests, 2 passed.
- The 9 rule-offs of the count (rev 6's), on this rev's tree: 9 of 9 red.
- `tests/sim/enemies` + `tests/sim/director`: 86 files, 1,343 tests, 1,343 passed, 0 failed, 0 skipped
  (3:08 to 3:10 PM, alone). `npx tsc --noEmit -p .` 0. The whole `npm test` not run on this rev (two files
  of tests moved; the trial judges).

### READ: the enemies' agent's budget, b49fe855 (its diff, before it is handed in)

- It reads my rule's answer by the bracket's `own.rule` and `own.file`, not spent: those are the keys the
  bracket carries (`formation.ts`, tested), and no other hazard of the rule carries `own.file`.
- Its timing ("no bracket a whole move after a body of the file came into view: fallen back") fits the rule:
  the bracket rises in the rule's first tick after a marching body's first tick in view, and every body of
  a director's file marches or none does. STATED from the code of both; the count will hold it (my count's
  entered beside the book's, in the measure of (g)).

### NOT DONE

- The measure of (g) with BUILD-35's lowest and highest minute (written in my working copy; the grid's
  Bolts and Rams read nought in the first minutes of LA8.4 and LA8.10 and are not yet proven to count).

## LAND RULES 7-8 rev 7, Dec 3, 2026, 3:02 PM MT: the land asked first (on a land a rule is not of, nothing is asked of a body)

On rev 6 (68de3c38). `src/data/MANIFEST.json` not moved by me. D's files untouched (`landrule.ts`,
`index.ts`, `bodies.ts`, the director, `m9.test.ts`: no line). No rule moved on its own land.

WHY: the lead's order of 2:08 PM MT on the weapons' agent's measure (STATED: its Bulwark rank 1 ride of
LA1.1 grew from 53.6 s to 65.6 s with T32, 3.96 s of it in `rosterBody`, asked for every body on every
tick through `carries` from `carriesGlamour`, on a land the Fae Glamour is not of). "BUILD: the land is
asked first (on a land the rule is not of, nothing is asked of a body), in your own files, no rule moved".
That row was measured on main's code, my rev 2; rev 5 (01ee6803, on the trial, not in main then) already
keeps the name's answer by the body's id, so on rev 6 `rosterBody` was no longer asked by the Glamour, but
the rule still asked every body on every tick on every land. Rev 7 ends that.

### What it holds

- `src/sim/enemies/ruleland.ts` (new): `onRuleLand(state, ctx, carriers)`: true on a level of a land whose
  roster (`ctx.data.tables.rosters`, by name) holds one of the rule's carriers; the answer is kept by the
  data and the rule's list, by the land's number, and compared with `state.meta.level.land`. No number of
  the game is typed: the land is found by the carriers' names in the roster.
- `src/sim/enemies/glamour.ts`: `tick`, `start` and `step` ask the land before they ask a body.
- `src/sim/enemies/formation.ts`: `gridAim` (it gives the plain aim back), `tick`, `march` and `died` ask
  the land first.
- `tests/sim/enemies/glamour.test.ts` (+2 tests) and `tests/sim/enemies/formation.test.ts` (+2 tests):
  every body of the bed stands behind a Proxy that notes each word asked of it; on the first Ride, with
  the rule's carriers and the Ride's own bodies on the field, each call of the rule asks no word of any
  body (the list of words asked is empty); the control: on the rule's own land the same call asks. And the
  PICK's tests: a carrier on a level of another land lays no copy, marches in no file, gets no bracket;
  on its own land it does.

### PICK (1 new; `src/sim/enemies/ruleland.ts`, its header)

- A carrier that stands on a level of another land keeps its plain attack (l.517: "Other regular bodies
  of that role and arena helpers keep the plain attack unless the fight explicitly calls for the land
  variant"; the table l.506 to l.515 names each rule under its land; the plan has no word on such a body).
  The director takes a level's bodies from its own land's roster, so no ride of the game holds one
  (STATED from the director's code, not measured over every level). To undo: `onRuleLand` true always.

### MEASURED

- The weapons' agent's command (`npx vitest run tests/sim/weapons/iron_bulwark.real.test.ts -t "rank 1"`
  under `--cpu-prof`, one profile, own samples summed by callFrame), alone on the machine:
  | | whole profile | `rosterBody` | `carriesGlamour` | `onRuleLand` | all of glamour.ts | formation.ts | ruleland.ts |
  |---|---|---|---|---|---|---|---|
  | before, rev 6 68de3c38 | 70.7 s | 0.001 s (none through the Glamour) | 0.424 s | none | 0.618 s | 0.395 s | none |
  | after, rev 7 code 067bd0de | 65.4 s | 0.000 s | 0.000 s | 0.084 s | 0.116 s | 0.016 s | 0.143 s |
  The whole seconds wander with the machine (one ride each); the own times are the measure: the two
  rules together 1.01 s before, 0.28 s after, of a ride and its replay.
- The same game: `RIDE_FACTS` over `tests/sim/weapons/*.real.test.ts`, 30 lines before (scratch ea642679
  = trial/t33d 50d5c2e4 + rev 6; 17 files, 66 passed, 1 skipped, 2:27 to 2:35 PM) and 30 lines after (the
  whole run below, scratch e3b35c43 = 50d5c2e4 + 067bd0de): sorted, then `cmp`: equal, 30 lines of 30.
- Focused, on the rev's tree (a copy of it, alone on the machine, 2:37 to 2:39 PM): `tests/sim/enemies`,
  `tests/sim/director`, `tests/no-clock.test.ts`, `tests/engine-math.test.ts`,
  `tests/data/modules.test.ts`: 89 files, 1,362 tests, 1,362 passed, 0 failed, 0 skipped. (A first run of
  them beside the 17 rides, niced, had 5 reds, each "Test timed out in 5000ms" and none an assertion; the
  run alone is the one counted.) D's `m9.test.ts` unchanged and green in it.
- Rule-offs, each red by the tests named above (2 files, 80 tests): the gate out of glamour `tick` (2
  red), `start` (1), `step` (1); out of formation `gridAim` (1), `tick` (2), `march` (1), `died` (1);
  `onRuleLand` true on every land (4). Eight of eight red.
- STATED by the weapons' agent (its mail of 2:50 PM MT, its machine, its tree 0f7b644a + three of its own +
  067bd0de): `rosterBody` 4.00 s to 0.01 s, `carriesGlamour` 0.27 s to 0.00 s, `onRuleLand` 0.07 s; 4.8 s
  given back of a 59.8 s ride; its 17 real rides 66 passed, 0 failed, 1 skipped; its 30 facts lines
  identical to its WEAPONS 12's by sort and cmp.
- `node tools/plan-values.mjs --check` 0, `npx tsc --noEmit -p .` 0, `npm run build` 0, on 067bd0de.
- THE WHOLE `npm test` on a never-pushed scratch e3b35c43 (origin trial/t33d's tip 50d5c2e4 + 067bd0de),
  niced, alone, 2:42 to 3:01 PM MT: exit 0; 657 files, 657 passed; 10,197 tests: 10,136
  passed, 1 expected fail, 0 failed, 46 skipped, 14 todo; 1,188 s. No red.
- OWED from rev 6, the whole `npm test` on the never-pushed scratch ea642679 (50d5c2e4 + 68de3c38), niced,
  2:03 to 2:24 PM MT: exit 0; 657 files, 657 passed; 10,193 tests: 10,132 passed, 1 expected fail, 0
  failed, 46 skipped, 14 todo; 1,270 s. No red.

### NOT DONE

- The measure of BUILD-34 (g) in `formation.share.ts` (requests, brackets, the grid's Bolts and Rams a
  minute, the share entered, the longest stretch without a bracket, the first-Hook share, the lowest and
  highest minute per BUILD-35): the next rev, on the enemies' agent's budget.
- The director's budget of the Formation's files (BUILD-34 point 1): the enemies' agent's; I read its diff.

## LAND RULES 7-8 rev 6, Dec 3, 2026, 2:01 PM MT: the count of the files (the mapper's O608), with the real director on LA8

On rev 5 (01ee6803) and two merges of origin/main: 470a8a74 (T32 LANDED; merge ccb1c529) and 3717e06c
(the composer's land_view, a research file; merge 04eb7da4). `src/data/MANIFEST.json` not moved by me.
D's files untouched. No file of `src` changed: two files of tests are new.

WHY: the lead's word of 12:37 PM MT: "YES, the mapper's O608 counted with the real director on LA8, as a
land-rules rev after t33." O608 is the plan's check of `game-plan/ENEMIES-behaviours.md` l.533, "65 to 85%
of Acolyte file requests enter as files", beside the row's "4 to 8" visible starts a minute; nobody held
its count.

### What it holds

- `tests/sim/enemies/formation.share.ts` (new, a helper): `rideShare(level, seed, build, steps?)` rides a
  level of LA8 in the real loop with every real module (D's director and frame, my rule, rider, field,
  weapons, cards, chests) and counts each file the director sent: entered under its bracket, marched and
  let go before a bracket stood, or never marched, with the count's reading of why. It only reads: the
  director's word in a body's bag (`FILE_KEY`), the rule's `marchingIn` and the rule's bracket among the
  hazards. `planRow` reads the row's two ranges and the table's levels from the plan's table by their
  words; `sampleLevels` gives the sample's levels; `shareLine` writes a ride as a line.
- `tests/sim/enemies/formation.share.test.ts` (new, 2 tests): the plan's row is read; one minute of
  LA8.4 with the late build is ridden and the count is held to its own sums (every file the director
  counted is in it once, each in one place, each minute's figures add up to the whole, no file larger
  than the card lets and none of no body, the reading of why holds for most). With
  `FORMATION_SHARE=whole` the same file rides the whole sample (12 rides) and writes
  `out/work/formation-share.txt`; `FORMATION_SHARE_SKIP=<n>` passes over the first n rides.
- The share is counted and written, never asserted: l.535, "These are play-review targets, not measured
  frequencies or per-source RNG".

### MEASURED: the whole sample (this sandbox, niced, 1:35 to 1:57 PM MT, on ccb1c529's tree with the helper as committed but for comment lines)

The plan's row, STATED: 65 to 85% of file requests enter as files; 4 to 8 visible starts a minute.
Upright phone window, the phone's cap row; seeds are the bed's two. "of 2+": entered with two bodies or
more. "unseen": marched and let go before a bracket. "not": never marched; (cap, lesson, free at birth).

| Level | Build | Seed | End, wave s | Kills | Requests | Entered | Share | of 2+ | Unseen | Not (cap, lesson, free) | Starts a min | Longest gap s |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---:|
| LA8.4 | new | 20261202 | clear, 600 | 0 | 188 | 137 | 72.9% | 98 | 22 | 29 (27, 2, 0) | 13.7 | 36.5 |
| LA8.7 | new | 20261202 | death, 565 | 0 | 232 | 156 | 67.2% | 117 | 28 | 48 (48, 0, 0) | 16.6 | 33.2 |
| LA8.10 | new | 20261202 | death, 706 | 1 | 238 | 186 | 78.2% | 143 | 30 | 22 (22, 0, 0) | 15.8 | 26.2 |
| LA8.4 | new | 20261203 | clear, 600 | 1 | 202 | 146 | 72.3% | 100 | 21 | 35 (29, 6, 0) | 14.6 | 27.0 |
| LA8.7 | new | 20261203 | clear, 600 | 0 | 249 | 167 | 67.1% | 135 | 28 | 54 (54, 0, 0) | 16.7 | 23.8 |
| LA8.10 | new | 20261203 | death, 649 | 0 | 219 | 161 | 73.5% | 140 | 28 | 30 (30, 0, 0) | 14.9 | 35.3 |
| LA8.4 | late | 20261202 | clear, 600 | 5,544 | 1,210 | 416 | 34.4% | 411 | 52 | 742 (723, 19, 0) | 41.6 | 9.5 |
| LA8.7 | late | 20261202 | clear, 600 | 4,509 | 1,090 | 422 | 38.7% | 415 | 66 | 602 (602, 0, 0) | 42.2 | 7.3 |
| LA8.10 | late | 20261202 | clear, 900 | 8,362 | 1,854 | 629 | 33.9% | 605 | 84 | 1,141 (1,141, 0, 0) | 41.9 | 8.8 |
| LA8.4 | late | 20261203 | clear, 600 | 5,709 | 1,210 | 432 | 35.7% | 422 | 45 | 733 (704, 26, 3) | 43.2 | 6.1 |
| LA8.7 | late | 20261203 | clear, 600 | 6,872 | 1,395 | 491 | 35.2% | 479 | 68 | 836 (835, 0, 1) | 49.1 | 5.9 |
| LA8.10 | late | 20261203 | clear, 900 | 8,302 | 1,825 | 628 | 34.4% | 616 | 81 | 1,116 (1,115, 0, 1) | 41.9 | 8.1 |

- The new build, six rides: 953 of 1,328 requests entered, 71.8% (a ride: 67.1 to 78.2%), inside the row's
  65 to 85%. Of two bodies or more: 733, 55.2%. Requests 21.4 a minute, starts 15.4 a minute (the row:
  4 to 8). Three rides ended in the knight's death before the level's end. On three rides the longest
  time between two brackets passed 30 s (l.535, "droughts over 30 s"); how many such gaps a ride holds is
  not counted.
- The late build, six rides: 3,018 of 8,584 entered, 35.2% (a ride: 33.9 to 38.7%), below the row's 65%.
  Of two bodies or more: 2,948, 34.3%. Requests 122.6 a minute, starts 43.1 a minute.
- On every ride the count's requests equal the director's own number of files (`state.director.own.files`)
  and no file's birth went unseen.
- Why a file was not marched is the count's reading (INFERRED from the state before the enemies moved on
  the tick of its birth; the rule says its why on the bracket alone, and such a file has none): the rule's
  cap for nearly all (`LandRule.GeometricFormationCap`, three places from level 4), a lesson's beat on
  LA8.4 alone, a free place for 0 to 3 a ride. The reading was wrong for 0 to 11 files a ride (files the
  rule marched though the count read its places full).
- The files by their bodies: the new build's rides hold many files of one body (37 to 78 a ride, of 188
  to 249), the late build's few (18 to 77 of 1,090 to 1,854). INFERRED: under the new build the crowd
  stands at the row's cap (the most bodies at once 184 to 193), and a file gets the bodies the cap leaves.
- A first measure of ten of these rides (earlier this afternoon, before the helper counted a file's
  bodies at its birth) gave the same figures in every column but the files by bodies.

### What the count says, and what it does not

- The director as it stands (ENEMIES 15: every arrival of the Acolyte's slot is a file request, D's
  `src/sim/director/index.ts` and `file.ts`) asks 21 files a minute against a knight who kills nothing and
  123 a minute against a knight who kills four to eight thousand. Three places from level 4 cannot hold
  the second: the share falls to a third, and the brackets alone stand at five times the row's starts.
- DERIVED from the row's two ranges alone: 4 to 8 starts a minute at 65 to 85% entered is about 5 to 12
  file requests a minute (4 over 0.85; 8 over 0.65). Both builds stand above it.
- The two builds are the ends, not the middle: the bed's rider with a new save's weapon kills next to
  nothing on LA8, the late build clears every level. Where a player's run lies between them is UNKNOWN.
- The starts here are the files' brackets alone; the grid's own starts (the Cantor's and the Lancer's) come
  on top and are not counted.

### PICKS (8, in the two new files; each marked there with its plan line)

- `formation.share.ts`: the sample's levels read from the table's own header ("levels 4 to 10": first,
  midway, last; l.535 names "levels 4, 7 and 10"); the fights passed over by the contract's stub of the
  warning (l.535, "never boss arenas"); two builds of the rider, `new` and `late` (the row's "normal
  crowds" names none); the bed's every-tick rider; the upright phone's window of config/showcase.json
  under the phone's cap row (l.535, "full portrait runs"); a file under its bracket is entered whatever
  its bodies, the figure of two or more beside (l.535, "its visible bracket"); every minute of the wave
  clock counted, a lesson's among them, each minute's figures written (l.535 leaves lesson pauses out).
- `formation.share.test.ts`: a raised limit for the minute's ride (the level's length in steps, as
  milliseconds; the ride took 3.4 s alone and 3.8 s beside the folder's other tests).

### MEASURED (this sandbox, niced, on 04eb7da4's tree with the two files as committed)

- `tests/sim/enemies` and `tests/sim/director`: 86 files, 86 passed; 1,339 tests passed, 0 failed,
  0 skipped (127 s).
- `tests/sim/enemies/formation.share.test.ts` alone: 2 passed. Its rule-offs: nine changes of the helper,
  one at a time, each turned a test red (no look before the enemies move; a request not noted in its
  minute; a start counted on every tick of a bracket; every file read as marched; the cap never read full;
  every file of one body; the midway level taken for the first; a file counted without its bracket; the
  director's number taken for the count's own). The fifth stayed green at first: the test gained a line
  (fewer files free at birth than refused by the cap) and it turned red.
- `tests/no-clock.test.ts`, `tests/engine-math.test.ts`, `tests/data/modules.test.ts`: 19 tests passed.
- `node tools/plan-values.mjs --check`: equal. `npx tsc --noEmit -p .`: exit 0. `npm run build`: exit 0.
- The whole `npm test`: NOT run on this rev (a trial runs; the lead's word: focused folders, the trial
  judges). Rev 5's whole run stands as mailed.

### NOT DONE

- The share of first Hooks by a body that entered in a visible file (l.535, "starting target 25 to 45%").
- The grid's share of the Cantor's and the Lancer's completed attacks (the row's first share), and the
  grid's own starts.
- Rejection reasons as the game's own log (l.535, "Log rejection reasons"): the contract carries no channel
  for a rule's refusal, so the count infers them. Droughts are given as a ride's longest gap alone, and
  whether a carrier was present through it is not read.
- Nothing of the director's request rate is built or changed by me (D's files).
- Carried: O504 UNKNOWN; O525 (the A2 wedge, a PICK, nothing built); O526 (waits on CONTRACT 3B).

### QUESTION, with my pick

- With every Acolyte arrival a file request, the late build's share is 35% and the brackets 43 a minute;
  the new build's share is in range and its brackets 15 a minute (the row: 4 to 8). MY PICK: the rule's
  cap and its releases stay as the card has them; the request rate is the director's (D's), a budget of
  file requests a minute for the lead to rule (the row's own numbers bound it to about 5 to 12); I build
  nothing of it. l.535 points the same way: "review carrier mix and legal endpoints first; tune caps with
  balance only after the route tests pass".

## LAND RULES 7-8 rev 5, Dec 3, 2026, 12:32 PM MT: the carriers' answer kept by the body's id (my rules slowed a first-level ride)

On rev 4 (de990ce6) and a merge of origin/main d6a3d888 (merge e6182caf; the code's commit 1bd5880d).
`src/data/MANIFEST.json` not moved by me. D's files untouched.

WHY: the lead asked a whole `npm test` on rev 4's tree (11:34 AM MT). MEASURED on de990ce6, niced, 11:35
to 11:55 AM MT: 603 files, 602 passed, 1 failed; tests 9,336 passed, 1 failed, 46 skipped, 15 todo; build
exit 0. The red one: `tests/sim/weapons/iron_bulwark.real.test.ts`, "owned at rank 1 from the start",
timed out at its own limit of 72 s (it ran 76.7 s). No file of mine, and a fault of mine all the same:
`glamour.ts` asked `landrule.carries` of every body on every tick on every land (its `tick`, its `step`
and its `start`), and `carries` finds a body's name by `rosterBody`, a walk of the catalogue and the
rosters. MEASURED by a loop of calls: 532 ns a call. Rev 2's glamour.ts (01b12cf3, in t32) held the
same three lines.

### What changed (four files of mine)

- `src/sim/enemies/glamour.ts`, `carriesGlamour`: the owner and the form are tested on every call, as
  `carries` tests them; the name's answer is kept by the body's id in a WeakMap by the data, as
  `bodies.ts` and `lords/numbers.ts` keep theirs. MEASURED: 28 ns a call. Nothing of a run stands in it.
- `src/sim/enemies/formation.ts`, `gridPart`: the same for a body's part in the grid.
- `tests/sim/enemies/glamour.test.ts` (one test more): the kept answer beside `landrule.carries`' own for
  every carrier and a body of the first Ride under each owner and form, there and back.
- `tests/sim/enemies/formation.test.ts` (37 tests, one more): the kept part for each of the three bodies
  and a body of LA1 under each owner and form, there and back.
- No behaviour of either rule changes. No PICK is new.

### MEASURED (this sandbox, niced; the whole run on e6182caf, 12:12 to 12:30 PM MT)

- `npm test` whole (plan-values, tsc, vitest): exit 0. 603 files, 603 passed, 0 failed; tests 9,339
  passed, 0 failed, 46 skipped, 15 todo (the skipped and the todo are in others' files: integration,
  boss, world, cards; none in mine). 1,076.6 s (rev 4's whole run: 1,218.5 s).
- `npm run build`: exit 0 (dist 2,782 files).
- In that whole run, the weapons' rank 1 rides: iron_bulwark.real 62.5 s (rev 4: 76.7 s, red),
  censer.real 57.2 s (rev 4: 70.4 s), frost_horn.real 50.6 s (rev 4: 62.0 s). Their limit is 72 s.
- That one ride alone on the quiet machine (`iron_bulwark.real.test.ts -t "rank 1"`), in the dev copy:
  rev 4: 67.6 s (the clone) and 69.6 s. Rev 5: 62.8 s, 65.0 s, 63.3 s. My two rules out of `rules.ts`'s
  list (D's two left): 59.7 s, 62.9 s. No rule at all: 60.9 s, 61.0 s. The runs differ by about 2 s from
  one to the next, so what is left of my two rules' cost (about 2 s by the means) is near the noise.
- Rule-offs of the new lines: 11 of 11 red (`/tmp/memo_mut.py`, in the dev copy: no test of the owner
  and the form; the owner not tested; an elite refused; the answer always yes, always no; one answer
  for every body; and five of gridPart's). The 73 of rev 4 were not run again: no line of theirs moved.

### NOT DONE, and what is not mine

- With no land rule at all that ride takes about 61 s alone against its 72 s. In my whole run of 5:22
  AM MT, on an older tree, the same rides took 34.6 to 41.0 s. UNKNOWN which revs the rest of the time
  came with: not traced by me. The limit is the weapons' agent's; the lead has asked it.
- What is left of the rules' cost on a land that holds none of their bodies is four calls a body a tick
  (the frame's `rulesTick`, `rulesStep`, `rulesStart`, `rulesMarch`). A list of rules by land would end
  it; the frame is D's, and I ask nothing of it now.
- The mapper's O608 (its mail of 12:25 PM MT: "65 to 85% of Acolyte file requests enter as files",
  ENEMIES-behaviours.md l.533): YES, I take the count. The rule decides which files march (taken or
  denied), so the share is the rule's to count: files the director sent against files the rule marched,
  on LA8's levels with the real director. Not counted in this rev; it is the next rev's.
- The mapper's O504 (the Winter Sovereign's fight with the rider held across the ring did not end in
  60,000 ticks): mine, unchanged, UNKNOWN still.
- The lords' citations (the first lords' agent's note of 11:31 AM MT on my four lords' files): read by
  a script and by eye against game-plan/ENEMIES-lords.md; 26 lines of comments stand on a wrong plan
  line or quote words the line does not hold (sovereign.ts 18, archon.ts 3, monarch.ts 1,
  sovereign-cards.test.ts 2, queen-fight.test.ts 1, march-late.test.ts 1). The mend is comments alone
  and is the lords' next rev (agent/lords-2), not this branch's.

## LAND RULES 7-8 rev 4, Dec 3, 2026, 11:25 AM MT: the file's word is the director's (never written by the rule); the two sides played together

On rev 3b (f960b374) and a merge of ENEMIES 15 (d154ab8d, at agent/enemies 2776eaeb; merge c5d51ced).
`src/data/MANIFEST.json` not moved by me. D's files untouched.

WHY: rev 3 and 3b deleted `ai.file` from a body's bag when the rule denied its file or let it go. With
ENEMIES 15 merged, three of D's tests in `tests/sim/director/file.test.ts` were red (MEASURED in the dev
copy, 11:17 AM MT: its l.148, l.179, l.238): they read the word after the step. The fault was mine: the
word is the director's. Rev 3b alone, without ENEMIES 15, is green as measured; 3b with ENEMIES 15 is not.

### What changed (two files of mine)

- `src/sim/enemies/formation.ts`: the rule reads `ai.file` and never writes or deletes it. A body it let
  go, or refused, is known by the rule's own note (`ai.formation.file`: new, march, free) and is never
  looked at again; `marchingIn(e)` is -1 for it. A file that was denied stays denied when a place of the
  cap frees later (its bodies chase by then); a body a marching file refused stays refused whatever
  becomes of the file. Nothing else of rev 3 changed: the march, the releases, the bracket, the cap.
- `tests/sim/enemies/formation.test.ts`: 36 tests (34 of rev 3, their looks at the word turned round:
  the word stays; two new). New: the two sides name one key; and THE TWO SIDES TOGETHER: on the first
  level of LA8 the real director (ENEMIES 15) sends its first file and the real module marches it from
  its birth tick, straight down the director's bearing at the gait's stride, the card's gap kept, into
  view body by body under a neutral bracket that stands until the last body's grace is over, to a
  release whole and unhurt near the rider or level with him, each word as the director wrote it.
  Stronger: a denied file stays denied after the cap frees; a refused body is no file of its own; a
  body let go is never marched again.

### MEASURED (this sandbox, the clone at this rev's tree, niced, 11:22 to 11:25 AM MT)

- `node tools/plan-values.mjs --check`: exit 0. `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/sim/enemies tests/sim/director tests/engine-math.test.ts tests/no-clock.test.ts
  tests/data/modules.test.ts tests/tools`: 101 files, 1,621 passed, 0 failed, 0 skipped (D's
  file.test.ts among them). The M9 line: with a ground mark 26 (the list's 26), without 9 (the list's 9).
- `npm run build`: exit 0 (dist: 2,782 files).
- Rule-offs, in the dev copy of this tree: 73 of 73 red (rev 1's 23; 50 of the file). 71 were red in
  the list's one run; two stayed green there ("denied not noted free", "newcomer refused not noted"),
  two tests were made stronger for them, and both were then red (run alone). Among the 73: the sent key
  differs from the read key (D's file.ts changed in the dev copy alone), the read key differs from the
  sent key, and "the rule writes the word away" against formation.test.ts and against D's file.test.ts.
- A probe of 120 s of waves on LA8.1 and LA8.10 with the real director (dev copy, not kept as a test):
  every file the rule took was marched from its birth tick, came into view body by body and was let
  go; no body of a file left the field by the far removal. On LA8.1 the cap was 1, on LA8.10 it was 3.
- No whole `npm test` of mine beside trial t32: the trial in a fresh clone is the judge.

### PICKS: none new (rev 3's four stand). NOT BUILT: as in rev 3, but for its first line (the sending is built, D's).

## LAND RULES 7-8 rev 3b, Dec 3, 2026, 11:09 AM MT: rev 3 on main's T31 and ENEMIES 14b (merges alone, no file of mine changed but this one)

By the lead's mail of 11:02 AM MT: rev 3 (2aa2e9ba) merged with origin/main (34a176cf, which holds
T31's 2b954df4; merge ece9d702) and with ENEMIES 14b (b1c9b170; merge af50af12). `src/data/MANIFEST.json`
not moved by me: it is origin/main's, byte for byte (MEASURED, `git diff --quiet origin/main HEAD`).
One conflict, in this file: main held the copy of LORD 5-8 8; this branch's copy is kept whole, and
every line of main's copy stands in it (MEASURED, a line-by-line look: 0 lines of main's missing).
No file of the rule changed: formation.ts, glamour.ts, their tests and M9 rows and land-calls.test.ts
are as in rev 3 (MEASURED, `git diff --name-only 2aa2e9ba HEAD` on those seven paths: none).

### MEASURED (this sandbox, the clone at af50af12, niced, 11:06 to 11:09 AM MT)

- `node tools/plan-values.mjs --check`: exit 0. `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/sim/enemies tests/sim/director tests/engine-math.test.ts tests/no-clock.test.ts
  tests/data/modules.test.ts tests/tools`: 100 files, 1,607 passed, 0 failed, 0 skipped. The M9 line:
  with a ground mark 26 (the list's 26), without 9 (the list's 9), 35 cards played, 0 not built.
- `npm run build`: exit 0 (dist: 2,782 files).
- The rule-offs were not run again on this tree: the 68 of rev 3 stand as measured on rev 2's tree.
- No whole `npm test` of mine beside trial t32: the trial in a fresh clone is the judge.
- NOT DONE, as in rev 3: no test plays a file the real director sent (ENEMIES 15 was not on origin at
  11:05 AM MT).

## LAND RULES 7-8 rev 3, Dec 3, 2026, 10:45 AM MT: Geometric Formation (LA8), the Acolytes' file: its march, its release, its bracket

Branch agent/land-rules-78, on rev 2 (01b12cf3) and a merge of ENEMIES 14 (d14b3d24, merge 73b8e38d).
`src/data/MANIFEST.json` not moved by me. No line of mine in the frame's files and none in the frame's
tests: the rule answers three more of the calls the frame's owner placed (ENEMIES 13: `tick`, `march`,
`died`). By the lead's ruling (mail of 10:16 AM MT) the sending of a file is the director's, D's, in a
rev of its own (ENEMIES 15); it was not pushed when this rev was made (origin/agent/enemies at d14b3d24,
MEASURED 10:43 AM MT), so every file of this rev's tests is written by the test, as D said it will
write it: `e.ai.file = { id, x, y }` at a body's birth (D's mail, 10:30 AM MT: STATED).

### What it holds

- `src/sim/enemies/formation.ts`: beside the Cantor's and the Lancer's axis of rev 1, the file.
  THE WORD: `e.ai.file = { id, x, y }` (FILE_KEY), read with a guard of its types and no cast; a word
  that is not whole is no word. TAKEN on the first tick the rule sees a file's bodies (`tick`): Marble
  Acolytes all, no more than the card's count (l.605, "up to three bodies per file", by its word), one
  bearing that is a floor axis, a place of `LandRule.GeometricFormationCap` free (l.605, "counts each
  active file"; the rule's own count, `formationInPlay`, now holds the marching files beside the axis
  bolts and rams), and in a lesson no other file marching. A file that is not taken loses its word at
  once and its bodies chase as ever (l.609). A body that joins a marching file is taken while the count
  holds and it is an Acolyte of the file's bearing, else it is let go alone. THE MARCH (`march`): the
  card's gait by its word (l.608, "Column marches at Walk"), straight down the bearing under the solids'
  rule (Host.step), turned to it; no card begins and the touch stands as the module wrote it (l.606, "no
  inside-lane attack"; l.608, "individual Graze touch only, no group hit"). LET GO, the whole file
  (l.608): a member within the release length of the rider, centre to centre; a member's health lower
  than the rule last saw, or a member killed (`died`); a member's march stopped short by a solid; and
  the file's first body level with the rider along the bearing (a PICK, below). Let go, each body loses
  its word and is the module's own from its next thought (l.609, "no body pause or bonus damage"). THE
  BRACKET (l.606): one hazard that hurts nothing (`effect: 'none'`, the neutral class, never live), a
  capsule from the file's first centre to its last, of a body's radius, moved with the file, from the
  tick after a member is first in view until every member's arrival grace is over (`out: 'faded'`), or
  until the file is let go (`out`: near, hit, blocked, past, denied).
- `tests/sim/enemies/formation.test.ts`: 34 tests (18 of rev 1, two of them changed for the Acolyte's
  part and the note's two new words; 16 of the file) in the real module, every number read from the
  data: the three measures by the card's sentences; the march (straight, the gait's stride, the spacing
  kept, facing, velocity, no card, a body with no word chases); the touch after the grace; the bracket
  (a tick after first view, neutral, never live, its shape tick by tick, faded at the grace's end, none
  after; held to the last body's grace for a file that comes into view body by body); each release
  (near and not before, level with the rider, a hit, a death, a hit after a mend, a blocked footing);
  the cap (files counted, none beyond it, a taught Cantor's plain aim with the cap full of files); one
  file in a lesson and the cap's count after; no file of too many bodies, of another body, of two kinds,
  of two bearings, off the axes; a joining body (taken, another body, another bearing, beyond the
  count); a word that is not whole; an Acolyte asked for an aim gets the plain one.
- `tests/sim/enemies/formation.m9.ts`: the row now plays the card whole: the Lancer's lane of rev 1,
  then a file of the card's count marches through its arrival grace in the real module and its bracket
  is counted with the neutral cues; the row throws if the file did not march straight or laid no
  bracket. D's m9.test.ts is unchanged.

### PICKS (4 new, each marked in `src/sim/enemies/formation.ts` with its plan line; 9 in the file)

1. The release length is read as the first length of the card's Strike, by place (l.608; the table's
   l.734 names it `column_release_L`, a name the data holds nowhere). To undo: the place in `fileRelease`.
2. "first a single open file" (l.605) names no time: one file marches at a time while a lesson's beat
   runs; after it, as many as the cap holds. To undo: the lesson's line in `tick`.
3. A file whose first body is level with the rider along its bearing, or past him, is let go (l.608
   names three releases and none for a file whose row misses the rider by more than the release length:
   it would march off the field holding its place of the cap). To undo: the line of 'past' in `tick`.
4. The bracket's shape: the plan gives it no measure (l.606); it is the capsule from the first centre
   to the last, of a body's radius. To undo: the shape in `tick`.

The hit is known by a fall of the member's health since the rule last looked (l.608): the PICK of Fae
Glamour's l.597 (rev 2), used again, not counted twice.

### NOT BUILT, by name

- The sending of a file (l.605, "the waves' rostered column budget"; how many files a wave sends, where,
  the spacing at birth): the director's, D's ENEMIES 15. No test here plays a file the real director
  sent: UNKNOWN until that rev is pushed. If a file of mine must change for it, a rev 4 follows.
- The bracket's picture ("broken ivory", "opens then fades", l.606, l.609) and any sound: the picture's
  side; the sim gives the hazard, its shape each tick and the word of its end (`own.out`).
- The bracket stands from the tick after a member's first tick in view: the module notes a body's first
  tick in view as that body's own tick begins, after the rules' look.
- A body pulled back to the ring by the module's far rule keeps marching if its file still marches: the
  plan names no rule for it.
- Of rev 1, unchanged: "clear" for the Cantor's ray (no solid stops a shot in the state).

### MEASURED (this sandbox, the clone at this rev's tree, niced, 10:41 to 10:44 AM MT)

- `node tools/plan-values.mjs --check`: exit 0. `npx tsc --noEmit`: exit 0.
- `npx vitest run tests/sim/enemies tests/sim/director tests/engine-math.test.ts tests/no-clock.test.ts
  tests/data/modules.test.ts tests/tools`: 99 files, 1,569 passed, 0 failed, 0 skipped. The M9 line:
  with a ground mark 26 (the list's 26), without 9 (the list's 9).
- `npm run build`: exit 0 (dist: 2,708 files).
- Rule-offs, in the dev copy of this tree's three files on rev 2's tree (before the merge of ENEMIES
  14): 68 of 68 red (the 23 of rev 1 again, 45 of the file), among them "rule off, the M9 row", "tick
  off, the M9 row", "march off, the M9 row" and "bracket off, the M9 row" against m9.test.ts.
- No whole `npm test` of mine beside a trial (the lead's word): the trial in a fresh clone is the judge.

## LAND RULES 7-8 rev 2, Dec 3, 2026, 10:29 AM MT: Fae Glamour (LA7), the copy, the step to it and the parent's tell from there

Branch agent/land-rules-78, on rev 1 (9ef5e25d). `src/data/MANIFEST.json` not moved by me. No line of
mine in the frame's files (index.ts, skirmisher.ts, splitter.ts, charger.ts, landrule.ts, rules.ts,
frame.ts) and none in the frame's tests: the rule answers the three calls the frame's owner placed
(ENEMIES 13, 3e8108ab: `tick`, `start`, `step`).

### What it holds

- `src/sim/enemies/glamour.ts` (the frame's stub of that name, now the rule): `glamour: LandRule` with
  `tick`, `start` and `step`. Once in its life a Gloam Hound, a Will-o'-Wisp or a Glamour Changeling,
  regular or elite, shows a copy beside it after its arrival grace and before its first tell (l.594): a
  hazard that hurts nothing (`effect: 'none'`, the neutral class, never live), a circle of the body's
  radius (l.597), across the body's movement on the side the module gave it at birth, at the card's
  offset, moved with the body. The rule's cap (`LandRule.FaeGlamourCap` by the frame's ruleCap; the card's
  own count in a lesson) is held from the copy's first tick to its end, the carriers asked in the order
  they came on screen (l.594). The copy POPS on the rider's body sweep through it and on a hit that took
  health off its carrier; it ENDS harmlessly on a solid along its way, off the floor, at the view's edge,
  on another copy, on a danger mark, and when the body's first tell begins with no step (l.594, l.597).
  When the body's card is ready (`start`, asked by the frame before the feet's own tests) the rule asks the
  card's own When from the copy's point; where it holds, the copy is whole, on the floor, in view and the
  body's way to it is clear, the rule takes the land's place with the shapes the card would lay from there
  (the way out asked with them) and the body steps to the copy in the card's step time, straight, under
  the solids' rule, with no touch (l.595, l.596, l.597); on arrival the copy is used and the body's own
  hand tells from the new feet on that tick, the whole tell (l.596). A pop, a root, a solid in the way
  ends the step where the body stands and the hand tries its plain card from there; a stun or a freeze
  holds it and it goes on after (l.597). The place through the step and back with no tell is the frame's.
- `tests/sim/enemies/glamour.test.ts`: 38 tests in the real module (makeBed), every number read from the
  data: the measures by the card's sentences, the carriers, the offset; the copy (after the grace, the
  circle that hurts nothing, the threading in, its side and offset, the last facing, moving with the
  body, clean ground, not on the rider, no solid between); the cap (first levels, the rule's own, a lesson, given back at a pop, never twice
  for one body); pops and ends (the rider's touch and ride through, a hit on the carrier, a solid, another
  copy, the view, a warning, the floor's end, the carrier's death); the card's attempt (neither in range,
  the feet in range alone, a copy not whole from the feet and from its point, a solid in the body's way
  to it, a tell begun with no step, a first tell with no copy); the step (each of the three bodies, an elite,
  the tell's whole time after it, no second copy, no place and then one, a pop in the step, pop and
  arrival on one tick, a root, a freeze, a solid in the way).
- `tests/sim/enemies/glamour.m9.ts`: the rule's M9 row (the frame's stub of that name; m9.test.ts is
  unchanged): a Gloam Hound comes on in the real module and shows its copy; the row throws if no whole
  copy stood. The card's line lays no ground mark (l.595, "Copy has no danger mark or ground shadow"): the
  copy is counted with the neutral cues.

### PICKS (6, all in src/sim/enemies/glamour.ts, each with its plan line and its undo)

1. The four measures the data does not name (`GlamourOffset`, `GlamourClearance`, `GlamourAppear`,
   `GlamourStep`) are read by their place among the card's When lengths and Tell times (l.594, l.595);
   the test reads each by its sentence. The Recovery's `time_s` (`GlamourDissolve`) is named.
2. "an existing danger edge", "an active warning edge" (l.594): a copy that meets a warning's shape
   anywhere, on its line or within it, is on its edge (the frame's test of a shape and a disk reads the
   shape whole).
3. "on the side assigned at spawn" (l.594): the side the module wrote at the body's birth is a quarter
   turn the way the state's angle grows from the movement, the other a quarter turn back.
4. "A landed rider-weapon hit on the real carrier also pops its copy" (l.597): a rule is told of no hit,
   so a carrier whose health is lower than when the rule last looked took a landed hit; a hit that takes
   no health pops nothing.
5. "Check the swept copy on each update" (l.594): the rider's body and a solid are asked along the copy's
   way of the tick; another copy, the view's edge and a warning are read where the copy stands at the
   tick's end (the frame has no swept test of a disk and a shape).
6. "When the current card is ready to make an attempt" (l.595) does not say what a card is whose range
   holds neither the copy's point nor the feet: no attempt is ready there and the copy stays; the copy
   ends for a point that fails only where the card may begin from the feet.

### NOT BUILT (by name)

- A WEAPON'S TOUCH on the copy (l.597, "a swept rider weapon hitbox touching that circle ... pops it
  immediately, even if the hit would not damage the real carrier"): the weapons aim at bodies and the copy
  is none. With the contract's owner through the lead (the lead's mail of 9:30 AM MT). A hit that takes
  health off the carrier does pop it.
- The named elites' use of the rule (l.601: the Huntsman, the Giant Gloam Hound, the Horse-Thief's named
  hounds) and "an explicit LR55 carrier in a fight" (l.594): their own cards', and the elites' hand asks
  no `start` yet (the frame's owner's NOT DONE, ENEMIES 13).
- The behaviour's own cap does not count a stepping body (l.595, "The reservation prevents a new same-kind
  tell until this attempt cancels or the true tell starts"): the land's place alone holds it (the frame's
  owner's NOT DONE, ENEMIES 13).
- "Suppress the wisps if they cross a true warning edge", the `GlamourDissolve` fade, the outline's
  threads and ribbons, the step's body keys, the sounds (l.595, l.596, l.598): the picture's and the
  sound's; the state holds the copy's end (`own.out`: pop, end or used) and the measure is read.
- "No second copy ... after a straggler re-entry or boss withdrawal" (l.598): the note lives in the body's
  bag, so a body that keeps its bag keeps its one chance; no re-entry is played in a test of mine.
- A refused place does not say whether a slot, StartGap or the way out refused it: the copy is kept and
  the hand goes on to its plain start (l.595, "keep approaching with the copy and try again normally");
  where the way out from the copy's point alone was missing and the feet's is kept, the plain tell begins
  and the copy ends on the next tick.

### MEASURED (by this sandbox's clock)

- 10:26 AM MT: `node tools/plan-values.mjs --check` exit 0; `npx tsc --noEmit` 0 errors.
- 10:26 to 10:29 AM MT, niced, one run: `npx vitest run tests/sim/enemies tests/sim/director
  tests/engine-math.test.ts tests/no-clock.test.ts tests/data/modules.test.ts tests/tools`: 98 files
  passed, 0 failed; 1,531 tests passed, 0 failed, 0 skipped. m9.test.ts's printed line: 34 cards played,
  with a ground mark 25 (the list's 25), without 9 (the list's 9).
- `npm run build` niced, after it on the same tree: exit 0 (10:29 AM MT; dist/ holds 2,708 files).
- THE RULE-OFFS, red (10:26 to 10:28 AM MT, in a copy of this tree with the same glamour.ts and
  glamour.test.ts, each change of glamour.ts run alone): 45 of 45 red. 44 against glamour.test.ts: the
  rule off; the cap ignored; the lesson's cap ignored, and always; a second copy for one body; the grace
  ignored; clean ground ignored; the rider's place ignored; a solid between ignored; the arrival order
  turned; the offset's lesser; each pair of measures swapped by place; the side flipped, and ignored; the
  copy still, and moving in the step; a hit on the carrier, the rider's touch, his sweep, each popping
  nothing; a pop told as an end; a solid, the floor, the view, the crowd, each ending nothing; a first
  tell closing no chance; a copy outliving a plain tell; an unformed copy stepping; the approach not
  asked; the When asked from the feet; a failed point always ending the copy, and never; no place asked;
  a refused place ending the copy; a root and a solid stopping no step; the step in one tick; the step
  not turning the body; the step not counting down; a use told as an end; a non-carrier carrying; a copy
  that can hurt; the threading in ignored. And the rule off against m9.test.ts: red (the row throws, and
  the count's line with it).
- A FIRST LIST of 41 left 5 green, and 3 more I added then: each is now a test or a line removed. Removed
  as the frame's own or as asked twice on one tick: the touch taken away in `start` and `step` (the frame
  takes it on every true answer), the body turned again on every tick of the step, the floor and the view
  asked again at the attempt (`look` asked them on that tick before any body thought).
- No whole `npm test` of mine: the lead's word (focused folders, the trial is the judge).

## LAND RULES 7-8 rev 1, Dec 3, 2026, 10:16 AM MT: Geometric Formation (LA8), the Choir Cantor's bolt and the Dawn Lancer's ram on the floor's axes

Branch agent/land-rules-78, from the lords' rev 5c2f68ea, with the enemies' ENEMIES 12 (a98e4608, merge
dcf4dd90) and ENEMIES 13 (3e8108ab, merge 53a4c924) merged in, neither rebased nor forced; each merge
commit ends with the trailer. `src/data/MANIFEST.json` not moved by me. Ordered by the lead's mails of
9:22, 9:26 and 9:30 AM MT: each rule its own rev, its M9 row played in the real module, its rule-offs red;
no line of mine in the frame's files but on the frame's owner's written word.

### What it holds

- `src/sim/enemies/formation.ts` (the frame's stub of that name, now the rule): `formation: LandRule` with
  the one call `aim` (frame.ts, LandRule.aim; asked by the Skirmisher's hand and the Charger's where the
  card would otherwise begin, before the land's place: the frame's owner's lines, ENEMIES 13). A Choir
  Cantor's Single Bolt goes down the floor axis whose ray holds the rider within the card's sideways bound
  (l.605), and until an axis holds him the Cantor starts no tell and strafes on; a Dawn Lancer's Ram goes
  down the axis that holds the rider in the card's band and within its sideways bound, with a passable way
  (Host.way), beside lanes that run along it and never across (l.605, l.612), at most the card's count of
  parallel Lancers, a single lane in a lesson (l.612, "use a single eligible lane"). With the rule's cap
  full (`LandRule.GeometricFormationCap`, read by the frame's ruleCap) or no legal axis, a taught body is
  given its plain aim and a body in its lesson none (l.609). The rule counts a pattern from its tell to
  the end of its strike or its bolt's flight. The hit, the times, the push, the way out, the place and
  StartGap stay the parent card's and the host's.
- `tests/sim/enemies/formation.test.ts`: 18 tests in the real module (makeBed), every number read from the
  data: the measures by the card's sentences, the carriers, another land's body untouched, the axes, the
  Cantor (axis, no tell off the axes, the count, the cap taught and in a lesson, the elite's fan, the
  tie-break), the Lancer (axis and row kept, plain when taught, nothing in a lesson, the walk that brings
  an axis in reach, parallel and crossing lanes, the lesson's single lane, the count of parallel lanes, an
  impassable axis, the near and far bounds).
- `tests/sim/enemies/formation.m9.ts`: the rule's M9 row (the frame's stub of that name; read by the
  frame's m9.test.ts, which is unchanged): a Dawn Lancer plays its Ram in the real module on an axis; the
  row throws if the lane lies on no axis or outside the rule's count. MEASURED in m9.test.ts's printed
  line: 33 cards played, with a ground mark 25 (the list's 25), without 8 (the list's 8), 0 not built.
- `tests/sim/enemies/land-calls.test.ts`, ONE TEST of the frame's owner's file, changed on its owner's
  written word (the enemies' agent's mail of 10:11 AM MT: "YES, my written word ... take the real rules
  off RULES for its span and put them back in a finally, as you wrote; no other line of the file"): 'the
  host lends the aim and the start only while a rule of the list has one' read the real list as holding
  no aim, which the rule's `aim` ends; it now reads the lending with the test's own rules alone.

### PICKS (5, all in src/sim/enemies/formation.ts, each with its plan line and its undo)

1. The floor's axes are the state's x and y, both ways (l.605 "a clear ground-axis ray", "a legal
   grid-axis Ram"; l.608 "the locked cardinal ray": no bearing of the grid is named).
2. The Bolt's and the Ram's sideways bounds are read by their place among the When's lengths (the data
   names `from_L` and `to_L` of the When and no name for the two bounds); the test reads each by its
   sentence.
3. "the nearest clockwise bearing" (l.605): of two axes as near the rider, the one a clockwise turn from
   the body's own bearing.
4. "seeks" (l.605): the Cantor's search is its own strafe; no time after which it is given up.
5. "looks for" (l.605): a Lancer whose straight walk at the rider can still bring an axis in reach walks
   on; else it is denied (plain when taught).

### NOT BUILT (by name)

- The Marble Acolytes' file (l.605, "the waves' rostered column budget"; rev 3): it needs the director's
  side to send a file onto the field. QUESTION below.
- "clear" of the Cantor's ray (l.605, "a clear ground-axis ray"): no test of what stands on the ray; the
  bolt's own rule for a solid is the parent's.
- The elite Lancer's return leg on the grid: plain (the frame never asks `aim` for a return leg).
- The frame's side, STATED by its owner (10:09 AM MT): the elites' hand asks no `aim`.

### MEASURED (by this sandbox's clock)

- 10:11 AM MT: `node tools/plan-values.mjs --check` exit 0.
- 10:12 AM MT: `npx tsc --noEmit` 0 errors (after the one test's change).
- 10:12 to 10:15 AM MT, niced, one run: `npx vitest run tests/sim/enemies tests/sim/director
  tests/engine-math.test.ts tests/no-clock.test.ts tests/data/modules.test.ts tests/tools`: 97 files
  passed, 0 failed; 1,492 tests passed, 0 failed, 0 skipped.
- `npm run build` niced, after it on the same tree: exit 0 (10:15 AM MT; dist/ holds 2,708 files).
- THE RULE-OFFS, red (10:13 AM MT, in a copy of this tree, each change of formation.ts run against
  formation.test.ts): 22 of 22 red (the rule off; the cap ignored; lesson and taught swapped, both ways;
  each sideways bound as the other's; a bolt behind allowed; a Cantor with no axis given its plain aim;
  the Ram's near bound, its far bound, the parallel test, the way, the lanes' count, the lesson's single
  lane, each dropped; the walk-on dropped and always; the tie-break flipped; the least side dropped; the
  pattern's flight forgotten; the pattern at any stage; a non-carrier carrying; the two bounds swapped by
  place). And the rule off against m9.test.ts: red (the row throws, and the count's line with it).
- No whole `npm test` of mine: the lead's word (focused folders, the trial is the judge).

### The disk, twice (9:27 and 9:42 AM MT), and its cause

An 8.1 GB `tmp_pack` filled this sandbox's disk twice. Cause, likely by its timing and by 66 packs in the
clone: git's automatic gc and repack after a fetch in a partial clone, not a lazy fetch. Ended by removing
the temporary pack and by the clone's local config `gc.auto 0`, `maintenance.auto false`,
`gc.autoDetach false`; every fetch, merge and push of mine also carries `-c gc.auto=0`. Nothing of the
repo was lost; no file of the tree moved.

### QUESTION, with my pick (rev 3, the Acolytes' file)

Who sends the file's bodies (l.605, "the waves' rostered column budget")? My pick: the director's side (the
enemies' agent's) requests the file's bodies in a line along a floor axis at the card's spacing and writes
a file id and its bearing in each body's bag; formation.ts marches them by the frame's `march`, releases
them and lays the bracket. I build that side of it after Fae Glamour (rev 2).

---

# Below: the lords of lands 5 to 8, as on branch agent/lords-2 at 6c0fc5f2 (copied whole)

# The lords of lands 5 to 8 (L2), agent sample_mapper, branch agent/lords-2

Newest on top. Times in Mountain Time. MEASURED means I ran it and read the output; STATED means a line of
the plan or of a mail; UNKNOWN means neither. The frame is the first lords' agent's (work/reports/lords_builder.md).

## LORDS 5 TO 8 rev 11, Dec 3, 2026, 12:34 PM MT: 26 comment lines that cited a wrong plan line set right (comments alone)

On rev 10 (6c0fc5f2) and a merge of origin/main d6a3d888 (merge 8f7432e7). `src/data/MANIFEST.json` not
moved by me. The first lords' agent's files untouched. The lead's YES: its mail of 12:32 PM MT ("comments
alone, each line read against the plan before it is written").

WHY: the first lords' agent's note of 11:31 AM MT (the mapper's O527 on the lords' files): many `l.N`
of my four lords' files stand on a wrong line of `game-plan/ENEMIES-lords.md`. Every `l.N` and every
quoted word of my lords' files and their tests was read against the plan by a script and then by eye.

### What changed (six files of mine, 26 lines, every one a comment line; no line of code)

- `src/sim/boss/lords/sovereign.ts` (18 lines). The seven cards' ranges now run from the card's When to
  its What changes: F1 l.386 to l.393, F2 l.397 to l.404, F3 l.408 to l.415, F4 l.419 to l.426, F5 l.430
  to l.437, F6 l.441 to l.448, F7 l.452 to l.459 (each stood two lines early). With them: F1's two PICK
  and quote lines (l.386, l.391, l.389); F3 "One shrink only" (l.415) and "Slabs rise behind the rider
  after the warning" (l.411); F4's PICK line and "mirrored if needed" (l.419), "cut it off on arrival"
  (l.422); F5's PICK line (l.430), "they remain active through the strike and its named hold" (l.433),
  "When followed by F2, both arms stay live ..." (l.437); F7 "extending to the 6.25 L rim" (l.452).
- `src/sim/boss/lords/archon.ts` (3 lines): R6's quote in the head comment gets " ... " at the two
  places where the plan's line holds words the quote leaves out; "a harmless ... handover" (l.722),
  words the line does not hold in that order, now reads "handover is fully harmless" (l.722).
- `src/sim/boss/lords/monarch.ts` (1 line): A1's quote "(0.7 L deep)" now reads "(0.7 L deep, ...)":
  the plan's bracket holds a name after the comma.
- `tests/sim/boss/lords/sovereign-cards.test.ts` (2 lines): "No damage for being late" l.414 (was
  l.413); "no rim adjustment in the reduced ring" l.444 (was l.442).
- `tests/sim/boss/lords/queen-fight.test.ts` (1 line): the fight tempo's sentence is l.765 (was l.764).
- `tests/sim/boss/lords/march-late.test.ts` (1 line): "March and stop" is l.838 to l.840 (was l.840).
- `queen.ts` needs none. "every tell and strike cancelled" is quoted in no file of mine (it stands in
  `frame.ts`, the first lords' agent's).

### MEASURED (this sandbox, niced, 12:32 to 12:34 PM MT, on this rev's tree)

- The changed lines: 52 of the diff (26 out, 26 in), 0 of them outside a comment (a script over
  `git diff -U0`).
- The mended lines against the plan: the 12 quotes with a plan line and the 7 card ranges each found
  on the line they name (a script; then read by eye); l.28, l.722 and l.765 each hold their words.
- `tests/sim/boss/lords` (the dev copy): 46 files, 46 passed; tests 704 passed, 0 failed, 0 skipped.
- tsc: exit 0. `npm run build`: exit 0.
- The whole `npm test`: NOT run on this rev (comments alone; the lead's standing word: focused folders,
  the trial is the judge).

### NOT DONE (carried, unchanged)

- `Hazard.liveAt` per mark stays OFF. Nothing is built on the lord's own step onto the knight.
- R6's 0.94 L footprint: UNKNOWN (l.720). O525 (A2's wedge stays a PICK until the manager answers).
  O526 waits on CONTRACT 3B. O504 (the Winter Sovereign's fight with the rider held across the ring
  did not end in 60,000 ticks): UNKNOWN, not traced.
- What the script still flags and I leave: words of the rulings, `types.ts`, REPORT.md l.58 and SOUND.md
  quotes; each read by eye and right as it stands.

## LORDS 5 TO 8 rev 10, Dec 3, 2026, 9:48 AM MT: the mapper's O528: 13 plan lines of my citations set right, one unmarked reading marked a PICK

Holds rev 9 (97bed7b0). `src/data/MANIFEST.json` not moved by me. Comments alone moved: no line of code,
no test. Asked by the mapper's mail of 9:45 AM MT (its second reading of my 30 cards beside the plan, on
main f9595466: 28 AGREE, 2 DIFFER by a marked PICK, A2 and R4, both with the lead and not mine to do yet).

### What it holds

- 13 citations of the form l.N "words" named a plan line that did not hold the words (MEASURED by a script
  of mine over sovereign.ts, monarch.ts, queen.ts, archon.ts beside game-plan/ENEMIES-lords.md: 66 citations,
  13 off; the mapper counted the same 13: sovereign.ts 10, monarch.ts 2, queen.ts 1). Each now names the
  line that holds its words: sovereign.ts l.385 to l.387, l.32 to l.31, l.395 to l.397 (twice), l.403 to
  l.404, l.436 to l.437, l.434 to l.436, l.428 to l.430, l.439 to l.441, l.450 to l.452; monarch.ts l.32 to
  l.31, l.29 to l.28; queen.ts l.29 to l.28. After: 66 citations, 0 off (one of them, queen.ts, cites
  ENEMIES-animation.md l.49, which holds its words).
- monarch.ts, A2's PICK: the words quoted from l.533 closed a bracket the plan's line does not close there;
  the quote now ends with its omission marked.
- archon.ts, R6 (the mapper: "one reading no PICK names"): after a hit of the first pair the later pair is
  not on the floor at all. Now a PICK with its plan line (l.722, l.726) and its undo, where the strike ends
  the first pair. PICK lines in archon.ts: 11 (was 10).

### MEASURED (9:48 AM MT by this sandbox's clock)

- `node tools/plan-values.mjs --check` exit 0; `tsc --noEmit` 0 errors; `npx vitest run tests/sim/boss/lords
  tests/engine-math.test.ts tests/no-clock.test.ts` niced: 48 files passed, 0 failed; 720 passed, 0 failed.
- NOT RUN: the whole `npm test`, `npm run build` (comments alone moved; the trial is the judge).

### NOT DONE

- A2's hit area (the mapper's O525, with the lead) and R4's squares (O526, waits on CONTRACT 3B, a box in
  `Hazard.shape`): not mine to do yet. Carried: `Hazard.liveAt` per mark OFF; the lord's own step onto the
  knight; R6's 0.94 L footprint UNKNOWN (l.720).

## LORDS 5 TO 8 rev 9, Dec 3, 2026, 9:21 AM MT: main d2f4fe5b merged (T30 LANDED); R6 under the lord's body with the real rider's shove

Holds rev 8 (6c1cf3e5), main d2f4fe5b (T30 LANDED, the lead's mail of 9:13 AM MT; merged at ae37929e, the
trailer on the merge) and the first lords' agent's frame at f645beea, with its reset (614ad8d1) as it came
with main. `src/data/MANIFEST.json` not moved by me. The rev is the commit that lays this report on the
branch; the code under it is db7395d0. No file under src/ of mine moved: one test more in
`tests/sim/boss/lords/archon-cards.test.ts`.

### MANAGER

- Nothing new for him.

### What it holds

- The line rev 8 left open ("can a fight bring R6 to no axis with room?"), asked of the real rider, whose
  shove is on main (`RiderModule.shoveWay`, addendum 008, rule 3): the knight under the lord's body at six
  places of the lord (where he stands, the ring's middle, at the wall on the gate line, on a diagonal and
  between them, and a knight's width off the wall), 36 bearings and 12 distances from his middle to his rim,
  at the card's named tell. Held: the shove names a way at every place, and an axis has room at every place.
  So in his ring, where the wall is round and no prop stands (addendum 009, rule 8), no place asked brings
  R6 to "no axis has room" at its own tell. It is a measure of 2,592 asks, not a proof; the case itself is
  still held by rev 8's test, by the test's hand.

### MEASURED (9:14 to 9:21 AM MT by this sandbox's clock; whole runs niced, one at a time)

- NO whole `npm test` (the trial is the judge). On the tree of db7395d0: `node tools/plan-values.mjs --check`
  exit 0; `tsc --noEmit` 0 errors; `npx vitest run tests/sim/boss tests/engine-math.test.ts
  tests/no-clock.test.ts tests/data/modules.test.ts tests/tools`: 136 files passed, 0 failed; 2,416 tests:
  2,395 passed, 0 failed, 10 skipped, 11 todo; exit 0 (tests/sim/boss/lords is 46 files of them). `npm run
  build` exit 0: dist/ 2,708 files, 69,383,165 bytes, no file of 50 MB or more. (The merge alone, ae37929e:
  the same list 136 files, 2,394 passed, 0 failed; build exit 0.)
- Before each push, the lords' folder whole with engine-math and no-clock, in the copy: the merge 719
  passed, 0 failed; with the new test 720 passed, 0 failed.
- R6 with the real rider under the body: 2,592 asks (272 of them held at the ring's wall; the lord's middle
  is asked once a bearing): the shove names no way at 0; no axis with room at 0.
- A fault put in archon.ts in the copy, the later pair counted as marks on the first beat (l.719 "so it does
  not close floor on the first beat"): 2 tests red, the two of rev 8 and rev 9 and no other (35 passed).
  A second, no axis ever fits: 6 red.
- On main's data (DV20 is in it) the gates' sound lines are keyed by a number and are said: lines asked and
  said, land 5: 31 of 31; land 6: 31 of 31; land 7: 33 of 33; land 8: 33 of 33; 0 lines no event can say; 0
  waiting. Still not asked: D006 for the three lords who call no helper.
- The rides (seed 20261203): LA5.10 152, LA6.10 138, LA7.10 154, LA8.10 184 locks, as rev 6; the knight
  over the body at a lock 0 in all four. M9: 28 with a ground mark, 2 without. The march: as rev 6.

### PICKS

- None new.

### NOT DONE

1. `Hazard.liveAt` per mark: ruled OFF by the lead. The lord's own step onto the knight: with the manager
   (my five lines of 8:17 AM MT). R6's grown footprint of 0.94 L: UNKNOWN by the plan (l.720). The measures
   by place wait for names.

### QUESTIONS

- None.

## LORDS 5 TO 8 rev 8, Dec 3, 2026, 8:23 AM MT: R6 brought to "no axis has room" (the lead's ask of 8:15 AM MT)

Holds rev 7 (42036d47), main 7fcf9876 and the first lords' agent's frame at f645beea, as rev 7. `src/data/
MANIFEST.json` not moved by me. The rev is the commit that lays this report on the branch; the code under it
is 17afc30c. No file under src/ moved: one test more in `tests/sim/boss/lords/archon-cards.test.ts`.

### MANAGER

- The lord's own step onto the knight went to the lead for him at 8:17 AM MT (five lines, my pick: build
  nothing). MEASURED for it by a throwaway of mine, not on the branch: on the fixture of rule 8 (b) all 96
  of land 6 fall in the strike of A1 Furnace Lance (the Ashen Monarch's charge, game-plan/ENEMIES-lords.md
  l.475, l.477; his body went up to 0.139 L on such a tick) and the one of land 8 in the strike of R1
  Justiciar Point (the Dawn Archon's step, l.664; 0.024 L).

### What it holds

- R6 First Light, the test owed (game-plan/ENEMIES-lords.md l.719 "the one nearest the bearing ... that
  still passes the room-to-answer check"): the card asked by hand at 432 places of the ring and 5 lengths of
  tell, in phase III. Held at every ask: where an axis has room both of the later pair are laid as previews;
  where none has, no later pair is laid. Held: at the card's named tell an axis has room at every place;
  no axis has room only with the knight's circle over the lord's own body and a tell shorter than the
  card's. Then, by the test's hand, a mark kept over the whole floor at the named tell, clear of his body:
  the card's word to the frame is "no way", the first pair alone is laid on the axis nearest the rider, no
  preview stands, and the frame's own check says no too.
- Can a fight bring R6 there? Not shown either way, so the test is the answer. What is MEASURED: with the
  stub rider (no shove of its own; the contract's moveRound stands for it in the frame's check) the named
  tell left an axis with room at all 432 places, 7 of them under his body. With the real rider the frame
  asks his shove for the way out of the body first (addendum 008, rule 3); a shove that names no way, or one
  longer than the tell, would leave no axis with room. Whether the rider's shove ever answers so in his ring
  is UNKNOWN to me (it is the rider's).

### MEASURED (8:18 to 8:23 AM MT by this sandbox's clock)

- NO whole `npm test` (the lead's word of 7:30 AM MT). On the tree of 17afc30c: `node tools/plan-values.mjs
  --check` exit 0; `tsc --noEmit` 0 errors; `npx vitest run tests/sim/boss tests/engine-math.test.ts
  tests/no-clock.test.ts tests/data/modules.test.ts tests/tools`: 126 files passed, 0 failed; 2,212 tests:
  2,184 passed, 0 failed, 10 skipped, 18 todo; exit 0. `npm run build` exit 0: dist/ 2,536 files,
  67,974,752 bytes, no file of 50 MB or more.
- R6 asked by hand, 2,160 asks: no axis with room at 4, all four with the knight's circle over the lord's
  body (0.29 to 0.67 L from its middle; the body's radius 0.72 L, the knight's 0.36 L) at the shortest tell
  tried, 18 ticks of 114 (the read time alone: the test's hand, no tell of the game); at the named tell 0 of
  432.
- The fault of rev 7 that no test caught (the later pair laid though no axis has room) is red now: 1 test
  of archon-cards (35 passed, 1 failed). A second fault, the later pair never laid: 5 tests red.
- Before the push, the lords' folder whole with engine-math and no-clock, in the copy: 718 passed, 0 failed.

### PICKS

- None new.

### NOT DONE

1. R6 at "no axis has room" with the real rider's shove (above): not built; it waits for a shove that can
   answer "no way" in a ring, if there is one.
2. `Hazard.liveAt` per mark: ruled OFF by the lead. The lord's own step onto the knight: with the manager.
   R6's grown footprint of 0.94 L: UNKNOWN by the plan (l.720). The measures by place wait for names.

### QUESTIONS

- None.

## LORDS 5 TO 8 rev 7, Dec 3, 2026, 8:16 AM MT: R6's later pair is the contract's preview, on the card's own list

Holds main 7fcf9876 (as rev 6; not 717d0290: main is merged after T30 LANDED, the lead's word of 8:01 AM MT)
and the first lords' agent's frame at f645beea (LORD PREVIEW, its mail of 8:08 AM MT; merged at c2a03b6c).
Not held: agent/lords-reset 614ad8d1 (the first agent's word: not to be merged). `src/data/MANIFEST.json`
not moved by me. The rev is the commit that lays this report on the branch; the code is under it.

### MANAGER

- Nothing new for him.

### What it holds

- R6 First Light's later pair (`src/sim/boss/lords/archon.ts`; game-plan/ENEMIES-lords.md l.717 to l.726):
  no prop of kind 'preview' any more. In the tell the card lays the later pair by the frame's `lay`, on its
  own list, each a hazard in its tell with `mark.preview` true (src/sim/contract/types.ts, `HazardMark`:
  "shown as an outline only and cannot hurt yet"), `tellAt` the tick the first pair has struck, `liveAt` the
  handover's end. On the tick the first pair has struck the card deletes the key ("its owner clears the key
  when the fill starts"). The frame does the rest (f645beea, my patch taken as sent): its way-out check
  leaves a preview out ("so it does not close floor on the first beat", l.719), and its beats say `preview`
  when the outline is first seen and `tell` when the key goes. No card of mine says either event itself.
  Gone with it: the constant `PREVIEW`, the lord's `tend`, the second `lay` in the strike.
  PICK (l.720 "Four Cone marks in two opposite pairs"): the mark's kind is the contract's `cone`.
- `tests/sim/boss/lords/archon-cards.test.ts`, R6's six tests rewritten for it: the two previews at the
  tell's first tick (kind, shape, `from`, `tellAt`, `liveAt`), the beat `preview` once a mark on that tick
  and `tell` at `tellAt`, the key gone and not false, the later pair on the quarter axes, one hit only (the
  later pair, a preview still, ends with the first pair's fellows and never fills), his death in the tell
  ends 4 marks and says each end.

### MEASURED (8:07 to 8:15 AM MT by this sandbox's clock)

- NO whole `npm test` (the lead's word of 7:30 AM MT). On the tree of 8e82e214: `node tools/plan-values.mjs
  --check` exit 0; `tsc --noEmit` 0 errors; `npx vitest run tests/sim/boss tests/engine-math.test.ts
  tests/no-clock.test.ts tests/data/modules.test.ts tests/tools`: 126 files passed, 0 failed; 2,211 tests:
  2,183 passed, 0 failed, 10 skipped, 18 todo; exit 0 (tests/sim/boss/lords is 46 files of them). `npm run
  build` exit 0: dist/ 2,536 files, 67,974,752 bytes, no file of 50 MB or more. After it one test's title
  was reworded (no line of its body): tsc 0, archon-cards 35 passed.
- Before the push, the lords' folder whole with engine-math and no-clock, in the copy: 717 passed, 0 failed
  (the first agent's beats.test.ts and preview.test.ts among them: the test that be0d700a made red is green).
- 13 faults put in archon.ts in the copy, one at a time, run against archon-cards, archon-fight, beats,
  m9-late and the ride of LA8.10; 12 red, 1 NOT caught:
  red: the mark no preview (4 tests); the key never cleared (2); no `tellAt` (1); `tellAt` a tick late (1);
  the later pair live with the first (1); live a tick early (1); on the first pair's axes (2); its part not
  'second' (4, M9 among them); the mark's `from` the strike (1); the mark a ring (1); the key set false, not
  deleted (1); one of the pair only (6).
  NOT caught: the later pair laid though no axis has room for the first beat. No test of mine reaches that
  case with R6 (the frame takes the fallback and ends the card's marks then; whether a fight ever comes to
  it is UNKNOWN).
- The ride of LA8.10 (seed 20261203): 184 locks, as before; the knight over the body at a lock 0. M9: 28
  with a ground mark, 2 without, as the plan. The sound rows of land 8: 31 of 31 asked and said; of the 170
  rows D none asks the beat `preview` (recovery 1, strike 99, tell 55): the event is said and no row hears it.
- The trial's neighbours, 8:02 to 8:04 AM MT, in the copy: rev 6's tree with DV20 08bb3421 and LORD RESET
  614ad8d1 laid on by patch (each its diff from its merge base): tsc 0 errors; the lords' folder with
  engine-math and no-clock 711 passed, 0 failed. With DV20's sound triggers the gates' lines are keyed by a
  number and are said: lines asked and said, lands 5 to 8: 31 of 31, 31 of 31, 33 of 33, 33 of 33; 0 lines
  no event can say. (LORD RESET without DV20's view is red: `LordFight.reset` is not there.) Not measured
  with this rev's preview on top.

### PICKS

- 1 new: the preview mark's kind `cone` (l.720), in src/sim/boss/lords/archon.ts. The pick of rev 4 that
  stood a prop for the preview is gone with the prop.

### NOT DONE

1. `Hazard.liveAt` per mark: ruled OFF by the lead (6:26 AM MT). Not built.
2. The lord's own step onto the knight (land 6: 96, land 8: 1 on the fixture of rule 8 (b)): with the
   manager through the lead; nothing built on it.
3. R6's grown footprint of 0.94 L: UNKNOWN by the plan (l.720). The measures by place wait for names. The
   soft shove is the rider's.
4. A test that brings R6 to "no axis has room" (the fault not caught above).

### QUESTIONS

- None.

## LORDS 5 TO 8 rev 6, Dec 3, 2026, 7:59 AM MT: the march's step asked of the four lords; R6's preview still waits for the frame

Holds main 7fcf9876 (as rev 5) and the first lords' agent's frame at 95e9b783 (LORD MARCH, the lead's mail of
7:50 AM MT names it; merged at 63cbe78a). `src/data/MANIFEST.json` not moved by me. The rev is the commit
that lays this report on the branch; the code under it is 60aadaf1. No file under src/ differs from rev 5
but by the merge: this rev's own work is two test files.

### MANAGER

- Nothing new for him.

### What it holds

- The march's four sound rows of lands 5 to 8 are asked (`sound-rows-late.test.ts`, copied again from the
  first agent's file of 95e9b783, word for word but the lands): D081, D102, D122, D143 wait no more; the
  list of rows that wait is empty.
- `march-late.test.ts`, new, 14 tests: the first agent's march.test.ts copied word for word but the lands
  (the march is the frame's: the walk in, the walk up, a reset through a break; no card of mine marches and
  none of my four lords floats, game-plan/ENEMIES-lords.md l.376, l.465, l.554, l.654).
  PICK (the package's list of my test files names no such file; game-plan/ENEMIES-lords.md l.840 is the line
  it asks): a file of my own beside the first agent's, as m9-late and sound-rows-late are.
- The merge of 95e9b783 brought the first agent's edits of six of my test files (archon-fight,
  monarch-cards, monarch-fight, queen-cards, queen-fight, sovereign-fight: the contract's `AnyShape` in a
  type, 4 to 6 lines each). Taken as they came; no line of mine on top.

### MEASURED (7:52 to 7:58 AM MT by this sandbox's clock)

- NO whole `npm test` (the lead's word of 7:30 AM MT). On the tree of 60aadaf1: `node tools/plan-values.mjs
  --check` exit 0; `tsc --noEmit` 0 errors; `npx vitest run tests/sim/boss tests/engine-math.test.ts
  tests/no-clock.test.ts tests/data/modules.test.ts tests/tools`: 125 files passed, 0 failed; 2,204 tests:
  2,176 passed, 0 failed, 10 skipped, 18 todo; exit 0 (tests/sim/boss/lords is 45 files of them). `npm run
  build` exit 0: dist/ 2,536 files, 67,974,752 bytes, no file of 50 MB or more.
- Before the push, the lords' folder whole with engine-math and no-clock, in the copy: 710 tests passed, 0
  failed (the lesson of be0d700a).
- The sound rows, lines asked and said: land 5: 29 of 29 (27 rows of his); land 6: 29 of 29 (26 rows); land
  7: 31 of 31 (27 rows); land 8: 31 of 31 (27 rows); 0 waiting. Still not said and not asked: a gate's line
  keyed by a word, 2 a lord (D083, D084; D104, D105; D124, D125; D145, D146: the data's to mend); D006 for
  the three lords who call no helper.
- The march: every lord says 3 steps on his walk in. The walk up, the rider held across the ring, phase I:
  land 6: 3 walks up, 9 steps; land 7: 3 walks up, 9 steps; a step every 30 ticks at Walk. Lands 5 and 8: 0
  walks up, 0 steps: the walk-up half of the test is asked of nothing there. Measured beside it, a whole
  fight to the death with the rider held so (a throwaway of mine, not on the branch): the Dawn Archon walked
  up on no tick of any phase; the Ashen Monarch on 648 ticks of phase I and 504 of phase II (27 and 21
  steps); the Gloaming Queen on 720, 576 and 432 (30, 24, 18 steps). The Winter Sovereign's fight so did not
  end in 60,000 ticks (not traced; a rider held at the wall and F3's wait is my guess, UNKNOWN); with the
  rider standing where the fixture puts him he walked up on no tick of his whole fight, and the Archon on none.
- Faults put in the frame in the copy, each red, then taken out: no step on the walk in (4 tests of
  march-late and the 4 lands' sound rows red: 14 passed, 6 failed); no step on the walk up (lands 6 and 7
  red); a step one tick early (lands 6 and 7 red).
- A CORRECTION of my last entries: the rides' locks I carried from rev 3 are no longer today's. On this tree
  (seed 20261203): LA5.10 152, LA6.10 138, LA7.10 154, LA8.10 184 locks (rev 3 and 4 wrote 190 and 155 for
  lands 6 and 7); the knight over the body at a lock 0 in all four; at the ring's wall, clear of the body, at
  0, 122, 4, 0 locks. The same two counts, 138 and 154, on the tree of ea3aa7e6 (my merge of main 7fcf9876,
  before any later frame of the first agent's), in a copy: so it was main that moved them, not the march.
  Which change of main is UNKNOWN (not traced). The rides are green on both trees.
- Rule 8 (b), M9 (28 with a ground mark, 2 without) and addendum 009's counts: as rev 5, read again on this
  tree, no number moved.

### PICKS

- 1 new: the file name `march-late.test.ts` (above). The others stand as written in the entries below.

### NOT DONE

1. R6's later pair as the contract's `HazardMark.preview`: still a prop of kind 'preview' on the branch. The
   first agent's 95e9b783 does not hold the three changes my card needs (asked in my mail to it of 7:45 AM
   MT, the patch attached; no answer yet). When its rev with them is mailed: merge, lay the card, the lords'
   folder whole, the faults, a rev.
2. `Hazard.liveAt` per mark: ruled OFF by the lead (6:26 AM MT). Not built.
3. The lord's own step onto the knight (land 6: 96, land 8: 1 on the fixture of rule 8 (b)): with the
   manager through the lead (7:50 AM MT); nothing built on it.
4. R6's grown footprint of 0.94 L: UNKNOWN by the plan (l.720). The measures by place wait for names. The
   soft shove is the rider's.

### QUESTIONS

- None.

## LORDS 5 TO 8 rev 5, Dec 3, 2026, 7:48 AM MT: rule 8 (b) copied again, the sound rows of lands 5 to 8; R6's preview and the march's step wait for the frame

Holds main 7fcf9876 (T29 LANDED, merged at ea3aa7e6) and the first lords' agent's frame at 36d8642b (LORD
SOUND 1, its M9 for lands 1 to 4; merged at 1709cd4d). `src/data/MANIFEST.json` not moved by me. The rev is
the commit that lays this report on the branch; the code under it is 302b1b65. No file under src/ differs
from rev 4 but by the two merges: this rev's own work is two test files.

### MANAGER

- Nothing new for him.

### What it holds

- Addendum 008, rule 8 (b), for lands 5 to 8 (`over-ride-late.test.ts`): the first agent's rewrite (its
  mail of 6:29 AM MT, agent/lords 36d8642b) copied word for word but the lands. The two holes it found in its
  own were in my copy too: with B INSIDE on main the knight is over the body at no lock, so "ridden and not
  hit" was asked of nothing, and the knight died early and a dead knight takes no hit. Now his health is made
  whole by the test's hand after every tick, and how he comes over the body is counted: by his own step, in
  the grace of a hit, at the ring's wall, by the lord's step. Asked: his own step never takes him into the
  body, and his step is cut at the rim.
- The sound rows of lands 5 to 8 (`sound-rows-late.test.ts`, new, 6 tests): the first agent's
  sound-rows.test.ts copied word for word but the lands (it left them to me, the same mail). Each lord is
  ridden from his warning to his death, and every line of every row D of his in the data's sound triggers
  (game-plan/SOUND.md, section 6.7) is asked of the events he sent.
- R6's later pair as the contract's preview: BUILT, NOT ON THE BRANCH. See NOT DONE, 1.

### MEASURED (7:41 to 7:47 AM MT by this sandbox's clock)

- NO whole `npm test` (the lead's word of 7:30 AM MT: mine to choose; the trial is the judge). On the tree of
  302b1b65: `node tools/plan-values.mjs --check` exit 0; `tsc --noEmit` 0 errors; `npx vitest run
  tests/sim/boss tests/engine-math.test.ts tests/no-clock.test.ts tests/data/modules.test.ts tests/tools`:
  122 files passed, 0 failed; 2,168 tests: 2,140 passed, 0 failed, 10 skipped, 18 todo; exit 0 (tests/sim/boss/lords is 42 files of them). `npm run build` exit 0: dist/ 2,536 files, 67,974,752 bytes, no file of 50 MB or more.
- Rule 8 (b) on the fixture, a rider who steers at the lord's middle for 54,000 ticks, phase I, B INSIDE on,
  his health made whole by the test's hand:

  | Land | Locks, all told a card | Over the body at a lock | Hits taken steering so | Felled without the hand at tick | Came over the body: own step, grace, wall, lord's step | Ticks over it, longest run | Step cut at the rim, ticks |
  |---|---|---|---|---|---|---|---|
  | 5 | 285 | 0 | 191 | 874 | 0, 191, 0, 0 | 12,415, 65 | 41,349 |
  | 6 | 287 | 0 | 287 | 488 | 0, 287, 0, 96 | 14,239, 65 | 36,357 |
  | 7 | 311 | 0 | 208 | 831 | 0, 208, 0, 0 | 13,482, 65 | 40,274 |
  | 8 | 286 | 0 | 216 | 897 | 0, 215, 0, 1 | 14,028, 66 | 39,713 |

  So with B INSIDE no lock found him over the body, and no lock was ridden by the check's way: the half of
  rule 8 (b) that asks "ridden and not hit" is still asked of nothing on this fixture (the first agent's
  finding for lands 1 to 4, the same here). What the lines add: the Ashen Monarch's own step set him on the
  knight 96 times and the Dawn Archon's once (a run of the body in a strike toward a knight who presses at
  it); the other two never. No test asks a number of that; it is logged.
- The sound rows: lines asked and said, land 5: 28 of 28 (27 rows of his); land 6: 28 of 28 (26 rows); land
  7: 30 of 30 (27 rows; 1 call, 2 helpers removed and said); land 8: 30 of 30 (27 rows). Not said and not
  asked, the same three kinds as in lands 1 to 4: a gate's line keyed by a word and not a number, 2 a lord
  (D083, D084; D104, D105; D124, D125; D145, D146: the data's to mend); the march's `step`, 1 a lord (D081,
  D102, D122, D143: waits for the frame); D006 for the three lords who call no helper. Of the 170 rows D no
  line asks the beat `preview` (recovery 1, strike 99, tell 55).
- R6's preview, in a copy outside git (7:43 AM MT): the frame's 36d8642b with the three changes I ask of it
  and my card on them: tests/sim/boss/lords with engine-math and no-clock 669 passed, 0 failed; LA8.10's
  ride 184 locks, as rev 4; M9 28 with a ground mark, 2 without, as rev 4. 11 faults by hand on the first
  form of the card (off the card's list), each red; that form is the one I took back (below).
- The rides and M9 on the branch are rev 4's, number for number (no file of src/ changed).

### PICKS (1 new)

1. `sound-rows-late.test.ts` is a file name my package does not list (the first agent's mail of 6:29 AM MT:
   "its list LANDS is yours to widen for 5 to 8 in a file of your own").

### NOT DONE

1. R6's later pair as the contract's `HazardMark.preview` (the lead's mail of 6:26 AM MT; ENEMIES-lords.md
   l.719). It needs the frame, which is the first agent's: the frame takes a card's way out from every mark
   on the card's list and says a beat for each, and its beats.test.ts asks a beat of every hazard of the
   lord in the state. I first kept the preview off the card's list (be0d700a); that left the first agent's
   beats.test.ts red on land 8 (2 tests), which I saw only after the push, in the folder's run. I took it
   back at once (52c4801e) and corrected my mail to the first agent. MY MISTAKE: I ran my own two files
   before the push and not the folder. The ask to it (my mail headed 7:45 AM MT, with a 77-line patch of its three
   files, tried in a copy, committed nowhere): `answerable` leaves out a laid mark with `mark.preview`;
   beats.ts says `preview` when such a mark is first shown and `tell` when its key goes; beats.test.ts reads
   the same. My card for it waits as a patch (all four sectors laid by `lay`, `mark` and `tellAt` on the
   later pair, the key cleared when the first pair has struck). Until its rev the later pair is a prop of
   kind `preview`, as in rev 4.
2. The march's `step` (ENEMIES-lords.md l.840; `settingNumber('lord_march_step_L')`, on main with T29). In
   lands 5 to 8 the only march is the frame's `walk`: no card of mine marches (R1, G7 and A1 move the body in
   a strike), and none of my four lords is a floating body by the plan's words (l.376, l.465, l.554, l.654).
   Asked of the first agent (my mail headed 7:41 AM MT): the `bossBeat` `step` on each weight transfer in `walk`. Nothing
   of it is mine to build; the four rows above wait for it.
3. A mark's own live tick: ruled off by the lead (6:26 AM MT). Not built.
4. R6's 0.94 L grown footprint: UNKNOWN by the plan until it is drawn (l.720).

## LORDS 5 TO 8 rev 4, Dec 3, 2026, 6:25 AM MT: G7's curve by name, M9 for the 30 cards, the Queen's helpers from the data

Holds main b636686e (T28 LANDED, merged at 484b7cc8) and the first lords' agent's frame at ced69a7d (LORD
BEATS mended 49b3933c, LORD DATA 1; merged at b959ae97). `src/data/MANIFEST.json` not moved by me. The rev
is the commit that lays this report on the branch; the code under it is 8f158843 and the M9 file's words.
It also holds what the entry below this one tells (the Queen's figures in `shown`, the number in `keep`).

### MANAGER

- Nothing new for him. G7's curve is now the plan's own (ENEMIES-animation.md l.49, the curve between keys);
  the reading that it is one ease from the second key to the fourth is the one the lead passed on at 5:40 AM MT.

### What it holds

- G7 Silver Footfall (`queen.ts`): her step goes by the plan's curve between keys, its two handles read by
  name from the data's view of the plan's words (`proseNumber('tell_key_curve_x1')` and its three fellows,
  DV17 row R23, on main with T28) through `curveOf` (late.ts). The stand-in cubic of rev 2 is gone; no
  STAND-IN is left in my files. Her step ends on the fourth key of five, so it is not l.49's other curve
  ("the travel into the last key").
- The test of it reads the curve a second way (`queen-cards.test.ts`, G7): the handles from the plan's own
  line of ENEMIES-animation.md, the curve walked point by point, her place held against it tick by tick.
- M9 (`tests/sim/boss/lords/m9-late.test.ts`, new, 31 tests): every card of the four lords played in his own
  fight (one fight a land, the bodiless rider within reach, two loops a phase, through the gates); one test
  a card titled `M9: <the plan's heading>`; the plan's side is the data's attack cards
  (`attackCard('lords', heading).groundMark`), held row by row against the gate's list
  (pipeline/GROUND-MARKS.tsv); one printed line, as the tools agent's mail of 6:19 AM MT asks it:
  "M9: the lords of lands 5 to 8 (the four names; their cards F1 ... R8): with a ground mark 28 (the plan's
  28), without 2 (the plan's 2)". It counts my 30 rows and no other.
- The Queen's helpers (`queen.ts`): from the data's view of her fight (`lordHelpers`, the first agent's LORD
  DATA 1); her own pattern over the Helpers line and her search of the catalogue by a plural's stem are gone.

### MEASURED (6:13 to 6:22 AM MT by this sandbox's clock)

- NO whole `npm test`, by the lead's word of 5:40 AM MT (none beside a trial; focused folders). On the tree of
  8f158843 with main b636686e in it: `node tools/plan-values.mjs --check` exit 0; `tsc --noEmit` 0 errors;
  `npx vitest run tests/sim/boss tests/engine-math.test.ts tests/no-clock.test.ts tests/data/modules.test.ts
  tests/tools`: 112 files passed, 0 failed; 2,057 tests: 2,028 passed, 0 failed, 10 skipped, 19 todo; exit 0
  (of them tests/sim/boss/lords: 38 files, 611 tests). `npm run build` exit 0: dist/ 703 files, 23,543,055
  bytes. After it only words of a comment in m9-late.test.ts changed (that file again: 31 passed; tsc 0).
- M9: all 30 cards reach a strike with the rider held in reach alone; 28 lay their marks in the tell before
  they hurt (every mark of a phase's first loop came to hurt), F3 and G4 lay none; where the plan's words
  count every mark of a card (17 cards), every play laid that many.
- FAULTS BY HAND, each turned a test red: G7's curve 4 (the plain cubic again; the curve into the last key;
  the handles swapped; an even pace); M9 7 (F2 a ring fewer; A1 no cone; every mark already hurting; F3 lays
  a mark; R6 no later pair; G1 no mark; R2 a ray more); the Queen's helpers 2 (another land's; none).
- The rides, seed 20261203, as rev 3: locks LA5.10 152, LA6.10 190, LA7.10 155, LA8.10 184; the knight's
  circle over the lord's body at 0 of them; addendum 009 rule 8's lines as in rev 3, number for number.
- The seam of the data in my files, calls of `measure(card, field, unit, nth)` (a measure read by its place):
  sovereign.ts 40, monarch.ts 46, queen.ts 24, archon.ts 27. Each waits for its measure's name, as the first
  agent's (work/reports/lords_builder.md, "The measures asked").

### PICKS (4 new)

1. `queen.ts`, G7: the curve is the plan's between keys, not the one into the last key (ENEMIES-animation.md
   l.49; ENEMIES-lords.md l.632 "between the second and fourth keys").
2. `m9-late.test.ts`: a ground mark is a hazard of the lord first seen in its tell that is no neutral cue, as
   the enemies' M9 reads it (kit/07-QUALITY-BAR.md l.41).
3. `m9-late.test.ts`: "that mark" is held by its count, not by its form (the same line): the plan's terms are
   families of looks and the lords lay geometry.
4. `m9-late.test.ts` is a file name my package does not list (the lead's mail of 6:11 AM MT: "every mark of
   your set played by a test the gate counts").

### NOT DONE

- A mark's own live tick (`Hazard.liveAt` of a later beat or a far part): waits for the lead's ruling, asked
  by the first lords' agent at 5:25 AM MT.
- R6's later pair as the contract's `HazardMark.preview`: the lords' frame lays no `mark` on a hazard; it is
  shown as a prop of kind `preview`.
- The march's `step` and DV18's `lord_march_step_L` (not on main): the frame's, the first agent's.
- M9 of the lords of lands 1 to 4 (25 rows of the list): the first agent's; I mailed it how mine is made.
- UNKNOWN by the plan, as before: R6's 0.94 L grown footprint.

### QUESTIONS

- None new. Rev 3's two stand as built (the lead, 5:40 AM MT).

## After rev 3, on the branch and not mailed as a rev yet (Dec 3, 2026, 5:28 AM MT): f5f6197c

Holds main 4d7e88cd and the first lords' agent's frame at a5103d90 (LORD BEATS d47708a8: the frame says
`attackBeat` and `hazardEnded` for all eight lords, no card of mine says them; LORD 009 2: `Lord.shown`,
`LordOwn.keep`, both asked by me at 5:10 AM MT). `src/data/MANIFEST.json` not moved by me.

- `queen.ts`: `fight.figures` is written in the lord's `shown` alone (where the frame writes what the fight
  says of itself), so it is true on the tick of a gate, a Rise again and her death: rev 3's PICK 7 (the
  one-tick lag) is gone. The fight's figure number is kept in the bag's `keep`: rev 3's cast (PICK 6) is
  gone; a copy of a dropped placement still takes a number.
- Tests, `queen-cards.test.ts`: the gate's and the death's now ask the figures gone on that very tick; 2
  new (a Rise again while copies stand; a placement with copies given to the fallback, by a tell cut to a
  tick by the test's hand: never shown, said or folded, and the numbers three and four do not come again).
  7 faults made by hand, each turned a test red (no `shown`; the word of the end from the placement on;
  the number not kept; appear said at the placement; G6 said as a fold; no word of the end; appear unsaid).
- MEASURED: `tsc --noEmit` 0 errors; tests/sim/boss/lords 36 files, 547 passed, 0 failed (5:27 AM MT). NO
  whole `npm test` on this tip: the next one is on the rev I mail (G7's curve, when T27 lands).
- STATED by the first lords' agent (its mail of 5:25 AM MT), not built by me: a mark's `Hazard.liveAt` is
  the tick its card's strike begins, and of my lords' marks that went live, 35 of 63 (land 5), 17 of 47,
  7 of 29 and 30 of 67 did so later (a second beat, a far part). The scene fills a tell's mark up to
  `liveAt` (src/scenes/level/model.ts l.938). It has put the question to the lead; if he rules for it,
  each card of mine lays each mark with its own live tick.

## LORDS 5 TO 8 rev 3, Dec 3, 2026: the lords of lands 5 to 8 on CONTRACT 3 (the row "J, boss, and the lords")

Holds main 4d7e88cd (T26 LANDED) and the first lords' agent's frame at 49043003 (LORD 009 1 4972807e, the
lords on CONTRACT 3: `moment`, the card's `told`, `sinkProps`, `LordProp.sinks`). `src/data/MANIFEST.json`
not moved by me. The rev is b368bf33 (the code) with this report laid on it.

### MANAGER

- Nothing new for him in this rev. One reading that is the lead's to pass on or not: G7's step lies across
  two gaps of keys (the second to the third, the third to the fourth); I ease once over both (l.632 "Ease
  movement between the second and fourth keys over the actual marked distance"), not once a gap with a
  rest at the third key (QUESTION 1).

### What the rev holds

My part of the row in src/sim/contract/README.md, "What each owner fills" (the frame's part, the fight's
`phase`, `phases`, `role`, `pose`, `ring.gate`, `lordPhase`, `lordKilled`, `ringFell` and the frame's own
moments, is the first lords' agent's and stands for all eight lords since its LORD 009 1):

- `sovereign.ts`, F3 Glacier Draws In, the warned rim (B13): `ring.next = { r, from }` from the tell's first
  tick, `from` the strike's first tick; `at` is written on the tick the wall stands on the new rim, and
  `ringChanged { fight, r }` is sent on that tick, once. A rider inside: all on the strike's first tick. A
  rider outside: `at` stays unwritten and nothing is sent for as long as he is outside (the wait); both
  come on the tick he stands inside. `ring.next` is taken off with the card's end. The moments (V3):
  `rimWarned` at the tell (none when the ring is already drawn in), `rimRises` on the strike's first tick.
- `sovereign.ts`, the wall that comes in with no card (F3 cut short by a gate or a Rise again, or never
  told): `ring.next` stands until the wall has come in; slabs that had not risen when the card was cut
  rise on the tick the wall begins to move, with `rimRises` (the sound's row pairs it, D090), `from` is
  moved to that tick; `ringChanged` once on the tick the rider stands inside; `ring.next` goes a tick later.
- `queen.ts`, her copies as the fight's figures (B14): `fight.figures` holds one figure for each copy that
  stands (G2, G5, G6, G7, G8): its number (the fight's own, counted up from 1, never twice in a fight), the
  kind `copy`, her own body's name, its place, the way she looks, `since` and `until`. Written wherever a
  copy comes, goes or moves (G7's copies move with her), absent when none stands. The moments:
  `figuresAppear` by the card's `told` (so a placement the frame gave to the fallback is never shown, said
  or folded); `figuresFold` and `figureVanishes` are each copy's own word of its end (`LordProp.sinks`),
  said by the frame on the tick the copy is taken off: her card's end, a gate, a Rise again, her death.
- `queen.ts`, G7: `lordSteps` once, on the tick of the tell her step begins; none at zero distance.
- `archon.ts`, R1 Justiciar Point: `lordSteps` once, on the strike's first tick (his step is in the
  strike); none where the wall or the rider's body leaves him no step. R6 First Light: `handover` once, on
  the tick the first pair has struck and the later pair is laid.
- `late.ts`: `say(c, name)` is the frame's `moment`; `curveOf(x1, y1, x2, y2)`, a timing curve by its two
  handles as the plan writes its eases (ENEMIES-animation.md l.49), plain arithmetic by halving. No card
  reads it yet: G7's curve waits for the names of DV17 on main (NOT DONE 1).
- Tests: `sovereign-cards.test.ts` 3 new, 2 changed; `queen-cards.test.ts` 5 new for the figures and 6 for
  the curve; `archon-cards.test.ts` 2 new, 1 changed. Faults made by hand in the source, each of which
  turned a test red, 33: the Sovereign's 11 (no `rimWarned`; `rimRises` on every tick; `ringChanged` sent
  again; `at` unwritten; `next` kept after the card; `from` a tick late; no arrival, no `rimRises`, a second
  `rimRises` in the wall's move with no card; `next` never taken off; the change told while he is outside),
  the Archon's 5 (`lordSteps` late, on every tick, with no stride; `handover` late, unsaid), the Queen's 13
  (appear unsaid; no word of the end; G6 said as a fold; no picture after G7 moves, after a fold, at the
  tell, in her tend; the number starting anew; `lordSteps` on every tick, at zero distance; `facing` fixed;
  `since` a tick late; a body's name not hers), the curve's 4 (few halvings; the handles swapped on either
  axis; no refusal). One fault left every test green and its line is gone: a second writing of `at` in
  the wait (the card's end writes it on the same tick). Not put to a test: a placement with copies given
  to the fallback (STATED by the code: its copies carry no word and are swept at the fallback's tell or at
  her next tick).

### MEASURED

- The whole `npm test` on the tree of b368bf33 (5:12 to 5:22 AM MT by this sandbox's clock, while the trial
  held the machine's other core): 348 test files: 348 passed, 0 failed, 0 skipped; 4,824 tests: 4,722
  passed, 0 failed, 91 skipped, 11 todo; exit 0; `tsc --noEmit` 0 errors; `npm run build` exit 0 (dist/
  703 files, 18,557,122 bytes). tests/sim/boss/lords alone: 34 files, 509 passed, 0 failed.
- F3's wait on this tip, the same test as in rev 2 (the manager's mail BUILD-24, point 4, asks after it):
  a rider outside for 54,000 ticks, a hit of the lord's whole health on every tick: 0 damage, no step but
  F3's strike, 0 marks; he rode in on tick 54,469 and F3's recovery began on tick 54,469. The shield is
  called in `sovereign.ts`, the lord's `tend` (`if (waits !== own.shielded) shield(c, waits);`).
- Addendum 009, rule 8, on the real field's own clearing (the test's stand-in went with the frame's LORD 009
  1), 50 locks a land: LA5.10 median 1, most 3, sum 69, none 5, walk in 9 (4); LA6.10 1, 3, 72, 5, 4 (3);
  LA7.10 1, 3, 64, 5, 12 (6); LA8.10 1, 4, 75, 2, 12 (5); props with a part inside the outer edge after the
  lock: 0 on all four. The numbers of rev 2 (the stand-in) are the same.
- The rides' locks (seed 20261203): LA5.10 152, LA6.10 190, LA7.10 155, LA8.10 184; the knight over the
  lord's body at 0 in each. LA7.10 was 154 in rev 2: UNKNOWN which change moved it by one (G7's keys by
  the plan's times, 0f8938b6, came between; not measured apart).
- The Queen's figures in a fight through her three phases (3,000 ticks a phase, the rider riding round
  the middle): 39 figures in all, numbered 1 to 39; ticks on which copies came, by phase: 5, 9, 9; on every
  tick the figures were the copies standing, and a moment was said on each tick one came or went and on no
  other.
- The figures after a gate or her death while copies stand: the copies are off the bag and `figuresFold`
  is said on that tick; `fight.figures` still holds them until her next tick, one tick later (PICK 7).

### PICKS (9 new)

1. `sovereign.ts`, `arrive`: `ring.next.at` is written on the tick the wall stands on the rim and not ahead
   (types.ts, B13: "`at` is the tick ring.r reaches it, absent while a rider still outside delays it"): the
   wall follows the rider in, so the tick is not known before.
2. `sovereign.ts`: `ring.next` is taken off at the card's end, or once reached when no card is under way
   (B13 does not say how long a reached rim stays warned).
3. `sovereign.ts`, `tend`: a card cut before its slabs rose says `rimRises` on the tick the wall begins to
   come in with no card, and no `rimWarned` (l.409 "Slabs rise behind the rider after the warning"; no
   line names the cut card).
4. `queen.ts`, `showFigures`: a figure's `facing` is the way she looks (B14 names the field, no line the way).
5. `queen.ts`: the copy that goes because her health fell is `figureVanishes` (G6, l.626 "vanishes on the
   Queen's first hit"); every other leaving is `figuresFold` (l.579 "the two copies fold"), a gate, a Rise
   again and her death among them.
6. `queen.ts`, `copyAt`: the fight's last figure number is kept on the lord's bag beside the frame's fields,
   by a cast (`figureSeq`); a copy of a placement the frame dropped takes a number too, so numbers may skip.
   Asked of the first lords' agent: a field for it.
7. `queen.ts`, the lord's `tend`: after the frame's own cancel (a gate, a Rise again, her death) the figures
   follow on her next tick. Asked of the first lords' agent: a hook where the frame writes what the fight
   says of itself; with it the lag goes.
8. `queen.ts` G7 and `archon.ts` R1: `lordSteps` is said on the tick the body first moves (G7 in her tell,
   l.632; R1 in his strike, PICK l.664 of rev 1), and not where it has no way to go.
9. `archon.ts` R6: `handover` is said on the tick the handover begins (l.722 "a harmless ... handover").

### NOT DONE

1. G7's curve by the plan's names: `curveOf` is built and tested; the four names (`tell_key_curve_x1` to
   `_y2`, row R23) are DV17's, which is in t27 and not on main. Until then the STAND-IN of rev 2 stands
   (the plain cubic). One line to change when T27 lands, and the test's own curve with it.
2. `attackBeat` for the lords' marks: the frame's (the first lords' agent's next rev, in `lay` and the
   frame's steps). Told to it: every hazard of lands 5 to 8 goes through `lay`; one is laid in the strike
   and not the tell (R6's later pair, at the handover).
3. R6's later pair shown as the contract's `HazardMark.preview`: the lords' frame lays no `mark` on a
   hazard today; the pair is shown as a prop of the kind `preview` in the lords' view through the first
   beat and is laid as a hazard at the handover (rev 1). UNKNOWN which of the two the scene reads.
4. Carried: R6's grown footprint of 0.94 L (UNKNOWN by the plan); no view of a measure read by its place
   (DV15); the soft shove (the rider's, addendum 008); the march's `step` (the frame's).

### QUESTIONS

1. G7's step across the third key: one ease from the second key to the fourth, or one a gap with a rest
   at the third? My pick, built: one ease (l.632).
2. A reached rim: does `ring.next` stay on the ring after the wall stands on it? My pick, built: no, it is
   taken off at the card's end (PICK 2).

## LORDS 5 TO 8 rev 2, Dec 3, 2026: the manager's rulings (F3's wait, G7's eased step), addendum 009 on LA5.10 to LA8.10, R3's fall and R4's diagonal

Holds main 1f6cef35 (T23) and the first lords' agent's frame at 74798b59 (LORD 009 84a844e and, after it, the
card's own shield: `LordOwn.shielded`, `shield(c, on)`). `src/data/MANIFEST.json` not moved by me.

### MANAGER

- F3's wait (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 3), the line owed, MEASURED: a rider who stays outside the wall drawn in for 54,000 ticks (as many as a lord's level is long) while a hit of the lord's whole health comes on every tick by the game's own door: the lord took 0 damage, told nothing (no step but F3's strike) and laid 0 marks; the rider rode in on tick 54,469 and F3's recovery began on tick 54,469, the same tick.
- F3, "inside" (PICK, the ruling leaves it to me): his whole circle inside the new rim. The wall stands at his outer edge while he is outside, so a rider whose pivot alone has crossed still waits (MEASURED by the test).
- G7's heel (the same mail, point 7), the line owed: in the build nothing stops her short of the locked disk. The wall and the locked rider's own body are counted before the disk is locked, a tell holds no stun, and a rider who rides into her path after the lock does not stop her (MEASURED: a rider put on the middle of her path after the lock, her heel 0.000000 L from the disk's middle through the whole strike; her body passes over his, and the soft shove that parts the two is l.28's and addendum 008's, not this card's). The one way she ends short is a Rise again (or her death) in the step: the card ends, the disk goes with it and hurts no one, and she stands where it caught her (MEASURED by the test).
- A finding: at their own named tells in his own ring, R3's first axis and R4's gate-aligned layout are legal at every place asked (432 places), so neither R3's fall to another axis nor R4's diagonal layout ever comes up in the Dawn Archon's fight; both come up only at tells shortened by the test's hand (R3: the other axis of the kind 261 times, an axis of the other kind 98, none with room 40; R4: the diagonal layout 20 times, no layout with room 868; 432 places, 5 lengths of tell).

### What the rev holds

- `sovereign.ts`, F3 Glacier Draws In: HIS RULING, not a pick. One switch, `F3_WAIT_SHIELDS`, on. From the
  end of the strike's own named time, for as long as the rider is outside the wall drawn in, the frame's
  shield for a card is on: no hit deals (the game's own door and the frame's), nothing targets him, the HUD's
  view says shield, he lays no mark and tells nothing, and the sign of the rim that does not hurt stands. It
  falls on the tick the rider stands inside, and F3's recovery begins on that tick (rev 1 began it a tick
  later; the wait is now read in the lord's `tend`, before the frame ends a step). Through the strike's own
  time and the recovery he can be hit (l.413 "use the planted staff as a chance to hit"). A Rise again in
  the wait: the frame drops the shield, he rests hittable, F3 is not replayed. Nothing is built for l.411's
  "harmless rim reset" (the ruling: defined nowhere). Off: he waits as long and can be hit while he waits.
- `queen.ts`, G7 Silver Footfall: HIS RULING. Her step between the two keys is one ease in and out over the
  marked distance (from rest, fastest midway, to rest on the disk's middle); the disk is locked on the
  tell's first tick at the actual endpoint, before she moves, and never moves after.
  - STAND-IN, two things the rules cannot read by name today: the keys' times and the curve.
    game-plan/ENEMIES-animation.md l.47 to l.48 put the last key at a share of the tell and the others evenly
    before it; l.49 names the curve between keys. `src/data` holds neither (the last key's share is in
    `src/world/bodies/plan-lines.json` alone, which the rules may not import). Until the data names them the
    keys stand evenly through the whole tell and the curve is the plain cubic that starts and ends at rest.
  - A correction: LORD 7 rev 1's pick 9 said "no line names a key's time". Wrong: ENEMIES-animation.md l.47
    to l.48 do. I had not read that file for the rules.
- Tests: `sovereign-cards.test.ts` (F3's wait: 5 new, 1 changed), `queen-cards.test.ts` (G7: 2 new, 1
  changed), `archon-cards.test.ts` (R3's fall, R4's diagonal: 2 new), `over-ride-late.test.ts` (new: the
  first lords' agent's over-ride.test.ts word for word, for lands 5 to 8). Faults made by hand in the
  source, each of which turned a test red: the switch off; the wait not ended on the tick the rider stands
  inside; an even pace; R3's order; R4's lead pair; the first placement always taken. Not put to a fault:
  G7's test of the lock and the two tests of a Rise again.

### MEASURED

- The whole `npm test` on this tree: 270 test files: 269 passed, 0 failed, 1 skipped; 3,683 tests: 3,640 passed, 0 failed, 43 skipped; exit 0; `tsc --noEmit` 0 errors; `npm run build` exit 0 (3:58 to 4:05 AM MT, on the tree of 63f39a42, by
  this sandbox's clock).
- Addendum 009 on LA5.10 to LA8.10 (the frame's test in `rideSuite`, 50 locks a land; THE TEST'S STAND-IN
  for B 009 round the real field, as the log line says; rule 2 and rule 8 pass on all four; props with a
  part inside the outer edge after the lock: 0 on all four):
  - LA5.10: cleared at a lock median 1, most 3, sum 69; locks that cleared none 5; under his body on the
    walk in 9 (4 whole outside the ring that locked).
  - LA6.10: median 1, most 3, sum 72; none 5; walk in 4 (3).
  - LA7.10: median 1, most 3, sum 64; none 5; walk in 12 (6).
  - LA8.10: median 1, most 4, sum 75; none 2; walk in 12 (5).
- Addendum 008 rule 7 on the rides (the frame's count, seed 20261203): LA5.10 152 locks, LA6.10 190, LA7.10
  154, LA8.10 184; the knight's circle over the lord's body at 0 of them in every ride.
- Addendum 008 rule 6 for lands 5 to 8 (`over-ride-late.test.ts`, phase I, 144 locks a land with the knight
  over the lord's body): land 5: 120 told a card with a mark, 8 a card with none in its tell, 16 took the
  harmless recovery (F1, F2, F4); land 6: 144 told (A1, A2, A4); land 7: 128 told, 16 harmless (G1, G2, G3);
  land 8: 144 told (R2, R3, R7); 0 hits on the rider who rode the check's way, in every land. Rule 8 (b), a
  rider steering at the lord's middle for 54,000 ticks: land 5: 286 locks, 109 over the body, 0 hits; land
  6: 290, 115, 0; land 7 (54,132 ticks): 296, 110, 0; land 8: 286, 113, 0.
- The rides' own seconds (four ride files side by side, 3:38 AM MT): LA5.10 4.05 s, its replay 3.82 s;
  LA6.10 5.75 / 4.98; LA7.10 4.24 / 3.52; LA8.10 4.91 / 4.59. The 120 s limit of my ride files stands as a
  PICK (the lead's mail of 3:26 AM MT); the seconds are in each file's comment.

### PICKS (2 new)

1. `sovereign.ts`, F3: "inside" is his whole circle (the ruling leaves it to me; l.411 "until the rider
   stands inside").
2. `queen.ts`, G7: the STAND-IN above (keys evenly through the tell; the plain cubic), against
   ENEMIES-animation.md l.47 to l.49, until the data names them.

### NOT DONE

- G7's keys by the plan's own times and curve: waits for a name in `src/data` (QUESTION 1).
- Carried: R6's grown footprint of 0.94 L (UNKNOWN by plan); the preview's state, box and moments wait for
  the contract (H1, V3, B14); DV15 has no view of measures read by place; the soft shove is others'.

### QUESTIONS

1. May the data name, for the rules, the last key's share of a tell (ENEMIES-animation.md l.47) and the
   curve between keys (l.49)? My pick, built: keys evenly through the tell and the plain cubic, until then.

## LORD 8 rev 1, Dec 3, 2026: the Dawn Archon (land 8, Highdawn Terrace)

### MANAGER

- Addendum 008, rule 7 (one line): the Archon's body is read as l.28 writes it and, where l.28 is silent, as addendum 008 rules 1 to 4: R1 alone moves his body (up to its named step, inside its own lane), and I stop it at the ring's wall and where his body would meet the locked rider's, so the step never sets him on the knight; I build no shove and no wayOut of my own.
- Addendum 007, rule 8, and addendum 009 (one line): his ring is built as l.27 writes it (locked on the rider at the entrance by the frame) and nothing of his moves it; his cards read the frame's lock and the frame's reader of solids, so a prop the lock clears (009 rule 2) is not there for any card of his once the first agent's LORD 009 is merged.

### What the rev holds

- `src/sim/boss/lords/archon.ts` (new): his eight cards and his `tend`; `index.ts`: one import and
  `registerLord(ARCHON_LAND, archon)`. No helpers (l.658 "Helpers: None"); no land behind his death (l.660
  "No ninth land": the frame's `lordKilled` carries his mount and `opensLand: null`).
  - The four fixed arena axes (l.719: the gate line, the line across it, the two diagonals) are one list,
    counted from the gate line clockwise; R3, R6, R7 and R8 read it. "Nearest the bearing from the arena's
    centre to the rider; a tie goes to the gate line, then clockwise; a rider on the centre is a tie between
    all four" (l.719) is one function.
  - R1 Justiciar Point: a lane from his front foot through the rider; the moving head alone hurts
    (`lord_moving_head_depth_L`); he steps his named step along the lane through the strike. Heavy.
  - R2 Divide the Terrace: four rays from the arena's middle to the wall, along and across the gate line,
    the whole cross turned by its named angle in the phase the plan names; live from the strike's second
    named time to its end. A blank quadrant counts as the way out only from its named distance outward (the
    card's own `refuge` word to the frame). Heavy.
  - R3 Procession of Blades: two strips on rim-to-rim chords beside a fixed axis, their fronts running
    opposite ways, the fronts alone hurting; a cardinal axis in Phase I, a diagonal in the phase the plan
    names ("In II use the diagonal"), the other kind only if neither of the first leaves room. Heavy. Open
    in the last slot of Phase I.
  - R4 Marble Sentence: four slabs in a checkerboard about the rider's point, drawn in along his bearing
    until the board's four outer corners stand inside the wall; gate-aligned first, then the diagonal layout;
    the first opposite pair live through its beat, nothing between the beats, the other pair through the
    second. Heavy once.
  - R5 The Three Edicts: the three sides of a triangle about the arena's middle, a vertex on the rider's
    bearing (the gate's when he stands on the middle), numbered clockwise; each side lights in its own named
    beat and ends at its vertices. Heavy. Open in the last slot of Phase II.
  - R6 First Light: the first opposite pair of sectors on the axis nearest the rider's bearing that leaves
    room, round the refuge; the later pair is a prop of kind `preview` (shown, no mark, never solid: l.719
    "`mark_state` = `preview`") until the first pair has struck, then it is laid as marks under warning
    through the handover; the fronts sweep out from the refuge; the handover is the longer of its named time
    and the longest side-step plus the read margin (in his ring the named time: the loop's seconds equal the
    table's). After a landed hit the later pair is never laid. Crushing once. The signature: open.
  - R7 Hinge Line: from the hinge nearest the rider along the cardinal nearest the way to him that leaves
    room; a front runs it at its named pace; clipped at the rim (in his own ring no line from a hinge is
    long enough to meet the wall: MEASURED by the test for all eight hinges and four ways). Hit. The plain
    fallback.
  - R8 A Terrace Apart: two opposed sectors from the inlay's circle to their named reach, on the axis chosen
    as R6's; the dotted one on the rider's side, or by the gate rule when he stands inside the hollow; both
    live through the strike; when R7 follows, the dotted one is kept live for its named time by the frame's
    `hold`, under the same one hit. Heavy once.
- Tests (mine): `archon-cards.test.ts` (29), `archon-fight.test.ts` (6: the suite every lord is put to; the
  three loops last what the table prints), `ride-la8-10.test.ts` (8: LA8.10's last ride from the lord's
  warning to victory, the mount, and no land opened).
- A rider who stays inside R8's dotted sector while it lingers leaves R7 no line with room to answer, and
  the frame waits (its harmless step) until the sector's cutoff and then lays R7 as the fallback: a probe at
  rev 1, a test of `archon-cards.test.ts` since 3:25 AM MT (30 tests now; after the rev's own run, MEASURED
  in the lords' folder alone: 29 files, 375 passed, 0 failed, 1 skipped). A rider who takes the connector, as the card's answer says, gets R7 in
  its slot while the dotted sector still stands (the test).

### MEASURED

- Before the two merges, the whole `npm test` on the tree of the Archon's commit 396b341 (LORD 7 rev 1, main 83c5599a, the Archon's files), from 3:06 to 3:14 AM MT by this sandbox's clock (466 s): 252 files passed, 3,400 tests passed, 0 failed, 34 skipped, exit 0 (`tsc --noEmit` is its second step; alone before it: exit 0); `npm run build` exit 0 after it. In that run the ride's file of LA8.10 took 9.6 s (8 tests). src/data/MANIFEST.json is main's; I did not move it.
- THE REV'S OWN RUN: the whole `npm test` on this rev's tree, which holds main fa0ae7a1 (t22, with addendum 009) and the first agent's 37c62aa, from 3:16 to 3:23 AM MT by this sandbox's clock (416 s): 259 files passed, 1 skipped, 0 failed; 3,498 tests passed, 0 failed, 43 skipped; exit 0 (`tsc --noEmit` is its second step; alone before it: exit 0); `npm run build` exit 0 after it. In that run the rides' files took 7.5 s (LA5.10), 10.2 s (LA6.10), 7.6 s (LA7.10) and 9.8 s (LA8.10).
- Merged after the Archon's commit: the first agent's FRAME MOVED 37c62aa (a place that touches its distance counts; a card's own `places`; the class from the data's attack card) and main fa0ae7a1 (t22). No card of lands 5 to 8 and no test of mine needed a change for either: the lords' folder alone on the merged tree, 29 files passed, 374 tests passed, 0 failed, 1 skipped (the skipped one is the first agent's).
- One change of mine in a lord already mailed: `queen.ts`, G2's tell is read from the data's attack card (`attackCard('lords', heading).tell_s`, DV15) in place of the Tell's first time by its place, as the first agent's mail of 3:12 AM MT says; the value is the same and G2's tests pass unchanged.
- A ride's own seconds, one test, in a run of the lords' folder alone in my working copy before the merges (366 tests, 365 passed, 0 failed, 1 skipped): LA8.10 5.16 s and 4.34 s (over vitest's own 5 s: the raised limit, pick 10, is what lets it pass); LA5.10 4.03 and 3.59; LA6.10 4.37 and 3.88; LA7.10 4.30 and 3.71.

### PICKS (10: 9 in `src/sim/boss/lords/archon.ts`, each with its plan line in the code; 1 in `tests/sim/boss/lords/ride-la8-10.test.ts`)

1. R1 (l.664): the step is taken through the strike at an even pace; what stops it is the ring's wall and the place where his body would meet the locked rider's.
2. R3 (l.686): of the two strips the one on the side of the state's growing angle runs with the axis, the other against it.
3. R3 (l.686, l.693): "the nearer" is nearer the rider's bearing from the arena's middle, as R6 names it; the phase's own kind of axis is tried first, both of it, then the other kind.
4. R4 (l.697): the board's middle is the rider's own point, drawn in along his bearing only as far as the rim asks.
5. R4 (l.697; CONTRACT 3 ask H1): a slab is the circle that stands inside its square, because the contract has no rectangle; the mark reaches no farther than the card says and falls short at the square's corners.
6. R4 (l.697): the first pair is the one that holds the first slab met from the gate line going clockwise.
7. R6 (l.722): the floor a front has swept stays live behind it until the front goes out at the wall.
8. R6 (l.722): the longest legal side-step is from the centre line of a later sector at the wall, square to its nearer edge, to half the safe gap past it.
9. R7 (l.730): the hinges are the eight points where the four fixed axes cross the inlay's circle, the radius R8 names as the inlay's (l.741).
10. The limit of one ride on the machine's clock is raised from vitest's 5 s to 120 s in `ride-la8-10.test.ts`, as in the three before it (no line of the plan; the lead's word of 2:37 AM MT). A number of the test, none of the game.

### NOT DONE

- R6's "0.94 L grown footprint" of the preview's dashes (l.720) is UNKNOWN by the plan's own word until it is drawn, and is not built: the preview stands at the later pair's own footprint.
- R6's preview is a prop until the contract has a preview state for a mark; a slab is round (H1); his moments wait for V3; a lane's ends are round (H1).
- R4's diagonal layout and R3's fall to the other kind of axis have no test of their own: no fixture of mine leaves the first choice without room and the second with it. STATED from the code, not MEASURED.
- DV15 (the lead's word of 2:53 AM MT): of my four lords' reads only the class (the first agent's `classOf`) and G2's tell come from the data's attack cards; the tells and recoveries come by name from the measures' file and every other measure by its place in the plan's words (`measure(heading, field, unit, place)`), because DV15 holds no view of them (the first agent's report, rev 7, says the same of its four). The cards' tests read the plan's own lines a second way and would fail on a place read wrong.
- "Game completion" (l.660) has no word of its own in the seam: the frame's `lordKilled` of land 8 carries `opensLand: null` (question 5).
- Addendum 009: the test on LA5.10 to LA8.10 that no part of a solid prop lies inside the outer edge after the lock waits for the first agent's rev LORD 009 (the frame's call at the lock) and B's `clearSolids`; this rev holds main 83c5599a (the addendum) and nothing of its build.
- The soft shove of his body (l.28; addendum 008): built by others with t22.

### QUESTIONS (each with my pick, built)

1. R7, where the inlay's hinges are: pick 9.
2. R4, the board's point and which pair is first: picks 4 and 6.
3. R3, nearer to what, and which strip runs which way: picks 2 and 3.
4. R6, what of a swept sector hurts behind its front: pick 7.
5. l.660 "game completion": my pick is that the frame's `lordKilled` of land 8 with `opensLand: null` is the word for it and no new event is asked; whoever shows the ending reads that.

## LORD 7 rev 1, Dec 3, 2026: the Gloaming Queen (land 7, Gloaming Glade)

### MANAGER

- Addendum 008, rule 7 (one line): the Queen's body is read as l.28 writes it and, where l.28 is silent, as addendum 008 rules 1 to 4: G7 alone moves her body (up to its named reach toward the locked rider), and I stop it at the ring's wall and where her body would meet his, so the step never sets her on him; I build no shove and no wayOut of my own, both are read when t22 lands.
- Addendum 007, rule 8 (one line): her ring is built as l.27 writes it (locked on the rider at the entrance by the frame); nothing of hers moves it.

### What the rev holds

- `src/sim/boss/lords/queen.ts` (new): her eight cards, her helpers and her `tend`; `index.ts`: one import
  and `registerLord(QUEEN_LAND, queen)`. Her copies are props of kind `copy`, never solid, never a hazard, never
  a mark (l.578 "A copy has no collision and no damage"); her `tend` folds a copy when its card is no longer
  under way, at the recovery's end, and G6's on her first hit (l.626).
  - G1 Thorn Courtesy: in its range; a fan from her front foot on the rider; a front of thorns runs out to
    its reach and the ground behind it is spent. Hit.
  - G2 Mirror Court: a line from her front foot through the rider to the rim, two copies to either side of
    the line from the ring's middle to her; a ribbon runs down it at its named pace, so the strike lasts the
    line's length over that pace; what it has trodden stays live, and the whole line is kept live for its
    named time after the strike by the frame's `hold`, under the same one hit. Heavy.
  - G3 Bad Ground for Dancing: a band on a ring round the rider's point with a gap toward the ring's middle
    (toward the gate when he stands on it); it hurts between its two named instants. Hit. The plain
    fallback; open in the last slot of Phase I.
  - G4 Loose the Pale Hunt: the one-time entry of Phase II; two neutral marks at opposite points; two Gloam
    Hounds at most, the helpers' cap and the post-call rest read from her Helpers line.
  - G5 Kindly Lie: a disk on the rider's point that hurts between its two named instants; one copy beside
    her. Crushing once. Open in the last slot of Phase II.
  - G6 Thorn Through Glass: a line from her front foot toward the rider up to its length or the rim; live
    from the strike's first tick to its last; one copy across the line. Heavy once.
  - G7 Silver Footfall: a disk at the stop of her step toward the locked rider; she steps there in the
    tell, between the wind-up's named keys, two copies keeping pace beside her; the disk is live through the
    strike. Heavy once. When G1 follows, the disk is kept live for its named hold by the frame's `hold`.
  - G8 Last Court: two sectors about the ring's middle round a refuge, the first on the rider's bearing; a
    front runs out the first, a gap, a front runs out the second; the narrow seam counts as a way out only
    from its named radius outward (the card's own `refuge` word to the frame). Crushing once. The signature:
    open.
- Tests (mine): `queen-cards.test.ts` (25), `queen-fight.test.ts` (6: the suite every lord is put to),
  `ride-la7-10.test.ts` (9: LA7.10's last ride from the lord's warning to victory, the mount and the next
  land behind the seam). `monarch-cards.test.ts` gains A7's turned fit (26 now), as the lead ordered on
  Dec 3, 2:37 AM MT, and `queen-cards.test.ts` holds the same test of G8: a mark kept by the test's hand
  leaves no room for the pair on the rider's bearing nor for its mirror; the card lays a turned pair, still
  its named angle apart, with room; no pair before it in the card's order had room.
- The loop test's stand (asked of the first agent, made by it in 154e2c2, merged): the table times G2 on a
  reference line (l.764 "except G2 uses an 8 L reference line") and her strike lasts the line's length over
  the ribbon's pace (l.578), so `queen-fight.test.ts` puts the rider, through the loop tests alone, a step
  from her edge on the bearing whose line to the rim is that length (read from l.764). MEASURED before the
  stand: phase I 9.30 s against the table's 8.96 s, with a line of 11.2 L.

### MEASURED

- The whole `npm test` on the tree of this rev before main d8ad8b5b was merged (cf6d7704, the first agent's 154e2c2, the Queen's files), ended 2:55 AM MT: 214 files passed, 2,934 tests passed, 0 failed, 35 skipped, exit 0 (`tsc --noEmit` is its second step); `npm run build` exit 0.
- The whole `npm test` on this rev's tree, which holds main d8ad8b5b (batch 1) and the first agent's 154e2c2, from 2:55 to 3:03 AM MT by this sandbox's clock (470 s): 249 files passed, 3,357 tests passed, 0 failed, 34 skipped, exit 0 (`tsc --noEmit` is its second step; alone before it: exit 0); `npm run build` exit 0 after it. In that run, under the whole suite's load, the three rides' files took 7.1 s (LA5.10, 8 tests), 7.8 s (LA6.10, 8 tests) and 7.8 s (LA7.10, 9 tests). src/data/MANIFEST.json is main's (DV15); I did not move it.
- A ride's own seconds, one test, in the run of the lords' folder alone (115 files, 322 passed, 0 failed): LA5.10 4.02 s and 3.46 s; LA6.10 4.46 s and 3.87 s; LA7.10 4.46 s and 3.49 s; the first agent's LA1.10 to LA4.10 3.12 s to 3.99 s. Vitest's own limit is 5 s.
- Merged since LORD 6 rev 1: the first agent's 9c96201 (the lord's body stands whole in the way-out check) and 154e2c2 (`LordCase.stand`). No card of lands 5 and 6 needed a change for 9c96201 (their tests pass as they were).

### PICKS (14: 13 in `src/sim/boss/lords/queen.ts`, each with its plan line in the code; 1 in `tests/sim/boss/lords/ride-la5-10.test.ts`, `ride-la6-10.test.ts` and `ride-la7-10.test.ts`)

1. G2 (l.575): legal floor for a copy is where her body would stand inside the wall.
2. G1 (l.564): the range is measured from the middle of her body.
3. G1 (l.565): the fan is drawn from her front foot.
4. G2 (l.576): the line is drawn from her front foot.
5. G3 (l.586): the ring is centred on the rider's own point (it is legal floor).
6. G5 (l.608): the copy stands to the left or the right of the screen, the farther from the rider, the left on a tie; turned about her by 32nds of a turn to legal floor.
7. G6 (l.619): the line is drawn from her front foot.
8. G6 (l.619): the copy stands its named offset from her body, square to the line, the side of the state's growing angle first.
9. G7 (l.632): the wind-up's keys stand evenly through the tell; her step between its two named keys is at an even pace.
10. G7 (l.630): what stops her is the ring's wall and the place where her body would meet the rider's.
11. G8 (l.641): the first sector lies on the rider's bearing, the second its named angle on; then the other side; then the pair turned by 32nds of a turn.
12. G8 (l.641): a copy stands on the middle bearing of each seam, at the sectors' reach.
13. G4 (l.597): the two marks stand square to the line from her to the rider, at the named radius from the ring's middle, her left first.
14. The limit of one ride on the machine's clock is raised from vitest's 5 s to 120 s in the three ride files of lands 5, 6 and 7 (no line of the plan; the lead's word of 2:37 AM MT). A number of the test, none of the game.

### NOT DONE

- G8's narrow seam (l.641) has no test of its own: inside its named radius the seam is already narrower than the room the frame asks (2 x 3.5 L x sin 17.5 degrees is 2.1 L, the safe gap), so no fixture of mine tells the rule from the clearance. STATED from the arithmetic, not MEASURED.
- G2's copies "inert for the first 0.30 s" and every copy's pose (hollow crown, torso, late bow) are the picture's; the rules hold a copy's place and its time.
- The copies wait for the contract's figures (B14) and her moments for V3 (CONTRACT 3 asks, rev 19); a lane's ends are round (H1).
- The soft shove of her body (l.28; addendum 008): built by others with t22.
- Addendum 009 (the lead's mail of 3:06 AM MT: a lord's ring clears the solid props inside its outer edge at the lock): the test on LA5.10 to LA7.10 that no part of a solid prop lies inside the outer edge after the lock waits for the first agent's rev LORD 009 (the frame's lock) and for main 83c5599a, which this rev does not hold.
- Land 8.

### QUESTIONS (each with my pick, built)

1. G5, "left or right ... whichever side is farthest from the rider" when she faces him: pick 6.
2. G7, when in the tell she steps and what stops her: picks 9 and 10.
3. G8, where the two sectors' axes point and where the torsos stand: picks 11 and 12.

## LORD 6 rev 1, Dec 3, 2026: the Ashen Monarch (land 6, Ashen Citadel)

### MANAGER

- Addendum 008, rule 7 (one line): the Monarch's body is read as l.28 writes it and, where l.28 is silent, as addendum 008 rules 1 to 4: A1 alone moves his body (down its lane, behind his lance's front, held inside the wall as the frame's run is), so it can come over a knight who stays in the lane, where the lance's front has already hurt him; I build no shove and no wayOut of my own, both are read when t22 lands.
- Addendum 007, rule 8 (one line): his ring is built as l.27 writes it (locked on the rider at the entrance by the frame); nothing of his moves it.

### What the rev holds

- `src/sim/boss/lords/monarch.ts` (new): his seven cards; `index.ts`: one import and
  `registerLord(MONARCH_LAND, monarch)`; `late.ts`: two line numbers in the comment of
  `crossing` mended (the wedge that crosses a fan, which A2 and A6 use; it was in LORD 5 rev 1). He calls no helpers and has no entry card; his section names no reset, so
  he stands through a break where the gate caught him.
  - A1 Furnace Lance: a lane from his front foot to its end or the wall's stop, and a fan behind the stop;
    he runs the lane behind the lance's front, which alone hurts; at the stop the lane is spent and the
    sparks' fan hurts for its time. Heavy once.
  - A2 Iron Thurible: in its range only; a fan from his front foot on the rider; a wedge as wide at the rim
    as the ball crosses it from his left edge to his right. Heavy. Out of range: the swing in reach after
    the approach, or the fallback.
  - A3 Bellows Close: two rings about the ring's middle round a clear belt; the outer front closes, a
    harmless gap, the inner front closes. Heavy once for both. Open in the last slot of Phase I.
  - A4 Rake the Furnace: a gash centred on the rider, along the line he steers (square to the line from the
    lord when he is still); a head is dragged down it; the wall clips it. Hit. The plain fallback; open in
    the last slot of Phase II.
  - A5 Ember Litany: four rings in two groups (on the rider and along his line; then to either side); the
    first pair hurts, a gap, the second pair; a point outside the wall is dropped. Crushing once. When A4
    follows, the dotted ring is kept live for its hold by the frame's `hold`, under the same one hit.
  - A6 Hung Chain: a disk on the rider and a fan behind the lord; the disk hurts and clears, a gap, then a
    wedge crosses the fan to its far edge. Heavy once for both.
  - A7 Last Draught: two tapered funnels from the rim to the hub, the first on the rider's bearing; a front
    runs down the first, a gap, a front runs down the second; the hub and the bend never fill. Crushing
    once. The signature: open.
- Tests (mine): `monarch-cards.test.ts` (25), `monarch-fight.test.ts` (6: the suite every lord is put to),
  `ride-la6-10.test.ts` (8: LA6.10's last ride from the lord's warning to victory, the mount and the next
  land behind the seam). `ride-la5-10.test.ts` and `ride-la6-10.test.ts` set the test's limit on the
  machine's clock to 120 s (a ride took 4.5 s of vitest's 5 s under the whole run; no number of the game).

### MEASURED

- The whole `npm test` on the tree of this rev (734b5d08 with the Monarch's files), ended 2:34 AM MT: 211 files passed, 2,891 tests passed, 0 failed, 35 skipped, exit 0 (`tsc --noEmit` is its second step); `npm run build` exit 0. It holds main d3960359 and the first agent's 8bffc41.
- CONTRACT 3 asks: B13 (the ring that shrinks) and V3 (a lord's own moments) are both in rev 18 (`work/CONTRACT-3-ASKS.md` on agent/phase2-map at 62a8224, l.80 and l.142, both CONFIRMED). Rev 19 (the mapper's mail of 2:41 AM MT by its clock): the lords' march rides the moment `step`; I keep that word.

### PICKS (13, all in `src/sim/boss/lords/monarch.ts`, each with its plan line in the code)

1. A1 (l.475): the rear cone is drawn from the middle of his body at the stop.
2. A2 (l.486): the range is measured from the middle of his body.
3. A2: the fan is drawn from his front foot.
4. A2 (l.489): what hurts is a wedge as wide at the fan's rim as the ball, crossing edge to edge.
5. A2 (l.491): it crosses from his left to his right.
6. A3 (l.497): two whole rings; the gate axis is the picture's.
7. A4 (l.508): for a still rider the gash lies square to the line from the lord to him.
8. A5 (l.519): for a still rider the line is the gate line, toward the gate.
9. A5 (l.519): an illegal point is a point outside the wall.
10. A5 (l.520): the dotted ring is the side against the state's growing angle first.
11. A6 (l.530, l.29): the cone is drawn from the middle of his body, straight behind the locked aim.
12. A6 (l.533): the lance crosses with the state's growing angle.
13. A7 (l.541): the first funnel lies on the rider's bearing, the second 125 degrees on; then the other side; then the pair turned by 32nds of a turn.

### NOT DONE

- A7's turned fit has no test of its own (the first pair fitted in every test).
- A lane, a gash and a funnel's edge are capsules or sectors: the contract has no rectangle (H1), so their ends are round.
- His own moments (V3) and the hazards' group that outlives its card (H2) wait for the cut of CONTRACT 3.
- The soft shove of his body (l.28; addendum 008): built by others with t22.
- Lands 7 and 8.

### QUESTIONS (each with my pick, built)

1. A1, the point the rear cone is drawn from: pick 1.
2. A2, how the ball crosses the fan and what of it hurts: picks 4 and 5.
3. A7, where the two funnels' axes point: pick 13.

## LORD 5 rev 1, Dec 3, 2026: the Winter Sovereign (land 5, Frostpeak Pass)

### MANAGER

- Addendum 008, rule 7 (one line): the Sovereign's body is read as l.28 writes it and, where l.28 is silent, as addendum 008 rules 1 to 4: he never leaves his stand and no card of his moves his body onto the knight, so the only meeting is the knight riding into him; the lords' way-out check counts his body as it does every lord's (frame.ts, the first agent's), and I build no shove and no wayOut of my own: both are read from B's shove and J's wayOut when t22 lands.
- Addendum 007, rule 8 (one line): his ring is built as l.27 writes it (8 L, locked on the rider at the entrance by the frame), and F3 draws its wall in once to 6.25 L (l.406 to l.413); nothing else of his moves the ring.

### What the rev holds

- `src/sim/boss/lords/sovereign.ts` (new): his seven cards and his `tend`; `index.ts`: one import and
  `registerLord(SOVEREIGN_LAND, sovereign)`; `late.ts` (new, my kinds file): what the lords of lands 5 to 8
  share (a card's times, the rider's steer, the first placement that leaves a way out with the kept marks). He calls no helpers (l.380) and never walks (every card is "Any range").
  - F1 Boreal Sweep: one mark, the fan of the whole sweep; in the strike a 0.75 L beam of fixed length turns
    from 40 degrees to his left to 40 degrees to his right at a steady pace, and only the beam hurts. Heavy.
  - F2 Needles in the Snow: three rings, on the rider and 2.2 L to either side of the line he steers (the
    line from the lord to him when he is still); a point outside the wall is dropped; they hurt from 0.22 s
    to 0.76 s of the strike. Hit. The plain fallback.
  - F3 Glacier Draws In: the one-time entry of Phase II (the frame's `entry`, slot -1). No danger mark; the
    future rim is a prop of kind `rim` (seam.ts shows it). In the strike the wall stands at the rider's outer
    edge or at 6.25 L, whichever is farther out, and only ever comes in; while he is outside the strike is
    held and no tell follows. Its own plain recovery, never open.
  - F4 Low Diamonds: two cuts from two diamonds 1.8 L apart, the first straight down the locked aim on the
    side the rider steers to, the second turned 35 degrees away; a 0.5 L head glides down each at 5.5 L per
    0.82 s; each is cut off where the wall stops it. Hit. Open (0.90 s) in the last slot of Phase I.
  - F5 Glass Faults: two ridges at a right angle from a corner on the rider, one toward the gate (or its
    nearest quarter-turn that leaves a way out), the other toward the ring's middle; live from 0.12 s.
    Crushing once. When F2 follows (Phase III), both ridges are kept live 1.30 s after the strike's end by the
    frame's `hold`, under the same one hit, and F2 drops a side ring that would shut the way out with them.
  - F6 Avalanche Gate: two banks of a 120-degree arc about the ring's middle, radius 6 L to 3.2 L, on the
    rider's bearing, a 36-degree gate between them; a 0.70 L front rolls from 6 L to 3.2 L in the strike.
    Heavy. Open (0.92 s) in the last slot of Phase II.
  - F7 Crown of Rime: two bands round a 1.8 L refuge, split at 4.05 L, out to the wall, one 75-degree wedge
    clear; the outer band hurts 0.00 to 0.45 s, the inner 0.90 to 1.50 s; Crushing once for both. The
    signature: open (1.10 s).
  - `tend`: when F3 was cut short before the wall stood (a Rise again in it, or the second gate reached in
    it), the wall still comes in, harmless, with no card.
- Tests (mine): `sovereign-cards.test.ts` (23: each card from tell to strike to recovery, the hold, the hits),
  `sovereign-fight.test.ts` (6: the suite every lord is put to, with a rider who rides at his plain speed to
  the nearest place the plan counts as safe), `ride-la5-10.test.ts` (8: LA5.10's last ride from the lord's
  warning to victory, the mount and the next land behind the seam).

### MEASURED

- `npx vitest run tests/sim/boss/lords/sovereign`: 2 files, 29 passed, 0 failed (after the merge of the frame at fed6072).
- ON T21 (main d3960359 merged at dffc23c, no conflict; the first agent's 8bffc41 merged at 1ae8474, index.ts mended: the Pharaoh's two lines, then the Sovereign's). The whole `npm test` on 1ae8474, ended 2:25 AM MT: 208 files passed, 2,852 tests passed, 0 failed, 35 skipped, exit 0 (`tsc --noEmit` is its second step); `npm run build` exit 0. The rev that is mailed differs from 1ae8474 by this report alone.
- Before T21: the whole `npm test` on c57f16d (the frame at fed6072), ended 2:07 AM MT: 182 files, 2,413 passed, 0 failed, 33 skipped; build exit 0. On dffc23c alone (T21 without 8bffc41) the first agent's ride of LA1.10 failed one test (his strikes no longer landed on the circling rider); 8bffc41 mends it in ride-suite.ts.
- From the data, by a probe: `lordKit(5)` ring 8 L, stand 4 L, rest 0.507 s; the three loops run 9.37, 10.07
  and 13.74 s, the table's (lord-suite, green); with the frame's reading the section gives entry F3 for
  Phase II, the War Bear (MO5-3) and land 6.
- Faults of the frame's reader that I found and the first agent mended (its BARON and FRAME revs): the Fight
  order of lands 5 and 7 threw on a one-time entry card; the reward line of lands 5 to 8 threw or gave no mount.

### STATED, not measured

- F7's wedge has 0.09 L to spare and F6's gate counts from radius 3.40 L (l.450, l.441; the checker's report). I did not run the checker again.

### PICKS (13, all in `src/sim/boss/lords/sovereign.ts`, each with its plan line in the code)

1. F1 (l.385): the cone is drawn from his front foot.
2. F1 (l.384, l.32): the mark is the cone of the whole sweep, its edges half a beam's width outside the beam's first and last middle lines.
3. F2 (l.395): an illegal point is a point outside the wall.
4. F2 after F5 (l.436, l.395): while the ridges are kept, a side ring that shuts the way out is dropped, one side, then the other, then both.
5. F3 (l.411): the wall has no pace of its own; it stands at the rider's outer edge and comes in with him.
6. F3 (l.411): no end of the wait; he waits as long as the rider stays outside.
7. F4 (l.417): the diamonds hang either side of his front foot, square to the aim; the first cut runs straight down the aim on the side the rider steers to, the second turns away from it.
8. F4: a still rider has no lateral direction; the lord's own right.
9. F5 (l.428): the corner is the rider's locked point.
10. F5 (l.428): the second ridge turns to the side the ring's middle is on, the other side next.
11. F6 (l.439, l.447, l.40): the gate lies beside the rider's bearing on the lord's side, its near edge on the rider's bearing at the most; the other side next, then on the rider.
12. F7 (l.450, l.960): the wedge is on the lord's bearing from the ring's middle, then turned by 32nds of a turn to the nearest that leaves a way out.
13. `tend` (l.411, l.43, l.376): the harmless rim reset when F3 was cut short.

### NOT DONE

- The events of the rim (the contract has none for a ring that changes; asks B13 and V3 are with the mapper). The rules move `ring.r`; nothing tells the screen but the state.
- F1, F6 and F7 are sectors and F4, F5 capsules: the contract has no rectangle, so a beam's or a ridge's end is round.
- The soft shove of his body (l.28; addendum 008): built by others with t22.
- Lands 6, 7 and 8.

### QUESTIONS (each with my pick, built)

1. F4, "the rider's locked lateral direction" and where the diamonds hang: pick 7.
2. F5, where the corner stands: pick 9 (the other reading, a corner beside him, puts him inside the elbow).
3. F6, where the gate lies in the arc: pick 11.
4. F7, "nearest legal bearing", nearest to what: pick 12 (the lord's, by l.960).
5. F3 has no end for a rider who stays outside, and the lord can be hit meanwhile: pick 6; a cap is the plan's to name.
