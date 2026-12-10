// The bed's watch of a ring fight in a whole run on the real modules (the lead's job of Dec 2, 2026,
// 8:36 PM MT): the camera at the ring (work/CAMERA.md; game-plan/BALANCE-feel.md l.132 to l.149) and the push
// that meets the ring's wall (game-plan/BALANCE-build.md l.112; ENEMIES-bosses.md l.84). It reads the state
// after each call and writes nothing into it. No number of the game is typed here.
import { hypot } from '../../../src/core/math';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { ZOOM_NONE, firstHit, sharedStatus, solidsOf, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { SimData, State } from '../../../src/sim/contract/index';

export interface RingFacts {
  /** The camera: the world ticks watched, from the ease's end while a fight stands with its ring. */
  watched: number;
  /** The radius of the ring watched last, as the state holds it. */
  ringR: number;
  /** The least and the most zoom in the watched ticks. */
  zoomLeast: number;
  zoomMost: number;
  /** How far the whole outer ring lies inside the HUD-clear rectangle on its tightest side, at its least; under the rounding it is cut. */
  slackLeast: number;
  slackTick: number;
  /** The watched ticks in which the outer ring was cut by more than the rounding, and the first of them. */
  cutTicks: number;
  firstCut: string;
  /**
   * The drawn ring (kit/addenda/007-a-ring-and-the-solids.md, rule 6): the watched ticks in which the fight
   * carried a shown spot of its own (shownSpot), which is then the ring the lines above measure. Nothing where
   * the fight carries none: the ring is then the wall after the lock and round the knight before it, as before.
   */
  shownTicks: number;
  /** The locks seen, and the largest gap on a lock's own tick between the ring as drawn and the locked wall (rule 9's fourth measure). */
  locks: number;
  gapAtLock: number;
  /** After the lock: the watched ticks in which the drawn ring stood off the locked wall (it glides to it), and the longest run of them. */
  glideTicks: number;
  glideLongest: number;
  /**
   * After the lock: the watched ticks in which the wall's own outer ring was cut, by how much at the most, and
   * the first of them. Where no shown spot is carried, or it rests on the wall, this is the count above. It is
   * counted apart and never taken off the count above: a wall cut while the drawn ring glides to it is here.
   */
  wallCutTicks: number;
  wallCutMost: number;
  firstWallCut: string;
  /** Of those: the ticks in which the drawn ring rested on the wall (so the cut is no glide's). */
  wallCutAtRest: number;
  /**
   * Of those: the ticks in which the wall was cut by more than the gap left on that tick between the drawn
   * ring and the wall, and the most it was cut past that gap. The lead's bound of Dec 3, 2026, 2:28 AM MT:
   * "The wall may be cut only in the ticks while the shown spot is off the locked centre, and by no more
   * than the gap left at that tick".
   */
  wallCutPastGap: number;
  wallCutPastGapMost: number;
  /** After the lock, the ease's ticks among them: the ticks in which that gap was larger than on the tick before (a lag that grows). */
  gapGrewTicks: number;
  firstGapGrew: string;
  /**
   * The stand of the HUD-clear rectangle on the ring as drawn, in the watched ticks
   * (kit/addenda/019-a-standard-ring-held-at-the-cap.md, rules 1 to 3). `above` is how much ground the
   * rectangle shows above the ring's highest point (under 0 the outer ring is cut there); `below` is how
   * far its lower edge lies past the ring's lowest point (under 0 the outer ring is cut there). The least
   * and the most of each.
   */
  aboveLeast: number;
  aboveMost: number;
  belowLeast: number;
  belowMost: number;
  /** Rule 3: the ticks in which the lower edge lay past the ring's lowest point by more than the rounding, and the first. */
  lowerPastTicks: number;
  firstLowerPast: string;
  /** Rule 3: the ticks in which the upper edge lay past the knight's room above the ring's highest point (the watch's room), and the first. */
  upperPastTicks: number;
  firstUpperPast: string;
  /** Rule 1: the ticks in which the rectangle's middle stood off the ring's centre side to side by more than the rounding, and the most it stood off. */
  sideOffTicks: number;
  sideOffMost: number;
  /** The most the sums of a watched view may round by: what a bound on the measures above is held to. */
  roundingMost: number;
  /** The camera on its way to a ring (addendum 048, rules 1 and 3): the warning and the aim's one way after the lock. */
  coming: RingComing;
  /** The camera at rest on a locked ring (addendum 048, rule 3): the stand the plan's line 176 and addendum 019 ask. */
  rest: RingRest;
  /** Every push that waited on a body at a call's end, in a fight or out of one. */
  asked: number;
  /** Of them: those asked while a locked ring stood, wherever the body stood. */
  inFight: number;
  /** Of those: the ones on a body that stood inside the wall. */
  pushes: number;
  /** Of them: those whose whole displacement would have ended past the wall. */
  atWall: number;
  /**
   * Of those: the ones with a solid of the field on the body's way to the wall (contract 2, state.field.solids;
   * BALANCE-build.md l.112, "against terrain or arena edges"). Such a body may stop on the solid, so the bed
   * asks of it only that it does not stand past the wall, not that it stands where its line meets the wall.
   */
  solidFirst: number;
  /** Of those: the bodies that had left the field, or whose push still waited, a tick later (not judged). */
  notJudged: number;
  /** Of those judged: the bodies that stood past the wall a tick later, and the farthest past it. */
  pastWall: number;
  farthestPast: number;
  firstPast: string;
  /** Of those judged: the farthest a body stood, a tick later, from the point where its line meets the wall. */
  farthestFromMeet: number;
  /** The same, less the body's own step of that tick (its velocity in the state over one tick): what the clip itself left. */
  farthestBeyondStep: number;
  /** By the form of the body: the pushes that met the wall. */
  atWallBy: Record<string, number>;
}

/**
 * The camera on its way to a ring, in the watched ticks (kit/addenda/048-the-camera-keeps-the-knight-through-
 * a-warning.md). Rule 1: "Through the warning. The camera's rule at a ring is aimed at the knight, held
 * inside the map's walls". Rule 3: "From the lock, where line 176 locks the camera on the ring's centre: the
 * aim goes once to the locked centre, from where the warning left it, by the glide's own length a tick, and
 * rests on it. Nothing of the knight's ride after the lock moves it." The aim itself is the rider's own and
 * no field of the contract: the watch reads the picture, the view's middle side to side.
 */
export interface RingComing {
  /** The watched ticks of a warning, judged: on a map with no wall and on a walled one. */
  warnTicks: number;
  /**
   * Of warnTicks, those on a walled map (state.field.bounds). There the aim is the knight held inside the
   * walls, as a ring round him is (the rider's twin of the boss's sum, held on a walled level by
   * tests/sim/rider/camera-warning-aim.test.ts and not twinned again here), and the view is held at the
   * map's edge (heldSide). The bed reads what both sums must keep: the aim lies, side to side, between the
   * knight's own place and his place kept the ring's radius and its band from each wall (aimRoom), and the
   * hold at the edge never changes the order of two places, so the view's middle lies between the two held.
   */
  walledTicks: number;
  /**
   * Of walledTicks, those in which the walls or the map's edge left the view's middle another place than the
   * knight's own, side to side, and the first. In the others the stretch is his own place alone, and the
   * view's middle is asked to stand on him to the rounding, as on a map with no wall.
   */
  heldTicks: number;
  firstHeld: string;
  /**
   * Rule 1: of warnTicks, those in which the view's middle stood off the knight side to side by more than
   * the rounding (on a walled map: off the stretch between his own place held and his place kept inside the
   * walls held); the most, and the first.
   */
  knightOffTicks: number;
  knightOffMost: number;
  firstKnightOff: string;
  /** Rule 1: the watched ticks of a warning, walled or not, in which the knight's place lay outside the HUD-clear rectangle, and the first. */
  knightOutTicks: number;
  firstKnightOut: string;
  /**
   * Rule 2 ("until the lock, and through the glide after it, the faint ring may stand off the picture's
   * middle by its slide"; the lead's ruling of Dec 7, 2026, 2:42 AM MT: "the drawn ring stands off it by no
   * more than its slide"): of warnTicks on a map with no wall (on a walled one the ring is held inside the
   * walls by the boss's sum, which the bed does not twin: not judged), those in which the fight carried a shown spot; the farthest the
   * drawn ring's centre stood from the knight in them; the ticks in which that was more than one whole slide
   * (slideMost) and the rounding, and the first.
   */
  drawnTicks: number;
  drawnOffMost: number;
  drawnFarTicks: number;
  firstDrawnFar: string;
  /** Rule 3: the watched ticks from the lock's own to the rest (RingRest), the aim's way. */
  wayTicks: number;
  /** Rule 3: the locks seen with a gap to spend, the largest gap on a lock's own tick between the knight and the locked centre, and the most ticks one took (RingWatch.due). */
  gapLocks: number;
  aimGapAtLock: number;
  dueMost: number;
  /** Rule 3: the most the view's middle came nearer the locked centre, side to side, in one watched tick after the lock. */
  aimStepMost: number;
  /** Rule 3: the watched ticks after the lock in which it came nearer by more than the glide's length (glideLength) and the rounding, and the first. */
  aimFastTicks: number;
  firstAimFast: string;
  /** Rule 3: the watched ticks after the lock in which it stood farther off the locked centre, side to side, than on the tick before, and the first. */
  aimGrewTicks: number;
  firstAimGrew: string;
  /**
   * Rule 3 in any direction ("by the glide's own length a tick"; addendum 007, rule 6, which stands: "neither
   * the faint ring nor the picture moves by a step in one frame"): the most the view's middle moved in a
   * watched tick of the way, from the tick after the lock's own to the one its gap is spent on, side to side
   * and up and down together; the ticks in which that was more than the glide's length and the rounding, and
   * the first. The aim goes the glide's length a tick, and neither the hold at a map's edge nor the stop
   * under the strip can make the view go farther than its aim does. A tick in which the zoom moved is not
   * judged and is counted apart (moveUnjudged): the view's size, and so its hold, move with the zoom.
   */
  moveMost: number;
  moveFastTicks: number;
  firstMoveFast: string;
  moveUnjudged: number;
}

/**
 * The camera at rest: the stand of the HUD-clear rectangle on the locked ring, the wall's own, in the watched
 * ticks from the one by which the aim's gap is spent (RingWatch.due; the lead's ruling of Dec 7, 2026, 2:42
 * AM MT: "from the lock the old clauses hold from the step the gap is spent"). These are the ticks the
 * plan's "the camera locks onto the ring centre" (game-plan/BALANCE-feel.md l.176) and the rules 1 to 3 of
 * addendum 019 are held in, since addendum 048 (its rule 2: "until the lock, and through the glide after it,
 * the faint ring may stand off the picture's middle by its slide"). The measures are those of the facts
 * above, on the wall.
 */
export interface RingRest {
  ticks: number;
  slackLeast: number;
  slackTick: number;
  cutTicks: number;
  firstCut: string;
  aboveLeast: number;
  aboveMost: number;
  belowLeast: number;
  belowMost: number;
  lowerPastTicks: number;
  firstLowerPast: string;
  upperPastTicks: number;
  firstUpperPast: string;
  /** Off the locked centre held at the map's edge (heldSide): the centre's own place on a map with no wall. */
  sideOffTicks: number;
  sideOffMost: number;
  firstSideOff: string;
  /** The ticks of the rest in which the hold at the map's edge kept the view's middle off the locked centre's own place, by its own sum, and by how far at the most. */
  heldTicks: number;
  heldMost: number;
}

export function newRingComing(): RingComing {
  return {
    warnTicks: 0, walledTicks: 0, heldTicks: 0, firstHeld: '', knightOffTicks: 0, knightOffMost: 0, firstKnightOff: '', knightOutTicks: 0, firstKnightOut: '',
    drawnTicks: 0, drawnOffMost: 0, drawnFarTicks: 0, firstDrawnFar: '',
    wayTicks: 0, gapLocks: 0, aimGapAtLock: 0, dueMost: 0, aimStepMost: 0, aimFastTicks: 0, firstAimFast: '', aimGrewTicks: 0, firstAimGrew: '',
    moveMost: 0, moveFastTicks: 0, firstMoveFast: '', moveUnjudged: 0,
  };
}

export function newRingRest(): RingRest {
  return {
    ticks: 0, slackLeast: Infinity, slackTick: -1, cutTicks: 0, firstCut: '',
    aboveLeast: Infinity, aboveMost: -Infinity, belowLeast: Infinity, belowMost: -Infinity,
    lowerPastTicks: 0, firstLowerPast: '', upperPastTicks: 0, firstUpperPast: '', sideOffTicks: 0, sideOffMost: 0, firstSideOff: '', heldTicks: 0, heldMost: 0,
  };
}

export function newRingFacts(): RingFacts {
  return {
    watched: 0, ringR: 0, zoomLeast: Infinity, zoomMost: -Infinity, slackLeast: Infinity, slackTick: -1, cutTicks: 0, firstCut: '',
    shownTicks: 0, locks: 0, gapAtLock: 0, glideTicks: 0, glideLongest: 0, wallCutTicks: 0, wallCutMost: 0, firstWallCut: '', wallCutAtRest: 0,
    wallCutPastGap: 0, wallCutPastGapMost: 0, gapGrewTicks: 0, firstGapGrew: '',
    aboveLeast: Infinity, aboveMost: -Infinity, belowLeast: Infinity, belowMost: -Infinity,
    lowerPastTicks: 0, firstLowerPast: '', upperPastTicks: 0, firstUpperPast: '', sideOffTicks: 0, sideOffMost: 0, roundingMost: 0,
    coming: newRingComing(), rest: newRingRest(),
    asked: 0, inFight: 0, pushes: 0, atWall: 0, solidFirst: 0, notJudged: 0, pastWall: 0, farthestPast: 0, firstPast: '', farthestFromMeet: 0, farthestBeyondStep: 0, atWallBy: {},
  };
}

interface Waiting { id: number; form: string; meet: { x: number; y: number }; tick: number; solidFirst: boolean }
const keyOf = (id: number, tick: number): string => `${id}:${tick}`;

export interface RingWatch {
  /** The fight seen last, and for how many world ticks it has stood in the state. */
  fight: number | null;
  seen: number;
  /** Whether the fight's ring was locked at the last world tick seen, and the run of ticks the drawn ring has stood off the wall. */
  locked: boolean;
  glideRun: number;
  /** The gap between the drawn ring and the locked wall on the last tick; NO_GAP before a lock's first tick. */
  gap: number;
  waiting: Waiting[];
  /** The pushes counted since the last world tick (a push asked while the gate is closed waits through more than one call). */
  counted: string[];
  /** The knight's room above a ring (knightRoom of the run's data), which the upper edge is held against; none where the watch is given none. */
  room: number;
  /** The world ticks since the lock's own tick, nothing on it; NO_LOCK before a lock. */
  since: number;
  /** The ticks after the lock's own by which the aim's gap is spent (dueTicks of the gap on the lock's own tick); nothing before a lock. */
  due: number;
  /** How far the view's middle stood off the locked centre held at the map's edge (heldSide), side to side, on the last tick; NO_GAP before a lock's first tick. */
  side: number;
  /** The view's middle and its zoom on the last tick of a locked ring; none before a lock's first tick. */
  view: ViewBefore | null;
}

/** A view as the tick before left it. */
interface ViewBefore { x: number; y: number; zoom: number }

export function newRingWatch(room = 0): RingWatch {
  return { fight: null, seen: 0, locked: false, glideRun: 0, gap: NO_GAP, waiting: [], counted: [], room, since: NO_LOCK, due: 0, side: NO_GAP, view: null };
}

const EASE = ticksOf(settingNumber('boss_camera_ease_s'));

/**
 * The length the camera's aim goes in a tick on its way to a locked ring's centre (addendum 048, the fact
 * "The glide": "the length the drawn ring glides in a tick", `knight_ride_speed_L_s` x (the ring's radius
 * less `boss_arena_slide_keep_inside_L`) / `boss_arena_slide_keep_inside_L`, a tick's share of it). The
 * bed's own sum of the two settings, not the rider's nor the boss's.
 */
export function glideLength(r: number): number {
  const keep = settingNumber('boss_arena_slide_keep_inside_L');
  return ((settingNumber('knight_ride_speed_L_s') * (r - keep)) / keep) * stepSeconds();
}

/**
 * One whole slide of a ring of the radius `r`: the radius less `boss_arena_slide_keep_inside_L`, the knight
 * being kept that far inside the wall (game-plan/ENEMIES-bosses.md l.78: "it slides the shortest way to the
 * nearest legal spot that keeps the knight at least 2 L inside its wall"). The farthest a ring's centre, the
 * would-be one or the drawn one on its way to it from the knight, stands from the knight on a map with no wall.
 */
export function slideMost(r: number): number {
  return Math.max(0, r - settingNumber('boss_arena_slide_keep_inside_L'));
}

/**
 * The ticks after a lock's own by which the aim's gap is spent, the bed's own sum: the aim stands on the
 * knight on the lock's own tick (addendum 048, rule 1; the camera runs before the boss in a tick, so that
 * tick still shows the warning's aim) and goes the glide's length a tick from the tick after, so a gap of
 * `gap` L is spent in its whole glides and one tick more for what is left of it; none where there is no gap.
 * PICK (kit/addenda/048-the-camera-keeps-the-knight-through-a-warning.md l.21, rule 3, names the glide's
 * length a tick and no tick by which the aim rests): a gap that is a whole number of glides to the last bit
 * is given one tick more than its glides, so that the rounding of the last step never falls inside the rest.
 * On a walled map the aim is the knight held inside the walls, which lies no farther from a centre inside
 * them than the knight does: the sum from his own place is then the same or later. To undo: another count here.
 */
export function dueTicks(gap: number, r: number, rounding: number): number {
  return gap <= rounding ? 0 : Math.floor(gap / glideLength(r)) + 1;
}
/** The band beyond the ring's radius that the outer ring holds (BALANCE-feel.md l.132), the data's view of it. */
export const RING_BAND_L = proseNumber('boss_arena_band_L');

/**
 * The knight's room above a ring that fits (kit/addenda/018-the-knights-room-above-a-ring.md, rule 1: "The
 * room is `rider_picture_reach_up_L` less the ring's band less `rider_body_radius_L`"). The setting is read
 * by its name from the data handed in; a data set made before the addendum holds no such name and makes no
 * room, so the bed holds the plan's table there and the addendum's rule where the data makes the setting
 * (the lead's ruling of Dec 4, 2026, 2:14 AM MT).
 */
const REACH_UP = 'rider_picture_reach_up_L';
export function knightRoom(d: SimData): number {
  if ((d.tables.settings as Record<string, unknown>)[REACH_UP] === undefined) return 0;
  return Math.max(0, d.number(REACH_UP as SettingName) - RING_BAND_L - d.number('rider_body_radius_L'));
}

/** A window as a ring's lock reads it: its width, its height and its top strip, in L at no zoom. */
export interface LockWindow { w: number; h: number; hudTop?: number }

/**
 * The zoom a ring of radius `r` needs in a window, the bed's own sum (BALANCE-feel.md l.132, l.176): the
 * least at which the whole outer ring lies inside the HUD-clear rectangle, never under no zoom.
 */
export function ringNeed(win: LockWindow, r: number): number {
  const outer = (r + RING_BAND_L) + (r + RING_BAND_L);
  return Math.max(ZOOM_NONE, outer / win.w, outer / (win.h - (win.hudTop ?? 0)));
}

/**
 * The zoom of the lock on a ring that fits (addendum 018, rules 1 and 2): "the least that holds the box
 * inside the HUD-clear rectangle", the box being the outer ring and the knight's room above it; never under
 * what the ring alone needs (side to side nothing is added) and, "where the cap stops the zoom short of the
 * box, the lock stands at the cap". With no room it is ringNeed. For a ring that fits alone: the caller
 * holds ringNeed at or under the cap.
 */
export function lockZoom(d: SimData, win: LockWindow, r: number): number {
  return Math.min(d.number('boss_camera_max_zoom_out'), frameZoom(d, win, r));
}

/**
 * The zoom the frame of addendum 018 needs in a window, with no cap on it: the outer ring and the knight's
 * room above it over the HUD-clear height, never under what the ring alone needs. At or under the cap the
 * frame fits and the lock stands still on a whole ring (kit/addenda/019-a-standard-ring-held-at-the-cap.md,
 * rule 4: "Where the frame fits at or under the cap, nothing here applies"); over the cap by the window's
 * height, a ring of `boss_arena_radius_L` is held at the cap and the view moves with the knight (its rules
 * 1 and 2), and the outer ring is then not whole in every tick.
 */
export function frameZoom(d: SimData, win: LockWindow, r: number): number {
  const outer = (r + RING_BAND_L) + (r + RING_BAND_L);
  const boxed = (outer + knightRoom(d)) / (win.h - (win.hudTop ?? 0));
  return Math.max(ringNeed(win, r), boxed);
}

const TERMS = 8;

/** A view as the stand reads it: the state's own view. */
export type StandView = Pick<State['view'], 'x' | 'y' | 'w' | 'h' | 'zoom'> & { base: Pick<State['view']['base'], 'hudTop'> };

/** Where the HUD-clear rectangle of a view stands on a ring drawn at (cx, cy) with the radius `r`. */
export interface RingStand {
  /** The ground shown above the ring's highest point (the outer ring's); under 0 the ring is cut above. */
  above: number;
  /** How far the rectangle's lower edge lies past the ring's lowest point; under 0 the ring is cut below. */
  below: number;
  /** How far the rectangle's middle stands off the ring's centre, side to side. */
  side: number;
  /** What the sums of this view may round by. */
  rounding: number;
}

export function ringStand(v: StandView, cx: number, cy: number, r: number): RingStand {
  const outer = r + RING_BAND_L;
  const top = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  return {
    above: (cy - outer) - top,
    below: (v.y + v.h / 2) - (cy + outer),
    side: Math.abs(v.x - cx),
    rounding: Number.EPSILON * (Math.abs(v.x) + Math.abs(v.y) + v.w + v.h) * TERMS,
  };
}

/**
 * THE HOLD AT A MAP'S EDGE, side to side (game-plan/BALANCE-feel.md l.175: "At a map edge (Walled Courtyard
 * and Bridge): the camera clamps so the outer wall stops at camera_wall_overscan_L ... inside the screen
 * edge"): where the middle of a view `w` L wide stands when it is aimed at `x`. The bed's own sum of the
 * setting and the walls' faces (state.field.bounds), not the rider's: the aim itself where the map has no
 * wall that way, else no nearer a wall than half the view less the overscan. There is no strip side to side.
 * PICK (BALANCE-feel.md l.175 names no stand for a window wider than the map and both overscans): the map's
 * middle line, as the rider's own logged pick has it (src/sim/rider/index.ts, heldAtEdge). To undo: another
 * place in the one line marked below.
 * It never changes the order of two aims: a view aimed between two places stands between their two holds.
 */
export function heldSide(bounds: State['field']['bounds'], w: number, x: number): number {
  if (bounds === undefined) return x;
  const over = settingNumber('camera_wall_overscan_L');
  const least = bounds.x0 === null ? -Infinity : bounds.x0 - over + w / 2;
  const most = bounds.x1 === null ? Infinity : bounds.x1 + over - w / 2;
  // The pick's line: a window wider than the map and both overscans.
  if (least >= most) return (bounds.x0! + bounds.x1!) / 2;
  return Math.max(least, Math.min(most, x));
}

/**
 * Where a ring of the radius `r` may have its middle, side to side, to lie whole inside the walls at the
 * outer edge of its band (kit/addenda/007-a-ring-and-the-solids.md, rule 5: "the ring lies whole inside the
 * map's walls, measured at the outer edge of its band"), and `x` kept inside it: the far end of the stretch
 * the camera's aim of a warning lies in (RingComing.walledTicks). On a map narrower than the ring and its
 * band, the map's middle line, as the boss's own sum has it (src/sim/boss/index.ts, wallRoom).
 */
function aimRoom(bounds: NonNullable<State['field']['bounds']>, r: number, x: number): number {
  const lo = bounds.x0 === null ? -Infinity : bounds.x0 + r + RING_BAND_L;
  const hi = bounds.x1 === null ? Infinity : bounds.x1 - r - RING_BAND_L;
  if (lo > hi) return (bounds.x0! + bounds.x1!) / 2;
  return Math.max(lo, Math.min(hi, x));
}

/** No gap is kept: the ring is not locked, or this is the lock's own tick. */
const NO_GAP = -1;
/** No lock was seen in this fight yet. */
const NO_LOCK = -1;

/**
 * The one spot the ring is drawn on and the camera aims at, where the fight carries it (addendum 007, rule 6:
 * "the faint ring of the warning is drawn where the ring would lock if the warning ended at that moment ...
 * and the camera's rule at a ring is aimed at the same spot"). Null where the fight carries none.
 * It is read first as the fight's own field and then from the fight's bag, where its owner keeps it until
 * CONTRACT 3 cuts the field (work/CONTRACT-3-ASKS.md, B12: `BossFight.ringShown`).
 */
export function shownSpot(state: State): { x: number; y: number } | null {
  const fight = state.boss;
  if (fight === null) return null;
  for (const bag of [fight as unknown, fight.own as unknown]) {
    const spot = (bag as { ringShown?: unknown }).ringShown;
    if (typeof spot !== 'object' || spot === null) continue;
    const { x, y } = spot as { x?: unknown; y?: unknown };
    if (typeof x === 'number' && typeof y === 'number') return { x, y };
  }
  return null;
}

/**
 * The pushes that wait now and were not counted yet. Called at the end of every call, and by the bed's spy as
 * soon as enemies.push gives back (the Rise again's push is asked and applied inside one call).
 */
export function notePushes(facts: RingFacts, watch: RingWatch, state: State): void {
  const fight = state.boss;
  const ring = fight === null ? null : fight.ring;
  const walled = fight !== null && ring !== null && ring.locked && fight.stage !== 'dead';
  for (const e of state.enemies) {
    const push = sharedStatus(e).push;
    if (push === undefined || e.gone || watch.counted.includes(keyOf(e.id, push.tick))) continue;
    watch.counted.push(keyOf(e.id, push.tick));
    facts.asked += 1;
    if (walled) {
      facts.inFight += 1;
      const most = Math.max(0, ring!.r - e.radius);
      const px = e.pos.x - ring!.x;
      const py = e.pos.y - ring!.y;
      if (hypot(px, py) > most) continue;
      facts.pushes += 1;
      if (hypot(px + push.x, py + push.y) <= most) continue;
      // Where the line of the push leaves the circle of the wall: |p + t d| = most, the root with t > 0.
      const a = push.x * push.x + push.y * push.y;
      const b = px * push.x + py * push.y;
      const c = px * px + py * py - most * most;
      const t = (-b + Math.sqrt(Math.max(0, b * b - a * c))) / a;
      facts.atWall += 1;
      facts.atWallBy[e.form] = (facts.atWallBy[e.form] ?? 0) + 1;
      const meet = { x: e.pos.x + t * push.x, y: e.pos.y + t * push.y };
      const solidFirst = firstHit(solidsOf(state), e.pos.x, e.pos.y, meet.x, meet.y, e.radius) !== null;
      if (solidFirst) facts.solidFirst += 1;
      watch.waiting.push({ id: e.id, form: e.form, meet, tick: state.clock.tick, solidFirst });
    }
  }
}

/**
 * A watched tick of the camera on its way to a ring and at rest on it (addendum 048, rules 1 and 3):
 * RingComing through the warning and from the lock's own tick to the one its gap is spent on, RingRest from it.
 * `sideBefore` and `viewBefore` are the watch's `side` and `view` of the tick before.
 */
function watchAim(facts: RingFacts, watch: RingWatch, state: State, fightId: number, stage: string, ring: { x: number; y: number; r: number; locked: boolean }, sideBefore: number, viewBefore: ViewBefore | null): void {
  const v = state.view;
  const coming = facts.coming;
  const rounding = Number.EPSILON * (Math.abs(v.x) + Math.abs(v.y) + v.w + v.h) * TERMS;
  const at = `tick ${state.clock.tick} (fight ${fightId}, ${stage}, its tick ${watch.seen})`;
  const top = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  if (!ring.locked) {
    // Rule 1. The knight inside the HUD-clear rectangle, on any map: how far he stands outside its nearest edge.
    const knight = state.rider.pos;
    const out = Math.max(v.x - v.w / 2 - knight.x, knight.x - (v.x + v.w / 2), top - knight.y, knight.y - (v.y + v.h / 2));
    if (out > rounding) {
      coming.knightOutTicks += 1;
      if (coming.firstKnightOut === '') coming.firstKnightOut = `${at}: the knight stands ${out} L outside the HUD-clear rectangle at the zoom ${v.zoom}`;
    }
    coming.warnTicks += 1;
    const bounds = state.field.bounds;
    if (bounds !== undefined) {
      // The aim is the knight held inside the map's walls, and the view is held at the map's edge: the view's
      // middle lies between his own place held and his place kept inside the walls held (RingComing.walledTicks).
      coming.walledTicks += 1;
      const own = heldSide(bounds, v.w, knight.x);
      const kept = heldSide(bounds, v.w, aimRoom(bounds, ring.r, knight.x));
      if (Math.max(Math.abs(own - knight.x), Math.abs(kept - knight.x)) > rounding) {
        coming.heldTicks += 1;
        if (coming.firstHeld === '') coming.firstHeld = `${at}: the knight at ${knight.x} L side to side, the stretch from ${own} to ${kept} L, the view's middle at ${v.x} L`;
      }
      const off = Math.max(Math.min(own, kept) - v.x, v.x - Math.max(own, kept), 0);
      if (off > rounding) {
        coming.knightOffTicks += 1;
        if (off > coming.knightOffMost) coming.knightOffMost = off;
        if (coming.firstKnightOff === '') coming.firstKnightOff = `${at}: the view's middle stands ${off} L off the stretch from ${own} to ${kept} L, the knight's own place (${knight.x} L) and his place inside the walls as the map's edge holds them, at the zoom ${v.zoom}`;
      }
      return;
    }
    // Rule 2. The drawn ring off the knight by no more than one whole slide, where the fight carries a shown spot.
    const shown = shownSpot(state);
    if (shown !== null) {
      coming.drawnTicks += 1;
      const far = hypot(shown.x - knight.x, shown.y - knight.y);
      if (far > coming.drawnOffMost) coming.drawnOffMost = far;
      if (far > slideMost(ring.r) + rounding) {
        coming.drawnFarTicks += 1;
        if (coming.firstDrawnFar === '') coming.firstDrawnFar = `${at}: the drawn ring's centre stands ${far} L from the knight, one whole slide ${slideMost(ring.r)} L`;
      }
    }
    const off = Math.abs(v.x - knight.x);
    if (off > rounding) {
      coming.knightOffTicks += 1;
      if (off > coming.knightOffMost) coming.knightOffMost = off;
      if (coming.firstKnightOff === '') coming.firstKnightOff = `${at}: the view's middle stands ${off} L off the knight side to side at the zoom ${v.zoom}`;
    }
    return;
  }
  // Rule 3. The way: a step nearer the locked centre is the glide's length at the most, and none is away from it.
  if (sideBefore !== NO_GAP) {
    const nearer = sideBefore - watch.side;
    if (nearer > coming.aimStepMost) coming.aimStepMost = nearer;
    if (nearer > glideLength(ring.r) + rounding) {
      coming.aimFastTicks += 1;
      if (coming.firstAimFast === '') coming.firstAimFast = `${at}: the view's middle came ${nearer} L nearer the locked centre side to side in a tick, the glide's length ${glideLength(ring.r)} L`;
    }
    if (-nearer > rounding) {
      coming.aimGrewTicks += 1;
      if (coming.firstAimGrew === '') coming.firstAimGrew = `${at}: the view's middle stands ${watch.side} L off the locked centre side to side, ${sideBefore} L the tick before`;
    }
  }
  // Rule 3 in any direction: the view's whole step in a tick of the way, to the tick the gap is spent on.
  if (viewBefore !== null && watch.since <= watch.due) {
    if (viewBefore.zoom !== v.zoom) {
      coming.moveUnjudged += 1;
    } else {
      const move = hypot(v.x - viewBefore.x, v.y - viewBefore.y);
      if (move > coming.moveMost) coming.moveMost = move;
      if (move > glideLength(ring.r) + rounding) {
        coming.moveFastTicks += 1;
        if (coming.firstMoveFast === '') coming.firstMoveFast = `${at}: the view's middle moved ${move} L in a tick, ${watch.since} ticks after the lock, the glide's length ${glideLength(ring.r)} L`;
      }
    }
  }
  if (watch.since < watch.due) {
    coming.wayTicks += 1;
    return;
  }
  // The rest: the rectangle's stand on the locked wall.
  const rest = facts.rest;
  const outer = ring.r + RING_BAND_L;
  const stand = ringStand(v, ring.x, ring.y, ring.r);
  const slack = Math.min(ring.x - outer - (v.x - v.w / 2), v.x + v.w / 2 - (ring.x + outer), stand.above, stand.below);
  rest.ticks += 1;
  if (slack < rest.slackLeast) {
    rest.slackLeast = slack;
    rest.slackTick = state.clock.tick;
  }
  if (slack < -rounding) {
    rest.cutTicks += 1;
    if (rest.firstCut === '') rest.firstCut = `${at}: the locked wall's outer ring is cut by ${-slack} L at the zoom ${v.zoom}, ${watch.since} ticks after its lock`;
  }
  if (stand.above < rest.aboveLeast) rest.aboveLeast = stand.above;
  if (stand.above > rest.aboveMost) rest.aboveMost = stand.above;
  if (stand.below < rest.belowLeast) rest.belowLeast = stand.below;
  if (stand.below > rest.belowMost) rest.belowMost = stand.below;
  if (stand.below > stand.rounding) {
    rest.lowerPastTicks += 1;
    if (rest.firstLowerPast === '') rest.firstLowerPast = `${at}: the lower edge lies ${stand.below} L past the locked ring's lowest point at the zoom ${v.zoom}, ${watch.since} ticks after its lock`;
  }
  if (stand.above - watch.room > stand.rounding) {
    rest.upperPastTicks += 1;
    if (rest.firstUpperPast === '') rest.firstUpperPast = `${at}: the upper edge lies ${stand.above - watch.room} L past the room of ${watch.room} L above the locked ring's highest point at the zoom ${v.zoom}, ${watch.since} ticks after its lock`;
  }
  // Side to side the rest is on the locked centre held at the map's edge (watch.side): the centre's own place on a map with no wall.
  const held = Math.abs(heldSide(state.field.bounds, v.w, ring.x) - ring.x);
  if (held > stand.rounding) {
    rest.heldTicks += 1;
    if (held > rest.heldMost) rest.heldMost = held;
  }
  if (watch.side > stand.rounding) {
    rest.sideOffTicks += 1;
    if (watch.side > rest.sideOffMost) rest.sideOffMost = watch.side;
    if (rest.firstSideOff === '') rest.firstSideOff = `${at}: the view's middle stands ${watch.side} L off the locked centre${held > stand.rounding ? ` as the map's edge holds it (${held} L off its own place)` : ''} side to side, ${watch.since} ticks after its lock`;
  }
}

/** After every call; `worldTick` says whether a world tick ran in it. */
export function watchRing(facts: RingFacts, watch: RingWatch, state: State, worldTick: boolean): void {
  const fight = state.boss;
  const ring = fight === null ? null : fight.ring;

  // The pushes that waited before this tick, now applied by the owner of each body (the contract: whole, in one tick, at the top of its next move).
  const before = worldTick ? watch.waiting : [];
  if (worldTick) {
    watch.waiting = [];
    watch.counted = [];
  }
  const walled = fight !== null && ring !== null && ring.locked && fight.stage !== 'dead';
  for (const was of before) {
    const e = state.enemies.find((b) => b.id === was.id);
    if (!walled || e === undefined || e.gone || sharedStatus(e).push !== undefined) {
      facts.notJudged += 1;
      continue;
    }
    const most = Math.max(0, ring!.r - e.radius);
    const out = hypot(e.pos.x - ring!.x, e.pos.y - ring!.y);
    const rounding = Number.EPSILON * (Math.abs(e.pos.x) + Math.abs(e.pos.y) + ring!.r) * TERMS;
    if (out > most + rounding) {
      facts.pastWall += 1;
      if (out - most > facts.farthestPast) facts.farthestPast = out - most;
      if (facts.firstPast === '') facts.firstPast = `tick ${state.clock.tick}: enemy ${e.id} (${e.body}, ${e.form}) pushed at tick ${was.tick} stands ${out - most} L past the wall`;
    }
    if (was.solidFirst) continue;
    const off = hypot(e.pos.x - was.meet.x, e.pos.y - was.meet.y);
    if (off > facts.farthestFromMeet) facts.farthestFromMeet = off;
    // The push is applied at the top of the body's move and the body then takes its own step of the tick
    // (the contract's line of `push`), so it may stand that step from the meeting point: its own velocity
    // as the state holds it, over one tick.
    const ownStep = hypot(e.vel.x, e.vel.y) * stepSeconds();
    if (off - ownStep > facts.farthestBeyondStep) facts.farthestBeyondStep = off - ownStep;
  }

  notePushes(facts, watch, state);
  if (!worldTick) return;
  // The camera. The ease is over a tick after the fight has stood for its ticks, whichever of the rider and
  // the boss comes first in the tick's order.
  // The fight's end is the boss's death: from there the camera goes back to the rider (work/CAMERA.md), and
  // after the last boss the fly-in moves it (found by the bed's first ride that cleared, Dec 3, 2026).
  if (fight === null || ring === null || fight.stage === 'dead') {
    watch.fight = null;
    watch.seen = 0;
    watch.locked = false;
    watch.glideRun = 0;
    watch.gap = NO_GAP;
    watch.since = NO_LOCK;
    watch.due = 0;
    watch.side = NO_GAP;
    watch.view = null;
    return;
  }
  if (watch.fight !== fight.fight) {
    watch.fight = fight.fight;
    watch.seen = 0;
    watch.locked = false;
    watch.glideRun = 0;
    watch.gap = NO_GAP;
    watch.since = NO_LOCK;
    watch.due = 0;
    watch.side = NO_GAP;
    watch.view = null;
  }
  watch.seen += 1;
  // The camera's way (addendum 048, rule 3): the ticks since the lock's own, and how far the view's middle
  // stands off the locked centre side to side, kept through the ease as the gap below is.
  const locking = ring.locked && watch.since === NO_LOCK;
  watch.since = !ring.locked ? NO_LOCK : watch.since === NO_LOCK ? 0 : watch.since + 1;
  if (!ring.locked) watch.due = 0;
  if (locking) {
    // The gap the aim has to spend: on the lock's own tick it stands on the knight (rule 1) and the ring has
    // locked where the boss put it. A ring first seen locked is aimed at its centre at once (rule 6): no gap.
    const knight = state.rider.pos;
    const aimGap = hypot(knight.x - ring.x, knight.y - ring.y);
    const round = Number.EPSILON * (Math.abs(knight.x) + Math.abs(knight.y) + Math.abs(ring.x) + Math.abs(ring.y)) * TERMS;
    watch.due = watch.seen === 1 ? 0 : dueTicks(aimGap, ring.r, round);
    if (watch.due > 0) {
      facts.coming.gapLocks += 1;
      if (aimGap > facts.coming.aimGapAtLock) facts.coming.aimGapAtLock = aimGap;
      if (watch.due > facts.coming.dueMost) facts.coming.dueMost = watch.due;
    }
  }
  const sideBefore = watch.side;
  watch.side = ring.locked ? Math.abs(state.view.x - heldSide(state.field.bounds, state.view.w, ring.x)) : NO_GAP;
  const viewBefore = watch.view;
  watch.view = ring.locked ? { x: state.view.x, y: state.view.y, zoom: state.view.zoom } : null;
  // The ring as drawn: the fight's shown spot where it carries one; else the wall after the lock and the
  // knight's place before it (ENEMIES-bosses.md l.78, "centred on him"), as this watch read it before the slide.
  const shown = shownSpot(state);
  const cx = shown !== null ? shown.x : ring.locked ? ring.x : state.rider.pos.x;
  const cy = shown !== null ? shown.y : ring.locked ? ring.y : state.rider.pos.y;
  const offWall = ring.locked && (cx !== ring.x || cy !== ring.y);
  const gap = ring.locked ? hypot(cx - ring.x, cy - ring.y) : 0;
  if (ring.locked && !watch.locked) {
    // The lock's own tick, before the ease or after it: the gap between the ring as drawn and the locked wall.
    facts.locks += 1;
    if (gap > facts.gapAtLock) facts.gapAtLock = gap;
  }
  if (ring.locked && watch.gap !== NO_GAP && gap > watch.gap + Number.EPSILON * (Math.abs(cx) + Math.abs(cy) + Math.abs(ring.x) + Math.abs(ring.y)) * TERMS) {
    // The drawn ring closes on the locked centre (addendum 007, rule 6): the gap never grows after the lock.
    facts.gapGrewTicks += 1;
    if (facts.firstGapGrew === '') facts.firstGapGrew = `tick ${state.clock.tick} (fight ${fight.fight}, ${fight.stage}, its tick ${watch.seen}): the drawn ring stands ${gap} L off the wall, ${watch.gap} L the tick before`;
  }
  watch.gap = ring.locked ? gap : NO_GAP;
  watch.locked = ring.locked;
  if (watch.seen <= EASE) return;
  watchAim(facts, watch, state, fight.fight, fight.stage, ring, sideBefore, viewBefore);
  const v = state.view;
  const outer = ring.r + RING_BAND_L;
  const top = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  const slackAt = (x: number, y: number): number => Math.min(x - outer - (v.x - v.w / 2), v.x + v.w / 2 - (x + outer), y - outer - top, v.y + v.h / 2 - (y + outer));
  const slack = slackAt(cx, cy);
  const rounding = Number.EPSILON * (Math.abs(v.x) + Math.abs(v.y) + v.w + v.h) * TERMS;
  facts.watched += 1;
  facts.ringR = ring.r;
  if (v.zoom < facts.zoomLeast) facts.zoomLeast = v.zoom;
  if (v.zoom > facts.zoomMost) facts.zoomMost = v.zoom;
  if (slack < facts.slackLeast) {
    facts.slackLeast = slack;
    facts.slackTick = state.clock.tick;
  }
  if (slack < -rounding) {
    facts.cutTicks += 1;
    if (facts.firstCut === '') facts.firstCut = `tick ${state.clock.tick} (fight ${fight.fight}, ${fight.stage}, its tick ${watch.seen}): the outer ring is cut by ${-slack} L at the zoom ${v.zoom}`;
  }
  // The rectangle's stand on the drawn ring (addendum 019, rules 1 and 3), measured in every window; the
  // bed's run in a held window holds it, the others only say it.
  const stand = ringStand(v, cx, cy, ring.r);
  if (stand.rounding > facts.roundingMost) facts.roundingMost = stand.rounding;
  if (stand.above < facts.aboveLeast) facts.aboveLeast = stand.above;
  if (stand.above > facts.aboveMost) facts.aboveMost = stand.above;
  if (stand.below < facts.belowLeast) facts.belowLeast = stand.below;
  if (stand.below > facts.belowMost) facts.belowMost = stand.below;
  const at = `tick ${state.clock.tick} (fight ${fight.fight}, ${fight.stage}, its tick ${watch.seen})`;
  if (stand.below > stand.rounding) {
    facts.lowerPastTicks += 1;
    if (facts.firstLowerPast === '') facts.firstLowerPast = `${at}: the lower edge lies ${stand.below} L past the ring's lowest point at the zoom ${v.zoom}`;
  }
  if (stand.above - watch.room > stand.rounding) {
    facts.upperPastTicks += 1;
    if (facts.firstUpperPast === '') facts.firstUpperPast = `${at}: the upper edge lies ${stand.above - watch.room} L past the room of ${watch.room} L above the ring's highest point at the zoom ${v.zoom}`;
  }
  if (stand.side > stand.rounding) {
    facts.sideOffTicks += 1;
    if (stand.side > facts.sideOffMost) facts.sideOffMost = stand.side;
  }
  if (shown !== null) facts.shownTicks += 1;
  if (offWall) {
    facts.glideTicks += 1;
    watch.glideRun += 1;
    if (watch.glideRun > facts.glideLongest) facts.glideLongest = watch.glideRun;
  } else {
    watch.glideRun = 0;
  }
  if (!ring.locked) return;
  // The wall itself, counted apart: it is the same ring wherever the drawn ring rests on it.
  const wallSlack = slackAt(ring.x, ring.y);
  if (wallSlack < -rounding) {
    facts.wallCutTicks += 1;
    if (!offWall) facts.wallCutAtRest += 1;
    if (-wallSlack > facts.wallCutMost) facts.wallCutMost = -wallSlack;
    if (-wallSlack - gap > rounding) {
      facts.wallCutPastGap += 1;
      if (-wallSlack - gap > facts.wallCutPastGapMost) facts.wallCutPastGapMost = -wallSlack - gap;
    }
    if (facts.firstWallCut === '') facts.firstWallCut = `tick ${state.clock.tick} (fight ${fight.fight}, ${fight.stage}, its tick ${watch.seen}): the wall's outer ring is cut by ${-wallSlack} L while the drawn ring ${offWall ? `stands ${hypot(cx - ring.x, cy - ring.y)} L off it` : 'rests on it'}`;
  }
}

export function ringLine(f: RingFacts): string {
  const by = Object.entries(f.atWallBy).map(([k, n]) => `${k} ${n}`).join(', ') || 'none';
  const camera = f.watched === 0
    ? 'no tick of a ring fight after the ease'
    : `${f.watched} ticks after the ease, the zoom from ${f.zoomLeast} to ${f.zoomMost}, the outer ring inside the HUD-clear rectangle by ${f.slackLeast} L at the least (tick ${f.slackTick}), cut in ${f.cutTicks} ticks${f.firstCut === '' ? '' : ` (first: ${f.firstCut})`}`
      + `; the ring as drawn: ${f.shownTicks === 0 ? 'no shown spot carried, the wall and the knight read' : `the fight's shown spot in ${f.shownTicks} ticks`}, ${f.locks} locks, the largest gap at a lock ${f.gapAtLock} L, `
      + `off the locked wall in ${f.glideTicks} ticks (the longest run ${f.glideLongest}); the wall's own outer ring cut in ${f.wallCutTicks} ticks (${f.wallCutMost} L at the most, ${f.wallCutAtRest} of them with the drawn ring at rest on it, ${f.wallCutPastGap} of them by more than the gap left on that tick)${f.firstWallCut === '' ? '' : ` (first: ${f.firstWallCut})`}; that gap grew after a lock in ${f.gapGrewTicks} ticks${f.firstGapGrew === '' ? '' : ` (first: ${f.firstGapGrew})`}`;
  const stand = f.watched === 0
    ? ''
    : `; the rectangle's stand on the drawn ring: from ${f.aboveLeast} to ${f.aboveMost} L of ground above its highest point, its lower edge from ${f.belowLeast} to ${f.belowMost} L past its lowest point (past it in ${f.lowerPastTicks} ticks${f.firstLowerPast === '' ? '' : `, first: ${f.firstLowerPast}`}), `
      + `its upper edge past the knight's room in ${f.upperPastTicks} ticks${f.firstUpperPast === '' ? '' : ` (first: ${f.firstUpperPast})`}, off the ring's centre side to side in ${f.sideOffTicks} ticks (${f.sideOffMost} L at the most)`;
  const c = f.coming;
  const r = f.rest;
  const first = (text: string): string => (text === '' ? '' : ` (first: ${text})`);
  const aim = f.watched === 0
    ? ''
    : `; the camera's way (addendum 048): ${c.warnTicks} ticks of a warning after the ease (${c.walledTicks} of them on a walled map, the walls or the map's edge holding the view off the knight's own place in ${c.heldTicks}${first(c.firstHeld)}), the view's middle off the knight side to side in ${c.knightOffTicks} (${c.knightOffMost} L at the most)${first(c.firstKnightOff)}, `
      + `the knight outside the HUD-clear rectangle in ${c.knightOutTicks}${first(c.firstKnightOut)}, a shown spot in ${c.drawnTicks} of them, the drawn ring's centre off the knight by ${c.drawnOffMost} L at the most, by more than one whole slide in ${c.drawnFarTicks}${first(c.firstDrawnFar)}; `
      + `${c.gapLocks} locks with a gap to spend (${c.aimGapAtLock} L at the most, ${c.dueMost} ticks), ${c.wayTicks} ticks from a lock's own to the rest, the view's middle nearer the locked centre by ${c.aimStepMost} L in a tick at the most, by more than the glide's length in ${c.aimFastTicks}${first(c.firstAimFast)}, `
      + `farther off it than the tick before in ${c.aimGrewTicks}${first(c.firstAimGrew)}, the view's middle moved ${c.moveMost} L in a tick of the way at the most in any direction, farther than the glide's length in ${c.moveFastTicks}${first(c.firstMoveFast)} (${c.moveUnjudged} ticks of a moving zoom not judged); the rest on the locked wall: ${r.ticks} ticks, its outer ring inside the HUD-clear rectangle by ${r.slackLeast} L at the least (tick ${r.slackTick}), cut in ${r.cutTicks}${first(r.firstCut)}, `
      + `the lower edge past its lowest point in ${r.lowerPastTicks}${first(r.firstLowerPast)}, the upper edge past the knight's room in ${r.upperPastTicks}${first(r.firstUpperPast)}, off its centre as the map's edge holds it side to side in ${r.sideOffTicks} (${r.sideOffMost} L at the most)${first(r.firstSideOff)}, that hold off the centre's own place in ${r.heldTicks} (${r.heldMost} L at the most)`;
  return `  the ring: the camera: ${camera}${stand}${aim}; pushes that waited ${f.asked}, while a locked ring stood ${f.inFight}, on bodies inside its wall ${f.pushes}, that would end past it ${f.atWall} (${by}; ${f.solidFirst} of them with a solid on the way), not judged ${f.notJudged}, `
    + `past the wall a tick later ${f.pastWall}${f.firstPast === '' ? '' : ` (first: ${f.firstPast})`}, the farthest from where its line meets the wall ${f.farthestFromMeet} L (${f.farthestBeyondStep} L more than its own step of that tick)`;
}
