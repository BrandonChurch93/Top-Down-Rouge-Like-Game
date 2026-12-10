// The rider of the Walled Courtyard's dev page (courtyard.ts) and of its test (../courtyard.test.ts): a run of
// the real rules at the first land's first Walled Courtyard, ridden by inputs alone. No picture and no canvas
// here, so that the test rides the very ride the page shows. It reads no clock and no random number: the
// rules' own tick is its only time. The shares, the seconds and the reach a caller gives are the rider's way
// and the test's own measure, no number of the game.
import { courtyardPillars, levels, planTable, settingNumber } from '../../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, buildModules, createSim, firstRideStart, viewOf } from '../../../../src/sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../../src/sim/index';
import { levelId } from '../../../../src/sim/contract/data';
import { planPoint } from '../../../../src/sim/contract/ground';
import { inShape } from '../../../../src/sim/boss/lords/geometry';

/** The plan's word for the walled square with the pillars (GAME-PLAN-systems.md l.441, l.450; BALANCE-feel.md l.305). */
export const COURTYARD = 'Walled Courtyard';
/** The class of the contract for a Courtyard's pillar (src/sim/contract/types.ts). */
export const PILLAR = 'pillar';

/** The number of the first level whose map shape is the Courtyard, from the plan's own table. */
export function firstCourtyard(): number {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'));
  if (!table) throw new Error('the plan has no table of the map shapes (GAME-PLAN-systems.md, How the ten levels differ)');
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === COURTYARD);
  if (!row) throw new Error(`the plan's table of the map shapes has no ${COURTYARD}`);
  return Number(row[table.header.indexOf('Level')]);
}

/**
 * The view a Courtyard's run starts at: 'one' is THE BED of the page, of its stills and of their tests, the view
 * of 1.00 BY NAME (the contract's ZOOM_NONE, given as the ride's own row RunStart.fieldZoomStart), so that the
 * still's ride is one ride whatever the setting `field_zoom_start` holds (the lead's rule of Dec 5, 2026,
 * 7:56 PM MT: "a test not about the view lays its bed at a view of 1 BY NAME"); 'data' gives no row, and the
 * rules start the field at the setting itself.
 */
export type StartView = 'one' | 'data';
/** A run of the real rules at the first land's first Walled Courtyard, in a window of the given width over height. */
export function startCourtyard(aspect: number, seed: number, row: CapRowName, view: StartView = 'one'): Sim {
  const level = levelId({ land: levels[0]!.number, level: firstCourtyard() });
  const start = { ...firstRideStart(), level, view: viewOf(aspect) };
  return createSim(view === 'one' ? { ...start, fieldZoomStart: ZOOM_NONE } : start, seed, row, buildModules());
}

/** A pillar where the plan pins it; `inField` says whether the rules hold a solid of the class with that id now. */
export interface PillarAt { id: number; x: number; y: number; r: number; inField: boolean }
/**
 * The Courtyard's pillars (BALANCE-feel.md l.305; the data's courtyardPillars, each pair to the state by
 * planPoint, as src/sim/field/solids.ts places them): a pillar's id is its number in that order, from 0; its
 * radius is the rules' own where the rules hold it, else zero.
 */
export function pillarsOf(state: State): PillarAt[] {
  const held = new Map((state.field.solids ?? []).filter((s) => s.class === PILLAR).map((s) => [s.id, s]));
  return courtyardPillars().map((p, id) => {
    const s = held.get(id);
    return { id, ...planPoint(p.x_L, p.y_L), r: s && s.shape.kind === 'circle' ? s.shape.r : 0, inField: s !== undefined };
  });
}

/** Every overlay answered with its first choice, as the sheets' level page answers it (src/world/sheets/dev/level.ts). */
export function overlayInputs(state: State): InputBody[] | null {
  const overlay = state.run.overlay;
  if (overlay === null) return null;
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

/** What a ride came to. */
export interface Ridden { end: string; clockS: number; enemies: number; tick: number; x: number; y: number; view: { x: number; y: number; w: number; h: number } }
type Step = (state: State, events: ReturnType<Sim['step']>['events']) => void;
const NO_STEP: Step = () => undefined;

function ridden(sim: Sim, end: string): Ridden {
  const s = sim.state;
  const hz = settingNumber('sim_step_hz');
  return { end, clockS: s.clock.tick / hz, enemies: s.enemies.length, tick: s.clock.tick, x: s.rider.pos.x, y: s.rider.pos.y, view: { x: s.view.x, y: s.view.y, w: s.view.w, h: s.view.h } };
}

/**
 * Ride from where the knight stands toward the middle of the pillars named, until `share` of that way is
 * ridden or `seconds` of the rules' clock are over. `each` is told every step's state and events (the page
 * ticks its scene there, as the app ticks it).
 */
export function rideToward(sim: Sim, ids: readonly number[], share: number, seconds: number, each: Step = NO_STEP): Ridden {
  const hz = settingNumber('sim_step_hz');
  const marks = pillarsOf(sim.state).filter((p) => ids.includes(p.id));
  if (marks.length !== ids.length) throw new Error(`the run has no pillar of every id asked (${ids.join(', ')})`);
  const from = { x: sim.state.rider.pos.x, y: sim.state.rider.pos.y };
  const mid = { x: marks.reduce((a, p) => a + p.x, 0) / marks.length, y: marks.reduce((a, p) => a + p.y, 0) / marks.length };
  const goal = { x: from.x + (mid.x - from.x) * share, y: from.y + (mid.y - from.y) * share };
  const whole = Math.hypot(goal.x - from.x, goal.y - from.y);
  let end = 'stepCap';
  for (let steps = 0; steps < 2 * seconds * hz; steps++) {
    if (sim.state.run.end !== null) { end = 'runOver'; break; }
    const p = sim.state.rider.pos;
    const left = Math.hypot(goal.x - p.x, goal.y - p.y);
    if (Math.hypot(p.x - from.x, p.y - from.y) >= whole) { end = 'reached'; break; }
    if (sim.state.clock.tick >= seconds * hz) { end = 'clock'; break; }
    const answer = overlayInputs(sim.state);
    // `+ 0` so that no minus zero goes into an input.
    const steer: InputBody[] = [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - p.y) / left) * STEER_GRID) + 0 }];
    each(sim.state, sim.step(answer ?? steer).events);
  }
  return ridden(sim, end);
}

/**
 * Ride ON toward the middle of the pillars named for `steps` steps of the rules more, steering as rideToward
 * steers, with no step of holding still between: for stills at steps one after the other WHILE THE VIEW MOVES
 * (the lead's word of Dec 9, 2026, 4:37 PM MT: "one ride step by step"). Ends 'steps' when they are made,
 * 'runOver' if the run ended before, 'there' if the knight stands on that middle.
 */
export function rideOn(sim: Sim, ids: readonly number[], steps: number, each: Step = NO_STEP): Ridden {
  const marks = pillarsOf(sim.state).filter((p) => ids.includes(p.id));
  if (marks.length !== ids.length) throw new Error(`the run has no pillar of every id asked (${ids.join(', ')})`);
  const goal = { x: marks.reduce((a, p) => a + p.x, 0) / marks.length, y: marks.reduce((a, p) => a + p.y, 0) / marks.length };
  let end = 'steps';
  for (let made = 0; made < steps; made++) {
    if (sim.state.run.end !== null) { end = 'runOver'; break; }
    const p = sim.state.rider.pos;
    const left = Math.hypot(goal.x - p.x, goal.y - p.y);
    if (left === 0) { end = 'there'; break; }
    const answer = overlayInputs(sim.state);
    // `+ 0` so that no minus zero goes into an input.
    const steer: InputBody[] = [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - p.y) / left) * STEER_GRID) + 0 }];
    each(sim.state, sim.step(answer ?? steer).events);
  }
  return ridden(sim, end);
}

/**
 * Hold still where the knight stands (no steer at all; every overlay answered) until the rules' clock reads
 * `seconds`: the crowd comes to him. Ends 'clock' at that second, 'runOver' if the run ended before it.
 */
export function holdUntil(sim: Sim, seconds: number, each: Step = NO_STEP): Ridden {
  const hz = settingNumber('sim_step_hz');
  let end = 'stepCap';
  for (let steps = 0; steps < 2 * seconds * hz; steps++) {
    if (sim.state.run.end !== null) { end = 'runOver'; break; }
    if (sim.state.clock.tick >= seconds * hz) { end = 'clock'; break; }
    each(sim.state, sim.step(overlayInputs(sim.state) ?? []).events);
  }
  return ridden(sim, end);
}

/** A ring the knight rides: its middle as a step from a pillar's middle, its radius, and how far ahead on it he steers (a share of a whole turn). */
export interface Ring { offL: { x: number; y: number }; radiusL: number; leadTurn: number }
/**
 * Ride a ring by the pillar `id`, the way the clock's hand turns on the screen, until the rules' clock reads
 * `seconds` or `stop` says so of the state: the crowd follows him inside the ring, and where the ring's middle
 * lies a step off the pillar the crowd's own round runs over the pillar. He steers at the place `leadTurn` of
 * a whole turn ahead of him on the ring, so he comes onto it from wherever he stands. Ends 'stopped' where
 * `stop` said so, 'clock' at that second, 'runOver' if the run ended before. The ring is the rider's way, no
 * number of the game.
 */
export function rideRound(sim: Sim, id: number, ring: Ring, seconds: number, each: Step = NO_STEP, stop: (state: State) => boolean = () => false): Ridden {
  const hz = settingNumber('sim_step_hz');
  const mark = pillarsOf(sim.state).find((q) => q.id === id);
  if (!mark) throw new Error(`the Courtyard has no pillar ${id}`);
  let end = 'stepCap';
  for (let steps = 0; steps < 2 * seconds * hz; steps++) {
    if (sim.state.run.end !== null) { end = 'runOver'; break; }
    if (stop(sim.state)) { end = 'stopped'; break; }
    if (sim.state.clock.tick >= seconds * hz) { end = 'clock'; break; }
    const p = sim.state.rider.pos;
    const mx = mark.x + ring.offL.x, my = mark.y + ring.offL.y;
    const ahead = Math.atan2(p.y - my, p.x - mx) + ring.leadTurn * 2 * Math.PI;
    const gx = mx + ring.radiusL * Math.cos(ahead) - p.x;
    const gy = my + ring.radiusL * Math.sin(ahead) - p.y;
    const left = Math.hypot(gx, gy) || 1;
    const steer: InputBody[] = [{ type: 'steer', x: Math.round((gx / left) * STEER_GRID) + 0, y: Math.round((gy / left) * STEER_GRID) + 0 }];
    each(sim.state, sim.step(overlayInputs(sim.state) ?? steer).events);
  }
  return ridden(sim, end);
}

/** The bodies about a pillar. */
export interface Crowd { pillar: number; within: number; seen: number; inView: number; over: number; under: number; left: number; right: number; nearestL: number }
/**
 * The enemies about the pillar `id` as the state stands: `within` counts those whose middle lies within
 * `reachL` of the pillar's middle; of them `over` stand lower on the screen than the pillar's foot (the
 * greater y: drawn over it by the ground anchor's order, kit/02-SUBJECT.md l.82) and `under` higher (drawn
 * under it); `left` and `right` of its middle likewise. `inView` counts every enemy inside the view,
 * `seen` those of `within` whose middle lies inside the view. `reachL` is the caller's own measure.
 */
export function crowdAbout(state: State, id: number, reachL: number): Crowd {
  const p = pillarsOf(state).find((q) => q.id === id);
  if (!p) throw new Error(`the Courtyard has no pillar ${id}`);
  const v = state.view;
  let within = 0, seen = 0, inView = 0, over = 0, under = 0, left = 0, right = 0, nearestL = Infinity;
  for (const e of state.enemies) {
    const inside = Math.abs(e.pos.x - v.x) <= v.w / 2 && Math.abs(e.pos.y - v.y) <= v.h / 2;
    if (inside) inView++;
    const d = Math.hypot(e.pos.x - p.x, e.pos.y - p.y);
    nearestL = Math.min(nearestL, d);
    if (d > reachL) continue;
    within++;
    if (inside) seen++;
    if (e.pos.y > p.y) over++; else under++;
    if (e.pos.x < p.x) left++; else right++;
  }
  return { pillar: id, within, seen, inView, over, under, left, right, nearestL };
}

/**
 * The way of the still of a pillar against a crowd (courtyard-crowd.json; at a closer start of the field,
 * courtyard-crowd-closer.json). `rings` names a ring of its own for a window by the window's key of
 * config/showcase.json (wayIn); `seen` asks that the ride stop only where the pillar stands whole in the view
 * and every body the measure counts stands inside the view.
 */
export interface CrowdWay { pillar: number; share: number; seconds: number; ring: Ring; capS: number; reachL: number; atLeast: number; eachSide: number; rings?: Record<string, Ring>; seen?: boolean }
/** The way as a window rides it: the ring the way names for that window where it names one, else the way's own. */
export function wayIn(way: CrowdWay, window: string): CrowdWay {
  const own = way.rings?.[window];
  return own === undefined ? way : { ...way, ring: own };
}
/** True where the pillar `id` stands whole inside the view (its middle and its radius, the rules' own). */
export function pillarWhole(state: State, id: number): boolean {
  const p = pillarsOf(state).find((q) => q.id === id);
  if (!p) throw new Error(`the Courtyard has no pillar ${id}`);
  const v = state.view;
  return Math.abs(p.x - v.x) + p.r < v.w / 2 && Math.abs(p.y - v.y) + p.r < v.h / 2;
}
/**
 * True where the crowd stands about the way's pillar as its measure says: enough bodies within its reach, and
 * enough of them on each of its four sides; where the way asks `seen`, the pillar whole in the view and every
 * one of those bodies inside the view besides.
 */
export function crowdStands(state: State, way: CrowdWay): boolean {
  const q = crowdAbout(state, way.pillar, way.reachL);
  if (!(q.within >= way.atLeast && Math.min(q.left, q.right) >= way.eachSide && Math.min(q.over, q.under) >= way.eachSide)) return false;
  return way.seen !== true || (q.seen === q.within && pillarWhole(state, way.pillar));
}
/** The whole ride of that still: toward the pillar, then the ring until the crowd stands about the pillar (or the way's cap of seconds). */
export function rideToCrowd(sim: Sim, way: CrowdWay, each: Step = NO_STEP): { to: Ridden; round: Ridden; crowd: Crowd } {
  const to = rideToward(sim, [way.pillar], way.share, way.seconds, each);
  const round = rideRound(sim, way.pillar, way.ring, way.capS, each, (state) => crowdStands(state, way));
  return { to, round, crowd: crowdAbout(sim.state, way.pillar, way.reachL) };
}

/** The parts the crowd's still is drawn in (courtyard-still.mjs --crowd), besides the whole. */
export const PARTS = ['whole', 'bare', 'pillars', 'higher', 'lower'] as const;
export type Part = (typeof PARTS)[number];
/**
 * A state for ONE drawing that holds a part of what stands, so that the still's sheet can measure on the drawn
 * pictures which bodies lie over the pillar `id`: 'pillars' has no enemy; 'bare' no enemy and no solid;
 * 'higher' only the enemies whose middle stands higher on the screen than the pillar's foot (the lesser or
 * equal y, crowdAbout's `under`); 'lower' only the others (its `over`); 'whole' is the state itself. A part is
 * a new object beside the state with new lists of the SAME bodies: the state is read and nothing in it is
 * changed, and no step of the rules is ever given a part.
 */
export function partOf(state: State, part: Part, id: number): State {
  if (part === 'whole') return state;
  const p = pillarsOf(state).find((q) => q.id === id);
  if (!p) throw new Error(`the Courtyard has no pillar ${id}`);
  const enemies = part === 'higher' ? state.enemies.filter((e) => e.pos.y <= p.y) : part === 'lower' ? state.enemies.filter((e) => e.pos.y > p.y) : [];
  return { ...state, enemies, field: part === 'bare' ? { ...state.field, solids: [] } : state.field };
}

/**
 * A DANGER MARK ACROSS A PILLAR'S SHADOW (the lead's ruling of Dec 7, 2026, 10:39 AM MT: "one still with a danger
 * mark across the pillar's shadow, the mark's colour MEASURED on the shadow and beside it"). An enemy's hazard of
 * the rules in its TELL, `share` of the tell run or more, whose shape (read by the rules' own reading of a place
 * in a shape, src/sim/boss/lords/geometry.ts, inShape) holds, on one side of the pillar `id`, BOTH a place ON the
 * shadow outside the pillar's own round (midway between the round's edge and the shadow's, `halfL` from the
 * pillar's middle: the shadow's half width, the caller's, from the look) AND a place BESIDE the shadow (as far
 * past its edge again), with both places inside the view. `seen` keeps the tick each hazard was first seen at
 * (the caller's, for one ride). The places are this tool's own way of finding a moment; nothing here is a number
 * of the game, and the state is read and not changed.
 */
export interface MarkAcross { hazard: number; attack: string; kind: string; shape: unknown; liveAt: number; firstSeen: number; tick: number; tellShare: number; side: number; on: { x: number; y: number }; beside: { x: number; y: number } }
export function markAcross(state: State, id: number, halfL: number, seen: Map<number, number>, share: number): MarkAcross | null {
  const p = pillarsOf(state).find((q) => q.id === id);
  if (!p || !p.inField) return null;
  const tick = state.clock.tick;
  const v = state.view;
  const inView = (q: { x: number; y: number }): boolean => Math.abs(q.x - v.x) < v.w / 2 && Math.abs(q.y - v.y) < v.h / 2;
  let found: MarkAcross | null = null;
  for (const h of state.hazards) {
    if (!seen.has(h.id)) seen.set(h.id, tick);
    if (found !== null || h.owner !== 'enemies' || h.phase !== 'tell') continue;
    const from = seen.get(h.id)!;
    if (h.liveAt <= from) continue;
    const tellShare = (tick - from) / (h.liveAt - from);
    if (tellShare < share) continue;
    for (const side of [-1, 1]) {
      const on = { x: p.x + side * (p.r + halfL) / 2, y: p.y };
      const beside = { x: p.x + side * (halfL + (halfL - p.r) / 2), y: p.y };
      if (inView(on) && inView(beside) && inView(p) && inShape(h.shape, on) && inShape(h.shape, beside)) {
        found = { hazard: h.id, attack: h.attack, kind: h.shape.kind, shape: { ...h.shape }, liveAt: h.liveAt, firstSeen: from, tick, tellShare, side, on, beside };
        break;
      }
    }
  }
  return found;
}

/**
 * The ride to that still, in two parts, both rings by the pillar `id` (rideRound) and both capped at `seconds` of
 * the rules' clock: FIRST the ring `first` (a wide one, on which the knight lives: the crowd's own way) until an
 * enemy's hazard in its tell is in the field at all (in the first land's Courtyard the bodies that lay one come
 * late); THEN the ring `ring`, close by the pillar, until a mark lies across its shadow (markAcross). The rings
 * are the rider's way, no number of the game.
 */
export function rideToMark(sim: Sim, id: number, first: Ring, ring: Ring, seconds: number, halfL: number, share: number, each: Step = NO_STEP): { first: Ridden; round: Ridden; mark: MarkAcross | null } {
  const seen = new Map<number, number>();
  let mark: MarkAcross | null = null;
  const before = rideRound(sim, id, first, seconds, each, (state) => state.hazards.some((h) => h.owner === 'enemies' && h.phase === 'tell'));
  const round = rideRound(sim, id, ring, seconds, each, (state) => { mark = markAcross(state, id, halfL, seen, share); return mark !== null; });
  return { first: before, round, mark };
}

/**
 * A BODY ON A PILLAR'S SHADOW (the lead's ruling of Dec 7, 2026, 11:18 AM MT, condition 2: "one still with a foe
 * standing in the shadow and one with the knight in it, at true size, so I see that a body on a shadow reads
 * right"). The shadow is the plan's oval about the pillar's middle, `rx` and `ry` its half sides (the caller's,
 * from the look). A body stands ON it where its own middle, the place of its feet, lies inside the oval drawn in
 * to `inner` of its half sides (the caller's: 1 the whole oval; less, clear of its soft rim) and inside the view.
 * `whole`: the whole oval lies inside the view. `nearest` says how far in the nearest body's feet stand, as a
 * share of the oval's half sides (0 its middle, 1 its rim). Nothing here is a number of the game, and the state
 * is read and not changed.
 */
export interface OnShadow { pillar: number; x: number; y: number; rx: number; ry: number; inner: number; whole: boolean; knight: boolean; knightAt: number; foes: { id: number; x: number; y: number; at: number }[] }
export function onShadow(state: State, id: number, rx: number, ry: number, inner: number): OnShadow {
  const p = pillarsOf(state).find((q) => q.id === id);
  if (!p) throw new Error(`the Courtyard has no pillar ${id}`);
  const v = state.view;
  const at = (q: { x: number; y: number }): number => Math.hypot((q.x - p.x) / rx, (q.y - p.y) / ry);
  const seen = (q: { x: number; y: number }): boolean => Math.abs(q.x - v.x) < v.w / 2 && Math.abs(q.y - v.y) < v.h / 2;
  const on = (q: { x: number; y: number }): boolean => at(q) <= inner && seen(q);
  return {
    pillar: id, x: p.x, y: p.y, rx, ry, inner,
    whole: Math.abs(p.x - v.x) + rx < v.w / 2 && Math.abs(p.y - v.y) + ry < v.h / 2,
    knight: on(state.rider.pos), knightAt: at(state.rider.pos),
    foes: state.enemies.filter((e) => on(e.pos)).map((e) => ({ id: e.id, x: e.pos.x, y: e.pos.y, at: at(e.pos) })),
  };
}
/**
 * The ride to a foe on the shadow: the ring `ring` by the pillar `id` (rideRound) until a foe stands on the
 * pillar's shadow, the knight does not and the whole shadow is in the view, or `seconds` of the rules' clock.
 */
export function rideToFoeOnShadow(sim: Sim, id: number, ring: Ring, seconds: number, rx: number, ry: number, inner: number, each: Step = NO_STEP): { round: Ridden; on: OnShadow } {
  const round = rideRound(sim, id, ring, seconds, each, (state) => { const q = onShadow(state, id, rx, ry, inner); return q.whole && q.foes.length > 0 && !q.knight; });
  return { round, on: onShadow(sim.state, id, rx, ry, inner) };
}
/**
 * The ride of the knight onto the shadow: first to a place beside the pillar `id` on its own line across the
 * screen (`side` -1 its left, 1 its right; `offL` from the pillar's middle; reached where he is within `nearL`
 * of it), then straight at the pillar until his middle lies on the shadow, or `seconds` of the rules' clock.
 * Ends 'onShadow', 'clock' or 'runOver'.
 */
export function rideOntoShadow(sim: Sim, id: number, side: number, offL: number, nearL: number, seconds: number, rx: number, ry: number, inner: number, each: Step = NO_STEP): { round: Ridden; on: OnShadow } {
  const hz = settingNumber('sim_step_hz');
  const p = pillarsOf(sim.state).find((q) => q.id === id);
  if (!p) throw new Error(`the Courtyard has no pillar ${id}`);
  const beside = { x: p.x + side * offL, y: p.y };
  let end = 'stepCap', leg = 0;
  for (let steps = 0; steps < 2 * seconds * hz; steps++) {
    if (sim.state.run.end !== null) { end = 'runOver'; break; }
    const q = onShadow(sim.state, id, rx, ry, inner);
    if (q.knight && q.whole) { end = 'onShadow'; break; }
    if (sim.state.clock.tick >= seconds * hz) { end = 'clock'; break; }
    const at = sim.state.rider.pos;
    if (leg === 0 && Math.hypot(beside.x - at.x, beside.y - at.y) < nearL) leg = 1;
    const goal = leg === 0 ? beside : p;
    const left = Math.hypot(goal.x - at.x, goal.y - at.y) || 1;
    const steer: InputBody[] = [{ type: 'steer', x: Math.round(((goal.x - at.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - at.y) / left) * STEER_GRID) + 0 }];
    each(sim.state, sim.step(overlayInputs(sim.state) ?? steer).events);
  }
  return { round: ridden(sim, end), on: onShadow(sim.state, id, rx, ry, inner) };
}

/** A state for ONE drawing with no hazard of the rules in it (so no danger mark is listed): a new object beside the state, as partOf's. */
export function noMarks(state: State): State {
  return { ...state, hazards: [] };
}
