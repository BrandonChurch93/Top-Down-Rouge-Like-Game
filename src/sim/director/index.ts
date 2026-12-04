// S5, the director (work/PHASE-1-MAP.md, 3.1): the budget, the minute plan with its profiles and the
// owed-count rule, the caps and the toughness conversion, the spawn places, the elite slots, the events, the
// withdrawal and the return of the elites. It never imports the enemies' folder: it calls
// ctx.modules.enemies.spawn and reads bodies by their data ids.
import { atan2, cos, hypot, sin } from '../../core/math';
import { addHazard, enemyById, shapeBox, solidsReach } from '../contract/index';
import type { Ctx, DataId, DirectorModule, Enemy, EnemyForm, Hazard, JsonObject, LevelData, State, Vec } from '../contract/index';
import { baseHp, bodyRadius, budgetAt, eliteSlots, goldRunner, goldTimesS, hpGrowth, inClearWindow, liveShares, minutePlan, mixOf, newRoles, owedCounts, owedSlot, quietAt, taughtBodies } from './plan-of-level';
import type { LiveNow, MinutePlan, WaveBody } from './plan-of-level';
import { FILE_KEY, fileBearing, fileBody, fileGapL, fileHead, fileMost, filePlace } from './file';
import { FILE_CAP, askFile, fileBudgeted, filePlaceEveryS, newFileBook, openFilePlaces, readFileAnswers } from './file-budget';
import type { FileBook } from './file-budget';
import { lessonBeatS, stampedeLaneWidthL } from './plan';
import { ruleActing } from './rule-met';
import { SWEEP_EDGES, SWEEP_ROLE, maySweep, noteSweep, pickSweep, sweepBody, sweepLaneWidthL, sweepLimitPerBlock } from './sweep';
import type { SweepBook } from './sweep';

export * from './plan-of-level';
export * from './file';
export { eliteSlotBodies, lessonBeatS, stampedeLaneWidthL } from './plan';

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
}

/** What an elite left with, beside its health (ENEMIES-bosses.md l.71): its timers, and where it stood in the view. */
interface Kept extends JsonObject {
  left: JsonObject['x'];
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
  /** The files sent on this level so far (./file.ts): the next file's number is one more. */
  files?: number;
  /** The budget of the files on the levels the rule's row holds for (./file-budget.ts); absent on every other. */
  fileBook?: FileBook;
  /** True once the land's rule was met on this run and `landRuleMet` said (./rule-met.ts); absent before. */
  ruleMet?: true;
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

/** The rider's heading: where he rides, or where he faces when he stands still. */
function heading(state: State): number {
  const v = state.rider.vel;
  return v.x !== 0 || v.y !== 0 ? atan2(v.y, v.x) : state.rider.facing > 0 ? 0 : Math.PI;
}

/**
 * A spawn place (BALANCE.md l.336 to l.339; BALANCE-feel.md l.398): on a ring just outside the screen edge, the
 * whole body spawn_ring_margin_L past it; spawn_ahead_share of the places fall in the arc of spawn_ahead_arc_deg
 * ahead of the rider's heading, the others anywhere round the ring. Two numbers of the stream `spawn.place` each.
 */
export function spawnPlace(state: State, ctx: Ctx, radius: number): Vec {
  const stream = ctx.stream('spawn.place');
  const ahead = stream.next() < ctx.data.number('spawn_ahead_share');
  const u = stream.next();
  const arc = (ctx.data.number('spawn_ahead_arc_deg') * Math.PI) / HALF_TURN_DEG;
  const angle = ahead ? heading(state) + (u - 1 / 2) * arc : u * 2 * Math.PI;
  // A point a solid blocks is skipped (ENEMIES-behaviours.md l.29): the place goes out along its own bearing
  // to the first free one, so it is never nearer the screen than the ring. No draw more.
  return freeOutward(state, ctx, edgePoint(state, angle, ctx.data.number('spawn_ring_margin_L') + radius), radius, cos(angle), sin(angle));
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
  return freeAt(state, ctx, at, radius) ? at : null;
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
 */
export function freeOutward(state: State, ctx: Ctx, place: Vec, radius: number, ux: number, uy: number): Vec {
  let at = place;
  const steps = radius > 0 ? Math.ceil(solidsReach(ctx.data) / radius) : 0;
  for (let i = 0; i < steps && !freeAt(state, ctx, at, radius); i++) at = { x: at.x + ux * radius, y: at.y + uy * radius };
  return at;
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
 * edge is blocked"): a solid of the field stands there, by the field's own word (contract 2, freePlace).
 */
function edgeBlocked(state: State, ctx: Ctx, place: Vec, radius: number): boolean {
  return !freeAt(state, ctx, place, radius);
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
  if (p.kind === 'stampede') {
    const cx = cos(p.angle);
    const cy = sin(p.angle);
    const dx = p.x - state.view.x;
    const dy = p.y - state.view.y;
    const half = reach + Math.sqrt(dx * dx + dy * dy);
    const lane = { kind: 'capsule' as const, x0: p.x - cx * half, y0: p.y - cy * half, x1: p.x + cx * half, y1: p.y + cy * half, r: stampedeLaneWidthL() / 2 };
    // The stampede's mark, as the Crow Sweep's band carries it (the lead's ruling of 9:37 PM MT, Dec 3: "the
    // edge chevron reads mark.kind stampede"): the lane's own rectangle, end to end and as wide.
    mark('Stampede lane', lane, { dir: p.angle }).mark = { kind: 'stampede', shape: shapeBox(lane.x0, lane.y0, lane.x1, lane.y1, lane.r), from: state.clock.tick };
  } else if (p.kind === 'ring') {
    const landR = ringReach(state, ctx, r);
    const ring = mark('Ring', ringMark(state, r, landR), { gapDir: p.angle, gapL: data.number('ev_ring_gap_L'), landR });
    // Contract 3 (H10; BALANCE.md l.325): the gap of the ring on the hazard itself, as the scene reads it.
    ring.gapDir = p.angle;
    ring.gapL = data.number('ev_ring_gap_L');
  } else {
    for (let i = 0; i < p.size; i++) {
      const at = ambushPlace(state, ctx, p, i, r);
      mark('Landing ring', { kind: 'circle', x: at.x, y: at.y, r }, {});
    }
  }
}

function request(state: State, ctx: Ctx, body: DataId, form: EnemyForm, pos: Vec, slot: number, hp: number | null = null, hpMult: number | null = null, heading: Vec | null = null): Enemy {
  const mult = hpMult ?? hpGrowth(ctx.data, levelOf(state, ctx), waveS(state, ctx));
  // The way a body rides in from its edge (contract 3, E1, SpawnRequest.heading): a stampede's, a sweep's.
  const way = heading ? { heading: { x: heading.x, y: heading.y } } : {};
  return ctx.modules.enemies.spawn(state, ctx, { body, form, pos, hpMult: mult, hp, slot, ...way });
}

/** Make room under the cap for a scripted body: the newest ordinary body off screen leaves in silence. */
function makeRoom(state: State, ctx: Ctx): void {
  const all = bodies(state);
  if (all.length < ordinaryCap(state)) return;
  const ordinary = all.filter((e) => e.form === 'regular');
  const out = [...ordinary].reverse().find((e) => pastEdge(state, e.pos, e.radius) >= 0) ?? ordinary[ordinary.length - 1];
  if (out) ctx.modules.enemies.remove(state, ctx, out.id, 'silent');
}

function arriveElite(state: State, ctx: Ctx, slot: number): void {
  const level = levelOf(state, ctx);
  const def = eliteSlots(ctx.data, level)[slot];
  if (!def) return;
  makeRoom(state, ctx);
  const e = request(state, ctx, def.body, def.form, spawnPlace(state, ctx, bodyRadius(ctx.data, def.hpClass, def.form)), slot);
  ownOf(state).elites.push({ id: e.id, slot });
  ctx.emit({ type: 'eliteArrived', id: e.id, body: e.body, slot });
}

/** The events: a kind that is due starts its warning; a warning that is over lands its bodies. */
function runEvents(state: State, ctx: Ctx, level: LevelData): void {
  const own = ownOf(state);
  const data = ctx.data;
  const tick = state.clock.tick;
  const now = waveS(state, ctx);
  const taught = taughtBodies(data, level);

  // PICK (BALANCE.md l.330): "no two within ev_min_gap_s" and "none in ev_boss_clear_s before a boss warning"
  // are read as: a due event waits, and starts on the first tick both hold.
  const gapOver = own.lastEvent < 0 || state.clock.wave - own.lastEvent >= ctx.ticks(data.number('ev_min_gap_s'));
  const bossNear = level.fights.some((f, i) => !state.fightsDone.includes(i) && f.atS >= now && f.atS - now <= data.number('ev_boss_clear_s'));
  // On a level whose roster has met the land's event-only flock, the stampede's turn is a Crow Sweep
  // (./sweep.ts, sweepBody): its flock forms at once outside an edge and its own hand marks the lane for the
  // stampede's warning and flies it (the enemies' crow.ts). A sweep that may not start waits for the next
  // safe tick (ENEMIES-behaviours.md l.648) and holds no other event back.
  const sweep = sweepBody(data, level);
  const due = gapOver && !bossNear ? EVENT_KINDS.filter((k) => now >= own.next[k]!) : [];
  const kind = due.find((k) => k !== 'stampede' || sweep === null || formSweep(state, ctx, sweep));
  if (kind === 'stampede' && sweep !== null) {
    own.next[kind] = own.next[kind]! + data.number(`ev_${kind}_every_s`);
    own.lastEvent = state.clock.wave;
    ctx.emit({ type: 'eventStarted', kind });
  } else if (kind) {
    const stream = ctx.stream('spawn.event');
    const range = data.tables.settings[`ev_${kind}_size`].value as { from: number; to: number };
    const size = range.from + stream.int(range.to - range.from + 1);
    const body = eventBody(kind, taught, (n) => stream.int(n));
    const pending: Pending = {
      kind, at: tick + ctx.ticks(data.number(`ev_${kind}_warn_s`)), size, body: body.id, hpClass: body.hpClass,
      x: state.rider.pos.x, y: state.rider.pos.y, angle: stream.next() * 2 * Math.PI,
      // PICK (BALANCE.md l.327, "a group lands near the knight"): the plan gives no distance; the places lie on
      // a circle round where the rider stood at the warning, as far as he rides in the warning's time.
      d: data.number('ev_ambush_warn_s') * state.build.derived.mountSpeed, marks: [],
      vx: state.view.x, vy: state.view.y, vw: state.view.w, vh: state.view.h,
    };
    markEvent(state, ctx, pending);
    own.pending.push(pending);
    // PICK (BALANCE.md l.325): the stampede comes "about" every ev_stampede_every_s; it is taken as written.
    own.next[kind] = own.next[kind]! + data.number(`ev_${kind}_every_s`);
    own.lastEvent = state.clock.wave;
    ctx.emit({ type: 'eventStarted', kind });
  } else if (gapOver && !bossNear && sendGold(state, ctx, level)) {
    own.lastEvent = state.clock.wave;
    ctx.emit({ type: 'eventStarted', kind: GOLD_EVENT });
  }

  // The ring lands round the rider where he then is: its mark goes with him until it lands.
  for (const p of own.pending) {
    if (p.kind !== 'ring') continue;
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
 * (formSweep: a warning that runs, or a body it brought); the row's last quiet seconds.
 */
export function liveNow(state: State, ctx: Ctx, level: LevelData): LiveNow {
  const own = ownOf(state);
  return {
    lessonBeat: state.clock.tick < own.lessonUntil,
    eventLesson: own.eventBeatUntil !== undefined && state.clock.tick < own.eventBeatUntil,
    gold: own.gold !== undefined && own.gold.id >= 0 && alive(state, own.gold.id),
    scripted: own.pending.length > 0 || bodies(state).some((e) => e.form === 'event'),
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
  makeRoom(state, ctx);
  const e = request(state, ctx, body.id, 'regular', spawnPlace(state, ctx, bodyRadius(data, body.hpClass, 'regular')), -1);
  if (book.sent === 0 && newRoles(data, level).includes(body.role)) beginLesson(state, ctx, body.role, true);
  book.sent += 1;
  book.id = e.id;
  return true;
}

/**
 * Form the flock of a Crow Sweep now, if it may start (ENEMIES-behaviours.md l.114: "One sweep per wave block
 * (`crow_sweep_limit_per_block`); one event in play. The group forms outside one screen edge, not in the
 * middle of a crowd"); true when it formed. The size is the stampede's (BALANCE.md l.325, one clock), never
 * past the event's cap. Each body is given its heading in its spawn request (contract 3, E1), as a
 * stampede's bodies are.
 * PICK (l.114, "one event in play", names no end of an event): an event is in play while its warning runs or
 * a body it landed lives.
 */
function formSweep(state: State, ctx: Ctx, body: { id: DataId; hpClass: string; first: boolean }): boolean {
  const own = ownOf(state);
  const data = ctx.data;
  const all = bodies(state);
  const book = own.sweeps ?? { block: -1, count: 0 };
  const inPlay = own.pending.length + (all.some((e) => e.form === 'event') ? 1 : 0);
  if (!maySweep(book, state.clock.minute, sweepLimitPerBlock(data), inPlay)) return false;
  if (!own.sweepDue) {
    // The draws of a sweep, made once, on the first tick it could start: its size and the edge it tries first.
    const stream = ctx.stream('spawn.event');
    const range = data.tables.settings['ev_stampede_size'].value as { from: number; to: number };
    own.sweepDue = { size: range.from + stream.int(range.to - range.from + 1), edge: stream.int(SWEEP_EDGES.length) };
  }
  const size = Math.min(own.sweepDue.size, Math.max(0, state.meta.capRow.event - all.length));
  if (size === 0) return false;
  const r = bodyRadius(data, body.hpClass, 'event');
  const plan = pickSweep(state.view, state.rider.pos, own.sweepDue.edge, size, r, data.number('spawn_ring_margin_L'), sweepLaneWidthL(data), all);
  if (plan === null) return false;
  for (const pos of plan.places) request(state, ctx, body.id, 'event', pos, -1, null, null, plan.dir);
  // The event-only lesson (l.648): the first sweep of the level that first meets the flock reserves the
  // lesson's beat.
  if (body.first && book.block < 0) beginLesson(state, ctx, SWEEP_ROLE, true);
  own.sweeps = noteSweep(book, state.clock.minute);
  delete own.sweepDue;
  return true;
}

/** Land an event's bodies, never past the event's cap. */
function land(state: State, ctx: Ctx, p: Pending): void {
  const data = ctx.data;
  const room = Math.max(0, state.meta.capRow.event - bodies(state).length);
  const size = Math.min(p.size, room);
  const r = bodyRadius(data, p.hpClass, 'event');
  const cx = cos(p.angle);
  const cy = sin(p.angle);
  // The stampede's head row (BALANCE-feel.md l.114, l.398): at the tell's end it stands just off the screen
  // where the lane enters it, the whole of every body spawn_ring_margin_L past the edge.
  // PICK (the lead's, Dec 2, 2026, 10:47 PM MT, on the manager's ruling 4 of 10:43 PM MT: "A lane that no
  // longer crosses the view at the tell's end is your pick"): the lane stays where it was marked, and the
  // head row starts where the lane entered the view as it stood at the warning's start (the mark is the
  // promise; a rider who has left the lane has dodged it). The lane crosses a view when a body of its head
  // row would cross that view grown by the spawn margin and the body's radius.
  const sides = p.kind === 'stampede' ? stampedeColumns(r) : [];
  const out = data.number('spawn_ring_margin_L') + r;
  const lane = { x: cx, y: cy };
  const head = p.kind !== 'stampede' ? 0
    : laneEntry(state.view, p, lane, sides, out)
      ?? laneEntry({ x: p.vx, y: p.vy, w: p.vw, h: p.vh }, p, lane, sides, out)
      ?? 0 - reachOf(state, ctx, r) - hypot(p.x - state.view.x, p.y - state.view.y);
  // A ring lands round the rider and off the screen wherever he stands in the view.
  const reach = ringReach(state, ctx, r);
  // The ring's gap stays open as it closes (BALANCE.md l.326): the enemies keep its bodies out of the gap's
  // lane. A stand-in (SpawnRequest holds no such word): they read the landing tick and the bearing here.
  if (p.kind === 'ring') ownOf(state).gap = { tick: state.clock.tick, x: cx, y: cy };
  for (let i = 0; i < size; i++) {
    let pos: Vec;
    if (p.kind === 'stampede') {
      // Rows of bodies off screen behind the lane's entry, side by side over the lane's width, heading down
      // the lane through the place the rider stood at the warning. No draw: the rows are laid in order.
      const side = sides[i % sides.length]!;
      const along = head - Math.floor(i / sides.length) * 2 * r;
      // A place a solid blocks goes back along the lane, away from the screen.
      pos = freeOutward(state, ctx, { x: p.x + cx * along - cy * side, y: p.y + cy * along + cx * side }, r, 0 - cx, 0 - cy);
    } else if (p.kind === 'ring') {
      // A circle round the rider, off screen, with the gap of ev_ring_gap_L left open at the drawn bearing.
      const gap = data.number('ev_ring_gap_L') / reach;
      const a = p.angle + gap / 2 + ((2 * Math.PI - gap) * (i + 1 / 2)) / size;
      // A place a solid blocks goes out along its bearing from the rider, away from the screen.
      pos = freeOutward(state, ctx, { x: state.rider.pos.x + cos(a) * reach, y: state.rider.pos.y + sin(a) * reach }, r, cos(a), sin(a));
    } else {
      // Where its landing rings showed: the places of the whole group, though the cap may land fewer.
      pos = ambushPlace(state, ctx, p, i, r);
    }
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
 */
function sendFile(state: State, ctx: Ctx, slot: MinutePlan['slots'][number], at: number, most: number): number {
  const data = ctx.data;
  const own = ownOf(state);
  const r = bodyRadius(data, slot.hpClass, 'regular');
  const from = spawnPlace(state, ctx, r);
  const bearing = fileBearing(state.view, from);
  const head = freeOutward(state, ctx, fileHead(state.view, from, bearing, r), r, -bearing.x, -bearing.y);
  const gap = fileGapL(data);
  const id = (own.files ?? 0) + 1;
  own.files = id;
  let born = 0;
  while (born < most) {
    const place = filePlace(head, bearing, gap, born);
    if (born > 0 && !freeAt(state, ctx, place, r)) break;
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
    if (count >= ordinaryCap(state)) {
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
      const born = sendFile(state, ctx, slot, at, Math.min(fileMost(data), ordinaryCap(state) - count));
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
      const held = state.director.heldElites.shift()!;
      const kept = own.kept.shift();
      const def = eliteSlots(data, level)[held.slot]!;
      makeRoom(state, ctx);
      const base = baseHp(data, def.hpClass, def.form);
      const radius = bodyRadius(data, def.hpClass, def.form);
      // Through the screen edge nearest where it left, or the next clear one clockwise (ENEMIES-bosses.md l.71).
      const place = kept
        ? returnPlace(state, kept.rx, kept.ry, data.number('spawn_ring_margin_L') + radius, (at) => edgeBlocked(state, ctx, at, radius)).place
        : spawnPlace(state, ctx, radius);
      const e = request(state, ctx, held.body, def.form, place, held.slot, held.hp, held.maxHp / base);
      // A stand-in (SpawnRequest holds no timers): the timers the body left with are handed back in its own
      // bag, as the enemies wrote them; the director does not read them.
      if (kept && kept.left !== undefined) e.ai['left'] = kept.left;
      own.elites.push({ id: e.id, slot: held.slot });
      own.returnAt = tick + ctx.ticks(data.number('elite_return_gap_s'));
      ctx.emit({ type: 'eliteReturned', id: e.id, body: e.body, hp: e.hp });
    }
    if (own.queue.length > 0 && tick >= own.resumeAt && !inClearWindow(data, level, now)) {
      for (const slot of own.queue) arriveElite(state, ctx, slot);
      own.queue = [];
    }

    runEvents(state, ctx, level);
    // The shares of this tick (./plan-of-level.ts, liveShares), and the counts anew when the mix changes
    // (l.647, "Reset counts at a minute change or when the eligible mix changes").
    const shares = liveShares(plan, liveNow(state, ctx, level));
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
      // The enemies leave the timers of a withdrawn body in its own bag (`left`): kept as they are.
      own.kept.push({ left: e.ai['left'], rx, ry });
    }
    own.elites = [];
    dropPending(state);
  },

  resume(state: State, ctx: Ctx): void {
    // A middle boss is dead: a spawn the fight held waits elite_resume_delay_s; the held elites return from
    // now, in the order they arrived, one every elite_return_gap_s.
    const own = ownOf(state);
    own.resumeAt = state.clock.tick + ctx.ticks(ctx.data.number('elite_resume_delay_s'));
    own.returnAt = state.clock.tick;
  },
};
