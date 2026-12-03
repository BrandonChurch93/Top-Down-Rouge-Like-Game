# Report of marks_painter (Q6, the marks on the ground)

Newest on top. Branch `agent/world-marks`. Folders: `src/world/marks/`, `tests/world/marks/`. Times in Mountain Time.
Start: 2:32 AM MT, Dec 3, 2026. Takes: 0 made, 0 kept (this part is code: kit/03 l.114).

## MARKS 1 (Dec 3, 2026, about 3:05 AM MT; holds main d8ad8b5b)

### What it holds

- `src/world/marks/numbers.ts`: every number of the paint by name from `src/data` (`mark_paint_outset_L`,
  `danger_border_min_pt`, `front_surround_L`, `cone_front_inset_L`, `highlight_enemy_attacks`,
  `danger_mark_palette` and the palette's four colours from the plan's own table, `boss_arena_band_L`,
  `boss_arena_warning_band_strength_share`). What `src/data` does not hold by name is a PICK with its line
  (list below).
- `src/world/marks/shapes.ts`: the card's shape grown by `mark_paint_outset_L` as a true offset with round
  corners, for the four shapes the level lays: sector (pie, band, closing wedge, whole round), capsule,
  circle, ring (with its gap). A fill is laid in pieces that do not overlap, so a wash is never doubled.
- `src/world/marks/paint.ts`: the painter. Order: wash, the front's fill, the front's surround and pale line,
  the dark edge, the pale edge (GAME-PLAN-settings.md l.137). The front is placed by the item's `t`, which
  the scene makes from the hazard's own ticks: one clock for mark and body (ENEMIES-animation.md section 6).
  Lane: a band from the attacker's end with a head line. Disk: a fill from the centre with a ring. Cone: one
  thin arc. Shockwave (a sector with a hole): a radial fill with an arc.
- The boss's arena ring (`arena`): the band's material between two neutral edges with ticks that point
  inward; at a third of its strength while the warning runs, whole as the wall rises. The faint ring of the
  warning is drawn where the scene's row says: the painter moves nothing.
- The scene's rings (`ring`): a neutral dual line.
- `src/world/marks/index.ts`: `installMarks()` registers the four rows `hazard`, `warning`, `arena`, `ring`.
  Q1 adds it to `install()` (Q1's answer, 2:45 AM MT).
- `src/world/marks/dev/`: `still.mjs` (a still or a clip of a replay with the marks installed, by the
  capture's own `writeWindow`), `ticks.mjs` (the steps at which each attack's mark is on the ground),
  `pairs.py` (a mark beside its approved moment at the same size and at 300%).

### MEASURED

- `npx vitest run tests/world/marks`: 1 file, 89 passed, 0 failed (before the merge of d8ad8b5b).
- The whole `npm test` and `npm run build` on the merged tree: see the mail's line (run at 2:58 AM MT on).
- The replay: `replays/la1-1-none-seed-0.json` is refused on this tree (it was made on the data set
  c6ca5081…; the tree's is eaac330b…). The proof plays the same rider and seed recorded again on this tree
  (`node bots/run.mjs --level LA1.1 --seeds 1 --rider none`: 41,357 steps, ends by Clear). Every still's line
  says "state … equal to the rules played headless".
- Steps where each mark is first on the ground (ticks.mjs): Hook 790, Cut-in 3800, Heavy Cleave 5820,
  Stampede lane 7319, Ring 14599, Giant Hook 18602, Warcry Rally 18752, Landing ring 22415, Crossing Pair
  26472, Raking Pair 30591, Breaker Charge 39761, Overhead Smash 40056, Quake Stomp 40257. The boss's ring:
  warning 18239, locked 18419, gone 21132; warning 39521, locked 39701, dead 41284.

### What a fresh eye would fault (kit/FAULTS.md kinds; no number: rule 6)

- Beside FX6-3 moment 2 the filled part of my lane is a flat slab that hides the ground; the approved
  moment lets the ground show through its fill and brightens toward the head. Mine is the plan's own line
  (`Core stroke` at 0.82 strength, GAME-PLAN-settings.md l.137). QUESTION in the mail.
- My dark edge reads near black on the stand-in green; the approved edge reads as deep crimson.
- The wash reads brown on the stand-in's green ground (crimson at a quarter to a third over green).
- My lane has round ends (the true offset of a capsule); the approved example is a rectangle.

### PICKS (each with its line; all in `src/world/marks/numbers.ts`)

1. Wash 0.25 climbing by 0.10 to release: GAME-PLAN-settings.md l.118.
2. `Highlight enemy attacks` widens the dark edge: GAME-PLAN-settings.md l.44.
3. `Core stroke` at 0.82: GAME-PLAN-settings.md l.137.
4. Dark edge 0.06 L: BALANCE-feel.md l.160.
5. Pale edge half the dark edge and never under 1.0 pt: GAME-PLAN-settings.md l.144.
6. Cone's arc 1.5 degrees short at each side and its radius law, the lane's and the disk's laws:
   GAME-PLAN-settings.md l.135.
7. Neutral colours (#30343C, #DEDFDD) and the band's material: research/round6/tools/mark_paint.py l.69.
8. A `warning` circle of `rider_body_radius_L` is a boss call's entry mark (three neutral arcs); every other
   `warning` is an event's danger mark and is painted as a tell.
9. Way B fronts everywhere (sweeping band, concentric fill, radial fill): the level's cards name no way.

### NOT DONE

- The pairs on the painted floor of agent/world-floors, the stills at the four windows, the clip, the other
  three shapes' pairs: MARKS.
- Overlap order (`mark_draw_order`) and the wash cap of two: the scene lays the rows; a painter sees one item.
- The release flash and a lane cleared behind its leading body: the item carries no live age.
- Live settings (`highlight_enemy_attacks`, `danger_mark_palette`) reach no painter: the data's start values.
- Way A fronts (chevrons, ticks). The gold cue of an elite that leaves.
- "After the light": the marks are laid where the scene lays its rows; the layer order is the scene's.
