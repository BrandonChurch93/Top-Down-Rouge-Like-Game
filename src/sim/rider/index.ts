// S2 of work/PHASE-1-MAP.md: the rider. Steering to motion and facing, the view's centre, health, hurt
// through the two safety timers, the armour, its floor and the Crushing cap, step 10 (takeHits), healing
// and regeneration, death and the revive prompt, and the safety when the rewards close.
//
// Plain rules: no drawing, no browser call, no clock of the machine. Every number is a setting read from the
// data; nothing of the game is typed here. Another module is reached only through ctx.modules.
import { fieldZoomStep } from './field-zoom';
import { lordSeenStep } from './lord-seen';
import { NO_TICK, STEER_GRID, MODEL_WAY_STREAM, VIEW_UNITS_PER_L, ZOOM_NONE, clippedAt, enemyById, fieldZoomStart, harmlessAt, hitPlace, hudFoot, isRegenHeld, markFamilyOf, optionNumber, optionOn, solidGap, solidTouch, solidsOf, stepSeconds, waveDamageMult } from '../contract/index';
import { hurts, isSpent, mayLand, ofSpentGroup, overlapClock, slowShare, spend, wordsBegin, wordsEnd, wordsLanded } from './words';
import type { WordsOwn } from './words';
import type { Bounds, Ctx, DamageClass, Enemy, Hazard, InputEvent, RiderHit, RiderHitResult, RiderModule, ShoveWay, Solid, State, Vec } from '../contract/index';
import { proseNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { exp, hypot, pow } from '../../core/math';
import { shapeTouchesRider } from './geometry';
import { SOLID_INSIDE, bodiesShare, passed, standOf } from './stand';
import { resumed as restoreRider } from './resumed';
import { tellWayOut, wayOut } from './way-out';

export { SOLID_INSIDE };

/** The kinds of attack the riders' table tells apart (ruling O10). */
export type HitKind = 'contact' | 'tell' | 'boss' | 'lord';
export const HIT_KINDS = ['contact', 'tell', 'boss', 'lord'] as const satisfies readonly HitKind[];

/** What the rider counts of each kind of attack that reached him (rider.own.kinds). */
export interface KindCount {
  /** Hits that touched him and were asked of `hurt`. */
  met: number;
  /** Of those, turned away by a safety window or the contact interval. */
  turned: number;
  /** Of those, waived by the riders' "model's way" (only with RunStart.modelWay on). */
  waived: number;
  /** Of those, landed. */
  landed: number;
}

/**
 * The rider module's own part of the state (rider.own). Plain data.
 *  - speedUnits: his speed as a count of steps, whole for a key or a full tilt. Full speed is
 *    accelTicks x stopTicks units; a tick of speeding up adds stopTicks units and a tick of slowing takes
 *    accelTicks units, so rider_accel_s and rider_stop_s take exactly their ticks with no rounding slip.
 *  - dirX, dirY: the last direction ridden, of length 1.
 *  - riseTick: the world tick of a Rise again whose safety starts with live play (exact-rules G2); -1 when none.
 *  - kinds: the counts of ruling O10.
 */
interface RiderOwn {
  speedUnits: number;
  dirX: number;
  dirY: number;
  riseTick: number;
  /** The post-hit grace: before this tick no enemy body binds his motion (BALANCE-feel.md l.251). */
  graceUntil: number;
  kinds: Record<HitKind, KindCount>;
  /** The camera at a ring (work/CAMERA.md). */
  cam: CameraOwn;
  /** What he remembers of the hazards' `group` and `again` (./words.ts); absent while it holds nothing. */
  words?: WordsOwn;
  /** What he touched at the end of the last step 5 (riderBumped, tellBumps); absent while he touches nothing. */
  bumped?: Bump[];
  /** The start's safety (addendum 042; startSafety): it stands while this key does; absent at every other time. */
  startSafe?: true;
  /**
   * THE LET-GO (letGo, remember): his last steps 5, the newest last, at most rider_stop_s + 1 of them. Absent
   * while every one of them was at rest, so a rider who stands holds none and a standing state hashes as it
   * did before the look back. ONE STEP IS SPARED (addendum 067, rule 4; remember, keepTold): where the last of
   * them was told a side and every step before it has gone, it stays alone, a step at rest with its side and
   * the telling, for as long as a side is told on every whole step: that aim was present on his last whole
   * step (toldLast). A ride that is told nothing holds what it ever held.
   */
  rode?: Rode[];
}

/**
 * One step 5 of his as the let-go looks back at it: the way he rode on it, of length 1 (a step at rest is a
 * way of no length); `f`, the side his PICTURE showed at the end of it (rider.facing as the step left it:
 * his steering's, a let-go's, or a told side's); and `t`, the side told on it (rider.faceTold), a key that is
 * absent where none was told (the lead's ruling of Dec 7, 2026, 3:58 AM MT: "Each kept step remembers the
 * side his PICTURE showed at its end and the side told on it if any").
 * It holds the told side, so on a ride with a side told this memory is not the memory of the same ride with
 * none told; his place, his speed, his heading, his rear hoof point and the view are (R102 (c),
 * tests/sim/rider/face-told.test.ts).
 */
interface Rode {
  x: number;
  y: number;
  f: 1 | -1;
  t?: 1 | -1;
}

/** Per cent: a unit (a setting written in per cent is a share of a hundred). */
const PER_CENT = 100;

/** What a riderBumped names (Contract 3, R6), in the order the events of one tick are sent. */
type Bump = 'small' | 'heavy' | 'ringWall' | 'boss';
const BUMPS: readonly Bump[] = ['small', 'heavy', 'ringWall', 'boss'];

/**
 * Contract 3 (R11; src/sim/contract/types.ts l.114: "the knight's health never falls under 1"): the least
 * health a hit leaves a knight who is kept alive. The contract's own number: the plan has no setting of it.
 */
const KEPT_ALIVE_HP = 1;

/**
 * The camera's own part (rider.own.cam). Plain data.
 *  - fx, fy: the field camera's centre: the knight at his rest place, the lead ahead of him, caught up with
 *    by camera_catchup_rate. It runs in a ring fight too, unseen, so the way back starts from where it is.
 *  - zoom, onX, onY: the zoom and the ring's weight on each axis as the last tick wrote them. A weight is 0
 *    when the rectangle stands on the field camera and 1 when it stands on the ring.
 *  - zoomFrom, zoomTo, onXFrom, onXTo, onYFrom, onYTo, easeAt: the ease that runs, and the tick it counts from.
 *  - ax, ay: the camera's aim at a ring, the spot the rectangle stands on; kept after the fight, for the
 *    way back. Through a warning the knight held inside the map's walls, from the lock on its way to the
 *    locked centre and then the centre ("The aim at a ring" below), with the knight's room and without it.
 *  - up: how far the rectangle's middle stands above that spot: for the knight's room (kit/addenda/018:
 *    half the room shown), and at a standard ring held at the cap for his place across the floor
 *    (kit/addenda/019, rule 2; under nothing where the spot stands above the rectangle's middle). Set on
 *    every tick of a ring and kept after the fight with the spot, for the way back. Held only while it is
 *    some length: where there is no room and no hold the camera's part is as it was before them.
 */
interface CameraOwn {
  fx: number;
  fy: number;
  zoom: number;
  onX: number;
  onY: number;
  zoomFrom: number;
  zoomTo: number;
  onXFrom: number;
  onXTo: number;
  onYFrom: number;
  onYTo: number;
  easeAt: number;
  ax: number;
  ay: number;
  up?: number;
  /** The room that stood when an ease began in a ring; there only for that ease (the room eases with the weights). */
  upFrom?: number;
  /** The foot the hold at a top wall stands under (heldFoot); kept only on a map that has bounds. */
  foot?: HeldFoot;
  /** The field's zoom while it is under 1.00, and the crowd's smoothed count (field-zoom.ts, FieldZoomKept). */
  field?: number;
  crowd?: number;
  /** The window's sides the last step saw, while the zoom shown is under 1.00 (camera: a turned window at a close view). */
  sides?: { w: number; h: number };
  /**
   * The top wall of a ring on the upright phone (RING_TOP_STOP; never written with the lever off): how far
   * above his own place the stop holds the place the camera goes to, in L, while it holds it and until the
   * release has run; and the tick the release counts from, once the ring is gone.
   */
  lift?: number;
  liftAt?: number;
  /**
   * A lord's death seen on the upright phone (lord-seen.ts, LordSeenKept; row O3245): how far the rectangle's
   * middle stands off the camera's own for it, while it does; and the tick the way back counts from.
   */
  gaze?: Vec;
  gazeAt?: number;
  /** The aim of the last tick was a warning's (the ring not locked): the lock's first tick starts the one way from it. */
  faint?: true;
  /** From a locked ring's centre to the aim, while the aim is on its one way there after the lock (camera, "The aim at a ring"). */
  slip?: Vec;
}

/**
 * The boss's rounding of a place at a wall (src/sim/boss/index.ts, EDGE), said again here so that the two
 * sums are one to the bit. No number of the game: a guard of the arithmetic.
 */
const HOLD_EDGE = 1 / (1 << 30);

/** Where a ring's middle may lie along one way of the map to keep `margin` from both walls (the boss's wallRoom). */
function wallRoom(least: number | null, most: number | null, margin: number): { lo: number; hi: number } {
  const lo = least === null ? -Infinity : least + margin;
  const hi = most === null ? Infinity : most - margin;
  if (lo <= hi) return { lo, hi };
  const mid = (least! + most!) / 2;
  return { lo: mid, hi: mid };
}

/**
 * THE KNIGHT HELD INSIDE THE MAP'S WALLS, as a ring of radius `r` round him is (kit/addenda/007, rule 5; the
 * boss's ringSpot with no prop in reach, src/sim/boss/index.ts: "Kept always: the knight is not moved and
 * his whole body is inside the ring's wall ... Kept next: the ring lies whole inside the map's walls,
 * measured at the outer edge of its band"): his own place where a ring round him lies whole inside the walls
 * (and on a map with none, state.field.bounds unset); else the nearest place that keeps the radius and
 * boss_arena_band_L from every wall, and, where that place would leave a part of his body outside the ring,
 * the place nearest it that holds him whole (the radius less rider_body_radius_L from him).
 * A TWIN OF THE BOSS'S SUM, by the lead's ruling of Dec 6, 2026, 10:05 PM MT ("you copy the walls hold from
 * your own field.bounds, with the test on the real loop that holds your aim equal to the bosss would-be spot
 * where no prop is in reach"): tests/sim/rider/camera-warning-aim.test.ts holds the two equal on a walled
 * level's own warning. Whoever moves the one moves the other.
 */
function heldInWalls(state: State, ctx: Ctx, r: number): Vec {
  const knight = state.rider.pos;
  const bounds = state.field.bounds;
  if (bounds === undefined) return { x: knight.x, y: knight.y };
  const margin = r + proseNumber('boss_arena_band_L');
  const x = wallRoom(bounds.x0, bounds.x1, margin);
  const y = wallRoom(bounds.y0, bounds.y1, margin);
  const first = { x: Math.min(x.hi, Math.max(x.lo, knight.x)), y: Math.min(y.hi, Math.max(y.lo, knight.y)) };
  const nearest = hypot(first.x - knight.x, first.y - knight.y);
  const most = Math.max(0, r - ctx.data.number('rider_body_radius_L'));
  if (nearest > Math.max(0, r - ctx.data.number('boss_arena_slide_keep_inside_L')) + HOLD_EDGE && nearest > most + HOLD_EDGE) {
    return { x: knight.x + ((first.x - knight.x) / nearest) * most, y: knight.y + ((first.y - knight.y) / nearest) * most };
  }
  return first;
}

/**
 * The length the camera's aim goes in a tick on its one way to a locked ring's centre: the boss's glide's own
 * (src/sim/boss/index.ts, glideRing: knight_ride_speed_L_s x (the ring's radius less
 * boss_arena_slide_keep_inside_L) / boss_arena_slide_keep_inside_L, a tick's share of it). No new number.
 */
function glideOf(ctx: Ctx, r: number): number {
  const keep = ctx.data.number('boss_arena_slide_keep_inside_L');
  return (ctx.data.number('knight_ride_speed_L_s') * (r - keep)) / keep / ctx.data.stepHz;
}

/**
 * The foot of the top interface as the hold at a map's edge reads it, in L at 1.00x: `told` is the
 * contract's hudFoot as last read, `w` and `h` the window it was told for; `from` and `at` stand only while
 * the hold eases from an older foot to `told` (the foot it left and the tick the ease counts from).
 */
interface HeldFoot { told: number; w: number; h: number; from?: number; at?: number }

/** A window at 1.00x: its sides and its top HUD strip, in L (state.view.base). */
export interface CameraWindow { w: number; h: number; hudTop: number }

/** What a ring asks of a window (work/CAMERA.md, rule 2; BALANCE-feel.md l.132 to l.149, l.176). */
export interface RingFit {
  /** The outer span: twice the floor's radius and the band (boss_arena_band_L). */
  outer: number;
  /** The zoom that shows the whole outer ring in the HUD-clear rectangle; never under ZOOM_NONE. */
  need: number;
  /** The most the window zooms out: by its shape. */
  cap: number;
  /** The zoom the fight goes to: min(need, cap) with boss_camera_fit on, else ZOOM_NONE. */
  zoom: number;
  /** Whether the outer ring fits at that zoom, side to side and top to bottom. */
  fitsX: boolean;
  fitsY: boolean;
  /** The knight's room asked above a ring that fits (knightRoom): never under 0. */
  room: number;
  /** Whether the ring is held at the cap though its frame does not fit there (kit/addenda/019, rule 1; at ringFit). */
  held: boolean;
}

/**
 * The plan's setting of the knight's room, by its name (the manager's ruling BUILD-41A, in the lead's
 * mail of Dec 4, 2026, 12:44 AM MT, (iii): the setting rider_picture_reach_up_L is "how far the knight's
 * standing or riding picture reaches above his place. It is one number for every mount"). No number of it
 * is typed here.
 * It is read plainly, by its name, from the data (the lead's yes of Dec 4, 2026, 1:43 PM MT: "read the
 * setting plainly in src/sim/rider/index.ts"): the made data holds it since the landing of addendum 018
 * (src/data/settings.json). A data set that holds no such name throws here as it does for any other name;
 * the stand-in that read such a data as "no room" is gone.
 */
const REACH_UP: SettingName = 'rider_picture_reach_up_L';

/**
 * The knight's room above a ring that fits (BUILD-41A (i)): "The room is the new setting less the ring's
 * band less rider_body_radius_L": at the top of the ring's floor his place stands his body under the
 * floor's edge and the band under the outer edge, so with the room above the outer edge his picture is
 * whole under the strip's lower side. Never under 0.
 */
function knightRoom(data: Ctx['data']): number {
  return Math.max(0, data.number(REACH_UP) - proseNumber('boss_arena_band_L') - data.number('rider_body_radius_L'));
}

/**
 * The zoom a ring of radius `ringR` needs in a window and whether it fits (rule 2). No zoom is typed:
 * need = max(1, outer / clear width, outer / clear height), the HUD-clear rectangle being the window less its
 * top strip; the cap is boss_camera_phone_portrait_max_zoom_out in a window taller than wide, else
 * boss_camera_max_zoom_out. For the camera below, and for the table of the windows in its test.
 *
 * THE KNIGHT'S ROOM (the manager's ruling BUILD-41A, in the lead's mail of Dec 4, 2026, 12:44 AM MT):
 *  (i) "Where a ring fits, the lock frames one box: the outer ring and, above it on the strip's side, the
 *      knight's room. ... The zoom is the least that holds the box in the HUD-clear rectangle": the height
 *      asked is the outer ring and the room.
 *  (ii) "whether a ring fits is judged as today, by the outer ring alone, at no more than the window's cap
 *      ... A window that locks today locks still. Where the cap stops the zoom short of the box, the lock
 *      stands at the cap with the outer ring whole": the box is asked only where `need` is within the cap,
 *      and the zoom never passes the cap. A ring that does not fit zooms as before.
 *
 * A STANDARD RING HELD AT THE CAP (kit/addenda/019-a-standard-ring-held-at-the-cap.md, rule 1): "On the
 * computer, the iPad and a phone held sideways, a ring of `boss_arena_radius_L` whose frame of addendum 018
 * (the outer ring and the knight's room above it) does not fit the HUD-clear rectangle by its height at the
 * cap is held all the same, whether the outer ring fits or misses. The zoom stands at the cap." `held` says
 * so; the zoom of such a ring is the cap by the sums above. Rule 4: "A ring of another size (a lord's, the
 * Runner's), a phone held upright, and a miss by the window's width stay with line 176 as written."
 * PICK (kit/addenda/019-a-standard-ring-held-at-the-cap.md, rule 1 names three kinds of device and rule 4
 * "a miss by the window's width"; the rules' state holds a window's sides and no device's name): a ring is
 * held where the window's width holds the outer ring at the window's cap. A phone held upright is no case
 * of it: its cap leaves its width short of the ring. To undo: ask the window's shape beside it here.
 * The lead ruled it a working reading (mail of Dec 4, 3:17 AM MT, point 3, on rule 1's "does not fit the
 * HUD-clear rectangle by its height at the cap" and rule 4's "a miss by the window's width"): "a standard
 * ring is held where the outer ring fits the HUD-clear rectangle's WIDTH at the cap and the frame of 018
 * misses by its height"; a window that is none of the three named and still fits by width is held by the
 * reading and is named where it parts from the letter (work/reports/rider_field_builder.md, B HOLD 1).
 * PICK (the addendum speaks of the zoom at the cap; with boss_camera_fit off no window zooms to its cap):
 * no ring is held with boss_camera_fit off, and the camera is as it was built for that word.
 */
export function ringFit(data: Ctx['data'], base: CameraWindow, ringR: number): RingFit {
  // The stake and wall band outside the ring's floor, on each side (BALANCE-feel.md l.132: "a `0.40 L`
  // outer stake/wall band on each side"): the data's view boss_arena_band_L.
  const band = proseNumber('boss_arena_band_L');
  const outer = (ringR + band) + (ringR + band);
  const clearH = base.h - base.hudTop;
  const needX = outer / base.w;
  const needY = outer / clearH;
  const need = Math.max(ZOOM_NONE, needX, needY);
  const cap = data.number(base.h > base.w ? 'boss_camera_phone_portrait_max_zoom_out' : 'boss_camera_max_zoom_out');
  const room = knightRoom(data);
  const asked = need <= cap ? Math.max(need, (outer + room) / clearH) : need;
  const fitted = data.word('boss_camera_fit') === 'on';
  const zoom = fitted ? Math.min(asked, cap) : ZOOM_NONE;
  const held = fitted && ringR === data.number('boss_arena_radius_L') && needX <= cap && (outer + room) / clearH > cap;
  return { outer, need, cap, zoom, fitsX: needX <= zoom, fitsY: needY <= zoom, room, held };
}

/**
 * The camera (work/CAMERA.md, The rule; BALANCE-feel.md l.172 to l.176, l.132 to l.149), the last thing of
 * step 5. state.view is the rectangle really shown: its centre, and the window's sides times the zoom. The
 * manager's ruling of Dec 2, 2026, 8:40 PM MT puts the field camera in the rules, so that the view a replay
 * holds is the view the player saw.
 *
 * THE FIELD CAMERA (every tick, in a fight too):
 *  - The rest position (l.172): the knight is shown camera_rest_x across the rectangle and
 *    camera_rest_y_landscape down it (camera_rest_y_portrait in a window taller than wide).
 *  - The lead (l.173): the camera looks ahead along his velocity by camera_lead_s, at most
 *    camera_lead_max_L; the lead goes to nothing as the rectangle comes to stand on a ring, and it is
 *    nothing with Reduce motion on (the contract's one reader, optionOn(state, data, 'reduceMotion')).
 *  - The catch-up (l.174): each tick the centre closes 1 - exp(-camera_catchup_rate x dt) of what lies
 *    between it and that place.
 *  - OWED (l.175, the map-edge clamp by camera_wall_overscan_L): with the first walled level; LA1.1 is an
 *    Open Field and the rules' state holds no wall of a map.
 *
 * AT A RING:
 *  - The zoom (rule 2): ringFit above. With boss_camera_fit on it goes to min(need, cap); where the ring
 *    fits and the data makes the knight's room, to the least that holds the box, never past the cap.
 *  - The ease (rule 3): from the first tick of the warning, over boss_camera_ease_s, by the smooth step
 *    t x t x (3 - 2t): the first step of the warning is the ease's first, and after boss_camera_ease_s
 *    of steps the zoom stands at its end.
 *  - Where the ring fits (rule 4): the ring's centre is shown at the centre of the HUD-clear rectangle, so
 *    the rectangle stands on the ring's centre moved up by half the strip at that zoom. In the warning the
 *    ring rides with the knight (ENEMIES-bosses.md l.78), so its centre is the knight and the move up eases
 *    in with the zoom; at the lock the ring is where he stood and nothing jumps.
 *    With the knight's room (BUILD-41A, at ringFit above and at the spot below) it is the box, the outer
 *    ring and the room above it, that stands in the rectangle: the ring's centre lies under the rectangle's
 *    by half the room shown.
 *  - The aim at a ring (O902; the lead's ruling of Dec 6, 2026, 10:05 PM MT, which amends the camera's
 *    clause of kit/addenda/007-a-ring-and-the-solids.md, rule 6, for the warning alone: "through the
 *    warning the camera aims at the knight held inside the maps walls and takes no props slide; from the
 *    lock it goes ONCE to the locked centre at the glides own length"). What was built before it (the
 *    lead's order of Dec 3, 2026, 2:08 AM MT: the rectangle on the boss's shown spot, the drawn ring, to
 *    the bit) was measured: the would-be spot of a warning is the nearest free spot, it jumps from one
 *    side of a prop to the other as he rides by, and the picture went after it in 22 of 26 warnings
 *    (work/reports/rider_field_builder.md, O902). So now:
 *    THROUGH THE WARNING the aim is the knight, held inside the map's walls as the ring's own lock is
 *    (heldInWalls above: the boss's would-be spot with no prop in reach, to the bit; a wall is straight
 *    and the hold moves by no more than his step). No length of a prop's slide is read: of the boss's
 *    offset (state.boss.ringShownOff by Contract 3, state.boss.own.ringShownOff before it) only whether
 *    the fight writes one. THE COST THE RULING TAKES: the faint ring, which the scene draws at the boss's
 *    shown spot (own.ringShown), may stand off the aim by its slide until the lock and the glide after.
 *    FROM THE LOCK the aim goes once to the locked centre, from where the warning left it, the boss's
 *    glide's own length a tick (glideOf above: at most the slide's own ticks), and rests on it: no
 *    catch-up at a ring, and nothing of the knight's ride after the lock moves it.
 *    PICK (kit/addenda/007-a-ring-and-the-solids.md, rule 6, as the ruling amends it, names the walls'
 *    hold of every warning; a lord's ring rides on him and is held by no wall, src/sim/boss/lords, and its
 *    fight writes no shown spot): a fight that writes no shown spot is aimed at the knight unheld through
 *    its warning, as before the ruling, so that the aim and the ring that locks are one place at the lock.
 *    To undo: drop `slides` in camera().
 *    PICK (kit/addenda/007-a-ring-and-the-solids.md, rule 6, and the ruling name the way from a warning;
 *    a ring first seen locked has none): it is aimed at its centre at once, as before. To undo: start a
 *    slip from the knight there.
 *  - Where the ring does not fit at the cap (rule 5; l.176), in a window taller than wide (the upright
 *    phone): the zoom is the cap (1.00) and the rectangle is the field camera's, with no pull of the ring.
 *  - Where it does not fit at the cap in a window wider than tall (the manager's point 5 of 8:40 PM MT: a
 *    window wider than about 2.39 to 1 fails a boss's ring, and so does a tall top strip): the zoom is the
 *    cap; the axis that fits stands on the ring; the other is camera_ring_follow_weight of the field
 *    camera and the rest of the ring's place, and the rectangle is then moved, if it must be, so that the
 *    knight is never nearer than camera_ring_knight_min_edge_L to an edge of the HUD-clear rectangle on
 *    that axis (l.176). The ring's far wall may then be out of view: the HUD's edge markers tell it (l.405).
 *    PICK (l.176 "to the edge"): the edge is the HUD-clear rectangle's, the strip being no place to ride.
 *  - The way back (rule 6; the manager's point 6): however the fight ends. The fight is on for the camera
 *    while state.boss holds a ring, its stage is not 'dead', the run is live and the clock is not held
 *    'cleared'. From the first step after that (the boss dead, the rider dead, the level's end) the zoom
 *    eases back to ZOOM_NONE and the centre from the ring to the field camera, by the same curve over
 *    boss_camera_ease_s. In the settling (the fly-in after Clear) the loop runs no step 5: it calls
 *    settleCamera each tick instead (the lead's ruling of Dec 2, 2026, 9:11 PM MT), and the ease runs on.
 *    PICK (l.173 leads "along his velocity"; in the settling he is not stepped and his last velocity
 *    stands in the state): the lead is 0 there, so the camera comes to rest on his rest place.
 *    STATED: a death ends the run in its own tick, after step 5 of that tick, and no tick runs after the
 *    end: the view of a run that ended by death stands where that step 5 left it.
 *  - A window that changes in a fight (rule 7): the zoom eases from where it stands to the new window's.
 *  - REDUCE MOTION (the manager's point 7 of Dec 2, 2026, 9:39 PM MT; the option the rules hold, read by
 *    optionOn): no ease. The zoom steps to the fight's zoom at the first tick of the ring's warning, and
 *    steps back at the tick the ease back would end; a window that changes in a fight steps to its zoom at
 *    once. So the view is the rules' rectangle on every tick, with no cut of the drawing's: the clearing
 *    of LR33 and the spawn band read what he sees. A run with motion reads none of this and moves by no bit.
 *    PICK (the ruling names the zoom): the ring's weights on the centre step with the zoom, out and back,
 *    since a zoom stepped under a centre still easing would leave the ring cut by the HUD-clear rectangle
 *    through the ease.
 *    PICK (not ruled): an option turned on in the middle of an ease back holds what stands to the ease's
 *    end; turned off in the middle of that hold, the ease is joined where it would stand, by one step.
 *    PICK (the manager's words are "at the first tick of the warning"; src/sim/contract/steps.ts l.23 and
 *    l.32): the camera runs at the end of step 5 (rider.move) and the boss module sets the stage and the
 *    ring in step 14 (boss.warning) of the same tick, so the step, and with motion the ease's start,
 *    falls on the tick after the state first reads 'warning': one tick of sim_step_hz, the same with the
 *    option on or off (the lead's word of Dec 2, 2026, 10:16 PM MT: leave it).
 * PICK (the contract does not say which way y grows): y grows down the screen, as PixiJS has it, so "up by
 * half the strip" is toward the smaller y, and a rest place of 0.54 is under the rectangle's middle.
 */
/** A place another module wrote into its own part ({ x, y }, plain data), or null where it wrote none. */
function placeOf(spot: unknown): Vec | null {
  if (typeof spot !== 'object' || spot === null) return null;
  const { x, y } = spot as { x?: unknown; y?: unknown };
  return typeof x === 'number' && typeof y === 'number' ? { x, y } : null;
}

/**
 * THE TOP WALL OF A RING ON THE UPRIGHT PHONE: A LEVER, ON AS A WORKING VALUE (the lead's ruling of Dec 6,
 * 2026, 3:58 PM MT: "QUESTION 1: YES: one commit of yours on top with the lever on ... It is a working value;
 * Brandon may say no, so keep the lever a lever"). To undo: `on: false` here and clause (1) of the test turned
 * back; with it off the camera is the camera of before on every tick, and nothing of the stop is written.
 * How it came (the lead's rows of Dec 6,
 * 2026, 2:25 and 2:32 PM MT: "ON THE UPRIGHT PHONE THE TOP WALL OF A RING GOES UNDER THE TOP STRIP AND THE
 * TRAY ... a STOP like heldAtEdge, the camera follows him as today and only never goes so low that the top of
 * the ring passes under the foot of the strip and tray ... Behind a lever that is OFF ... Nothing lands on
 * before my word"). The plan as written (game-plan/BALANCE-feel.md l.176: "On an upright phone ... the camera
 * stays at 1.00x and uses normal knight follow (1.00 knight weight, no ring-centre pull)") holds a ring's wall
 * by nothing there, so the cure changes the plan's camera and waits on Brandon's word. No line of the game
 * writes it; a test alone turns it, in its own file (tests/sim/rider/camera-ring-top.test.ts).
 */
export const RING_TOP_STOP: { on: boolean } = { on: true };

/**
 * The camera's centre, up and down, that shows a place of his ON the line where the thumb zone begins, in a
 * window so tall: the zone is the lower touch_stick_zone_pct of the window (BALANCE-feel.md l.270, l.525).
 */
function onLine(ctx: Ctx, y: number, tall: number): number {
  return y + tall / 2 - tall * (1 - ctx.data.number('touch_stick_zone_pct') / PER_CENT);
}

function camera(state: State, ctx: Ctx, rides = true): void {
  const r = state.rider;
  const cam = ownOf(state).cam;
  const view = state.view;
  const base = view.base;
  const fight = state.boss;
  const ring = fight !== null && fight.stage !== 'dead' && state.run.phase === 'live' && state.clock.held !== 'cleared' ? fight.ring : null;
  // THE FIELD'S ZOOM (kit/addenda/031; field-zoom.ts): outside a ring the zoom goes to the field's value,
  // which is read anew on every tick. `wasField` is the value the last tick left: an end of the ease that
  // stood on it then (zoomTo outside a ring; zoomFrom at a level's start and on the way into a ring) is an
  // end "at the field", and it goes on with the value, so that a drift of the field starts no ease anew and
  // an ease from the field or to it ends on the value of its last tick, to the bit. The way back from a ring
  // (the lead's ruling of Dec 5, 2026, 12:45 PM MT) so goes to the field's value, which a level's first
  // ring has put at 1.00 (addendum 033, below). Where the field's value is 1.00 (always, under a start of
  // 1.00) all of this is the camera of before the rule.
  // A RING ENDS THE CLOSE VIEW (kit/addenda/033-a-ring-ends-the-close-view.md; the lead's ruling C of Dec 5,
  // 2026, 5:35 PM MT): on the first tick this camera stands on a ring the field's value becomes 1.00 for the
  // rest of the level (field-zoom.ts). Rule 3: "Nothing jumps. The view shown does not step with the field
  // value: the ease into the ring starts from the zoom shown on the tick before the warning". That is kept
  // by the ring's block below as it stood: while a value is kept, the end the camera goes to is that value,
  // under 1.00, and a ring's zoom is never under 1.00 (ringFit), so the ring's first tick always finds a new
  // end and starts the ease from cam.zoom, the zoom the tick before showed, whatever this line made of
  // zoomFrom. The way back then finds 1.00 (rule 4), by the lines that were here before.
  const wasField = cam.field ?? ZOOM_NONE;
  const fieldZoom = fieldZoomStep(state, ctx, cam, ring !== null);
  if (cam.zoomFrom === wasField) cam.zoomFrom = fieldZoom;
  if (ring === null && cam.zoomTo === wasField) cam.zoomTo = fieldZoom;
  let zoomTo = fieldZoom;
  let onXTo = 0;
  let onYTo = 0;
  /** The ring's fit where the ring fits whole: the lock frames the box (BUILD-41A (i)). */
  let boxed: RingFit | null = null;
  /** The ring's fit where a standard ring is held at the cap (kit/addenda/019, rule 1). */
  let held: RingFit | null = null;
  /** The ring's fit where the camera follows him as in the field: an upright window whose ring is neither boxed nor held (l.176). */
  let followed: RingFit | null = null;
  if (ring !== null) {
    const fit = ringFit(ctx.data, base, ring.r);
    zoomTo = fit.zoom;
    if (fit.held) {
      // Held on the ring on both axes: no blend of l.176, and so no lead (the lead goes to nothing as the
      // rectangle comes to stand on a ring) and no keeping from the edges.
      onXTo = 1;
      onYTo = 1;
      held = fit;
    } else if (fit.fitsX && fit.fitsY) {
      onXTo = 1;
      onYTo = 1;
      boxed = fit;
    } else if (base.h <= base.w) {
      const ringShare = 1 - ctx.data.number('camera_ring_follow_weight');
      onXTo = fit.fitsX ? 1 : ringShare;
      onYTo = fit.fitsY ? 1 : ringShare;
    } else followed = fit;
    // THE AIM AT A RING (the lead's ruling of Dec 6, 2026, 10:05 PM MT, on O902; the header above, "The
    // aim at a ring"). A fight whose ring slides carries the boss's shown spot (Contract 3, B12:
    // BossFight.ringShownOff, and before the contract the key of the boss's own part, README, "What each
    // owner fills"; the field stands over the key). Whether it carries one is all that is read of it: no
    // length of the slide reaches the picture.
    const slides = (fight?.ringShownOff ?? placeOf(fight?.own.ringShownOff)) !== null;
    if (!ring.locked) {
      // Through the warning: the knight, held inside the map's walls where the ring's own lock is held.
      const at = slides ? heldInWalls(state, ctx, ring.r) : r.pos;
      cam.ax = at.x;
      cam.ay = at.y;
      cam.faint = true;
      delete cam.slip;
    } else {
      // From the lock: once to the locked centre, from where the warning left the aim, the glide's length
      // a tick. A ring first seen locked is aimed at where it stands.
      let slip = cam.faint === true ? { x: cam.ax - ring.x, y: cam.ay - ring.y } : cam.slip;
      delete cam.faint;
      if (slip !== undefined) {
        const gap = hypot(slip.x, slip.y);
        const step = glideOf(ctx, ring.r);
        slip = gap > step && step > 0 ? { x: slip.x - (slip.x / gap) * step, y: slip.y - (slip.y / gap) * step } : undefined;
      }
      if (slip !== undefined) cam.slip = slip;
      else delete cam.slip;
      cam.ax = ring.x + (slip !== undefined ? slip.x : 0);
      cam.ay = ring.y + (slip !== undefined ? slip.y : 0);
    }
  } else {
    delete cam.faint;
    delete cam.slip;
  }
  if (zoomTo !== cam.zoomTo || onXTo !== cam.onXTo || onYTo !== cam.onYTo) {
    // THE KNIGHT'S ROOM EASES WITH THE WEIGHTS (the lead's ruling of Dec 9, 2026, 10:08 AM MT, on a rim that
    // moves: "the whole view steps at once while a wall comes in, and the ruling says no jump ... the knights
    // room above a fitted ring eased with the weights, over boss_camera_ease_s"; ENEMIES-lords.md l.411). An
    // ease that begins where a ring's view already stands (a rim that came in or opened again, a window
    // that changed in a fight) keeps the room that stood, and the room goes from it to the new view's by the
    // ease's own share (below). One that begins from the field keeps nothing: there the room grows with the
    // zoom, as it did, and no key is written, so no state of a ride whose ring's fit stands moves.
    if (ring !== null && (cam.onXTo !== 0 || cam.onYTo !== 0)) cam.upFrom = cam.up ?? 0;
    else delete cam.upFrom;
    cam.zoomFrom = cam.zoom;
    cam.onXFrom = cam.onX;
    cam.onYFrom = cam.onY;
    cam.zoomTo = zoomTo;
    cam.onXTo = onXTo;
    cam.onYTo = onYTo;
    // What changed it (the warning's start, the fight's end, a new window) came after his step of the
    // tick before: the ease counts from there, so the warning's first tick is the first of the ease.
    cam.easeAt = state.clock.tick - 1;
  }
  const easeTicks = ctx.ticks(ctx.data.number('boss_camera_ease_s'));
  const still = optionOn(state, ctx.data, 'reduceMotion');
  // Reduce motion: toward a fight the ease is over at its first tick (the step out).
  if (still && ring !== null) cam.easeAt = state.clock.tick - easeTicks;
  const t = easeTicks > 0 ? Math.min(1, (state.clock.tick - cam.easeAt) / easeTicks) : 1;
  const share = t * t * (3 - (t + t));
  // At the end of the ease each is its target to the bit. Reduce motion: on the way back what stands is
  // held to the tick the ease would end, and steps there.
  // An ease whose two ends are one zoom (the field's value at both: a level's start) is at it on every tick,
  // with Reduce motion too: the field's drift is no ease and is not held (the lead's ruling, as above).
  const zoom = t >= 1 || cam.zoomFrom === cam.zoomTo ? cam.zoomTo : still ? cam.zoom : cam.zoomFrom + (cam.zoomTo - cam.zoomFrom) * share;
  const onX = t >= 1 ? cam.onXTo : still ? cam.onX : cam.onXFrom + (cam.onXTo - cam.onXFrom) * share;
  const onY = t >= 1 ? cam.onYTo : still ? cam.onY : cam.onYFrom + (cam.onYTo - cam.onYFrom) * share;
  const w = base.w * zoom;
  const h = base.h * zoom;
  // THE KNIGHT'S ROOM (BUILD-41A (i), (ii)): where the ring fits, the spot the window stands on lies above
  // the ring's middle by half the room this tick's zoom gives over the outer ring, so the outer ring's
  // lower edge lies on the lower edge of the HUD-clear rectangle and the room above the ring: all of it at
  // the box's zoom, "what room there is" at the cap, none while the zoom still holds no more than the ring.
  // It is kept beside the spot (cam.up), not laid into it: the spot (cam.ax, cam.ay) stays the camera's aim
  // at the ring to the bit ("The aim at a ring" above). Like the spot it is set
  // anew on every tick of a ring and stands after it: so it grows with the ease in by no jump and goes out
  // with the ease back as the spot does.
  // PICK (the ruling speaks of a fit by the height; where the window holds the box with height to spare,
  // as at a zoom of 1.00x in a tall window, it says not where the box lies): the room above the ring is
  // the room asked and no more, and the rest of the spare is shared above the box and below it, as the
  // ring's spare was shared before the room. To undo: lay the whole spare above (Math.min gone).
  // A STANDARD RING HELD AT THE CAP (kit/addenda/019, rule 2): "Up and down the view stays inside the frame
  // and moves with the knight's place across the floor, in a straight line. When he stands at the floor's
  // lower edge, his place `rider_body_radius_L` inside it, the ring's lower edge lies on the lower edge of
  // the HUD-clear rectangle. When he stands at the floor's upper edge, the frame's upper edge lies on the
  // upper edge of the clear rectangle ... Between the two the view stands in proportion to his place
  // between them, and past either place it stays at that stand. It is where he is: no clock, no catch-up
  // and no ease of its own." The stand is the fight's view's, at the cap: the HUD-clear rectangle's middle
  // stands above the spot by half of what the rectangle has over the outer ring (under nothing where the
  // ring itself misses) and, across the floor, by what the frame lacks. It is kept as cam.up like the room,
  // so the ease in and the way back go to it and from it as before; in the warning the faint ring rides
  // with him, he is at its middle, and it is half the room.
  // PICK (rule 2 says "the floor" and "the ring's lower edge"; the rectangle stands on the camera's aim,
  // which is on its one way to the rules' ring for the slide's own ticks after the lock, "The aim at a
  // ring" above): his place across the floor is read from the aim, the one the rectangle stands on, so the
  // stand takes no step at the lock. To undo: read it from fight.ring once the ring is locked.
  if (ring !== null) {
    let up = 0;
    if (held !== null) {
      const clear = (base.h - base.hudTop) * held.cap;
      const reach = ring.r - ctx.data.number('rider_body_radius_L');
      const across = reach > 0 ? Math.max(0, Math.min(1, (cam.ay + reach - r.pos.y) / (reach + reach))) : 0;
      up = (clear - held.outer) / 2 + across * (held.outer + held.room - clear);
    } else if (boxed !== null) {
      up = Math.max(0, Math.min(boxed.room, (base.h - base.hudTop) * zoom - boxed.outer)) / 2;
    }
    // The room of an ease that began in a ring: from the room that stood to the room of the view the ease
    // goes to (a fitted ring's at the zoom it goes to, so that it goes one way and does not fall away and
    // come back with the zoom), by the ease's share; the ease over, it is this tick's again, the same.
    if (cam.upFrom !== undefined) {
      if (t >= 1) delete cam.upFrom;
      else {
        const end = boxed !== null ? Math.max(0, Math.min(boxed.room, (base.h - base.hudTop) * boxed.zoom - boxed.outer)) / 2 : up;
        up = cam.upFrom + (end - cam.upFrom) * share;
      }
    }
    if (up !== 0) cam.up = up;
    else delete cam.up;
  }
  const left = exp(-ctx.data.number('camera_catchup_rate') * stepSeconds());

  // The field camera: his rest place, the lead ahead of him, the catch-up.
  const rest = restOffset(ctx, base, w, h);
  // A TURNED WINDOW AT A CLOSE VIEW (the lead's order of Dec 5, 2026, 7:55 PM MT, on the scratch run at a
  // start of 0.75: "his paint 0.081 lengths under the trays new foot on a phones turn, level 3: a player
  // turning his phone at the closer view meets it"). The field camera's centre holds his rest place in it
  // (fx, fy), and the rest place is a share of the window: when the window changes its sides the centre
  // stood at the old window's rest and came to the new one's only by the catch-up, and for those steps he was
  // shown higher than his rest. At 1.00 the showcase's windows have the room for it (his paint stays clear
  // of the new foot); at a closer view the room is less and a phone turned from upright to sideways laid his
  // paint under the tray for two steps at 0.75, four at 0.67, at a wall and in the open alike, and in the
  // first steps of a ring's warning too, where the zoom shown is still on its way up from the field's value.
  // So, while the zoom shown is under 1.00, the camera keeps the window's sides it last saw (`sides`), and
  // on a step whose window has other sides the centre is moved by what the new window's rest place differs
  // from the old one's, both at this step's zoom: he stands at the new window's rest at once, and what the
  // centre lagged its aim by (the lead it is catching up with) stays as it was.
  // PICK (the order names the fault and not its cure; BALANCE-feel.md l.172, the rest place, names no change
  // of the window): the rest place is taken at once, with no ease, as the hold takes a turned window's foot
  // at once (heldFoot); and only while the zoom shown is under 1.00, so that at 1.00 the camera's part
  // holds no new key and no state of a ride at the window itself moves (kit/addenda/031, rule 6). To undo:
  // these lines and the key gone.
  if (zoom >= ZOOM_NONE) delete cam.sides;
  else {
    const seen = cam.sides;
    if (seen !== undefined && (seen.w !== base.w || seen.h !== base.h)) {
      const was = restOffset(ctx, seen, seen.w * zoom, seen.h * zoom);
      cam.fx += rest.x - was.x;
      cam.fy += rest.y - was.y;
    }
    cam.sides = { w: base.w, h: base.h };
  }
  // The lead and its cap are multiplied by the lesser of 1.00 and this tick's zoom. In the field that is
  // the FIELD's value to the bit (the zoom shown there is the value), so that their share of the window in
  // the field stays (kit/addenda/031, rule 7); at a ring's zoom and on the way back from it, which are
  // never under 1.00 once a ring has ended the close view, it is 1.00, so that a ring's picture is the one
  // of before the rule (the lead's ruling of Dec 5, 2026, 12:45 PM MT). And on the tick a ring ends the
  // close view, where the field's value steps to 1.00 free of the rate, the lead does not step with it
  // (kit/addenda/033, rule 3: "What else reads the field value (the lead of rule 7 of addendum 031) does not
  // move the rectangle shown by a jump on that tick; how that is kept is the rider field builder's"): it
  // grows with the view through the ring's ease, by the ease's own curve, while the ring's weight takes it
  // away as before. At a start of 1.00 the factor is 1.00 on every tick, as it was.
  const leadZoom = Math.min(ZOOM_NONE, zoom);
  const leadS = !rides || still ? 0 : ctx.data.number('camera_lead_s') * leadZoom;
  let leadX = r.vel.x * leadS;
  let leadY = r.vel.y * leadS;
  const lead = Math.sqrt(leadX * leadX + leadY * leadY);
  const leadMost = ctx.data.number('camera_lead_max_L') * leadZoom;
  if (lead > leadMost) {
    leadX *= leadMost / lead;
    leadY *= leadMost / lead;
  }
  // NO LEAD ON A BLENDED AXIS (the lead's ruling of Dec 9, 2026, 8:56 AM MT, on BALANCE-feel.md l.173 and
  // l.176; OWED O2308): "The blend of BALANCE-feel.md l.176 is of the knights PLACE and the rings centre and
  // names no lead ... no ring that the camera fit frames carries a lead on either axis; the upright phone
  // keeps the whole lead". So the lead is taken by how far the axis is framed (`framed` below), not by the
  // ring's weight: a blended axis loses it whole, as a locked one does, and an axis the camera follows him
  // on (the upright phone) keeps it whole.
  const toX = r.pos.x + rest.x + leadX * (1 - framed(cam.onXTo, cam.onXFrom, onX));
  let toY = r.pos.y + rest.y + leadY * (1 - framed(cam.onYTo, cam.onYFrom, onY));
  // THE TOP WALL OF A RING ON THE UPRIGHT PHONE (RING_TOP_STOP above; with the lever off none of this is
  // read): where the camera follows him in a ring (l.176, the upright phone), the place it goes to is never
  // so low that the top of the outer ring (the floor and its band, at the camera's aim: through a warning
  // the knight held inside the walls, from the lock the locked centre, "The aim at a ring" above) passes under the foot of the top strip and the tray (the contract's hudFoot), both
  // at the zoom the ring's view goes to.
  // PICK (the lead's row asks "a STOP like heldAtEdge" and that nothing jump; heldAtEdge stops the rectangle
  // itself, which a wall of the map allows because he is never past it, while a ring comes, locks, glides
  // and goes with him anywhere): the stop is laid on the place the camera GOES TO, not on the rectangle
  // shown, so the rectangle comes to the stop and leaves it by the catch-up of l.174 and by no step of its
  // own; riding down in a locked ring it comes to the stop from above and never passes it. To undo: lay the
  // stop on `y` below, beside heldAtEdge.
  // THE GIVE-WAY IS THE THUMB ZONE (rev 2, the lead's ruling of Dec 6, 2026, 3:29 PM MT: "the stop yields so
  // that he never stands lower in the window than the line where the thumb zone begins ... so at the foot of
  // the floor the top of the ring passes under the bar ... and nowhere else"): the line is the setting's
  // (touch_stick_zone_pct, BALANCE-feel.md l.270, l.525: the lower share of the window where the stick may
  // anchor; SCREENS-run.md l.1297). The place the camera goes to stays the stop; the camera's own centre,
  // after the catch-up, is never left so high that he stands under the line in the window shown. So he
  // stands ON the line wherever the stop would have him lower, riding down and riding back alike, and the
  // ring's top lies under the foot on those ticks alone. It is the last word on a ring taller than the
  // rectangle under the foot too, where rev 1 read l.176's least from the edge: the line lies above it in
  // every window whose zone is deeper than that least.
  // PICK (the ruling says "in the window": the zoom is not named): the line is read in the window SHOWN, at
  // this tick's zoom, since it is his place on the glass that a thumb covers. To undo: `base.h * to` for
  // `h` in the line's place below.
  // THE RELEASE (rev 2, the same ruling: "THE RELEASE at the end of a fight eased over boss_camera_ease_s"):
  // while the stop holds, what it holds back is kept (cam.lift: his own place less where the camera stands
  // at rest under the stop and the line); once the ring is gone the place the camera goes to is his own
  // place less that, let go over boss_camera_ease_s by the camera's own smooth step t x t x (3 - 2t), from
  // the first tick with no ring. With no ring and nothing kept, nothing is read.
  // PICK (the ruling names the ease and not Reduce motion; the catch-up, which this release stands in for,
  // runs under Reduce motion as it is): the release is the same under Reduce motion. To undo: with `still`
  // hold the whole of cam.lift to the tick the ease ends, as the zoom's way back does.
  // PICK (a ring that ends a close view, kit/addenda/033, comes while the zoom shown is still under the
  // ring's: the window of that tick is too low to hold the faint ring about him, and a stop read at that
  // tick's zoom would lift the camera for the ease's time and set it down again): the stop is read at the
  // zoom the ring's view goes to, so the camera makes no way it takes back. To undo: `zoom` for `to` here.
  if (RING_TOP_STOP.on) {
    if (followed !== null) {
      const to = followed.zoom;
      const stop = cam.ay - followed.outer / 2 + (base.h * to) / 2 - hudFoot(state) * to;
      const rests = Math.min(toY, Math.max(stop, onLine(ctx, r.pos.y, base.h * to)));
      if (toY > rests) cam.lift = toY - rests;
      else delete cam.lift;
      delete cam.liftAt;
      toY = Math.min(toY, stop);
    } else if (cam.lift !== undefined) {
      if (cam.liftAt === undefined) cam.liftAt = state.clock.tick - 1;
      const u = easeTicks > 0 ? Math.min(1, (state.clock.tick - cam.liftAt) / easeTicks) : 1;
      if (u >= 1) {
        delete cam.lift;
        delete cam.liftAt;
      } else toY -= cam.lift * (1 - u * u * (3 - (u + u)));
    }
  }
  cam.fx = toX + (cam.fx - toX) * left;
  cam.fy = toY + (cam.fy - toY) * left;
  if (RING_TOP_STOP.on && followed !== null) cam.fy = Math.max(cam.fy, onLine(ctx, r.pos.y, h));

  const strip = base.hudTop * zoom;
  const standY = cam.ay - (cam.up ?? 0) - strip / 2;
  let x = cam.fx + onX * (cam.ax - cam.fx);
  let y = cam.fy + onY * (standY - cam.fy);
  // The blended axis of a ring that does not fit: the knight keeps his distance from the edges (l.176).
  // The keeping eases in and out with the blend, so that it starts and ends by no jump.
  const keep = proseNumber('camera_ring_knight_min_edge_L');
  const keptX = blended(cam.onXTo, cam.onXFrom, onX);
  const keptY = blended(cam.onYTo, cam.onYFrom, onY);
  if (keptX > 0) x += keptX * (Math.max(r.pos.x + keep - w / 2, Math.min(r.pos.x - keep + w / 2, x)) - x);
  if (keptY > 0) y += keptY * (Math.max(r.pos.y + keep - h / 2, Math.min(r.pos.y - keep + h / 2 - strip, y)) - y);
  // At a map edge the rectangle stops a little way past the wall (l.175), in a ring fight too. Up and down
  // it is the rectangle under the HUD that stops: under the lower of the strip's foot and the tray's (R96,
  // hudFoot), at this tick's zoom, one value always. The stand and the keeping above read the strip alone.
  const ground = state.field.bounds;
  if (ground !== undefined) {
    x = heldAtEdge(ctx, x, w, ground.x0, ground.x1);
    y = heldAtEdge(ctx, y, h, ground.y0, ground.y1, heldFoot(state, cam, easeTicks, still) * zoom);
  }
  // A LORD'S DEATH IS SEEN, IN EVERY WINDOW (lord-seen.ts; row O3245, the lead's ruling of Dec 11, 2026,
  // 8:02 PM MT, for the upright phone; row O3274, his word of Dec 12, 4:09 PM MT, one rule for the sideways
  // windows too): in his death the rectangle made above goes to the nearest place that holds his picture
  // whole under the top strip, and back after it. The last word on the middle, after the hold at a map's
  // wall: he stands inside the walls, his picture no farther past a wall's face than the overscan the hold
  // leaves, so the two are never at odds where a map has walls. Nothing where no lord dies or where he
  // stands whole in it already: the middle is the one of above.
  const seen = lordSeenStep(state, ctx, cam, x, y, w, h, strip);
  if (seen !== null) {
    x = seen.x;
    y = seen.y;
  }
  view.x = x;
  view.y = y;
  view.w = w;
  view.h = h;
  view.zoom = zoom;
  cam.zoom = zoom;
  cam.onX = onX;
  cam.onY = onY;
}

/**
 * The rectangle's centre on one axis, held at a map's edge (BALANCE-feel.md l.175: "At a map edge (Walled
 * Courtyard and Bridge): the camera clamps so the outer wall stops at camera_wall_overscan_L = 1.5 L inside
 * the screen edge. The player always sees the stone parapet clearly and never sees empty void beyond the
 * wall"). `lo` and `hi` are the walls' inner faces on this axis (state.field.bounds, Contract 3 S3); null
 * where the map has no wall that way, and the centre is not held on that side.
 * What stops is the HUD-clear rectangle (the manager's rule BUILD-39 1 (c), ruled in Brandon's place; the
 * lead's mail of Dec 3, 2026, 11:30 PM MT; its record follows as the kit's addendum 016): `strip` is the depth of the top
 * HUD strip on this axis's `lo` side, in L at this tick's zoom (base.hudTop times the zoom, the one number
 * the camera has, in a fight and out of one: (e)); none side to side. On the strip's side the window stops
 * when the wall's inner face stands camera_wall_overscan_L under the strip's lower side; on the other
 * three sides the window's own edge goes no farther past the wall's inner face than that, as before.
 * The field camera's own centre (fx, fy) is not held: it follows him as on open ground, and he is never
 * past a wall, so the rectangle leaves the edge by no jump when he rides back.
 * PICK (BALANCE-feel.md l.175 does not say what a window does that is wider than the map and the overscan
 * on both sides, as a wide window is on a Walled Courtyard at a ring's zoom): the rectangle stands on the
 * map's middle line on that axis, the same way past both walls. Kept by the manager's rule and read on the
 * HUD-clear rectangle: where that rectangle is larger than the map and the overscan on both sides, it is
 * the one that stands on the middle line.
 * The hold is the last word on the rectangle in a ring fight too, over the keeping of l.176 ((f) of the
 * rule). A ring that lies inside the bounds and fits the HUD-clear rectangle is cut by this hold on no
 * side ((g); tests/sim/rider/camera-clear-hold.test.ts): no ring is placed with the strip in mind.
 * R96 (the lead's ruling of Dec 4, 2026, 8:58 AM MT on the manager's BUILD-53 point 3: "at a wall no part
 * of the painted knight lies under any piece of the top interface, the weapons' tray included"): where the
 * window has a tray that hangs lower than its strip, `strip` is the tray's foot and not the strip's, across
 * the whole width (the contract's hudFoot times the zoom): the wall's inner face stands the overscan under
 * the tray, and the window stands higher at a top wall by the tray's hang. It is this hold's alone: the
 * ring's fit, its zoom, its stand and the keeping of l.176 read the strip's foot as before, so the hold is
 * only ever looser by it and no ring that fits is cut (tests/sim/rider/camera-tray.test.ts).
 * PICK (the ruling names "the hold at a top wall" and not the middle line of the pick above; kit/REQUESTS.md
 * R96): the rectangle that stands on the map's middle line where it is larger than the map and the overscan
 * on both sides is the one under the same foot, the tray's where there is one. To undo: hand the strip's
 * foot to the middle line alone.
 * PICK (BALANCE-feel.md l.175, "the camera clamps so the outer wall stops at camera_wall_overscan_L ... inside
 * the screen edge", and l.172, the rest position, do not say which of the two rules where his rest place by
 * itself keeps the wall nearer the foot than the overscan; kit/addenda/016-the-hold-under-the-strip.md, rule
 * 1, says "the camera stops"): THE HOLD IS A LIMIT and no place of its own. The rectangle is moved only where
 * his rest place would show more past a wall than the overscan (`least`, `most`); where it shows less the
 * camera rests on him and the hold does not bite. So it is in a low window at a close row of the field's
 * view (the sideways phone at the closest row of field_zoom_start_choices, under a captioned or a twin bar):
 * a player sees less past the top wall there, never more, and no part of him is under the foot. Rows O3205,
 * O3206 and O3215 of the keeper's list; a working pick by the lead's mail of Dec 12, 2026, 10:58 PM MT. To
 * undo: none is built; the other reading lays `at` on `least` wherever he rides within the hold's reach of a
 * top wall, and moves the camera off his rest place toward the wall.
 */
function heldAtEdge(ctx: Ctx, at: number, span: number, lo: number | null, hi: number | null, strip = 0): number {
  const over = ctx.data.number('camera_wall_overscan_L');
  const least = lo === null ? -Infinity : lo - over + span / 2 - strip;
  const most = hi === null ? Infinity : hi + over - span / 2;
  if (least >= most) return (lo! + hi!) / 2 - strip / 2;
  return Math.max(least, Math.min(most, at));
}

/**
 * THE EASE OF THE HELD EDGE (the lead's order of Dec 5, 2026, 2:05 AM MT, on the lords' builder's measure,
 * LORD 39 (5): "the camera held at the top wall jumps 25.46 px on the upright phone and 7.99 px on the iPad
 * in ONE step when the top strip changes its height ... CURE IT BY AN EASE of the held edge to the strip's
 * new foot ... no step may move the held camera more than the rider's own fastest step does"). The foot the
 * hold reads this tick, in L at 1.00x: the contract's hudFoot, and for the camera's ease time after an input
 * `view` moved it, the way from the foot the hold stood under to the new one, by the same curve the zoom
 * goes by. At its end it is the told foot to the bit and the keys of the ease are gone. Kept only where the
 * map has bounds (a map with none holds nothing and its state is as it was).
 * PICK (the order names an ease and its limit a step, not its time or its curve; BALANCE-feel.md l.175, the
 * hold, names none): the camera's own, boss_camera_ease_s and the smooth step of the zoom above, which are
 * the one ease this camera has; counted, like the zoom's, from the tick before the step that sees the
 * change. No new number. To undo: another time or curve in this one function.
 * PICK (the order does not say what a window does that changes its sides, as a phone turned): the hold is
 * under the new window's foot on the same step, with no ease, as it was: there the foot may sink by more
 * than the overscan and his body, and an ease would leave him under the strip for its whole time. A window
 * is the same one when its sides are within one unit of the input's own grid (VIEW_UNITS_PER_L: the app's
 * input carries whole units, so a view told again differs from the one the run began under by its
 * rounding). To undo: ease every change (the two `same` lines gone).
 * PICK (GAME-PLAN-settings.md, Reduce motion, names no hold): under Reduce motion the held edge is on the new
 * foot at the change's own step, as the zoom toward a fight is (the step out). To undo: the `still` gone.
 * While it eases to a deeper foot the wall's inner face stands under the told foot by the overscan less what
 * is left of the way: his body is clear of it while the change is no more than the overscan, his paint as he
 * rides while it is no more than the overscan and his body less his paint's reach (tests/sim/rider/
 * camera-foot-ease.test.ts).
 * PICK (the order eases "the held edge" and names no window the hold does not bite in; BALANCE-feel.md l.172
 * beside l.175, the pick of heldAtEdge): the eased foot is a limit as the hold is. Through a change the
 * rectangle stands at the lower of two places, the hold's under the eased foot and his rest place's. Where
 * his rest place is the lower under both feet the change moves nothing he sees; where it is the lower under
 * one of them the camera leaves it, or comes to rest on it, by no step greater than the ease's own. To undo:
 * with the pick of heldAtEdge alone; nothing of this function moves.
 * PICK (the order's "no step may move the held camera more than the rider's own fastest step does" and R96,
 * no part of the painted knight under the top interface, cannot both hold for a foot told deeper than the
 * room over his paint, and neither says which gives way): THE STEP'S LIMIT IS KEPT. Where a foot is told
 * deeper than that room his paint lies over the told foot's line for a part of the ease: by no more than
 * what is past the room, and for less than the ease's time. The room over his paint after a hit and in the
 * fall of the death moment is less than as he rides, so a foot told deeper passes those sooner. LEFT AS
 * BUILT (row O1393 of the keeper's list; this builder's records of Dec 5 and Dec 10, 2026): the rules ease
 * from the step the foot is told and cannot know when the app draws the deeper bar.
 * tests/sim/rider/camera-foot-ease.test.ts, clause (5), holds both bounds and names the changes past the
 * room. To undo or cure: the app shows the deeper bar the ease's time after it tells it; or the hold stands
 * deeper by his paint's reach (camera_wall_overscan_L is the plan's, l.175).
 */
function heldFoot(state: State, cam: CameraOwn, easeTicks: number, still: boolean): number {
  const base = state.view.base;
  const told = hudFoot(state);
  const kept = cam.foot;
  const same = (a: number, b: number): boolean => Math.abs(a - b) * VIEW_UNITS_PER_L <= 1;
  if (kept === undefined || !same(kept.w, base.w) || !same(kept.h, base.h)) {
    cam.foot = { told, w: base.w, h: base.h };
    return told;
  }
  kept.w = base.w;
  kept.h = base.h;
  const tick = state.clock.tick;
  // Where the hold stood at the step before this one: on the way of an ease that still runs, else on its foot.
  const share = (now: number): number => {
    const t = easeTicks > 0 ? Math.min(1, (now - kept.at!) / easeTicks) : 1;
    return t * t * (3 - (t + t));
  };
  if (told !== kept.told) {
    kept.from = kept.from === undefined ? kept.told : kept.from + (kept.told - kept.from) * share(tick - 1);
    kept.at = tick - 1;
    kept.told = told;
  }
  if (kept.from === undefined) return told;
  const part = still ? 1 : share(tick);
  if (part >= 1) {
    delete kept.from;
    delete kept.at;
    return told;
  }
  return kept.from + (told - kept.from) * part;
}

/**
 * How much of the keeping from the edges an axis has: on an axis that is blended (its ring weight goes to, or
 * comes from, a share between none and all) the weight's own share of that blend; on any other axis none.
 */
function blended(to: number, from: number, now: number): number {
  const part = (weight: number): boolean => weight > 0 && weight < 1;
  const whole = part(to) ? to : to === 0 && part(from) ? from : 0;
  return whole > 0 ? Math.min(1, now / whole) : 0;
}

/**
 * How far a ring frames an axis, for the lead (BALANCE-feel.md l.173, l.176; the lead's ruling of Dec 9, 2026,
 * 8:56 AM MT): none on an axis the camera follows him on, all on one a ring frames, by the lock or by the
 * blend, and between the two the ease's own share, so that the lead goes and comes back by no jump. On the
 * way in from the field it is the weight's share of the weight it goes to; on the way back, of the weight it
 * left; and between a blend and a lock, either way, it stays all. An axis that goes from none to the lock
 * and back is framed by its weight itself, as before the ruling.
 */
function framed(to: number, from: number, now: number): number {
  const whole = to > 0 ? (from > 0 ? Math.min(to, from) : to) : from;
  return whole > 0 ? Math.min(1, now / whole) : 0;
}

/**
 * From the knight to the rectangle's centre when he stands at his rest place (BALANCE-feel.md l.172): he is
 * shown camera_rest_x across the rectangle and camera_rest_y_landscape (camera_rest_y_portrait in a window
 * taller than wide) down it.
 */
function restOffset(ctx: Ctx, base: { w: number; h: number }, w: number, h: number): { x: number; y: number } {
  const restY = ctx.data.number(base.h > base.w ? 'camera_rest_y_portrait' : 'camera_rest_y_landscape');
  return { x: w / 2 - ctx.data.number('camera_rest_x') * w, y: h / 2 - restY * h };
}

function ownOf(state: State): RiderOwn {
  return state.rider.own as unknown as RiderOwn;
}

/**
 * True while the post-hit grace runs: the knight phases freely through enemy bodies, "so he can always
 * escape a surround" (game-plan/BALANCE-feel.md l.251). The manager's reading of Dec 2, 2026, 8:05 PM MT:
 * while it runs neither the slowing of l.249 nor the slides of l.250 binds him. Enemy bodies only: the
 * ring's wall holds him as ever (holdInRing reads no timer). For the riders and the screens.
 *
 * The grace is the safety a landed hit starts, tick for tick: it is on at the move of every tick at which
 * no hit can land yet, and off at the move of the tick at which he can be hurt again.
 * PICK (BALANCE-feel.md l.251, "during post-hit grace"): only a hit that landed starts it, and a hit the
 * shield turned is the landed hit of 0 and starts it as the hit it stopped would have (the lead's ruling of
 * Dec 10, 2026, 11:02 AM MT, row O2720; the pick at the asking of `weapons.block` in `land`). The safety of
 * a Rise again (revive_safety_s) and of the closed rewards (overlay_safety_s) is no post-hit grace and
 * frees him of no body.
 */
export function phasing(state: State): boolean {
  return state.clock.tick < ownOf(state).graceUntil;
}

/** The setting that holds the damage of a class in land 1, level 1 (BALANCE.md l.83 to l.86). */
function classSetting(cls: DamageClass): SettingName {
  return cls.toLowerCase() as SettingName;
}

/**
 * One thing that touches him on a tick of step 10: a hazard (with its place in state.hazards) or a body,
 * and how high its damage class is.
 */
interface Strike { height: number; hazard: Hazard | null; at: number; body: Enemy | null }

/** The setting that holds the model's share of attacks dodged, by kind (ruling O10). */
const DODGE_SETTING: Record<HitKind, SettingName> = { contact: 'dodge_contact', tell: 'dodge_tell', boss: 'dodge_boss', lord: 'dodge_lord' };

/**
 * The damage of a class on this level before armour: the class's number times the level's and the land's
 * damage steps (BALANCE-build.md l.41: "Use the enemy-scaled hit value, not unscaled class damage").
 * PICK (game-plan/BALANCE.md l.93, "Later levels and lands multiply them (section 5)"): the two steps
 * level_dmg_step and land_dmg_step, and for a strike of the wave's (`owner` 'enemies') the wave's factor of
 * lands 4 to 8 (OWED O737). With no owner, or a boss's, it is the class's damage of the level alone. The
 * bosses' and the land rules' (boss_hit_land_mult, land_rule_damage_share) are not the rider's: an owner
 * that needs another value writes it as the number `raw` of its hazard, and step 10 uses that instead.
 *
 * The wave's factor (game-plan/BALANCE.md l.254 to l.261: `wave_dmg_land_mult`, "Damage of wave enemies,
 * levels 1 to 9"; `lord_wave_dmg_land_mult`, "Damage of wave enemies in the lord level"; "Lands 1 to 3 are
 * 1 in every row") is read in ONE place, the contract's waveDamageMult (src/sim/contract/data.ts; the
 * lead's ruling of Dec 3, 2026, 5:05 PM MT), which the enemies' own raw calls too.
 * Where it is put on (asked by step 10 with the striker's owner): a body's touch and a hazard that names no
 * raw, of the enemies module. Never on a boss's or a lord's ("Wave damage and crowd act on the waves only,
 * not on boss or lord hits", game-plan/model/balance_model.py l.208), and never on a raw its maker gave:
 * that number is whole as given.
 * PICK (BALANCE.md l.258 says "wave enemies" and names no list): every body and hazard whose owner is the
 * enemies module, an elite of the level's among them, as the model takes every hit outside a fight (l.430).
 * To undo: one test more on the body in the two lines of takeHits that pass the owner.
 */
export function classDamage(state: State, ctx: Ctx, cls: DamageClass, owner?: 'enemies' | 'boss'): number {
  const { land, level } = state.meta.level;
  const raw = ctx.data.number(classSetting(cls))
    * (1 + ctx.data.number('level_dmg_step') * (level - 1))
    * (1 + ctx.data.number('land_dmg_step') * (land - 1));
  return owner === 'enemies' ? raw * waveDamageMult(state, ctx) : raw;
}

/**
 * rider.maxHp follows build.derived.maxHp (BALANCE-build.md l.40): when it rises, current health rises by
 * the same amount, without overflow; a rider at zero health or under gains nothing (ruling O11).
 */
function followMaxHp(state: State): void {
  const rider = state.rider;
  const max = state.build.derived.maxHp;
  if (max === rider.maxHp) return;
  const delta = max - rider.maxHp;
  rider.maxHp = max;
  if (delta > 0 && rider.hp > 0) rider.hp = Math.min(max, rider.hp + delta);
  else if (rider.hp > max) rider.hp = max;
}

/** The share of full speed a tilt asks for, from 0 to 1 (BALANCE-feel.md l.261). */
export function speedShareOfTilt(ctx: Ctx, tilt: number): number {
  if (tilt <= 0) return 0;
  const full = ctx.data.number('steer_full_tilt');
  if (tilt >= full) return 1;
  // PICK (game-plan/BALANCE-feel.md l.261): the plan gives the two ends (steer_min_speed_ratio just outside
  // the dead zone, 1 at steer_full_tilt) and the curve's exponent, not the formula between them. Read as
  // min + (1 - min) x (tilt / full) ^ curve, with the tilt already past the device's dead zone (inputs.ts:
  // a `steer` input is "the tilt and direction after the device's own settings").
  const min = ctx.data.number('steer_min_speed_ratio');
  return min + (1 - min) * pow(tilt / full, ctx.data.number('steer_analog_curve'));
}

/**
 * The kind of an attack, as the plan's model tells them apart (game-plan/model/balance_model.py l.488,
 * l.497): a body's touch, an attack of a lord, of a boss (or of a boss's helper, which the boss module
 * owns), or a telegraphed attack of the wave.
 */
/**
 * ROW O2842: true where a live mark is the standing strike of a body that is held on this tick, so that it
 * lands no hit in the knight's step and is not spent. The lead's ruling ct72 (2) of Dec 10, 2026, 3:24 PM
 * MT: "a Freeze laid after the enemies move leaves a standing strike live for the riders step of that same
 * step. LR80 says a Freeze stops the body and all its clocks, so that strike should not land";
 * game-plan/ENEMIES-behaviours.md l.28: "Freeze on a regular or elite pauses the body and its clocks,
 * including warning fill and attack poses. Keep the mark at its paused state and resume from exactly there
 * on thaw; shots already released continue"; game-plan/BALANCE-build.md l.94.
 * WHY HERE: the loop's order (src/sim/loop/sim.ts) lays a weapon's or the Phial's Freeze after the bodies'
 * move of its step, so the enemies' own hold of the mark (holdStrikes) begins a step late; this is that
 * one step, and every step of the hold after it, by the same words (the enemies' builder's ask of 5:06 PM
 * MT that day, his yes to this shape at 5:36 PM MT).
 * By the contract's words alone: the mark is the enemies'; its maker is a body of the state, not gone, held
 * now (tick < Enemy.stunUntil, the one clock of a stun and a Freeze); the maker's Enemy.act says `strike`;
 * the mark is of one hit (`once`); and it is no shot in flight: it writes no `prev` (H9) and prints no
 * missile's line (H7, `mark.kind` 'boltLine').
 * PICK (ENEMIES-behaviours.md l.28, "shots already released continue", gives no word by which a mark says
 * it is released): a live mark is a shot loosed where it writes `prev` (the enemies' own shots and rays:
 * their builder's word of Dec 10, 2026, 5:36 PM MT) or prints 'boltLine' (every shot of a named elite: it
 * is `once`, writes no `prev` and flies inside its caster's Strike; the elites' builder's word of 9:18 PM
 * MT that day; src/sim/enemies/elites/play.ts, `loosed`, "it flies on whatever holds its caster
 * (ENEMIES-elites.md l.20)"; H7, "So a reader tells the line from a missile"); so are a pool that stays
 * and the mark of a maker that stands in no strike. Every other mark of one hit whose maker stands in its
 * strike is read as the strike itself and waits for the thaw. To undo: a word of the contract on the
 * Hazard that says "released", read here in place of the two.
 */
function heldStrike(state: State, h: Hazard, now: number): boolean {
  if (h.owner !== 'enemies' || !h.once || h.prev !== undefined || h.mark?.kind === 'boltLine' || h.ownerId < 0) return false;
  const maker = enemyById(state, h.ownerId);
  return maker !== undefined && !maker.gone && now < maker.stunUntil && maker.act?.state === 'strike';
}

/** The family of a mark that is lingering ground (the contract's types.ts, DANGER_MARK_KINDS, 'patch'). */
const GROUND_FAMILY = 'patch';

/**
 * True for a hazard its maker marked as lingering ground: a pool, a bile, a snag, a crack (row O3361; the
 * contract's markFamilyOf: "A reader that asks whether a mark is of a family (a patch, a sweep) asks this
 * and compares no pointed word by name"). The rise keeps such a thing where it would clear a shot.
 */
function isLingeringGround(h: Hazard): boolean {
  return h.mark !== undefined && markFamilyOf(h.mark.kind) === GROUND_FAMILY;
}

function kindOf(state: State, contact: boolean, from: number, owner: 'enemies' | 'boss' | null): HitKind {
  if (contact) return 'contact';
  const maker = from >= 0 ? enemyById(state, from) : undefined;
  if (maker && maker.hpClass === 'Lord') return 'lord';
  return (owner ?? maker?.owner) === 'boss' ? 'boss' : 'tell';
}

/**
 * The mount among bodies (BALANCE-feel.md l.249, l.250), on rider.vel as the steering made it:
 *  - each small body (Fodder, Light, Medium) his body circle overlaps multiplies his speed by
 *    rider_small_crowd_mult, never under rider_small_crowd_floor: friction, never a pin;
 *  - riding into a Heavy or an Elite he slides round its flank at rider_heavy_block_mult of his speed;
 *  - riding into a giant, a boss or a lord he keeps the part of his speed along its flank, in full.
 * PICK (BALANCE-feel.md l.250 gives the speeds, not the geometry): a body is met when the rider's body circle
 * (rider_body_radius_L) reaches its circle and he rides toward it; the slide is along the tangent of the two
 * circles on the side he steers to (dead on: a quarter turn from the line to its centre, always the same way). The bodies in id order; the yield of
 * the small ones sideways is the enemies module's. No body is moved here and no place is corrected: the
 * place is shoveOff's, for the solid bodies alone.
 */
function throughBodies(state: State, ctx: Ctx): readonly Enemy[] {
  const r = state.rider;
  const body = ctx.data.number('rider_body_radius_L');
  let whole: Enemy[] | null = null;
  let small = 0;
  let heavy = false;
  let vx = r.vel.x;
  let vy = r.vel.y;
  for (const e of state.enemies) {
    if (e.gone) continue;
    const stand = standOf(state, e);
    if (stand === 'none') continue;
    const nx = e.pos.x - r.pos.x;
    const ny = e.pos.y - r.pos.y;
    const reach = body + e.radius;
    const dSq = nx * nx + ny * ny;
    if (dSq > reach * reach) {
      // The rim of a solid body (the manager's mail BUILD-22, point 1: "solid again by l.250, inside as at
      // its rim"): of a step that would end inside it, the part at its middle is taken to the rim and no
      // farther; the part along the flank is whole.
      // PICK (game-plan/BALANCE-feel.md l.250, "solid-slide (tangent slide at full tangent speed, zero hard
      // pin)", and the ruling name no step that begins outside the rim and ends inside it): that step ends
      // on the rim. MEASURED before it, Dec 3, 2026: a shove ends him on the rim to the machine's last
      // digit, to either side of it; from the far side his next step at the body's middle was taken whole,
      // a step deep into the body, the shove took two ticks to put him out again, and he rocked at the rim
      // for as long as he steered so. To undo: `continue` here for every body, as before the ruling.
      if (!SOLID_INSIDE || stand !== 'solid') continue;
      const d = Math.sqrt(dSq);
      const inward = (vx * nx + vy * ny) / d;
      const most = (d - reach) / stepSeconds();
      if (inward > most) {
        vx -= ((inward - most) * nx) / d;
        vy -= ((inward - most) * ny) / d;
      }
      continue;
    }
    if (stand === 'small') {
      small += 1;
      continue;
    }
    const d = Math.sqrt(dSq);
    // Standing in its very centre there is no flank to slide on: he rides out as he steers.
    if (d === 0) continue;
    const ux = nx / d;
    const uy = ny / d;
    const inward = vx * ux + vy * uy;
    if (inward <= 0) continue; // riding away from it, or along it
    let tx = vx - inward * ux;
    let ty = vy - inward * uy;
    if (stand === 'solid') {
      // The manager's mail BUILD-22, point 1: where the shove moves nothing because neither side is free,
      // his step is taken whole (zero hard pin).
      if (SOLID_INSIDE && shutIn(state, ctx, e, reach, dSq)) {
        (whole ??= []).push(e);
        continue;
      }
      vx = tx;
      vy = ty;
      continue;
    }
    // A Heavy or an Elite: the whole of his speed turns along the flank, never to nothing.
    const speed = hypot(vx, vy);
    let t = hypot(tx, ty);
    if (t <= speed * Number.EPSILON) {
      tx = -uy;
      ty = ux;
      t = 1;
    }
    vx = (tx / t) * speed;
    vy = (ty / t) * speed;
    heavy = true;
  }
  const mult = bodiesShare(ctx, small, heavy);
  r.vel.x = vx * mult;
  r.vel.y = vy * mult;
  return whole ?? NO_BODIES;
}

/**
 * His own step as the hold left it, against the solid bodies (the manager's mail BUILD-23, Dec 3, 2026,
 * 4:34 AM MT, point 2: "`the part of his own step that points at the body's middle` is taken from the step
 * as the hold leaves it, not from his speed alone"). throughBodies takes that part from his speed; what is
 * left runs along the flank, and a wall or a solid that holds it can turn it into a step along the wall,
 * toward the place under the body's middle. So, after the hold: his own step ends no nearer a solid body's
 * middle than it began where it began over the body, and no nearer than the body's rim where it began
 * outside it. A step that does is taken along its own line as far as it does not: from over the body not
 * at all (along a straight step the way to the middle falls from the first or never), and he stands where
 * the tick began, with no speed, for the shove to move him; from outside, to the rim, and he stands on it.
 * Not for a body through which his step is whole (throughBodies, shutIn), not on wide stilts (standOf), and
 * not in the grace (move calls it outside the grace alone). The bodies in id order.
 * PICK (the manager's sentence says the part is taken from the held step and not how): the held step is
 * cut short on its own line, so that what a wall or a solid made of it is not turned a second time.
 * MEASURED, Dec 3, 2026 (the same giant at the same wall): a knight who rides along the wall at the body
 * from outside stands on its rim, 0.9600 L from its middle, for as long as he steers so. To undo: no call
 * of it in move.
 */
function offTheMiddles(state: State, ctx: Ctx, whole: readonly Enemy[]): void {
  const r = state.rider;
  const body = ctx.data.number('rider_body_radius_L');
  for (const e of state.enemies) {
    if (e.gone || standOf(state, e) !== 'solid' || whole.includes(e)) continue;
    const reach = body + e.radius;
    const mx = e.pos.x - r.prev.x;
    const my = e.pos.y - r.prev.y;
    const wasSq = mx * mx + my * my;
    const least = Math.min(Math.sqrt(wasSq), reach);
    const nearer = (): boolean => {
      const dx = e.pos.x - r.pos.x;
      const dy = e.pos.y - r.pos.y;
      return Math.sqrt(dx * dx + dy * dy) < least - roundingAt(r.pos);
    };
    if (!nearer()) continue;
    const sx = r.pos.x - r.prev.x;
    const sy = r.pos.y - r.prev.y;
    // The share of the step at which it first reaches the rim: |m - t s| = reach, the lesser root. From
    // over the body there is none to take.
    const toRim = wasSq - least * least;
    const along = sx * mx + sy * my;
    const lenSq = sx * sx + sy * sy;
    const under = along * along - lenSq * toRim;
    const share = toRim > 0 && lenSq > 0 && under >= 0 ? Math.max(0, Math.min(1, (along - Math.sqrt(under)) / lenSq)) : 0;
    r.pos.x = r.prev.x + sx * share;
    r.pos.y = r.prev.y + sy * share;
    r.vel.x *= share;
    r.vel.y *= share;
    if (share === 0) continue;
    holdBySolids(state, ctx);
    if (!nearer()) continue;
    r.pos.x = r.prev.x;
    r.pos.y = r.prev.y;
    r.vel.x = 0;
    r.vel.y = 0;
  }
}

/** No body: the list of the bodies through which his step of the tick is taken whole, where there is none. */
const NO_BODIES: readonly Enemy[] = [];

/**
 * True where he lies inside a solid body and the shove of addendum 008 brings him clear of it round neither
 * side from where he stands (rule 2, fifth bound: "Where neither side is free it moves nothing"): a corner of
 * walls or solids that the body stands over. There his own step is taken whole (the manager's mail BUILD-22,
 * Dec 3, 2026, 3:39 AM MT, point 1: "where the shove moves nothing because neither side is free ... his step
 * is taken whole (zero hard pin)"): he rides through the body, and past its middle the shove has a free side
 * again. A knight who does not ride at the body's middle is shoved as before, and stands in the corner as
 * before. On the rim the shove has nothing to move and the slide is the plan's (BALANCE-feel.md l.250).
 * PICK (the ruling gives him his step whole and does not say what the body's shove does on that tick;
 * game-plan/BALANCE-feel.md l.250, "zero hard pin"): on that tick that body's shove is not laid on his step
 * (move). It could bring him nowhere but back into the corner, against the step the ruling gives him, and
 * at a tilt whose speed is under the soft pace he would stand: a hard pin. To undo: no body in the list
 * that throughBodies returns.
 * Read with his velocity as the steering made it; standingWay leaves the state as it was, to the bit.
 */
function shutIn(state: State, ctx: Ctx, body: Enemy, reach: number, dSq: number): boolean {
  if (!SHOVE_GOES_ROUND) return false;
  if (reach * reach - dSq <= reach * reach * WAY_HAIR) return false;
  const { left, right } = bothWays(state, ctx, body, state.rider.pos);
  return left === null && right === null;
}

/**
 * His thumb for a shove's side (sideOf): his steer in parts of the whole tilt. With SOLID_INSIDE it is the
 * steer as his own step keeps it over the body (throughBodies): less the part that points at the body's
 * middle. A part that points away from the middle stays. Where the centres are one there is no such part.
 * PICK (the manager's mail BUILD-22, point 1, says "the shove of addendum 008 carries him out" and does not
 * name the thumb; kit/addenda/008-a-boss-over-the-knight.md, rule 2: "Where his own steer has a part along
 * the wall, the shove goes his way", and its leave to build a pick where a measure speaks against a bound;
 * game-plan/BALANCE-feel.md l.250): the steer the shove goes with is the steer his step keeps. MEASURED (see
 * SOLID_INSIDE): with the whole steer for a thumb a knight who steers at the body's middle is never carried
 * out. To undo: the whole steer here.
 */
function thumbOf(r: State['rider'], body: Enemy): Vec {
  const sx = r.steer.x / STEER_GRID;
  const sy = r.steer.y / STEER_GRID;
  if (!SOLID_INSIDE) return { x: sx, y: sy };
  const mx = body.pos.x - r.pos.x;
  const my = body.pos.y - r.pos.y;
  const d = Math.sqrt(mx * mx + my * my);
  if (d === 0) return { x: sx, y: sy };
  const inward = Math.max(0, (sx * mx + sy * my) / d);
  return { x: sx - (inward * mx) / d, y: sy - (inward * my) / d };
}

/**
 * The soft shove off a Giant's, a Boss's or a Lord's body (ENEMIES-bosses.md l.128: "Walking into a resting
 * boss gives a soft shove, no damage"; BALANCE.md l.178 and l.232; BALANCE-feel.md l.250: "solid-slide ...
 * zero hard pin"). The slide of throughBodies keeps the part of his speed along the flank and corrects no
 * place, so an overlap that began in the hit grace, or that the body walked into, would stay. Here, after
 * his own step of the tick and outside the hit grace, while his body circle overlaps such a body he is
 * moved out along the line from the body's centre to his own.
 * PICK (the lead's, of Dec 2, 2026, 9:45 PM MT; the plan gives the shove no pace): each tick by the smaller
 * of the overlap and the tick's share of a pace; the pace is the larger of enemy_sep_push_L_s (the plan's
 * one soft pace, BALANCE-feel.md l.248) and the body's own speed toward him on that tick, so a body that
 * walks onto him carries him at its front and never stands over him. No damage, no timer, no event; his
 * velocity is not touched, so his steering is whole. Where the centres are one, the way out is his facing.
 * The bodies in id order. The ring's wall holds him after it (holdInRing): the part of a shove that would
 * pass the wall is taken back along the line from the ring's centre, and what is left runs along the wall.
 * The Herald of LA7 while its stilts are planted wide gives no shove (ENEMIES-bosses.md l.128; standOf).
 */
function shoveOff(state: State, ctx: Ctx, but: readonly Enemy[] = NO_BODIES): Shove[] {
  const r = state.rider;
  const body = ctx.data.number('rider_body_radius_L');
  const soft = ctx.data.number('enemy_sep_push_L_s');
  const dt = stepSeconds();
  const shoves: Shove[] = [];
  for (const e of state.enemies) {
    if (e.gone || standOf(state, e) !== 'solid' || but.includes(e)) continue;
    const dx = r.pos.x - e.pos.x;
    const dy = r.pos.y - e.pos.y;
    const reach = body + e.radius;
    const dSq = dx * dx + dy * dy;
    if (dSq >= reach * reach) continue;
    const d = Math.sqrt(dSq);
    const ux = d > 0 ? dx / d : r.facing;
    const uy = d > 0 ? dy / d : 0;
    const pace = Math.max(soft, e.vel.x * ux + e.vel.y * uy);
    const by = Math.min(reach - d, pace * dt);
    r.pos.x += ux * by;
    r.pos.y += uy * by;
    shoves.push({ body: e, ux, uy, by, pace: pace * dt, reach });
  }
  return shoves;
}

/**
 * A shove of the tick: the body, the way it moved him (a unit), the step it moved him by, the tick's
 * share of its pace (the step, where the body's rim does not end it sooner), and the distance of the two
 * centres at which he is clear of the body.
 */
interface Shove { body: Enemy; ux: number; uy: number; by: number; pace: number; reach: number }

/**
 * The switch of the shove's way round a body (roundBodies). On: the part of a shove that a wall or a solid
 * stops goes sideways along it. Off: the shove is as it was, straight out and no more, and a knight a body
 * stands over at a wall is held there until he steers along the wall.
 * PICK (kit/addenda/008-a-boss-over-the-knight.md, rule 1: "It is built behind one switch, and the switch
 * is on"; game-plan/ENEMIES-bosses.md l.128 gives "a soft shove, no damage" and names no wall): to undo,
 * false here. It is the manager's ruling where the plan is silent.
 */
export const SHOVE_GOES_ROUND = true;

/**
 * How often at most the step round a body is taken again within a tick. A count of the code, not a number
 * of the game: a step along a round wall is held back onto it a hair short of the body's rim, and the next
 * step of the same tick, out of what the first left of the tick's way, ends that hair. Each hair is a small
 * part of the last, so a few steps reach the rim to the machine's last digit; the count only ends a loop
 * that a corner of solids could else spin.
 */
const ROUND_PASSES = 8;

/** The side of a wall: its push turned a quarter from x toward y (1), the other way (-1), or neither. */
type Side = 1 | -1 | 0;

/** The rounding of a few sums of places of the size of his own. */
function roundingAt(p: Vec): number {
  const far = Math.abs(p.x) + Math.abs(p.y);
  return Number.EPSILON * (1 + far) * (1 + far);
}

/**
 * The shove's way round a body at a wall (kit/addenda/008-a-boss-over-the-knight.md, rules 1 and 2;
 * ENEMIES-bosses.md l.128: "a soft shove, no damage"; ENEMIES-lords.md l.28: "releases overlaps without
 * blocking an escape"; BALANCE-feel.md l.250: "zero hard pin"). A body that stands over him at the ring's
 * wall or at a solid shoves him straight at it, and the wall takes that back: so he stood there for as long
 * as he did not steer along the wall. Here the part of a shove that the hold of the tick took back is given
 * to him along the wall instead: he goes round the body and is clear of it whatever he steers.
 *  - The wall is rigid and the body gives. The wall's push is the step the hold moved him by (from where
 *    the shoves put him to where the hold left him); along the wall is across that push. With no such step
 *    nothing was stopped, and nothing is done. Each step along the wall is held again (holdBySolids), so
 *    none ends in a solid, through the ring's wall or out of the ring.
 *  - A shove is stopped by the part of its step that lies against the wall's push. Where that is nothing,
 *    nothing is done for that body.
 *  - Which way (sideOf): his steer's, where it has a part along the wall; else the side that is clear
 *    soonest; a tie by the fixed turn; where only one side is free, that one.
 *  - Soft: his step along the wall is that same part of the tick's share of the shove's pace: the pace's
 *    and not the step's, for a shove's step ends at the body's rim, and by the step's part he would near
 *    the rim for ever and not reach it. As the shove, it ends where he is clear of the body (the step is
 *    taken again, ROUND_PASSES times at most, where the hold after it left him short of the rim).
 *    PICK (addendum 008, rule 2: "The pace is the Builder's pick"; ENEMIES-bosses.md l.128): the shove's own
 *    pace (shoveOff: enemy_sep_push_L_s, or the body's own speed toward him where that is more), so the
 *    way round is no faster than the shove it comes from. No new number.
 *  - It adds to his riding and takes nothing from it: his step of the tick stands as he rode it and his
 *    velocity is as the hold of his own step left it. Only the shove's own part along the wall is taken
 *    back, where it runs against the side: else the shove would work against itself, and on his steer's
 *    side against the thumb.
 *  - Where neither side is free (a corner) nothing is moved; and a step along the wall that the hold
 *    takes back whole is not taken.
 */
function roundBodies(state: State, ctx: Ctx, shoves: readonly Shove[], shoved: Vec, forced: Side): void {
  const r = state.rider;
  const hx = r.pos.x - shoved.x;
  const hy = r.pos.y - shoved.y;
  const hold = Math.sqrt(hx * hx + hy * hy);
  const rounding = roundingAt(r.pos);
  if (!(hold > rounding)) return;
  // Along the wall: across its push, the push turned a quarter from x toward y (side 1); side -1 is the
  // other way.
  let tx = -hy / hold;
  let ty = hx / hold;
  const vx = r.vel.x;
  const vy = r.vel.y;
  const startX = r.prev.x;
  const startY = r.prev.y;
  for (const s of shoves) {
    const against = s.uy * tx - s.ux * ty;
    if (!(s.by * against > rounding)) continue;
    const side = forced !== 0 ? forced : sideOf(state, ctx, s, tx, ty);
    if (side === 0) continue;
    // The shove's own way along the wall on this tick, where it runs against the side, is taken back.
    const contrary = Math.max(0, -s.by * (s.ux * tx + s.uy * ty) * side);
    let left = s.pace * against + contrary;
    for (let pass = 0; pass < ROUND_PASSES && left > rounding; pass++) {
      // The step along the wall that ends on the body's rim: |his place from the body + step| = reach.
      const dx = r.pos.x - s.body.pos.x;
      const dy = r.pos.y - s.body.pos.y;
      const along = (dx * tx + dy * ty) * side;
      const short = s.reach * s.reach - (dx * dx + dy * dy);
      if (!(short > 0)) break;
      const step = Math.min(left, Math.sqrt(along * along + short) - along);
      const fromX = r.pos.x;
      const fromY = r.pos.y;
      // The hold's corner (pick 46) stands him where this step began, not where the tick did.
      r.prev.x = fromX;
      r.prev.y = fromY;
      r.pos.x += tx * side * step;
      r.pos.y += ty * side * step;
      const sx = r.pos.x;
      const sy = r.pos.y;
      holdBySolids(state, ctx);
      left -= step;
      // The side is shut: the hold took the step back whole. Nothing is moved.
      const made = Math.sqrt((r.pos.x - fromX) * (r.pos.x - fromX) + (r.pos.y - fromY) * (r.pos.y - fromY));
      if (!(made > rounding)) {
        r.pos.x = fromX;
        r.pos.y = fromY;
        break;
      }
      // A round wall turns under him: the next step is along the wall where this hold met it, the same
      // way round.
      const back = Math.sqrt((r.pos.x - sx) * (r.pos.x - sx) + (r.pos.y - sy) * (r.pos.y - sy));
      if (back > rounding) {
        const nx = -(r.pos.y - sy) / back;
        const ny = (r.pos.x - sx) / back;
        const turn = nx * tx + ny * ty < 0 ? -1 : 1;
        tx = nx * turn;
        ty = ny * turn;
      }
    }
  }
  r.prev.x = startX;
  r.prev.y = startY;
  r.vel.x = vx;
  r.vel.y = vy;
}

/**
 * Which way round a body (addendum 008, rule 2: "The way that brings him clear soonest. Where his own steer
 * has a part along the wall, the shove goes his way, so that it never works against the thumb. A tie is
 * broken by a fixed rule, so that a replay stays equal"). Each side is tried to its end first (standingWay:
 * the way the shove alone takes a standing knight round that side), so a side that a solid shuts farther on
 * is not taken.
 *  - Neither side is free: none, and nothing is moved.
 *  - One side is free: that one; but where his steer has a part along the wall (where he stands) toward
 *    the shut side, none, and nothing is moved.
 *    PICK (addendum 008, rule 2: "the shove goes his way, so that it never works against the thumb", and
 *    rule 5: "Where neither side is free it moves nothing"; neither says what a shove does whose thumb's
 *    side is shut and whose other side is free): nothing, for as long as he steers so. A step the other
 *    way would be against the thumb, and his own riding would take it back on the next tick: he would
 *    rock in the corner. He is out the free side from the tick he lets go or steers any other way.
 *  - Both are free and they are one way (they end on one spot: from where he stands the wall stops no
 *    more of the shove): the side that way lies on, whatever he steers; his riding is his own. On the
 *    rim to a hair, where neither way has a length: the side that leads away from the body's middle.
 *  - Both are free and his steer has a part along the wall: his way.
 *    PICK (addendum 008, rule 2, "a part along the wall", and its leave to build a pick where a measure
 *    speaks against a bound): the wall's line is taken under the body, from the one way's end to the
 *    other's, and not where he stands. MEASURED on the trial of Dec 3, 2026: at the ring's round wall a
 *    steer straight into the wall has no part along it where he stands and gains one, back toward that
 *    spot, with his first step off it; read where he stands, the shove then turns back with each step and
 *    rocks him about the spot, never clear. Under the body the line stands while the body stands.
 *    PICK (addendum 008, rule 2, does not say how much of a steer is "a part"; BALANCE-feel.md l.263): a
 *    part of his whole tilt beyond facing_flip_deadzone, the plan's own measure of when a sideways input
 *    is a side. MEASURED on the same trial: with any part at all counted, a steer straight at a wall or
 *    straight away from it has a part of the last digit's size along a wall it is square to, the side
 *    changes with that digit from tick to tick, and he is never clear. No new number.
 *  - Both are free and his steer has no such part (straight at the wall, straight away, or none): the
 *    shorter way.
 *  - THE TIE RULE: where the two ways are the same length (he stands dead in line between the body and the
 *    wall), the wall's push turned a quarter from x toward y, (x, y) to (-y, x): on the screen, where y
 *    grows down, the side clockwise of the push. The same in every replay.
 * Two ways nearer in length than WAY_TIE of the body's reach are the same length, and two ends nearer than
 * that are one spot: the rounding of the two ways' ends, far under any step of his.
 */
function sideOf(state: State, ctx: Ctx, s: Shove, tx: number, ty: number): Side {
  const r = state.rider;
  const { left, right } = bothWays(state, ctx, s.body, r.pos);
  const part = ctx.data.number('facing_flip_deadzone');
  // His steer as his step keeps it over the body (SOLID_INSIDE): a steer at the body's middle is no thumb.
  const steer = thumbOf(r, s.body);
  if (left === null || right === null) {
    if (left === null && right === null) return 0;
    const free: Side = left === null ? -1 : 1;
    // His thumb is on the shut side: the shove does not go against it, and there is no way with it.
    return (steer.x * tx + steer.y * ty) * free < -part ? 0 : free;
  }
  const lx = left.at.x - right.at.x;
  const ly = left.at.y - right.at.y;
  const line = Math.sqrt(lx * lx + ly * ly);
  // The two ways are one: from here on the wall stops nothing of the shove, and what it stopped on this
  // tick goes the side that way lies on. On the rim to a hair (standingWay) neither way has a length and
  // the way lies on no side: then the side that leads away from the body's middle, where the rim is a
  // hair off (rule 2: "the way that brings him clear soonest"). The other side's step along the wall ends
  // on the far rim, through the body: MEASURED before this line, Dec 9, 2026, at a long wall with a prop
  // down it, the middle a hand down the wall and the thumb held down: carried back under the body every
  // 24 ticks (tests/sim/rider/shove-round-clauses.test.ts, "on the rim to a hair").
  if (!(line > s.reach * WAY_TIE)) {
    const lies = left.far > 0 ? (left.at.x - r.pos.x) * tx + (left.at.y - r.pos.y) * ty : (r.pos.x - s.body.pos.x) * tx + (r.pos.y - s.body.pos.y) * ty;
    return lies < 0 ? -1 : 1;
  }
  const thumb = (steer.x * lx + steer.y * ly) / line;
  // How far the body's middle lies toward the left way's end along that line, from where he stands: a
  // thumb that points back under the body turns no shove (backUnder).
  const under = ((s.body.pos.x - r.pos.x) * lx + (s.body.pos.y - r.pos.y) * ly) / line;
  if (thumb > part && !backUnder(under, s.reach)) return 1;
  if (thumb < -part && !backUnder(-under, s.reach)) return -1;
  return right.far < left.far - s.reach * WAY_TIE ? -1 : 1;
}

/**
 * True where a thumb's side lies back under the body: along the wall that way he first comes nearer the
 * body's middle (`toward`: how far the middle lies that way along the wall, from where he stands). Such a
 * thumb turns no shove (SOLID_INSIDE): the shove goes the shorter way, as for a knight who does not steer
 * along the wall. Dead in line with the middle neither side lies under it, and the thumb is whole.
 * The manager's mail BUILD-23, Dec 3, 2026, 4:34 AM MT, point 2: "the thumb's sentence of addendum 008,
 * rule 2, gives way by that rule's own last line ...: a thumb that points back under the body does not
 * turn the shove." MEASURED before it, Dec 3, 2026 (a giant two of his radii from a Courtyard wall, the
 * knight under it, steering along the wall toward the body's middle and turning his steer as he passes
 * it): over the body on 1,200 ticks of 1,200, between 0.360 and 0.381 L from its middle; the shove
 * went his way, back under the body, from either side.
 * PICK (the manager's sentence does not say how near the line a middle is "under" his thumb): a middle
 * that lies his thumb's way along the wall's line by more than WAY_TIE of the body's reach, the same hair
 * by which sideOf tells two ways of one length. No new number. To undo: `return false`.
 * Where one side is shut nothing is changed: a thumb toward the shut side stops the shove while he steers
 * so (the lead's word of Dec 3, 2026, 4:29 AM MT on my question 1).
 */
function backUnder(toward: number, reach: number): boolean {
  return SOLID_INSIDE && toward > reach * WAY_TIE;
}

/** The shove's way for a standing knight at a place round each side of a body (standingWay). */
function bothWays(state: State, ctx: Ctx, body: Enemy, from: Vec): { left: ShoveWay | null; right: ShoveWay | null } {
  return { left: standingWay(state, ctx, body, from, 1), right: standingWay(state, ctx, body, from, -1) };
}

/**
 * Counts of the code, not numbers of the game: the root of the machine's own step of a number (how near
 * the rim a step that ends on it lands), and the root of that (how near two ways' lengths are the same).
 */
const WAY_HAIR = Math.sqrt(Number.EPSILON);
const WAY_TIE = Math.sqrt(WAY_HAIR);

/**
 * The way the shove alone takes a knight who stands at a place and does not steer, out from under a body:
 * the very steps of the rule above, tick by tick, with the bodies standing as they stand now, by the side
 * given wherever a wall stops a shove. Null where he is not brought clear: a tick moved him nothing (that
 * side is shut), or the ticks ran out. The state is left as it was, to the bit.
 */
function standingWay(state: State, ctx: Ctx, body: Enemy, from: Vec, forced: 1 | -1): ShoveWay | null {
  const r = state.rider;
  const reach = ctx.data.number('rider_body_radius_L') + body.radius;
  const kept = { px: r.pos.x, py: r.pos.y, qx: r.prev.x, qy: r.prev.y, vx: r.vel.x, vy: r.vel.y, sx: r.steer.x, sy: r.steer.y };
  r.pos.x = from.x;
  r.pos.y = from.y;
  r.vel.x = 0;
  r.vel.y = 0;
  r.steer.x = 0;
  r.steer.y = 0;
  // The longest way is round the whole body, at the plan's soft pace; twice that ends a loop.
  const most = (1 + 1) * Math.ceil((reach + reach) / (ctx.data.number('enemy_sep_push_L_s') * stepSeconds()));
  const way: ShoveWay = { x: 0, y: 0, at: { x: from.x, y: from.y }, far: 0 };
  let out: ShoveWay | null = null;
  for (let i = 0; i <= most; i++) {
    const dx = r.pos.x - body.pos.x;
    const dy = r.pos.y - body.pos.y;
    // Clear of it, or on its rim but for the rounding of the step that put him there.
    if (reach * reach - (dx * dx + dy * dy) <= reach * reach * WAY_HAIR) {
      way.at.x = r.pos.x;
      way.at.y = r.pos.y;
      out = way;
      break;
    }
    const wasX = r.pos.x;
    const wasY = r.pos.y;
    r.prev.x = wasX;
    r.prev.y = wasY;
    const shoves = shoveOff(state, ctx);
    const shoved = { x: r.pos.x, y: r.pos.y };
    holdBySolids(state, ctx);
    if (shoves.length > 0) roundBodies(state, ctx, shoves, shoved, forced);
    const made = Math.sqrt((r.pos.x - wasX) * (r.pos.x - wasX) + (r.pos.y - wasY) * (r.pos.y - wasY));
    if (!(made > roundingAt(r.pos))) break;
    if (i === 0) {
      way.x = (r.pos.x - wasX) / made;
      way.y = (r.pos.y - wasY) / made;
    }
    way.far += made;
  }
  r.pos.x = kept.px;
  r.pos.y = kept.py;
  r.prev.x = kept.qx;
  r.prev.y = kept.qy;
  r.vel.x = kept.vx;
  r.vel.y = kept.vy;
  r.steer.x = kept.sx;
  r.steer.y = kept.sy;
  return out;
}

/**
 * How near the ring's wall is a touch: the root of the machine's own step of a number, of the reach. The
 * wall puts him on its rim to the machine's last digit, to either side of it; a tick on which he rests
 * there is a tick of the touch.
 */
const RIM = Math.sqrt(Number.EPSILON);

/**
 * Contract 3 (R6; SOUND.md M008, M009, A031, B004): riderBumped on the first tick of a touch, at his place
 * as step 5 left it. He touches
 *  - 'small', 'heavy': a body that stands so against the mount (standOf: BALANCE-feel.md l.249, l.250) and
 *    whose circle his body's circle reaches, or is no farther off than one step of the mount along its
 *    flank leaves it (the third reading under);
 *  - 'boss': a solid body the same way (a giant, a boss, a lord: the bodies the soft shove puts him off);
 *  - 'ringWall': the wall of a locked ring, where his circle stands against it (holdInRing).
 * In the post-hit grace no body binds him (l.251) and none is a touch; the ring's wall is.
 * PICK (src/sim/contract/events.ts l.190, "the first tick of the knight's touch with a solid, the ring's
 * wall or a boss's body", names four values of `into` and no solid of the ground among them): a prop, a
 * pillar, a barrier and a map's wall tell nothing.
 * PICK (the same line does not say whether a second body touched while the first is still touched is a
 * first tick): the touch is by `into`. One event when he comes to touch any body of that word after a tick
 * with none of it, with the id of the first such body in the list's order; the ring's wall has no id. To
 * undo: keep the ids touched in place of the words.
 * PICK (the same line, "the first tick of the knight's touch", does not say how near a touch is): a body
 * is touched while the gap of the two circles is no more than a straight step of the mount along its flank
 * opens (the reach squared and the step squared: mountSpeed by the step's seconds, no number of mine). A
 * straight step from a rim ends off it, so he slides round a body a hair clear of it on every tick (MEASURED
 * Dec 3, 2026: with the bare reach, 0 events on 24 rides at a boss's middle; with the machine's own digit
 * for a rim, 1 to 5 a ride); that is one touch, not one a tick. To undo: the bare reach.
 * PICK (the same line says "the knight's touch" and not who came to whom; SOUND.md l.255 "The mount rides
 * through a group of small enemies", l.256 "The mount meets a heavy enemy head on", l.587 "the horse walks
 * into a boss", l.1586 "Each time the horse is stopped by the wall"): a touch is told when it begins while
 * he rides (his riding speed over nothing). A body that walks into a standing knight is a touch that
 * began, kept and not told; riding into it or off it then tells nothing. To undo: take `riding` out of the telling.
 */
function tellBumps(state: State, ctx: Ctx, riding: boolean): void {
  const r = state.rider;
  const own = ownOf(state);
  const body = ctx.data.number('rider_body_radius_L');
  const step = state.build.derived.mountSpeed * stepSeconds();
  const ids: Partial<Record<Bump, number>> = {};
  let any = false;
  if (state.enemies.length > 0 && !phasing(state)) {
    for (const e of state.enemies) {
      if (e.gone) continue;
      const stand = standOf(state, e);
      if (stand === 'none') continue;
      const into: Bump = stand === 'solid' ? 'boss' : stand;
      if (ids[into] !== undefined) continue;
      const dx = e.pos.x - r.pos.x;
      const dy = e.pos.y - r.pos.y;
      const reach = body + e.radius;
      if (dx * dx + dy * dy > reach * reach + step * step) continue;
      ids[into] = e.id;
      any = true;
    }
  }
  let wall = false;
  const fight = state.boss;
  if (fight !== null && fight.ring !== null && fight.ring.locked && fight.stage !== 'dead') {
    const dx = r.pos.x - fight.ring.x;
    const dy = r.pos.y - fight.ring.y;
    const most = Math.max(0, fight.ring.r - body) * (1 - RIM);
    wall = dx * dx + dy * dy >= most * most;
  }
  if (!any && !wall && own.bumped === undefined) return;
  const before = own.bumped;
  const now: Bump[] = [];
  for (const into of BUMPS) {
    const id = ids[into];
    if (into === 'ringWall' ? !wall : id === undefined) continue;
    now.push(into);
    if (!riding || (before !== undefined && before.includes(into))) continue;
    if (id === undefined) ctx.emit({ type: 'riderBumped', into });
    else ctx.emit({ type: 'riderBumped', into, id });
  }
  if (now.length > 0) own.bumped = now;
  else delete own.bumped;
}

/** W5: the rear hoof point behind his place as it stands, along the heading he keeps (afterStep). */
function layHoof(state: State, ctx: Ctx): void {
  const r = state.rider;
  const own = ownOf(state);
  const back = ctx.data.number('rider_rear_hoof_back_L');
  const hx = r.pos.x - own.dirX * back;
  const hy = r.pos.y - own.dirY * back;
  if (r.rearHoof === undefined) r.rearHoof = { x: hx, y: hy };
  else {
    r.rearHoof.x = hx;
    r.rearHoof.y = hy;
  }
}

/**
 * Step 5 while a carry stands (the contract's Rider.carry, OWED O885; game-plan/boss-cards/
 * LA7-gloaming-glade.md l.82: "he comes out of the far arch 0.25 s later, 1.0 L behind her"). The lead's
 * rulings of Dec 3, 2026, 10:33 PM MT: "(b) YES, while carried he stays at from for every other reader",
 * "(c) YES, the camera follows by its own rule, no new camera word".
 *  - In the wait his steering is taken in step 1 as ever and is not read here: he moves nowhere, and his
 *    heading, his riding speed, his velocity and his facing stand as they were at the ask. So nothing that
 *    riderMoved, riderTurned, riderBumped or stats.firstSteerTick tell of changes, and none is told.
 *  - On the first tick at or past `at` he stands at the place, and his last place is the same place: the
 *    swept test of step 10 and the drawing between two states read rider.prev, so no shape between the two
 *    ends is swept and no picture slides along the leap. The rear hoof point is laid behind the place and
 *    the key is taken off. From the next tick step 5 is whole again: he rides on at the pace he rode in, in
 *    the heading his input asks then.
 *  - No body shoves him in the wait, and none is asked at the place: one that stands over it shoves him as
 *    ever from the tick after, its touch turned until his safety ends.
 *    PICK (LA7-gloaming-glade.md l.84 asks of the exit point "any mark ... live or showing there" and names
 *    no body; the place lies "1.0 L behind her", l.82): the asker keeps the place clear of its own body. To
 *    undo: a body's circle asked in carryFree.
 *  - What he touched at the end of his last whole step (own.bumped) stands through the wait: the first
 *    whole step at the place tells what he rides into there against it, as after any other tick.
 * The view's centre is written by the camera as in every step 5, about where he stands on that tick.
 */
/** True of a step at rest: a way of no length (Rode). */
function atRest(step: Rode): boolean {
  return step.x === 0 && step.y === 0;
}

/**
 * THE LET-GO (the lead's ruling of Dec 6, 2026, 9:19 PM MT, read against game-plan/GAME-PLAN-systems.md
 * l.92, "Facing is the last direction ridden; he keeps it while standing still": "T IS THE WORKING RULE ...
 * At a let-go the way kept is the one he had rider_stop_s before his last sample; a tap from a standstill is
 * kept as built; no new number"). A thumb rolls as it lifts and a stick let go swings past its middle
 * (tests/sim/rider/lift-measure.test.ts), so his last samples are no way he meant.
 *
 * Called on a step with no steering, before anything of the step reads his heading. Where his last step was
 * steered, this is the let-go: his heading is the one of the step `back` steps before that last one. Where
 * he was at rest on that step, or had no such step (the run's first ride, the first ride after a carry), it
 * stays as built, the way of his last sample, so a tap turns him. The steps are his own steps 5, one sample
 * a step: a tick with no step 5 (the settling) is not counted.
 *
 * THE SIDE HIS PICTURE SHOWS GOES BACK WITH THE WAY (the lead's ruling of Dec 7, 2026, 3:58 AM MT, which says
 * kit/addenda/046 rule 5 whole; game-plan/BALANCE-feel.md l.263 and kit/addenda/036, rule 4, flip his picture
 * where the sideways input passes facing_flip_deadzone and say nothing of a let-go): "at the let-go his
 * picture is the one of the step looked back at, with any telling since laid over it; a side told that
 * stands rules after it, as now." So where he is turned back his picture is what it would show had his last
 * steps' steering shown no side: the side of the step looked back at, or the last side told on a step since
 * (a side told and taken away is the side he keeps: R102 (e)). One rule for a turn to the other side, for a
 * ride that had shown no side since he last stood (straight up or down) and for a side a telling left him.
 * Where the way is kept as built (a tap, the first ride after a carry) so is his picture.
 *
 * PICK (the ruling of Dec 6, 2026, 9:19 PM MT says "the way kept" and GAME-PLAN-systems.md l.92 names one
 * facing; the ruling does not say which way he comes to rest): the way kept is his heading whole, the
 * private pair, so rider.dir, his velocity through the stop and his rear hoof point stay one fact
 * (tests/sim/rider/dir.test.ts, (g)): he comes to rest along the way he keeps, and a reader of his velocity
 * and a reader of rider.dir never hear two ways. To undo: write rider.dir here and leave the pair.
 *
 * WHAT IT TELLS (addendum 067, rule 2, the second case: "the steering has ended, the let-go actually goes
 * back for a heading under 046, and a side was told on any kept step from the one supplying that heading
 * through the last step before the let-go, both ends included. Do not reach back even one step farther"):
 * true where it went back and a side was told on one of those steps; false where it kept the way as built
 * or none of them was told. The side it writes is the existing rules' as above; step 5 decides after it.
 */
function letGo(r: State['rider'], own: RiderOwn, back: number): boolean {
  const rode = own.rode;
  if (rode === undefined) return false;
  const last = rode[rode.length - 1]!;
  if (atRest(last)) return false;
  const at = rode.length - 1 - back;
  const then = rode[at];
  if (then === undefined || atRest(then)) return false;
  own.dirX = then.x;
  own.dirY = then.y;
  let side = then.f;
  let told = then.t !== undefined;
  for (let i = at + 1; i < rode.length; i++) {
    const t = rode[i]!.t;
    if (t === undefined) continue;
    side = t;
    told = true;
  }
  r.facing = side;
  return told;
}

/**
 * The let-go's memory, written at the end of a step 5, after his facing is final: this step joins his last
 * steps with the side his picture shows and the side told on it, the oldest past rider_stop_s + 1 goes, and
 * so does every step at rest with no ridden step before it (a step that is not there reads as one at rest:
 * letGo). Nothing is left of it once he has stood that long, but for the one step spared (addendum 067,
 * rule 4: "When the ordinary history expires, spare only the last step if told, as a step at rest with its
 * side and telling, not as travel. If cleared, do not keep this extra step"): the step just joined, where it
 * is at rest, was told a side and nothing stands before it. It is at rest, so the let-go looks back at
 * nothing through it (letGo), and it goes as every step at rest does once a step joins behind it: a ride
 * told nothing keeps what it ever kept.
 */
function remember(r: State['rider'], own: RiderOwn, steered: boolean, back: number): void {
  const rode = own.rode ?? [];
  const step: Rode = steered ? { x: own.dirX, y: own.dirY, f: r.facing } : { x: 0, y: 0, f: r.facing };
  if (r.faceTold !== undefined) step.t = r.faceTold;
  rode.push(step);
  const spared = (): boolean => rode.length === 1 && rode[0]!.t !== undefined;
  while (rode.length > 0 && (rode.length > back + 1 || (atRest(rode[0]!) && !spared()))) rode.shift();
  if (rode.length > 0) own.rode = rode;
  else delete own.rode;
}

/**
 * Addendum 067, rule 2, the first case ("a side was told on the preceding whole rider step, even if he has
 * stood still a long time"): true where his last whole step 5 was told a side. Read from the let-go's memory
 * before this step joins it: `remember` keeps that step for as long as it is the last. A step that is not
 * there was told nothing, so a save from before this memory gets no history (rule 5).
 */
function toldLast(own: RiderOwn): boolean {
  const rode = own.rode;
  // A memory that holds no step (no step 5 writes one: remember) reads as none: no history is invented.
  return rode !== undefined && rode[rode.length - 1]?.t !== undefined;
}

/**
 * The let-go's memory where a step 5 is not his own ride (a carry's step, a lord's finish): addendum 067,
 * rule 4, "During a carry, keep at most that same evidence of the last whole step and no journey to look
 * back across ... A finish does not restore a previous journey." His last whole step stays where it was told
 * a side, as a step at rest with its side and the telling (toldLast reads it on the first whole step after);
 * every other step goes, and where the last was told nothing the key goes, as before.
 */
function keepTold(own: RiderOwn): void {
  const rode = own.rode;
  if (rode === undefined) return;
  const last = rode[rode.length - 1];
  if (last === undefined || last.t === undefined) delete own.rode;
  else own.rode = [{ x: 0, y: 0, f: last.f, t: last.t }];
}

/**
 * A lord's death (row O3265 of the keeper's list; game-plan/ENEMIES-lords.md l.847, the Level clear: "Hold
 * through the visible six-pose death and ring release (`lord_death_s`, 3.0 s), then the `victory_settle_s`
 * pickup cue, before opening Victory (exact rules F4). The rider does not move during the finish."). The
 * contract tells it as the fight's stage 'dying' (src/sim/contract/types.ts, BossStage: "'dying' runs for
 * lord_death_s after victory locks, with damage stopped"), a stage a lord alone has. After it the ring breaks
 * and the level settles, where no step 5 runs.
 */
function lordDying(state: State): boolean {
  return state.boss !== null && state.boss.stage === 'dying';
}

/**
 * Step 5 through a lord's death: the rider does not move (lordDying). His steering is taken in step 1 as ever
 * and is not read here. He stands at once, where the killing hit found him: his riding speed and his velocity
 * are nothing, his prev is his pos, and that he stopped is told once (riderMoved, as where his speed runs out).
 * PICK (ENEMIES-lords.md l.847 says "does not move" and names no time for the stop): at once, and not over
 * rider_stop_s, in which he would ride on for some ticks of the finish. To undo: let the stop of step 5 run by
 * a steer read as nothing here.
 * PICK (ENEMIES-lords.md l.847 does not say whether he turns): he turns no way: his way forward (rider.dir),
 * the side his picture shows and a told side stand as the hit found them, and the let-go looks back at nothing
 * across the finish, as across a carry. To undo: take the facing's lines of step 5 in here.
 * Addendum 067, rule 4 ("Do not turn him in a carry or a lord's finish. A finish does not restore a previous
 * journey"): of his memory only that his last whole step was told a side is kept across it (keepTold).
 * The camera goes on by its own rule.
 */
function finishStep(state: State, ctx: Ctx): void {
  const r = state.rider;
  const own = ownOf(state);
  const wasRiding = own.speedUnits > 0;
  own.speedUnits = 0;
  keepTold(own);
  r.vel.x = 0;
  r.vel.y = 0;
  r.prev.x = r.pos.x;
  r.prev.y = r.pos.y;
  afterStep(state, ctx, false, wasRiding, r.facing);
  camera(state, ctx);
}

/**
 * No minus zero is left in the rider's velocity (row O3224 of the keeper's list; the bodies' plainZeros,
 * src/sim/enemies/index.ts, says the same of a body). Step 5 makes one where a direction below zero meets a
 * speed of nothing (every knight who rode left or up and stands), and where a body or a solid takes his whole
 * step (a velocity below zero times a share of nothing). The state's hash reads a minus zero as zero
 * (src/sim/contract/hash.ts, rule 4), but the text of a save holds it as a plain zero, and a reader that takes
 * atan2 of his velocity reads the sign of a zero (src/core/math.ts): the state would not come back from that
 * text as it went. Adding a zero makes a minus zero a plain one and leaves every other number as it is.
 * It is laid once, where the velocity of the step is final; nothing of the step before it reads otherwise
 * than it did. To undo: drop the call in step 5 and the `+ 0` of `steer`.
 */
function plainVel(r: State['rider']): void {
  r.vel.x += 0;
  r.vel.y += 0;
}

function carriedStep(state: State, ctx: Ctx): void {
  const r = state.rider;
  const carry = r.carry!;
  if (state.clock.tick >= carry.at) {
    r.pos.x = carry.to.x;
    r.pos.y = carry.to.y;
    delete r.carry;
    layHoof(state, ctx);
  }
  r.prev.x = r.pos.x;
  r.prev.y = r.pos.y;
  camera(state, ctx);
}

/**
 * The end of step 5, after his place and his facing are final (Contract 3): stats.firstSteerTick (G3),
 * rider.rearHoof (W5) and the events riderMoved, riderTurned and riderBumped (R6), each on the change only.
 */
function afterStep(state: State, ctx: Ctx, steered: boolean, wasRiding: boolean, faced: 1 | -1): void {
  const r = state.rider;
  const own = ownOf(state);
  // G3 (SCREENS-run.md l.907): the tick of the first steering that moved the knight.
  if (state.stats.firstSteerTick === NO_TICK && steered && (r.pos.x !== r.prev.x || r.pos.y !== r.prev.y)) {
    state.stats.firstSteerTick = state.clock.tick;
  }
  // W5 (BALANCE-build.md l.149: "Lay a trail under the rear hoof point"): behind him along his heading, which
  // he keeps while he stands, by the setting of its own (kit/addenda/013-the-rear-hoof-point.md, rule 1: "The
  // rear hoof point lies `rider_rear_hoof_back_L` behind the knight's place, along his heading"). His body's
  // circle (rider_body_radius_L) is not read for it: neither moves the other.
  layHoof(state, ctx);
  // R6 (SOUND.md M004: "Input begins after the mount stood still"; M005: "the mount stops in 0.06 s and the
  // knight stands still"). PICK (src/sim/contract/events.ts l.186, "the knight started or stopped moving",
  // does not say whether he moves by his input or by his speed): by his riding speed, which rises from
  // nothing on the first tick of an input and is nothing again rider_stop_s after its last. A shove moves
  // him and is no riding; a wall that holds him does not stop it. To undo: `steered` in place of the speed.
  const riding = own.speedUnits > 0;
  if (riding !== wasRiding) ctx.emit({ type: 'riderMoved', moving: riding });
  if (r.facing !== faced) ctx.emit({ type: 'riderTurned', facing: r.facing });
  tellBumps(state, ctx, riding);
}

/**
 * The switch of the start's safety (kit/addenda/042-no-hurt-before-the-first-steer.md, rule 1, l.24: "At a
 * level's start the knight takes no hurt from the level's first step until the first step on which the
 * input carries a move that is not zero, or until `teach_ride_caption_s` seconds of the level's own steps
 * are out, whichever comes first"; rule 8, l.31: "The rule is named once in the rider's code and turned off
 * by one line, with its test turned to match"). On: a knight who has not steered on the level's first step
 * is safe (startSafety). Off: no safety is ever started, and every hit is met as before the addendum. To
 * undo: false here, and tests/sim/rider/start-safe.test.ts turned to match (tests/sim/field/loop.test.ts
 * reads the switch and needs no hand). It is read by startSafety alone.
 */
export const START_SAFE = true;

/**
 * The level's first step of the world's clock. A count of the code, not a number of the game: makeState
 * lays the clock at nought and the loop's step 2 adds one before any step of a module (src/sim/loop/sim.ts,
 * worldTick), so the first step 5 of a level is at this tick.
 */
const LEVEL_FIRST_TICK = 1;

/**
 * The start's safety (addendum 042), kept at the top of step 5: where it begins and where it is over. While
 * the key `startSafe` of his own part stands, `land` turns every hit away.
 *  - It begins on the level's first step, there alone, for a knight whose steer of that step is nought
 *    (rule 2, l.25: "The window opens with the level's first step and never again in that level: not after
 *    a rise, not after Pause, not after a hand or a chest (which keep their own `overlay_safety_s`). A level
 *    begun anew ... is a new level and has its window": a level is one state, made anew by its start). A
 *    knight who steers on the first step never has it (rule 7, l.30: "A ride whose input moves on its first
 *    step ends the window on that step and is the ride it was").
 *  - It is over on the first step whose steer is not nought (rule 1: "A move is a move of the stick, the
 *    keys, the finger or the controller; a press that is no move ... does not end the window": every way of
 *    playing reaches the rules as the input `steer`, src/sim/contract/inputs.ts) or on the step at which
 *    teach_ride_caption_s is out, whichever is first. The time is read as the ride's lesson reads it
 *    (src/ui/binders/teach_captions.ts, lessonNow: while the world's tick is under its count of ticks), so
 *    the words `Hold to ride` and the safety end on one step. The world's tick stands under a pause, a hand
 *    and a prompt, so their steps are not of the time ("of the level's own steps").
 *  - Nothing is shown for it (rule 5, l.28): no event is sent and no field of the contract is written.
 * PICK (kit/addenda/042-no-hurt-before-the-first-steer.md l.24, rule 1, "until the first step on which the
 * input carries a move": it does not say whether the hit of that very step may land): it may. Step 5 is
 * before step 10 in the loop, and the safety is over at step 5 of that step; so too the hit of the step at
 * which the time is out. To undo: end it at the top of the next step 5 instead.
 * PICK (kit/addenda/042-no-hurt-before-the-first-steer.md l.25, rule 2, "opens with the level's first step":
 * it names no memory of it): the key is laid by the first step 5 and not by `init`, and it is in the state
 * only while the safety stands. So a ride whose knight steers on the first step holds no new key at any
 * tick and is the same ride as before, to the bit; a state saved under the safety is taken up under it; and
 * a fixture that calls `hurt` or step 10 with no step 5 of the first tick before it meets the hits as
 * before. To undo: lay it in `init`.
 */
function startSafety(state: State, ctx: Ctx, own: RiderOwn): void {
  const tick = state.clock.tick;
  if (START_SAFE && tick === LEVEL_FIRST_TICK) own.startSafe = true;
  if (own.startSafe === undefined) return;
  const steer = state.rider.steer;
  if (steer.x !== 0 || steer.y !== 0 || tick >= ctx.ticks(ctx.data.number('teach_ride_caption_s'))) delete own.startSafe;
}

/**
 * The clocks a hit starts, rider-wide (ENEMIES-behaviours.md l.27; BALANCE.md l.933, l.934): the safety
 * after a hit, a lord's grace in its place for a lord's hit, the grace of his motion with it, and the
 * touch's interval for a touch. Started by a hit that landed and by one the shield turned into 0 (land).
 */
function startClocks(state: State, ctx: Ctx, hit: RiderHit, lord: boolean): void {
  const rider = state.rider;
  const tick = state.clock.tick;
  rider.safetyUntil = tick + ctx.ticks(ctx.data.number(lord ? 'lord_hit_grace_s' : 'safety_after_hit_s'));
  // The post-hit grace of his motion runs as long as the safety this hit started (BALANCE-feel.md l.251).
  ownOf(state).graceUntil = rider.safetyUntil;
  if (hit.contact) rider.contactUntil = tick + ctx.ticks(ctx.data.number('contact_damage_interval_s'));
}

/** Land one hit through the safety windows, the model's way, the armour, its floor and the Crushing cap. */
function land(state: State, ctx: Ctx, hit: RiderHit, kind: HitKind): RiderHitResult {
  followMaxHp(state);
  const rider = state.rider;
  const tick = state.clock.tick;
  const own = ownOf(state);
  const count = own.kinds[kind];
  // Nothing hurts a fallen rider, a rider under a prompt or a rider whose run is over or cleared.
  if (rider.hp <= 0 || state.run.phase !== 'live' || state.clock.held === 'cleared') return { landed: false, taken: 0, waived: false };
  count.met += 1;
  // A blocked hit, invulnerability or grace returns zero before armour (BALANCE-build.md l.41).
  // Ruling O13: two rider-wide timers. safetyUntil turns away every hit; contactUntil turns away a body's touch.
  // Addendum 042 (startSafety; kit/addenda/042-no-hurt-before-the-first-steer.md, rule 3, l.26: "No loss of
  // health, no status laid on him and no knock that a hit would give. It does not start
  // `safety_after_hit_s`"; rule 4, l.27: "the bodies do not let him through ... A foe's strike still plays,
  // still spends its cooldown and still shows its mark"): the start's safety turns away every hit as
  // safetyUntil does, here and nowhere else. No timer is started by it (so no grace of his motion either), no
  // shot is spent on him, the model's way draws nothing and the weapons' shield is not asked.
  // PICK (kit/addenda/042-no-hurt-before-the-first-steer.md l.26, rule 3: it does not say how such a hit is
  // counted): as one a safety of today turns away, met and turned. To undo: return above the count of `met`.
  if (own.startSafe === true || tick < rider.safetyUntil || (hit.contact && tick < rider.contactUntil)) {
    count.turned += 1;
    return { landed: false, taken: 0, waived: false };
  }
  // Ruling O10: the riders' "model's way". Only with the switch on is the stream drawn at all.
  // PICK (the ruling names the switch, not the place of the draw): one draw for each hit the timers would
  // let land; a waived hit takes no health and starts no timer, as in game-plan/model/balance_model.py
  // l.513 and l.596 (`rng.random() > dodge` before `take`).
  if (state.meta.start.modelWay && ctx.stream(MODEL_WAY_STREAM).next() < ctx.data.number(DODGE_SETTING[kind])) {
    count.waived += 1;
    return { landed: false, taken: 0, waived: true };
  }
  // Contract 3 (H12; ENEMIES-lords.md l.34: "`lord_hit_grace_s` = 0.75 s after a hit prevents another
  // damaging source from landing immediately"): a lord's landed hit holds him safe for lord_hit_grace_s in
  // place of safety_after_hit_s. A lord is a body of form 'boss' with hpClass 'Lord' (modules.ts, takeHits).
  const by = hit.from >= 0 ? enemyById(state, hit.from) : undefined;
  const lord = by !== undefined && by.form === 'boss' && by.hpClass === 'Lord';
  // Revision 1 of the contract: weapons.block(state, ctx, hit) is asked here (the lead's mail of
  // Dec 2, 2026, 6:44 PM MT; BALANCE-weapons.md l.573, BALANCE-build.md l.39). Nothing is spent above it:
  // no health, no timer, no count of a landed hit, no event; and a hit the timers or the model's way turned
  // away never reaches it, so a charge is spent only on a hit that would take health.
  // A HIT IT TURNS IS A LANDED HIT OF 0 (the lead's ruling of Dec 10, 2026, 11:02 AM MT, row O2720, on
  // ENEMIES-behaviours.md l.27, BALANCE.md l.933 and l.934, BALANCE-weapons.md l.572: "a hit that the shield
  // turns into 0 is a landed hit of 0 and starts safety_after_hit_s and contact_damage_interval_s,
  // rider-wide, as the hit it stopped would have. Nothing else moves"): it starts the timers below as the
  // hit would have, a lord's grace for a lord's hit, and returns the contract's word `blocked` (the ruling of
  // 9:50 AM MT that day; modules.ts, RiderHitResult.blocked). No health, no count of a landed hit, no
  // riderHit event and no flinch go with it (revision 1; the lead's ct61 of that day).
  // PICK (game-plan/BALANCE-feel.md l.251: "during post-hit grace (`safety_after_hit_s` = 0.50 s, or
  // `lord_hit_grace_s` = 0.75 s), the knight phases freely through enemy bodies so he can always escape a
  // surround"; the ruling names the two clocks and not the grace of his motion): the grace runs as long as
  // the safety the turned hit started, as with a landed hit: the plan times the grace by that safety and
  // names no second clock, and a knight held safe in a surround is the knight of l.251. To undo: the one
  // line of `graceUntil` in startClocks goes behind `!blocked`.
  if (ctx.modules.weapons.block?.(state, ctx, hit)) {
    startClocks(state, ctx, hit, lord);
    return { landed: false, taken: 0, waived: false, blocked: true };
  }
  // BALANCE-build.md l.41: after_armour = max(raw x armour_floor_share, raw - armour); a Crushing attack
  // gives min(after_armour, max_HP x crushing_cap_share).
  let taken = Math.max(hit.raw * ctx.data.number('armour_floor_share'), hit.raw - state.build.derived.armour);
  if (hit.class === 'Crushing') taken = Math.min(taken, rider.maxHp * ctx.data.number('crushing_cap_share'));
  if (taken < 0) taken = 0;
  // Death is decided by the hit (ruling O11). Health is kept fractional and never shown under zero.
  // Contract 3 (R11): with the start's keptAlive the hit lands, is counted and is sent as it is, and his
  // health does not fall under KEPT_ALIVE_HP by it (health already under it is not raised).
  const least = state.meta.start.keptAlive === true ? Math.min(rider.hp, KEPT_ALIVE_HP) : 0;
  rider.hp = Math.max(least, rider.hp - taken);
  startClocks(state, ctx, hit, lord);
  count.landed += 1;
  state.stats.hitsTaken += 1;
  const lost = state.stats.lostByMinute;
  while (lost.length <= state.clock.minute) lost.push(0);
  lost[state.clock.minute]! += taken;
  // O199 (src/sim/contract/events.ts at riderHit, modules.ts at RiderHit.pos; BALANCE-feel.md l.252, his
  // flinch is "away from the attacker"): the place the hit came from is sent on where its maker named one,
  // a pair of the event's own; with none the key is left out. It is read here for nothing else.
  if (hit.pos === undefined) ctx.emit({ type: 'riderHit', class: hit.class, raw: hit.raw, taken, attack: hit.attack, from: hit.from });
  else ctx.emit({ type: 'riderHit', class: hit.class, raw: hit.raw, taken, attack: hit.attack, from: hit.from, pos: { x: hit.pos.x, y: hit.pos.y } });
  return { landed: true, taken, waived: false };
}

/** The count of gate ticks an answer to the revive prompt is refused for, laid when the prompt opens. */
function promptGuard(state: State, ctx: Ctx): number {
  // PICK (game-plan/GAME-PLAN-exact-rules.md l.123, H3: "with fresh input guard"): the plan names no guard
  // of its own for the revive prompt; the guard of a hand, card_input_delay_s, is used
  // (game-plan/STORES.md l.637: "the input guard of the card hands applies, so a press meant for the fight
  // starts nothing"). The kit says the same and goes before the plan: kit/addenda/037-level-up-is-a-moment.md,
  // rule 10, "it is the rules' guard of the hand, of a chest's decisions and of the revive prompt, and a
  // longer value would hold all three".
  // PICK (game-plan/GAME-PLAN-settings.md l.58, the player's row "Card input delay", whose choices go down
  // to nothing; l.18, "Every setting takes effect immediately without restarting a run"): no line says what
  // the prompt's guard is where the player set the hand's under the data's number, and no addendum does
  // (rule 10 above speaks of a longer value alone). The greater of the two is taken,
  // the lead's working pick (his rf72 of Dec 11, 2026; the keeper's row O3164): a longer row is
  // the longer guard at his fall too, and a shorter one, or none, never lets the press of the fight spend
  // or throw away a charge (l.637). The player's number is read by the contract's one reader of it. To
  // undo: return the ticks of `chosen` alone (the row rules), or of `least` alone (the row is the hand's).
  const least = ctx.data.number('card_input_delay_s');
  const chosen = optionNumber(state, ctx.data, 'cardInputDelayS');
  return ctx.ticks(Math.max(least, chosen));
}

/**
 * The ring's wall (game-plan/ENEMIES-bosses.md l.84: "Ours is a solid wall. Riding into it stops the horse
 * against it ...; the rider slides along it"; touching it hurts nothing). While the ring is locked and the
 * fight is on, his centre stays within the ring's radius less rider_body_radius_L of its centre (BALANCE-feel.md
 * l.191: the body radius is the one "used for solid wall ... collision"; the lead's ruling of 7:14 PM MT and
 * the boss module's line of 7:24 PM MT). A step that passes the wall is put back on it along the line from
 * the ring's centre, and the outward part of his velocity is taken out: the part along the wall stays whole
 * (BALANCE-feel.md l.330), so he slides. Straight into the wall nothing is left and he stands against it.
 * PICK (ENEMIES-bosses.md l.84 does not say when the wall goes): it holds while the fight's stage is not
 * 'dead'; the boss module marks the kill so, and the wall is gone with it.
 */
function holdInRing(state: State, ctx: Ctx): boolean {
  const fight = state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage === 'dead') return false;
  const r = state.rider;
  const ring = fight.ring;
  const most = Math.max(0, ring.r - ctx.data.number('rider_body_radius_L'));
  const dx = r.pos.x - ring.x;
  const dy = r.pos.y - ring.y;
  const out = Math.sqrt(dx * dx + dy * dy);
  // PICK (ENEMIES-bosses.md l.84 and BALANCE-feel.md l.191 give the wall its place and not the side a centre
  // exactly on it falls on): he is inside. Nothing is put back, no bump is told and his speed is left whole on
  // that step; the next step past the wall is held. The sweep of this builder's record found no test that
  // holds the side. To undo: `<` here.
  if (out <= most || out === 0) return false;
  const nx = dx / out;
  const ny = dy / out;
  r.pos.x = ring.x + nx * most;
  r.pos.y = ring.y + ny * most;
  const outward = r.vel.x * nx + r.vel.y * ny;
  // PICK (ENEMIES-bosses.md l.84 stops him against the wall and gives no speed for the one step a ring locks
  // or slides over him while he rides in): only the outward part is taken; a speed toward the ring's middle
  // stays whole. The sweep's survivor H06. To undo: the part along the line to the middle taken whichever
  // way it points.
  if (outward > 0) {
    r.vel.x -= outward * nx;
    r.vel.y -= outward * ny;
  }
  return true;
}

/**
 * The solids near a place of his, in id order (CONTRACT 2). Where the field has the call, by its solidsNear:
 * a pure function of the level's seed and the place, so he meets every solid wherever the view stands.
 * Where it has none (a stub), by the state's list as it stands (solidsOf), which is empty until a field
 * fills it. Either way a solid that a lord's ring cleared is not among them (kit/addenda/009-a-lords-ring.md,
 * rule 2): the field's solidsNear gives none such, and the contract's solidsOf leaves them out (Contract 3).
 */
function solidsAbout(state: State, ctx: Ctx, x: number, y: number): readonly Solid[] {
  const near = ctx.modules.field.solidsNear?.(state, ctx, { x, y }, ctx.data.number('rider_body_radius_L')) ?? solidsOf(state);
  // Contract 3 (S1; types.ts, Barrier): a barrier that was raised over him he passes until he is once
  // clear of it. The field notes him in its `passing` and takes him out; he only reads it.
  const edge = heldByBounds(state);
  return near.some((s) => passed(s) || (edge && ofMapEdge(s))) ? near.filter((s) => !passed(s) && !(edge && ofMapEdge(s))) : near;
}

/**
 * The walls' seam (the contract's words of Dec 3, 2026, 10:48 PM MT, point 3: "A reader holds a body by the
 * solid OR by the bounds, never by both"): on a walled map the field lays each wall as a solid of class
 * 'wall', and later each gate as one of class 'gate', with its inner face on the bound's line.
 * PICK (B's to choose by those words; taken by the lead, 10:51 PM MT: "THE KNIGHT STAYS HELD BY THE BOUNDS
 * ALONE (step 5, freeAt and the way out leave the classes wall and gate out of his solids), so nothing of
 * his hold moves and no stored ride of his"): where the level has bounds, a solid of those two classes is
 * none of his solids: holdInWalls, freeAt's and the camera's reading of state.field.bounds hold him as
 * before the walls were laid, and no touch of a wall is counted twice. To undo: `ofMapEdge` answers false,
 * and holdInWalls and the bounds' part of freeAt go.
 * On a level with no bounds the map has no wall, so a solid of class 'wall' there is no edge of the map
 * and holds him as any solid does: only a test lays one today (tests/sim/enemies/sand-ridges.test.ts, the
 * plug of a doorway between two walls, read by his way out), and the field's own wall where a test takes
 * the bounds from the state (tests/sim/rider/bounds.test.ts).
 */
function heldByBounds(state: State): boolean {
  return state.field.bounds !== undefined && state.field.bounds !== null;
}

/** True for a solid that is the map's own edge: a wall or a gate (the contract's classes, types.ts SolidClass). */
function ofMapEdge(s: Solid): boolean {
  return s.class === 'wall' || s.class === 'gate';
}

/**
 * The tangent slide off a solid of the field (BALANCE-feel.md l.330: "smooth circle-vs-shape tangent sliding
 * (rider_body_radius_L = 0.36 L). Riding diagonally into a pillar or wall preserves the full tangential
 * velocity component so the mount glides past without snagging"). A step that ends inside a solid is put
 * straight out of it, and the part of his velocity into the solid is taken out: the part along its edge
 * stays whole. Straight into it nothing is left and he stands against it. The solids in id order.
 * It runs on every tick, the hit grace too: the grace "skips enemy bodies only, never terrain walls, solid
 * props, or Sand Ridges" (l.251). True when a solid moved him. Each solid he lies in puts him out of itself
 * in its turn, so the way out of one may leave him in another, where two touch (holdBySolids asks).
 */
function slideOffSolids(state: State, ctx: Ctx): boolean {
  const r = state.rider;
  const body = ctx.data.number('rider_body_radius_L');
  let touched = false;
  for (const s of solidsAbout(state, ctx, r.pos.x, r.pos.y)) {
    // Only a step that ends inside it: a body that stands on its edge is left as it is.
    if (!(solidGap(s.shape, r.pos.x, r.pos.y, body) < 0)) continue;
    const t = solidTouch(s.shape, r.pos.x, r.pos.y, body);
    if (t === null) continue;
    r.pos.x = t.x;
    r.pos.y = t.y;
    const into = r.vel.x * t.nx + r.vel.y * t.ny;
    if (into < 0) {
      r.vel.x -= into * t.nx;
      r.vel.y -= into * t.ny;
    }
    touched = true;
  }
  return touched;
}

/**
 * The least and the most a circle's centre may be along one way of the map (state.field.bounds, Contract 3
 * S3: the walls' inner faces; BALANCE-feel.md l.304, l.306: the Walled Courtyard's square, the Bridge's two
 * walls); no bound on a side with no wall. Ground narrower than the circle holds it on its middle line.
 */
function wallSpan(lo: number | null, hi: number | null, body: number): { lo: number; hi: number } {
  const least = lo === null ? -Infinity : lo + body;
  const most = hi === null ? Infinity : hi - body;
  if (least > most) return { lo: (lo! + hi!) / 2, hi: (lo! + hi!) / 2 };
  return { lo: least, hi: most };
}

/**
 * The map's walls (BALANCE-feel.md l.304: "interior walls ... around player start (0, 0)"; l.307: the gates
 * are "solid to the knight"; l.330: "Riding diagonally into a pillar or wall preserves the full tangential
 * velocity component"). A step that ends through a wall is put back on it, square to the wall, and the
 * part of his velocity into the wall is taken out: the part along it stays whole. In a corner both walls
 * hold him. It runs on every tick, the hit grace too (l.251: "never terrain walls"). True when a wall moved
 * him.
 */
function holdInWalls(state: State, ctx: Ctx): boolean {
  const ground = state.field.bounds;
  if (ground === undefined) return false;
  const r = state.rider;
  const body = ctx.data.number('rider_body_radius_L');
  const sx = wallSpan(ground.x0, ground.x1, body);
  const sy = wallSpan(ground.y0, ground.y1, body);
  let moved = false;
  if (r.pos.x < sx.lo || r.pos.x > sx.hi) {
    const side = r.pos.x < sx.lo ? -1 : 1;
    r.pos.x = side < 0 ? sx.lo : sx.hi;
    if (r.vel.x * side > 0) r.vel.x = 0;
    moved = true;
  }
  if (r.pos.y < sy.lo || r.pos.y > sy.hi) {
    const side = r.pos.y < sy.lo ? -1 : 1;
    r.pos.y = side < 0 ? sy.lo : sy.hi;
    if (r.vel.y * side > 0) r.vel.y = 0;
    moved = true;
  }
  return moved;
}

/** What is solid of the ground: the field's solids, then the map's walls. How many of the two moved him. */
function holdByGround(state: State, ctx: Ctx): number {
  return (slideOffSolids(state, ctx) ? 1 : 0) + (holdInWalls(state, ctx) ? 1 : 0);
}

/**
 * True when his body's circle at a place is clear of every solid near it, of the map's walls and of the
 * ring's wall. A place he
 * was put on a solid's edge or on the wall stands on it but for the rounding of the sums that put him there:
 * that much is let through (the machine's own step of a number, on the size of the places summed).
 */
function freeAt(state: State, ctx: Ctx, x: number, y: number): boolean {
  const body = ctx.data.number('rider_body_radius_L');
  const rounding = (size: number): number => Number.EPSILON * (1 + size) * (1 + size);
  const far = Math.abs(x) + Math.abs(y);
  for (const s of solidsAbout(state, ctx, x, y)) {
    if (solidGap(s.shape, x, y, body) < -rounding(far + s.shape.r + body)) return false;
  }
  const ground = state.field.bounds;
  if (ground !== undefined) {
    const sx = wallSpan(ground.x0, ground.x1, body);
    const sy = wallSpan(ground.y0, ground.y1, body);
    const slack = rounding(far + body);
    if (x < sx.lo - slack || x > sx.hi + slack || y < sy.lo - slack || y > sy.hi + slack) return false;
  }
  const fight = state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage === 'dead') return true;
  const dx = x - fight.ring.x;
  const dy = y - fight.ring.y;
  return Math.sqrt(dx * dx + dy * dy) <= Math.max(0, fight.ring.r - body) + rounding(far + fight.ring.r);
}

/**
 * The end of his step against what is solid to him: the solids of the field, the map's walls, then the
 * ring's wall. The solids stay when a ring forms (BALANCE-feel.md l.326), so the two can hold him at once,
 * in the corner between a solid and the wall. Where the wall's hold puts him into a solid, and the solid's
 * way out puts him back through the wall, he is in that corner: he stands where he stood at the tick's
 * start, with no speed, which is free of both. He is not pinned: a step away from both is held by neither.
 * PICK 46 (the plan does not say which of two solid things gives way: BALANCE-feel.md l.326, l.330;
 * ENEMIES-bosses.md l.84): where he stood at the tick's start is itself not free (a ring that locked or
 * slid over him), the wall's hold stands, as it does over a body's shove (pick 41).
 * The same corner between a solid and a wall of the map: by the plan none is there, since no solid stands
 * nearer to a map wall than prop_min_gap_L (l.324), which is wider than he is, and the walls of a corner
 * of the map hold him together, each square to itself. Where a field breaks that, and a solid's way out
 * and then a wall's hold leave him in the solid, the corner's rule above holds here too.
 * The same corner between two solids that touch (a timed solid raised against a prop; a walled map's
 * solids): on the Open Field none is there (l.324). Each solid puts him straight out of itself in its turn,
 * and the way out of the second can leave him in the first (MEASURED before this rule: up to 0.0075 L in,
 * tests/sim/rider/corner.test.ts), or in one that had not held him. Where any moved him and he is not free
 * after it, the corner's rule holds here too: he stands where he stood at the tick's start, with no speed.
 * PICK (BALANCE-feel.md l.330 gives the slide off one shape, "smooth circle-vs-shape tangent sliding", and
 * no rule for the corner of two): the corner's rule above, as for a solid and the ring's wall, and no
 * search for the corner's own point; he comes to rest within a stride of it and rides out of it freely. To
 * undo: `ground <= 1` for `ground === 0` in the line that asks freeAt.
 */
function holdBySolids(state: State, ctx: Ctx): void {
  const r = state.rider;
  const ground = holdByGround(state, ctx);
  if (!holdInRing(state, ctx)) {
    // The ring's wall did not move him: he is inside it. Where a solid or a wall moved him he is asked
    // again: the way out of one may have put him into another that had let him be (two solids that touch).
    if (ground === 0 || freeAt(state, ctx, r.pos.x, r.pos.y)) return;
  } else {
    // The wall's hold left him clear of the solids and the map's walls.
    if (holdByGround(state, ctx) === 0) return;
    // Their way out left him inside the wall.
    if (!holdInRing(state, ctx)) return;
  }
  if (!freeAt(state, ctx, r.prev.x, r.prev.y)) return;
  r.pos.x = r.prev.x;
  r.pos.y = r.prev.y;
  r.vel.x = 0;
  r.vel.y = 0;
}

/**
 * The rider as he is built: the contract's two optional calls of his (shoveWay, R12; rise, item 7 of
 * CONTRACT 3) are here.
 */
export const rider: RiderModule & Required<Pick<RiderModule, 'shoveWay' | 'rise' | 'wayOut' | 'tellWayOut' | 'carryFree' | 'carry'>> = {
  wayOut,
  tellWayOut,
  // O158, the seventh clause: the knight at a take-up from the store (./resumed.ts).
  resumed(state) {
    restoreRider(state);
    const own = ownOf(state);
    const overlay = state.run.overlay;
    // A saved fall can reopen on Rise or on the reward behind it. Keep
    // speed and heading, but don't let a fresh stick release look back
    // through the decision to a turn made before death.
    if (overlay && (overlay.kind === 'revive' || own.riseTick === state.clock.tick)) keepTold(own);
  },

  /**
   * The door that moves the knight, the asking (OWED O885; LA7-gloaming-glade.md l.84, "The check is made
   * again at the moment the knight rides into the near arch"). The lead's ruling of Dec 3, 2026, 10:34 PM
   * MT: "THE DOOR READS NO MARK. carryFree answers only what is the riders own: he is at zero health, or a
   * carry stands; to is not a free place for his body ..., or lies outside a locked ring. THE ROLE tests
   * the marks itself". A free place is one step 5 would not move him from (freeAt: the field's solids, the
   * map's walls and the locked ring, by his body with no pad), so he stands where he was asked to; the
   * lead's ruling of 10:48 PM MT: "the door's free place is YOUR freeAt" (the field's freePlace is not it:
   * it adds the field's pad and names no wall of the map). A place that is no number is no place. Pure: it
   * writes nothing and draws no random number.
   */
  carryFree(state, ctx, ask) {
    const r = state.rider;
    if (r.hp <= 0 || r.carry !== undefined) return false;
    if (!Number.isFinite(ask.to.x) || !Number.isFinite(ask.to.y)) return false;
    return freeAt(state, ctx, ask.to.x, ask.to.y);
  },

  /**
   * The door that moves the knight, the ask: where carryFree is true the key is laid (the ask whole, with
   * points of its own, and the place he stands on) and his safety is raised to the ask's (the lead's
   * ruling (a) of 10:33 PM MT: "nothing can hurt him through the 0.25 s in the arch (the cards 0.4 s grace
   * begins when he comes out)"): one timer turns every hit away, a mark's, a shot's and a body's touch
   * (land), and a longer safety that stands is not cut. The post-hit phasing through bodies
   * (BALANCE-feel.md l.251) is the grace after a hit and is not started by a carry. No event is told (the
   * lead's ruling of 10:39 PM MT). Where carryFree is false nothing is written.
   */
  carry(state, ctx, ask) {
    if (!rider.carryFree(state, ctx, ask)) return false;
    const r = state.rider;
    r.carry = { to: { x: ask.to.x, y: ask.to.y }, at: ask.at, safeUntil: ask.safeUntil, by: ask.by, source: ask.source, from: { x: r.pos.x, y: r.pos.y } };
    r.safetyUntil = Math.max(r.safetyUntil, ask.safeUntil);
    return true;
  },
  /**
   * The shove's way for a knight who does not steer (addendum 008, rule 3: the boss's way-out check reads it
   * as ctx.modules.rider.shoveWay?.(...) and copies nothing). From a place where his circle lies over the
   * body: straight out of it on open ground; along the wall or the solid where one stops the shove, on the
   * side that is clear soonest (sideOf, with its tie rule); null where neither side is free. Not over the
   * body: no way, the place itself. It reads the state and leaves it as it was, and it does not hang on
   * SHOVE_GOES_ROUND: with the switch off it is the way he rides out along the wall.
   */
  shoveWay(state, ctx, body, from = state.rider.pos) {
    const reach = ctx.data.number('rider_body_radius_L') + body.radius;
    const dx = from.x - body.pos.x;
    const dy = from.y - body.pos.y;
    if (dx * dx + dy * dy >= reach * reach) return { x: 0, y: 0, at: { x: from.x, y: from.y }, far: 0 };
    const { left, right } = bothWays(state, ctx, body, from);
    if (left === null || right === null) return left ?? right;
    return right.far < left.far - reach * WAY_TIE ? right : left;
  },

  /** At tick 0: the rider's start. A run starts at rest at the field's centre, facing right (SYS l.92). */
  init(state, ctx) {
    const r = state.rider;
    r.pos = { x: 0, y: 0 };
    r.prev = { x: 0, y: 0 };
    r.vel = { x: 0, y: 0 };
    r.facing = 1;
    r.steer = { x: 0, y: 0 };
    r.safetyUntil = 0;
    r.contactUntil = 0;
    // A carry does not outlast the start (OWED O885).
    delete r.carry;
    // STORES.md l.184: "The run save carries extra_try_used from day one, false when the Ride starts."
    state.run.extraTryUsed = false;
    state.stats.rises = 0;
    // The start's ranks reach the rider through build.derived, which the weapons module makes from the
    // start's permanent ranks in its own init, after this one (MODULE_NAMES). PICK (src/sim/contract/README.md,
    // "rider.maxHp follows maxHp"): the rider does not work the stat order a second time; he starts on the
    // derived stats as they stand and follows them from the first tick on (followMaxHp), so a start with
    // Health ranks rides at full health of the larger pool.
    r.maxHp = state.build.derived.maxHp;
    r.hp = r.maxHp;
    // The single purchase Revive gives revive_charges; a new save owns none (exact-rules G1; LR21).
    r.reviveLeft = state.meta.start.purchases.revive ? ctx.data.number('revive_charges') : 0;
    const zero = (): KindCount => ({ met: 0, turned: 0, waived: 0, landed: 0 });
    const own: RiderOwn = { speedUnits: 0, dirX: 1, dirY: 0, riseTick: -1, graceUntil: 0, kinds: { contact: zero(), tell: zero(), boss: zero(), lord: zero() },
      cam: { fx: 0, fy: 0, zoom: ZOOM_NONE, onX: 0, onY: 0, zoomFrom: ZOOM_NONE, zoomTo: ZOOM_NONE, onXFrom: 0, onXTo: 0, onYFrom: 0, onYTo: 0, easeAt: 0, ax: 0, ay: 0 },
    };
    // Rider.dir (the contract's word): the direction a run starts with, the private pair's own.
    r.dir = { x: own.dirX, y: own.dirY };
    // THE FIELD'S ZOOM (kit/addenda/031; field-zoom.ts): the level starts at the field's start value, the
    // contract's fieldZoomStart: the row the ride gave, else the setting, else 1.00. makeState has laid the
    // view of tick 0 at it (zoom, and w and h the window's sides times it), so that no reader of the first
    // tick (the spawning, the far removal) sees a rectangle of 1.00; the camera's own part starts from the
    // same value here. A start of 1.00 keeps no key.
    const startZoom = fieldZoomStart(state.meta.start, ctx.data);
    if (startZoom < ZOOM_NONE) {
      own.cam.field = startZoom;
      own.cam.zoom = startZoom;
      own.cam.zoomFrom = startZoom;
      own.cam.zoomTo = startZoom;
    }
    r.own = own as unknown as State['rider']['own'];
    // The run starts with the knight at his rest place in the window (BALANCE-feel.md l.172).
    const base = state.view.base;
    const rest = restOffset(ctx, base, state.view.w, state.view.h);
    own.cam.fx = r.pos.x + rest.x;
    own.cam.fy = r.pos.y + rest.y;
    state.view.x = own.cam.fx;
    state.view.y = own.cam.fy;
    // On a walled map the rectangle is held at the map's edge from the first tick (l.175). The field's init
    // comes after this one (MODULE_NAMES) and state.field.bounds is not yet written: at this one place the
    // bounds are asked of the field's object, which gives what its init will write.
    const ground = state.field.bounds
      ?? (ctx.modules.field as { bounds?: (state: State, ctx: Ctx) => Bounds | null }).bounds?.(state, ctx) ?? null;
    if (ground !== null) {
      state.view.x = heldAtEdge(ctx, state.view.x, state.view.w, ground.x0, ground.x1);
      state.view.y = heldAtEdge(ctx, state.view.y, state.view.h, ground.y0, ground.y1, hudFoot(state) * state.view.zoom);
    }
  },

  /** Step 1: the steering of this tick, on the grid of STEER_GRID. */
  steer(state, _ctx, input) {
    // `+ 0` (row O3224): a tilt between a half below zero and zero rounds to a minus zero, and a stick told
    // as one stays one; the stick is stored as a plain zero (plainVel says why none is kept).
    const clamp = (v: number) => Math.max(-STEER_GRID, Math.min(STEER_GRID, Math.round(v))) + 0;
    state.rider.steer.x = clamp(input.x);
    state.rider.steer.y = clamp(input.y);
  },

  /** Step 5: steering to speed and facing; rider.prev, rider.pos and the view's centre. */
  move(state, ctx) {
    followMaxHp(state);
    const r = state.rider;
    const own = ownOf(state);
    // Addendum 042: the start's safety begins and is over here, before anything of this step can hurt him.
    startSafety(state, ctx, own);
    // Contract 3 (R5, R10; SOUND.md R028): the revive's own safety is over, on the first tick at or past it.
    // The run that ended first has no step 5, and so no event.
    if (r.reviveSafetyUntil !== 0 && state.clock.tick >= r.reviveSafetyUntil) {
      r.reviveSafetyUntil = 0;
      ctx.emit({ type: 'auraEnded' });
    }
    // The door that moves the knight: while a carry stands the step is the carry's alone.
    if (r.carry !== undefined) {
      // PICK (the lead's ruling of Dec 6, 2026, 9:19 PM MT, and GAME-PLAN-systems.md l.92 say nothing of a
      // carry): the let-go looks back at nothing across a carry: a carried step is no ride of his, so the
      // first ride after one is kept as built, as a run's first is. To undo: drop this line.
      // Addendum 067, rule 4: only that his last whole step was told a side is kept, and no journey.
      keepTold(own);
      carriedStep(state, ctx);
      return;
    }
    // The finish of a lord's fight: through his death the step is the finish's alone (finishStep).
    if (lordDying(state)) {
      finishStep(state, ctx);
      return;
    }
    const wasRiding = own.speedUnits > 0;
    const faced = r.facing;
    // Addendum 067, rule 2: whether aim was present on his last whole step, read before this step joins the
    // memory, and whether this step's let-go looked back over a told step (letGo).
    const aimed = toldLast(own);
    let since = false;
    const tx = r.steer.x / STEER_GRID;
    const ty = r.steer.y / STEER_GRID;
    const len = hypot(tx, ty);
    const accelTicks = ctx.ticks(ctx.data.number('rider_accel_s'));
    const stopTicks = ctx.ticks(ctx.data.number('rider_stop_s'));
    // With no input he stands still (SYS l.91). The heading turns at once (rider_turn_instant, FEEL l.263).
    if (len > 0) {
      own.dirX = tx / len;
      own.dirY = ty / len;
    } else {
      // Where this is the step he lets go, he keeps the way he had rider_stop_s before his last sample,
      // and his picture the side it showed then (letGo).
      since = letGo(r, own, stopTicks);
    }
    // THE FACING AS A DIRECTION (the lead's ruling of Dec 5, 2026, 10:10 PM MT; GAME-PLAN-systems.md l.92;
    // src/sim/contract/types.ts, Rider.dir): the state tells the last direction ridden, of length 1, as
    // rider.dir. It is the private pair, written here and at the start alone: kept at a standstill (the pair
    // moves only where he steers, and once more on the step he lets go: letGo) and through a carry (the
    // carry's step returns above). The weapons and the scene read rider.dir; no reader reads the pair.
    r.dir.x = own.dirX;
    r.dir.y = own.dirY;
    const fullUnits = accelTicks * stopTicks;
    const target = speedShareOfTilt(ctx, Math.min(1, len)) * fullUnits;
    if (own.speedUnits < target) own.speedUnits = Math.min(target, own.speedUnits + stopTicks);
    else if (own.speedUnits > target) own.speedUnits = Math.max(target, own.speedUnits - accelTicks);
    // BALANCE-build.md l.39: the mount's speed after its cap, then the input's share.
    // Contract 3 (H5): a slow patch over his centre leaves him its share of that speed (./words.ts).
    const speed = fullUnits > 0 ? state.build.derived.mountSpeed * (own.speedUnits / fullUnits) * slowShare(state.hazards, r.pos, (h) => clippedAt(state, h, r.pos.x, r.pos.y)) : 0;
    r.vel.x = own.dirX * speed;
    r.vel.y = own.dirY * speed;
    // In the post-hit grace no enemy body slows or turns him (BALANCE-feel.md l.251).
    // The bodies through which his step is taken whole (SOLID_INSIDE: neither side of the shove is free).
    const whole = speed > 0 && state.enemies.length > 0 && !phasing(state) ? throughBodies(state, ctx) : NO_BODIES;
    r.prev.x = r.pos.x;
    r.prev.y = r.pos.y;
    const dt = stepSeconds();
    r.pos.x += r.vel.x * dt;
    r.pos.y += r.vel.y * dt;
    // The soft shove off a solid body; in the post-hit grace no enemy body moves him (BALANCE-feel.md l.251).
    if (SHOVE_GOES_ROUND && state.enemies.length > 0 && !phasing(state)) {
      // His own step is held first, so that a body shoves him from where he really stands: a step through
      // the wall, taken back onto it after the shove, would else slip him under a body the shove never met.
      holdBySolids(state, ctx);
      if (SOLID_INSIDE) offTheMiddles(state, ctx, whole);
      const shoves = shoveOff(state, ctx, whole);
      const shoved = { x: r.pos.x, y: r.pos.y };
      holdBySolids(state, ctx);
      // The part of a shove that this hold took back goes round the body, along the wall.
      if (shoves.length > 0) roundBodies(state, ctx, shoves, shoved, 0);
    } else {
      if (state.enemies.length > 0 && !phasing(state)) shoveOff(state, ctx, whole);
      // What is solid to him holds him last, so no shove ends inside a solid or through the wall.
      holdBySolids(state, ctx);
    }
    // His velocity of this step is final here: no minus zero is left in it (row O3224).
    plainVel(r);
    // The picture flips left or right only when the sideways input passes facing_flip_deadzone; else he
    // keeps the last facing ridden, also standing still (FEEL l.263; SYS l.92).
    const flip = ctx.data.number('facing_flip_deadzone');
    if (tx > flip) r.facing = 1;
    else if (tx < -flip) r.facing = -1;
    else if (r.faceTold === undefined && (aimed || since)) {
      // WHERE AIM ENDS (addendum 067, O4492; rule 1: "With no side told, sideways steering past
      // `facing_flip_deadzone` still wins as now"; rule 3: "In either case take the side of the heading as this
      // step leaves it (`rider.dir`), if the absolute value of its horizontal component is strictly greater
      // than `facing_flip_deadzone`. Otherwise leave the side as the existing rules give it. If both cases
      // hold, decide once"). His picture then shows where his next forward attack goes, and an aim he let go
      // of does not come back at the let-go. One side is written, his own; the event is afterStep's, on a
      // change from the side this step found. A ride that is told nothing never comes here.
      if (r.dir.x > flip) r.facing = 1;
      else if (r.dir.x < -flip) r.facing = -1;
    }
    // R102 (the contract's Rider.faceTold, R101; SYS l.93, D4: "the mouse or right stick sets the facing for
    // forward weapons only ... When the right stick is let go, facing follows the riding direction again"):
    // where the player tells a side, that side is his facing, riding or standing, whichever way he rides;
    // rider.facing stays the one facing every reader reads (the weapons, his picture, his way out of a body
    // whose middle is his own). His place, his heading and his rear hoof point are the ride's alone. While a
    // carry stands this step is not run and his facing stands as at the ask (carriedStep).
    // PICK (SYS l.93 says "follows the riding direction again" and not what he faces where he rides no way
    // sideways then): with the told side taken away he keeps the side he has until his sideways input next
    // passes facing_flip_deadzone, as l.92 has it of a rider who stands. To undo: turn him to his heading's
    // side on the tick the key goes. TURNED IN PART by addendum 067 (above): on the first whole step with
    // none told he takes his heading's side where it has one; the pick stands where his heading is straight
    // up or down or inside the dead zone.
    if (r.faceTold !== undefined) r.facing = r.faceTold;
    remember(r, own, len > 0, stopTicks);
    afterStep(state, ctx, len > 0, wasRiding, faced);
    // The logical camera rectangle of the rules (BALANCE-feel.md l.398 to l.404) is the rectangle really
    // shown, in the field and at a ring: the field camera of l.172 to l.175 runs here (the manager's ruling
    // of Dec 2, 2026, 8:40 PM MT). The shake alone is the drawing's.
    camera(state, ctx);
  },

  /**
   * The camera's step of a tick of the settling, where no step 5 runs (the loop's settleTick calls it before
   * field.settle): the way back from the last ring goes on. It writes the view, the rider's own camera
   * state and his prev: it moves no body, reads no input and draws no random number.
   *
   * HE STANDS IN THE SETTLING, AND HIS prev IS HIS pos (the lead's word of Dec 4, 2026, 12:23 AM MT, on the
   * scene's finding: over the 72 ticks after the Clear of replays/la1-1-none-seed-0.json rider.pos stood
   * and rider.prev stayed a stride off, so a drawing between the two states slid him a stride and back on
   * every tick). No step 5 runs here, so nothing else would lay it. The tick of the Clear itself is a tick
   * of his, with its stride; from the first tick after it prev equals pos.
   * STATED: rider.prev is in the state's hash, so the checkpoint `end` of a ride that ends by a Clear moves
   * by this, and no checkpoint before it: no step before the first tick of the settling reads or writes
   * anything here, and the settling makes no checkpoint of its own but the end's.
   * PICK (the word is "a body that does not move has prev equal to pos" and names no speed; the camera's
   * words above: "his last velocity stands in the state"): rider.vel is left as it stood. To undo: lay it
   * at 0 here; the camera's lead in the settling is 0 already and reads no velocity.
   */
  settleCamera(state, ctx) {
    const r = state.rider;
    r.prev.x = r.pos.x;
    r.prev.y = r.pos.y;
    camera(state, ctx, false);
  },

  /**
   * Step 10: of the live hazards and the bodies with `contact` that touch him on this tick, the one of the
   * highest damage class is tried first, then an attack before a body, then the older (the manager's mail
   * BUILD-26, Dec 3, 2026, 5:55 AM MT, point 5; game-plan/ENEMIES-behaviours.md l.27: "At the same instant,
   * apply the highest eligible damage class, then attack before body on a tie, then the older attack or
   * earlier arrival; never stack"). The first that lands starts the safety, which turns the rest away, so
   * no two stack. A class is as high as its damage in the data (classSetting: BALANCE.md l.83 to l.86), so
   * no order of the four words is typed here.
   * PICK (ENEMIES-behaviours.md l.27 says "eligible" and not of what): a hit is eligible where the two
   * timers and its own words (`again`, `group`) let it land. One that the shield blocks or the model's way
   * waives takes no health and starts no safety, as before this rev, and the next in the order is tried.
   * To undo: leave the loop of the strikes after the first that `land` took past the timers.
   * PICK (the same line, "the older attack or earlier arrival", does not say older by what): the hazard
   * earlier in state.hazards and the body earlier in state.enemies, the order each was made in, as before
   * this rev. To undo: a memory of the tick each body's touch began, and the earlier of them first.
   */
  takeHits(state, ctx) {
    followMaxHp(state);
    const r = state.rider;
    if (r.hp <= 0 || state.run.phase !== 'live') return;
    const radius = ctx.data.number('rider_hurt_radius_L');
    // Contract 3 (H2 to H5): a hazard's `effect`, `again` and `group` (./words.ts). His memories of them
    // are in his own part only while they hold something.
    const own = ownOf(state);
    const words: WordsOwn = own.words ?? {};
    const now = state.clock.tick;
    wordsBegin(words, state.hazards, now);
    const touched: string[] = [];
    // What touches him on this tick, the hazards in the list's order and the bodies after them.
    let strikes: Strike[] | null = null;
    const hazards = state.hazards;
    for (let at = 0; at < hazards.length; at++) {
      const h = hazards[at]!;
      // (Spent by its phase, or seen and hurting no more: Hazard.seen, the contract's one reading; spend
      // and isSpent of ./words.ts.)
      if (isSpent(h) || !hurts(h)) continue;
      // A mark of a cast whose one hit has landed is spent from its first tick, in its tell too.
      if (ofSpentGroup(words, h)) {
        spend(h);
        continue;
      }
      if (h.phase !== 'live') continue;
      if (!shapeTouchesRider(h.shape, r.prev, r.pos, radius)) continue;
      // The walls' clip (Hazard.clip; game-plan/ENEMIES-elites.md l.20, l.188, l.390, l.479; the lead's
      // order of Dec 3, 2026, 5:31 PM MT): it does not hurt at a place whose line of no width from the
      // shape's centre to his ground pivot is cut by a wall. The one reading is the contract's.
      if (h.clip !== undefined && clippedAt(state, h, r.pos.x, r.pos.y)) continue;
      // ROW O2842: the strike of a body held on this tick is passed over, and not spent (heldStrike).
      if (heldStrike(state, h, now)) continue;
      const clock = overlapClock(h);
      if (clock !== null) touched.push(clock);
      (strikes ??= []).push({ height: ctx.data.number(classSetting(h.class)), hazard: h, at, body: null });
    }
    for (const e of state.enemies) {
      // (A helper its boss holds harmless is passed over: Enemy.harmlessUntil, the contract's one reading
      // harmlessAt of sent.ts; OWED O297, boss-cards/LA3-blighted-mire.md l.141, "harmless while moving".
      // The touch alone, by the contract's pick: Enemy.contact is not written, and a hazard it laid is
      // walked above as any other.)
      if (!e.contact || e.gone || harmlessAt(e, now)) continue;
      const dx = e.pos.x - r.pos.x;
      const dy = e.pos.y - r.pos.y;
      const reach = e.radius + radius;
      if (dx * dx + dy * dy > reach * reach) continue;
      (strikes ??= []).push({ height: ctx.data.number(classSetting(e.contactClass)), hazard: null, at: 0, body: e });
    }
    if (strikes !== null) {
      // The sort keeps the order of equals (the language since ES2019; the build targets ES2022): an attack
      // before a body, the older first.
      if (strikes.length > 1) strikes.sort((a, b) => b.height - a.height);
      for (const s of strikes) {
        const h = s.hazard;
        if (h === null) {
          const e = s.body!;
          // A body of the wave's strikes with the land's factor on (waveDamageMult); a boss's body without.
          // O199: the place of the body whose touch it was.
          land(state, ctx, { class: e.contactClass, raw: classDamage(state, ctx, e.contactClass, e.owner), attack: 'contact', from: e.id, contact: true, pos: { x: e.pos.x, y: e.pos.y } }, 'contact');
        } else if (h.phase === 'live' && !isSpent(h) && mayLand(words, h)) {
          // (Its own words let it land: its clock of `again` has run, and no hit of its cast landed on
          // this tick before it. One they hold back is not met by his timers and is not counted.)
          const given = h.raw ?? h.own['raw']; // Revision 1 of the contract: Hazard.raw first, the older own.raw after.
          // A raw its maker gave is whole; one the rider reads for a wave's hazard takes the land's factor.
          // O199: a mark's or a shot's hit comes from hitPlace of its shape, the contract's one reading, at his
          // place on the tick it lands.
          const raw = typeof given === 'number' ? given : classDamage(state, ctx, h.class, h.owner);
          const result = land(state, ctx, { class: h.class, raw, attack: h.attack, from: h.ownerId, contact: false, pos: hitPlace(h.shape, r.pos.x, r.pos.y) }, kindOf(state, false, h.ownerId, h.owner));
          // A hit the shield turned is the landed hit of 0 (the lead's rulings of Dec 10, 2026, 9:53 AM MT,
          // row O2717: "a shot of one hit that the Iron Bulwark blocks is spent as on a landed hit
          // (ENEMIES-behaviours.md l.246: stopped at first wall or rider impact ...) ... a blocked hit is the
          // casts one Hit: the marks of its cast after it are spent as on a landed hit" (l.257: "The fan
          // deals one Hit maximum to the rider, not one per ray"); and of 11:02 AM MT, row O2720): the
          // hazard's own words run by it as by a hit that landed.
          if (result.landed || result.blocked === true) {
            // A shot is spent by its first landed hit; a pool stays. One its maker laid to be seen to its
            // end is spent by the word and keeps its phase and its place in the list (spend, ./words.ts).
            if (h.once) spend(h);
            wordsLanded(words, hazards, h, now);
            // The marks of its cast after it in the list are spent on this tick, in their tell too, as
            // they were when the list was walked once.
            for (let i = s.at + 1; i < hazards.length; i++) {
              const o = hazards[i]!;
              if (!isSpent(o) && hurts(o) && ofSpentGroup(words, o)) spend(o);
            }
          }
        }
        if (r.hp <= 0) break;
      }
    }
    wordsEnd(words, touched);
    if (Object.keys(words).length > 0) own.words = words;
    else delete own.words;
  },

  /**
   * Step 11: regeneration, after the tick's damage and healing; never more than the missing health.
   * R110 (the manager's BUILD-57 point 2 (b), ruled in Brandon's place: "IN F3'S WAIT THE KNIGHT'S HEALTH
   * DOES NOT MEND BY TIME, from the end of F3's strike until the tick he stands inside. Nothing else of his
   * changes"): on a tick the contract's isRegenHeld is true (the fight carries the lords' presence
   * `regenHeld`) what mends by time alone mends nothing. His maximum health is followed as ever, and a heal
   * that is no time's (`heal`: a food, a relic's) is paid as before.
   */
  regen(state, _ctx) {
    followMaxHp(state);
    const r = state.rider;
    if (r.hp <= 0 || r.hp >= r.maxHp) return;
    if (isRegenHeld(state)) return;
    const perTick = state.build.derived.regenPerS * stepSeconds();
    if (perTick > 0) r.hp = Math.min(r.maxHp, r.hp + perTick);
  },

  /** Step 12: at zero health the revive prompt if a charge is left, else the death moment. */
  death(state, ctx) {
    const r = state.rider;
    if (r.hp > 0 || state.run.phase !== 'live' || state.run.overlay !== null) return;
    // A carry ends with him (OWED O885): he falls, and rises, where he stands.
    delete r.carry;
    if (r.reviveLeft > 0) {
      // Exact-rules G1: freeze and show Rise again or Fall. Nothing is settled and no gold is taken.
      state.run.overlay = { kind: 'revive', inputFrom: state.run.gateTick + promptGuard(state, ctx) };
      ctx.emit({ type: 'revivePrompt' });
      ctx.checkpoint('revivePrompt');
      return;
    }
    ctx.modules.field.endRun(state, ctx, 'death');
  },

  /** Step 0: an answer to the revive prompt. Back, Cancel and every other input choose nothing (G1). */
  overlayInput(state, ctx, input: InputEvent) {
    const overlay = state.run.overlay;
    if (!overlay || overlay.kind !== 'revive') return;
    if (input.type !== 'prompt' || input.prompt !== 'revive') return;
    if (input.tick < overlay.inputFrom) return;
    state.run.overlay = null;
    if (!input.rise) {
      ctx.checkpoint('reviveChoice');
      ctx.modules.field.endRun(state, ctx, 'death');
      return;
    }
    // Exact-rules G2: the rise. One routine that takes its source (STORES.md l.184); the prompt's is the
    // Revive's charge, the showcase's only one.
    rider.rise(state, ctx, 'revive');
    ctx.checkpoint('reviveChoice');
  },

  /**
   * The rise (game-plan/GAME-PLAN-exact-rules.md G2), the one routine that raises the knight, by its source
   * (game-plan/STORES.md l.184: "The code that raises the knight is one routine that takes its source";
   * l.621: the extra try's rise is "exactly the Revive's own"). The Revive's rise spends one bought charge;
   * the extra try's spends none and sets the run's extra_try_used (l.620, l.631: "Revives left counts
   * bought charges only"). Either is counted as a rise of the run (l.624, l.631: a rise by the try "counts
   * as a use" for the Unbroken Oath). Everything else is the same for both.
   * Called on a knight at zero health with no prompt open: the prompt's answer closes the prompt and calls
   * it; the extra try's offer (version 1.1) will call it the same way. The routine refuses nothing: "once
   * a run" (l.620) is the offer's check (l.623), as the lead ruled on Dec 3, 2026, 12:43 AM MT.
   */
  rise(state, ctx, source) {
    const r = state.rider;
    followMaxHp(state);
    if (source === 'revive') r.reviveLeft -= 1;
    else state.run.extraTryUsed = true;
    state.stats.rises += 1;
    r.hp = r.maxHp * ctx.data.number('revive_health');
    // Every enemy shot in flight and every tell or mark is cleared; a pool keeps its life and cannot hurt
    // him during the safety.
    // PICK (game-plan/GAME-PLAN-exact-rules.md l.95, G2, "Clear every enemy projectile in flight and all
    // active tells or marks", says nothing of a strike that is seen to its end; the lead's row of
    // Dec 6, 2026, 4:06 PM MT names the hit alone): a `once` hazard its maker laid to be seen to its end is
    // cleared with the others, by its phase, hurting or spent by the word: a rise is no hit of it. To undo:
    // `&& h.seen === undefined` on the live ones here, and the rider's safety covers what stays.
    // ROW O3361 (the keeper's list; the lead's word rf122 of Dec 12, 2026, 9:09 PM MT: "A live pool that
    // grazes once and is taken off the field at a rise is A FAULT ... a live thing whose mark is lingering
    // ground is kept; one still in its tell is cleared as now"): G2's "existing pools keep their remaining
    // lives and are harmless to the rider during `revive_safety_s`" and game-plan/ENEMIES-bosses.md l.196,
    // "Lingering pools, clouds and caltrop patches stay but cannot hurt during the safety window", name no
    // making of a pool. A pool that lands once (the contract's types.ts at 'patch': "a patch that lands
    // once (`once` true: a pool, a bile)") is `once` as a shot in flight is, and went with the shots. It is
    // told from a shot by its maker's own word of its footprint, the mark of the family of lingering ground
    // (markFamilyOf, 'patch'), and it lies on to its own end. Its one hit is the rider's to turn away while
    // the safety stands (land(), below): a hit turned away spends no hazard, so the pool can graze him once
    // after it, as G2's "before it can harm again" says. Held by tests/sim/rider/rise-pool-ride.test.ts.
    for (const h of state.hazards) {
      if (h.phase === 'tell') h.phase = 'spent';
      else if (h.phase === 'live' && h.once && !isLingeringGround(h)) h.phase = 'spent';
    }
    // Near enemies are pushed back (exact-rules G2, "reduced by the push rules in BALANCE-build.md ...
    // limited to legal space"). Revision 1 of the contract: the push is the enemies module's, which reduces
    // it by the rules of each body's class and pose and leaves it for the body's owner to apply.
    // The rider moves no body: where a module holds no push (the call is optional in the contract), none
    // is pushed.
    ctx.modules.enemies.push?.(state, ctx, { x: r.pos.x, y: r.pos.y }, ctx.data.number('revive_push_radius_l'), ctx.data.number('revive_push_distance_l'));
    // Revision 1 of the contract: the boss rests after a Rise again (exact-rules J10; revive_boss_rest_s).
    ctx.modules.boss.rest?.(state, ctx, ctx.data.number('revive_boss_rest_s'));
    // The safety starts with live play, after any pending card or touched chest (G2): the loop then calls
    // rewardsClosed. It is also set here, so that it stands whichever way the gate closes.
    ownOf(state).riseTick = state.clock.tick;
    // The prompt closes before worldTick increments the clock. The first
    // hit check is next tick, and the safety and aura ends are exclusive.
    const until = state.clock.tick + 1 + ctx.ticks(ctx.data.number('revive_safety_s'));
    r.safetyUntil = Math.max(r.safetyUntil, until);
    // Contract 3 (R5; SCREENS-run.md l.1128, l.1147): the revive's own safety, for the golden aura.
    r.reviveSafetyUntil = until;
    // The event carries its source (CONTRACT 3, item 7).
    ctx.emit({ type: 'revived', source });
  },

  /** For the enemies and the boss: a hit that is no hazard and no contact of step 10. */
  hurt(state, ctx, hit) {
    return land(state, ctx, hit, kindOf(state, hit.contact, hit.from, null));
  },

  /**
   * For the cards and the chests, where a grant lands (the lead's ruling of Dec 8, 2026, 10:28 AM MT, on
   * BALANCE-build.md l.40, which names no time: "at the rise, so at the pick; the guard stays on every
   * gate"): his most follows the build now, and his health rises by the rise. Before it the most followed
   * only from his doors of the world's tick, so a hand that stood after a pick of Troll's Heart showed the
   * old most for as long as it stood, and a Heal picked from it gave the old most's share.
   * It tells no event and draws no number. The grant is the one place a rank is taken (the cards' `place`:
   * a hand's pick and a chest's rank both go through cards.grant); a recipe moves no relic's rank
   * (src/sim/weapons/recipes.ts, makeRecipe), and the start's ranks stand before the first tick (init).
   */
  follow(state, _ctx) {
    followMaxHp(state);
  },

  /** For the field and the cards: heal by an amount; none at zero health or under (ruling O11). */
  heal(state, ctx, amount, source) {
    followMaxHp(state);
    const r = state.rider;
    if (r.hp <= 0 || amount <= 0) return 0;
    const healed = Math.min(amount, r.maxHp - r.hp);
    if (healed <= 0) return 0;
    r.hp += healed;
    ctx.emit({ type: 'riderHealed', amount: healed, source });
    return healed;
  },

  /**
   * For the loop: the reward overlays have closed and live play goes on. One new overlay_safety_s
   * (exact-rules D8, J24; LR60); after a Rise again the longer revive_safety_s. The loop does not call this
   * after Pause, so Pause gives none.
   */
  rewardsClosed(state, ctx) {
    const r = state.rider;
    const own = ownOf(state);
    // No world tick runs under an overlay, so a rise whose prompt (and any reward after it) has just closed
    // carries this tick.
    const risen = own.riseTick === state.clock.tick;
    const seconds = risen ? ctx.data.number('revive_safety_s') : ctx.data.number('overlay_safety_s');
    // Contract 3 (R5): the revive's own safety is moved as safetyUntil is: it starts with live play (G2).
    own.riseTick = -1;
    // J24: the reward gate closes before worldTick increments the clock.
    // The first protected hit check is on the next tick, and the end is exclusive.
    const until = state.clock.tick + 1 + ctx.ticks(seconds);
    if (risen) r.reviveSafetyUntil = until;
    r.safetyUntil = Math.max(r.safetyUntil, until);
  },
};
