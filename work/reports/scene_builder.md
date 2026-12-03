# Agent F (scene_builder): reports, newest on top

Every claim is MEASURED (run by F: the command and the number), STATED (read, not run) or UNKNOWN.
Times are Mountain Time, read from the machine clock (`TZ=America/Boise date`).

## SCENE 14 (written Dec 3, 12:50 AM MT)

Branch `agent/scene`. The whole `npm test` and `npm run build` of this rev are in the mail `SCENE 14 <rev>`,
not here: they are run on the tree that holds this file, after it is committed.

Holds main b43b11d (merge 9cf1eca). New files only (Wave 0 rule 2); no file that existed was changed.
`src/data/MANIFEST.json` not moved.

### Thing 1: the leaving elite at the right edge, his marker elsewhere

What F could and could not see: Screenshot 30 is not in the repo, so F did not see it. UNKNOWN: the tick of the
screenshot, and which mark "his flag marker" is. F's reading (STATED, from src/ui/edge-marker.ts and
src/app/elite-cue.ts): it is the app's gold withdrawal cue (G's), which stands on the border on his side at
the share of the view where he stood at the withdrawal tick, is not tracked, and shows while
`state.boss.stage === 'warning'`.

MEASURED, real rules, F's own dev rider (`rideInputs` of the scene's dev page; NOT `npm run bots`), a
temporary vitest file (deleted, never committed), rules of main 7d93ec3, windows ipad and wide, seeds 1, 2, 5:
warning at tick 18000, 2 elites withdrawn at tick 18060 (main still withdraws 1.0 s into the warning),
`warningUntil` 18180.

| window, seed | scene of this branch (SCENE 13): last tick a going elite is in the picture | scene of main a57249e2 (SCENE 11's model, same rules): the same |
|---|---|---|
| ipad 1 | 18118 (62 ticks before the fight) | 18118 |
| ipad 2 | 18088 (92 before) | 18087 |
| ipad 5 | 18113 (67 before) | never in the picture |
| wide 1 | 18152 (28 before) | 18088 |
| wide 2 | 18103 (77 before) | never |
| wide 5 | never in the picture | never |

In all 12 runs: no going elite in the picture at the fight's first tick. An earlier run of the same measure
(ipad, seeds 1 to 6, this branch): last listed 18127, 18099, 18148 in seeds 1, 2, 5; never listed in 3, 4, 6.
(The two runs differ by a few ticks because the first counts "listed by the model", the second "inside the
picture".)

What this says, plainly:
- F did NOT reproduce "a going elite in sight after the fight's start", with either scene, in these runs. So
  F cannot say from a measure that f7b9f7f7 mends the screenshot's fault.
- STATED (the code): main a57249e2 carries SCENE 11's model, where the going lasts `boss_warning_s` from the
  withdrawal, so with a withdrawal at 1.0 s he could still be going up to 1.0 s into the fight. SCENE 13
  (f7b9f7f7) ends every going at `BossFight.warningUntil`, whenever the withdrawal came; its test holds for a
  withdrawal at the warning's first tick and at 1.0 s (tests/scenes/level/going.test.ts). With J ELITES T0 the
  withdrawal comes at tick 0 of the warning and the going has the whole warning.
- What is left, and it is not mended by f7b9f7f7 or by the ruling: the elite and the cue keep two different
  things. The going elite walks a line of the world to the nearest side border; the cue is pinned to a share
  of the view. While the camera stands still they agree (he leaves through the border at the cue's height);
  when the knight rides during the warning they drift apart, and at some tick the elite is half out of the
  picture at one place while the cue stands at another. If that is what Screenshot 30 shows, it is the going
  as built plus the cue as built, and the mend is on one of two sides (QUESTION 1).
- One tie differs today: when the elite stands exactly above or below the knight (rx === 0) the app's cue
  takes the knight's facing for the side, the scene takes left. NOT mended: it is one line of an existing
  file (model.ts) and Wave 0 allows new files only. F's pick: align it to the app's rule in the first rev
  after T21 LANDED.

### Thing 2: the warning's faint ring at the would-be spot

J's answer (mail, 12:45 AM MT, STATED): on agent/boss 6424912 `state.boss.ring {x, y, r, locked}` stands from
the warning's first tick; through the warning it is the knight's place each tick; at the lock it jumps to
ringSpot. J asked the lead to write ringSpot into `ring.x/y` on every warning tick (same field), as its own rev
after J ELITES T0.

The scene already draws the faint ring at `state.boss.ring.x/y` and nowhere else (model.ts l.630 to 631), so it
needs no change when J's rev lands. New test, MEASURED: `npx vitest run tests/scenes/level/ring-spot.test.ts`
-> 1 passed: with the ring's spot off the knight in the warning, the arena item is at the spot (not at the
knight), faint (the band alone at the plan's share, no wall), follows the spot over three ticks at alphas 0,
0.5, 1, and at the lock it is at the same place and size with the wall begun. MEASURED that it bites: with
model.ts changed by hand to draw the unlocked ring at the knight the test fails (`expected { x: 0, y: 0 } to
deeply equal { x: 1.5, y: -1.2 }`); model.ts restored (cmp equal).

NOT DONE: no picture of it and no ride, because no rule offers the spot yet. Until J's rev, what the player
sees is unchanged: the faint ring with the knight, and a jump at the lock when the ring slides.

### Thing 3: the floors of lands 2 to 8, and the part ids

New files:
- `src/scenes/level/lands.ts`: a floor for every land of `levels` after the first (LA2 to LA8). The ground
  colour is the plan's "Median ground hex (Lum)" row of the land (game-plan/GAME-PLAN-settings.md l.212 to
  221, read through `planTable`), the marks follow the land's words in game-plan/SPINE.md l.62 to 69: LA2
  leaf litter and roots, LA3 pools and reeds, LA4 ripples and stones, LA5 drifts and cracks, LA6 slab joints
  and embers, LA7 tufts, silver roots, bluebells, toadstools, LA8 paving joints, gold circles and
  four-pointed stars. Laid from the shapes the table already has, each mark inside its own cell of
  `GROUND_TILE_L`, placed by a hash of the cell: no random, fixed to the world.
- `src/scenes/level/parts.ts`: the part keys. A stand-in's key is `scene_stand_in:<its id>`, a land's floor is
  also `land_ground:<code>` (the mapper's scheme, the mapper's PICK, mail of 12:38 AM MT).
- `src/scenes/level/dev/lands.html`, `dev/lands.ts`, `dev/lands-still.mjs`: a dev page and its stills.
- `tests/scenes/level/lands.test.ts` (8 tests), `tests/scenes/level/parts.test.ts` (4 tests, the 4th skipped
  where `parts/PARTS.json` is absent), `tests/scenes/level/ring-spot.test.ts` (1 test).

THE FLOORS ARE NOT WIRED INTO THE GAME. The game draws the Phase 1 ground in every land until table.ts and
model.ts (existing files) are touched: three small edits, waiting for T21 LANDED (the ground row calls
`landFloorParts` when `hasLandFloor(code)`; the model sets the ground item's `look` to
`landCodeOf(state.level.land)`; `LAND_STAND_INS` joins `STAND_INS` and STAND-INS.md is made again). The dev
page sets the ground row at run time for the asked land: that is a stand-in of the wiring, in the dev page
alone.

MEASURED:
- `npx vitest run tests/scenes/level/lands.test.ts tests/scenes/level/parts.test.ts` -> 2 files, 11 passed,
  1 skipped (the register test: no parts/PARTS.json on this branch).
- The same with the register of origin/agent/parts 20bbc10 put in place by hand (then removed): 11 passed,
  1 FAILED: `scene_stand_in:level.solid.small` is not a line. The register of 20bbc10 was made from main's
  STAND-INS.md (22 rows); this branch has 25 (the three solids of SCENE 12, in t21). Every `land_ground:<code>`
  is there. STATED (the mapper): `npm run parts` run again after both branches are on main adds them. So: the
  one who merges agent/parts and agent/scene runs `npm run parts` once, or that test is red.
- `node src/scenes/level/dev/lands-still.mjs --bare` -> 64 stills in out/work/scene/lands/ (8 lands, 4
  windows: wide, ipad, phoneUpright, phoneSideways; each with the demo scene on it and bare), FACTS.json with
  each file's sha256; Chromium 159.0.8154.6, SwiftShader.
- The ground's luminance: the test computes the WCAG luminance of each land's hex and holds it to the plan's
  figure at the plan's places (LA2 0.068, LA3 0.087, LA4 0.390, LA5 0.397, LA6 0.090, LA7 0.122, LA8 0.368).

What F saw in the stills (all eight sheets and the crops looked at):
- Every land reads as its own ground in all four windows; bodies, the ring, solids and chests read on all.
- FAULT, LA4 (sand): the stand-in tell's faint orange fill, the orange capsule and the gold rings and numbers
  nearly vanish. The scene's tell has no dark rim.
- FAULT, LA5 and LA8 (pale grounds): white bodies, the white weapon trace and the pale sector read weakly.
- FAULT, LA8: the faint gold inlay circles of the floor look like the gold rings of a chest or an elite.
- Small: LA6's embers are the coin's hue; LA7's pale roots and LA4's pale ripples are lines as the weapon
  trace is (made fainter after the first look).
- LA1 is the Phase 1 green ground, untouched (its colour is not the plan's median: QUESTION 2).

UNKNOWN: the contrast of each mark of the game on each patterned floor (not measured; only the base colour's
luminance is held). No ride on a land other than the first.

### PICKS
None new in this rev. Standing: 22 to 30, digit-height, the five of the elite's going, solids-flat. The part
key scheme is the mapper's PICK.

### NOT DONE
- The floors' wiring; the side tie of the going; both wait for T21 LANDED (existing files).
- The forms (a shot that travels, a fuse and blast, a pool that stays, a dive, a break from under the
  ground): wait for CONTRACT 3.
- Part ids on bodies, weapons, fusions, pickups, mounts, mutation stages: today only the scene's own
  stand-ins and the floors carry a key. The register has no kind for pickups and statuses (the mapper).
- Marks that read on the pale and the sand grounds (a dark rim on tells, bodies and the trace): not built.
- No `npm run bots`, no play proof, no fresh clone run in this rev.
- Earlier: Reduce motion's tints, the sector's and capsule's edge lines, the band's inward ticks, cross-fade
  stills beyond wide.

### QUESTIONS, each with F's pick
1. The going elite and the cue drift apart when the camera moves. Either the cue follows him (it needs his
   place: `pos` on eliteWithdrawn was "no, not now", and the scene's own going is not visible to the app), or
   he does not walk and fades where he stands. F's pick: leave both as they are until the manager says which;
   it is a ruling on the cue (G's) as much as on the scene.
2. LA1's ground is 0x3d5a34 (luminance about 0.086, computed by hand), the plan's median for LA1 is #95842F
   (0.231). F's pick: leave LA1 until the lead says; it is one row of lands.ts.
3. A floor a land as its own stand-in row (`level.ground.LA2` to `LA8`) next to `land_ground:<code>`. F's
   pick: yes.
4. The gem edge's "3:1" on the ground (game-plan/BALANCE.md l.352) is in no named value of src/data, so no
   test of F holds it on the new floors. F's pick: ask the data agent for the name after CONTRACT 3.

### CONTRACT 3
F's lines went to /root/phase1_mapper before 1:15 AM MT (3.3 items 2, 3, 5, 11 and four asks the list lacked).
The mapper's five lines to F (12:47 AM MT) answered at 12:49 AM MT: yes to D's `Hazard.mark` (still lacking
the tell's first tick when `mark` is absent), yes to no `form` field (read by `Hazard.attack` from the data;
still lacking a shot's place one tick before), yes to `state.shapes` for a swing (`n` stable through a
shape's life; angles in radians), yes to `Enemy.pose`, yes to `Enemy.facing` as a vector, yes to `rallyUntil`
and `attackBeat`.

### Needs standing (the contract gives the scene no way to see these)
The shake slider's setter; a word for "this hazard is a warning"; the ring's gap as named fields; a boss's
entry marks; a weapon's swing; the tick a tell starts; an enemy's facing; the sizes of ground things; `pos`
on eliteWithdrawn; the ring's would-be spot through the warning (J, same field, coming).
