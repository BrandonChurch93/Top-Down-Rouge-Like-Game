// S5, the director (work/PHASE-1-MAP.md, 3.1): the budget, the minute plan with its profiles and the
// owed-count rule, the caps and the toughness conversion, the spawn places, the elite slots, the events, the
// withdrawal and the return of the elites. It never imports the enemies' folder: it calls
// ctx.modules.enemies.spawn and reads bodies by their data ids.
import { atan2, cos, hypot, sin } from '../../core/math';
import { NOT_HELD_WHYS, addHazard, carryBack, carryOf, enemyById, firstHit, insideBounds, shapeBox, solidsOf, solidsReach, stopsFlier, stopsGround, wayForward } from '../contract/index';
import type { Ctx, DataId, DirectorModule, Enemy, EnemyForm, Hazard, JsonObject, LevelData, SimData, State, Vec } from '../contract/index';
import { baseHp, bodyRadius, budgetAt, eliteSlots, goldLessonLevel, goldRunner, goldTimesS, hpGrowth, inClearWindow, landBodyOfRole, liveShares, minutePlan, mixOf, optionalSends, owedCounts, owedSlot, quietAt, roleOfBody, taughtBodies } from './plan-of-level';
import type { LiveNow, MinutePlan, WaveBody } from './plan-of-level';
import { FILE_KEY, fileBearing, fileBody, fileGapL, fileHead, fileMost, filePlace } from './file';
import { FILE_CAP, askFile, fileBudgeted, filePlaceEveryS, newFileBook, openFilePlaces, readFileAnswers } from './file-budget';
import type { FileBook } from './file-budget';
import { lessonBeatS, stampedeLaneWidthL } from './plan';
import { planRing } from './ring';
import type { RingAsk, RingPlan } from './ring';
import { ruleActing } from './rule-met';
import { SWEEP_EDGES, SWEEP_KEPT, SWEEP_ROLE, maySweep, noteSweep, pickSweep, slideInside, sweepBody, sweepLaneWidthL, sweepLimitPerBlock } from './sweep';
import type { SweepBook } from './sweep';
import { shownNow, tierOfArrival } from './tier';
import type { TierBook } from './tier';

export * from './plan-of-level';
export * from './file';
export * from './tier';
export { eliteSlotBodies, lessonBeatS, mapShapes, stampedeLaneWidthL, walledLevel } from './plan';

/** The events that run (ruling O4): the stampede, the ring and the ambush; no gold runner before level 6. */
export const EVENT_KINDS = ['stampede', 'ring', 'ambush'] as const;
/** The kind the gold runner's event is said with (sendGold). */
export const GOLD_EVENT = 'goldRunner';
export type EventKind = (typeof EVENT_KINDS)[number];

/** Degrees in half a turn: a unit of angle, not a number of the game. */
const HALF_TURN_DEG = 180;

/** An event between its warning and its landing. */
interface Pending extends JsonObject {
  kind: EventKind;
  /** The tick its bodies land. */
  at: number;
  size: number;
  body: DataId;
  hpClass: string;
  /** Where it is centred, and its bearing (the lane's heading, the ring's open gap, the ambush's first place). */
  x: number;
  y: number;
  angle: number;
  /** The ambush: how far from that centre its bodies land. */
  d: number;
  /** The ids of the hazards that mark its warning on the ground. */
  marks: number[];
  /** The view's rectangle as it stood at the warning's start (the stampede's lane entered it then). */
  vx: number;
  vy: number;
  vw: number;
  vh: number;
  // O158 (the door `resumed`, below): the key AGAIN, true on an event whose ride was taken up from the store
  // while it waited for its landing. Its warning begins again whole on the next tick the events run
  // (warnAgain), and the key is taken off there. Absent on every other.
}

/** The key of an event's bag that says its warning begins again (Pending). */
const AGAIN = 'again';

/**
 * What an elite left with, beside its health (ENEMIES-bosses.md l.71): where it stood in the view, and the
 * words of its bag the contract names as carried (CARRY_WORDS: its timers, a land rule's note), each where
 * its bag held one, as carryOf read them and carryBack hands them back.
 */
interface Kept extends JsonObject {
  rx: number;
  ry: number;
}

/**
 * A lesson's beat begins: its end and its role, and no first tell seen yet. `eventOnly`: the lesson of a body
 * no slot of the rows brings (l.648), a flock's or a gold runner's.
 */
function beginLesson(state: State, ctx: Ctx, role: string, eventOnly = false): void {
  const own = ownOf(state);
  own.lessonUntil = state.clock.tick + ctx.ticks(lessonBeatS());
  own.lessonRole = role;
  delete own.lessonTold;
  if (eventOnly) own.eventBeatUntil = own.lessonUntil;
}

/**
 * The first tell of the lesson (l.38, "the first clear lesson tell"): while the beat runs and none was seen,
 * a body of the lesson's role that is no elite and whose card stands in its tell (Enemy.act, the contract's
 * own field) is noted once, so that the note outlives the body. The role is new on the level ("The lesson
 * slot itself may debut that role", l.646): no body of it stood in a tell before the beat.
 * PICK (ENEMIES-behaviours.md l.38, "the first clear lesson tell", says nothing of what makes a tell clear):
 * the first tell of the role that is under way in the beat, wherever its body stands. To undo: one more
 * condition in the loop below (the body on the screen, for one).
 */
function noteLessonTell(state: State): void {
  const own = ownOf(state);
  if (own.lessonRole === undefined || own.lessonTold !== undefined || state.clock.tick >= own.lessonUntil) return;
  for (const e of state.enemies) {
    if (e.gone || e.role !== own.lessonRole || e.form === 'elite' || e.form === 'namedElite') continue;
    if (e.act?.state === 'tell') {
      own.lessonTold = state.clock.tick;
      return;
    }
  }
}

/** The director's own bag (state.director.own). */
interface Own {
  /** The budget of arrivals not yet spent, in bodies. */
  acc: number;
  /** The minute the counts belong to, and the arrivals so far in each slot. */
  minute: number;
  arrivals: number[];
  /** The tick the lesson beat ends (0 when none ran). The enemies read it for the Cut-in's lesson cap. */
  lessonUntil: number;
  /**
   * The lesson of the beat (ENEMIES-behaviours.md l.38, "Give the first clear lesson tell its reserved place";
   * l.646, "The 18 s `lesson_beat_s` reserves the new role's first display and at most one active warning of
   * that new role"): the new role, and the tick the first tell of a body of that role was seen under way in
   * the beat. Absent before the level's first beat; `lessonTold` absent until that tell.
   * The enemies read them for the reserved place (a stand-in, as `lessonUntil` is: the contract names no field).
   */
  lessonRole?: string;
  lessonTold?: number;
  /** The tick the beat of the last event-only lesson ends (l.648); absent before the first. */
  eventBeatUntil?: number;
  /** The eligible mix the counts belong to (l.647; ./plan-of-level.ts, mixOf); absent while every slot sends. */
  mix?: string;
  /** The gold runners of the level (BALANCE.md l.328): how many came, and the one on the field (-1: none). */
  gold?: { sent: number; id: number };
  /** The live elites in arrival order. */
  elites: { id: number; slot: number }[];
  /** The elite slots that fell due and wait (a boss took priority, or a clear window). */
  queue: number[];
  /** No queued elite arrives before this tick, and the next held elite returns at this tick. */
  resumeAt: number;
  returnAt: number;
  /** The wave second each event kind is next due, and the wave tick the last event started. */
  next: Record<string, number>;
  lastEvent: number;
  /** The last tick of a middle boss's death (row O2706): no event is told on it or before it. Absent before the first. */
  deathUntil?: number;
  pending: Pending[];
  /** The health the cap's stopped budget has turned into so far. */
  toughness: number;
  /** What each held elite left with, in the order of state.director.heldElites. */
  kept: Kept[];
  /** The last ring that landed: its tick and the bearing of its open gap. The enemies read it (a stand-in). */
  gap: { tick: number; x: number; y: number };
  /** The Crow Sweeps of the level (./sweep.ts): the wave block of the last one and how many it has seen. */
  sweeps?: SweepBook;
  /** A sweep that is due and waits for a safe start: its size and the edge its flock tries first, drawn once. */
  sweepDue?: { size: number; edge: number };
  /**
   * O3475 (the door `resumed`): true from a take-up that found a flock formed and not yet launched to the
   * next tick the events run, where its sweep is said again (warnAgain). Absent at every other time.
   */
  sweepAgain?: true;
  /**
   * On a level with walls: the last ground stampede that landed, its tick and the length of its crossing in
   * L (stampedeGroup). The enemies read it (a stand-in, as `gap` is: SpawnRequest holds no such word).
   */
  crossing?: { tick: number; len: number };
  /** On a level with walls: the kinds that were due and had no place inside them, since their window opened. */
  noPlace?: string[];
  /** The kinds that were due and had room for no body under the event's cap, since their window opened (noteNoRoom). */
  noRoom?: string[];
  /**
   * The events of the level that were not held, counted by `<kind>.<why>` (NOT_HELD): absent until the first.
   * Each is said by the contract's event `eventNotHeld { kind, why }` on the tick it is counted (the lead's
   * word of Dec 4, 2026, 12:18 AM MT); the book is the director's memory of what it has said.
   */
  notHeld?: Record<string, number>;
  /** The files sent on this level so far (./file.ts): the next file's number is one more. */
  files?: number;
  /** The budget of the files on the levels the rule's row holds for (./file-budget.ts); absent on every other. */
  fileBook?: FileBook;
  /** True once the land's rule was met on this run and `landRuleMet` said (./rule-met.ts); absent before. */
  ruleMet?: true;
  /**
   * The tougher tier's book of the level (./tier.ts, TierBook): the roles whose tougher form was shown and
   * the tick the beat of the last first showing ends (`tier_first_beat_s`). Absent until the level's first
   * tougher arrival of a role of the waves, so on every level under the tier's first.
   */
  tier?: TierBook;
}

const ownOf = (state: State): Own => state.director.own as unknown as Own;

function levelOf(state: State, ctx: Ctx): LevelData {
  return ctx.data.level(state.meta.start.level);
}

function waveS(state: State, ctx: Ctx): number {
  return state.clock.wave / ctx.data.stepHz;
}

/** How far a box lies past the edge of the view (0 or less: some of it is inside). */
function pastEdge(state: State, pos: Vec, radius: number): number {
  return Math.max(Math.abs(pos.x - state.view.x) - state.view.w / 2 - radius, Math.abs(pos.y - state.view.y) - state.view.h / 2 - radius);
}

/** The bodies the enemies module moves that are on the field. */
function bodies(state: State): Enemy[] {
  // A part (contract 3A3: a thing an elite planted) is no body of the field: it stands in no cap and leaves
  // with the body that holds it.
  return state.enemies.filter((e) => e.owner === 'enemies' && !e.gone && e.form !== 'part');
}

/**
 * The caps (BALANCE.md l.297 to l.301). PICK (the plan names "Cap, ordinary" and "Cap during an event" and says
 * no more of which bodies each one counts): the arrivals of the waves and the elites stop at the ordinary
 * cap, counted over every body of the field; only the bodies of an event may take the count past it, up to the
 * event's cap.
 */
export function ordinaryCap(state: State): number {
  return state.meta.capRow.ordinary;
}

/**
 * The bodies the warnings that run have promised (the manager's ruling BUILD-47 (b), Dec 4, 2026: "no warning
 * is shown for a body that is not born"; BALANCE.md l.340, "which always show their 1.0 s landing ring
 * first"): the count each event was told with, until it lands.
 */
function promised(state: State): number {
  return ownOf(state).pending.reduce((n, p) => n + p.size, 0);
}

/**
 * The births the casts under way have promised (the manager's BUILD-53, point 10, as the lead told it on Dec
 * 4, 2026, 8:47 AM MT: "THE PROMISE IS OF THE BIRTH: the count told is the count born (told places count as
 * taken from the tell on)"): a place under the cap for each circle a cast has laid, from its tell to its
 * births. The count is the contract's word (R97, EnemiesModule.promisedBirths: "The director reads this word
 * and no bag of a body's `ai`"; "absent is 0": a module that summons nothing holds no word).
 */
function promisedBirths(state: State, ctx: Ctx): number {
  return ctx.modules.enemies.promisedBirths?.(state) ?? 0;
}

/**
 * The room an event that falls due has: what the event's cap leaves over the bodies on the field (addendum
 * 017, rule 1: the cap "is of the bodies the director lays"), over those a running warning has promised and
 * over the births a cast has promised.
 */
function eventRoom(state: State, ctx: Ctx): number {
  return Math.max(0, state.meta.capRow.event - bodies(state).length - promised(state) - promisedBirths(state, ctx));
}

/**
 * Where the arrivals of the waves and the scripted bodies stop: the ordinary cap, and never in the room a
 * running warning has promised its bodies (BUILD-47 (b)). With the plan's rows the ordinary cap is always
 * the lower: no event is larger than what the event's cap holds over the ordinary one. Nor in the room a cast
 * has promised its births (BUILD-53, point 10 (b); promisedBirths): the count they stop at is lower by those.
 */
function arrivalsCap(state: State, ctx: Ctx): number {
  return Math.min(ordinaryCap(state), state.meta.capRow.event - promised(state)) - promisedBirths(state, ctx);
}

/**
 * The rider's heading: where he rides, or the way forward when he stands still (BALANCE.md l.338, "the 120
 * degree arc ahead of where the knight is riding"; GAME-PLAN-systems.md l.92, "Facing is the last direction
 * ridden; he keeps it while standing still"; addendum 036, rule 6).
 * PICK (addendum 036, rule 6 names the reader and leaves the reading to its owner; the lead took this one on
 * Dec 5, 2026, 10:57 PM MT): a rider who moves gives his velocity as before; one who stands gives the way
 * forward, the contract's one function of it (rider.dir, or what is told while a side is told).
 * To undo: the last lines back to `state.rider.facing > 0 ? 0 : Math.PI`.
 */
function heading(state: State): number {
  const v = state.rider.vel;
  if (v.x !== 0 || v.y !== 0) return atan2(v.y, v.x);
  const way = wayForward(state);
  return atan2(way.y, way.x);
}

/**
 * True when a body's circle at the place lies strictly inside the level's walls (the walls' seam, the
 * contract's insideBounds; BALANCE-feel.md l.398, "ordinary spawns remain strictly inside the map walls").
 * An Open Field has no bounds and every place is inside; a way with no wall holds nobody.
 */
function insideWalls(state: State, place: Vec, radius: number): boolean {
  return insideBounds(state.field.bounds, place.x, place.y, radius);
}

/**
 * A spawn place (BALANCE.md l.336 to l.339; BALANCE-feel.md l.398): on a ring just outside the screen edge, the
 * whole body spawn_ring_margin_L past it; spawn_ahead_share of the places fall in the arc of spawn_ahead_arc_deg
 * ahead of the rider's heading, the others anywhere round the ring. Two numbers of the stream `spawn.place` each.
 *
 * On a level with walls (l.398: "On Walled Courtyard and Bridge, ordinary spawns remain strictly inside the
 * map walls at legally off-camera locations (never inside solid props and never through solid Plunderer
 * escape gates) ...; if a spawn arc has no legally off-camera spot inside the walls on a given tick, that
 * spawn shifts to another open off-camera arc or defers"): the place drawn is legal when the body's circle
 * is strictly inside the walls there AND the field gives the place back unmoved (the contract's word of the
 * seam, ground.ts insideBounds); never a place moved inward, which might lie on the screen. A place that is
 * not legal shifts to the next arc, and with none legal the answer is null: the arrival defers, and its
 * caller asks again on a later tick. On an Open Field (no bounds) nothing of this is asked and the place is
 * the one it was before the seam, draw for draw.
 * PICK (l.398 says "another open off-camera arc" and names neither the arcs nor their order): the arcs are
 * the screen's four edges, as an elite's return counts them (ENEMIES-bosses.md l.71, "the next clear edge
 * going clockwise"): the bearing drawn is turned a quarter turn clockwise, as the player sees it, edge by
 * edge, and the first legal place is taken. No draw more. To undo: another order in the loop below.
 */
export function spawnPlace(state: State, ctx: Ctx, radius: number): Vec | null {
  return placeOnBearing(state, ctx, spawnBearing(state, ctx), radius);
}

/** The bearing of a spawn place from the view's centre: the two numbers of the stream `spawn.place` (spawnPlace). */
function spawnBearing(state: State, ctx: Ctx): number {
  const stream = ctx.stream('spawn.place');
  const ahead = stream.next() < ctx.data.number('spawn_ahead_share');
  const u = stream.next();
  const arc = (ctx.data.number('spawn_ahead_arc_deg') * Math.PI) / HALF_TURN_DEG;
  return ahead ? heading(state) + (u - 1 / 2) * arc : u * 2 * Math.PI;
}

/** The spawn place on a bearing drawn (spawnPlace, whose words these are); it draws nothing. */
function placeOnBearing(state: State, ctx: Ctx, angle: number, radius: number): Vec | null {
  const out = ctx.data.number('spawn_ring_margin_L') + radius;
  if (state.field.bounds === undefined || state.field.bounds === null) {
    // A point a solid blocks is skipped (ENEMIES-behaviours.md l.29): the place goes out along its own bearing
    // to the first free one, so it is never nearer the screen than the ring. No draw more.
    return freeOutward(state, ctx, edgePoint(state, angle, out), radius, cos(angle), sin(angle));
  }
  for (let turn = 0; turn < EDGES_CLOCKWISE.length; turn++) {
    const at = edgePoint(state, angle + (turn * 2 * Math.PI) / EDGES_CLOCKWISE.length, out);
    if (insideWalls(state, at, radius) && freeAt(state, ctx, at, radius)) return at;
  }
  return null;
}

/**
 * A spawn place for a body of the waves, or null when the place drawn is no legal one (ENEMIES-behaviours.md
 * l.647, "When a role's next placement has no legal spawn point"; l.29, "Skip blocked or unsafe points").
 * PICK (l.647 names no test of "legal"): the place spawnPlace draws, which lies past the screen's edge by the
 * ring's law, is legal when no solid blocks it there (freeAt); spawnPlace has gone outward on its bearing
 * as far as the solids' window reaches, so a place still blocked has no free one on that bearing. One draw
 * a role and a tick. To undo: give spawnPlace's place whatever the field says of it.
 */
function legalPlace(state: State, ctx: Ctx, radius: number): Vec | null {
  const at = spawnPlace(state, ctx, radius);
  return at !== null && freeAt(state, ctx, at, radius) ? at : null;
}

/** True when the field says a body of this radius is free of every solid at this place (no field's word: free). */
function freeAt(state: State, ctx: Ctx, place: Vec, radius: number): boolean {
  const got = ctx.modules.field.freePlace?.(state, ctx, place, radius);
  return got === undefined || (got.x === place.x && got.y === place.y);
}

/**
 * A place off the screen that no solid blocks (ENEMIES-behaviours.md l.29: "Skip blocked or unsafe points
 * ... never pop in on screen"; contract 2, FieldModule.freePlace: the place itself comes back when it is
 * clear): the place asked when it is free, else the first free one outward from it along the unit way
 * (ux, uy), which leads away from the screen.
 * PICK (l.29 says to skip a blocked point and names no next one): the next points lie on the same bearing,
 * one body radius apart, as far as the solids' window reaches past the view (solidsReach); the field's own
 * nearest free place is not taken here, because it may lie nearer the screen than the place asked. A flier's
 * place is read as a ground body's: the director reads bodies by their data ids and not whether they fly.
 * With none free on the way the last is given, and enemies.spawn puts the body clear.
 * R126 (the lead's ruling of Dec 4, 2026, 7:56 PM MT: "R126 is the exact cut of the march"): a point whose
 * centre is past a wall, on a way that does not lead back across that wall, is never free and neither is any
 * point after it, for the field holds a thing inside the walls (pastWalls); the field is not asked there and
 * the march is walked to its end by the same sums, so the place given is the place given before, to the last
 * bit (tests/sim/director/march.test.ts holds the plain march as the judge). MEASURED Dec 4, 2026, on LA1.3
 * at the top wall: 647 asks of the field a waiting step before, 66 after; no place, draw or tick moved.
 */
export function freeOutward(state: State, ctx: Ctx, place: Vec, radius: number, ux: number, uy: number): Vec {
  let at = place;
  const steps = radius > 0 ? Math.ceil(solidsReach(ctx.data) / radius) : 0;
  // A field with no word of free places calls every place free (freeAt): nothing is cut there.
  const held = ctx.modules.field.freePlace !== undefined;
  for (let i = 0; i < steps; i++) {
    if (held && pastWalls(state, at, ux, uy)) {
      let x = at.x;
      let y = at.y;
      for (; i < steps; i++) {
        x = x + ux * radius;
        y = y + uy * radius;
      }
      return { x, y };
    }
    if (freeAt(state, ctx, at, radius)) break;
    at = { x: at.x + ux * radius, y: at.y + uy * radius };
  }
  return at;
}

/**
 * True when a place's centre is past a wall of the level and the way (ux, uy) does not lead back across that
 * wall: every place further along the way is past it too. The field gives no such place back unmoved, whatever
 * the thing's radius (the contract's Field.bounds: "The camera's clamp, the director's spawn points, the
 * ring's slide and freePlace read it"; the field holds a thing inside the walls before it looks at a solid),
 * so freeAt is false there without the asking. A way with no wall (a null edge) and an Open Field hold nobody.
 */
function pastWalls(state: State, at: Vec, ux: number, uy: number): boolean {
  const b = state.field.bounds;
  if (b === undefined || b === null) return false;
  return (b.x0 !== null && at.x < b.x0 && ux <= 0) || (b.x1 !== null && at.x > b.x1 && ux >= 0)
    || (b.y0 !== null && at.y < b.y0 && uy <= 0) || (b.y1 !== null && at.y > b.y1 && uy >= 0);
}

/** The point where a ray from the view's centre crosses the view's rectangle grown by `out` on every side. */
function edgePoint(state: State, angle: number, out: number): Vec {
  const hx = state.view.w / 2 + out;
  const hy = state.view.h / 2 + out;
  const cx = cos(angle);
  const cy = sin(angle);
  const t = Math.min(cx === 0 ? Infinity : hx / Math.abs(cx), cy === 0 ? Infinity : hy / Math.abs(cy));
  return { x: state.view.x + cx * t, y: state.view.y + cy * t };
}

/**
 * The four edges of the screen in the order the player sees a clock's hand pass them: the lesser y is up on
 * the screen (the rider's camera, work/CAMERA.md), so from the top the hand goes to the right (the greater x),
 * the bottom (the greater y), the left, and the top again.
 */
export const EDGES_CLOCKWISE = ['top', 'right', 'bottom', 'left'] as const;
export type ScreenEdge = (typeof EDGES_CLOCKWISE)[number];

/**
 * The screen edge nearest a place given from the view's centre: the one with the least ground left to it; a
 * place level with the middle goes by the way the rider faces.
 */
export function nearestEdge(state: State, rx: number, ry: number): ScreenEdge {
  const hx = state.view.w / 2;
  const hy = state.view.h / 2;
  if (hx - Math.abs(rx) <= hy - Math.abs(ry)) return rx > 0 || (rx === 0 && state.rider.facing > 0) ? 'right' : 'left';
  return ry > 0 ? 'bottom' : 'top';
}

/** The place on an edge nearest a place given from the view's centre, the whole body `out` past the edge. */
export function placeOnEdge(state: State, edge: ScreenEdge, rx: number, ry: number, out: number): Vec {
  const hx = state.view.w / 2 + out;
  const hy = state.view.h / 2 + out;
  const cx = Math.min(Math.max(rx, -hx), hx);
  const cy = Math.min(Math.max(ry, -hy), hy);
  if (edge === 'right' || edge === 'left') return { x: state.view.x + (edge === 'right' ? hx : -hx), y: state.view.y + cy };
  return { x: state.view.x + cx, y: state.view.y + (edge === 'bottom' ? hy : -hy) };
}

/**
 * Where a held elite comes back in (ENEMIES-bosses.md l.71): "through the screen edge nearest where it left
 * ... If that edge is blocked, it enters from the next clear edge going clockwise", clockwise as the player
 * sees it (the manager's word of Dec 2, 2026, 9:39 PM MT, point 8 (a)).
 * PICK (l.71 names the edge, no place on it): on the edge it takes, the place nearest where it left. An edge
 * is blocked when that place is (`blocked` says so of a place). With all four blocked it takes the nearest
 * edge as if clear: all five elites of a level stay scheduled (l.71), so none is dropped.
 */
export function returnPlace(state: State, rx: number, ry: number, out: number, blocked: (place: Vec) => boolean): { edge: ScreenEdge; place: Vec } {
  const first = EDGES_CLOCKWISE.indexOf(nearestEdge(state, rx, ry));
  for (let turn = 0; turn < EDGES_CLOCKWISE.length; turn++) {
    const edge = EDGES_CLOCKWISE[(first + turn) % EDGES_CLOCKWISE.length]!;
    const place = placeOnEdge(state, edge, rx, ry, out);
    if (!blocked(place)) return { edge, place };
  }
  const edge = EDGES_CLOCKWISE[first]!;
  return { edge, place: placeOnEdge(state, edge, rx, ry, out) };
}

/**
 * Whether a place on the spawn edge is blocked for a body of this radius (ENEMIES-bosses.md l.71, "If that
 * edge is blocked"): a solid of the field stands there, by the field's own word (contract 2, freePlace), or
 * the place is not strictly inside the level's walls (the walls' seam; BALANCE-feel.md l.398).
 */
function edgeBlocked(state: State, ctx: Ctx, place: Vec, radius: number): boolean {
  return !insideWalls(state, place, radius) || !freeAt(state, ctx, place, radius);
}

/**
 * The window's top edge, for an elite's entry (the manager's BUILD-41B, 6 (a), Dec 4, 2026; the lead's order
 * of 1:26 AM MT: "for an ELITE's entry the window's top edge counts as blocked ... The elite's arrival is a
 * shown thing (the gold arrow, the arrival clip, the grace) and under the plates none of it is seen"): true
 * of a place on the side of the ring round the view that lies above the view's top.
 * PICK (the lead's reading, the same order: "the side of the ring round the view that lies above the view's
 * top, whole, not only the part under a plate, unless the plan says otherwise"; ENEMIES-elites.md l.18 and
 * ENEMIES-bosses.md l.71 name an edge "unblocked" and "clear" and no part of one): every place whose middle
 * is above the view's top line, which is the top side from end to end and the two ends of the upright sides
 * above that line. To undo: this one line.
 */
export function aboveTop(state: State, place: Vec): boolean {
  return place.y < state.view.y - state.view.h / 2;
}

/** The edges an elite's entry passes to from the top, as the clock's hand goes (EDGES_CLOCKWISE). */
const PAST_TOP = EDGES_CLOCKWISE.filter((edge) => edge !== 'top');

/**
 * An elite's first arrival (ENEMIES-elites.md l.18, "Each elite enters from an unblocked camera edge"; the
 * order above): a place drawn above the view's top "passes to the next clear edge clockwise, with no draw
 * more from the stream; where no other edge is clear the top is taken as today (no elite is held back for
 * this rule)". A place that is not above the top is given back as it is.
 * PICK (the order names the edge and no place on it; a drawn place has no "nearest" that would not gather
 * every arrival of the top in one corner): on the edge it takes, the place the same share of the way along
 * it as the place drawn lay along the ring's top side, both counted as the clock's hand passes them (the top
 * from the left, the right edge downward, the bottom from the right, the left edge upward), along the part
 * of the edge that lies beside the view, so never above the view's top. `out`: the whole body that far past
 * the edge. An edge is blocked when that place is (`blocked`). To undo: the three places of `along` below.
 */
export function pastTop(state: State, at: Vec, out: number, blocked: (place: Vec) => boolean): Vec {
  if (!aboveTop(state, at)) return at;
  const v = state.view;
  const share = Math.min(Math.max((at.x - (v.x - v.w / 2 - out)) / (v.w + out + out), 0), 1);
  for (const edge of PAST_TOP) {
    const place: Vec = edge === 'right' ? { x: v.x + v.w / 2 + out, y: v.y - v.h / 2 + share * v.h }
      : edge === 'bottom' ? { x: v.x + v.w / 2 - share * v.w, y: v.y + v.h / 2 + out }
        : { x: v.x - v.w / 2 - out, y: v.y + v.h / 2 - share * v.h };
    if (!blocked(place)) return place;
  }
  return at;
}

/**
 * An elite's return after a boss's fight (ENEMIES-bosses.md l.71, returnPlace; the order above): the top
 * edge counts as blocked. From the edge nearest where it left, as the clock's hand goes, the first clear
 * edge that is not the top, at the place on it nearest where it left; with no such edge the place it took
 * before this rule (returnPlace: the top where the top is clear, else the nearest edge as if clear).
 * PICK (the order names no place on the edge): on an upright edge the place nearest where it left is held
 * to the view's top line, so an elite that left above the view's top comes back beside the view and never
 * above it. To undo: the `Math.max` below.
 */
export function eliteReturnPlace(state: State, rx: number, ry: number, out: number, blocked: (place: Vec) => boolean): Vec {
  const first = EDGES_CLOCKWISE.indexOf(nearestEdge(state, rx, ry));
  for (let turn = 0; turn < EDGES_CLOCKWISE.length; turn++) {
    const edge = EDGES_CLOCKWISE[(first + turn) % EDGES_CLOCKWISE.length]!;
    if (edge === 'top') continue;
    const place = placeOnEdge(state, edge, rx, Math.max(ry, -state.view.h / 2), out);
    if (!blocked(place)) return place;
  }
  return returnPlace(state, rx, ry, out, blocked).place;
}

/** An elite's place of arrival: the place drawn (spawnPlace), passed on from the top edge (pastTop); null where none is legal. */
function elitePlace(state: State, ctx: Ctx, radius: number): Vec | null {
  const at = spawnPlace(state, ctx, radius);
  if (at === null) return null;
  return pastTop(state, at, ctx.data.number('spawn_ring_margin_L') + radius, (place) => edgeBlocked(state, ctx, place, radius));
}

/** Drop the events that wait for their landing, and their marks with them. */
function dropPending(state: State): void {
  const own = ownOf(state);
  for (const p of own.pending) {
    for (const h of state.hazards) if (p.marks.includes(h.id)) h.phase = 'spent';
  }
  own.pending = [];
}

/** How far from the view's centre a place must lie for a body of this radius to be off screen in every bearing. */
function reachOf(state: State, ctx: Ctx, r: number): number {
  return Math.sqrt(state.view.w * state.view.w + state.view.h * state.view.h) / 2 + ctx.data.number('spawn_ring_margin_L') + r;
}

/**
 * The radius a ring event lands at, round the rider: off the screen wherever the rider stands in the view,
 * so the reach from the view's centre and the rider's offset from that centre (BALANCE.md l.340: "Nothing
 * spawns inside the screen except event landings", and a ring shows no landing ring).
 */
function ringReach(state: State, ctx: Ctx, r: number): number {
  return reachOf(state, ctx, r) + hypot(state.rider.pos.x - state.view.x, state.rider.pos.y - state.view.y);
}

/** How the head row of a stampede is laid over the lane's width: the offsets of its bodies from the lane's middle line. */
function stampedeColumns(r: number): number[] {
  const width = stampedeLaneWidthL();
  const columns = Math.max(1, Math.floor(width / (2 * r)));
  const sides: number[] = [];
  for (let i = 0; i < columns; i++) sides.push((i + 1 / 2) * (width / columns) - width / 2);
  return sides;
}

/**
 * Where the head row of a stampede stands at the tell's end (BALANCE-feel.md l.114: the tell, then the screen
 * at the Sprint; l.398, the spawn rule): the place along the lane, counted from the lane's point `p` in the
 * lane's heading (`dir`, a unit vector), at which the row stands just off a view: the last place before any
 * of its bodies (at the offsets `sides` across the lane) would come nearer than `out` to the view's edge.
 * Null when no body of the row would cross the view grown by `out`: the lane does not cross that view.
 */
export function laneEntry(view: { x: number; y: number; w: number; h: number }, p: Vec, dir: Vec, sides: readonly number[], out: number): number | null {
  const hx = view.w / 2 + out;
  const hy = view.h / 2 + out;
  let first: number | null = null;
  for (const side of sides) {
    // The body's own line: from the lane's point, `side` to the left of the heading, then along it.
    const ox = p.x - dir.y * side - view.x;
    const oy = p.y + dir.x * side - view.y;
    let enter = -Infinity;
    let leave = Infinity;
    let misses = false;
    const axes: [number, number, number][] = [[ox, dir.x, hx], [oy, dir.y, hy]];
    for (const [o, d, h] of axes) {
      if (d === 0) {
        if (Math.abs(o) >= h) misses = true;
        continue;
      }
      const a = (-h - o) / d;
      const b = (h - o) / d;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
    }
    if (misses || !(enter < leave)) continue;
    if (first === null || enter < first) first = enter;
  }
  return first;
}

/** Where the bodies of an ambush land: round the place the rider stood at the warning. */
function ambushPlace(state: State, ctx: Ctx, p: Pending, i: number, radius: number): Vec {
  const a = p.angle + (2 * Math.PI * i) / p.size;
  const at = { x: p.x + cos(a) * p.d, y: p.y + sin(a) * p.d };
  // A landing is on the screen, under its ring: where a solid stands in it the field gives the nearest free
  // place (contract 2, freePlace), the same for the ring that warns and for the body that lands.
  return ctx.modules.field.freePlace?.(state, ctx, at, radius) ?? at;
}

/**
 * Where the bodies of an ambush land on a level with walls (BUILD-40, point 1: "An ambush's place that lies
 * past a wall or in a solid moves to free floor inside before its ring is laid, so each ring gets its body",
 * BALANCE.md l.340). A place is legal where the body's whole circle is strictly inside the walls, clear of
 * every solid, and on no place taken before it. A drawn place that is legal stays; another is moved.
 * Null when a place of the group finds no floor: such an ambush is not told (eventFits).
 * PICK (the ruling says the place moves "to free floor inside" and not where): first into the walls by the
 * shortest way, a body's radius clear of the wall's face, and off a solid as the field moves it (freePlace);
 * then, where that is no legal place either, to the first legal one of the places round it, a body's width
 * farther out at a time on the group's own bearings, the first toward the group's middle. No draw. To undo:
 * the body of `moved` below.
 */
function ambushAtWalls(state: State, ctx: Ctx, p: Pending, r: number): Vec[] | null {
  const b = state.field.bounds;
  const taken: Vec[] = [];
  const legal = (at: Vec): boolean => insideWalls(state, at, r) && freeAt(state, ctx, at, r) && taken.every((o) => hypot(o.x - at.x, o.y - at.y) >= 2 * r);
  // Into the walls: the middle no nearer a wall's face than a body's width.
  const within = (v: number, lo: number | null | undefined, hi: number | null | undefined): number => {
    const least = lo === null || lo === undefined ? v : Math.max(v, lo + 2 * r);
    return hi === null || hi === undefined ? least : Math.min(least, hi - 2 * r);
  };
  const held = (at: Vec): Vec => ({ x: within(at.x, b?.x0, b?.x1), y: within(at.y, b?.y0, b?.y1) });
  const moved = (drawn: Vec): Vec | null => {
    const inside = held(drawn);
    const first = ctx.modules.field.freePlace?.(state, ctx, inside, r) ?? inside;
    if (legal(first)) return first;
    const toMiddle = atan2(p.y - first.y, p.x - first.x);
    for (let k = 1; k <= p.size; k++) {
      for (let j = 0; j < p.size; j++) {
        const a = toMiddle + (2 * Math.PI * j) / p.size;
        const at = { x: first.x + cos(a) * k * 2 * r, y: first.y + sin(a) * k * 2 * r };
        if (legal(at)) return at;
      }
    }
    return null;
  };
  for (let i = 0; i < p.size; i++) {
    const a = p.angle + (2 * Math.PI * i) / p.size;
    const drawn = { x: p.x + cos(a) * p.d, y: p.y + sin(a) * p.d };
    const at = legal(drawn) ? drawn : moved(drawn);
    if (at === null) return null;
    taken.push(at);
  }
  return taken;
}

/**
 * The body of an event (BALANCE.md l.325 to l.327; ruling O4: the taught bodies): the ring is Fodder; the
 * stampede Fodder or Light, by a draw; the ambush Light or Medium. A class the level has not taught falls to
 * its first body.
 * The ambush (the manager's ruling of Dec 2, 2026, 8:44 PM MT, point 8, on l.327 "6 to 10 Light or Medium"):
 * "where the level has taught both classes, draw between the two as the stampede draws between its two;
 * where it has taught one of them, that one; where neither, as built." No draw is made where there is no
 * choice, so a level that has taught one of the two draws what it drew before.
 */
export function eventBody(kind: (typeof EVENT_KINDS)[number], taught: WaveBody[], draw: (n: number) => number): WaveBody {
  const first = taught[0]!;
  const fodder = taught.find((b) => b.hpClass === 'Fodder') ?? first;
  const light = taught.find((b) => b.hpClass === 'Light');
  const medium = taught.find((b) => b.hpClass === 'Medium');
  if (kind === 'ring') return fodder;
  if (kind === 'stampede') {
    const two = [fodder, light ?? first];
    return two[draw(two.length)]!;
  }
  if (light && medium) {
    const two = [light, medium];
    return two[draw(two.length)]!;
  }
  return light ?? medium ?? first;
}

/** What brings a body to a level (levelBodies), in the order the causes are asked. */
export const LEVEL_BODY_CAUSES = ['wave', 'elite', 'event', 'gold', 'raise', 'split'] as const;
export type LevelBodyCause = (typeof LEVEL_BODY_CAUSES)[number];

/** A body a level can bear: the catalogue's id and the form it is born in, what brings it, and the body that bears it. */
export interface LevelBody {
  body: DataId;
  form: EnemyForm;
  /** The first of the causes that brings it: the waves, an elite slot, an event, the gold runner, a Summoner's raise, a Splitter's Split. */
  by: LevelBodyCause;
  /** For a raise and a split, the body that bears it; null else. */
  of: DataId | null;
}

/** The role that raises, the role it raises, and the role that splits (ENEMIES-behaviours.md l.366, l.340). */
const RAISER_ROLE = 'Summoner';
const RAISED_ROLE = 'Swarmer';
const SPLITTER_ROLE = 'Splitter';
/** The forms whose body plays its role's own cards (the enemies' tierOf): a named elite plays its own. */
const ROLE_FORMS: readonly EnemyForm[] = ['regular', 'event', 'helper', 'elite'];

/**
 * Every body a level can bear, with what those bear in turn (the lead's order O1421 of Dec 5, 2026; the
 * shape settled with the sheets' builder, 7:08 AM MT): each (body, form) once, in a fixed order, by the data
 * alone, before a State is. What this module sends: the taught bodies of the waves, the elite slots, the
 * events' bodies by every outcome of their draw (the sweep's flock in the stampede's place where the level
 * has met it), the gold runner. What those bear, followed to its end: a Summoner's raise is the swarm body
 * of its land (l.366, "local Fodder swarm bodies"), a Splitter's children are its own body (l.340), each
 * born as a regular (the enemies' spawnChild).
 * NOT HELD: the level's boss, giant or lord, their helpers and what their cards bear (levels.json's fights
 * and the boss's folders), what a named elite's card bears (the elites' folder: a summon's child, a planted
 * part), and a land rule's own. A body the level's cap or its clock never lets in is held all the same: the
 * word says what can come, not what does.
 * PICK (O1421 names "every body a level can bear" and no reading of a body one cause brings in two forms or
 * two causes bring in one): the key is (body, form), and `by` is the first cause in the order above. To undo:
 * `add`.
 */
export function levelBodies(data: SimData, level: LevelData): LevelBody[] {
  const out: LevelBody[] = [];
  const add = (body: DataId, form: EnemyForm, by: LevelBodyCause, of: DataId | null): void => {
    if (!out.some((b) => b.body === body && b.form === form)) out.push({ body, form, by, of });
  };
  const taught = taughtBodies(data, level);
  for (const b of taught) add(b.id, 'regular', 'wave', null);
  for (const slot of eliteSlots(data, level)) add(slot.body, slot.form, 'elite', null);
  const sweep = sweepBody(data, level);
  if (sweep !== null) add(sweep.id, 'event', 'event', null);
  if (taught.length > 0) {
    for (const kind of EVENT_KINDS) {
      // The stampede's turn is the sweep's on a level that has met the flock (runEvents).
      if (kind === 'stampede' && sweep !== null) continue;
      // Every outcome of the kind's draw: the draw names its own count.
      let outcomes = 1;
      for (let k = 0; k < outcomes; k++) {
        const body = eventBody(kind, taught, (n) => {
          if (n > outcomes) outcomes = n;
          return k < n ? k : n - 1;
        });
        add(body.id, 'event', 'event', null);
      }
    }
  }
  const runner = goldRunner(data, level);
  if (runner !== null && taught.some((b) => b.id === runner.id)) add(runner.id, 'regular', 'gold', null);
  const raised = landBodyOfRole(data, level, RAISED_ROLE);
  for (let i = 0; i < out.length; i++) {
    const { body, form } = out[i]!;
    if (!ROLE_FORMS.includes(form)) continue;
    const role = roleOfBody(data, level, body);
    if (role === RAISER_ROLE && raised !== null) add(raised, 'regular', 'raise', body);
    if (role === SPLITTER_ROLE) add(body, 'regular', 'split', body);
  }
  return out;
}

/**
 * The ring's mark, in view (BALANCE-feel.md l.105: an attack that comes from off the screen paints "its
 * lane/line danger mark for the full tell duration"; a mark where the bodies land, past the view's corner,
 * is never seen). The ring lands `reach` L from the rider, off the screen, and closes on him.
 * PICK (BALANCE.md l.326 and BALANCE-feel.md l.105 give the mark no place): the mark is the widest ring about
 * the rider that the rectangle shown holds whole clear of the top HUD strip, as thick as a body (its outer
 * edge on the nearest side of state.view, the strip's lower edge for the top), and never wider than where the
 * bodies land. Its gap is the ring's own: the bearing and the
 * width the bodies keep open as they close through it (`gapDir`, `gapL`); `landR` says where they land.
 */
function ringMark(state: State, r: number, reach: number): { kind: 'ring'; x: number; y: number; rInner: number; rOuter: number } {
  const { x, y } = state.rider.pos;
  const v = state.view;
  // The top HUD strip lies over the top of the rectangle shown (work/CAMERA.md: base.hudTop is its height at
  // 1.00x, so times the zoom on the ground; up is the lesser y, as the rider's step moves the centre up).
  const top = v.y - v.h / 2 + v.base.hudTop * v.zoom;
  const side = Math.min(v.x + v.w / 2 - x, x - (v.x - v.w / 2), v.y + v.h / 2 - y, y - top);
  const rOuter = Math.max(2 * r, Math.min(side, reach + r));
  return { kind: 'ring', x, y, rInner: rOuter - 2 * r, rOuter };
}

/**
 * The ground marks of an event's warning (BALANCE.md l.325 to l.327): hazards in their tell that never go
 * live (liveAt and endAt are the landing tick) and deal nothing (raw 0). The stampede: its lane across the
 * screen, stampede_lane_wide_L wide. The ring: round the rider and in view (ringMark), with the bearing and
 * the width of its open gap in `own`. The ambush: a landing ring at each place a body lands.
 * PICK (BALANCE.md l.325 to l.327 name the marks and give the lane's width and the gap, no other size): the
 * lane goes through the place the rider stood at the warning; the ring's mark is as thick as a body and
 * follows the rider and the view until the ring lands; a landing ring has the radius of the body that lands on it.
 */
function markEvent(state: State, ctx: Ctx, p: Pending): void {
  const data = ctx.data;
  const r = bodyRadius(data, p.hpClass, 'event');
  const reach = reachOf(state, ctx, r);
  const mark = (attack: string, shape: Parameters<typeof addHazard>[1]['shape'], more: JsonObject): Hazard => {
    const h = addHazard(state, {
      ownerId: -1, owner: 'enemies', attack, class: 'Graze', phase: 'tell', shape, liveAt: p.at, endAt: p.at, once: false,
      raw: 0, own: { event: p.kind, ...more },
    });
    p.marks.push(h.id);
    return h;
  };
  // On a level with walls no mark of an event shows past a wall (the lead's ruling of Dec 3, 2026, 11:57 PM
  // MT, 2 (a): "every mark laid ... is strictly inside the walls, and each mark gets its body on the tick it
  // promises"). An Open Field has no walls, and every mark is laid as it was.
  const walled = hasWalls(state);
  if (p.kind === 'stampede') {
    const cx = cos(p.angle);
    const cy = sin(p.angle);
    const dx = p.x - state.view.x;
    const dy = p.y - state.view.y;
    const half = reach + Math.sqrt(dx * dx + dy * dy);
    const lane = { kind: 'capsule' as const, x0: p.x - cx * half, y0: p.y - cy * half, x1: p.x + cx * half, y1: p.y + cy * half, r: stampedeLaneWidthL() / 2 };
    // The lane ends at a wall: its middle line is cut to the walls' rectangle drawn in by the lane's half
    // width, so that the whole capsule, round ends and all, lies inside (a capsule has no centre the
    // contract's clip could cut it from: clip.ts, clipCentre).
    const laid = walled ? laneInside(state, lane) ?? lane : lane;
    // The stampede's mark, as the Crow Sweep's band carries it (the lead's ruling of 9:37 PM MT, Dec 3: "the
    // edge chevron reads mark.kind stampede"): the lane's own rectangle as it is laid, end to end and as wide.
    mark('Stampede lane', laid, { dir: p.angle }).mark = { kind: 'stampede', shape: shapeBox(laid.x0, laid.y0, laid.x1, laid.y1, laid.r), from: state.clock.tick };
  } else if (p.kind === 'ring' && walled) {
    // The born arcs, as deep as the ring's ranks (ringAtWalls).
    ringAtWalls(state, ctx, p);
  } else if (p.kind === 'ring') {
    const landR = ringReach(state, ctx, r);
    const ring = mark('Ring', ringMark(state, r, landR), { gapDir: p.angle, gapL: data.number('ev_ring_gap_L'), landR });
    // Contract 3 (H10; BALANCE.md l.325): the gap of the ring on the hazard itself, as the scene reads it.
    ring.gapDir = p.angle;
    ring.gapL = data.number('ev_ring_gap_L');
  } else {
    // On a level with walls each place is moved to free floor inside before its ring is laid, and kept for
    // the landing (ambushAtWalls): each ring gets its body.
    const inside = walled ? ambushAtWalls(state, ctx, p, r) ?? [] : null;
    // Kept in the event's own bag as `places`, x then y in the bodies' order; an Open Field's event has none.
    if (inside) p['places'] = inside.flatMap((at) => [at.x, at.y]);
    for (let i = 0; i < (inside ? inside.length : p.size); i++) {
      const at = inside ? inside[i]! : ambushPlace(state, ctx, p, i, r);
      mark('Landing ring', { kind: 'circle', x: at.x, y: at.y, r }, {});
    }
  }
}

/** True on a level with walls: the state has bounds (the walls' seam). An Open Field has none. */
function hasWalls(state: State): boolean {
  return state.field.bounds !== undefined && state.field.bounds !== null;
}

/** How many bodies a ring lands with on this tick: the count it was given, never past the event's cap. */
function ringCount(state: State, p: Pending): number {
  return Math.min(p.size, Math.max(0, state.meta.capRow.event - bodies(state).length));
}

/**
 * What a ring on a level with walls is asked with (./ring.ts), by the rider's place and the view of this tick:
 * a body may be born where its whole circle is strictly inside the walls and clear of every solid; the gap's
 * lane lies on the floor where the whole of it is strictly inside the walls; and it is clear where nothing
 * that stands on the floor is met on it. What stands on the floor is every solid of the state's window and
 * every live barrier (solidsOf) that stops a ground body and is no edge of the map (the contract's rows,
 * SOLID_STOPS: a wall and a gate stop a flier too, and they are asked by the bounds).
 */
function ringAsk(state: State, ctx: Ctx, p: Pending, r: number, size: number): RingAsk {
  const centre = { x: state.rider.pos.x, y: state.rider.pos.y };
  const reach = ringReach(state, ctx, r);
  const gapL = ctx.data.number('ev_ring_gap_L');
  return {
    centre, reach, size, r, gapL, drawn: p.angle,
    free: (place) => insideWalls(state, place, r) && freeAt(state, ctx, place, r),
    floor: (from, to, half) => insideWalls(state, from, half) && insideWalls(state, to, half),
    clear: (from, to, half) => firstHit(solidsOf(state).filter((solid) => stopsGround(solid) && !stopsFlier(solid)), from.x, from.y, to.x, to.y, half) === null,
  };
}

/** Where a ring lands on a level with walls, by the rider's place and the view of this tick (./ring.ts). */
function ringPlan(state: State, ctx: Ctx, p: Pending): RingPlan {
  const r = bodyRadius(ctx.data, p.hpClass, 'event');
  return planRing(ringAsk(state, ctx, p, r, ringCount(state, p)));
}

/**
 * The marks of a ring on a level with walls, laid at the warning and laid again on every tick until it lands,
 * for the ring lands round the rider where he then is (BUILD-40, point 1: "its mark is the arc that is born,
 * as deep as its ranks, and nothing past a wall"). A ring that no wall cuts is marked as on an Open Field, one
 * ring with its gap, as deep as its ranks. A ring that is cut is marked by one sector for each born arc, round
 * the rider and in view as the ring's mark is (ringMark); the gap is the bare place between two of them. Each
 * carries the walls' clip, so the half slot a sector reaches past its last body never shows past a wall.
 * The hazards stay the same from tick to tick (the first for the first arc, and on): one more is laid when an
 * arc more is born, and one too many is spent.
 * The first of them carries the gap's bearing and width and the landing radius in `own` (`gapDir`, `gapL`,
 * `landR`), with the born arcs as `arcs` (the bearing of each one's middle and half its angle, in turn).
 */
function ringAtWalls(state: State, ctx: Ctx, p: Pending): RingPlan {
  const data = ctx.data;
  const r = bodyRadius(data, p.hpClass, 'event');
  const landR = ringReach(state, ctx, r);
  const plan = ringPlan(state, ctx, p);
  // As deep as its ranks: ringMark lays a band two of its radii deep.
  const band = ringMark(state, Math.max(1, plan.ranks) * r, landR);
  const gapL = data.number('ev_ring_gap_L');
  // The bare place between the two sectors beside the gap is the gap's width at the mark's middle, as the
  // whole ring's mark shows its gap (the scene's reading of H10: the gap's width over the radius).
  const mid = (band.rInner + band.rOuter) / 2;
  const bare = mid > 0 ? Math.min(Math.PI, gapL / 2 / mid) : Math.PI;
  const shapes: Hazard['shape'][] = [];
  if (plan.uncut || plan.arcs.length === 0) shapes.push(band);
  else {
    for (const arc of plan.arcs) {
      const from = Math.max(arc.from, bare);
      const to = Math.min(arc.to, 2 * Math.PI - bare);
      if (from < to) shapes.push({ kind: 'sector', x: band.x, y: band.y, rInner: band.rInner, rOuter: band.rOuter, dir: plan.gap + (from + to) / 2, halfAngle: (to - from) / 2 });
    }
    if (shapes.length === 0) shapes.push(band);
  }
  const laid = state.hazards.filter((h) => p.marks.includes(h.id) && h.phase !== 'spent');
  const arcs = shapes.flatMap((shape) => (shape.kind === 'sector' ? [shape.dir, shape.halfAngle] : []));
  for (let i = 0; i < Math.max(shapes.length, laid.length); i++) {
    const shape = shapes[i];
    let h = laid[i];
    if (shape === undefined) {
      h!.phase = 'spent';
      p.marks = p.marks.filter((id) => id !== h!.id);
      continue;
    }
    if (h === undefined) {
      h = addHazard(state, {
        ownerId: -1, owner: 'enemies', attack: 'Ring', class: 'Graze', phase: 'tell', shape, liveAt: p.at, endAt: p.at, once: false,
        raw: 0, own: { event: p.kind }, clip: 'walls',
      });
      p.marks.push(h.id);
    }
    h.shape = shape;
    h.own = i === 0 ? { event: p.kind, gapDir: plan.gap, gapL, landR, arcs } : { event: p.kind };
    // Contract 3 (H10): the gap on the hazard itself where the mark is the whole ring; a sector ends at the gap.
    if (shape.kind === 'ring') {
      h.gapDir = plan.gap;
      h.gapL = gapL;
    } else {
      delete h.gapDir;
      delete h.gapL;
    }
  }
  return plan;
}

/**
 * A lane's capsule cut to the level's walls: its middle line kept where it lies inside the walls' rectangle
 * drawn in by the capsule's radius on every side that has a wall, so that the whole capsule is inside. Null
 * when no part of the line is (a lane that runs along a wall nearer than its half width).
 */
function laneInside<T extends { x0: number; y0: number; x1: number; y1: number; r: number }>(state: State, lane: T): T | null {
  const b = state.field.bounds;
  if (b === undefined || b === null) return lane;
  const dx = lane.x1 - lane.x0;
  const dy = lane.y1 - lane.y0;
  // The share of the line, from 0 at its first end to 1 at its second, that lies inside every wall.
  let from = 0;
  let to = 1;
  const cut = (start: number, d: number, least: number | null, most: number | null): void => {
    for (const [limit, sign] of [[least, 1], [most, -1]] as const) {
      if (limit === null) continue;
      // Inside when sign * (start + t * d - limit) >= r.
      const need = lane.r - sign * (start - limit);
      const rate = sign * d;
      if (rate === 0) {
        if (need > 0) to = -1;
      } else if (rate > 0) from = Math.max(from, need / rate);
      else to = Math.min(to, need / rate);
    }
  };
  cut(lane.x0, dx, b.x0, b.x1);
  cut(lane.y0, dy, b.y0, b.y1);
  if (!(from < to)) return null;
  return { ...lane, x0: lane.x0 + dx * from, y0: lane.y0 + dy * from, x1: lane.x0 + dx * to, y1: lane.y0 + dy * to };
}

function request(state: State, ctx: Ctx, body: DataId, form: EnemyForm, pos: Vec, slot: number, hp: number | null = null, hpMult: number | null = null, heading: Vec | null = null): Enemy {
  const mult = hpMult ?? hpGrowth(ctx.data, levelOf(state, ctx), waveS(state, ctx));
  // The way a body rides in from its edge (contract 3, E1, SpawnRequest.heading): a stampede's, a sweep's.
  const way = heading ? { heading: { x: heading.x, y: heading.y } } : {};
  // The tougher tier by the clock (./tier.ts): what this arrival is on this tick, asked before the body is
  // born. Every body the director asks for passes here, so every one is asked; a form that holds no tier
  // (an elite that returns, for one) is answered plain there.
  const own = ownOf(state);
  const level = levelOf(state, ctx);
  const tier = tierOfArrival(state, ctx, level, body, form, own.tier ?? null, state.clock.tick < own.lessonUntil);
  // The word of the body (the contract's SpawnRequest.tougher: "Who asks writes it ...; the enemies read it at
  // the spawn and copy it to Enemy.tougher"): asked here and never written on the body by this module; a
  // plain asking leaves the word out (l.643, l.645: a body keeps the tier it came with).
  const word = tier === 'plain' ? {} : { tougher: true as const };
  const e = ctx.modules.enemies.spawn(state, ctx, { body, form, pos, hpMult: mult, hp, slot, ...way, ...word });
  // The first showing of a role's tougher form on this level: the role noted, the beat begun (the pick 8).
  if (tier === 'first') own.tier = shownNow(state, ctx, level, body, own.tier ?? null);
  return e;
}

/**
 * Make room under the cap for a scripted body: the newest ordinary body off screen leaves in silence.
 * ROW O3697 (the keeper's, Dec 13, 2026, 9:10 AM MT): the gold runner on the field is no ordinary body here.
 * He is asked for with the form 'regular' (sendGold, below) and is the newest such body, off screen, on the
 * steps after he comes, so this room took him first: he left in silence, neither killed nor escaped
 * (ENEMIES-behaviours.md l.488, "Do not escape before that clock expires"; BALANCE.md l.197, his purse "if
 * killed", "nothing if it escapes": he leaves the field by those two ways and no third).
 * PICK (BALANCE.md l.297 to l.301 name the caps and say nothing of who leaves for a scripted body): the room
 * is made of the newest ordinary body that is not the runner; where the runner is the only one, nobody
 * leaves and the scripted body comes all the same, as it did on a field with no ordinary body at all. To
 * undo: the runner's id out of the filter.
 */
function makeRoom(state: State, ctx: Ctx): void {
  const all = bodies(state);
  if (all.length < arrivalsCap(state, ctx)) return;
  const runner = ownOf(state).gold?.id;
  const ordinary = all.filter((e) => e.form === 'regular' && e.id !== runner);
  const out = [...ordinary].reverse().find((e) => pastEdge(state, e.pos, e.radius) >= 0) ?? ordinary[ordinary.length - 1];
  if (out) ctx.modules.enemies.remove(state, ctx, out.id, 'silent');
}

/**
 * An elite of the level's slot arrives. False when it has no legal place on this tick (a level with walls,
 * spawnPlace; BALANCE-feel.md l.398, "or defers"): it stays due and is asked again on the next tick.
 */
function arriveElite(state: State, ctx: Ctx, slot: number): boolean {
  const level = levelOf(state, ctx);
  const def = eliteSlots(ctx.data, level)[slot];
  if (!def) return true;
  const place = elitePlace(state, ctx, bodyRadius(ctx.data, def.hpClass, def.form));
  if (place === null) return false;
  makeRoom(state, ctx);
  const e = request(state, ctx, def.body, def.form, place, slot);
  ownOf(state).elites.push({ id: e.id, slot });
  // The veteran's word (events.ts, Contract 3, V5: "`veteran` is true when the elites' data names this one
  // the veteran; absent else"; ENEMIES-elites.md l.24, "Starting on Level 6 of each land, named elites
  // appear in veteran trim"): a named body of the slots on a level of its land from the data's
  // `elite_veteran_from_level` on, the level the elites' own hand reads its cards by. No key at all else.
  const veteran = def.form === 'namedElite' && level.level >= ctx.data.number('elite_veteran_from_level');
  ctx.emit({ type: 'eliteArrived', id: e.id, body: e.body, slot, ...(veteran ? { veteran } : {}) });
  return true;
}

/**
 * Why an event was not held: no place inside the walls in its whole window. `walled` is the contract's second
 * word (eventNotHeld), which the walls' rev sent for the gold runner on a level with walls: since THE GATE'S
 * REV he is sent there (ENEMIES-behaviours.md l.488, the gates ride with him) and no rule sends it.
 */
export const NOT_HELD = { noPlace: 'noPlace', walled: 'walled' } as const;

/** The key of a count of `own.notHeld`. */
export const notHeldKey = (kind: string, why: string): string => `${kind}.${why}`;

/**
 * One event more that was not held: said once by the contract's event eventNotHeld (`kind` the word
 * eventStarted would have said), and counted in the director's own book (Own.notHeld).
 */
function notHeld(state: State, ctx: Ctx, kind: string, why: keyof typeof NOT_HELD): void {
  const book = (ownOf(state).notHeld ??= {});
  book[notHeldKey(kind, why)] = (book[notHeldKey(kind, why)] ?? 0) + 1;
  ctx.emit({ type: 'eventNotHeld', kind, why: NOT_HELD[why] });
}

/** A kind that is due had no place inside the walls on this tick: noted until it is told or its window closes. */
function noteNoPlace(state: State, kind: string): void {
  const own = ownOf(state);
  if (!(own.noPlace ??= []).includes(kind)) own.noPlace.push(kind);
}

/** A kind was told, or its window closed: its note of no place goes. */
function dropNoPlace(state: State, kind: string): void {
  const own = ownOf(state);
  if (!own.noPlace) return;
  own.noPlace = own.noPlace.filter((k) => k !== kind);
  if (own.noPlace.length === 0) delete own.noPlace;
}

/** The word an event with room for none is counted not held under (Own.notHeld, `<kind>.noRoom`). */
export const NO_ROOM = 'noRoom';

/**
 * A kind that is due had room for no body on this tick: noted until it is told or its window closes.
 * PICK (the manager's ruling BUILD-47 (b) and BUILD-40 point 1 (b) give each wait a name and say nothing of
 * a window that saw both): the note of the last tick it was asked stands, and the other goes; so a kind is
 * counted not held once for a window, under the word of its last wait. To undo: the drop below, and its twin
 * in runEvents.
 */
function noteNoRoom(state: State, kind: string): void {
  const own = ownOf(state);
  dropNoPlace(state, kind);
  if (!(own.noRoom ??= []).includes(kind)) own.noRoom.push(kind);
}

/** A kind was told, or waits for another cause, or its window closed: its note of no room goes. */
function dropNoRoom(state: State, kind: string): void {
  const own = ownOf(state);
  if (!own.noRoom) return;
  own.noRoom = own.noRoom.filter((k) => k !== kind);
  if (own.noRoom.length === 0) delete own.noRoom;
}

/**
 * The window of an event with room for none (the manager's ruling BUILD-47 (b), Dec 4, 2026: "An event with
 * room for none waits unsaid in its window, as one with no place does (BUILD-40 1 (b)), and is counted not
 * held, under a name of its own, if the window closes"): the window of closeWindows, below, and its close:
 * counted once under `<kind>.noRoom`, the kind's clock one turn on, a sweep's draws made anew.
 * The contract's eventNotHeld is said with it once NOT_HELD_WHYS holds the word. A stand-in until then (asked
 * of the contract's agent, Dec 4, 2026, 6:16 AM MT): the count stands in the director's own book alone.
 */
function closeNoRoom(state: State, ctx: Ctx, now: number): void {
  const own = ownOf(state);
  if (!own.noRoom) return;
  const noted = own.noRoom;
  for (const kind of EVENT_KINDS.filter((k) => noted.includes(k))) {
    const every = ctx.data.number(`ev_${kind}_every_s`);
    if (now < own.next[kind]! + every) continue;
    own.next[kind] = own.next[kind]! + every;
    dropNoRoom(state, kind);
    if (kind === 'stampede') delete own.sweepDue;
    const book = (own.notHeld ??= {});
    const key = notHeldKey(kind, NO_ROOM);
    book[key] = (book[key] ?? 0) + 1;
    const why = NOT_HELD_WHYS.find((w) => (w as string) === NO_ROOM);
    if (why !== undefined) ctx.emit({ type: 'eventNotHeld', kind, why });
  }
}

/**
 * The window of an event with no place inside the walls (the manager's ruling BUILD-40, point 1, Dec 4, 2026:
 * "An event with no place inside waits unsaid in its window, as the sweep does, and is counted not held if
 * the window closes").
 * PICK (the ruling and ENEMIES-behaviours.md l.648, "wait for the next safe tick in that event window", name
 * no length of a window): a kind's window runs from the second it fell due to the second it would next fall
 * due (`ev_<kind>_every_s`). At its close the kind is counted not held once, its clock moves on by that one
 * turn, and the next window opens with it; a sweep's draws are made anew. To undo: the length below.
 * Only a kind that had no place inside the walls is closed so: on an Open Field every event has a place, and
 * a time that waits for a boss or for another event waits as before.
 */
function closeWindows(state: State, ctx: Ctx, now: number): void {
  const own = ownOf(state);
  if (!own.noPlace) return;
  const noted = own.noPlace;
  for (const kind of EVENT_KINDS.filter((k) => noted.includes(k))) {
    const every = ctx.data.number(`ev_${kind}_every_s`);
    if (now < own.next[kind]! + every) continue;
    own.next[kind] = own.next[kind]! + every;
    dropNoPlace(state, kind);
    if (kind === 'stampede') delete own.sweepDue;
    notHeld(state, ctx, kind, 'noPlace');
  }
}

/**
 * The steps left after this one before the level's end: how many later ticks the gap is over (BALANCE.md
 * l.330, "no two within ev_min_gap_s"), each an event told on the one before it, lie before the clear seconds
 * before the warning of the level's last boss ("none in ev_boss_clear_s before a boss warning"); null on a
 * level with no last boss. Only the last boss's window is asked: after an earlier fight the wave clock runs
 * on and a time that waited comes. The second of each later tick is reckoned as runEvents will reckon it
 * then, from the wave clock's ticks. Bound: the level's length in gaps.
 */
function stepsLeft(state: State, ctx: Ctx, level: LevelData): number | null {
  const end = level.fights.find((f) => f.last);
  if (!end) return null;
  const gap = ctx.ticks(ctx.data.number('ev_min_gap_s'));
  const clear = ctx.data.number('ev_boss_clear_s');
  let left = 0;
  const most = Math.ceil(level.lengthS / ctx.data.number('ev_min_gap_s'));
  while (left < most && end.atS - (state.clock.wave + (left + 1) * gap) / ctx.data.stepHz > clear) left += 1;
  return left;
}

/** The gold runners owed now: the level's named times that have come and whose runner has not (BALANCE.md l.328). */
function goldOwed(state: State, ctx: Ctx, level: LevelData): number {
  const runner = goldRunner(ctx.data, level);
  if (runner === null || !taughtBodies(ctx.data, level).some((b) => b.id === runner.id)) return 0;
  const now = waveS(state, ctx);
  return goldTimesS(level).slice(ownOf(state).gold?.sent ?? 0).filter((at) => now >= at).length;
}

/**
 * True on a step on which the gold runner is asked before the kinds: a runner is owed, and no more steps are
 * left after this one than runners are owed beside him. With one owed it is the step from which no later
 * step is left (the lead's ruling of Dec 8, 2026, 1:05 AM MT, row O1946); with two owed, that step and the
 * one before it (the lead's ruling of Dec 10, 2026, 10:13 AM MT, row O2014: "BALANCE.md l.328 ... names the
 * gold runners by time in the lords level (3:00, 8:30 and 11:15), so it BINDS for the second owed runner";
 * the pick it takes: "a runner goes before the kinds on as many of the last steps as runners are owed").
 */
function runnerFirst(state: State, ctx: Ctx, level: LevelData): boolean {
  const left = stepsLeft(state, ctx, level);
  if (left === null) return false;
  const owed = goldOwed(state, ctx, level);
  return owed > 0 && owed > left;
}

/**
 * O158 (the door `resumed`, below; the row's clause 2: "a warned event of the director begins its warning
 * again whole"; BALANCE.md l.340, "event landings, which always show their 1.0 s landing ring first"): an
 * event a take-up found waiting for its landing is warned anew on this tick: it lands a whole warning of its
 * kind from now, its marks are laid as at its first warning (markEvent), and it is said again.
 * PICK (the row names no tick the warning begins again on; exact-rules l.119, H1: "Do not attempt to save
 * moving attack shots or tell progress"): the first tick the events run after the take-up, and not the door
 * itself, so that no hazard of an enemy stands in the state a take-up gives before its first step. To undo:
 * call this from the door.
 * PICK (the row says "again whole" and not from where): every word of the event stands as it was saved (its
 * size, its body, its place, its bearing, the view of its first warning): nothing is drawn again, so the
 * streams of the events stand where the save left them, and the room it was told with stays promised.
 * To undo: draw a new Pending here as runEvents does.
 * PICK (BALANCE.md l.330, "No two events within 20 s of each other (`ev_min_gap_s`)", says no tick the gap
 * counts from when one event is told twice): the gap still counts from the FIRST telling (`lastEvent` is not
 * moved here), so after a take-up the next event may be told sooner after the second telling than the gap,
 * by a warning of this kind at the most, and the two land that much nearer each other. To undo: set
 * `lastEvent` to the wave's clock in the loop below.
 */
function warnAgain(state: State, ctx: Ctx): void {
  for (const p of ownOf(state).pending) {
    if (p[AGAIN] !== true) continue;
    delete p[AGAIN];
    p.at = state.clock.tick + ctx.ticks(ctx.data.number(`ev_${p.kind}_warn_s`));
    markEvent(state, ctx, p);
    ctx.emit({ type: 'eventStarted', kind: p.kind });
  }
  // O3475: a Crow Sweep whose flock a take-up found formed and not yet launched. Its flock stands where it
  // formed and marks its own lane anew for a whole warning (the enemies' crow.ts, `anew`); it is said again
  // here, on the same tick as the events above and by their two picks: the tick, and `lastEvent`, which is
  // not moved. Nothing is drawn and the sweep is not counted a second time in its wave block (own.sweeps).
  const own = ownOf(state);
  if (own.sweepAgain === true) {
    delete own.sweepAgain;
    ctx.emit({ type: 'eventStarted', kind: 'stampede' });
  }
}

/** The events: a kind that is due starts its warning; a warning that is over lands its bodies. */
function runEvents(state: State, ctx: Ctx, level: LevelData): void {
  const own = ownOf(state);
  const data = ctx.data;
  const tick = state.clock.tick;
  const now = waveS(state, ctx);
  closeNoRoom(state, ctx, now);
  const taught = taughtBodies(data, level);
  closeWindows(state, ctx, now);
  warnAgain(state, ctx);

  // PICK (BALANCE.md l.330): "no two within ev_min_gap_s" and "none in ev_boss_clear_s before a boss warning"
  // are read as: a due event waits, and starts on the first tick both hold.
  const gapOver = own.lastEvent < 0 || state.clock.wave - own.lastEvent >= ctx.ticks(data.number('ev_min_gap_s'));
  const bossNear = level.fights.some((f, i) => !state.fightsDone.includes(i) && f.atS >= now && f.atS - now <= data.number('ev_boss_clear_s'));
  // Row O2706 (the lead's ruling of Dec 10, 2026, en38: "the deaths own length, boss_death_hitstop_s +
  // boss_death_fall_s ...; no event is told, laid or born from the death until that time is over"): a kind
  // that fell due while the fight held the clock waits out the body that falls (`resume`, below, sets the tick).
  const overDeath = own.deathUntil !== undefined && tick <= own.deathUntil;
  const barred = bossNear || overDeath;
  // On a level whose roster has met the land's event-only flock, the stampede's turn is a Crow Sweep
  // (./sweep.ts, sweepBody): its flock forms at once outside an edge and its own hand marks the lane for the
  // stampede's warning and flies it (the enemies' crow.ts). A sweep that may not start waits for the next
  // safe tick (ENEMIES-behaviours.md l.648) and holds no other event back.
  const sweep = sweepBody(data, level);
  // PICK (BALANCE.md l.321 to l.332 give each kind its first time and its period, the gold runner his times,
  // `ev_min_gap_s` and `ev_boss_clear_s`, and no order among events that wait on the gap; work/OWED.md O1946;
  // the lead's yes of Dec 8, 2026, 12:30 AM MT): of the kinds due on a tick the first that may start is told,
  // in the order of EVENT_KINDS (stampede, ring, ambush), and the gold runner is sent only on a tick none of
  // the three is told (below). So a kind that came due after a runner's time goes before him where both wait
  // on one gap. To undo: order the due kinds and the runner by the time each came due (own.next and
  // goldTimesS), first due first.
  // The one place the order turns (the lead's ruling of Dec 8, 2026, 1:05 AM MT: "the runner goes before the
  // kinds on the one step from which no later gap-over step is left before the clear window that would take
  // him away; the lord level by the same rule; everywhere else the order by kind stands"; BALANCE.md l.328
  // gives the runner named times, l.325 to l.327 give a kind a first time and a period: "A kind that slips
  // by one gap loses nothing; a runner that never comes is a named thing of the plan not given").
  // PICK (the ruling names the step and not what a runner with no place on it does): the order is the
  // mirror of the one above. On a last step (runnerFirst, above) the runner is asked first; where he comes,
  // no kind is told on that step; where he has no place inside walls on this tick, the kinds are asked as
  // ever, and he is not asked a second time on the tick. To undo: hold the kinds back on a last step for
  // as long as a runner is owed.
  // PICK (the ruling of row O2014 binds the second owed runner and names no way; ENEMIES-behaviours.md l.500,
  // "One live Plunderer in a level at a time", and BALANCE.md l.328, `gold_runner_escape_s`, keep the runner
  // before him on the field past the gap, so on the last step the second is owed and may not come yet): on a
  // step the runner is asked first and does not come because the one before him is on the field, no kind is
  // told either, so the gap stays over and he comes on the first tick the other is gone, if the clear window
  // has not opened by then. Two runners are never on the field at once and never nearer than the gap. To
  // undo: drop `held` below, and a kind takes that step as before.
  const last = gapOver && !barred && runnerFirst(state, ctx, level);
  let told = last && sendGold(state, ctx, level);
  if (told) {
    own.lastEvent = state.clock.wave;
    ctx.emit({ type: 'eventStarted', kind: GOLD_EVENT });
  }
  const held = last && !told && own.gold !== undefined && own.gold.id >= 0;
  const due = gapOver && !barred && !told && !held ? EVENT_KINDS.filter((k) => now >= own.next[k]!) : [];
  for (const kind of due) {
    if (kind === 'stampede' && sweep !== null) {
      const formed = formSweep(state, ctx, sweep);
      if (formed === 'noRoom') noteNoRoom(state, kind);
      else dropNoRoom(state, kind);
      if (formed === 'noPlace' && hasWalls(state)) noteNoPlace(state, kind);
      if (formed !== 'formed') continue;
      dropNoPlace(state, kind);
      own.next[kind] = own.next[kind]! + data.number(`ev_${kind}_every_s`);
      own.lastEvent = state.clock.wave;
      ctx.emit({ type: 'eventStarted', kind });
      told = true;
      break;
    }
    // The manager's ruling BUILD-47 (b), Dec 4, 2026: "no warning is shown for a body that is not born. An
    // event with room for none waits unsaid in its window ... An event with room for a part is told by the
    // part that is born, its mark that part's alone." The room is asked before any draw is made: an event
    // that waits for room draws nothing, and holds no other event back.
    // PICK (the same ruling: "Whether a part too small to read as its event waits instead is the enemies'
    // agent's marked pick"; BALANCE.md l.325 to l.327 give each event its size and no least part of it): a
    // part of one body or more is told. To undo: ask `room < least` here, with the least a kind reads by.
    const room = eventRoom(state, ctx);
    if (room === 0) {
      noteNoRoom(state, kind);
      continue;
    }
    dropNoRoom(state, kind);
    const stream = ctx.stream('spawn.event');
    const range = data.tables.settings[`ev_${kind}_size`].value as { from: number; to: number };
    const size = Math.min(range.from + stream.int(range.to - range.from + 1), room);
    const body = eventBody(kind, taught, (n) => stream.int(n));
    const pending: Pending = {
      kind, at: tick + ctx.ticks(data.number(`ev_${kind}_warn_s`)), size, body: body.id, hpClass: body.hpClass,
      x: state.rider.pos.x, y: state.rider.pos.y, angle: stream.next() * 2 * Math.PI,
      // PICK (BALANCE.md l.327, "a group lands near the knight"): the plan gives no distance; the places lie on
      // a circle round where the rider stood at the warning, as far as he rides in the warning's time.
      d: data.number('ev_ambush_warn_s') * state.build.derived.mountSpeed, marks: [],
      vx: state.view.x, vy: state.view.y, vw: state.view.w, vh: state.view.h,
    };
    // On a level with walls an event with no place inside them lays no warning and is not said: it stays
    // due and is asked again on the next tick (eventFits), and holds no other event back, as a sweep that
    // may not form holds none. On an Open Field every event fits, and the first that is due is told.
    if (!eventFits(state, ctx, pending)) {
      noteNoPlace(state, kind);
      continue;
    }
    dropNoPlace(state, kind);
    markEvent(state, ctx, pending);
    own.pending.push(pending);
    // PICK (BALANCE.md l.325): the stampede comes "about" every ev_stampede_every_s; it is taken as written.
    own.next[kind] = own.next[kind]! + data.number(`ev_${kind}_every_s`);
    own.lastEvent = state.clock.wave;
    ctx.emit({ type: 'eventStarted', kind });
    told = true;
    break;
  }
  if (!told && !last && gapOver && !barred && sendGold(state, ctx, level)) {
    own.lastEvent = state.clock.wave;
    ctx.emit({ type: 'eventStarted', kind: GOLD_EVENT });
  }

  // The ring lands round the rider where he then is: its mark goes with him until it lands.
  for (const p of own.pending) {
    if (p.kind !== 'ring') continue;
    if (hasWalls(state)) {
      ringAtWalls(state, ctx, p);
      continue;
    }
    for (const h of state.hazards) {
      if (!p.marks.includes(h.id) || h.shape.kind !== 'ring') continue;
      // Where the ring lands goes with him too: the reach from the view's centre and his offset from it.
      const band = (h.shape.rOuter - h.shape.rInner) / 2;
      const landR = ringReach(state, ctx, band);
      h.own['landR'] = landR;
      h.shape = ringMark(state, band, landR);
    }
  }
  const landing = own.pending.filter((p) => p.at <= tick);
  if (landing.length === 0) return;
  own.pending = own.pending.filter((p) => p.at > tick);
  for (const p of landing) land(state, ctx, p);
}

/** Whether the body of this number is on the field. */
function alive(state: State, id: number): boolean {
  const e = enemyById(state, id);
  return e !== undefined && !e.gone;
}

/**
 * What stands on the field on this tick, as far as the rows ask (./plan-of-level.ts, LiveNow): a lesson's
 * beat and whether it is an event-only lesson's; the gold runner; an event in play, as the sweep counts it
 * (formSweep: a warning that runs, or a body it brought); the event-only flock (ENEMIES-behaviours.md l.649,
 * "while active"); the row's last quiet seconds.
 * PICK (l.649, "while active", names no start and no end of the flock's time): from the step its bodies form
 * outside an edge (its own hand marks the lane from then) to the step the last of them is off the field. To
 * undo: one line here.
 */
export function liveNow(state: State, ctx: Ctx, level: LevelData): LiveNow {
  const own = ownOf(state);
  const brought = bodies(state).filter((e) => e.form === 'event');
  return {
    lessonBeat: state.clock.tick < own.lessonUntil,
    eventLesson: own.eventBeatUntil !== undefined && state.clock.tick < own.eventBeatUntil,
    gold: own.gold !== undefined && own.gold.id >= 0 && alive(state, own.gold.id),
    scripted: own.pending.length > 0 || brought.length > 0,
    flock: brought.some((e) => e.role === SWEEP_ROLE),
    quiet: quietAt(level, waveS(state, ctx)),
  };
}

/**
 * The gold runner's event (BALANCE.md l.328, "Gold runner (Plunderer or loot runner) | 2:15 and 8:00 in 10
 * minute levels; 3:00, 8:30 and 11:15 in the lord level ... | 1 | `ev_gold_runner_times_s`"; l.330, the gap
 * between two events and the clear seconds before a boss, which the caller has asked): the level's gold
 * runner (./plan-of-level.ts, goldRunner: the land's Plunderer, from the level that first meets it) comes
 * alone at each of the level's times, in order; true when one came on this tick. A time that may not start
 * waits (ENEMIES-behaviours.md l.648, "If the start is obstructed, wait for the next safe tick in that event
 * window"), and none comes while the runner before it is on the field. On the level that first meets it the
 * first runner's coming is its lesson, an event-only one (l.648: "Crow Sweep on LA1 level 5 and Plunderer on
 * its first levels use their first eligible formation or gold-event time from `BALANCE.md`, not forced entry
 * at minute 1. At that time reserve the same isolated `lesson_beat_s`"; "Subsequent encounters use the
 * ordinary event clock ... not a new level lesson").
 * PICK (the contract's forms of a body name none for a runner; l.647, "Scheduled bosses, elites, Plunderer and
 * scripted formations use their own clocks; only ordinary wave arrivals earn against these shares"): the
 * runner is a body of the form `regular` in no slot (-1), so no slot's count holds it; room is made for it
 * under the cap as for an elite. To undo: the form in the request.
 * PICK (l.648 names "that event window" and no end of it): a time that waits has no end; the next time
 * comes after it. To undo: drop a time once the next is due.
 * PICK (BALANCE.md l.328, "an edge glint, gold not danger red": a picture, and the contract names no kind of
 * `eventStarted` for it): the event is said with the kind `goldRunner`. To undo: the word of GOLD_EVENT.
 */
function sendGold(state: State, ctx: Ctx, level: LevelData): boolean {
  const data = ctx.data;
  const runner = goldRunner(data, level);
  const body = runner === null ? undefined : taughtBodies(data, level).find((b) => b.id === runner.id);
  if (!body) return false;
  const own = ownOf(state);
  const book = (own.gold ??= { sent: 0, id: -1 });
  if (book.id >= 0 && !alive(state, book.id)) book.id = -1;
  const at = goldTimesS(level)[book.sent];
  if (at === undefined || waveS(state, ctx) < at || book.id >= 0) return false;
  // No legal place on this tick (a level with walls, spawnPlace): the time waits, as an obstructed start does.
  const place = spawnPlace(state, ctx, bodyRadius(data, body.hpClass, 'regular'));
  if (place === null) return false;
  makeRoom(state, ctx);
  const e = request(state, ctx, body.id, 'regular', place, -1);
  // The lesson's beat is held at his first time on the first level that sends him (goldLessonLevel).
  if (book.sent === 0 && level.level === goldLessonLevel(data, level.landCode)) beginLesson(state, ctx, body.role, true);
  book.sent += 1;
  book.id = e.id;
  return true;
}

/**
 * Form the flock of a Crow Sweep now, if it may start (ENEMIES-behaviours.md l.114: "One sweep per wave block
 * (`crow_sweep_limit_per_block`); one event in play. The group forms outside one screen edge, not in the
 * middle of a crowd"); `formed` when it did, `noPlace` when no edge had a place for it, `noRoom` when the event's cap had room for no body of it, `wait` when it may not start yet. The size is the stampede's (BALANCE.md l.325, one clock), never
 * past the event's cap. Each body is given its heading in its spawn request (contract 3, E1), as a
 * stampede's bodies are.
 * PICK (l.114, "one event in play", names no end of an event): an event is in play while its warning runs or
 * a body it landed lives.
 */
function formSweep(state: State, ctx: Ctx, body: { id: DataId; hpClass: string; first: boolean }): 'formed' | 'noPlace' | 'noRoom' | 'wait' {
  const own = ownOf(state);
  const data = ctx.data;
  const all = bodies(state);
  const book = own.sweeps ?? { block: -1, count: 0 };
  const inPlay = own.pending.length + (all.some((e) => e.form === 'event') ? 1 : 0);
  if (!maySweep(book, state.clock.minute, sweepLimitPerBlock(data), inPlay)) return 'wait';
  if (!own.sweepDue) {
    // The draws of a sweep, made once, on the first tick it could start: its size and the edge it tries first.
    const stream = ctx.stream('spawn.event');
    const range = data.tables.settings['ev_stampede_size'].value as { from: number; to: number };
    own.sweepDue = { size: range.from + stream.int(range.to - range.from + 1), edge: stream.int(SWEEP_EDGES.length) };
  }
  // The flock forms at once, so it is told by the part that is born; with room for none it waits unsaid in
  // its window (BUILD-47 (b); eventRoom).
  const room = eventRoom(state, ctx);
  if (room === 0) return 'noRoom';
  const size = Math.min(own.sweepDue.size, room);
  if (size === 0) return 'wait';
  const r = bodyRadius(data, body.hpClass, 'event');
  const plan = pickSweep(state.view, state.rider.pos, own.sweepDue.edge, size, r, data.number('spawn_ring_margin_L'), sweepLaneWidthL(data), all, (p) => insideWalls(state, p, r), state.field.bounds);
  if (plan === null) return 'noPlace';
  for (const pos of plan.places) request(state, ctx, body.id, 'event', pos, -1, null, null, plan.dir);
  // The event-only lesson (l.648): the first sweep of the level that first meets the flock reserves the
  // lesson's beat.
  if (body.first && book.block < 0) beginLesson(state, ctx, SWEEP_ROLE, true);
  own.sweeps = noteSweep(book, state.clock.minute);
  delete own.sweepDue;
  return 'formed';
}

/**
 * Where the head row of a stampede may start, along its lane from the lane's point, first the best
 * (BALANCE-feel.md l.114, l.398): at the tell's end it stands just off the screen where the lane enters it,
 * the whole of every body spawn_ring_margin_L past the edge.
 * PICK (the lead's, Dec 2, 2026, 10:47 PM MT, on the manager's ruling 4 of 10:43 PM MT: "A lane that no
 * longer crosses the view at the tell's end is your pick"): the lane stays where it was marked, and the
 * head row starts where the lane entered the view as it stood at the warning's start (the mark is the
 * promise; a rider who has left the lane has dodged it). The lane crosses a view when a body of its head
 * row would cross that view grown by the spawn margin and the body's radius.
 */
function stampedeHeads(state: State, ctx: Ctx, p: Pending, r: number, sides: number[]): number[] {
  const out = ctx.data.number('spawn_ring_margin_L') + r;
  const lane = { x: cos(p.angle), y: sin(p.angle) };
  const now = laneEntry(state.view, p, lane, sides, out);
  const then = laneEntry({ x: p.vx, y: p.vy, w: p.vw, h: p.vh }, p, lane, sides, out);
  const heads: number[] = [];
  if (now !== null) heads.push(now);
  if (then !== null) heads.push(then);
  if (heads.length === 0) heads.push(0 - reachOf(state, ctx, r) - hypot(p.x - state.view.x, p.y - state.view.y));
  return heads;
}

/**
 * The place of the i-th body of a stampede whose head row starts at `head`: rows of bodies off screen
 * behind the lane's entry, side by side over the lane's width, heading down the lane through the place the
 * rider stood at the warning. No draw: the rows are laid in order.
 */
function stampedePlace(state: State, ctx: Ctx, p: Pending, i: number, r: number, sides: number[], head: number): Vec {
  const cx = cos(p.angle);
  const cy = sin(p.angle);
  const side = sides[i % sides.length]!;
  const along = head - Math.floor(i / sides.length) * 2 * r;
  // A place a solid blocks goes back along the lane, away from the screen.
  return freeOutward(state, ctx, { x: p.x + cx * along - cy * side, y: p.y + cy * along + cx * side }, r, 0 - cx, 0 - cy);
}

/**
 * A ground stampede's group from a head row's place, on a level with walls: the place of each body and the
 * length of its crossing, or null where an end of it is not inside the walls (the lead's word (e) of Dec 4,
 * 2026, 12:18 AM MT, and the manager's BUILD-41A 4 (a): "a crossing is told only where both ends lie inside
 * the walls"; "the whole group past the far view edge as locked and inside the walls at the crossing's
 * end"; BUILD-40 point 2: "the group forms whole at an edge inside the walls or not at that edge").
 * The crossing's length is the same for every body, so the group keeps its ranks: the least that leaves
 * each of them past the view as it stood at the warning's start (the lock; `p.vx` ...), its whole circle
 * `spawn_ring_margin_L` past the edge it leaves by, the near end's mirror. Both ends: every body strictly
 * inside the walls where it is born and where its crossing ends.
 */
function stampedeGroup(state: State, ctx: Ctx, p: Pending, size: number, r: number, sides: number[], head: number): { places: Vec[]; len: number } | null {
  const group = stampedeLay(state, ctx, p, size, r, sides, head);
  return group.inside ? { places: group.places, len: group.len } : null;
}

/** The group as it would be laid (stampedeGroup), both its ends, and whether every body of both is inside the walls. */
function stampedeLay(state: State, ctx: Ctx, p: Pending, size: number, r: number, sides: number[], head: number): { places: Vec[]; ends: Vec[]; len: number; inside: boolean } {
  const dx = cos(p.angle);
  const dy = sin(p.angle);
  const out = ctx.data.number('spawn_ring_margin_L') + r;
  const hx = p.vw / 2 + out;
  const hy = p.vh / 2 + out;
  const places: Vec[] = [];
  let len = 0;
  for (let i = 0; i < size; i++) {
    const at = stampedePlace(state, ctx, p, i, r, sides, head);
    places.push(at);
    // How far along the heading the body's line leaves the locked view grown by `out`; nought for a line
    // that misses it or has left it.
    let enter = -Infinity;
    let leave = Infinity;
    let misses = false;
    const axes: [number, number, number][] = [[at.x - p.vx, dx, hx], [at.y - p.vy, dy, hy]];
    for (const [o, d, h] of axes) {
      if (d === 0) {
        if (Math.abs(o) >= h) misses = true;
        continue;
      }
      const a = (0 - h - o) / d;
      const b = (h - o) / d;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
    }
    if (!misses && enter < leave) len = Math.max(len, leave);
  }
  const ends = places.map((at) => ({ x: at.x + dx * len, y: at.y + dy * len }));
  return { places, ends, len, inside: places.every((at) => insideWalls(state, at, r)) && ends.every((at) => insideWalls(state, at, r)) };
}

/**
 * The place of the i-th of `size` bodies of a ring that lands at the radius `reach` round `centre`: a
 * circle round the rider, off screen, with the gap of ev_ring_gap_L left open at the drawn bearing.
 */
function ringPlace(state: State, ctx: Ctx, p: Pending, i: number, size: number, r: number, reach: number, centre: Vec): Vec {
  const gap = ctx.data.number('ev_ring_gap_L') / reach;
  const a = p.angle + gap / 2 + ((2 * Math.PI - gap) * (i + 1 / 2)) / size;
  // A place a solid blocks goes out along its bearing from the rider, away from the screen.
  return freeOutward(state, ctx, { x: centre.x + cos(a) * reach, y: centre.y + sin(a) * reach }, r, cos(a), sin(a));
}

/**
 * Whether an event that is due may be told on this tick. On an Open Field always. On a level with walls
 * (the lead's ruling of Dec 3, 2026, 11:57 PM MT, 2 (a): "an event with no place inside lays no warning";
 * BALANCE-feel.md l.398, "shifts to another open off-camera arc or defers"; GAME-PLAN-systems.md l.452,
 * "every event kind can still run on any level"):
 *  - a ring, when the whole count it was given has its places on the arcs inside the walls and its gap a
 *    legal bearing, where it would land now (./ring.ts; BUILD-40, point 1);
 *  - an ambush, when every place of the group has floor inside, as drawn or moved there (ambushAtWalls;
 *    BUILD-40, point 1);
 *  - a stampede, when the whole of it is: every body's place strictly inside the walls, and its lane with a
 *    part inside them. Its mark is one lane and promises the whole group.
 * PICK (l.398 names neither the arcs nor their order; no line of the plan says how a stampede enters a level
 * with walls): a stampede whose drawn lane does not fit takes the next arc, the drawn bearing turned a
 * quarter turn clockwise as the player sees it, edge by edge, as an arrival's place is (spawnPlace), and the
 * first that fits is told; `p.angle` is written to it. No draw more. To undo: one turn in the loop below.
 */
function eventFits(state: State, ctx: Ctx, p: Pending): boolean {
  if (!hasWalls(state)) return true;
  const r = bodyRadius(ctx.data, p.hpClass, 'event');
  // A ring, when its whole count has its places and its gap may lie somewhere (./ring.ts).
  if (p.kind === 'ring') return ringPlan(state, ctx, p).whole;
  // An ambush, when every place of the group has floor inside (ambushAtWalls).
  if (p.kind === 'ambush') return ambushAtWalls(state, ctx, p, r) !== null;
  const sides = stampedeColumns(r);
  const drawn = p.angle;
  const half = reachOf(state, ctx, r) + hypot(p.x - state.view.x, p.y - state.view.y);
  for (let turn = 0; turn < EDGES_CLOCKWISE.length; turn++) {
    p.angle = drawn + (turn * 2 * Math.PI) / EDGES_CLOCKWISE.length;
    const cx = cos(p.angle);
    const cy = sin(p.angle);
    // A lane with a part of its group past a wall is slid across itself to lie inside (./sweep.ts,
    // slideInside), as a flock's is: the lane's point `p` moves with it, and the mark, the head row and the
    // places follow from the point.
    // PICK (the manager's reading BUILD-41A 4 (a) gives the slide no limit): no further than the lane's
    // half width, so that the place the rider stood at the warning stays in the lane; a lane that needs
    // more is not this rider's, and the next arc is tried. To undo: the test of `reach` below.
    const lay = stampedeLay(state, ctx, p, p.size, r, sides, stampedeHeads(state, ctx, p, r, sides)[0]!);
    const slide = lay.inside ? 0 : slideInside([...lay.places, ...lay.ends], { x: 0 - cy, y: cx }, r, state.field.bounds);
    const reach = stampedeLaneWidthL() / 2;
    if (slide === null || Math.abs(slide) > reach) continue;
    const at = { x: p.x, y: p.y };
    p.x = at.x - cy * slide;
    p.y = at.y + cx * slide;
    const head = stampedeHeads(state, ctx, p, r, sides)[0]!;
    if (laneInside(state, { x0: p.x - cx * half, y0: p.y - cy * half, x1: p.x + cx * half, y1: p.y + cy * half, r: stampedeLaneWidthL() / 2 }) !== null
      && stampedeGroup(state, ctx, p, p.size, r, sides, head) !== null) return true;
    p.x = at.x;
    p.y = at.y;
  }
  p.angle = drawn;
  return false;
}

/** Land an event's bodies, never past the event's cap. */
function land(state: State, ctx: Ctx, p: Pending): void {
  const data = ctx.data;
  const room = Math.max(0, state.meta.capRow.event - bodies(state).length);
  const size = Math.min(p.size, room);
  const r = bodyRadius(data, p.hpClass, 'event');
  const cx = cos(p.angle);
  const cy = sin(p.angle);
  // The stampede's head row (stampedeHeads): where the lane enters the view of this tick, else the view of
  // the warning's start. On a level with walls it is the first of those from which every body of the event
  // has both ends of its crossing inside the walls (stampedeGroup; the warning's was found to fit, slid
  // across itself where a wall asked it: eventFits); with none the group is not born. On an Open Field
  // every place is inside and the first stands, as before the seam.
  const sides = p.kind === 'stampede' ? stampedeColumns(r) : [];
  const heads = p.kind === 'stampede' ? stampedeHeads(state, ctx, p, r, sides) : [0];
  let head = heads[0]!;
  if (p.kind === 'stampede' && hasWalls(state)) {
    // The group forms whole, both ends of its crossing inside the walls, or not at all (stampedeGroup); the
    // enemies are given the crossing's length (Own.crossing).
    const groups = heads.map((h) => ({ h, group: stampedeGroup(state, ctx, p, size, r, sides, h) }));
    const found = groups.find((g) => g.group !== null);
    if (!found) return;
    head = found.h;
    ownOf(state).crossing = { tick: state.clock.tick, len: found.group!.len };
  }
  // A ring lands round the rider and off the screen wherever he stands in the view.
  const reach = ringReach(state, ctx, r);
  // The ring's gap stays open as it closes (BALANCE.md l.326): the enemies keep its bodies out of the gap's
  // lane. A stand-in (SpawnRequest holds no such word): they read the landing tick and the bearing here.
  // On a level with walls the ring lands on its born arcs, in ranks, its gap where it may lie (./ring.ts).
  const atWalls = p.kind === 'ring' && hasWalls(state) ? ringPlan(state, ctx, p) : null;
  // An ambush on a level with walls lands where its rings were laid (markEvent).
  const kept = p.kind === 'ambush' ? (p['places'] as number[] | undefined) : undefined;
  if (p.kind === 'ring') ownOf(state).gap = atWalls ? { tick: state.clock.tick, x: cos(atWalls.gap), y: sin(atWalls.gap) } : { tick: state.clock.tick, x: cx, y: cy };
  if (atWalls) {
    for (const pos of atWalls.places) request(state, ctx, p.body, 'event', pos, -1, null, null, null);
    return;
  }
  for (let i = 0; i < size; i++) {
    // The stampede: rows of bodies off screen behind the lane's entry (stampedePlace). The ring: a circle
    // round the rider, off screen, with its gap left open (ringPlace). The ambush: where its landing rings
    // showed: the places of the whole group, though the cap may land fewer.
    const pos = p.kind === 'stampede' ? stampedePlace(state, ctx, p, i, r, sides, head)
      : p.kind === 'ring' ? ringPlace(state, ctx, p, i, size, r, reach, state.rider.pos)
        : kept ? { x: kept[2 * i]!, y: kept[2 * i + 1]! } : ambushPlace(state, ctx, p, i, r);
    // PICK (the walls' seam; BALANCE-feel.md l.398 speaks of "ordinary spawns" and no line of an event's
    // bodies on a level with walls; the lead's measure of Dec 3, 2026, 10:49 PM MT: bodies past a wall 0,
    // shut out 0): a body of an event whose place is not strictly inside the walls is not born; the others
    // of the event land as they would. To undo: drop this line.
    if (!insideWalls(state, pos, r)) continue;
    // A stampede body is given its heading (contract 3, E1); the enemies keep it.
    request(state, ctx, p.body, 'event', pos, -1, null, null, p.kind === 'stampede' ? { x: cx, y: cy } : null);
  }
}

/**
 * A file of the waves (./file.ts; ENEMIES-behaviours.md l.605): up to `most` bodies of one slot, born on this
 * tick in one line, the first nearest the screen and each next the card's gap behind it, each with the
 * file's word in its bag before its first think (`ai.file = { id, x, y }`: a number no other file of the
 * level has, and the bearing, a unit vector on a floor axis). The count born, one at the least.
 * The first body's place is asked as every arrival's (spawnPlace: the same two numbers of `spawn.place`),
 * set on a line that crosses the screen (fileHead) and sent out past a solid along that line; a body
 * whose place behind it a solid blocks is not born, nor any after it ("up to three bodies"): a file is
 * never bent.
 * On a level with walls (the walls' seam; BALANCE-feel.md l.398): a place that is not strictly inside the
 * walls is as one a solid blocks; a file whose first place is no legal one is not born on this tick (the
 * answer is nought, and the arrival defers).
 */
function sendFile(state: State, ctx: Ctx, slot: MinutePlan['slots'][number], at: number, most: number): number {
  const data = ctx.data;
  const own = ownOf(state);
  const r = bodyRadius(data, slot.hpClass, 'regular');
  const from = spawnPlace(state, ctx, r);
  if (from === null) return 0;
  const bearing = fileBearing(state.view, from);
  const head = freeOutward(state, ctx, fileHead(state.view, from, bearing, r), r, -bearing.x, -bearing.y);
  if (!insideWalls(state, head, r)) return 0;
  const gap = fileGapL(data);
  const id = (own.files ?? 0) + 1;
  own.files = id;
  let born = 0;
  while (born < most) {
    const place = filePlace(head, bearing, gap, born);
    if (born > 0 && (!insideWalls(state, place, r) || !freeAt(state, ctx, place, r))) break;
    const e = request(state, ctx, slot.body, 'regular', place, at);
    e.ai[FILE_KEY] = { id, x: bearing.x, y: bearing.y };
    born += 1;
  }
  return born;
}

/** The ordinary arrivals of this tick. */
function runWaves(state: State, ctx: Ctx, level: LevelData, plan: MinutePlan, shares: number[]): void {
  const own = ownOf(state);
  const data = ctx.data;
  const now = waveS(state, ctx);
  const budget = budgetAt(data, level, now, state.fightsDone);
  own.acc += budget.flowPerS / data.stepHz;
  // Each second the director fills topup_share_per_s of the shortfall under the minimum (the model's order:
  // the flow, then the top-up).
  if (state.clock.wave % data.stepHz === 0) {
    const short = budget.aliveMin - (state.director.alive + own.acc);
    if (short > 0) own.acc += short * data.number('topup_share_per_s');
  }
  // PICK (l.647, "If no slot remains, pause ordinary arrivals until a legal slot opens", says nothing of the
  // flow of the pause): it is not owed afterwards, as in a minute of no slot. To undo: keep `acc`.
  if (plan.slots.length === 0 || shares.every((w) => w === 0)) {
    own.acc = 0;
    return;
  }
  const growth = hpGrowth(data, level, now);
  let stopped = 0;
  let count = bodies(state).length;
  const file = fileBody(data, level);
  // The files' budget (./file-budget.ts): on the row's levels a place opens each pace of the wave clock.
  const book = file && fileBudgeted(level.level) ? (own.fileBook ??= newFileBook()) : null;
  if (book) openFilePlaces(book, state.clock.wave, ctx.ticks(filePlaceEveryS()), data.number(FILE_CAP));
  while (own.acc >= 1) {
    own.acc -= 1;
    const at = owedSlot(shares, own.arrivals);
    const slot = plan.slots[at]!;
    if (count >= arrivalsCap(state, ctx)) {
      // The cap stops the director: the budget it could not spawn becomes health (cap_toughness_convert).
      state.director.unspawned += 1;
      stopped += baseHp(data, slot.hpClass, 'regular') * growth;
      continue;
    }
    // On the row's levels an arrival asks for a file only while a place of the budget is open (the manager's
    // BUILD-34, point 1, Dec 3, 2026, 2:20 PM MT: "the director budgets what it asks"; "An Acolyte that asks
    // for no file enters the ordinary way and is no request"): with none open it is an arrival as any other.
    if (file && slot.body === file.id && (book === null || book.open > 0)) {
      // PICK (ENEMIES-behaviours.md l.605, "Marble Acolyte may use the waves' rostered column budget", a
      // budget no setting names; the lead's word of Dec 3, 2026, 10:31 AM MT: no number, the pick stands):
      // the bodies of a file are the arrivals the waves owe that body's slot. Each arrival of the slot that
      // asks is a file, as long as the card lets and the cap has room for (on the row's levels it asks only
      // on an open place, above; on the others each arrival asks); the bodies past the first are taken from
      // the slot's arrivals to come (the count of arrivals not yet spent goes under nought, and the waves
      // send nothing until it is paid), so a file adds no body to the level (l.517, "These rules add no
      // spawns by themselves"; l.523, "do not increase the wave population"). Whether a file marches is the
      // enemies' (the rule's cap and its lesson, l.605, "first a single open file"). To undo: drop this
      // branch.
      const born = sendFile(state, ctx, slot, at, Math.min(fileMost(data), arrivalsCap(state, ctx) - count));
      if (born === 0) {
        // No legal place inside the walls on this tick (BALANCE-feel.md l.398, "or defers"): the arrival is
        // kept and asked again on the next tick, as below.
        own.acc += 1;
        break;
      }
      // The place is held from the request until the rule answers (./file-budget.ts, readFileAnswers).
      if (book) askFile(book, own.files ?? 0, state.clock.tick);
      own.acc -= born - 1;
      own.arrivals[at] = (own.arrivals[at] ?? 0) + born;
      state.director.alive += born;
      count += born;
      continue;
    }
    // l.647, "When a role's next placement has no legal spawn point, try the next owed legal slot and carry
    // the deficit; if none works, wait": the slots that send, by their owed counts (ties by slot order), each
    // with one place drawn; the arrival is counted on the slot that took it, so the slot passed over is owed
    // the more. With no slot placed the arrival is kept and asked again on the next tick.
    const owed = owedCounts(shares, own.arrivals);
    const order = shares.map((_, i) => i).filter((i) => shares[i]! > 0 && i !== at).sort((a, b) => owed[b]! - owed[a]! || a - b);
    let to = -1;
    let place: Vec | null = null;
    for (const i of [at, ...order]) {
      place = legalPlace(state, ctx, bodyRadius(data, plan.slots[i]!.hpClass, 'regular'));
      if (place !== null) {
        to = i;
        break;
      }
    }
    if (place === null) {
      own.acc += 1;
      break;
    }
    request(state, ctx, plan.slots[to]!.body, 'regular', place, to);
    own.arrivals[to] = (own.arrivals[to] ?? 0) + 1;
    state.director.alive += 1;
    count += 1;
  }
  state.director.owed = owedCounts(shares, own.arrivals);
  if (stopped > 0 && data.on('cap_toughness_convert')) {
    // Every alive ordinary enemy gets health in proportion to its own (BALANCE.md l.309).
    const alive = bodies(state).filter((e) => e.form === 'regular');
    const sum = alive.reduce((a, e) => a + e.maxHp, 0);
    if (sum > 0) {
      for (const e of alive) {
        const add = (e.maxHp / sum) * stopped;
        e.maxHp += add;
        e.hp += add;
      }
      own.toughness += stopped;
    }
  }
}

export const director: DirectorModule = {
  init(state: State, ctx: Ctx): void {
    const data = ctx.data;
    const next: Record<string, number> = {};
    for (const kind of EVENT_KINDS) next[kind] = data.number(`ev_${kind}_first_s`);
    const own: Own = {
      acc: 0, minute: -1, arrivals: [], lessonUntil: 0, elites: [], queue: [], resumeAt: 0, returnAt: 0,
      next, lastEvent: -1, pending: [], toughness: 0, kept: [], gap: { tick: -1, x: 0, y: 0 },
    };
    state.director.own = own as unknown as JsonObject;
  },

  spawn(state: State, ctx: Ctx): void {
    const own = ownOf(state);
    const data = ctx.data;
    const tick = state.clock.tick;
    const level = levelOf(state, ctx);
    const all = bodies(state);
    const ordinary = all.filter((e) => e.form === 'regular');
    state.director.alive = ordinary.length;
    state.director.onScreen = all.filter((e) => pastEdge(state, e.pos, e.radius) < 0).length;
    own.elites = own.elites.filter((x) => {
      const e = enemyById(state, x.id);
      return e !== undefined && !e.gone;
    });

    noteLessonTell(state);
    // The rule's answers to the files asked for, on every tick, a held clock's among them.
    if (own.fileBook) readFileAnswers(own.fileBook, state.enemies, state.hazards, tick);
    // The land's rule first acted (./rule-met.ts): said once a run, on every tick alike, a held clock's too.
    // PICK (src/sim/contract/events.ts, `landRuleMet`: "first acted on this run, on that tick"; the contract
    // names the director its sender, and the director's one step of a tick stands before the enemies' move,
    // where a rule acts): the event is said on the tick after the rule's first hazard was laid, one tick
    // late. To undo: a step of the director after the enemies' move, or the enemies as the sender.
    if (!own.ruleMet && ruleActing(state.hazards)) {
      own.ruleMet = true;
      ctx.emit({ type: 'landRuleMet', land: state.meta.level.land });
    }

    // The elite slots that fall due are noted even while the clock is held: a boss takes priority (LR4).
    for (const slot of state.due.elites) {
      own.queue.push(slot);
      state.director.eliteSlot = Math.max(state.director.eliteSlot, slot + 1);
    }
    // During a boss warning and a fight the spawn queue stands (ENEMIES-behaviours.md l.697).
    if (state.clock.held !== 'none' || state.due.bossWarning !== null) {
      dropPending(state);
      return;
    }

    // The minute plan: the counts start anew at a minute change (ENEMIES-behaviours.md l.647).
    const plan = minutePlan(data, level, state.clock.minute);
    if (own.minute !== state.clock.minute) {
      const first = own.minute < state.clock.minute;
      own.minute = state.clock.minute;
      own.arrivals = plan.slots.map(() => 0);
      if (plan.lessonRole !== null && first) beginLesson(state, ctx, plan.lessonRole);
    }

    // The elites: a held one returns, one every elite_return_gap_s; a due one arrives outside the clear windows.
    const now = waveS(state, ctx);
    if (state.director.heldElites.length > 0 && tick >= own.returnAt) {
      const held = state.director.heldElites[0]!;
      const kept = own.kept[0];
      const def = eliteSlots(data, level)[held.slot]!;
      const base = baseHp(data, def.hpClass, def.form);
      const radius = bodyRadius(data, def.hpClass, def.form);
      // Through the screen edge nearest where it left, or the next clear one clockwise (ENEMIES-bosses.md l.71),
      // the top edge counted as blocked (eliteReturnPlace).
      const place = kept
        ? eliteReturnPlace(state, kept.rx, kept.ry, data.number('spawn_ring_margin_L') + radius, (at) => edgeBlocked(state, ctx, at, radius))
        : elitePlace(state, ctx, radius);
      // On a level with walls a return with no legal place inside them defers (BALANCE-feel.md l.398): the
      // elite stays held, first of its line, and is asked again on the next tick. An Open Field holds nobody.
      if (place !== null && insideWalls(state, place, radius)) {
        state.director.heldElites.shift();
        own.kept.shift();
        makeRoom(state, ctx);
        const e = request(state, ctx, held.body, def.form, place, held.slot, held.hp, held.maxHp / base);
        // SpawnRequest holds no timers: what the body left with (its timers, and the note a land rule kept on
        // its carrier, the enemies' LandRule.keep) is handed back into its own bag by the contract's word
        // (carryBack), as the enemies wrote it; the director does not read it.
        if (kept) carryBack(e, kept);
        own.elites.push({ id: e.id, slot: held.slot });
        own.returnAt = tick + ctx.ticks(data.number('elite_return_gap_s'));
        ctx.emit({ type: 'eliteReturned', id: e.id, body: e.body, hp: e.hp });
      }
    }
    if (own.queue.length > 0 && tick >= own.resumeAt && !inClearWindow(data, level, now)) {
      // One with no legal place on this tick stays due (a level with walls, spawnPlace).
      own.queue = own.queue.filter((slot) => !arriveElite(state, ctx, slot));
    }

    runEvents(state, ctx, level);
    // The shares of this tick (./plan-of-level.ts, liveShares), and the counts anew when the mix changes
    // (l.647, "Reset counts at a minute change or when the eligible mix changes").
    const live = liveNow(state, ctx, level);
    let shares = liveShares(plan, live);
    // The safe of an optional slot (l.645, "An optional slot with no safe eligible body stays empty"; the
    // lead's ruling of Dec 10, 2026, 8:47 AM MT, row O827: "SAFE there is the plans own Keep a way out (l.39
    // ...) as built, asked when an optional slot is resolved; no new rule and no new number"): the rider's
    // own way out, asked through the contract's door and measured nowhere else, and only on a tick whose
    // optional slot would send. With none the slot is at nought and the rest are scaled anew
    // (./plan-of-level.ts, liveShares). A rider with no such door is not asked and the slot sends.
    // PICK (the contract's `wayOut` takes "the shapes this attack is about to lay"; an arrival lays no
    // damage shape, and its place is not drawn yet): nothing is laid, as the enemies' own askers of a body
    // ask (src/sim/enemies, `rider.wayOut(state, ctx, [])`). To undo: lay the arrival's body here.
    // PICK (the contract's `tellWayOut` is told "of an attack's start"; an arrival starts no attack): the
    // director tells nothing, so the rider's bag is as it was. To undo: tell it here.
    // PICK (the contract answers null "while the knight is carried"): a carried knight has no way out and
    // the slot is empty for the carry; no second rule of the director's. To undo: skip the ask in a carry.
    if (optionalSends(plan, shares) && ctx.modules.rider.wayOut?.(state, ctx, []) === null) {
      shares = liveShares(plan, { ...live, noWayOut: true });
    }
    // The bag holds the word only while a slot is at nought: where every slot sends it holds none, so a
    // ride no clause of the rows touches keeps the state it had before these clauses were built.
    const mix = shares.every((w) => w > 0) ? undefined : mixOf(shares);
    if (own.mix !== mix) {
      if (mix === undefined) delete own.mix;
      else own.mix = mix;
      own.arrivals = plan.slots.map(() => 0);
    }
    runWaves(state, ctx, level, plan, shares);
  },

  withdrawElites(state: State, ctx: Ctx): void {
    // LR4: an elite alive at a warning withdraws with its health, in arrival order, and drops no chest.
    // PICK (ENEMIES-bosses.md l.71, "withdraws off the screen with an edge cue", gives no time for the way
    // off): the body is taken out on the warning's tick, as the field's clearing takes the others; the cue is
    // the screen's, from the event eliteWithdrawn and the place the body stood (state.departed).
    const own = ownOf(state);
    for (const x of own.elites) {
      const e = enemyById(state, x.id);
      if (!e || e.gone) continue;
      // In step with heldElites: a list another module emptied (the level's end) leaves nothing kept.
      if (state.director.heldElites.length === 0) own.kept = [];
      state.director.heldElites.push({ body: e.body, hp: e.hp, maxHp: e.maxHp, slot: x.slot });
      ctx.emit({ type: 'eliteWithdrawn', id: e.id, body: e.body, hp: e.hp, pos: { x: e.pos.x, y: e.pos.y } });
      const rx = e.pos.x - state.view.x;
      const ry = e.pos.y - state.view.y;
      ctx.modules.enemies.remove(state, ctx, e.id, 'withdrawn');
      // What the enemies leave in the bag of a withdrawn body for the one that holds it (its timers, and a
      // land rule's note where there is one), by the contract's word (carryOf): kept as it is, beside the
      // place it left at.
      own.kept.push({ ...carryOf(e), rx, ry });
    }
    own.elites = [];
    dropPending(state);
  },

  resume(state: State, ctx: Ctx): void {
    // A middle boss has ended, slain or a Runner who got away (the boss's module calls this for both): a spawn
    // the fight held waits elite_resume_delay_s; the held elites return in the order they arrived, the first
    // elite_return_gap_s after this tick and each later one a gap after the one before it (ENEMIES-elites.md
    // l.69, "Returns 0.50 s after a middle boss"; l.19, "after a middle boss ends (whether slain or an escaped
    // Runner) and waves resume ... spaced `elite_return_gap_s` 0.50 s apart"; ENEMIES-bosses.md l.71, "one
    // every 0.5 s"). The lead's ruling of Dec 9, 2026, 8:58 AM MT: the first came one step after the fight.
    const own = ownOf(state);
    own.resumeAt = state.clock.tick + ctx.ticks(ctx.data.number('elite_resume_delay_s'));
    own.returnAt = state.clock.tick + ctx.ticks(ctx.data.number('elite_return_gap_s'));
    // Row O2706: no event is told across the death (ENEMIES-bosses.md l.223, "A boss's death plays 0.12 s of
    // hitstop (a tiny freeze) and a shockwave of dust, then the body falls and fades in 1.0 s"; l.231).
    // PICK (ENEMIES-bosses.md l.223 and l.231 time a death and name no time for a Runner who got away; this is
    // called for both and is told neither which it was; the lead's ruling en38 of Dec 10, 2026, a working pick
    // of his own): the same hold after an escaped Runner as after a slain boss. To undo the whole hold: take
    // the line below out; to free the Runner's case alone the boss's module must say which end it was.
    own.deathUntil = state.clock.tick + ctx.ticks(ctx.data.number('boss_death_hitstop_s') + ctx.data.number('boss_death_fall_s'));
  },

  /**
   * O158, the director's half of the row's clause 2 (the contract's Resumable.resumed, called by the loop's
   * resumeRide alone, after the enemies' own door has laid every body anew; game-plan/GAME-PLAN-exact-rules.md
   * l.125, H4: "For waves, place the saved enemy counts at legal screen-edge positions, in stable order; use
   * the nearest legal inner edge point if the map is too narrow. Respawn them with their matching saved type
   * and current health"; the row: "every body is moved to the directors own spawn place at the screens edge,
   * body after body in id order ...; a warned event of the director begins its warning again whole; the
   * directors stream stands in the save, so one save gives one field").
   * THE BODIES: each body the enemies move (bodies: no part, none of the boss's), in the order of its id, is
   * put on a spawn place of its own as an arrival's is drawn (spawnPlace: two numbers of the stream
   * `spawn.place` a body, which stands in the save), an elite's passed on from the top edge as at its
   * arrival (pastTop). It stood there the step before too (`prev`), so no slide is drawn.
   * PICK (the contract has no door that places a body, and the enemies may not ask the director): the
   * director writes the place itself, the two words `pos` and `prev` of a body and nothing else of it. To
   * undo: a door of the enemies that takes the place.
   * PICK (H4, "use the nearest legal inner edge point if the map is too narrow", names no way to it): where
   * no edge gives a legal place past the screen (spawnPlace gives none: a level with walls), the place on the
   * bearing drawn is brought into the walls by the shortest way, a body's radius clear of a wall's face (as an
   * ambush's place is, ambushAtWalls), and off a solid as the field moves it (freePlace). No draw more. To
   * undo: the body of `inner` below.
   * THE EVENTS: an event that waits for its landing lets its marks go and is warned again whole on the next
   * tick the events run (warnAgain, above, and its two picks).
   * A CROW SWEEP NOT YET LAUNCHED (the keeper's row O3475: "a crow flock not launched at the save is warned
   * again whole and sweeps once"): the bodies of its flock carry the enemies' word of it (SWEEP_KEPT). They
   * are NOT moved and take no number of the stream: the flock stands where it formed, outside its edge
   * (ENEMIES-behaviours.md l.114), and marks its lane anew itself; the sweep is said again with the events
   * (warnAgain). The picks stand with the word's writer (src/sim/enemies/crow.ts, `anew`).
   * It sends no event, steps no clock and takes no number of a body.
   */
  resumed(state: State, ctx: Ctx): void {
    const b = state.field.bounds;
    const within = (v: number, lo: number | null | undefined, hi: number | null | undefined, r: number): number => {
      const least = lo === null || lo === undefined ? v : Math.max(v, lo + 2 * r);
      return hi === null || hi === undefined ? least : Math.min(least, hi - 2 * r);
    };
    const inner = (angle: number, r: number): Vec => {
      const at = edgePoint(state, angle, ctx.data.number('spawn_ring_margin_L') + r);
      const held = { x: within(at.x, b?.x0, b?.x1, r), y: within(at.y, b?.y0, b?.y1, r) };
      return ctx.modules.field.freePlace?.(state, ctx, held, r) ?? held;
    };
    const flock = (e: Enemy): boolean => e.ai[SWEEP_KEPT] === true;
    if (bodies(state).some(flock)) ownOf(state).sweepAgain = true;
    const inOrder = bodies(state).filter((e) => !flock(e)).sort((x, y) => x.id - y.id);
    for (const e of inOrder) {
      const angle = spawnBearing(state, ctx);
      const drawn = placeOnBearing(state, ctx, angle, e.radius);
      const elite = e.form === 'elite' || e.form === 'namedElite';
      const at = drawn === null ? inner(angle, e.radius)
        : elite ? pastTop(state, drawn, ctx.data.number('spawn_ring_margin_L') + e.radius, (place) => edgeBlocked(state, ctx, place, e.radius)) : drawn;
      // `+ 0`: no minus zero in a place.
      e.pos = { x: at.x + 0, y: at.y + 0 };
      e.prev = { x: at.x + 0, y: at.y + 0 };
    }
    for (const p of ownOf(state).pending) {
      if (p.marks.length > 0) state.hazards = state.hazards.filter((h) => !p.marks.includes(h.id));
      p.marks = [];
      p[AGAIN] = true;
    }
  },
};
