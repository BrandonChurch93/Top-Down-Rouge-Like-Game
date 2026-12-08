/**
 * THE CHASE, FOR A FILM OF THE ROWS IN MOTION (MARKS 164; the lead's order of Dec 8, 2026, 8:06 AM MT: "(b) IN
 * MOTION ... Twelve hounds that MOVE by the games own rules of pursuit and of keeping apart, the games clock
 * running (not HELD), after a point that moves and turns, so that they close up, part and close again").
 * A DEV LAY: no file of the game reads it and nothing of the game is changed.
 *
 * WHAT IS THE GAME'S OWN: the hounds are put on the field by the rules' own spawn and moved by the rules' own
 * step (src/sim/enemies: pursuit, keeping apart, and their tell, lunge and rest); THE POINT they follow is the
 * knight, the one thing the rules' pursuit follows, steered by the rules' own steer inputs (src/sim/rider) and
 * followed by the rules' own camera. No place is set by hand.
 * WHAT IS THE PAGE'S OWN (the lead's ruling of Dec 8, 2026, 8:15 AM MT, on the painter's picks): with all the
 * rules on the knight's weapons kill the pack and the pack kills the knight, so on this page NO WEAPON FIRES,
 * THE KNIGHT TAKES NO HARM AND THE DIRECTOR BRINGS NOBODY; the field, the boss, the cards and the chests are
 * the contract's stubs. Hence the words are HANDED BY HAND (Enemy.shown is the weapons' own), and in the cast
 * `turn` a word is laid and a word ends at a named second.
 * Every number here is the film's own and none is a number of the game.
 */
import { SHOWN_STATUSES, STEER_GRID, stubModules } from '../../../sim/contract/index';
import type { Fixture, InputBody, Modules, ShownStatus, SimEvent, State } from '../../../sim/contract/index';
import { buildModules } from '../../../sim/index';
import { resumeSim } from '../../../sim/loop/sim';
import { STATUS_PIP, statusRowOf, statusRowPlaces, statusRowRoom, type StatusPipLook } from '../status';
import { statusHuddles, type HuddleRow } from './status-huddle';

export const CHASE_CASTS = ['same', 'differ', 'turn'] as const;
export type ChaseCast = (typeof CHASE_CASTS)[number];
/** A word that is laid on, or ends on, the hounds of these places among `of` at a second of the film. */
interface ChaseTurn { readonly at: number; readonly word: ShownStatus; readonly on: readonly number[]; readonly of: number; readonly laid: boolean }
export const STATUS_CHASE = {
  /** The pack's body, by the catalogue's id, and how many of it. */
  body: 'enemy_la1_gargoyle_hound',
  hounds: 12,
  /** The film's length in seconds of the rules' clock. */
  seconds: 12,
  /**
   * Where the hounds are put at the start, in L from the knight: packs, each in ranks of `across`, `pitch`
   * apart, about its middle `at`.
   */
  across: 4,
  pitch: 2,
  packs: [{ count: 12, at: { x: 0.9, y: -6.5 } }],
  /**
   * The knight's steering, from each second on, as shares of a whole tilt: he stands until the pack has him,
   * rides off, turns, stands until it has him again, rides off and turns once more.
   */
  steer: [
    { at: 0, x: 0, y: 0 },
    { at: 3, x: 0.6, y: 0.8 },
    { at: 5, x: -1, y: 0 },
    { at: 6.5, x: 0, y: 0 },
    { at: 8.5, x: 0.8, y: -0.6 },
    { at: 10.5, x: -0.8, y: 0.6 },
  ],
  /**
   * THE THREE CASTS (the lead's order): `same`, the same two words on each; `differ`, a third with Burn, a
   * third with Burn and Shock, a third with none, hound by hound in turn; `turn`, Burn on each, Shock laid on
   * every second hound at a second of the film and Burn ending on every hound at a later one.
   */
  casts: {
    same: { words: [['burn', 'shock']], turns: [] },
    differ: { words: [['burn'], ['burn', 'shock'], []], turns: [] },
    turn: { words: [['burn']], turns: [{ at: 4, word: 'shock', on: [0], of: 2, laid: true }, { at: 8, word: 'burn', on: [0, 1], of: 2, laid: false }] },
  },
  /**
   * THE LEAST CURE OF A HOP (`eased`): the most a row's place moves in one step of the rules' clock, as a share
   * of a mark: the length counted as a hop, so the cure is none of its own, and (MEASURED on the upright phone,
   * 10.5 px against 9.04 px) more than a hound's own greatest move in a step, so a row keeps up with its body.
   */
  ease: 0.25,
  /** A move is counted as a hop where it is more than this share of a mark in one step (the lead's measure: "more than a quarter of a mark"). */
  hop: 0.25,
} as const satisfies { casts: Record<ChaseCast, { words: readonly (readonly ShownStatus[])[]; turns: readonly ChaseTurn[] }> } & Record<string, unknown>;

/** The words hound `k` of the pack shows at this tick of a cast, as the contract asks of Enemy.shown: in the order of SHOWN_STATUSES, each once. */
export function chaseShown(cast: ChaseCast, k: number, tick: number, hz: number): ShownStatus[] {
  const c: { words: readonly (readonly ShownStatus[])[]; turns: readonly ChaseTurn[] } = STATUS_CHASE.casts[cast];
  const words = new Set<ShownStatus>(c.words[k % c.words.length]!);
  for (const t of c.turns) {
    if (tick < Math.round(t.at * hz) || !t.on.includes(k % t.of)) continue;
    if (t.laid) words.add(t.word);
    else words.delete(t.word);
  }
  return SHOWN_STATUSES.filter((word) => words.has(word));
}

/** The steer inputs due at this tick: the film's steering on the grid the contract holds a tilt on (inputs.ts, STEER_GRID), each sent on the tick its second begins, as a page sends a tilt when it changes. */
export function chaseSteer(tick: number, hz: number): InputBody[] {
  return STATUS_CHASE.steer.filter((s) => Math.round(s.at * hz) === tick).map((s) => ({ type: 'steer', x: Math.round(s.x * STEER_GRID), y: Math.round(s.y * STEER_GRID) }));
}

/**
 * The modules of the chase: the game's own rider and enemies; the game's weapons with no fire (the build and
 * its speeds stand, nothing is struck); every other the contract's stub. The knight takes no harm: the hits
 * on him are handed to the stub's.
 */
export function chaseModules(): Modules {
  const game = buildModules();
  const stub = stubModules();
  return { ...stub, rider: { ...game.rider, takeHits: stub.rider.takeHits, hurt: stub.rider.hurt }, enemies: game.enemies, weapons: { ...game.weapons, fire: stub.weapons.fire } };
}

/** A chase under way: its state (one object, stepped in place) and one step of the rules' clock, which gives the step's events. */
export interface ChaseRun { readonly state: State; readonly cast: ChaseCast; step(): readonly SimEvent[] }
let last: ChaseRun | null = null;
/** The chase last laid (the page steps it on), or none. */
export const chaseRun = (): ChaseRun | null => last;

/**
 * Lays the chase at tick 0: the pack about the knight, who starts where the rules' start put him, each hound
 * with the words of its cast (`words` false: none, in every step). `made`: the rules' own fixture, made by the
 * caller WITH the chase's modules (chaseModules) and the window's view. This file makes no state: the page's
 * is made by dev/pack-state.ts, the one file of the dev page that does and that the list of the rides outside
 * the players' way names (tests/sim/cards/outside-rides.list.ts); every film, still and figure of the chase
 * is HAND-SET and says so in its first words.
 */
export function layStatusChase(made: Fixture, cast: ChaseCast, words = true): ChaseRun {
  const { state, ctx, data, modules } = made;
  const hz = data.stepHz;
  const c = STATUS_CHASE;
  const pack: number[] = [];
  for (const p of c.packs) {
    const ranks = Math.ceil(p.count / c.across);
    for (let k = 0; k < p.count; k++) {
      const pos = { x: state.rider.pos.x + p.at.x + (k % c.across - (c.across - 1) / 2) * c.pitch, y: state.rider.pos.y + p.at.y + (Math.floor(k / c.across) - (ranks - 1) / 2) * c.pitch };
      pack.push(modules.enemies.spawn(state, ctx, { body: c.body, form: 'regular', pos, hpMult: 1, hp: null, slot: -1 }).id);
    }
  }
  const hand = (): void => {
    if (!words) return;
    for (const e of state.enemies) {
      const k = pack.indexOf(e.id);
      if (k >= 0) e.shown = chaseShown(cast, k, state.clock.tick, hz);
    }
  };
  hand();
  const sim = resumeSim(state, modules, { data });
  const run: ChaseRun = {
    state,
    cast,
    step() {
      const events = sim.step(chaseSteer(state.clock.tick, hz)).events;
      hand();
      return events;
    },
  };
  last = run;
  return run;
}

/** A row as it is laid: the bodies whose words it holds, the body after which it is drawn, its words, its middle across, its foot and a mark's size. */
export interface ChaseRow { readonly ids: readonly number[]; readonly bearer: number; readonly shown: readonly string[]; readonly x: number; readonly foot: number; readonly size: number }
/** A box, its sides. */
export interface ChaseBox { readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number }

/**
 * The rows laid of these rows alone: each as it is (`joined` false: as drawn now), or the rows of a huddle as
 * one row (`joined`: the offer (b), dev/status-huddle.ts). Rows of no mark are none.
 */
export function chaseRows(alone: readonly HuddleRow[], size: number, joined: boolean, pictured = false, pip: StatusPipLook = STATUS_PIP.look): ChaseRow[] {
  if (joined) return statusHuddles(alone, size, pictured, pip).map((h) => ({ ids: h.ids, bearer: h.bearer, shown: h.shown, x: h.x, foot: h.foot, size }));
  return alone.filter((r) => statusRowOf(r.shown).length > 0).map((r) => ({ ids: [r.id], bearer: r.id, shown: statusRowOf(r.shown), x: r.x, foot: r.foot, size }));
}

/** The box of each mark of a row: its room across (status.ts, statusRowRoom), a mark high up from the foot. */
export function chaseMarkBoxes(row: ChaseRow, pictured = false, pip: StatusPipLook = STATUS_PIP.look): ChaseBox[] {
  return statusRowPlaces(row.shown, row.x, row.size, pictured, pip).map((m) => {
    const room = statusRowRoom(m.look, pictured, pip);
    return { x0: m.x + room.x0 * row.size, y0: row.foot - row.size, x1: m.x + room.x1 * row.size, y1: row.foot };
  });
}

/**
 * How the rows came together and parted from one step to the next, among the bodies that bear a row in both:
 * a JOIN for every row of before more than one that a row of after draws its bodies from; a PARTING for every
 * row of after more than one that the bodies of a row of before stand in.
 */
export function chaseChanges(before: readonly ChaseRow[], after: readonly ChaseRow[]): { joins: number; partings: number } {
  const was = new Map<number, number>();
  before.forEach((r, i) => r.ids.forEach((id) => was.set(id, i)));
  const is = new Map<number, number>();
  after.forEach((r, i) => r.ids.forEach((id) => is.set(id, i)));
  let joins = 0;
  let partings = 0;
  for (const r of after) {
    const from = new Set(r.ids.filter((id) => was.has(id)).map((id) => was.get(id)!));
    joins += Math.max(0, from.size - 1);
  }
  for (const r of before) {
    const to = new Set(r.ids.filter((id) => is.has(id)).map((id) => is.get(id)!));
    partings += Math.max(0, to.size - 1);
  }
  return { joins, partings };
}

/** A move of the length asked itself is no hop: the length is taken a hair longer, for the rounding of a sum. */
const HAIR = 1 + 1e-9;

/**
 * How far the row that holds a body's words moved from one step to the next, body by body (those that bear a
 * row in both): the greatest, whose it was, and how many moved more than `over`. `shift`: what is taken from
 * every move first (the window's own move, for a move on the screen); none, the move over the ground.
 */
export function chaseMoves(before: readonly ChaseRow[], after: readonly ChaseRow[], over: number, shift: { x: number; y: number } = { x: 0, y: 0 }): { most: number; id: number; hops: number; rows: number } {
  const was = new Map<number, ChaseRow>();
  for (const r of before) for (const id of r.ids) was.set(id, r);
  let most = 0;
  let whose = -1;
  let hops = 0;
  let rows = 0;
  for (const r of after) {
    for (const id of r.ids) {
      const b = was.get(id);
      if (!b) continue;
      rows++;
      const far = Math.hypot(r.x - b.x - shift.x, r.foot - b.foot - shift.y);
      if (far > over * HAIR) hops++;
      if (far > most) { most = far; whose = id; }
    }
  }
  return { most, id: whose, hops, rows };
}

/**
 * How far each DRAWN row moved from one step to the next: a row of after from where the row of its BEARER
 * stood before (the least cure moves a row so). `lost`: the rows of before whose bearer still shows a word
 * after and bears no row of its own there. `rows`: the rows of after whose bearer was in a row before.
 */
export function chaseRowMoves(before: readonly ChaseRow[], after: readonly ChaseRow[], over: number, shift: { x: number; y: number } = { x: 0, y: 0 }): { most: number; id: number; hops: number; rows: number; lost: number } {
  const was = new Map<number, ChaseRow>();
  for (const r of before) for (const id of r.ids) was.set(id, r);
  const shows = new Set<number>();
  const bears = new Set<number>();
  for (const r of after) { bears.add(r.bearer); for (const id of r.ids) shows.add(id); }
  let most = 0;
  let whose = -1;
  let hops = 0;
  let rows = 0;
  for (const r of after) {
    const b = was.get(r.bearer);
    if (!b) continue;
    rows++;
    const far = Math.hypot(r.x - b.x - shift.x, r.foot - b.foot - shift.y);
    if (far > over * HAIR) hops++;
    if (far > most) { most = far; whose = r.bearer; }
  }
  let lost = 0;
  for (const r of before) if (shows.has(r.bearer) && !bears.has(r.bearer)) lost++;
  return { most, id: whose, hops, rows, lost };
}

/**
 * THE LEAST CURE OF A HOP: every row goes from where the row of its bearer stood the step before towards
 * where it would stand now, and never farther than `cap` in one step. A row whose bearer bore none before
 * stands where it would. It costs a memory of the step before (`before`: the rows as they were LAID then).
 */
export function chaseEased(before: readonly ChaseRow[], target: readonly ChaseRow[], cap: number): ChaseRow[] {
  const was = new Map<number, ChaseRow>();
  for (const r of before) for (const id of r.ids) was.set(id, r);
  return target.map((r) => {
    const b = was.get(r.bearer);
    if (!b) return r;
    const dx = r.x - b.x;
    const dy = r.foot - b.foot;
    const far = Math.hypot(dx, dy);
    if (far <= cap || !(far > 0)) return r;
    return { ...r, x: b.x + (dx / far) * cap, foot: b.foot + (dy / far) * cap };
  });
}

/** A body of the picture: where it is drawn (its feet) and the box of its picture, by its id. */
export interface ChaseBody { readonly id: number; readonly x: number; readonly y: number; readonly box: ChaseBox | null }

/**
 * THE SHARES OF ONE PICTURE, by the boxes and not by the paint (a mark's box is its room in a row, a mark
 * high): of the marks' boxes, how much lies UNDER another row's mark and how much lies OVER the picture box
 * of a body; and of the bodies' picture boxes, how much is HIDDEN by a mark. In the scene's order of drawing:
 * the bodies from the highest on the screen to the lowest (of two as high, the lesser id first), a row right
 * after its bearer. Counted on a grid of `cell` (a pixel of the picture, in the rows' own length).
 */
export function chaseShares(rows: readonly ChaseRow[], bodies: readonly ChaseBody[], cell: number, pictured = false, pip: StatusPipLook = STATUS_PIP.look): { marks: number; under: number; over: number; pack: number; hidden: number } {
  const order = [...bodies].sort((p, q) => p.y - q.y || p.id - q.id);
  const things: { box: ChaseBox; mark: boolean; row: number }[] = [];
  for (const b of order) {
    if (b.box) things.push({ box: b.box, mark: false, row: -1 });
    rows.forEach((r, i) => { if (r.bearer === b.id) for (const box of chaseMarkBoxes(r, pictured, pip)) things.push({ box, mark: true, row: i }); });
  }
  const none = { marks: 0, under: 0, over: 0, pack: 0, hidden: 0 };
  if (things.length === 0 || !(cell > 0)) return none;
  const x0 = Math.min(...things.map((t) => t.box.x0));
  const y0 = Math.min(...things.map((t) => t.box.y0));
  const w = Math.max(1, Math.ceil((Math.max(...things.map((t) => t.box.x1)) - x0) / cell));
  const h = Math.max(1, Math.ceil((Math.max(...things.map((t) => t.box.y1)) - y0) / cell));
  // A cell of the grid: whether a body's box was laid there yet, and the row of the mark last laid there (-1: none).
  const body = new Uint8Array(w * h);
  const top = new Int16Array(w * h).fill(-1);
  // Of each cell a mark was laid in: whether it lay over a body when laid, and whether a later row's mark covered it.
  const out = { ...none };
  const span = (t: ChaseBox): { c0: number; c1: number; r0: number; r1: number } => ({ c0: Math.max(0, Math.round((t.x0 - x0) / cell)), c1: Math.min(w, Math.round((t.x1 - x0) / cell)), r0: Math.max(0, Math.round((t.y0 - y0) / cell)), r1: Math.min(h, Math.round((t.y1 - y0) / cell)) });
  const hid = new Uint8Array(w * h);
  for (const t of things) {
    const s = span(t.box);
    for (let r = s.r0; r < s.r1; r++) {
      for (let c = s.c0; c < s.c1; c++) {
        const i = r * w + c;
        if (!t.mark) {
          // A body laid later lies over what stands there: the cell is the body's again.
          body[i] = 1;
          hid[i] = 0;
          continue;
        }
        if (top[i] === t.row) continue;
        out.marks++;
        if (top[i]! >= 0) out.under++;
        if (body[i] === 1) { out.over++; hid[i] = 1; }
        top[i] = t.row;
      }
    }
  }
  for (let i = 0; i < w * h; i++) { out.pack += body[i]!; out.hidden += hid[i]!; }
  return out;
}

/** One step of the film as it is drawn: the rows laid, the bodies, and where the window looks (all in one length). */
export interface ChaseStep { readonly rows: readonly ChaseRow[]; readonly bodies: readonly ChaseBody[]; readonly view: { readonly x: number; readonly y: number } }
/** The least, the most and the mean of a list; of none, nothing. */
const range = (list: readonly number[]): { least: number; most: number; mean: number } => (list.length === 0 ? { least: 0, most: 0, mean: 0 } : { least: Math.min(...list), most: Math.max(...list), mean: list.reduce((s, v) => s + v, 0) / list.length });

export interface ChaseMeasure {
  steps: number;
  seconds: number;
  /** How often rows came together and parted, over the film and in a second. */
  joins: number; partings: number; joinsASecond: number; partingsASecond: number;
  /** The rows laid in a step. */
  rows: { least: number; most: number; mean: number };
  /** The greatest move of a row's place in ONE step: over the ground, and on the screen (less the window's own move); the step it ends in; in how many steps a row moved more than `hop`, and how many rows did so in all. */
  ground: { most: number; step: number; steps: number; rows: number };
  screen: { most: number; step: number; steps: number; rows: number };
  /** The same of the DRAWN rows over the ground (chaseRowMoves: a row from where its bearer's row stood), and how many rows were lost from over their bodies in all. */
  drawn: { most: number; step: number; steps: number; rows: number; lost: number };
  /** The greatest move of a body's own place in one step, over the ground and on the screen. */
  body: { ground: number; screen: number };
  /** Of the marks' boxes the share under another row's mark and the share over a body's picture box; of the bodies' picture boxes the share hidden by a mark. */
  under: { least: number; most: number; mean: number };
  over: { least: number; most: number; mean: number };
  hidden: { least: number; most: number; mean: number };
}

/**
 * THE MEASURES OF A FILM, from every step of it: `hz` steps to a second, `hop` the length over which a move
 * in one step is counted (a quarter of a mark), `cell` a pixel in the steps' own length.
 */
export function chaseMeasure(steps: readonly ChaseStep[], hz: number, hop: number, cell: number, pictured = false, pip: StatusPipLook = STATUS_PIP.look): ChaseMeasure {
  let joins = 0;
  let partings = 0;
  const ground = { most: 0, step: -1, steps: 0, rows: 0 };
  const screen = { most: 0, step: -1, steps: 0, rows: 0 };
  const body = { ground: 0, screen: 0 };
  const drawn = { most: 0, step: -1, steps: 0, rows: 0, lost: 0 };
  const under: number[] = [];
  const over: number[] = [];
  const hidden: number[] = [];
  steps.forEach((now, i) => {
    const s = chaseShares(now.rows, now.bodies, cell, pictured, pip);
    if (s.marks > 0) { under.push(s.under / s.marks); over.push(s.over / s.marks); }
    if (s.pack > 0) hidden.push(s.hidden / s.pack);
    if (i === 0) return;
    const was = steps[i - 1]!;
    const c = chaseChanges(was.rows, now.rows);
    joins += c.joins;
    partings += c.partings;
    const shift = { x: now.view.x - was.view.x, y: now.view.y - was.view.y };
    const g = chaseMoves(was.rows, now.rows, hop);
    if (g.most > ground.most) { ground.most = g.most; ground.step = i; }
    if (g.hops > 0) { ground.steps++; ground.rows += g.hops; }
    const v = chaseMoves(was.rows, now.rows, hop, shift);
    if (v.most > screen.most) { screen.most = v.most; screen.step = i; }
    if (v.hops > 0) { screen.steps++; screen.rows += v.hops; }
    const d = chaseRowMoves(was.rows, now.rows, hop);
    if (d.most > drawn.most) { drawn.most = d.most; drawn.step = i; }
    if (d.hops > 0) { drawn.steps++; drawn.rows += d.hops; }
    drawn.lost += d.lost;
    for (const b of now.bodies) {
      const a = was.bodies.find((k) => k.id === b.id);
      if (!a) continue;
      body.ground = Math.max(body.ground, Math.hypot(b.x - a.x, b.y - a.y));
      body.screen = Math.max(body.screen, Math.hypot(b.x - a.x - shift.x, b.y - a.y - shift.y));
    }
  });
  const seconds = hz > 0 ? Math.max(0, steps.length - 1) / hz : 0;
  return {
    steps: steps.length, seconds, joins, partings, joinsASecond: seconds > 0 ? joins / seconds : 0, partingsASecond: seconds > 0 ? partings / seconds : 0,
    rows: range(steps.map((s) => s.rows.length)), ground, screen, drawn, body, under: range(under), over: range(over), hidden: range(hidden),
  };
}
