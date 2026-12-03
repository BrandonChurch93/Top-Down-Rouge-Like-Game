# The camera at a ring

The lead's line, Dec 2, 2026, 8:19 PM MT, on point 3 of the manager's mail of 8:05 PM MT (kit/PROGRESS.md, Open items). It is Phase 1's: built before the stills of Play review 1.

The plan's lines: `game-plan/BALANCE-feel.md` l.55 to l.60 (the windows and their top HUD), l.132 to l.149 (the rule and the table), l.176 (the lock), l.404 and l.405 (off screen; the edge markers); `game-plan/ENEMIES-bosses.md` l.78 (the faint ring rides with the knight for the 3 s of the warning, then locks) and l.81.

## The rule

1. PICK on l.404. In a ring fight the logical camera rectangle is the rectangle really shown: the window's shape, the window's sides at 1.00x times the zoom of that tick, centred where the camera is. Every reader of `state.view` reads that rectangle: spawning, the far despawn, the start of an attack, the clearing of LR33, a weapon's aim. Reason: l.404 says `the current logical camera rectangle`, and what it is for (nothing appears, leaves or starts an attack in sight) holds only when the rules' rectangle is the one on the screen. One reader wants the window and not the zoom: the radial cap of a weapon (`area_local_short_side_share` of the short side) reads the 1.00x size, so no weapon grows when the camera eases out.
2. The zoom. `outer = 2 x (ring.r + the band)`, the band 0.40 L (l.132; no setting holds it yet: a data view of the pipeline's job six). The HUD-clear rectangle at 1.00x is the window's width by the window's height less the top HUD strip. `need = max(1, outer / clearW, outer / clearH)`. `cap = boss_camera_phone_portrait_max_zoom_out` when the window is taller than wide, else `boss_camera_max_zoom_out`. The ring fits when `need <= cap`. With `boss_camera_fit` on, the zoom of a ring fight is `min(need, cap)`; outside one it is 1. No zoom is typed: the plan's table (1.08, 1.00, 1.00, 1.22) is what this gives on the four windows, and a test says so from the windows.
3. The ease. PICK: it starts at the first tick of the warning and takes `boss_camera_ease_s`, so the whole faint ring is in view for the second half of the warning; the curve is the smooth step `t x t x (3 - 2t)` (no sine: equal in Node and in every browser). The plan says `over boss_camera_ease_s during the warning` and not where in it.
4. The centre, where the ring fits (computer, iPad, sideways phone). The ring's centre is shown at the centre of the HUD-clear rectangle, so the rectangle's centre is the ring's centre moved up by half the top HUD strip at that zoom. During the warning the ring's centre is the knight (l.78), so the move up eases in with the zoom and nothing jumps at the lock. After the lock the rectangle stands on the locked ring; if the ring slid at the lock (l.78) the rectangle closes on it by the catch-up rule (`camera_catchup_rate`) and does not jump.
5. Where the ring does not fit at the cap. A window taller than wide (the upright phone, 12.23 L wide for 12.8 L): the zoom stays 1.00 and the rectangle follows the knight as in the field; the HUD pins edge markers on the HUD-safe border of l.405 for a boss out of view. A window wider than tall (a lord's or the Runner's ring: not in LA1.1): the zoom is the cap, the axis that fits stands on the ring, the other takes `camera_ring_follow_weight` of the knight and the rest of the ring's centre (l.176). Built now only if it costs B under 15 minutes; else it is owed to the phase of the first lord, and the rider's file says so.
6. The way back. PICK (the plan gives none): from the tick the fight's stage turns `dead` the zoom eases back to 1 over `boss_camera_ease_s` by the same curve, and the centre goes from the ring to the knight by the same share.
7. A window that changes in a fight (a phone turned): the zoom eases from where it stands to the new window's zoom over `boss_camera_ease_s`.
8. What stays the drawing's: the lead (0 inside a fitted ring, l.173), the rest position, the shake, and Reduce motion's cut (the rules ease the same on every device, so a replay does not hang on a device's setting; the drawing may cut to the end rectangle). None of the four is built in Phase 1.

## The contract's lines (A writes them)

- The input `view` and `RunStart.view` carry the top HUD strip: `{ type: 'view'; w; h; hudTop? }` in thousandths of L, and `ViewSize { w; h; hudTop? }` in L, both at 1.00x; absent is 0.
- `State.view` is `{ x, y, w, h, zoom, base: { w, h, hudTop } }`. `base` is the window at 1.00x, written by the loop from the start and from the input `view` (the loop no longer writes `w` and `h`). `x, y, w, h, zoom` are written by the rider's step every tick: the centre and the sides of the rectangle shown, `w = base.w x zoom`, `h = base.h x zoom`; `zoom` is 1 outside a ring fight. At the start `w, h` are `base`'s and `zoom` is 1.
- `viewOf(aspect, data, hudTopShare = 0)` of the fixture gives `hudTop = share x h`.

## Who builds what

- A: the contract's lines, the loop, the start, the hash, the fixture, the tests of each; `CONTRACT CAMERA <commit>` on agent/integration.
- B: the rule above in the rider's step 5 (`src/sim/rider/`), with tests from the four windows (the zoom of the table; the ring inside the HUD-clear rectangle from the end of the ease to the end of the fight; no jump at the lock; the upright phone follows; the way back).
- C: the radial cap reads `state.view.base`.
- F: the scene already draws `state.view`; it checks the floors of a mark's line and of the numbers at the largest zoom, and that the faint ring and the wall read at 64 px a L.
- G: the app sends `hudTop` at the start and in every input `view`: the bottom of the top HUD strip as it stands in a ring fight (the boss's bar with it), from the family's composed layout, as a pure function of `src/ui/` the riders and the capture can call under Node; it states the four heights beside the plan's shares (12%, 11%, 16%, 14% of the height). The edge marker of a boss out of view on the HUD-safe border (l.405), from the composed marker's form; no new form.
- H: the riders start from the window's view with its `hudTop`.
- I: the replays are recorded again once the camera is on main.
- The pipeline: the band's 0.40 L as a data view.
