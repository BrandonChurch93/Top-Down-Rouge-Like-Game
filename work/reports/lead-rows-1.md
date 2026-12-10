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
  sentence), and from row 41 on E-close (he has already ruled or its owner has answered, the ruling quoted in
  the row; nothing is built or owed for it; only his word to the keeper that it closes).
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

## Rows 41 to 80 (O543 through O908), written Dec 10, 2026, 4:28 AM MT

- O543 (screens_app_builder), REMAP KEYS on the two phones. **B.** `game-plan/SCREENS-menus.md` main l.542:
  `REMAP KEYS` is "the last of Controls, shown only with a keyboard; LR508"; `game-plan/GAME-PLAN-settings.md`
  main l.55: "Shown while a keyboard is attached". The ruling they give: the row shows where a keyboard is,
  so no layout is owed for a phone as a phone. What the plan does not say: a phone with a keyboard attached
  (the planning composed none for it, STATED); the gate's WALK counts it not owed (STATED).
- O550 (capture_replay_builder), two recordings of one ride hold different checkpoint hashes. **E-close.**
  Answered by its owner (STATED): the state carries the replay's `buildCommit`. `src/contracts/game.ts` main
  l.72, l.73: "`buildCommit` is the commit the run's state carries (meta.buildCommit, a part of the state
  hash)". The keeper's pick: it stands. A ruling is owed only if M4 is to mean more than the contract says.
- O556 (marks_painter), MARKS 10, a throw in a painter never stops the picture. **A.** The nine shas of its
  landing (27cae4c2 through af3ca024) are under main. `src/world/marks/index.ts` main l.36
  `export function painterFaults()`, l.27 its comment; the yardstick's test as O536.
- O557 (sheets_builder), `held.test.ts` timing out at 5,000 ms. **A.** `tests/world/sheets/held.test.ts` main
  l.29 `const FILE_LIMIT_MS = 120_000;` (l.23: "The time limit of every test of this file, a named number of
  its own"). 89a39c5d is under main.
- O578 (scene_builder), the gold edge cue of an elite coming back. **A.** The thirteen shas of its landing
  (7aad03e7 through 8a199b39) are under main. `src/world/marks/paint.ts` main l.2107
  `export function comingTopL(size: number, pointL: number): number`. The painter's look: his own (STATED).
- O610 (the lead), faults of the planning's record found by the painters. **D.** The record lies under
  `research/` and `references/`, which no builder may write; the three faults (a leak under the left stud
  of `bar.xp.track`, 126 px of dark magenta in `panel.frame.frame.webp`, no painted gold fill) are the
  planning side's to mend or to leave (STATED).
- O616 (riders_builder), the plan's bands on LA1.1 for the rider with no upgrades not met. **E-date; D if a
  lever of the plan must move.** As O404: the tuning of land 1 is Phase 4 by the lead's word on O95.
- O619 (sandbox_prober), the picture memory's ledger. **E-ruling.** fb984866 is under main. The question:
  which of the pictures a ride never draws are let go, and who builds it (K1's lines, row O1233). Already
  said by the lead (STATED): the line of the picture memory stays where the plan has it.
- O621 (boss_roles_builder), addendum 014, rules 5, 7 and 9: the Hierarch's walk to the standard. **A on
  trial/t63, not yet on main.** 6284d305 is under t63 and not under main;
  `tests/sim/boss/warlord-la8-place-ride.test.ts` is in t63's tree and not in main's. No source moved
  (STATED).
- O624 (the lead), addendum 014, rule 12. **E-act, then D.** `kit/addenda/014-the-hierarchs-standard.md`
  main l.35: "Brandon. Name this in the note he reads beside the working copy, in one line, from the first
  copy that carries it." One line of the lead's note. How the walk reads is Brandon's at a play review
  (STATED); the painter of the Hierarch is named by no one.
- O625 (the lead), a stopped rush read two ways. **B, each by its own card.**
  `game-plan/ENEMIES-behaviours.md` main l.550 (Lingering Bile): "Dead Fuse and interrupted attacks never
  deposit"; main l.572 (Shatter Shards): "At Snow Stalker's final Cut-in stop". The two picks stand on two
  cards' own lines, so no one rule is owed over both, unless the lead wants "stopped short" to mean one
  thing in every card: that would be a new rule.
- O638 (the lead), SAVES 10, what the guard does not stop. **E-ruling.** The question: whether the durable
  layout takes a new key so that an old tab whose claim was taken cannot write over a newer ride's record
  as it goes out of sight; the scaffold builder builds it then (STATED).
- O659 (the lead), three faults of the cue `coming`. **E-ruling, part met.** e9ffb738 and f53d2864 are under
  main. Three picks of the marks painter wait for a yes or a no: (a) the scene holds the cue clear of the
  top strip, (b) the interface hides its elite marker while that elite's cue is listed, (c) `size2` on the
  coming item. Of (a): `comingTopL` stands on main (`src/world/marks/paint.ts` l.2107, row O578). (b) is the
  screens app builder's; whether it is built: not looked for.
- O667 (scaffold_builder), addendum 015, rules 2 to 5 and 8. **E-ruling.** 0d61317e and ab594765 are under
  main. Left: "the residual", told by the scaffold builder at 12:55 PM MT (STATED; that mail is not in the
  row and not read by me), so the question itself is UNKNOWN to me: ask him for it in one line.
- O670 (the lead), addendum 015's UNKNOWN list, asked of the Builder. **E-act.** Answers the lead writes,
  with the stores agent's measures (STATED): what a write of the account answered before the taking can
  change, whether a hidden page pauses today, and the rest of that list.
- O673 (knight_painter), BUILD-31, 2: the hurt. **A on trial/t63, not yet on main.** c38f9402 is under t63
  and not under main. By the commit's paths it lays `assets-src/rider/hit-colour.json`, `.mjs`, `.py` and a
  proof sheet, "the flash of the knight at a hit in the colour of the data, before and after". The test of
  the fall under Reduce Motion "at that sha" (STATED): not found by me among those paths, NOT PROVEN.
- O681 (elites_builder), BUILD-31, 7 (b), the counts for `switches.backOffToLeastRange`. **A.** The counts
  stand in `work/reports/elites_builder.md` main l.3805, "## RIDE MEASURES owed of BUILD-31 item 7 (b), (d)
  and of BUILD-33 point 2". Left: the lead's word that they are what was asked; they are for Brandon's list
  (STATED).
- O683 (elites_builder), BUILD-31, 7 (d), Ashen Finality. **A, as O681** (the same block, main l.3805).
- O698 (the lead), addendum 014, rule 4: the lines of a fight with no place. **E-act (a naming).** The lines
  are given by the scaffold builder (STATED). Left: whose line a fight with no place is, the riders' sheet
  or the bed.
- O701 (the lead), two reds on a tree with the whole kit packed. **A; E-act at each landing.** 34a9b7be,
  f53d2864, 06ba4ccb and 391bf78d are under main; `pipeline/PICTURE-MEMORY.tsv` is on main, made anew by
  391bf78d ("T35: the ledger of picture memory made anew on the landed tree", the row's words). Whether the
  ledger of main 817cc4b7 is fresh: NOT RUN by me. The loader's release is row O657 (STATED).
- O740 (elites_builder), BUILD-33 point 2, the slow patches laid and not laid. **A, as O681** (the same
  block, main l.3805): the measure is given; no rev is named for it.
- O743 (floors_builder), BUILD-32, 2 (b), the floor's mend. **C.** 5a7ebc89 and 39007fc5 are under main. It
  waits on three fresh readers of the mend, named by the lead; a plain line found sends it back to the
  floors builder; the sheets builder looked at the upright phone alone (STATED). The sheet: the floor of
  LA1 in the three other windows; its name is not in the row.
- O776 (effects_painter), FX 19, the fire trail's weak half. **E-date.** Not built; it waits on the look
  sample of Phase 3 by its owner's pick (STATED). A look (its sheets) after that.
- O778 (enemies_builder), STAND-IN: no hazard that hurts is laid as a box on main. **E-act: one mail.**
  6244f996, 1acc6601 and 566e8cc0 are under main. The row waits on the lead's mail that the box readers'
  table reads right for every reader. What stands on main for it: `tests/sim/integration/box-readers.test.ts`
  l.189, "a box with a length, read by every reader of a hazard's shape, against the rider's
  boxTouchesRider". I did not run it. Rows O779, O783, O823 and O842 wait on the same mail.
- O779 (boss_builder), the same STAND-IN in the lane mends. **E-act, the mail of O778.** 0393820e is under
  main.
- O783 (boss_roles_builder), the box readers to mend. **E-act, the mail of O778.** The stand-in still stands
  on main: `src/sim/boss/role.ts` l.1384, "STAND-IN (BUILD-36 1 (e), second form ...". Beside row O895.
- O801 (no owner named), one test skipped on some machines and not on the lead's. **E-close, or a naming.**
  Since the row was written every skip is a row of a list: `tools/skips.mjs` and `tests/tools/skips.list.ts`
  are on main. Which test was the 47th: UNKNOWN still; no cure is ordered (STATED).
- O804 (the lead), the contract's doc of `mark` does not say `size2` and `angle` on a lane's row. **A.**
  `src/contracts/world.ts` main l.549 to l.551: "`angle`, the way of its length in radians ... `size2` along
  `angle` either way, `size` across ... a painter knows a square lane by `size2 > 0`".
- O811 (effects_painter), the Smite's rays under Reduce Motion. **D.** The painter's pick: nothing changes
  until Brandon's word; the ruling to keep the cross stood on a count that does not hold in every hit, by
  his measure (STATED). A mend, if ruled, is his and not built.
- O816 (sandbox_prober), the check of the lost drawing context, turned. **A; D for what is left.** c5e9c72e
  is under main; `tests/doorways/lost-context-check.mjs` is on main. Left by its owner: a real card and a
  real phone, which no sandbox can measure.
- O823 (lords_builder), a moving front of a lord's lane hurts in the corners of the told capsule. **E-date,
  the mail of O778.** Already ruled: left as it is "until a box may hurt" (STATED).
- O828 (enemies_builder), the Burrower gets no slot after its lesson's level in four lands. **E-ruling,
  near D.** Built as written (the owner's pick). The question: whether a rule is added that gives the
  third alternative a slot (0 of 5, 0 of 5, 0 of 4 and 0 of 4 later levels in LA2 to LA5, MEASURED by him);
  "a rotation across levels would be a rule the plan does not hold". The plan's line of the rule: not read
  by me.
- O831 (screens_app_builder), the ride pauses in mid-ride on the software card. **E-close.** Already ruled
  by the lead at 6:32 PM MT: "the plan's rule working, no grace" (STATED). Nothing is built for it.
- O842 (boss_builder), a PICK: a lane shorter than it is wide. **E-date, the mail of O778.** The pick is
  undone by the box (STATED).
- O845 (scene_builder), the plan's camera, exactly followed, lets a boss's painted body leave the upright
  phone's window and an elite come in under the strip. **E-ruling.** 6998f074 is under main. The scene
  builder's pick: nothing mended in the camera. The question: whether a line is added that keeps a boss's
  body in the window; the plan holds none (STATED). The measures are of a scratch tree, not the built page.
- O846 (sheets_builder), which tool made the 31 pictures of the item icons. **D.** Whether a generated
  picture may ship in the game that is sold is Brandon's (row O180, STATED); the tool, the terms and the
  plan stay UNKNOWN by the sheets builder's word.
- O854 (screens_app_builder), the sheet of thinning pieces. **C, then D.** The sheet is made and is in no
  tree (STATED): it must be committed before anyone can look. Look for: a piece over a hurting mark falls
  to a quarter of its opacity before the mark reads by the marks' law. For the lead's and Brandon's eye.
- O889 (the lead), a locked fight has no end of its own. **E-ruling.** The aim takes only bodies in the view
  and its margin, and the boss stood outside them on the upright phone (MEASURED by the riders builder on
  one ride). The question: what ends a locked fight whose boss stands outside the aim.
- O903 (no owner named), a foe on the knight's place under the Revive prompt, flat white against the horse.
  **D, with a pick.** The bodies builder's pick: no change of the rules and none of the flash; one line to
  Brandon's play review. If cured, the cure is the scene's and small (STATED). Nothing is built.
- O908 (the lead), a Resume followed by a new Pause where every frame is over the stall length. **E-close.**
  Already said by the lead: "goes to the manager as a fact of the plan's rule; nothing is built for it"
  (STATED).

## Rows 81 to 120 (O951 through O1359), written Dec 10, 2026, 4:30 AM MT

ONE LINE THAT SETTLES WHOSE MANY OF THESE ARE: `kit/addenda/026-the-lead-is-its-own-manager.md` main l.8,
"(a) Where the kit, an addendum or a mail says Project Planner or the manager, read: the lead. A question
that the plan or the kit leaves open about the game itself (point 2) is yours." Every row below whose wait
begins "to rule what this row held for the manager" is by that line the lead's own reading and no one
else's; they are marked "by 026 (a)". Row O1256 holds them as one work.

- O951 (the lead), few Sand Ridges stand in a real ride, and the body that lays a ridge crumbles it.
  **E-close, by 026 (a).** Built as worded; its owner's pick is to leave it. The measure is of a scratch
  counter, not committed; the fresh one of the Land 4 team has no test (STATED). Nothing is built for it.
- O954 (boss_builder), the second warden's own open stagger has no word a scene can read. **A.** 29f34c81,
  1d187494, 27fdbee6, fac5da5b and b319bc90 are all under main (29f34c81 and 1d187494 checked by hand as
  well as by script). `src/sim/contract/types.ts` main l.2183 `openIds?: number[];`; `src/sim/boss/index.ts`
  main l.3886 to l.3910 fills it, with its PICK at l.3895 (every body open beside the struck warden is
  named, where the plan names the struck warden alone; yes by the lead, STATED). The row's wait still says
  "held ... and not taken": it is older than main.
- O971 (elites_builder), the built rim of the two elites is over 1 px a side wider than the approved
  picture's gold line. **C, the look of O1021.** No line of the elites' folder draws the rim (STATED by its
  builder); the built gold is the plan's width and the picture's gold falls under one pixel at the sheet's
  scale (MEASURED by the bodies builder). Whether anything follows is answered by the same look as O1021.
- O1021 (bodies_builder), the elite rim in device px, one sheet for Brandon. **C, then D.** 6ae5b8f5 and
  9fc3e0a5 are under main. The lead looks first at the two pictures: the built rim beside a rim of 1 px
  gold and 1 px dark; then Brandon, "whose word can replace the rule". The second picture is the body alone
  on the proof page, not a still of a fight (STATED). The sheet's name is not in the row.
- O1033 (screens_app_builder), one table: which variants of the boss's bar the game draws, and each block's
  foot. **E-close, by 026 (a).** 28dd82c2 is under main. The table is "Rev M, section 1" of his report
  (STATED); I did not find it under that heading in `work/reports/screens_app_builder.md` on main, NOT
  PROVEN. Left: the lead's reading of it.
- O1038 (capture_replay_builder), the sixteen stills and the six films of addendum 019. **E-act, then D.**
  They are with the lead (mailed Dec 4, STATED) and go to Brandon; whether they have gone is in no line the
  keeper holds.
- O1056 (effects_painter), the burst at a death is gone with the blight's puff under the cap. **E-date.**
  The look sample of Phase 3; nothing is built before it (owner's pick). A look, the sheet, then.
- O1066 (scene_builder), whether the Moth's lane stays drawn while the Moth flies it. **E-close, by 026
  (a).** Already ruled by the lead, 7:51 AM MT, Dec 4: "the lane behind him is left cleared" (STATED). Left
  UNKNOWN by the scene builder: which item draws a thin line from the Moth toward the knight in the dive's
  still.
- O1067 (boss_builder), the Moth's fight, his half. **E-close, by 026 (a).** His answer stands in
  `work/reports/boss_builder.md` main l.7235 to l.7241: on a tick of the dive the hazard's `shape` is the
  leading band alone, and what lies behind the band "hurts nobody: spent". 1530f206 is under main. Nothing
  of his to build is named.
- O1104 (the lead), one line for the requests' file: how the painter lays a part that stretches, and a
  plate with a unit. **E-act.** The line, or the word that none is owed. I found no such line in
  `kit/REQUESTS.md` on main (searched "stretch", "plate with a unit"; R5 at l.21 is the nine-slice door and
  older).
- O1108 (scaffold_builder), addendum 021, rule 9, NOT STOPPED: the token's own write by a page that fell
  silent in the middle of its taking. **E-close, by 026 (a); D for the stronger way.** No cure is built or
  asked; the measure is given with test (c); a store that itself refuses a late write is on Brandon's list
  by the addendum (STATED).
- O1109 (scaffold_builder), Retry save after a blocked store writes memory over the brought copy.
  **E-ruling.** d769ecfe is under main, and by its own paths that commit moves his report alone. The
  question: whether the build ("Retry save over a moved account writes nothing"), which was not in the
  addendum's order, is kept. I did not find its test by those words under `tests/app/save` on main, NOT
  PROVEN.
- O1110 (scaffold_builder), a page with one writer on a store whose plain name holds no account. **A on
  trial/t63, not yet on main.** cd06a242 and 08a91835 are under t63 and not under main.
  `src/app/save/saves.ts` t63 l.94, l.95: "OWED O1110): where the store's token names a holder whose own
  name holds an account, the one writer goes on as" that holder. `tests/app/save` 218 passed by his measure
  (STATED, not run by me).
- O1122 (the lead), one line for `kit/REQUESTS.md`: a door of the scene's sink that lays a shape of many
  corners as one part. **E-act.** His yes is given (5:54 AM MT, STATED); the line is not in `kit/REQUESTS.md`
  on main by my search ("corners", "polygon"). Then the scene's door, then the marks painter.
- O1131 (scaffold_builder), a page that is blocked and loses the claim keeps no memory for an export. **A on
  trial/t63, not yet on main.** 89d0086a, 67a96c66, 3bfa4d0a, 5c57626f and aa1a8ae4 are under t63 and not
  under main; 67a96c66 moves `src/app/save/saves.ts`, whose t63 l.776 reads "OWED O1131 (exact-rules l.131,
  H7: "If shared progress changed while blocked, do not overwrite it". Ruled by the lead: the stored wallet
  shows (STATED).
- O1138 (the lead), the two chests' bodies come out at two scales. **E-close.** Ruled: no box grows
  (BUILD-55, `work/manager/BUILD-55.md` on main, STATED by the kit painter; I did not read its line). What
  a player sees where the chest changes size is the screens app builder's.
- O1147 (effects_painter), three looks of effects: the rot's second take, the frost's breath, the steel
  pulse. **E-date; C then.** The look sample of Phase 3 (owner's pick). Takes and films.
- O1165 (the lead), a line that went to Brandon in a status was measured on a scratch tree; corrected on
  the handed sha. **E-act, by 026 (a).** The correction goes into a status of the lead's; whether it has
  gone is in no line the keeper holds.
- O1175 (the lead), no part of the tree says where the lance's point is in each facing. **A for the point;
  E-ruling for the rest.** e464baa4 is under main. `src/world/rider/index.ts` main l.747
  `export function lanceAt(item: WorldItem, now: number, sinceEnd?: number, p: RiderPlan = riderPlan())`.
  Left: the lead's word on where the thrust's paint begins, asked by the knight's painter with its pick.
- O1190 (the lead), the manager's files to lay on main. **A.** On main:
  `kit/addenda/026-the-lead-is-its-own-manager.md`, `work/manager/BUILD-57B.md`, `work/manager/BUILD-58.md`
  (and BUILD-56, BUILD-57). What the row still names as not done is the keeper's own laying of rows from
  those files.
- O1213 (scene_builder), whether the cut of the lower wall's gate by the wide window's lower side is the
  stand-in's alone. **E-act (one line to ask, or to answer).** Whether it was asked of the scene builder is
  in no line the keeper holds. By 026 (a).
- O1214 (the lead), the briefs: the stop at twelve takes said as Decision 132 words it. **E-ruling, his
  own.** His mail of 7:23 AM MT, Dec 4, said to leave every brief; BUILD-53, an hour later, says to word
  them; which stands is his.
- O1217 (no owner named), what is drawn of a Freeze on a body under ground. **A.** `kit/REQUESTS.md` main
  l.152, R136: "the mapper's row O1217, ruled YES by the lead Dec 5, 2026, 3:54 AM MT | the scene agent |
  `src/scenes/level/` | No frozen status item is listed for a body under ground; the scene keeps it."
- O1219 (the lead), two lines for the status he writes: generated pictures, and a play copy with no chest
  drawn. **E-act.** His own status; which status first carried the new line is in no line the keeper holds.
- O1221 (effects_painter), three takes of effects ordered anew or allowed. **E-date.** The look sample of
  Phase 3 (owner's pick); beside O1147.
- O1224 (the lead), things BUILD-55 and its fellow ask of the lead. **E-ruling and C, his own.** Three: the
  ruling of the other states that cannot be struck (row O1196, when the owners' list is in), the count by
  locks of rides (when rides on the walled fields exist), the look at the stills and films of addendum 019
  (row O1038).
- O1232 (the lead), sheets received and not yet looked at whole, update 25. **C.** His own list; the
  painters' rows that wait on that eye say so each (O1187, O1147, O1199). Later list: O1285.
- O1233 (the lead), what a ride holds and never draws, and who builds its letting go. **E-ruling, as O619.**
  Decision 271 (b) rules the order of the levers and names no builder (STATED); the six lines of the check
  the sandbox prober proposes are unanswered.
- O1256 (the lead), what the end of the manager's seat leaves on the lead. **E-act, standing.** The 54 rows
  "to rule what this row held for the manager"; their ids are in `work/reports/phase1_mapper-held.md` on
  `agent/parts` (STATED). This file sorts the ones in its part, marked "by 026 (a)".
- O1261 (scene_builder), the top of what stands by column, and a word telling a flat picture from a
  standing one. **E-date, the landing.** f3cda40c stands in the lead's list of the round after the third in
  the place of 5fa9adb3 (his mail of 3:31 AM MT, Dec 10, STATED). None of the three shas is in my clone,
  so nothing of it is read by me.
- O1268 (no owner named), the shade as a layer of its own over the marks at the upper wall. **E-date.** "For
  the look sample, no order" (the lead's own words, STATED).
- O1285 (the lead), looks the lead owes, update 26. **C.** `kit/PROGRESS.md` main l.3105, item 176, "What
  waits at update 26, after the forty-fourth status". The sheets are named there, not in the row.
- O1288 (the lead), after the landing of `trial/t42`: the copy for Brandon's play and the whole gate read
  on the landed main, on which Phase 2 closes or does not. **E-act.** d45fe8dc is under main and long
  behind it. The gate's reading of that day and the proof by play are his; whether the row should now name
  a later main is his to say.
- O1295 (giants_painter), the Giant Sandstone Golem's flinch sheet. **E-ruling, on a look.** His word on
  the painter's pick: keep the second take with a factor of its own for each of its two keys, which needs a
  new thing in `build.py`; by his own condition the take is not kept as it is (STATED).
- O1306 (no owner named), the Great Roc's downdraft, two numbers for the tuning of land 4. **E-date.** Phase
  4. Then it is mine to measure (`src/sim/boss/skylord-la4.ts`), on the riders builder's test riders, by
  the lead's ruling of 11:03 PM MT (STATED).
- O1308 (the lead), a rule on the addenda: the reading of a newer addendum over an older one's setting.
  **E-date.** It waits on the first addendum that changes an older one's number by naming its setting; not
  built before (ruled, STATED).
- O1311 (floors_builder), the upper gate of land 1, the gate as a way through the wall. **E-ruling.** The
  question, one word: must the game's own page with the cut in it be shown on a built site of main, or
  does the working look served from the source (four windows, the fifty-first sheet) do. 41397d83 is not
  in my clone. A look of Land 1; then the threshold (row O1362).
- O1315 (scene_builder), R129: the War Banner's outline. **A on trial/t63, not yet on main.** bc65ef1c,
  9dc54b2b, cc5a7961 and 72f5b52c are under t63 and not under main; 72f5b52c moves
  `src/scenes/level/model.ts`. Seen in one ride and the octagon in none, by his line (STATED).
- O1326 (the lead), Brandon asks to be told when a playable version is out. **E-act, to D.** What counts as
  one is the lead's to say.
- O1359 (no owner named), two lines of the plan differ on the Bombardier's re-supply. **E-ruling, by 026
  (a); D if he will not rule the plan.** `game-plan/boss-cards/LA1-borderland-keep.md` main l.78: "what an
  attack takes off the body comes back in the rest or opening that follows, never during a tell";
  `game-plan/sound/cues.tsv` main l.322, B010: "the kegs come back onto the frame in the recovery". The
  build stands on the bosses' line as a marked PICK (STATED).

## Rows 121 to 156 (O1360 through O1627), the last of part 1, written Dec 10, 2026, 4:32 AM MT

MANY OF THESE WAIT ON ONE DATE, NOT ON A RULING: the look sample of Phase 3 (and the guard that no painted
look of Lands 2 to 8 is judged before Brandon has approved it). They are marked "E-date, the look sample";
one word of the lead to the keeper, that such rows wait on the phase and not on him, would move them all
out of his count.

- O1360 (scaffold_builder), THE KEPT RIDE: a reload or a closed page loses the ride. **E-date, the
  landing.** 28aa4e58 stands in the lead's list of the round after the third (his mail of 3:33 AM MT, Dec
  10, STATED), in the place of 3ec856f4, the code at 3032de74. None of the three is in my clone; nothing of
  it is read by me. `tests/app/resume-road.test.ts`, 30 cases, by his measure.
- O1367 (riders_builder), the expected rider falls on two levels of land 6. **E-date.** The tuning,
  whose phase the row does not name; no work now, by the lead's word of 12:41 AM MT, Dec 5 (STATED).
- O1377 (floors_builder), a side gate that reads as bars standing. **E-date, the look sample.** Ruled by
  the lead, 2:36 PM MT, Dec 7: no third take, no shade laid by script, nothing more built now (STATED).
- O1380 (enemies_builder), a signal of the rules for the second cue of Backlog Brood. **A for step 2;
  E-act (a naming) for step 3.** e16d85b0 is under main; it lays `pipeline/elite-move-sounds.where.tsv`,
  whose main l.11 is the row `secondCue`, "Start the second cue ... (game-plan/ENEMIES-behaviours.md,
  Backlog Brood, When)", and it moves `src/data/MANIFEST.json`. Left: the sound's play of it, "named by no
  row of the sound's plan": an owner to name.
- O1382 (knight_painter), a named elite's figure lies over the knight through the rise, and its bar reads
  as his. **E-date, the look sample.** The order of bodies and the bar are the scene's, not the painter's.
- O1383 (cards_chests_builder, this agent), the guard of the rides made outside the players' way.
  **E-ruling, small; A for what stands.** bf89ce9a and 00d48544 are under main. Of my part,
  `tests/sim/cards/outside-rides.test.ts` and `tests/sim/cards/outside-rides.list.ts` are on main. The
  question: what of the guard stays after T47. My pick, if asked: it stays as it is, a list every new ride
  made outside the players' way is added to; nothing is built until a ride is found outside it.
- O1403 (screens_helper_3), the field drawn anew under a standing hand. **E-date, then D.** Phase 3, not
  built now; it waits on Brandon's word or a measure on a real card (the lead's ruling of 2:43 AM MT, Dec
  5, STATED).
- O1408 (the lead), `ASSETS.md`: the rows that stand twice and are not byte-equal. **E-ruling, his own.**
  The list is the data builder's; the row's source is `kit/PROGRESS.md` main l.1262 (Decision 280) and
  l.3109 (item 178). `ASSETS.md` is a file of the plan: which of each pair stands is his, or Brandon's if
  the two differ in a thing of the game.
- O1411 (riders_builder), Level 1 hurts the test riders less than its bands ask. **E-date; E-act for the
  line.** The tuning, with the pack mend as its first lever; a line to Brandon in a status (Decision 280
  (ae), STATED). Whether that line has gone: UNKNOWN.
- O1412 (knight_painter), the hurt outline's fourth fault. **E-date, the look sample.** No cure built now
  (Decision 280 (ai), STATED). Beside O673, whose flash lies on trial/t63.
- O1413 (the lead), a Frozen Burrower as built: the manager's ruling kept in its sense and departed from in
  its letter. **E-act, to D.** To be named once to Brandon in a status; the build stays, a marked pick of
  the weapons builder (Decision 280 (aj), STATED).
- O1414 (the lead), the film's addendum, written from Brandon's words before Phase 6. **D, then E-act.**
  It needs his words first; the final render is not made while he is away (STATED).
- O1426 (bodies_builder), the tougher tier is a row of land 1's sample. **E-ruling.** 17fae168 is under
  main. The question: his word for a take of the tougher parts of the roles their owner names unpainted;
  the bodies builder builds after it, the tougher form's sheet beside the plain form.
- O1452 (scene_builder), three things the scene still makes on the card inside a ride. **A for the
  second.** All seventeen shas of the row (1a18063d through 8a199b39) are under main, though the row says
  of each "not in my clone". `tests/scenes/level/no-wait.test.ts` main l.329: "AFTER A LOST DRAWING CONTEXT
  (row O1452, the second of its three ...". The row is "closed for building by the lead" (STATED); the two
  things left by his ruling are row O2214.
- O1457 (enemies_builder), the crowd on the upright phone still reads as one clump after the pack's mend.
  **C, then D.** The room between bodies is a number of the plan (the lead's own words, STATED): a look
  first, and a change of that number is Brandon's. The sheet is not named in the row.
- O1458 (effects_painter), the Unbroken Charge's ready crescent fails the contour's gauge at wide and on
  the upright phone over land 1's mid-tone floor. **E-date, the look sample; E-act for the take.** The
  cure, a take of the piece at the size it is drawn, "is spent on the lead's word alone".
- O1465 (effects_painter), the Gargoyle's falling block in the air is drawn by nothing. **E-date, the look
  sample.** Not built, not of level 1; one line to the scene builder after it (owner's pick).
- O1466 (effects_painter), the bright crack on the fallen block's face. **E-date, the look sample, as
  O1465.**
- O1478 (bodies_builder), the pale gold rim glow on the Warchief's guards. **A for the lead's part.** The
  line of the kit's requests is laid: `kit/REQUESTS.md` main l.158, R142, "ruled YES by the lead 4:17 AM
  MT ... The rules hand the bodies' painter the word of a hasted guard: `hasted` stands only in the
  Warlord's bag ... open: logged". What is left is not the lead's: the boss agent's word (or the
  contract's), then the rim by code.
- O1484 (marks_painter), the fuse marks' findings. **A on trial/t63, not yet on main.** 25a0e0b7 is under
  t63 and not under main; it moves `src/world/marks/paint.ts` and `tests/world/marks/fuse.test.ts` (C5, the
  ash that ended short of the cord's end). C2, C3 and C4 are ruled looks (STATED): the look sample.
- O1486 (sheets_builder), whether a body is a group on a device's card. **E-date; a naming.** Phase 3's
  look pass; who reads it on a device's card is not said. A real card is Brandon's, as O816.
- O1491 (no owner named), the Rally's ring stands whole for one step alone. **E-act (a naming).** "Its
  ruling of the owner, to come" (the lead's own words, STATED). Seen by the scene builder; the ring is a
  mark, so the marks painter or the scene: not ruled.
- O1497 (knight_painter), the Fox's own faults of FOX 6. **E-date.** Read by the lead with its form check
  whole (his mail of 3:19 AM MT, Dec 10, STATED), a later head in the place of eb52722f, which is not in
  my clone; it reaches the game when the sheets builder packs land 1 again; the takes wait on the look
  sample. The last key against the card is row O2607.
- O1507 (sample_mapper), Fae Glamour: a mutation line's true box pops no copy. **E-ruling.** The question:
  whether the contract gets a word on a weapon's shape that says whether a line's picture is its box; the
  request stands in his hand-in; the word would be the contract builder's to add.
- O1514 (lords_builder), two stale comments of the ridges' file. **A on trial/t63, not yet on main.**
  7c7a2208 is under t63 and not under main; it moves `src/sim/enemies/ridges.ts` (`routeRound` at t63
  l.203, `routeOpen` at l.256) and the Land 5 report, words alone by its owner's line.
- O1537 (giants_painter), at the steepest aims up no arm shows under the Quarrelmaster's raised bow.
  **E-date, the look sample; D for the cure.** The cure, "if Brandon's eye asks", a small layer of two
  raised forearms from one take, not now.
- O1551 (knight_painter), three faults on the sheet of the Crossbowman and the Herald. **E-date, the look
  sample.** The second fault stays a row, no takes now, by the lead's word of 3:06 AM MT, Dec 10 (STATED).
- O1558 (giants_painter), the Powder-Badger is painted and at play on his painter's branch. **E-ruling.**
  His picks stand as questions, each with its pick, built on; and a word of the contract for the Badger's
  own blast (four painted keys shown by no state). The row still names the round T48, long landed; whether
  his branch is under main: not looked at (no sha in the row).
- O1563 (kit_builder), KIT 34, five pictures of the kit painted again larger. **E-ruling, two, each with
  its pick; then C and D.** (1) The swords' part of a px: his pick, it stays at 84 x 78. (2) The escape
  track's studs and the castle: his pick, both stay for Brandon's look. Then his own whole run and
  hand-in, not run.
- O1565 (knight_painter), Castellan Vane and his pikes, ten faults. **E-date, the look sample, for (2),
  (3), (5).** 723191b7 and 807b6289 are under main ((4), done as far as ruled); (1) is left as built by
  ruling; (6) and (8) wait on the lord's ward of flagstones; (7) and (9) are the laying's (STATED).
- O1568 (knight_painter), the plinth's turn shows two of its eight stops. **E-date (Phase 4, the screens'
  unit), then D.** RULED TO THE LIST by the lead at 9:22 AM MT, Dec 5: his word for a take, and Brandon's
  eye on a first look (STATED).
- O1569 (knight_painter), the rider on the plinth holds the lance whatever weapon is chosen. **E-date, as
  O1568.**
- O1577 (enemies_builder), on the densest crowd the rules' step is dearer on this main than on the last.
  **E-act.** c2535c66 is under main and far behind it. His word, or the sandbox prober's measure, on a
  main of today; the cure was the first of T48's order and no line names its sha: an owner's one line
  would close it.
- O1583 (screens_helper_3), the seat as built: six faults of the look. **C.** The sheet is that of row
  O1582. Of the six, the first, fourth and sixth are the kit's by his own words, the fifth the planning's
  (so D for that one); the socket's picture is the kit's working picture and not approved.
- O1604 (bodies_builder), Castellan Vane's line and his painter. **A, by another sha.** The row's 6baca1f4
  is not in my clone, so it is under neither main nor trial/t63. What it is said to hold stands on main
  all the same: `src/world/bodies/lord.ts` main l.177 `readonly flinchAt?: number | undefined;`, read at
  l.190; `src/contracts/world.ts` main l.265. Under which sha it landed: UNKNOWN to me; the bodies builder
  can say in one line.
- O1627 (sample_mapper), a giant's Ram cut short says no end, and the formation counts it. **A on
  trial/t63, not yet on main.** cd5cc344, cdc9d16a and 77ab9b39 are under t63 and not under main; 77ab9b39
  moves `src/sim/enemies/formation.ts` and `tests/sim/enemies/formation.giant.loop.test.ts`, whose t63
  l.350 reads "a Ram cut short by a Rise again is in the rule's count on no tick after it, though the boss
  says no end of it". Not run by me.

## The whole of part 1

156 rows, O16 through O1627. The counts by first bin are made by script from this file and mailed with the
head; they are not typed here.
