# The rows that wait on the lead, part 1 of 3 (O16 through O1627), sorted for his ruling

By the cards and chests builder (agent E), on loan to the lead (his mail ld8v, 4:13 AM MT, Dec 10, 2026).
No ruling here is mine and nothing of the game moves: this file sorts, the lead rules from it.

WHAT WAS READ. The keeper's `work/OWED.md`, rev 239, at 3550e2008ea238ef4643a5a4a5b35ab8b11c7c56 on
`agent/phase2-map` (read whole by `gh api`, no pack). The 466 open rows of its section 3 whose Waits-on cell
begins "the lead", sorted by id, cut 156 / 155 / 155 with the lords builder and the boss roles builder (the
boss roles builder's count by section 7 gives the same cut ids): part 1 is O16 through O1627, 156 rows.
Main is 817cc4b7e9933ebde92fd85ac76a8306f95982e7; the trial head of the third round is trial/t63,
0d336595002b4a2d9ac7680548fc8787c8db3e7f; main lies under it. Both fetched by their full sha (commits and
trees; a file is read by `git show SHA:path`).

THE WORDS. MEASURED = I ran it or read the line myself; STATED = the row says it; UNKNOWN = neither.
- "under main", "under t63", "under neither": MEASURED by `git merge-base --is-ancestor` on the short sha the
  row names. "under neither" also covers a sha my clone does not hold after both heads were fetched whole.
- "main l.N": MEASURED, the line read in the file of main 817cc4b7 at the time of writing.
- I ran no test and no build for this file. A row called MET is met by the file and the line named, not by
  a run of mine.

THE FIVE BINS. The lead named four; a fifth is laid here, PICK, because many rows fit none of the four and
he would otherwise find them forced into one:
- (A) MET: already true on main 817cc4b7, or on trial/t63 where said, by a file and a line read.
- (B) SETTLED BY THE PLAN: the line of game-plan or kit that settles it, and the ruling it gives.
- (C) A LOOK: it waits on the lead's eye: the sheet and what to look for.
- (D) BRANDON: it would change the game, or is his alone to give.
- (E) NONE OF THE FOUR, THE LEAD'S OWN: said which of three: E-date (already ruled by him, it waits on a
  phase or a landing he has named; no ruling is owed now), E-act (a run, a writing or a naming of an owner
  that only he does), E-ruling (a question the plan does not settle and no sheet shows; the question in one
  sentence).
A row in two bins is written with both, the first being what closes most of it.

## Rows 1 to 40 (O16 through O541), written Dec 10, 2026, 4:22 AM MT

- O16 (weapons_builder), the trail under the rear hoof point. **A.** The ten shas the row names for its
  landing (e1679bf6, 0d0cd1a3, 77f365dd, c9ba8442, 09987770, 889d53be, d5f70c96, c42150a4, 83dcaac4,
  748e4bd8) are all under main. The test: `tests/sim/weapons/fire_trail_hoof.test.ts` main l.143, "the Fire
  trail is laid under the rear hoof point (BALANCE-build.md l.149; contract 3, W5, Rider.rearHoof)". The rule
  itself is `kit/addenda/013-the-rear-hoof-point.md`, on main. No cure was owed (STATED, the lead's ruling).
- O95 (riders_builder), the 300 seeds and the rider who skips the Revive. **E-date.** Already ruled by the
  lead (STATED in the row): run once, on land 1, when he calls the tuning of land 1 (Phase 4). Nothing to
  rule now.
- O97 (capture_replay_builder), the judged list, 10 of 70 views set. **A for what the sha holds.** cf2d8a81,
  d7319a17, a38c2522, e2ec7402 and a4863472 are under main. `tests/capture/judged-lands.test.ts` main l.36
  ("the units of the config that stand for a land"), l.37. The views not set are rows O2212 and O2213
  (STATED by the row), not this one.
- O98 (capture_replay_builder), a set view breaks the build because a view's level is held as a path. **A.**
  `src/core/config.mjs` main l.139: "A replay is a file of the repo; a level is a level of the data by its id,
  never a path."; l.143 to l.146 hold a view's level against the level ids of the data. Who wrote the line:
  UNKNOWN, not looked for.
- O101 (capture_replay_builder), the film's row, waits on the film addendum. **E-act.** No file of
  `kit/addenda/` on main carries film, capture or showcase in its name (MEASURED: the folder's list). The
  addendum is the lead's to write; what it must say the row does not give.
- O158 (scaffold_builder), H4's place on Resume. **E-date.** It waits on the round that puts Resume on its
  road; the sha the row names for it, 28aa4e58, is under neither main nor t63 (the round after the third).
- O161 (scaffold_builder), `visibilitychange` in a real browser, M12.12. **E-act.** c2cff537 is under main and
  `tests/app/save/hidden-page-check.mjs` is on main. Already ruled (STATED): the script stands for M12.12
  once the lead has run it himself on the landed tree. One run of his closes it.
- O174 (bodies_builder), the elites of land 1 not painted. **E-act.** It waits on the lead's word for a take;
  nothing is built (STATED), so there is no sheet to look at yet.
- O179 (floors_builder), the proof sheet over the 3 MB line. **A on trial/t63, not yet on main.** 58cc813c is
  under t63 and not under main. In t63's tree the PNG "... take 2 beside LA1 at game size and 200 percent -
  3416x2088.png" is gone from `assets-src/floor-la1/proof/` and the two JPEG pages "the sheet of Dec 3 in two
  pages, page 1 of 2" and "page 2 of 2" stand there. Their sizes: STATED by the owner, not read by me.
- O194 (elites_builder), the Glamour copy's size as a target. **E-ruling.** `kit/addenda/012-sizes-and-
  lengths.md` on main does not name the Glamour (MEASURED: no line); `game-plan/ENEMIES-elites.md` main l.433
  says "Pop his Fae Glamour copy with a weapon hit or ride through it" and gives no size. The question: what
  circle a weapon must strike to pop the copy. Nearest ruling: addendum 012, rule 3, gave the Chime-Staff the
  Light row's circle by its name.
- O211 (riders_builder), the stale table `bots/out/levels.md`. **A, the wait on the lead is over.** It waited
  on the taking of the table by path, row O93; O93 is closed (OWED rev 239, section 3.1, l.4247: closed in
  rev 110) and `bots/out/levels.md` is on main. What is left is the riders builder's own (the table anew).
- O251 (boss_roles_builder), the Warchief's two sizes against BUILD-21. **A for the sizes; D for the rest.**
  416773f0 and 269230f8 are under main. `src/sim/boss/warlord-la1.ts` main l.95 reads both radii by name
  (`warchief.standard_radius_strong_L`, `warchief.standard_radius_L`); his report on main l.7661, l.7662: "The
  two typed PICKs (the manager's ruling BUILD-21) ... are gone". Left: "a first ride's knight does not reach
  the fight", which the row gives to the play review.
- O261 (marks_painter), the overlap order and the wash's cap of two. **A.** 510fd482, 3d797b09 and 801f78e0
  are under main. `src/scenes/level/wash.ts` main l.8: "the stencil counts the washes on a pixel: a part is
  laid where the count is under the cap, and raises it".
- O293 (scaffold_builder), BUILD-22 C.6: the Skylord's shards and the kneel's three picks. **E-act (a
  reading).** The owner's line is given (STATED: "TOLD: the shards fly for the strike of the kit's Bolt lines
  (card M1) ...; the kneel's three picks"); no question is asked. NOT PROVEN by me: the lines the row cites
  have moved (`src/sim/boss/skylord-la6.ts` main l.101 is a PICK on the shards' four bearings).
- O331 (the lead), M12.14, the app's icon. **E-date, then C.** Phase 4's by the gate's own words (STATED).
  `public/` on main holds `assets` and `manifest.webmanifest` alone (MEASURED: the list). A working icon
  stands in the kit builder's KIT 16 (STATED), a look when the phase comes.
- O336 (cards_chests_builder), the Empty-Bank Clapper's size. **E-date.** Built: `src/sim/boss/warlord-la3.ts`
  main l.98 `emptyBankClapper()`, l.193 its size by the name of addendum 012, rule 2. It waits on the unit
  of the Warlord of land 3 (Phase 4) and the painter named then; "No row of Phase 2" (STATED, the lead).
- O359 (sandbox_prober), seam 8's load and release a land. **E-date.** Phase 5, the lead names the builder
  then (STATED). A cite that has moved: `kit/08-BUILD-ORDER.md` main l.155 is today the line of the
  measurement page for real phones, not of seam 8.
- O368 (knight_painter), `held.test.ts` red on `agent/world-rider` for an old pack. **A by ancestry alone.**
  89758ca9 (WORLD 4) is under main. NOT PROVEN by a line: the test was not run by me.
- O393 (giants_painter), the Ogre's Charge run painted again. **C, then D.** 8b4757b6 and 39007fc5 are under
  main. The sheet: the strip of GIANTS RUN in the giants painter's proof (named in his report; not opened by
  me). Look for: the run's head and body a little larger than the tell's last key, the run lighter than
  both, the club's length key to key. His two questions carry the pick "leave": a question inside his own
  piece. Then Brandon's eye on the strip (STATED).
- O404 (riders_builder), six judged readings not met on RIDE T28's table. **E-date; D if a lever of the plan
  must move.** The levers are the data's and the plan's (STATED); the tuning of land 1 is Phase 4, as O95.
- O408 (scene_builder), `veteran` without its `?`. **E-act (a naming).** 4e9c237f, 49f641a5 and 107993b8 are
  under main. `src/contracts/world.ts` main l.74 still reads `readonly veteran?: 2048;`. The lead names the
  owner of that line of the contract (the keeper's pick: A, with Q1).
- O416 (boss_roles_builder), WALL SHOTS: the Bridge's gates and the wall's edge. **E-ruling.** 269230f8 is
  under main. The question as the row holds it: what a shot does at a Bridge's gates and at a wall's edge;
  "when the manager rules". The plan's line for it: not looked for by me, UNKNOWN.
- O419 (bodies_builder), the veteran ring's width on the sideways phone. **B.**
  `kit/addenda/020-the-veterans-ring.md` main l.21, rule 2: the clause of LR202 that scales the ring by the
  screen's width "is not applied: no ring is made wider for a window's width"; l.23, rule 4: the phone held
  sideways "wears what the upright phone wears".
- O420 (bodies_builder), the second cut; left: the same question of LR202. **B, as O419.** 4ae95788 is under
  main. The proofs on this main's rules are row O535 (STATED).
- O427 (floors_builder), the Courtyard's pillar. **C.** 8915e724 is under main. The sheets:
  `assets-src/floor-la1/proof/`, "Dusk Knight - Working - The pillars' repeat and the pillar's own shadow cut
  in, the knight beside a pillar at both phones, a danger mark across the shadow, LA1.3", pages 1 to 4, main
  c1274b26 (names read from the commit's paths; the pictures not opened by me). Look for: the stone paler
  and pinker than LA1's brown, the regular grid, the small blocks busy at the wide window, the toned bloom
  reading as leaves. Then his word for a new take.
- O436 (boss_builder), addendum 010, rule 8: the measures owed to the manager. **A.** e8176c1c and 49f641a5
  are under main. The measures stand in `work/reports/boss_builder.md` main l.9081, "## J ADDENDUM 010: a
  giant and the rider against its body". Nothing is asked but that the lead reads them.
- O438 (boss_builder), two readings "the manager may want": the Ettin's hold only while its facing is
  locked; the Venom Spray's lines ending 0.15 s after card B2's recovery. **E-ruling, or none by RULE 24.**
  49f641a5 is under main. Both are picks inside the boss builder's own files.
- O439 (boss_builder), `node tools/picks.mjs --check` red. **E-act.** The lead writes `work/PICKS.md` anew at
  each landing (STATED). Whether main's is fresh: NOT RUN by me.
- O440 (marks_painter), the picture throws on the look `entry`. **A.** fa790052 and 1236f5a5 are under main.
  `src/world/marks/paint.ts` main l.158 `export const ENTRY_LOOK = 'entry';`; the test rode in fa790052
  (`tests/world/marks/field.test.ts`, by the commit's paths).
- O455 (boss_roles_builder), whether a helper killed by the Bombardier's blast counts as a kill. **B.**
  `game-plan/GAME-PLAN-systems.md` main l.360: "Kills of a boss's helpers pay no experience, gold or chest
  (LR1), but effects that act on a kill go off on them, healing included"; `game-plan/BALANCE-build.md` main
  l.213: the kill total counts "true kills ... without boss helpers". As built (`src/sim/boss/bombardier.ts`
  main l.840, `enemies.kill(state, ctx, e.id, null)`) the on-kill effects go off, which the plan asks;
  whether `state.stats.kills` feeds the achievement's count is the next thing to read, not read by me.
- O459 (tools_builder), the walk needs 2 GB. **E-date.** After the landing of the third round the tools
  builder asks the landing builder for a machine with room (STATED, both mails of 1:51 AM MT). No ruling owed.
- O464 (giants_painter), GIANTS CODES. **A for the two faults; C for what is left.** 4ae95788 is under main.
  Left: in the second loop the boss's name and health bar cover the Ogre's head and the raised club. The
  sheet: GIANTS STILLS, 2a77aebe (STATED; not opened by me). The ruling after the look lies between the
  screens app builder's bar and the scene builder's camera.
- O468 (scene_builder), SCENE 27: the previewed mark's word. **E-ruling (a word of the contract).** 243da71d
  and 4e9c237f are under main. `src/contracts/world.ts` on main has no line with "preview" (MEASURED). The
  question: what word the picture carries for a lord's beat `preview`.
- O475 (boss_builder), addendum 011, rule 6: the measures owed to the manager. **A.** f86b0e45 and fc760147
  are under main. `work/reports/boss_builder.md` main l.8955, "## J ADDENDUM 011: the far side of the added
  attack's place". As O436.
- O476 (boss_builder), the Loose Drum's second can-do. **A on trial/t63, not yet on main; E-act for the
  rest.** 2ffb9f8b is under t63 and not under main; `tests/sim/boss/loose-drum-can-do.test.ts` is in t63's
  tree and not in main's. Left: the drum's picture and sound, whose contract word no rev names: the lead's
  to place.
- O495 (screens_app_builder), RESULTS 1. **E-date.** It closes at the landing of the round after the third;
  28aa4e58 is under neither main nor t63. What of the row that head holds: UNKNOWN (the keeper says so too).
- O519 (bodies_builder), the painted width of the Bell-Captain's clapper. **E-date.** It waits on the body
  of Land 3's boss being painted, after the look sample of Phase 3 (STATED, its owner's pick).
- O534 (scene_builder), SCENE 28, the stand-ins left. **A for the forms' table; E-act (a naming) for the
  rest.** f0608389 and 54a49002 are under main; the forms' table is answered by row O541, which is met
  (below). Left: who paints `health`, `shot`, `trace` and the six rings; no owner is named in a file the
  keeper read, nor looked for by me.
- O536 (marks_painter), MARKS 9, the gold cue's yardstick. **A.** The nine shas of its landing (27cae4c2
  through af3ca024) are under main. `tests/world/marks/cue-floor.test.ts` main l.130, "the gold cue of an
  elite against the floors of the plan's screen (the painter's yardstick, not the plan's law)". The cue on
  the pale lands is row O2226 (STATED).
- O541 (scene_builder), SCENE 29, the narrowing of what the scene lists as owed. **A.** The nine shas of its
  landing (97ad7040 through 8a199b39) are under main. `tests/scenes/level/forms-narrow.test.ts` main l.181,
  "the forms a body is listed in are no wider than the data and the makers say". After it, his own: row
  O2244 (STATED).
