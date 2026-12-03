# Reports of the mapper (/root/phase1_mapper), newest on top

## Dec 3, 2026, 9:22 AM MT. T30 LANDED read into the list; addendum 012 placed; rev 8 is for T31 LANDED

The lead's mails of 9:13 AM MT (T30 LANDED, main d2f4fe5b; "OWED rev 8 on T31 LANDED") and 9:21 AM MT (the second reading of the 55 lords' cards, for rev 8).

- MERGED (MEASURED): origin/main d2f4fe5b into `agent/parts` (b24f45f4) and into `agent/phase2-map` (fd0bae5e), each a merge with the trailer once, pushed 9:14 AM MT. Main moved since to f9595466 (addendum 012, `kit/addenda/` alone: MEASURED by `git diff --name-only`), not merged yet.
- MEASURED 9:11 AM MT by `git merge-base --is-ancestor`: each of t30's 24 revs is an ancestor of main d2f4fe5b. `origin/trial/t30` 1827c42b itself is not (the lead: the landed tree was merged anew and differs from the trial's in five kit/ paths).
- THE T30 PASS over the store (scratch, `patch8_t30.py`; a row closes only where its rev is an ancestor of main): 45 rows closed by T30 (O59 O64 O92 O159 O160 O187 O195 O298 O299 O300 O309 O310 O311 O312 O313 O314 O315 O316 O318 O319 O320 O321 O322 O323 O324 O327 O334 O335 O340 O346 O349 O357 O360 O370 O380 O385 O389 O395 O396 O405 O422 O429 O448 O449 O466); 47 rows whose rev landed and whose rest went on to its owner (20 wait on nothing, 14 on another owner, 12 on the lead, 1 on Brandon). O422 (hostcheck) closes on the lead's word "hostcheck green", O458 (seams) moves on "seams 4 of 4": both STATED by the lead's mail, not run by me.
- T31'S LIST (the lead, 9:13 AM MT, 14 revs): each sha is a commit of its owner's branch (MEASURED 9:14 AM MT). Read against the rows: J2's d04ec512 does not hold 824e409d, the rev that makes the Warchief's standard a part (MEASURED by ancestry), so B KEG PART's rule is proven in t31 by B's own test alone; ELITES 10 a6a590e9 does not hold ENEMIES 7 c12899f4 (ENEMIES 9 in the list does). Built and in no rev of the list (MEASURED by ancestry): REPLAYS T30 93dada44 and `agent/capture-t30` f960b92c (DV21 in the list moves the data set to 9572e632 and would refuse them: mailed 8:47 AM MT), UPGRADES MEND 37de6ebd, KIT 5 5ec532ee and KIT WELLS 1a2cfc74, FX 14 98c7a044, SCENE 28, ENEMIES 10 59df98da (the lead: t32), BESTIARY PAIRS 29e285fb, G's 0c33ad59.
- READ, the six reports that moved between 9:01 and 9:12 AM MT, oldest first: screens_helper_3 (the kit's measure: 46,571 elements name one of 60 parts with no row), effects_painter (FX 14), kit_builder (KIT WELLS), rider_field_builder (B KEG PART), enemies_builder (ENEMIES 10, Briar Snags), tools_builder (GATE T29: 19 PASS, 8 FAIL, 7 NOT BUILT, 2 NOT GREEN, 1 NOT DUE). 5 new rows, 6 rows updated.
- ADDENDUM 012 (sizes and lengths, 9:17 AM MT) placed: 5 new rows (the data's nine settings; the rear hoof's measure, Q4; Take over's 2.0 s and its test, V1; the reveal's three moments, G; the Runner's 24 gems, J) and 7 rows moved (O142 opened again, O336, O194, O366, O367, O16, O390). Six of them wait on the data, which waits on the lead's word on how an addendum's setting is taken.
- THE STORE NOW (scratch, not a rev): main f9595466; 348 open of 509 ids: nothing 129, another owner 88, the lead 81, not owed 22, Brandon 11, the data 9, CONTRACT 4 8, UNKNOWN 0; against rev 7: 100 closed, 154 new, 120 moved.
- NOT DONE: OWED rev 8 (by the lead's word on T31 LANDED); the second reading of the 55 lords' cards (begun after this block); no whole `npm test` since 7:51 AM MT (one is owed on the rev I mail).

## Dec 3, 2026, 8:59 AM MT. The reports of 8:41 to 8:53 AM MT read to the end (9 moved); rev 8's writer made ready; no rev, no mail

Rev 8 waits for T30 LANDED. Main is not merged here. MEASURED by a fresh fetch at 8:59 AM MT: main is b370ceda; trial/t30 is 1827c42b; T30 has not landed.

**The store at this minute** (not a rev): 382 open of 498 ids; the lead 153, nothing 110, another owner 75, not owed 23, Brandon 10, CONTRACT 4 8, the data 3, UNKNOWN 0. Against rev 7: 55 closed, 143 new, 87 moved.

**Read, oldest first** (the added lines of each report against my extract of 8:41 AM MT; every one to its end; all STATED by the report unless marked):

- J, J ADDENDUM 011 (`agent/boss` 44f53dfe, code f86b0e45; 8:41): rules 1 to 4 and the two measures of rule 6 built and measured; the Heavy's rider who rides away "reads as he did"; J's whole `npm test` NOT RUN. The two rows of addendum 011 move from nothing and another owner to the lead.
- Q1, WORLD 6 (`agent/world-sheets` 4ae95788; 8:42): WORLD 5 with MARKS 7, FX 13, BODY CROSSING, RIDER 8, and FLOOR 5 rev 4 and MARKS 8 joined after the whole run by the lead's order. The pack and the ledger did not move. Waits for WORLD 7: the giants' 2a77aebe, KIT 5.
- D, ENEMIES 9 (`agent/enemies` c7e0aeed; 8:42): the Toad's pool and the Crow Sweep's lane now ask the way out; `wayHeld` closes the sum. Whole `npm test` and build NOT RUN by D.
- G, RESULTS 1 (read at 8:48 for the last block). MEASURED since by `git log`: `agent/screens` is 0c33ad59, five commits on, in no report block yet: CARRY 4 (G2's 84 files), G3's pairs merged, the Bestiary's row of the road. A new row, waits on nothing (G's own measures and block).
- B, B PILLAR (`agent/rider-field` c37faa17, code 2579b5e0; 8:45): a Courtyard's pillars carry the class `pillar`; a clearing takes props only. B's first whole run had one red test of its own, mended; the second run's count is not in the report yet.
- Q8, KIT 5 after the mail (8:47): its whole run has 1 failed, `tests/doorways/picture-memory.test.ts` (M12.8), until Q1 packs the kit and makes the ledger anew: it rides WORLD 7 (the lead's answer of 8:46). KIT 6 (Pause) ordered for after WORLD 7: a new row.
- F, SCENE 28 so far (`agent/scene-28` a9f0cead; 8:48): the lane's cut at the back of the body's circle; the search of other kinds done (one more found and cured: the death). "NOT YET A FINISHED REV"; for t32.
- G3, the five pairs of the Bestiary (`agent/screens-3` 29e285fb; 8:43 and 8:51): built, carried by G3 itself, hostcheck PASS after the merge of G's cure; seven faults a fresh eye would name, each also on the lists' own page.
- D2, ELITES 10 (`agent/elites` a6a590e9, code 0b198170; 8:52): each live capsule prints its card's own footprint; D2's whole run green (533 files, 8,210 passed, 45 skipped, 21 todo). The row moves from nothing to the lead.

**No line mailed to the lead:** none of the nine holds a thing that would change a trial's list which its owner has not mailed itself (WORLD 6 in WORLD 5's place and KIT 5's ride in WORLD 7 are the lead's own words in the reports).

**Rev 8's writer** (`/tmp/o/gen9.py`, `gen9sec.py`; scratch, not committed): run once as a draft against main b370ceda to find its faults (1,234 lines; exit 0). It holds a table of t30's 24 revs with "on main" read by ancestry at the minute of writing, T29's landing, the revs built after t30's list with where each stands, the branches against the new main, the skips and todos read from the whole run's own record. Nothing of it is in `work/OWED.md` until T30 LANDED.

NOT DONE: rev 8 (waits for T30 LANDED, then the merge, one whole `npm test`, tsc, build, the file, the mails). The reports that move after 8:53 AM MT.

## Dec 3, 2026, 8:49 AM MT. The reports of 8:31 to 8:43 AM MT read to the end (7 moved); a second line mailed to the lead (the data set of DV21 against the six replays); no rev

Rev 8 waits for T30 LANDED. Main is not merged here. MEASURED by a fresh fetch at 8:47 AM MT: main is b370ceda; trial/t30 is 1827c42b; T30 has not landed.

**MY FAULT in the block of 8:40 AM MT, put right.** Its last line said "the four reports whose head moved after 8:30 AM MT are not read yet". I had not counted them. MEASURED by the extract of 8:41 to 8:43 AM MT: six reports moved (J2, D2, Q6, DATA, F, G2), and G's at my fetch of 8:48 AM MT. All seven are read and worked into rows below.

**The store at this minute** (not a rev): 379 open of 495 ids; the lead 148, nothing 111, another owner 76, not owed 23, Brandon 10, CONTRACT 4 8, the data 3, UNKNOWN 0. Against rev 7: 55 closed, 140 new, 80 moved.

**The second line mailed to the lead (8:47 AM MT), a row for t31's list.**

- MEASURED on `src/data/MANIFEST.json`: DV21 (`agent/data-views` abb56015) moves the data set to 9572e632; trial/t30 holds d48a39fe; main holds 941f3be4.
- MEASURED on the files: H's three replays (`agent/riders` 93dada44) and I's three of `judged/` (`agent/capture-t30` f960b92c, recorded again at 8:39 AM MT) each carry dataHash d48a39fe.
- STATED by H: `npm run replay` refuses a replay of another data set and exits 1. So a t31 with DV21 and the six lands them refused and M4 reads FAIL again; it stops no trial.
- My pick, written to the lead: DV21 in t31, H and I record once more on trial/t31's tree; or the six held out of t31. The lead's to choose.

**The first line (8:37 AM MT) stands, and G2's own report now says the same:** HOST ROOT 1 names the 24 files G2's fault; with the 24 mended files copied over the carried copies in its tree (not committed) hostcheck goes from 26 faults to 2 (STATED by G2; the 2 are main's, cured in t30). **Cured by G**, MEASURED by me at 8:48 AM MT: `agent/screens` 83242668 (RESULTS 1, 8:45 AM MT; holds CARRY 3 71062661) holds the 24 carried again, 0 of 24 with the path; G states hostcheck there FAIL by main's own 2 faults alone, and PASS with G3's 2b32fe11 laid over it on a scratch. 595a1b8c alone, G2's 9f683bae and G2's 234433c2 still hold the path.

**Rows laid by from these seven reports**

- G2 BINDER STATES 1: the audit of every state against the composed files; 108 composed files wait on G's carry (24, 48, 36), which holds `tests/ui/carry.test.ts` and `carry-screen.test.ts` red on G2's tree; 180 files not composed (the Store's 132, Buy confirm's 48); the Upgrades cure taken back (it made G's `road-walk.test.ts` red).
- DATA DV21 abb56015: the two near ends of addendum 010 laid (O434: then J's reader), `views.bossSignatures`; the elites' three sound keys held until SOUND 10 is on main.
- F SCENE 27 3adc6c36: "one step is one picture" cured (the row I opened for F at 8:40 is reworded: built, waits on the lead's listing); the ride on J's lanes and the built page's still are on a scratch of trial/t30, not on the rev, until T30 lands.
- J2 STAMPEDE MARK and BARREL RUN c6620c8d (524 files green on its machine, STATED); 3b's measures are a row for Brandon: the Great Barrel catches the Bombardier in 0 of 576, "the rider's job of l.414 cannot be done by riding in what is built".
- D2 ELITES 9 21d340c9: all sixteen veteran trims are played (533 files green on its machine, STATED); ELITES 10 (each live capsule carries its footprint) is built at 1876212e and waits on its own whole run.
- G RESULTS 1 83242668: NEXT, RETRY and UPGRADES on the results open what the plan names; a word's `pad` is read; no whole `npm test` by G; RESULTS 2 and the carry of G2's 84 files are not done.
- I: the three replays of `judged/` recorded again on trial/t30's tree (f960b92c); `npm run replay` there is UNKNOWN to me.

NOT DONE: rev 8 (waits for T30 LANDED: merge, one whole run, the list, the mails to owners of new rows that wait on nothing).

## Dec 3, 2026, 8:40 AM MT. The reports of 8:06 to 8:32 AM MT read to the end (24 moved in two fetches, oldest first); one line mailed to the lead (hostcheck on three revs for t31); no rev

Rev 8 waits for T30 LANDED. Main is not merged here. MEASURED by a fresh fetch at 8:36 AM MT: main is b370ceda (6774b150 and addendum 011, `kit/addenda/` alone, 8:29 AM MT); trial/t30 is 1827c42b; T30 has not landed.

**The store at this minute** (not a rev): 372 open of 488 ids; the lead 142, nothing 114, another owner 73, not owed 23, Brandon 9, CONTRACT 4 8, the data 3, UNKNOWN 0. Against rev 7: 55 closed, 133 new, 76 moved.

**MY FAULT in the block of 8:22 AM MT, put right.** I wrote that O359 (K1's per-land load) "waits on G (the wiring of the door)". K1's block of 8:06 AM MT (`agent/packs` b3ed1a1c) measures the per-land load and release on main through `src/app/world.ts`: built and measured; only the tests of the wired door waited on G. G's DOORWAYS 1 (`agent/screens` 595a1b8c, 8:17 AM MT) now calls `createDoorways` once at boot; it is not on main and not in t30. The row is rewritten so.

**The one line mailed to the lead (8:37 AM MT), a row that would change t31's list.**

- MEASURED by me at 8:36 AM MT: 24 files `src/ui/layouts/main_menu/{cannot_save,other_tab}_view_victory_not_approved_*.json` hold `"icon": "/home/user/workspace/tdr_r6/references/kit/parts/redraw/seal.seal.png"`, 24 of 24, on G's 595a1b8c (DOORWAYS 1 with CARRY 2), on G2's 9f683bae (MAIN MOMENTS 1) and on G2's 234433c2. Main b370ceda and trial/t30 hold no such file.
- MEASURED by reading `tools/hostcheck.mjs` l.102 and l.112: a quoted path from the root that ends in .png is a fault. STATED by G3 (its report, 8:29 AM MT, on its merge of 595a1b8c): `npm run hostcheck -- --no-build` FAIL, 24 faults. I did not run hostcheck.
- G2's cure d1588b38 (8:28 AM MT) mends the composer's own 24 files (`pipeline/compose/layouts/main_menu`: 0 of 24 at fc1d1588, MEASURED) and its new test reads that folder alone; the game's carried copies are G's carry and still hold the path.
- My pick, written to the lead: none of the three rides t31 until G pushes the carry made anew with hostcheck PASS named on it.

**Rows laid by from these reports** (each with its file in the store; the whole list is rev 8's)

- The manager's addendum 011 (main b370ceda): rule 4 of addendum 010 is read by the side the When fails on; too far, the place is a slot of addendum 005. Two rows for J: the build (waits on nothing) and rule 6's measures.
- J ADDENDUM 010 e8176c1c (rules 1, 3, 4, 8 built and measured; the two near ends wait on DV21) and J LA8 fcf2b4e1 (the Loose Drum built; no run on the real field; the picture and the sound have no contract word; Standing Stone not built).
- L1 LORD PREVIEW f645beea and the lords' registry c62d4245; L2 LORDS 5 TO 8 rev 7 and rev 8 (R6 where no axis has room is a test now; with the real rider's shove UNKNOWN).
- D ENEMIES 8 d33899a8: "Keep a way out" built on B WAY OUT 2; the whole test and the build NOT RUN by D; one of its two whole rides ends at another tick, so the replays and the tables are ridden anew after it lands. D2 ELITES 8 e2ff9da1: thirteen of sixteen veteran trims, the shots of BUILD-28 point 2, `Hazard.mark` `boltLine`; QUESTION with its pick on `isShot` (F's to answer).
- H REPLAYS T30 93dada44: the three recorded on trial/t30's tree; `npm run replay` there says FAIL 3 of 6 by the capture's three files of `judged/`, of the older data set: a new row for I, waits on nothing, gate M4.
- F SCENE 27 243da71d (`item.mark`, the lane cut, `turnFrom`); Q4 RIDER 8 (reads `turnFrom`; its test skips itself until SCENE 27 lands); Q6 MARKS 7 and 8 (the two throws cured; only the Bolt line is round, Clamp and Fissure are rectangles read from the data); "a still of one step is not one picture" is a new row for F.
- Q1 WORLD 5 86378726 (525 files green on its machine, STATED; `la1-0.webp` 40 px from a third sheet); Q2 FLOOR 5 rev 4 and its look through the door (the paving and the earth do not match the approved LA1; a Courtyard's pillars carry the class `small` in `src/sim/field/solids.ts` l.168, so no level shows the pillar: a new row for B); Q8 KIT 5 (Victory and Defeat; three faults of `src/ui/compose.ts` for G; Pause not in the kit); Q3B GIANTS STILLS; Q7 FX 13 (the mutations' shapes have no painter: the lead's to place); Q3 BODY CROSSING d63a51c8.
- G DOORWAYS 1 with CARRY 2; G2 MAIN MOMENTS 1 (the lock notice on the upright phone waits on a ruling); G3 RESUME 047241de, BESTIARY LANDS cfc597a8 (35 names of 9 bodies do not fit their tile; the six pairs ruled at 8:22 AM MT, not built) and the mask of `Item.clip` (built, not mailed as a rev: the 24 faults).
- K1 seam 8 per-land load (measured on main, for t31); V1 SIGNS B and E SIGNS A, the 3B line built on both; with `types.ts` l.728 widened on the side tsc counts 115 errors (E) and 56 (V1) in other owners' files: CONTRACT 3B is after T30.

NOT DONE: rev 8 (waits for T30 LANDED: merge, one whole run, the list, the mails to owners of new rows that wait on nothing). The four reports whose head moved after 8:30 AM MT are not read yet.

## Dec 3, 2026, 8:22 AM MT. The reports of 7:54 to 8:05 AM MT read to the end (25 moved, oldest first); rows laid by for rev 8; no rev, no mail

Rev 8 waits for T30 LANDED (the lead, 7:12 and 8:01 AM MT). Main is not merged here. MEASURED at 8:19 AM MT by a fresh fetch: main is 6774b150 (717d0290 and two commits of `kit/` alone, 8:07 AM MT: PROGRESS.md, CLOCK.json, REQUESTS.md with R50 to R53 as rows); T30 has not landed.

**The store at this minute** (not a rev): 348 open of 464 ids; the lead 125, nothing 114, another owner 66, not owed 23, Brandon 9, CONTRACT 4 8, the data 3, UNKNOWN 0. Against rev 7: 55 closed, 109 new, 67 moved.

**No row found that would change t30's or t31's list.** What I looked for and MEASURED:

- The trial's new `npm run seams` (T1, SEAMS 8f201431) is red on main 7fcf9876 by two commands (MEASURED by T1, 7:40 and 7:44 AM MT): hostcheck (M12.1, M12.2) and `tests/doorways/lost-context-check.mjs` (M12.7, two lines). Each has its cure in t30's list: hostcheck by G3 2b32fe11 (in f954bd63); the wide line by CORE 1's `renderer.resetState()` (in SAVES 8 c2cff537; MEASURED by V1 and K1, 3 of 3 runs each); the played line by K1's changed expect (in PACKS 0a0dfd2d; MEASURED by K1 on main with SAVES 8, 3 of 3 runs exit 0). UNKNOWN until T30 LANDED: the four commands on one tree with all three cures (nobody has run that).
- E's note that `src/sim/boss/runner-la2.ts` l.121 breaks once `Hazard.shape` is widened: MEASURED by `git diff --name-only 7fcf9876 bda85a14 -- src/sim/contract` (no file) and by the diff of 198e022d's `types.ts` (no line of a shape): neither rev of t30 widens it. It is CONTRACT 3B's, after T30.
- A's CONTRACT 3A5 198e022d names `wayOut?` and `tellWayOut?` on RiderModule (`src/sim/contract/modules.ts` l.315, l.323: MEASURED by `git show`), so B's WAY OUT 2 and the capture's reading in JUDGED 4 stand on words the contract holds once t30 lands. My UNKNOWN of 8:12 AM MT is closed.

**MY FAULT, found by K1's report:** rev 7's O359 said K1's per-land load waits on nothing, "the door that loads the packs in a run is on main". MEASURED now by `rg createDoorways src` on main 7fcf9876's tree: the call stands in `src/app/doorways/index.ts` and `src/packs/proof/main.ts` alone. The row waits on G (the wiring of the door) and says so in rev 8.

**Rows laid by from these reports** (each with its file in the store; the whole list is rev 8's)

- I JUDGED 4 7b902373: 10 of 70 views set; the way-out reading built, all three rides "not read" yet; its whole test red once by `tests/config.test.ts` l.27, cured in e6c22a23 and not run whole again; `npm run replay` UNKNOWN; the eight rows that name the capture are JUDGED 5.
- H RIDERS ON T29 4f7fb46f: the stand-in `keepAlive` is gone; tables and replays still T28's until RIDE T30.
- E SIGNS A LA5 2 8f72dd8c: `loanAt` built (O195; G's call of it is O341); the four todos of names gone (O334); the chests' clear call gone.
- S1 SOUND 9 and 10 58534f90: every attack name of the pairing is the data's and each boss's line an attack it owns; open: no `attackBeat`, `hazardEnded` or `weaponFired` is sent in the first level's ride, so no name is proved against a beat; three inherited giant moves not built (J).
- T1 SEAMS; the walk needs about 2 GB free (T1's disk fell to 5.1 MB). V1 SAVES 8 on T29. K1 PACKS (O360 built; row 7 of the seams' ledger gains V1's command after SAVES 8 lands).
- G CARRY 1, HUD SLOTS 1, CHEVRONS 1 6cbad24e: the banners on Title and Main built in part (O351); Resume's road not built (O350; G3's two binders are, edf31a9e); the chevron's glyph and a slot's picture stand in.
- G3 f954bd63: the lords' phases name their attacks (O382; QUESTION to the lead: one new attack a phase or every card; its pick one); two faults of `src/ui/compose.ts` seen in its stills, G's own (new row, waits on nothing).
- G2 SCREEN ROAD 4 f18e7d11 (O88 built, not approved by Brandon); STORE MEDALLION 1 (O76's arrows on the Store's weapons taken back by G2; t31); MAIN CARD 1; COMPOSER 5 (60 files of `land_view` differ in the `ref` line: the planning's own two names disagree on main).
- Painters, all in WORLD 5 for t31 (STATED by the lead's mail of 8:01 AM MT): Q6 MARKS 6 (the cure of the `entry` throw; two more throws named; round ends of a swept shot not built); Q3B GIANTS CODES 1 and 2 (three tells drawn with another attack's keys on main until it lands); Q4 RIDER 7 (a third turn inside the second still pops; QUESTION with its pick, a line for REQUESTS); Q2 FLOOR 5 rev 3 (the switch); Q3 BODY CUTS; Q7 FX 7, 11, 12 (M12.8's ledger at the landing is the lead's).
- From my own run of 7:36 to 7:51 AM MT: O294 and O118 closed; O119, O339, O52 worded anew.

NOT DONE: rev 8 (waits for T30 LANDED: merge, one whole run, the list, the mails to owners of new rows that wait on nothing).

## Dec 3, 2026, 8:01 AM MT. Hostcheck fails on main since T29 (mailed, then my fault put right); my own whole run on 7fcf9876; eleven reports read anew (no rev)

**Hostcheck (one row, gate M12; two mails to the lead, one to G3)**

- MEASURED by me on main 7fcf9876 (this branch at ff0bfa41 = main + my files), 7:55 AM MT: `npm run build` exit 0; `node tools/hostcheck.mjs --no-build` exit 1, 2 faults, "js path from the root /public/assets/ui/kit/register.json", from `src/ui/kit-register.ts` l.62 and l.112 (G3's, on main with ROAD 2). First found by the data (STATED by `pipeline_builder.md`, DV20). The gate runs hostcheck as M12's command (`tools/gate.mjs` l.789 to l.798); `npm test` does not see it.
- MY FAULT, in the mail of 7:56 AM MT: "No rev mends it". I read heads fetched at 7:34 AM MT as if current. G3 had pushed the cure at 7:39 AM MT (`agent/screens-3` 2b32fe11; G3's mail of 7:57 AM MT). Put right to the lead at 7:58 AM MT. The lesson: fetch in the same minute as a claim about what no branch holds.
- MEASURED after a fresh fetch, 7:57 AM MT: 2b32fe11's two files laid on main's tree: build exit 0, hostcheck exit 0 (PASS), `tests/ui/paint-kit.test.ts` 54 passed; the tree put back. 2b32fe11 is an ancestor of the head f954bd63 and NOT of 8389bc79, the rev the lead's mail of 7:30 AM MT lists for G3. Which of the two t30 holds: UNKNOWN to me (G3 writes: f954bd63).
- MEASURED: main moved to 717d0290 at 7:41 AM MT (addendum 010, two files under kit/addenda/, no code). Not merged here yet.

**My own whole `npm test`** (my machine, four cores; 7:36 to 7:51 AM MT; on ff0bfa41's tree = main 7fcf9876 + my files; STATED for anyone else)

- plan-values passed, tsc clean, vitest exit 1: 520 files, 519 passed, 1 failed; 7,970 passed, 1 failed, 46 skipped, 21 todo; 892.91 s.
- The one red: `tests/world/sheets/held.test.ts`, "is named by the packer with its reason, and its frames are in no pack of the game": the default 5 s timeout. Alone with a longer timeout it passes in 6.1 to 6.7 s (three runs). Already cured by Q1 in WORLD 5 (part) b691ef24 (`CHECK_MS = 30_000`). The lead's fresh clone had it green (520 files passed).
- Skips against rev 6's run: gone are armoury.real 32, loan.real 8, fusions.real 8, pickups 2, the old two of keys.test.ts; new are 4 in `tests/world/bodies/keys.test.ts` (the elite Boar Raider and Gargoyle Hound). By file now: warlord-ride 8, run-away 9, run-every-tick 4, run-purchases 4, run-wall 4, run-wide-block 4, run-wide 4, keys 4, ringshown 1, ringspot 1, blight_curse.real 1, review 1 and carry 1 (my clone's). The lead counts 45 in a fresh clone; which of my two clone-skips runs there is UNKNOWN to me.

**Read since 7:35 AM MT and laid by as rows for rev 8** (store: open 320 of 433 ids at this minute; not a rev)

- C WEAPONS 6 eab1bca8 (`weaponFired`, `statusLaid` sent; `shockSpent` on the request; the copy onto `enemyHit` is D's and J's: UNKNOWN whether built).
- H LEVELS T28 899d64e7 (56 of 80 levels clear; 96 rides throw at `src/sim/boss/index.ts` l.2129; 18 levels clear with a fight not won, cause UNKNOWN).
- Q2 FLOOR 5 rev 2 0a4b3886 (the pillar's switch commit is Q2's own now: main holds the class).
- DATA DV20 08bb3421 (the probe's two names; J's giants' numbers; three elite sound keys held until SOUND 8 lands).
- D ENEMIES 5 54cea613 (the lesson tell's place; "debut another unlearned move" is D2's and told to no one yet).
- J2 WALL SHOTS 1fbb1310 (a shot ends at a map's wall; J2's own correction of the Bridge line).
- Unread at this minute: tools (GATE T28's lines by owner), J (GIANTS REV and the head over it), F (SCENE 25), D2's head, G's ROAD 5 block.

## The 21 reports read; T29 merged; rows laid by for rev 8 (Dec 3, 2026, 7:35 AM MT; no rev, no mail)

Ordered by the lead at 7:12 AM MT: "rev 8 after T30 LANDED, not before; until then the 21 reports unread since rev 6, oldest first, and a line to me only for a row that would change a trial's list". `work/OWED.md` is rev 7's text still (`33f8231c`, listed for t30).

### What is done

- All 21 reports read, each from the lines added since rev 6 (the heads of 7:13 AM MT by my fetch): C, K1, S1, Q1, Q4, T1, L2, J, G3, V1, E, Q3B, L1, Q7, Q8, H, F, G2, Q6, J2, Q3. Rows for rev 8 are laid by in my scratch, not in the file: MEASURED by the script, 360 open of 421 ids, 66 new, 10 moved, 0 closed so far.
- The lead's answers of 7:12 AM MT are in those rows: "Keep a way out" on the judged list (O34, O50, O349, and a row for I's reading in JUDGED 4); O161 (the lead's own run after t30); O159 with SAVES 8; O340 in t30.
- The data's three mails of 7:13 and 7:14 AM MT: O138 built in DV18 and DV19, O120 waits on that landing and on B, O334's ten names are settings (MEASURED by me on `src/data/settings.json` of main and of t29b).
- T29 landed as main `7fcf9876` (the lead, 7:30 AM MT). Merged into both branches, never rebased: `agent/parts` `95b482cc` (`node pipeline/parts.mjs --check` PASS: MEASURED), `agent/phase2-map` `55efca64` (differs from main in `work/OWED.md` alone: MEASURED by `git diff --stat`).

### A row that would change a trial's list: none found

- MEASURED by `git ls-tree` and `git merge-base --is-ancestor`: each of the six owners' M9 files is in a rev listed for t30 (D `54cea613`, D2 `0841366a`, L1 `6d4e9770`, L2 `fd1e8d43`, J `57fb7bc4`, J2 `1fbb1310`); GATE M9 `3c65545a` and R49 `e1b513d5` are in GATE T28 `f7ccc2c2`; CORE 1 `393ea730` and SAVES 7 `50654d1a` are in SAVES 8 `3b377183`; J2's ROLES SOLIDS `cdcdefe6` is in `1fbb1310`; L1's Rev 13 `36d8642b` in `6d4e9770`; E's `7ae209af` in `0610edb4`; F's `5066cee6` in `801f78e0`; G3's `206f1619` and its banner branch `154711f6` in ROAD 5 `574f60b7`.
- Newer than their listed revs, by the heads at 7:35 AM MT (MEASURED by `git log`): `agent/boss` `e53319c8` (one commit over J GIANTS `57fb7bc4`, a change of `src/sim/boss/index.ts`: "J G4: a place straight abeam of a planted shield is in front") and `agent/elites` `f13da2ce` (over ELITES 6 `0841366a`: six veteran trims that add an act, and the merge of T29). Whether their owners mailed them: UNKNOWN to me; by the lead's word a later rev rides in t31.
- The painters' revs (RIDER 6, OGRE 3, FX 8 to 12, KIT 4, MARKS 5, BODY HEADS and BODY ROWS) are named in no list: STATED by the lead's mail of 7:30 AM MT, WORLD 5 says which it holds.

### Faults of mine

- Rev 7 says of O299 (L1) and O300 (L2) "waits on nothing". Both had built their M9 before rev 7 was pushed: L1 in Rev 13 `36d8642b` (its report, 6:29 AM MT), L2 in LORD 5-8 4 `fd1e8d43` (6:25 AM MT). I had read only the newest block of L1's report and none of L2's. My mails to L1 and L2 of 7:10 AM MT therefore named a row each had already built. Rev 8 says built and where it rides.
- A `git grep` on another branch's tree in this partial clone fetched blobs one by one for about ten minutes before I stopped it. I read other trees by `git ls-tree` and `git show` only.

### NOT DONE

- Rev 8 itself (after T30 LANDED). For it: the rows that say "trial t29, not landed" are to be read again against main `7fcf9876`; the 45 skipped and 21 todo of main (the lead's count) by name; the reports' heads moved since 7:13 AM MT.
- No whole `npm test` (the lead's rule); none is owed until a rev is mailed.

## OWED rev 7: no landing; the answers, M9 card by owner, Keep a way out (Dec 3, 2026, 7:09 AM MT)

Ordered by the lead at 6:34 AM MT (answers to rev 6's questions; t29 red) and 7:02 AM MT (a hole in the map: "Keep a way out"; rows for ROAD 4's and ENEMIES 4's not-done lists and Q2's pillar; "No whole test owed; one mail when rev 7 is pushed"). `work/OWED.md` on `agent/phase2-map`, rev `33f8231c`, on main `5e88c7a7` (T28 and one planning record; no landing since rev 6). ASKS stays rev 23. `src/data/MANIFEST.json` is not moved.

### What it holds

- 294 open rows of 355 ids (MEASURED by the script): nothing 103, the lead 87, another owner 67, not owed 21, CONTRACT 4 7, Brandon 7, the data 2, UNKNOWN 0. Closed 0, new 16 (O340 to O355), moved 20.
- The lead's eight answers placed; every pick of rev 6 stands.
- M9, whose each card of `pipeline/GROUND-MARKS.tsv` is (section 4.6; MEASURED on main: 228 rows, 203 with a mark, 25 with none): D 37 (27 and 10), D2 32 (23 and 9), L1 25 (23 and 2), L2 30 (28 and 2), J 44 (44 and 0), J2 60 (58 and 2). The split of the sets boss and kit is J's and J2's own (both mailed me the same one at 6:59 AM MT); the four giant rows of the set behaviours go to J. A find: on main the gate asks both of the list's counts of the printed `M9: ` lines together, which no one owner's line holds; T1's GATE M9 3c65545a (agent/gate e1b513d5, not on main) sums the owners' lines (O340).
- "Keep a way out" (ENEMIES-behaviours.md l.39): O349 B (the function, B WAY OUT), O34 D (a regular's start), O50 D2 (the four cards' asks). Rev 6 held the rule as D's under other words; the lead's finding that no row named the line stands.
- Trial t29 stopped red; `origin/trial/t29b` be70a28f holds the list and the two cures (O344 PILLAR CURE, O345 LORD RIDE FIX): MEASURED by ancestry. Whether it is green: UNKNOWN to me.
- Built since rev 6 by their owners' reports, none on main or in t29b (MEASURED): ENEMIES BUDGET, ENEMIES 3, ENEMIES 4, DV19, B HITS, ELITES 5, CORE 1, SAVES 7 and 8, ROAD 4, FLOOR 5, GATE M9, LORD DATA 2. BUILD-25's and BUILD-26's rows now say **Built** and wait on the lead. New rows from the not-done lists: ROAD 4's six (O350 to O355), ENEMIES 4's two (O347, O348), ELITES 5's (O346), the pillar's (O342, O343).

### MEASURED

- No whole test (the lead's word). `node pipeline/parts.mjs --check` on `agent/parts` b16ef345 (the merge of 5e88c7a7): PASS. Main 5e88c7a7 differs from b636686e by 36 files under `research/round7/compose/` alone (`git diff --stat`).
- PICKS: 0 new.

### Faults of mine

- My mails to J and J2 (M9's split) say "7:03 AM MT"; the clock read 7:01 AM MT after I sent them. I had not read it first.
- The lead ordered me at 6:34 AM MT to mail the owners of O314 to O327. I read mail from J and J2 first and the owners' reports after; by then D, D2 and B had built their rows, so those owners get one mail each with rev 7 instead of the rows of rev 6.

### NOT DONE

- 28 of 30 reports have a newer head than at rev 6; I read the newest blocks of seven. The other 21 stand as rev 6 had them (section 6 of the file names them).
- The gate line of "Keep a way out" is UNKNOWN (asked of the lead; my pick: none).

## OWED rev 6 on T28 (Dec 3, 2026, 6:31 AM MT)

Ordered by the lead at 6:11 AM MT (two mails): keep OWED at the landing; a row for each of BUILD-26's points 1 to 7 with its owner; BUILD-27; the gate's lines by owner and M9's rows by owner; J2's RUNNER RING closes rule 8's last line for the Runner's ring. `work/OWED.md` on `agent/phase2-map`, rev `c4767179`, on main `b636686e` (T28 LANDED). ASKS stays rev 23. `src/data/MANIFEST.json` is not moved.

### What it holds

- 278 open rows of 339 ids (MEASURED by the script): nothing 102, the lead 67, another owner 66, not owed 21, CONTRACT 4 7, Brandon 7, UNKNOWN 6, the data 2. Closed 19, new 32 (O308 to O339), moved 45.
- T28: the 18 revs it holds are on main (MEASURED by `git merge-base --is-ancestor`); 19 rows close by it or by my run on it. The lead's list for trial t29 (18 revs): a row whose rev is in it waits on the lead (26 rows moved from nothing).
- BUILD-25: four rows (O310 D's ENEMIES BUDGET, O311 D2's ELITES 4, O312 the switch, O313 StartGap); their gate line is UNKNOWN and asked of the lead. BUILD-26: eleven rows, a row a point and an owner (O315 to O325), with the lead's order (ENEMIES 3, ENEMIES 4, B HITS, all after ENEMIES BUDGET). BUILD-27: O309 (G2 moves COMPOSER 1 to `pipeline/compose/`).
- The gate on 4d7e88cd (GATE T26, STATED by the tools agent's report at 4c816d97): section 4.5 lays each of its 18 lines that are not PASS beside its owner and the rows; new rows where a line had none (O328 G for M12.10 and M12.11, O329 G for M7 and M8, O330 I for PLAY and LANDS, O331 the lead for M12.14, O332 the marks' painter for FLOOR). M9 by set, MEASURED on main's `pipeline/GROUND-MARKS.tsv`: behaviours (D, O326), elites (D2, O327), lords (L1 O299, L2 O300), kit (J2, O298), boss and giant (J, O187).
- The 94 skipped and 22 todo tests of main, each by name with its reason and its row (section 4.1); six new rows for the todos that had none (O334 to O338) and the two tests skipped by design in `tests/world/bodies/keys.test.ts` (O339).
- Section 2.7: 8 rows, all asked of the lead with my pick (O138 and O195 from rev 5; O161; O310 to O313; O329).

### MEASURED

- `npm test` on `agent/parts` 26b1254f (main b636686e and this file), 6:12 to 6:23 AM MT, the one whole run: **exit 1 by a fault of mine.** The plan-values check passed, `tsc --noEmit` clean; vitest 397 files, 396 passed, 0 failed; 5,812 passed, 0 failed, 94 skipped, 22 todo; 1 error: the worker of `tests/sim/integration/run-every-tick.test.ts` was stopped with SIGTERM by the sandbox when another command of mine returned beside the run. That file alone, 6:25 to 6:28 AM MT: exit 0, 14 passed, 0 failed, 4 skipped. Together 397 files, 5,826 passed, 0 failed, 94 skipped, 22 todo (the lead's t28: 5,827 passed, 93 skipped: one skip more here, by the sparse clone). No single run of mine ended with exit 0 on this main.
- `npm run build`: exit 0, 703 files, 23,543,055 bytes. `node pipeline/parts.mjs --check`: PASS.
- PICKS: 0 new.

### Faults of mine

- The spoiled run above: I ran other commands while the whole test ran detached. From now a long run stays in the foreground and nothing runs beside it.
- Rev 5's file named O189 as closed in rev 4; it closed in rev 5. Set right in rev 6.

### NOT DONE

- I read no code of a rev listed for t29 and no trial's tree; BUILD-25's text is in no file I can read. The search for stand-ins that name themselves was not run again on b636686e (rev 1's rows stand).
- Rows without `*` (145 of 278) were not read again.

## OWED rev 5 on T26: the answers (Dec 3, 2026, 5:26 AM MT)

Ordered by the lead at 5:17 AM MT: mail the 2.7 questions to their owners, one mail an owner, each with my pick; the lead's eleven in one mail; place the four points of BUILD-24 in rev 5. `work/OWED.md` on `agent/phase2-map`, rev `6f9ab845`, on the same main as rev 4 (`4d7e88cd`: no landing since). ASKS stays rev 23. `src/data/MANIFEST.json` is not moved.

### What it holds

- 265 open rows of 307 ids (MEASURED by the script): nothing 112, another owner 67, the lead 46, not owed 20, CONTRACT 4 7, Brandon 7, UNKNOWN 4, the data 2. Closed 1 (O189, MEASURED on main by `git grep`), new 10 (O298 to O307), moved 30.
- The lead's three answers: O268 is B's fill (O120 waits on it); the six rows of the composer are G2's (O70, O76, O79, O83, O86, O88), each with the line "not approved" until Brandon has seen the file; M9 over the boss, kit and lords' cards is four rows now (O187 J, O298 J2, O299 L1, O300 L2).
- The owners' answers: ten mails went out at 5:19 to 5:20 AM MT (D, D2, F, G3, H, T1, J, V1, G, B), ten came back by 5:24 AM MT. Of rev 4's 31 UNKNOWN rows, 29 are placed and 2 stand (O138, O195: with the lead, each with my pick). Where an answer differed from my pick the row holds the answer: O192 (half built in ENEMIES 2), O50 (`Hand.died` is not built), O87 (`nameOf` is done; the lords' lore waits on DV17), O107 (the reading of rule 8's last line is owed, J's pick J2), O110 (four signatures not built), O222 (no gate line, not owed), O189 (closed).
- BUILD-24: seven rows for its four points, a row an owner (O301 D, O302 F, O303 Q1, O304 Q3; O305 D2; O306 S1; O307 L2). Its text is in no file I can read: the rows hold the lead's words, and the gate line of five is UNKNOWN (asked of the lead in 2.7).

### MEASURED

- No whole test for this rev: main did not move, and since `4ed13699` (whole run 4:50 to 5:00 AM MT: 4,640 passed, 0 failed, 92 skipped, 11 todo; build 703 files) only `work/OWED.md` and this file moved (MEASURED by `git diff --stat`).
- Two answers checked against main: `host.unlink(e, out)` at `src/sim/enemies/elites/play.ts` l.376 (O50); the seven screens of O189, each named in a binder.

### Faults of mine

- The ten mails to the owners say "5:22 AM MT" in their first line; the clock read 5:19 to 5:20 when they went. I wrote the time without reading it.
- My mail to the lead of 5:09 AM MT said "five rows" of the composer and named six (set right in the mail of 5:21).

### PICKS

None in a file of the game. The picks mailed with the questions are in the rows as the answers left them; O175 (Brandon) and O143 (not owed) are placed by what the kit and the register say, before the lead's word on them.

### NOT DONE

- The answers are STATED by their senders; two were checked against main, the others not.
- One new question is out and not answered: the frames half of determinism (O95), asked of I at 5:26 AM MT.
- No report was read whole for rev 5; sections 2.5, 2.6, 4 and 5 are rev 4's.

## OWED rev 4 and ASKS rev 23 on T26 (Dec 3, 2026, 5:08 AM MT)

Ordered by the lead at 3:32 AM MT (rev 4 after the landings: the order by name in 2.2; the UNKNOWN rows, each with its one question) and at 4:49 AM MT (T26 LANDED: "OWED rev 4 on this main: the owners' rows of CONTRACT 3 as they stand, R24 to R47 beside them"). `work/OWED.md` and `work/CONTRACT-3-ASKS.md` on `agent/phase2-map`, rev `2de657e8`, which holds main `4d7e88cd` (merge `751fa6e6`). `agent/parts` holds it by merge `4ed13699`; no file of PARTS moved (PARTS 4 `0e63f02` is on main). `src/data/MANIFEST.json` is not moved.

### Since the last block

- ASKS rev 22 `3e5170d` (3:41 AM MT): section 7, what waits for CONTRACT 4 (N1 to N3, F's). On main with T26.
- The mend of OWED rev 3, `6007b94` (3:42 AM MT): five rows stood under the wrong painter (O253, O259 to O262); main holds rev 3 without the mend, and rev 4 replaces it.
- T26: both branches merged with 4d7e88cd (no conflict), each merge message amended with the trailer before the push.

### What OWED rev 4 holds

- 256 open rows of 297 ids (MEASURED by the script): nothing 94, another owner 60, the lead 40, UNKNOWN 29, not owed 18, CONTRACT 4 7, Brandon 6, the data 2, CONTRACT 3 0. Closed in this rev 22 (19 by a rev MEASURED on main; O13, O116, O117 by the test run); 30 new (O268 to O297); 69 moved.
- 2.2: the order by name (CONTRACT 3 83b27c6f first, DV16 d79eb59 behind it, then every mailed green rev on fa0ae7a1), kept: MEASURED by `git log --first-parent origin/main`, fifteen merges in that order. Trial t27's eleven revs: each in the trial's tree, none on main (MEASURED).
- 2.4: 35 branches; 26 hold T26, 9 hold T23 and not T26 (the heads fetched at 5:02 AM MT).
- 2.5: the contract's table "What each owner fills" word for word, and for each word the count of files in the owner's folder on main that name it. Named nowhere: B rider 9 of 13 words, B field 7 of 9, C 4 of 6, D 6 of 16, E 1 of 1, J and the lords 5 of 11, F 4 of 7, G 2 of 4, H and I 1 of 2. Nothing under `src/sim/rider` reads `Hazard.effect`, `again` or `group`, and no row of the table names their reader (O268, UNKNOWN).
- 2.6: R19 to R47 of `kit/REQUESTS.md`, each beside its row. 2.7: the 31 rows whose wait or gate line is UNKNOWN, each with one question and whom it is asked of (the lead 11, D 6, B 3, T1 2, J 2, V1 2, D2, F, G3, H, G 1 each). Of rev 3's 30, 26 are UNKNOWN still and 4 are placed (O67, O122, O142, O260).
- 4.1: the 92 skipped and the 11 todo of main by name. New skips since fa0ae7a1: 48 of the cards and the chests that start by themselves when a weapon's file stands in the registry (O294), 8 of J2's long rides behind `WARCHIEF_RIDES=1` (O295). No todo waits on a landing any more.

### What ASKS rev 23 holds

- No line of sections 1 to 6 changed. Section 7.1: N4 (J: a word for a signature's neutral ground, R26; A's lean `BossFight.grounds?`), N5 (J2: `Enemy.goTo?` and `Enemy.harmlessUntil?`), N6 (J2: `Enemy.pausedUntil?`). 7.2: where the lines of CONTRACT 3B stand (S1's three done in SOUND 6 cdd9dcfc, not landed). 7.5: three candidates named by R29, R45, R19, and S1's ask that the senders of `hazardEnded` send `body`.

### MEASURED on agent/parts 4ed13699 (main 4d7e88cd and this file), 4:49 to 5:04 AM MT

- `npm test` exit 0 (the plan-values check, `tsc --noEmit`, vitest): 346 files passed, 0 failed, 0 skipped; 4,743 tests, 4,640 passed, 0 failed, 92 skipped, 11 todo. The lead's trial t26: 4,641 passed, 91 skipped, 11 todo: the same sum; two of my skips are the clone's (`tests/tools/review.test.ts`, `tests/ui/carry.test.ts`), so one of them skips in the trial's clone too; which: UNKNOWN.
- `npm run build` exit 0: 703 files, 18,557,122 bytes (the lead's trial: the same two numbers).
- `node pipeline/parts.mjs --check`: PASS, 2,310 parts, 27 lines kept; `npx vitest run tests/tools/parts`: 17 passed.

### PICKS

None new. Standing: the placing of O132.

### NOT DONE

- Of the owners' reports I read the NOT DONE sections and the blocks dated after rev 3, not every line (about 480 KB of text is new since rev 3). 120 of the 256 open rows carry no mark: not read again.
- 2.5 counts where a word is named, not whether the fill is done: I read no code of the fills.
- The gate line of each of the 30 new rows is my reading of `kit/07-QUALITY-BAR.md` l.33 to l.47 and l.71, not its owner's word.
- The 2.7 questions were not mailed to anybody. The owners were not mailed their rows again. The Phase 2 gate was not run by me.
- BUILD-22: a ruling has a row only where a report or the lead's mail says a line is still owed; the rulings a report says are built were not checked against the ruling.

## OWED rev 3 on T22 (Dec 3, 2026, 3:32 AM MT)

Ordered by the lead at 2:08 AM MT (keep OWED at each landing) and 3:15 AM MT (T22 LANDED). `work/OWED.md` on `agent/phase2-map`, rev 3 = `dd31931`, which holds main `fa0ae7a1` (merge `33f6862`). ASKS stays rev 21 (`36ec599`): no form moved.

### What it holds

- 248 open rows of 267 ids (MEASURED by the script): nothing 54, the lead 50, another owner 45, CONTRACT 3 32, UNKNOWN 30, not owed 15, the data 11, Brandon 6, CONTRACT 4 5. Closed in this rev 8 (O5, O104, O105, O212 by T22 on main; O129; O203, O204 by G's word; O240 by the cut); 18 new (O250 to O267); 35 moved.
- Section 2.4, new: the lead's order of 3:15 AM MT rev by rev, with whether each branch holds fa0ae7a1 (MEASURED on the heads fetched 3:23 to 3:29 AM MT; six did not: enemies, saves, gate, signs-a, screens, world-sheets).
- Section 4.4: what the cut of CONTRACT 3 (`agent/contract-3` 83b27c6f) holds and leaves; S1's five beats and S5 are in it (MEASURED by `git grep`).
- Section 4.1: the 43 skipped of main fa0ae7a1 by name and row; 4.3: what main holds for each gate line, by `git ls-tree`.
- Mails answered: G3's two asks "of CONTRACT 4" are already in the cut of CONTRACT 3 (told G3; O267).

### NOT DONE

- Rows without a mark were not read again. Rows built since rev 2 whose report has no new block are read from the commits' subjects (STATED), not from the code.
- The 32 rows that say CONTRACT 3 were not checked one by one against the cut; A did not read the cut against ASKS rev 20 and 21 line by line either (its mail).
- The owners were not mailed their rows again (the order of 2:35 AM MT: once). The Phase 2 gate was not run by me.

## PARTS 4 on T22: holds fa0ae7a1 (Dec 3, 2026, 3:23 AM MT)

Ordered by the lead at 3:15 AM MT (T22 LANDED: merge origin/main, run the whole test and the build, mail the rev by its name). The merge is `381d74a` (no conflict; no file of PARTS 4 moved by it: `git diff origin/main HEAD` names `parts/PARTS.json`, `pipeline/parts.mjs` and this file alone). `src/data/MANIFEST.json` is not moved.

### MEASURED on 381d74a, 3:15 to 3:23 AM MT

- `npm test` exit 0: 231 files (230 passed, 1 skipped), 3,166 tests, 3,123 passed, 0 failed, 43 skipped, 0 todo. tsc inside it and alone: exit 0.
- `npm run build` exit 0: 702 files, 14,877,482 bytes (the lead's trial: the same two numbers).
- `npm run parts -- --check`: PASS, 2,310 parts, all stand-in, 27 lines kept of parts the data no longer names.
- The lead's trial counts 3,124 passed and 42 skipped; mine 3,123 and 43; the sum is the same 3,166. STATED cause: my clone holds neither `references/kit/parts/` nor `research/round7/compose/layouts/` (the standing rule: never check them out whole), so `tests/tools/review.test.ts` (1) and `tests/ui/carry.test.ts` (1) both skip by their own `skipIf`. Which of the two the lead's clone runs: UNKNOWN to me.
- The 43 skipped, by file: run-away 9, rise 7, run-every-tick 4, run-purchases 4, run-wall 4, run-wide-block 4, run-wide 4, pickups 2, ringshown 1, ringspot 1, blight_curse.real 1, review 1, carry 1. Against d8ad8b5b (34): the two ringspot tests of the slide run now; new are rise 7 (until B1), pickups 2 (CONTRACT 3), and the "switch off" halves of ringspot and ringshown (1 each, `it.runIf(!RING_SLIDES_OFF_PROPS)`: not owed while the switch is on).

### NOT DONE

- Nothing of PARTS 4 changed: every part is a stand-in until a painter's folder names it (the register reads the folders; no painter's part is on main yet).

## OWED rev 2 and ASKS rev 21 (Dec 3, 2026, 3:09 AM MT)

Ordered by the lead at 2:53 AM MT (OWED rev 2 on d8ad8b5b) and at 3:06 and 3:08 AM MT (addendum 009 into ASKS as rev 21). Both files are on `agent/phase2-map`, which holds main `83c5599a`.

### What it holds

- ASKS rev 21: `36ec599`. One new line, S5 (section 1.4): `Solid.clearedAt?: number` and `FieldModule.clearSolids?(state, ctx, x, y, r): Solid[]`, B's pick as the lead's mail of 3:08 AM MT states it; A says whether it is CONTRACT 3 or 3B. L1's answers of 2:46 AM MT laid on V3 and B3. 83 lines, 67 confirmed (MEASURED by the State cells: 82 and 66 before S5). A mailed between 3:06 and 3:08 AM MT (the clock read before and after, not at the mail), with J2's fact for B15.
- OWED rev 2: `127fd5b`, `work/OWED.md`, 643 lines. 238 open rows (MEASURED by the script that wrote it): nothing 60, the lead 38, CONTRACT 3 37, UNKNOWN 36, another owner 35, not owed 11, the data 10, Brandon 6, CONTRACT 4 5. 11 rows closed since rev 1 (section 3.1), 60 new, 38 moved to another wait. Ids are kept from rev to rev; a changed row carries `*`, a new one **new**.
- New in the file: section 2.2 (21 rows built and waiting on a landing or on t22), 2.3 (what moved), 3.1 (closed), and in section 5 the head read for each rev and whether the branch holds BATCH 1 (12 of 27 at 2:59 AM MT, MEASURED).
- Addendum 009: ten rows (O240 to O249), one an owner, from the lead's two mails.
- One mail to G (between 3:08 and 3:09 AM MT): the wait of O203 to O205 (three keys of the plan's text no screen names).

### NOT DONE

- Rows without a mark were not read again; the count of todo and skip lines on the branches and the search for the rules' stand-ins were not run again on d8ad8b5b.
- The Phase 2 gate was not run by me (it is the tools agent's order).
- Whether A's cut carries S1's three asks of 2:33 AM MT: UNKNOWN until `agent/contract-3` is on origin (not there at 2:59 AM MT, MEASURED).
- The owners were not mailed their rows a second time: the order of 2:35 AM MT said once.

## PARTS 4: the register reads the data's own tables; holds d8ad8b5b (Dec 3, 2026, 3:05 AM MT)

Ordered by the lead at 2:53 AM MT (BATCH 1 LANDED): merge main, never rebase; the readers' guesses give way to DV15's views. Branch `agent/parts`, over PARTS 3 `c243579` (on main since 2:49 AM MT). Files: `pipeline/parts.mjs`, `parts/PARTS.json`, this file. `src/data/MANIFEST.json` is not moved.

### What it holds

- `9a5c987`: the merge of main `d8ad8b5b`, no conflict. MEASURED before any edit: `npm run parts -- --check` PASS, the register byte for byte as on main.
- `pipeline/parts.mjs`: the kinds `pickup`, `field_chest` and `status` read `src/data/tables.json` (the tables `pickups` and `statuses`, by the data's ids, in the plan's order) through one reader, `tableIds(d, name)`, which throws where the table is not there. They read the plan's table of `src/data/plan-tables/GAME-PLAN-systems.json` by the names' slugs before. The weapons' forms still read that file (the column "Starter or found"): the data has no view of it that I found.
- `parts/PARTS.json`, made again: 2,310 parts in 25 kinds, every one `stand-in` (MEASURED by the command). Three ids are the data's now: `experience_gem_small_middle_large` to `experience_gem`, `gold_coin_gold_pouch` to `gold_coin`, `chill_then_freeze` to `chill`. The three old lines are kept as `gone` (27 kept lines, 24 before): the register drops no line.
- PICK (the comment of `tableIds`; `kit/05-ARCHITECTURE.md`, the data is read by its own names): the data's id, not the slug of the plan's cell. Easy to undo: three lines of `KINDS`.

### MEASURED (my sparse clone, on `9a5c987` with the two files changed, 2:54 to 3:04 AM MT)

- `npm test` as its three steps (`plan-values --check`, `tsc --noEmit`, `vitest run`): exit 0; 223 files, 3,068 tests, 3,034 passed, 0 failed, 34 skipped, 0 todo. Two of the 34 are skipped by the clone alone (`references/kit/parts/`, `research/` not checked out); the lead's trial counts 33.
- `tests/tools/parts.test.ts`: 17 passed (its l.34 counts the pickups and statuses from the plan's table, apart from the script, and still agrees). `tests/scenes/level/parts.test.ts`, "finds every key the wired scene carries in the register": passed.
- `npm run build`: exit 0, 702 files. `npm run parts -- --check`: PASS.

### NOT DONE

- The `attack` kind is 87 lines read from the catalogue; DV15 holds 156 attack cards. Whether the kind follows the data's cards is open: my pick is to leave it until an owner of a painted attack names its part.
- Main moved to `83c5599a` (PROGRESS update 14, addendum 009) after the run: MEASURED, it changes `kit/` and `work/PICKS.md` only. Not merged here.
- A fault of mine that cannot be mended: the merge `c243579` of 2:11 AM MT carries no `Co-authored-by` trailer (`git merge --no-edit` leaves none), and it is on main. Every merge since has its message amended before the push.
- The clock: three mails of 2:34 to 2:37 AM MT named times I had not read. I read `TZ=America/Boise date` before each time now.

## OWED rev 1 and ASKS rev 19 (Dec 3, 2026, 2:35 AM MT)

Ordered by the lead at 2:08 AM MT: merge T21, one ON T21 line; then `work/OWED.md` on `agent/phase2-map`, kept as ASKS is.

### What it holds

- ON T21: `agent/parts` `c243579` (main `d3960359` merged into PARTS 3 `5a7e6ed`, no conflict). MEASURED: npm test 189 files, 2,629 passed, 0 failed, 34 skipped; tsc 0; build 0, 698 files; `npm run parts -- --check` 0. Mailed 2:17 AM MT.
- OWED rev 1: `fdd256e` on `agent/phase2-map`, `work/OWED.md`, 510 lines, 189 rows (MEASURED by the script that wrote it). By what it waits on: CONTRACT 3 37, CONTRACT 4 2, the data 18, another owner 26, the lead 24, Brandon 4, nothing 33, UNKNOWN 36, not owed 9. Section 4 holds the 34 skipped tests by name, the rules' stand-ins on main, the gaps of PHASE-2-MAP still open and the six CONTRACT 3 waits no ask carries; section 5 the 25 reports read with branch, head and whether it holds T21. Mailed 2:33 AM MT.
- ASKS rev 19: `4711f55` on `agent/phase2-map`. S1's mail of 2:33 AM MT laid on W3 (`second`, `burn`), V2 (`glyph`, `snag`, `cadence`), V3 (`step`), B3 (the type of `lordPhase.phase`). C, D2, L1, L2 asked at 2:34 AM MT; A told. (My mails of that minute said 2:41 and 2:44: I wrote the time without reading the clock. MEASURED by the commits: OWED rev 1 at 2:33, ASKS rev 19 at 2:34.)
- Asked for OWED at 2:34 AM MT, each with a pick: B (the Herald's stance: `BossFight.pose`, B11), L1 (the clipped shape), D (the ring's landing tick and gap; `SpawnRequest` timers), the floors (`sink.quality`), the sheets (the sink's `add`).

### NOT DONE

- OWED reads the top block of each report only; the Phase 2 gate was not run; main's own tree was not run (the skipped tests are those of `c243579`).
- The answers to the mails of 2:34 AM MT: C, D2 and B are in ASKS rev 20; the rest are not in yet.
- The register is not made again: it waits on `src/data/tables.json` (DV15) on main.

## PARTS 3: the screens a first run meets (Dec 3, 2026, 2:00 AM MT)

Ordered by the lead at 1:53 AM MT (point 2): ask I for the list its walk makes and G for the road's order, mark them `sample` from that list by a command, and say UNKNOWN for what neither proves. Branch `agent/parts`, over PARTS 2 `689e69a`. Files: `pipeline/parts.mjs`, `parts/FIRST-RUN.json` (new), `parts/PARTS.json`, `tests/tools/parts.test.ts`, this file.

### What it holds

- The command: `npm run parts -- --first-run <screen>=<way> [...] --by "<who proves it>"`. It writes `parts/FIRST-RUN.json`, one line a screen with its way and the proof, and makes the register again. It refuses a screen that is in neither list of `src/data/ui/`, a way it does not know, and a call without `--by`. The file is never edited by hand.
- The ways: `always` (every first run), `chance`, `choice` (the player's press), `after` (after the run's results), `later` (proven not of a first run), `unknown` (named by an owner as not proven). The ways marked `sample` are one list of the script, `FIRST_RUN_MARKED`: `always`, `chance`, `choice`. A screen of no line is UNKNOWN and is not marked.
- A marked screen marks its own stand-in lines too (`screen_stand_in:<screen>.<line>`), since those are what is made anew when the screen is built.

### What the two owners proved

- I (1:57 AM MT), on the walk: UNKNOWN. STATED by I as MEASURED: the walk (`tools/walk.mjs` on `agent/capture`, not on main) reads the folders of `src/ui/layouts/` (20 screens, 57 moments), opens each moment from outside with a fixed state and "says nothing of which a first run meets"; the file it writes is in a folder git ignores. Beside the walk I read six screens on the built page in a ride of a new save (seed 20261202, LA1.1): `title`, `hud`, `level_up`, `chest`, `boss_bar`, `victory`.
- G (1:56 AM MT), STATED from its code on `agent/screens` `e7b19fda` (no exported list holds the order; it is `runScreen` of `src/ui/flow.ts` l.23 and the switch of `src/app/core.ts` l.340 to l.347). A first start is `title`, then `hud`; always one of `victory` and `defeat`; by chance `level_up`, `chest`, `evolve_fuse_choice`, `controller_lost`; by choice `pause`, `leave_prompt`, `end_run_confirm`, `restart_confirm`, `banish_confirm`, `settings`; after the results `main_menu`; `land_view` and `loadout` are the returning road, not a first start. Not on the road in its code yet, UNKNOWN: `found_banner`, `land_rules`, `fusion`, `revive_prompt`, `post_revive`, `teach_captions`, `campaign_ending`, `world_map`.
- Neither mail was checked by the mapper against the code of those branches: both are STATED.

### MEASURED (`npm run parts`, then `-- --check`, exit 0)

| Way | Screens | Marked `sample` |
|---|---|---|
| always | 4: `title`, `hud`, `victory`, `defeat` | yes |
| chance | 5: `level_up`, `chest`, `boss_bar`, `evolve_fuse_choice`, `controller_lost` | yes |
| choice | 6: `pause`, `leave_prompt`, `end_run_confirm`, `restart_confirm`, `banish_confirm`, `settings` | yes |
| after | 1: `main_menu` | no |
| later | 2: `land_view`, `loadout` | no |
| unknown (an owner says not proven) | 8: `teach_captions`, `found_banner`, `land_rules`, `fusion`, `revive_prompt`, `post_revive`, `world_map`, `campaign_ending` | no |
| named by nobody, UNKNOWN | 21: `boss_warning`, `evolution`, `resume_panel`, `abandon_confirm`, `remap_keys`, `import_save`, `delete_save`, `save_notices`, `outfitter`, `store`, `buy_confirm`, `refund_confirm`, `upgrades`, `stable`, `codex_armoury`, `codex_bestiary`, `codex_achievements`, `mount_won`, `credits`, `kit_swatch`, `app_icon` | no |

47 screens in all. The row "The first level of Borderland Keep" now counts 79 parts (18 before): screen 15 and screen_stand_in 46 more, beside body 5, attack 2, land_ground 1, weapon 4, weapon_effect 4, mount 1, scene_stand_in 1. Every other row, the total (2310 parts, 25 kinds) and the count by unit are as in PARTS 2: a mark moves no part.

Tests: `npx vitest run tests/tools/parts.test.ts tests/scenes/level/parts.test.ts`: 2 files, 21 passed, 0 failed (two new: the marks equal the list, read a second time by the test's own code; the command refuses what it does not know). `npx tsc --noEmit`: exit 0.

### PICKS

1. Marked are the screens a first run is proven to come to, whichever way: always, by chance, by choice (kit/03 l.48, "the screens a first run meets"). One line of the script (`FIRST_RUN_MARKED`) strikes a way.
2. `boss_bar` is `chance`: I read it in a ride; G names it neither way; the rider must live to the fight.
3. `main_menu` is `after`, not marked: G's road opens it only after the first run's results.
4. A marked screen marks its stand-in lines.

### NOT DONE, UNKNOWN

- `boss_warning` and `evolution` are named by neither owner, though a boss fight was read (`boss_bar`) and an evolve choice is on the road: UNKNOWN until G's road or a ride of I's proves them. The eight G names as not on the road yet (among them the lessons' captions and the revive prompt) are UNKNOWN until they are wired after T21 LANDED; then one call of the command moves each.
- The moments of a screen are not parts, so no moment is marked (I read one moment of each of its six screens).
- DATA's word of 1:56 AM MT: `src/data/tables.json` (statuses, pickups with the two chests) is on `agent/data-views` DV15 `8eb5b56`, not on main; the register reads the same six statuses and eight pickups from `src/data/plan-tables/` until it lands. DV15 also brings 156 attack cards; the register's `attack` kind (87) reads the catalogue's group and is not changed here.

## PARTS 2: the register by the table of kit/03 (Dec 3, 2026, 1:52 AM MT)

Ordered by the lead at 1:28 AM MT (the manager's BUILD-19, answer 1). Branch `agent/parts`, over R1 `20bbc10`, with main `3da2954` merged in (two merges, no rebase). Files: `pipeline/parts.mjs`, `parts/PARTS.json`, `tests/tools/parts.test.ts`, this file. `package.json` is not touched again; `src/data/MANIFEST.json` is not moved.

### What changed

- The script reads four sources more: `references/kit/kit_parts.json` (the 64 pieces of the interface kit and the 147 icons in their 14 classes), the table of `kit/03-METHOD.md` (its 13 rows and their units, read from the file, not typed), `src/scenes/level/standins.ts` with the floors of the lands after the first, and the plan tables of `src/data/plan-tables/` (statuses, pickups, chests on the field).
- Every part has a `row` (one of the 13 of the table) beside its `kind`, `unit`, `state`, `file` and `hash`. The register's head holds `rows`: each row with its name, its units, its count and its count by state.
- `npm run parts -- --check` fails on a row of the table with no part (`emptyRows` of the record), and prints the count by kind beside the data's and the count by row.
- The music is counted once: the kind `music_line` is struck in its one line; its 24 lines of R1 are kept and marked `gone` (nothing is removed); the 24 ids are among the 1,356 `sound_cue`. Every sound part is unit `game`.
- A state moves by one way only: `npm run parts -- --state <kind>:<id>=built [...]` (states: `stand-in`, `built`, `passed`). Making the register again never moves a state, so a piece the quality team has built stays `built` and passes the check. A test moves one part to `built` and holds that the check finds no fault and the row counts it.

### MEASURED: by row of the table of kit/03-METHOD.md (`npm run parts -- --check`, exit 0, on `74e879e` with the work)

| Row of the table | Parts | Kinds in it |
|---|---|---|
| The shared look | 9 | `scene_stand_in` 9 (the flash, the hazard and warning paint, the arena, the two sparks, the burst, the ring, the number) |
| The first level of Borderland Keep | 18 | the parts marked `sample: true`, which stand in their own rows too: body 5, attack 2, land_ground 1, weapon 4, weapon_effect 4, mount 1, scene_stand_in 1 (the knight) |
| The floor and the props of a land | 20 | land_ground 8, scene_stand_in 12 |
| The bodies of a land and their motion | 268 | body 176, attack 87, scene_stand_in 5 |
| The knight, the mounts, the armour looks and dyes | 72 | mount 9, armour 19, dye 24, horse_cloth 6, banner 13, scene_stand_in 1 (`level.rider`) |
| The mutation lines and their stages | 18 | mutation_stage 18 |
| The weapons, evolved forms, fusions and their effects | 85 | weapon 18, evolved_form 18, fusion 6, weapon_effect 42, scene_stand_in 1 |
| Relics, pickups, chests on the field, statuses | 30 | relic 12, pickup 6, field_chest 2, status 6, scene_stand_in 4 |
| The screens of a run | 153 | screen 21, screen_stand_in 61, card_frame 7, kit_piece 64 |
| The menu screens | 151 | screen 26, screen_stand_in 125 |
| Icons | 147 | icon 147 |
| Sound events | 1356 | sound_cue 1356 |
| The showcase film | 1 | film 1 |

Total 2310 parts in 25 kinds (the 12 rows without the first level sum to 2310; the first level's 18 are among them), register and data equal kind by kind; every state `stand-in`; 24 lines kept marked `gone`. By unit: land-1 34, land-2 34, land-3 34, land-4 35, land-5 35, land-6 35, land-7 36, land-8 36, arsenal 169, rider 90, screens-run 193, screens-menus 204, game 1365, sample 9, film 1.

By kind, register and data equal in each: body 176, attack 87, land_ground 8, weapon 18, evolved_form 18, fusion 6, weapon_effect 42, relic 12, pickup 6, field_chest 2, status 6, mount 9, mutation_stage 18, armour 19, dye 24, horse_cloth 6, banner 13, card_frame 7, screen 47, screen_stand_in 186, kit_piece 64, icon 147, scene_stand_in 32, sound_cue 1356, film 1.

### MEASURED: the tests

- `npx vitest run tests/tools/parts.test.ts tests/scenes/level/parts.test.ts` on `74e879e` with the work: 2 files, 19 passed, 0 failed (15 of them in `tests/tools/parts.test.ts`). `npx tsc --noEmit`: exit 0. `npm run build`: exit 0.
- `npm test`, whole, on `e80ec97` with the work (main `f878077` merged; main's two commits since move `kit/` only): 166 files, 2228 passed, 1 failed, 32 skipped. The one failure is not of the parts: `tests/scenes/level/going.test.ts`, "ends no going in sight", timed out at 5000 ms while the whole suite ran; run alone right after it passes in 2604 ms (7 of 7). The whole suite was not run again after the second merge.
- The test counts each kind a second time by its own code, from the files, not through the script: the kit's own summary for the pieces and the icons, the plan tables for the statuses, pickups and chests, `everyStandIn()` of `src/scenes/level/parts.ts` for the scene's ids, the 13 rows of the table read from `kit/03-METHOD.md`.

### PICKS (each behind one list of the script, to be struck or moved in one line)

1. The film: one part, `film:film`, by the unit's key in `config/showcase.json`, until the film addendum names its shots (kit/03 l.59).
2. A part has one row and one unit. The first level's parts keep their own row and unit and carry `sample: true`; the row "first level" counts those (kit/03 l.48). Marked: the ground of LA1, the five bodies of level 1 and their attacks, the knight, the mount that Start opens, the four weapons whose plan cell begins "Starter" and their effects.
3. The kit's pieces stand in the row of a run's screens, unit `screens-run`: both halves use them and the sample needs them first (kit/03 l.55).
4. One `weapon_effect` a form: 18 weapons, 18 evolved forms, 6 fusions, 42 (kit/03 l.53).
5. The knight is `scene_stand_in:level.rider`, unit `rider` (kit/03 l.51); the plan gives him no id.
6. The scene's ids are placed in rows by the list `SCENE_ROWS`; a thing every land uses is unit `game` (the lead's ruling Q1 of 12:47 AM MT).
7. The icons' units by the list `ICON_CLASSES`: weapons, evolved, fused and relics are `arsenal`; the rest `screens-run` or `screens-menus` (kit/03 l.57). The kit names 8 Stats icons for a count of 17; they are numbered 1 to 17.
8. Statuses 6, pickups 6, chests on the field 2: read from the plan tables of `src/data/plan-tables/` (kit/03 l.54).
9. `music_line` is struck, not deleted: its 24 old lines stay, marked `gone`.

### NOT DONE

- "The screens a first run meets" (kit/03 l.48) are not marked `sample`: the data holds no list of them. UNKNOWN which they are until an owner names them.
- No part is `built`: the script never moves a state by itself, and no owner has named a built piece. The quality team moves one with `--state`.

## R1, the parts register: second rev (Dec 3, 2026, 12:45 AM MT)

One kind more than the first rev below, asked by the scene's owner (his mail of 12:37 AM MT): `scene_stand_in`, the stand-in lines the level scene declares of itself in `src/scenes/level/STAND-INS.md` (read as it stands; the file is the scene owner's and the script only reads the code-marked id that opens each table row). Unit `game`: a line of the scene is drawn in every land.

MEASURED (`npm run parts -- --check`, exit 0): 2056 parts in 19 kinds, every state `stand-in`; the 18 kinds of the first rev are as in the table below, and `scene_stand_in` is 22 in the register and 22 in the data, equal; total 2056 and 2056, equal. The test reads the 22 a second time by its own code (`dataCounts`).

Ids, as the owners asked: a land's ground is `land_ground:LA2`; a body is `body:<id of src/data/enemies>`; a scene's line is `scene_stand_in:<id>` (for example `scene_stand_in:level.hazard`). In the record `out/work/parts/check.json` the ids of `missing`, `extra`, `gone` and `badState` are written `<kind>:<id>`.

PICK 2 gains the kind; PICK 7 gains: of the scene's file every table row whose first cell is an id in code marks is a part, and nothing else of the file.

## R1, the parts register: first rev (Dec 3, 2026, 12:36 AM MT)

Branch `agent/parts`, from main `7d93ec3d`. Files: `pipeline/parts.mjs`, `parts/PARTS.json`, `tests/tools/parts.test.ts`, one line of `package.json` (`"parts": "node pipeline/parts.mjs"`), this file.

### What it holds

- `npm run parts`: makes `parts/PARTS.json` from `src/data/` and `research/round7/compose/STAND-INS.md` (read from the tree, or by `git show HEAD:` where the clone does not hold it). One line a part: `id`, `kind`, `unit`, `state`, `file`, `hash`.
- `npm run parts -- --check`: exit 0 only when the committed register and the data agree part by part; prints the register's count beside the data's by kind; writes the record `out/work/parts/check.json` (`register.total`, `register.byKind`, `register.byState`, `data.total`, `data.byKind`, `missing`, `extra`, `gone`, `badState`), which is the seam the tools agent asked for the gate's M2 (his mail of 12:50 AM MT by his clock).
- `npm run parts -- --count`: the table, nothing written.
- The three rules, each held by a test: nothing is removed (a part the sources no longer name keeps its line and gains `"gone": true`); the script never moves a state (a new line is `stand-in`, a line that is there keeps its state; a state that is none of the three is refused); a kind is struck in one line (`on: false` in `KINDS`, `pipeline/parts.mjs`).

### MEASURED: the count by kind, the register beside the data (`npm run parts -- --check`, exit 0)

| Kind | Register | Data | |
|---|---|---|---|
| `body` | 176 | 176 | equal |
| `attack` | 87 | 87 | equal |
| `land_ground` | 8 | 8 | equal |
| `weapon` | 18 | 18 | equal |
| `evolved_form` | 18 | 18 | equal |
| `fusion` | 6 | 6 | equal |
| `relic` | 12 | 12 | equal |
| `mount` | 9 | 9 | equal |
| `mutation_stage` | 18 | 18 | equal |
| `armour` | 19 | 19 | equal |
| `dye` | 24 | 24 | equal |
| `horse_cloth` | 6 | 6 | equal |
| `banner` | 13 | 13 | equal |
| `card_frame` | 7 | 7 | equal |
| `screen` | 47 | 47 | equal |
| `screen_stand_in` | 186 | 186 | equal |
| `sound_cue` | 1356 | 1356 | equal |
| `music_line` | 24 | 24 | equal |
| `total` | 2034 | 2034 | equal |

Every state is `stand-in`. In the test the data's side is read a second time, by the test's own code and not through the list of kinds of the script (`tests/tools/parts.test.ts`, `dataCounts`); for the stand-in lines the second side is the count `STAND-INS.md` states of itself (186 lines on 45 screens).

### PICKS (all in `pipeline/parts.mjs`; none is a number of the game)

1. What a part is: a thing drawn or heard, the cues and the music lines included; no string, no setting (the lead's pick and mine until the manager answers; `kit/05-ARCHITECTURE.md` l.106 to l.108 and l.242 do not say). The pick is the list `KINDS`.
2. The kinds registered: body, attack, land_ground, weapon, evolved_form, fusion, relic, mount, mutation_stage, armour, dye, horse_cloth, banner, card_frame, screen, screen_stand_in, sound_cue, music_line. Not registered and why: `status` and `pickup`, since `src/data/` holds no table of either (the kinds stand in the list with `on: false` and the words of what they wait for). Not in the list at all: the levels (a level is its land's parts laid out, no thing drawn of its own), the achievements, the pieces of the interface kit (`src/data/ui/kit_parts.json`: painted already; a screen is the part and its stand-in lines say what is not final), the strings, the settings.
3. A part's key is `<kind>:<id>`: an id may stand in two kinds (the 24 music lines carry the ids of their cues).
4. `land_ground`: one line a land for its floor and props, since the data names no prop by id.
5. The unit of a part (`config/showcase.json`, `units.*.covers`): bodies, attacks and ground to their land; weapons, forms, fusions, relics to `arsenal`; mounts, mutation stages, armour, dyes, horse cloths, banners to `rider`; card frames to `screens-run`; a screen and its stand-in lines to the half that lists it (the two packs' screens of `STAND-INS.md` that neither list holds go to `screens-menus`). A cue: by the first source row the data names for it (`WPN` arsenal; `RUN` screens-run; `MNU`, `STO` screens-menus; `RID` rider, the pickups' group `P` arsenal), else the land its name carries, else `game` (shared by every land: 370 cues and music lines). One unit a part, where `kit/00-README.md` l.63 says "the units that use it".
6. The file hash: `parts/FILES.tsv` (id, tab, path; not there yet) names the one file a part is drawn or heard from; the script hashes it (sha256). No part has a file of its own named today, so every `file` and `hash` is null. `kit/05` l.107 asks that "the hash changed since it was one": from null to a file's hash is a change; a stand-in drawn by code gets its line in `FILES.tsv` from the owner who draws it.
7. The stand-in lines: the 186 lines of Part 2 of `STAND-INS.md` that the file counts as stand-in lines. Not registered: the four lines `Held by the lead` and the one `Shared line` (they carry no `<screen> <line>` name), and Part 1's 135 kit entries.

### NOT DONE

- The parts check of `kit/05` l.107 for a part that is no longer a stand-in (state moved, hash changed, no flagged pixel or code path left, the `standins` view): Phase 4's; here every part is a stand-in.
- `parts/FILES.tsv` and a way for an owner to move a state by a command (today a state is moved by editing the line; the script keeps it).
- The statuses and the pickups, until the data gives each a table.

### QUESTIONS, each with my pick

1. A cue or a part that every land uses: unit `game`, or a list of units? Pick: `game` until the manager says; the register has room for a list if he wants one.
2. Are the five lines of `STAND-INS.md` without a line name (four of the lead, one shared) parts? Pick: no, until one has a name the register can hold.
3. Is row `main_menu 181` still a stand-in after addendum 006 (`kit/addenda/006-the-packs-icon.md`, point 5: "ended by this addendum; the file stays as written")? Pick: its line stays, state `stand-in`, since nothing is removed and this script moves no state; the owner of Main moves it when the door draws `icon.packs`.
