// THE FOOD'S WATCH: a ride of the real loop (src/sim/index.ts, buildModules and createSim) with one of the
// bed's riders, and a record of everything the Roast Haunch does on it (game-plan/BALANCE-build.md l.122,
// l.130, l.132). The field's own calls are wrapped, each call going on to the field's own function with the
// same hands, so the record is read at the call itself and not a step later: what the food counted before
// the schedule of step 15 ran, the view a breakable was laid by, the place a carrier fell at. The watch
// writes nothing into the state and draws on no stream: a ride under it is the ride without it.
// With the food it records the standard breakables and the three tactical items of the same ride (l.123 to
// l.125, l.130, l.132), and reads the field's rolls themselves: a stream of its own, made of the same seed
// and name as the field's (src/core/rng.ts: a stream is its seed and its name), is led to the field's count
// of draws after each call, so that the numbers the field drew in the call are read with no draw taken from
// the field. The watch says aloud (it throws) where a call's draws are not the ones its reading knows.
// A helper of tests/sim/field/food-held-ride.test.ts; no rule of the game and no number of it.
import { settingNumber, tacticalCarrierShares, tacticalItemChances } from '../../../src/data/index';
import { Stream } from '../../../src/core/rng';
import { buildModules, createSim, solidGap, solidsOf, ticksOf } from '../../../src/sim/index';
import type { Enemy, Modules, RunStart, State, Vec } from '../../../src/sim/index';
import { LINE, PICKUP, PROP } from '../../../src/sim/field/index';
import type { PickupKind } from '../../../src/sim/index';
import { BED_SEEDS, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { seen } from './food-seeker';

/** The field's own bag, the food's part (src/sim/field/index.ts, FieldOwn). */
interface Bag {
  foodNext: number; foodMarkUntil: number; foodCarriers: number[]; propOwed?: string[]; seenEnemy: number;
  propNext: number; propLoot: Record<string, string>; propItem: Record<string, string>; carriers: Record<string, string>;
}
const bag = (state: State): Bag => state.field.own as unknown as Bag;

/** No mark waits (src/sim/field/index.ts, FieldOwn.foodMarkUntil: "-1 when none waits"), read off a new run. */
export const NO_MARK = bag(createSim(start, BED_SEEDS[0], 'computer', buildModules()).state).foodMarkUntil;

/** One opportunity as it fell due. */
export interface Due {
  /** Its number, from 1. */
  n: number;
  tick: number;
  wave: number;
  /**
   * The food on the field, reserved and loose, as the schedule found it: what lay there before the call, less
   * the food breakables the far rule took off in that call, which runs before the schedule (row O3546).
   */
  before: number;
  /** What it made: a breakable laid, a breakable that waits for a place, a mark that waits, or nothing. */
  made: 'prop' | 'owed' | 'mark' | 'none';
  /** The wave tick the mark it made falls back at; NO_MARK where it made none. */
  until: number;
}
/** A food breakable as it was laid. */
export interface Laid {
  id: number;
  tick: number;
  pos: Vec;
  radius: number;
  /** How far its centre lay past the nearer edge of the view it was laid by, in L. */
  past: number;
  /** The least gap between its circle and a solid, in L; Infinity with no solid near. */
  gap: number;
}
/** A mark given to a body. */
export interface Given {
  id: number;
  tick: number;
  wave: number;
  /** The wave tick the mark would have fallen back at. */
  until: number;
  /** The least id among the bodies the field had not looked at before that tick and that may carry. */
  first: number;
  /** The body as it stood: what makes it one that may carry. */
  form: string;
  owner: string;
  role: string | undefined;
  child: boolean;
  /** The food on the field before the mark was given and after: the same reservation. */
  before: number;
  after: number;
}
/** How a carrier's reservation ended. */
export interface Ended {
  id: number;
  tick: number;
  /** killed: handed to the field with credit; cleared: handed without; left: gone with no hand-over. */
  how: 'killed' | 'cleared' | 'left';
  /** Where the body was, and where the field says a thing laid there comes to lie. */
  at: Vec | null;
  lie: Vec | null;
  /** The food laid for it, if one was. */
  food: Vec | null;
  before: number;
  after: number;
}
/** A food breakable as it broke. */
export interface Broken {
  id: number;
  tick: number;
  how: 'touch' | 'weapon' | 'band';
  pos: Vec;
  /** The knight's place at the break. */
  knight: Vec;
  /** The food it laid. */
  food: Vec | null;
  /** The locked ring of the tick, if one stood. */
  ring: { x: number; y: number; r: number } | null;
  before: number;
  after: number;
}
/** A loose food as it was taken: its id, his health before the field's step and after it. */
export interface Taken { id: number; tick: number; hp: number; maxHp: number; after: number }
/**
 * A loose food that lay before a step of the field and lay in his touch when that step was done (row O1949: a
 * knight who misses nothing leaves the Roast Haunch lying), with his health as the step left it. The touch is the field's own reckoning
 * (src/sim/field/index.ts, collect: the square of the way against the square of `pickup_collect_radius_L`).
 */
export interface Waited { id: number; tick: number; hp: number; maxHp: number }

/** The tactical items of the plan (BALANCE-build.md l.123 to l.125), by the field's own kind words. */
export const TACTICS: readonly PickupKind[] = [PICKUP.horn, PICKUP.keg, PICKUP.phial];

/**
 * The tactical items of a kind on the field, "reserved+loose" (BALANCE-build.md l.123 to l.125), counted by
 * the watch itself and not by the field's own count: the items that lie, the breakables that hold one and
 * the marked carriers.
 */
function tacticalOn(state: State, kind: string): number {
  const own = bag(state);
  return state.field.pickups.filter((p) => p.kind === kind).length
    + Object.values(own.propItem).filter((k) => k === kind).length
    + Object.values(own.carriers).filter((k) => k === kind).length;
}

/** The stream of the field's rolls (src/sim/field/index.ts: placeProp, rollPropItem, markCarriers). */
const DROPS = 'prop.drop';
/** The draws of a standard breakable at its spawn: its place, its gold, its tactical roll (src/sim/field/index.ts, placeProp). */
const STD_DRAWS = ['place', 'gold', 'roll'].length;
/**
 * The kind a draw lands on in a list of shares, in the list's order: the field's own kind word (the plan's
 * short word in small letters), null for the row of no item. `last`: a draw past every share takes the last
 * row, as the field's mark does.
 */
function kindOf(rows: readonly { word: string; pickup: string | null; share: number }[], u: number, last: boolean): string | null {
  let upTo = 0;
  for (const row of rows) {
    upTo += row.share;
    if (u < upTo) return row.pickup === null ? null : row.word.toLowerCase();
  }
  return last ? rows[rows.length - 1]!.word.toLowerCase() : null;
}

/** One standard breakable as it fell due (BALANCE-build.md l.130, `breakable_every_s`). */
export interface StdDue { n: number; tick: number; wave: number; made: 'prop' | 'owed' | 'none' }
/** A standard breakable as it was laid, with the rolls of its spawn. */
export interface StdLaid {
  id: number;
  tick: number;
  pos: Vec;
  radius: number;
  past: number;
  gap: number;
  /** The line word of its gold (a pouch or a coin), and the tactical item it holds, if one. */
  loot: string;
  item: string | null;
  /** The field's two draws of its spawn after its place: the one of its gold and its one tactical roll. */
  goldDraw: number;
  rollDraw: number;
  /** What its roll landed on by the plan's drop_chances: a tactical item's kind, or null for none. */
  rolled: string | null;
  /** How many of each tactical item the field held, reserved and loose, at its roll. */
  held: Record<string, number>;
}
/** One tactical mark of a regular as the field rolled it at the body's spawn. */
export interface Mark {
  tick: number;
  /** The kind the draw landed on by the plan's carrier shares. */
  kind: string;
  /** True where a body carries it from this tick; false where the roll lost its reservation. */
  kept: boolean;
  /** How many of that kind the field held, reserved and loose, before the call. */
  held: number;
}
/** A standard breakable as it broke, with what it laid. */
export interface StdBroken {
  id: number;
  tick: number;
  how: Broken['how'];
  pos: Vec;
  /** The gold objects it laid: each one's gold and line word, and where. */
  gold: { gold: number; line: string; pos: Vec }[];
  /** The pickups it laid, by kind. */
  items: string[];
  /** The gold objects that lay on the field before it broke (at `gold_pickup_field_cap` a new one goes into the nearest). */
  coins: number;
  /** Where the field says a thing laid at its place comes to lie. */
  lie: Vec;
}
/** A tactical mark given to a body at its spawn, and how it ended. */
export interface Carried { id: number; tick: number; kind: string }
export interface CarriedEnd { id: number; tick: number; kind: string; how: Ended['how']; item: boolean }

export interface FoodRide {
  name: string;
  seed: number;
  steps: number;
  /** The hash of the state at the ride's last call. */
  hash: string;
  /** The run's end word, or null where the ride stopped before one. */
  end: string | null;
  wave: number;
  dues: Due[];
  laid: Laid[];
  given: Given[];
  ended: Ended[];
  broken: Broken[];
  taken: Taken[];
  /** Every loose food left in his touch by a step of the field that ran (the run live, the knight alive), tick by tick. */
  waited: Waited[];
  /** The most food the field held at the end of any tick, and the first tick it held so much. */
  most: number;
  mostTick: number;
  /**
   * Row O3546: the food breakables that left the field unbroken, in the field's clean-up, by the tick: left
   * far behind for a time (src/sim/field/index.ts, farBarrels), each gave its place back.
   */
  left: { id: number; tick: number; pos: Vec }[];
  /** The food breakables that stood at the ride's last tick, by id, with their places. */
  standing: { id: number; pos: Vec }[];
  /** The loose foods that lay at the ride's last tick. */
  lying: number;
  /** How far the knight was from the nearest food breakable at the last tick, in L; Infinity with none. */
  nearest: number;
  /**
   * The food breakables that reached the view while they stood (BALANCE-feel.md l.404), each with the first
   * tick whose end found it so: the state the rider is asked on next.
   */
  viewed: { id: number; tick: number }[];
  /** The standard breakables and the tactical items of the same ride. */
  std: {
    dues: StdDue[];
    laid: StdLaid[];
    broken: StdBroken[];
    carried: Carried[];
    ended: CarriedEnd[];
    /** Every tactical mark the field rolled, kept or lost. */
    marks: Mark[];
    /** The tactical items the knight took off the ground. */
    taken: { kind: string; tick: number }[];
    /** The marks still carried at the ride's last tick, by the body's id. */
    carrying: Record<string, string>;
    /** The tactical items that lay loose at the ride's last tick, by kind. */
    lying: string[];
    /** The most of each tactical item the field held, reserved and loose, at the end of any tick. */
    most: Record<string, number>;
    /** The standard breakables that stood at the ride's last tick, with the item each holds. */
    standing: { id: number; pos: Vec; item: string | null }[];
  };
}

const far = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));
const foodProps = (state: State): State['field']['props'] => state.field.props.filter((p) => p.kind === PROP.food);
const foods = (state: State): State['field']['pickups'] => state.field.pickups.filter((p) => p.kind === PICKUP.food);
/** Food on the field, reserved and loose (BALANCE-build.md l.122): the loose ones, the breakables, the carriers, a mark that waits. */
export function foodOn(state: State): number {
  const own = bag(state);
  return foods(state).length + foodProps(state).length + own.foodCarriers.length + (own.foodMarkUntil === NO_MARK ? 0 : 1);
}
/** A body that may carry, by the plan's words (BALANCE-build.md l.130) as the state holds them. */
const mayCarry = (e: Enemy, plunderer: string): boolean => !e.gone && e.owner === 'enemies' && e.form === 'regular' && e.role !== plunderer && e.parent === undefined;

/**
 * Ride from `from` with `rider` on the real modules until the wave clock has reached `untilWave` ticks, the
 * run has ended or `capSteps` calls were made. `plunderer` is the role word of the body that never carries.
 */
export function foodRide(name: string, seed: number, rider: BedRider, from: RunStart, untilWave: number, capSteps: number, plunderer: string, watched = true): FoodRide {
  const modules: Modules = buildModules();
  const real = modules.field;
  const out: FoodRide = {
    name, seed, steps: 0, hash: '', end: null, wave: 0, dues: [], laid: [], given: [], ended: [], broken: [], taken: [], waited: [], left: [],
    most: 0, mostTick: 0, standing: [], lying: 0, nearest: Infinity, viewed: [],
    std: { dues: [], laid: [], broken: [], carried: [], ended: [], marks: [], taken: [], carrying: {}, lying: [], most: Object.fromEntries(TACTICS.map((k) => [k, 0])), standing: [] },
  };
  const twin = new Stream(seed, DROPS);
  const heldNow = (state: State): Record<string, number> => Object.fromEntries(TACTICS.map((k) => [k, tacticalOn(state, k)]));
  /** The standard breakables of a call that stood before it and do not after: each with what it laid. */
  interface Stood { id: number; pos: Vec }
  type FieldCtx = Parameters<Modules['field']['collect']>[1];
  const stdStood = (state: State, only?: number): Stood[] =>
    state.field.props.filter((p) => p.kind === PROP.standard && (only === undefined || p.id === only)).map((p) => ({ id: p.id, pos: { ...p.pos } }));
  const stdBreaks = (state: State, ctx: FieldCtx, stood: readonly Stood[], coins: readonly number[], picks: readonly number[], how: (pos: Vec) => Broken['how']): void => {
    const still = idsOf(state.field.props);
    // Where the field says a thing laid at a broken one's place comes to lie: asked after the break, of the same solids.
    const gone = stood.filter((p) => !still.includes(p.id)).map((p) => ({ ...p, lie: { ...real.freePlace!(state, ctx, p.pos, 0) } }));
    if (gone.length === 0) return;
    const gold = state.field.coins.filter((c) => !coins.includes(c.id) && c.line === LINE.breakable).map((c) => ({ gold: c.gold, line: c.line, pos: { ...c.pos } }));
    const items = state.field.pickups.filter((p) => !picks.includes(p.id) && p.kind !== PICKUP.food).map((p) => ({ kind: p.kind, pos: p.pos }));
    for (const p of gone) {
      const by = how(p.pos);
      // What lies where this one's things come to lie is its own. One broken by the band of a ring lays its
      // things inside the ring (the field's clearBand), at a place this watch does not ask for: it is given
      // all that the call laid.
      const same = (q: Vec): boolean => by === 'band' || (q.x === p.lie.x && q.y === p.lie.y);
      out.std.broken.push({ id: p.id, tick: state.clock.tick, how: by, pos: p.pos, gold: gold.filter((g) => same(g.pos)), items: items.filter((i) => same(i.pos)).map((i) => i.kind), coins: coins.length, lie: p.lie });
    }
  };
  const idsOf = (list: readonly { id: number }[]): number[] => list.map((p) => p.id);
  /** The foods laid since `had`, newest last. */
  const newFood = (state: State, had: readonly number[]): Vec | null => {
    const fresh = foods(state).filter((p) => !had.includes(p.id));
    return fresh.length === 0 ? null : { ...fresh[fresh.length - 1]!.pos };
  };
  /** The breaks of a call: the food breakables that stood before it and do not after. */
  const breaks = (state: State, stood: State['field']['props'], had: readonly number[], how: (p: State['field']['props'][number]) => Broken['how'], before: number): void => {
    const still = idsOf(state.field.props);
    const ring = state.boss?.ring;
    for (const p of stood) {
      if (still.includes(p.id)) continue;
      out.broken.push({
        id: p.id, tick: state.clock.tick, how: how(p), pos: { ...p.pos }, knight: { ...state.rider.pos }, food: newFood(state, had),
        ring: ring && ring.locked ? { x: ring.x, y: ring.y, r: ring.r } : null, before, after: foodOn(state),
      });
    }
  };
  const wrapped: Modules['field'] = {
    ...real,
    collect(state, ctx) {
      const stood = foodProps(state).map((p) => ({ ...p, pos: { ...p.pos } }));
      const had = idsOf(foods(state));
      const before = foodOn(state);
      const hp = state.rider.hp;
      const live = state.run.phase === 'live';
      const std = stdStood(state);
      const coins = idsOf(state.field.coins);
      const picks = idsOf(state.field.pickups);
      const lay = state.field.pickups.filter((p) => (TACTICS as readonly string[]).includes(p.kind)).map((p) => ({ id: p.id, kind: p.kind }));
      real.collect(state, ctx);
      const touch = settingNumber('rider_body_radius_L');
      const reach = touch + settingNumber('prop_small_radius_L');
      breaks(state, stood, had, (p) => (far(p.pos, state.rider.pos) <= touch + p.radius ? 'touch' : 'band'), before);
      stdBreaks(state, ctx, std, coins, picks, (pos) => (far(pos, state.rider.pos) <= reach ? 'touch' : 'band'));
      const left = idsOf(state.field.pickups);
      for (const p of lay) if (!left.includes(p.id)) out.std.taken.push({ kind: p.kind, tick: state.clock.tick });
      const now = idsOf(foods(state));
      for (const id of had) if (!now.includes(id)) out.taken.push({ id, tick: state.clock.tick, hp, maxHp: state.rider.maxHp, after: state.rider.hp });
      // The field's step takes nothing where the run is not live or the knight is down: a food in his touch
      // then is none it left him. Nor is one the step itself laid (a breakable he broke by his touch, after
      // the pickups had their turn): only a food that lay before the step was weighed by it.
      if (live && hp > 0) {
        const at = state.rider.pos;
        const reach = settingNumber('pickup_collect_radius_L');
        for (const p of foods(state)) {
          if (!had.includes(p.id)) continue;
          const dx = p.pos.x - at.x;
          const dy = p.pos.y - at.y;
          if (dx * dx + dy * dy <= reach * reach) out.waited.push({ id: p.id, tick: state.clock.tick, hp: state.rider.hp, maxHp: state.rider.maxHp });
        }
      }
    },
    hitProp(state, ctx, propId, by) {
      const stood = foodProps(state).filter((p) => p.id === propId).map((p) => ({ ...p, pos: { ...p.pos } }));
      const had = idsOf(foods(state));
      const before = foodOn(state);
      const std = stdStood(state, propId);
      const coins = idsOf(state.field.coins);
      const picks = idsOf(state.field.pickups);
      const result = real.hitProp!(state, ctx, propId, by);
      breaks(state, stood, had, () => 'weapon', before);
      stdBreaks(state, ctx, std, coins, picks, () => 'weapon');
      return result;
    },
    drop(state, ctx, body, credit) {
      const tactic = bag(state).carriers[String(body.id)];
      if (tactic !== undefined) {
        const picks = idsOf(state.field.pickups);
        const result = real.drop(state, ctx, body, credit);
        out.std.ended.push({ id: body.id, tick: state.clock.tick, kind: tactic, how: credit ? 'killed' : 'cleared', item: state.field.pickups.some((p) => !picks.includes(p.id) && p.kind === tactic) });
        return result;
      }
      const carried = bag(state).foodCarriers.includes(body.id);
      if (!carried) return real.drop(state, ctx, body, credit);
      const had = idsOf(foods(state));
      const before = foodOn(state);
      const at = { ...body.pos };
      const lie = { ...real.freePlace!(state, ctx, at, 0) };
      const result = real.drop(state, ctx, body, credit);
      out.ended.push({ id: body.id, tick: state.clock.tick, how: credit ? 'killed' : 'cleared', at, lie, food: newFood(state, had), before, after: foodOn(state) });
      return result;
    },
    cleanUp(state, ctx) {
      const own = bag(state);
      const next = own.foodNext;
      const mark = own.foodMarkUntil;
      const carriers = [...own.foodCarriers];
      const owed = own.propOwed?.length ?? 0;
      const seen = own.seenEnemy;
      const stood = idsOf(foodProps(state));
      const stoodAt = foodProps(state).map((p) => ({ id: p.id, pos: { ...p.pos } }));
      const had = idsOf(foods(state));
      const before = foodOn(state);
      const stdNext = own.propNext;
      const stdHad = idsOf(state.field.props);
      const marked = { ...own.carriers };
      const heldBefore = heldNow(state);
      const drawsBefore = ctx.stream(DROPS).draws;
      real.cleanUp(state, ctx);
      const after = bag(state);
      const view = state.view;
      // Row O3546: the clean-up breaks nothing; a food breakable that stood before it and does not after it
      // was left far behind and gave its place back, before the schedule of this call ran.
      const here = idsOf(foodProps(state));
      const leftNow = stoodAt.filter((p) => !here.includes(p.id));
      for (const p of leftNow) out.left.push({ id: p.id, tick: state.clock.tick, pos: p.pos });
      // The numbers the field drew in this call, read off the watch's own stream.
      const drawn: number[] = [];
      const drawsAfter = ctx.stream(DROPS).draws;
      while (twin.draws < drawsAfter) {
        const u = twin.next();
        if (twin.draws > drawsBefore) drawn.push(u);
      }
      // The field's order in a call (src/sim/field/index.ts, schedule): the marks of the bodies that came,
      // then each standard breakable (its place, its gold, its roll), then each food breakable (its place).
      const stdNew = state.field.props.filter((p) => p.kind === PROP.standard && !stdHad.includes(p.id));
      const foodNew = state.field.props.filter((p) => p.kind === PROP.food && !stdHad.includes(p.id)).length;
      const tail = stdNew.length * STD_DRAWS + foodNew;
      const head = drawn.length - tail;
      const owedAfter = after.propOwed?.length ?? 0;
      if (head < 0 || owed > 0 || owedAfter > 0) throw new Error(`The watch does not read the draws of tick ${state.clock.tick}: ${drawn.length} draws, ${stdNew.length} standard and ${foodNew} food breakables laid, one that waits`);
      // The marks: one draw a body that may carry, and one more for the kind of a marked one.
      const rolledMarks: string[] = [];
      let at = 0;
      while (at < head) {
        if (drawn[at]! >= settingNumber('tactical_carrier_share')) { at += 1; continue; }
        if (at + 1 >= head) throw new Error(`The watch does not read the marks of tick ${state.clock.tick}: a mark with no draw of its kind`);
        rolledMarks.push(kindOf(tacticalCarrierShares(), drawn[at + 1]!, true)!);
        at += 1 + 1;
      }
      const gone = Object.keys(marked).filter((id) => after.carriers[id] === undefined);
      const came = Object.keys(after.carriers).filter((id) => marked[id] === undefined).map(Number).sort((a, b) => a - b).map((id) => after.carriers[String(id)]!);
      for (const kind of rolledMarks) {
        const kept = came[0] === kind;
        if (kept) came.shift();
        out.std.marks.push({ tick: state.clock.tick, kind, kept, held: heldBefore[kind]! });
      }
      if (came.length > 0) throw new Error(`The watch does not read the marks of tick ${state.clock.tick}: a carrier with no roll`);
      stdNew.forEach((p, j) => {
        let gap = Infinity;
        for (const q of solidsOf(state)) gap = Math.min(gap, solidGap(q.shape, p.pos.x, p.pos.y, p.radius));
        const item = after.propItem[String(p.id)] ?? null;
        // What the field held at this one's roll: what it holds now, less this one's own item and those of
        // the breakables laid after it in the call, and with the carriers the call's end took off.
        const held = heldNow(state);
        for (const later of stdNew.slice(j)) {
          const theirs = after.propItem[String(later.id)];
          if (theirs !== undefined) held[theirs] = held[theirs]! - 1;
        }
        for (const id of gone) held[marked[id]!] = held[marked[id]!]! + 1;
        const base = head + j * STD_DRAWS;
        out.std.laid.push({
          id: p.id, tick: state.clock.tick, pos: { ...p.pos }, radius: p.radius,
          past: Math.max(Math.abs(p.pos.x - view.x) - view.w / 2, Math.abs(p.pos.y - view.y) - view.h / 2), gap,
          loot: after.propLoot[String(p.id)]!, item,
          goldDraw: drawn[base + 1]!, rollDraw: drawn[base + STD_DRAWS - 1]!,
          rolled: kindOf(tacticalItemChances(), drawn[base + STD_DRAWS - 1]!, false), held,
        });
      });
      for (let n = stdNext; n < after.propNext; n++) {
        const laidNow = state.field.props.filter((p) => p.kind === PROP.standard && !stdHad.includes(p.id)).length > 0;
        out.std.dues.push({ n, tick: state.clock.tick, wave: state.clock.wave, made: laidNow ? 'prop' : (after.propOwed?.length ?? 0) > owed ? 'owed' : 'none' });
      }
      for (const id in after.carriers) if (marked[id] === undefined) out.std.carried.push({ id: Number(id), tick: state.clock.tick, kind: after.carriers[id]! });
      for (const id in marked) if (after.carriers[id] === undefined) out.std.ended.push({ id: Number(id), tick: state.clock.tick, kind: marked[id]!, how: 'left', item: false });
      for (const p of foodProps(state)) {
        if (stood.includes(p.id)) continue;
        let gap = Infinity;
        for (const s of solidsOf(state)) gap = Math.min(gap, solidGap(s.shape, p.pos.x, p.pos.y, p.radius));
        out.laid.push({
          id: p.id, tick: state.clock.tick, pos: { ...p.pos }, radius: p.radius,
          past: Math.max(Math.abs(p.pos.x - view.x) - view.w / 2, Math.abs(p.pos.y - view.y) - view.h / 2), gap,
        });
      }
      for (const id of after.foodCarriers) {
        if (carriers.includes(id)) continue;
        const e = state.enemies.find((b) => b.id === id)!;
        const fresh = state.enemies.filter((b) => b.id >= seen && mayCarry(b, plunderer)).map((b) => b.id);
        out.given.push({
          id, tick: state.clock.tick, wave: state.clock.wave, until: mark, first: Math.min(...fresh), form: e.form, owner: e.owner,
          role: e.role, child: e.parent !== undefined, before, after: foodOn(state),
        });
      }
      for (const id of carriers) {
        if (after.foodCarriers.includes(id)) continue;
        out.ended.push({ id, tick: state.clock.tick, how: 'left', at: null, lie: null, food: newFood(state, had), before, after: foodOn(state) });
      }
      // One opportunity at most falls on a tick (the schedule's own loop takes more where the clock leapt).
      for (let n = next; n < after.foodNext; n++) {
        const laid = here.some((id) => !stood.includes(id));
        const waits = (after.propOwed?.length ?? 0) > owed;
        // A mark set and given on the same call cannot be: the bodies are looked at before the opportunity.
        const marked = after.foodMarkUntil !== NO_MARK && after.foodMarkUntil !== mark;
        out.dues.push({
          n, tick: state.clock.tick, wave: state.clock.wave, before: before - leftNow.length,
          made: laid ? 'prop' : waits ? 'owed' : marked ? 'mark' : 'none', until: marked ? after.foodMarkUntil : NO_MARK,
        });
      }
    },
  };
  // `watched` false: the same ride on the field as it is, for the proof that the watch moves nothing.
  if (watched) modules.field = wrapped;
  const sim = createSim(from, seed, 'computer', modules);
  const state = sim.state;
  while (state.run.end === null && out.steps < capSteps && state.clock.wave < untilWave) {
    sim.step(rider.inputs(state));
    out.steps += 1;
    const on = foodOn(state);
    if (on > out.most) {
      out.most = on;
      out.mostTick = state.clock.tick;
    }
    for (const kind of TACTICS) out.std.most[kind] = Math.max(out.std.most[kind]!, tacticalOn(state, kind));
    for (const p of foodProps(state)) {
      if (seen(state, p.pos, p.radius) && !out.viewed.some((v) => v.id === p.id)) out.viewed.push({ id: p.id, tick: state.clock.tick });
    }
  }
  out.std.carrying = { ...bag(state).carriers };
  out.std.lying = state.field.pickups.filter((p) => (TACTICS as readonly string[]).includes(p.kind)).map((p) => p.kind);
  out.std.standing = state.field.props.filter((p) => p.kind === PROP.standard).map((p) => ({ id: p.id, pos: { ...p.pos }, item: bag(state).propItem[String(p.id)] ?? null }));
  out.hash = sim.hash();
  out.end = state.run.end === null ? null : state.run.end.route;
  out.wave = state.clock.wave;
  out.standing = foodProps(state).map((p) => ({ id: p.id, pos: { ...p.pos } }));
  out.lying = foods(state).length;
  for (const p of out.standing) out.nearest = Math.min(out.nearest, far(p.pos, state.rider.pos));
  return out;
}

/** The wave tick of an opportunity (BALANCE-build.md l.122: "One opportunity every `food_every_s` = 70 wave s"). */
export const dueWave = (n: number): number => n * ticksOf(settingNumber('food_every_s'));
/** The wave tick of a standard breakable (BALANCE-build.md l.130: "`breakable_every_s` = 25 wave s for standard props"). */
export const stdWave = (n: number): number => n * ticksOf(settingNumber('breakable_every_s'));
