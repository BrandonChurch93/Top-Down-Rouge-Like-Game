# Agent F (scene_builder): reports, newest on top

Every claim is MEASURED (run by F: the command and the number), STATED (read, not run) or UNKNOWN.
Times are Mountain Time, read from the machine clock (`TZ=America/Boise date`).

## SCENE 15: the props' sounds, R9 (the rider's moments), no stand-in burst over a painted death, the going's tie (written Dec 3, 2:43 AM MT)

Branch `agent/seam-pictures` on SEAM 2 1af14e7a (main d3960359). The whole `npm test` and `npm run build` are in
the mail `SCENE 15 <rev>`: run on the tree that holds this file. Outside my folders: the comment on WorldItem in
`src/contracts/world.ts` (lent by the lead's mail of 2:37 AM for R9; words only, no field).
`src/world/`, `src/sound/`, `src/scenes/test/`, `src/sim/contract/`, `src/data/MANIFEST.json`: not touched.

### What it holds

- The lead's line 1 (going.test.ts l.200, 5,298 ms of 5,000 ms): already mended in 1af14e7a, and the two
  reports (A, J) came from the tree before it. One test a window, and a named limit `LONG_TEST_MS` on the
  long ones; what they assert is what it was. MEASURED in the whole `npm test` of 1af14e7a: the file 3,351 ms
  for 11 tests, the longest test 769 ms. This rev's whole-run time is in the mail.
- `src/scenes/level/prop-sounds.ts` (new), the lead's line 3. `soundingProps()`: the cues of
  `src/data/sound.json` whose `plays_when` names "the drawn prop", in the data's order, a looping one marked
  (`loop === 'loop'`); none typed. `PropSounds`: the scene's memory, moved once a tick of the rules. A prop
  that comes into the rules' view gives `{ trigger: 'scene.propInView', key }` once; a looping one that
  leaves gives `{ trigger: 'scene.propOutOfView', key }`; both again each time it comes back. In view: any of
  the prop inside `state.view` (its place and its half size `r`). `setPropSource(find)`: who says where the
  sounding props stand, asked once a tick with the view. `SceneModel.takeSignals()` and `LevelView.takeSignals()`
  hand the signals since the last taking.
- `tests/scenes/level/prop-sounds.test.ts` (new, 7 tests, 1 of them skipped on main's tree). Expected lines
  are worked out from the data, apart from the scene's own reading. The seventh is the sound owner's proof,
  `expect(unsent('scene', sent)).toEqual([])` and the count of `linesFrom('scene')`: it runs when
  `src/sound/lines.ts` is in the tree (read by `import.meta.glob`, so that tsc holds without it) and is
  skipped, visibly, until then. MEASURED with the sound's files laid in for one run and taken out again
  (origin/agent/sound 309e551, `src/sound/` whole): 7 passed, 0 skipped; `git status` clean of them after.
  Control, MEASURED: with the model's `this.props.tick(state)` taken out, 4 of the 6 fail.
- R9, the rider's moments (`model.ts`; `tests/scenes/level/seam-rider.test.ts`, new, 5 tests). The `rider`
  item carries `speed` (the length of `state.rider.vel`, L a second, 0 at a halt); `hitAt` (the tick of the
  last riderHit; absent before the first) and with it `angle` (radians: from the body that struck to the
  rider, where `riderHit.from` names a body that stands on the field at another place than his; else against
  his facing, pi facing right, 0 facing left); `since` (the tick his facing was last another than at the tick
  before; absent until it changes). `angle` is 0 while he was never hit. A reset forgets all. No pixel of
  the stand-in rider reads them.
- No stand-in burst over a painted death (`model.ts`, enemyKilled). Where `lookFor('enemy', look, form)`
  answers, the dead body is listed and the scene's own burst is not laid (the bodies painter's pick, 2:20 AM).
  A burst that a painter answers for (`lookFor('burst', form, '')`) is listed at every death, beside a
  painted body too: the effects painter (2:38 AM) registers ('burst', ANY, ANY) and would otherwise never be
  asked once the bodies are painted. With no painter at all the burst is the death, as before.
  `seam-bodies.test.ts`: the three cases asserted (7 tests).
- The going's tie (`model.ts`, startGoing; my pick taken by the lead at 1:04 AM): an elite straight above or
  below the view's middle goes to the side the rider faces, the side the app's cue stands on
  (`src/ui/edge-marker.ts`, `leavingOf`). New test in going.test.ts: four windows, the middle and four edges,
  the rider facing each side: the scene's way is the cue's side every time, and both sides were decided by a
  tie. The older test "goes faster than Run ..." read "the left" for four equal edges: it now reads the side
  by the rider's facing.
- Controls, MEASURED before the commit, each restored after (`cmp` with the kept file): the burst laid always
  and the tie left as it was: 3 tests fail (the dead body's, the faster-than-Run one, the new border one).
  One break at a time, 1 test red each: the painted burst not listed; the rider's speed 0; no way where no
  body struck; the way towards the body; the first tick counted as a turn; the turn kept over a reset.

### Stills, looked at (out/work/scene/seam/, made again on this tree)

`node src/scenes/level/dev/seam-still.mjs --windows wide` and `--windows ipad,phoneUpright,phoneSideways`.
MEASURED: all four runs exit 0, requests to another site 0 in each window. The 16 files were made on the tree
before R9 and the painted burst's line were written; the wide four, made again after them, are the same
bytes (`sha256sum` against the list kept before: no difference). The other twelve were not made again.
What I see in the four `-dead` stills (sha256, first 16: wide e372f9f1f5584ed1, ipad d05943b705a41012,
phoneUpright 33c817bd5c9af614, phoneSideways b8c7f6f9cf1c0aca):
- No burst ring in any of the four (SEAM 2's had one over the slab).
- At the kill's place: the white cross of the hit's spark, a gem dropped there, and in three of them the
  lance's trace as a thin grey line to it. These are the scene's marks of the hit, not of the death.
- Fault of the still, not of the scene: the test painter's dead body (the same picture half as tall, half as
  strong) lies under the gem and the spark and is hard to make out at the whole picture's size. Enlarged
  (wide, eight times) it is there: a flat teal box under the gem. The log says "dead bodies on the list 1"
  in each.
- The rest is as in SEAM 2: the knight, the grass tufts of the test ground, the stones, the gems.

### PICKS: 7 in the files of SEAM 2 and of this rev

- `src/scenes/level/bodies.ts` l.13, l.34 (as in SEAM 2).
- `src/scenes/level/model.ts` l.362: no stand-in burst where a painter answers for the body; a painted burst
  is listed always (was: a burst over both).
- `src/scenes/level/model.ts` l.376: a rider's hit no body dealt throws him against his facing (new, R9).
- `src/scenes/level/model.ts` l.742: the dead under the living (as in SEAM 2).
- `src/scenes/level/prop-sounds.ts` l.39: "near the drawn prop" is read as in view (the sound owner's lines
  carry in view and out of view, no distance).
- `src/scenes/level/prop-sounds.ts` l.80: a prop is said once when it comes into view, never again "at gaps"
  (the gap has no setting; the sound's engine can repeat a cue while its prop is in view).

### NOT DONE, and needs

- No signal leaves the scene in the app: `src/contracts/level-scene.ts` (the lead's) has no word for it.
  Need: `takeSignals?(): { trigger: string; key: string }[]` on LevelScene, drained by the app after each
  tick and handed to the sound. Until then `LevelView.takeSignals()` is there under that name.
- No prop sounds in a real run: nobody lays a sounding prop, so nobody calls `setPropSource`. Need: the
  painter that lays a banner, a stream, a brazier says where they stand, keyed by the cue id (or by a prop
  name, when the sound's pairing names props). My pick for the place of that word: a query registered in
  `src/world/index.ts` (the sheets builder's), which the scene asks instead of its own `setPropSource`.
- R9's "or from the hit's place": the rules' `riderHit` holds no place (src/sim/contract/events.ts l.36).
  Need: `pos` on riderHit, for a hit a mark or a shot dealt. Until then the PICK above.
- The burst beside a painted death: two painters now meet there (Q3's death, Q7's burst). The scene lists
  both and judges nothing; which is seen is theirs to settle, or the lead's.
- Distance: a looping prop's cue "fades with the distance" (the data). The scene sends no distance; the
  sound's Signal has two fields. If the sound wants it, the key cannot carry it: a third field is the sound's.
- The floors' wiring of SCENE 14 (ground row calls `landFloorParts`, the ground item's look, `LAND_STAND_INS`
  into the register): not in this rev; it needs one doc line in `src/contracts/world.ts` and moves the parts
  register. Asked of the lead.
- t22's faint ring at `fight.own.ringShown`: on the lead's word after B CAMERA. CONTRACT 3's rows (`part`,
  `child`, R7's `state`, `until`, `card`): after it lands.
- Standing needs, unchanged: shake-slider setter; "this hazard is a warning"; the ring's gap; the boss's
  entry marks; weapon swings; a tell's start; sizes of ground things; `pos` on eliteWithdrawn.

## SEAM 2: the bodies' asks 2 to 6, the picture's words, the ground's reach (written Dec 3, 2:05 AM MT)

Branch `agent/seam-pictures`, commit 862a1e2 on SEAM 9a597e20 (main f878077c), then main d396035 (t21) merged in.
The whole `npm test` and `npm run build` are in the mail `SEAM 2 <rev>`: run on the tree that holds this file.
Outside my folders: `src/contracts/world.ts` (named by the lead's mail of 1:30 AM). `src/scenes/level/model.ts`
is mine but was not named by that mail: the bodies' 2 to 6 cannot be given without it. `src/world/`,
`src/scenes/test/`, `src/sim/contract/`, `src/data/MANIFEST.json`: not touched.

### What it holds

- `src/contracts/world.ts`. (a) `picture(..., ax?, ay?, add?: boolean)`: the eleventh word, the picture laid
  additive. (b) `readonly quality?: string` on WorldSink. (c) the doc words: a whole frame is the texture as
  given; a negative sx or sy mirrors about the anchor; an absent anchor is the texture's `defaultAnchor` (the
  middle where the texture names none); anchors are not clamped. And four fields on WorldItem, each
  `number | undefined`, by the names the bodies' painter already reads (origin/agent/world-bodies,
  `src/world/bodies/clip.ts`): `speed` (L a second, the length of the rules' `vel`), `since` (the tick the
  body first stood on screen: `Enemy.onScreenTick` where it is 0 or more), `hitAt` (the tick of its last hit
  that was not guarded), `deadAt` (the tick it died: only a dead body has it).
- `src/scenes/level/bodies.ts` (new): `BodyMoments`, the scene's memory of a body, moved once a tick.
  Facing: a body turns only where its sideways speed is more than `facing_flip_deadzone` of its whole speed,
  and no sooner than `facing_flip_s` after its last turn; a body that stands keeps the side it had. This holds
  for stand-ins too. `deadBodyListedS()`: the longest "over X s" of the row `Death` of the plan's table `Clip`
  (0.44 s on today's plan; read, not typed).
- `src/scenes/level/model.ts`: every living enemy's item carries `speed`, `since`, `hitAt` and the steady
  `facing`. An enemy that dies is kept on the list for `deadBodyListedS()` at the place it died, with
  `deadAt`, speed 0 and the facing, since and hitAt it had, laid under every living body: only where
  `lookFor('enemy', look, form)` answers. With no painter nothing is kept and the list is what it was.
- `src/scenes/level/table.ts`: the enemy's row and its `over` lay nothing for a dead item (no stand-in, no
  health mark, no status mark): the painter alone draws it. `PictureSink.picture` is the contract's.
- No new FLAG for "dead": a new bit would move `src/world/index.ts`, the sheets builder's; `deadAt` says it.
- `tests/scenes/level/seam-bodies.test.ts` (new, 6 tests). Each bites: I broke the hold, the dead zone, the
  listed time, the guarded hit and the speed in turn, and each break turned a test red (MEASURED before the
  commit, on the tree before the merge; not run again after it).
- `src/scenes/level/dev/seam.ts`, `seam-still.mjs`: the test painter draws a dead body flat (half its height,
  half its strength); a fourth still a window (`-dead`); `--reach` and its control `--less`.

### The ground's reach, MEASURED (the floors' ask)

The ground item's `x2`, `y2` are the view's width and height plus twice the shake's reach
(`model.ts` l.603 to l.609: the shake's move, and its roll times the half width plus the half height).
`node src/scenes/level/dev/seam-still.mjs --reach` (exit 0): a real run of seed 1 ridden to 330 s, the ground
laid as one box of exactly x2 by y2 in a colour nothing else wears, a picture read every 0.5 s at three
shares of the tick, and every pixel of the canvas's outermost line asked whether it stayed the clear colour.

| window | size | pictures | rim px a picture | pictures with a bare pixel | shaken pictures | largest shake | largest roll | zoom | ring locked |
|---|---|---|---|---|---|---|---|---|---|
| wide | 1920x1080 | 1,980 | 6,000 | 0 | 39 | 0.1041 L | 0.00413 rad | 1.000 | 165 |
| ipad | 2048x1536 | 1,980 | 7,168 | 0 | 38 | 0.1041 L | 0.00721 rad | 1.000 | 165 |
| phoneUpright | 1179x2556 | 1,980 | 7,470 | 0 | 6 | 0.1041 L | 0.00743 rad | 1.000 | 165 |
| phoneSideways | 2556x1179 | 1,980 | 7,470 | 0 | 53 | 0.1041 L | 0.00416 rad | 1.000 to 1.047 (180 pictures) | 165 |

The control, `--reach --less 0.1 --until 20` (exit 0: it fails where no pixel is bare): the box 0.1 L smaller
leaves the whole rim bare in 120 of 120 pictures in each window. So the reading sees a gap where there is one.
What this does not measure: a zoom other than 1 in three of the four windows (the rules never zoomed there
in this run); a shake larger than 0.1041 L (STATED: the plan's ceiling `camera_shake_max_L` is 0.28 L, BALANCE-feel.md l.177); any seed but 1; a picture between
the 0.5 s looks. The numbers are in `out/work/scene/seam/REACH.json` and `REACH-control.json` (git ignores them).

### Stills, MEASURED and seen

- `node src/scenes/level/dev/seam-still.mjs` (exit 0, 16 stills, 0 requests to another site). The four
  `painted` stills are equal by sha256 to SEAM's (cbe00b876ad8e438, 85fc04ef8157b2cd, c9b041f25f6df541,
  0533ac7ba1c73878) and `nothing` at wide is again 7eea8ffb89baa2c4.
- `node src/scenes/level/dev/still.mjs --run --windows wide`, nothing registered: the seven stills are equal
  by sha256 to those before SEAM (`diff out/work/scene/seam/before/SHA256 out/work/scene/seam/after2/SHA256`
  prints nothing). So the steady facing changed no body in these seven pictures; that it changes a body at
  all is shown by the test alone, not by a still.
- The dead stills (first 16 of each sha256): wide at 71.72 s 1d76f3f210dde99e; ipad at 49.72 s
  ac691d05cac755cb; phoneUpright at 35.42 s 990d62b2e56e77ff; phoneSideways at 36.72 s f814d8d6d168f81b.
  What I see: in each, one Boar Raider has just died by the knight's lance; where it stood lies a flat,
  half-strength cyan slab, under the stand-in's burst (a pale ring with a white cross). Faults: the burst
  covers most of the slab, in phoneSideways nearly all of it, so the still shows that a dead body is drawn and
  not much of how; in ipad the dropped gem sits over it too. The living squares, the knight and the grass are
  as in the painted stills.

### going.test.ts (the lead's fault of 1:53 AM)

The long test (every edge, form, ride, Reduce motion and taking, for every tick of a warning, in four
windows) is now one test a window: four tests of about a quarter of the work each, asserting what the one
did, and the sums that were asked of the four windows together (every taking seen going, some taken later
seen, the test bites, each went off in sight) are now asked of each window, which is more. The file's two
long tests carry a named timeout, `LONG_TEST_MS`, with its reason in a comment. Nothing is skipped.
MEASURED alone: `npx vitest run tests/scenes/level/going.test.ts`, 11 tests passed, the file 3,295 to 3,680 ms,
the longest single test 758 ms
(`--reporter=verbose`). Its time in the whole run is in the mail.

### PICKS: 4

- `src/scenes/level/bodies.ts` l.13: an enemy turns by the mount's two settings (BALANCE-feel.md l.519, l.520).
- `src/scenes/level/bodies.ts` l.34: every dead body is listed for the longest death of the plan's table
  (ENEMIES-behaviours.md l.629); a painter stops drawing when its own is spent.
- `src/scenes/level/model.ts` l.331: the scene's burst is laid over a painted death too, as its own kind.
- `src/scenes/level/model.ts` l.694: the dead are laid under every living body.

### NOT DONE

- The bodies' ask 1 (the state of a body: its act and the tick it began): R7, CONTRACT 3 (`Enemy.act`).
- `setQuality` is called by nobody yet (G's, through CONTRACT 3); `enter(pack)` is G's.
- A going elite and an elite's place keep the old facing rule (the way they go).
- t22 (the shown ring by `own.ringShown`, J's last form of 1:58 AM), the form row `part` (B15), the SCENE 14
  wiring edits after T21 LANDED: on the lead's orders.
- The sound owner's line of 2:03 AM (`scene.propInView` / `scene.propOutOfView` for A009 to A028): the scene
  draws no prop of those today and `src/sound/lines.ts` is not on main; not built, no order of the lead's yet.

## SEAM, step 2 of R1 (written Dec 3, about 1:13 AM MT)

Branch `agent/seam-pictures`, on top of SEAM SHAPE dca88c53 with `agent/scene` 5aedd74f merged in. The whole
`npm test` and `npm run build` of this rev are in the mail `SEAM <rev>`: they are run on the tree that holds
this file. Nothing of `src/world/` or `src/contracts/` is touched after step 1. `src/data/MANIFEST.json` not moved.

### What it holds

- `src/scenes/level/table.ts`: `layItem(it, sink, painting?)` asks `lookFor(kind, look, form)` before a row
  lays its stand-in. No painter: `row.parts` exactly as before. A painter: the painter, then `Row.over.parts`
  (what the scene keeps over a painted thing). Only the enemy's row has an `over`: the slow ring, the status
  marks, the health mark, the going's cue. The form's mark, the shadow, the body and the flash are the painter's
  (the lead's word of 1:04 AM; my ruling 7 to the quality agents said the scene keeps the form's mark: corrected
  in the mail of this rev). The old sink keeps its name `PartSink` (lands.ts is untouched); `PictureSink` adds `picture(...)`, `now?`, `quality?`.
  `casesOf(kind)`, `wholeKindPainted(kind)`, `standInIdsLeft()` answer what is still laid as a stand-in.
- `src/scenes/level/kinds.ts`: `asWorldItem`, `bodyIds()`, `COIN_LOOKS`; two compile-time checks that the
  scene's kinds and flags are the contract's (`KINDS_ARE_THE_SEAMS`, `FLAG ... satisfies WorldFlags`).
- `src/scenes/level/view.ts`: a pool of sprites beside the pool of shapes, slot by slot, so a picture part is
  drawn in the order the parts were laid; no sprite is ever made while nothing is registered. A frame the
  register does not hold is not drawn (a painter registers only once its frames stand: ruling 6). `sink.now` is
  tick + alpha; `sink.quality` is absent until someone calls `setQuality(word)`. In the `standins` view a
  painter's parts are not flag-tinted; the scene's own parts over it are. `standIns()` is the list filtered by
  `standInIdsLeft()`. `setFrameSource(find)` is for a dev page and a test only. `counts()` gains `pictures`.
- `tests/scenes/level/seam.test.ts`, 7 tests; `tests/scenes/level/run.ts`: the recorder also records pictures.
- `src/scenes/level/dev/seam.html`, `seam.ts`, `seam-still.mjs`: the proof page. A texture drawn by code on a
  canvas (no picture file), registered for `('enemy', 'enemy_la1_boar_raider', ANY)`. Not in the built site.

### MEASURED

- Nothing registered, before and after, wide 1920x1080, the real run of seed 1 at seven stops
  (`node src/scenes/level/dev/still.mjs --run --windows wide`, before on agent/scene 5aedd74f, after on this
  tree): all seven stills equal by sha256 (`diff` of `out/work/scene/seam/before/SHA256` and `after/SHA256`
  prints nothing). First 16 of each: 0m30 7eea8ffb89baa2c4, 2m00 17f507b91815c61e, ambush b24b86ace029f036,
  event-ring fc714f779e5bc265, helpers 53552bd3c7157b93, rally 6b481b7e6c53d243, ring cebf8625bac64af3.
- `node src/scenes/level/dev/seam-still.mjs` (seed 1, 30 s of the clock, twelve stills, exit 0, 0 requests to
  another site, Chromium 159.0.8154.6, software drawing). Its `nothing` still at wide is again 7eea8ffb89baa2c4.

  | window | size | bodies in the run | parts, nothing | parts, painted | pictures | sha256 of the painted still (first 16) |
  |---|---|---|---|---|---|---|
  | wide | 1920x1080 | 27 | 276 | 120 | 26 | cbe00b876ad8e438 |
  | ipad | 2048x1536 | 30 | 124 | 82 | 7 | 85fc04ef8157b2cd |
  | phoneUpright | 1179x2556 | 29 | 289 | 121 | 28 | c9b041f25f6df541 |
  | phoneSideways | 2556x1179 | 27 | 281 | 119 | 27 | 0533ac7ba1c73878 |

  Each painted body is 2 parts (a coded shadow, one picture) where its stand-in was 8: 276 - 120 = 26 x 6.

### What I see in the stills (looked at each, `out/work/scene/seam/`)

- wide, painted: every Boar Raider is a cyan square with a dark cross and edge and a yellow corner, standing
  where its red blob stood in the `nothing` still, a soft dark shadow under its foot. The pack at the left
  shows the corner top right (facing right); the lone body right of the knight shows it top left: the mirror by
  a negative sx works. The squares overlap in the pack in the same order as the blobs did. Knight, grass and
  cursor are unchanged. Fault: the square is 2 radii wide and so is narrower than the blob (the stand-in's
  silhouette overhangs its radius); that is the test painter's size, not the seam's.
- wide, painted, standins view: the ground and the knight are flag-tinted; the squares keep their own colours:
  a picture is no stand-in and does not wear the flag.
- ipad, painted: 7 squares in picture round the knight, the same look. The ride differs by window (the view
  is part of the run), so the pack is elsewhere than at wide.
- phoneSideways, phoneUpright, painted: the pack as squares up and left of the knight, small at these zooms but
  each square whole, corner and cross readable at full size.
- Not shown by these stills: a health mark, a status mark or the going's cue over a painted body (no elite
  and no hurt body stands at 0:30); the tests show them (seam.test.ts, third test), a still does not.

### Rulings and what the contract's file still owes (asked of the lead, src/contracts/world.ts is his)

1. `picture(..., ax?, ay?, add?: boolean)`: the eleventh word, blend 'add', for the flash (sheets 4). The view
   takes it today; a painter typed by the contract reaches it by a cast to the scene's `PictureSink`.
2. `readonly quality?: string` on `WorldSink` (floors 2), and `setQuality(word)` on the scene's contract or the
   app's hand-over: the view has `setQuality`, nobody calls it, so the word is absent in the game today.
3. Words for the doc: a negative sx or sy mirrors; an absent anchor is the texture's own `defaultAnchor`;
   anchors are not clamped; "the whole frame" is the texture as the register gives it (trimmed or not).
4. `enter(pack, base?)` and `leave(pack)` are the sheets' (WorldRegister). The scene does not call them: my
   pick is that whoever shows the scene calls `enter` at level entry.
5. `level.enemy.flash`, `level.enemy.health`, `level.elite.going` stay on `standIns()` when every body is
   painted: the scene still lays them (status marks, health mark, the going's cue). `level.enemy` is dropped
   only when every body id of the data with every form has a painter: LA1 alone does not drop it.

### NOT DONE

- The bodies' asks 2 to 6 (speed, since, hitAt, dead bodies listed with FLAG dead, the facing's dead zone and
  hold): a second rev, not in this one. Ask 1 (the attack's state, until, card) waits for CONTRACT 3: the
  enemy's `ai` is a bag the scene does not read by guessing.
- The floors' no-crack points: (a) the ground item's x2, y2 already cover the shake's and the zoom's reach
  (STATED, not measured in this rev); (b) the view rounds no sprite; (c) clamped sampling is the loader's.
- No still with a health mark or a going's cue over a painted body.
- The wiring edits of SCENE 14 (after T21 LANDED), the glided ring of addendum 007 (t22).

### R6: can dev/still.mjs draw the real level from a committed replay at a given tick in a named window?

No (STATED, read of the script). It has `--run [--seed N] [--windows a,b]`: the real rules ridden by the dev
rider (dev/ride.ts), stilled at seven stops of its own in the named windows of config/showcase.json (about 9 s
for wide). What is reusable for the capture agent: the page served from source by the pinned Vite, the window
by name, the scene drawn at an alpha and read as a PNG (`sceneDev.show`, `sceneDev.png`), the refusal of any
outside request. What is not there: reading `replays/*.json`, feeding its inputs, stopping at a named tick.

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
