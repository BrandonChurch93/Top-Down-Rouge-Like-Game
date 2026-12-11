// THE FOOD'S WATCH: a ride of the real loop (src/sim/index.ts, buildModules and createSim) with one of the
// bed's riders, and a record of everything the Roast Haunch does on it (game-plan/BALANCE-build.md l.122,
// l.130, l.132). The field's own calls are wrapped, each call going on to the field's own function with the
// same hands, so the record is read at the call itself and not a step later: what the food counted before
// the schedule of step 15 ran, the view a breakable was laid by, the place a carrier fell at. The watch
// writes nothing into the state and draws on no stream: a ride under it is the ride without it.
// A helper of tests/sim/field/food-held-ride.test.ts; no rule of the game and no number of it.
import { settingNumber } from '../../../src/data/index';
import { buildModules, createSim, solidGap, solidsOf, ticksOf } from '../../../src/sim/index';
import type { Enemy, Modules, RunStart, State, Vec } from '../../../src/sim/index';
import { PICKUP, PROP } from '../../../src/sim/field/index';
import { BED_SEEDS, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';

/** The field's own bag, the food's part (src/sim/field/index.ts, FieldOwn). */
interface Bag { foodNext: number; foodMarkUntil: number; foodCarriers: number[]; propOwed?: string[]; seenEnemy: number }
const bag = (state: State): Bag => state.field.own as unknown as Bag;

/** No mark waits (src/sim/field/index.ts, FieldOwn.foodMarkUntil: "-1 when none waits"), read off a new run. */
export const NO_MARK = bag(createSim(start, BED_SEEDS[0], 'computer', buildModules()).state).foodMarkUntil;

/** One opportunity as it fell due. */
export interface Due {
  /** Its number, from 1. */
  n: number;
  tick: number;
  wave: number;
  /** The food on the field, reserved and loose, as the schedule found it. */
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
/** A loose food as it was taken. */
export interface Taken { tick: number; hp: number; maxHp: number; after: number }

export interface FoodRide {
  name: string;
  seed: number;
  steps: number;
  /** The run's end word, or null where the ride stopped before one. */
  end: string | null;
  wave: number;
  dues: Due[];
  laid: Laid[];
  given: Given[];
  ended: Ended[];
  broken: Broken[];
  taken: Taken[];
  /** The most food the field held at the end of any tick, and the first tick it held so much. */
  most: number;
  mostTick: number;
  /** The food breakables that stood at the ride's last tick, by id, with their places. */
  standing: { id: number; pos: Vec }[];
  /** The loose foods that lay at the ride's last tick. */
  lying: number;
  /** How far the knight was from the nearest food breakable at the last tick, in L; Infinity with none. */
  nearest: number;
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
export function foodRide(name: string, seed: number, rider: BedRider, from: RunStart, untilWave: number, capSteps: number, plunderer: string): FoodRide {
  const modules: Modules = buildModules();
  const real = modules.field;
  const out: FoodRide = {
    name, seed, steps: 0, end: null, wave: 0, dues: [], laid: [], given: [], ended: [], broken: [], taken: [],
    most: 0, mostTick: 0, standing: [], lying: 0, nearest: Infinity,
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
  modules.field = {
    ...real,
    collect(state, ctx) {
      const stood = foodProps(state).map((p) => ({ ...p, pos: { ...p.pos } }));
      const had = idsOf(foods(state));
      const before = foodOn(state);
      const hp = state.rider.hp;
      real.collect(state, ctx);
      const touch = settingNumber('rider_body_radius_L');
      breaks(state, stood, had, (p) => (far(p.pos, state.rider.pos) <= touch + p.radius ? 'touch' : 'band'), before);
      const now = idsOf(foods(state));
      for (const id of had) if (!now.includes(id)) out.taken.push({ tick: state.clock.tick, hp, maxHp: state.rider.maxHp, after: state.rider.hp });
    },
    hitProp(state, ctx, propId, by) {
      const stood = foodProps(state).filter((p) => p.id === propId).map((p) => ({ ...p, pos: { ...p.pos } }));
      const had = idsOf(foods(state));
      const before = foodOn(state);
      const result = real.hitProp!(state, ctx, propId, by);
      breaks(state, stood, had, () => 'weapon', before);
      return result;
    },
    drop(state, ctx, body, credit) {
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
      const had = idsOf(foods(state));
      const before = foodOn(state);
      real.cleanUp(state, ctx);
      const after = bag(state);
      const view = state.view;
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
        const laid = foodProps(state).length > stood.length;
        const waits = (after.propOwed?.length ?? 0) > owed;
        // A mark set and given on the same call cannot be: the bodies are looked at before the opportunity.
        const marked = after.foodMarkUntil !== NO_MARK && after.foodMarkUntil !== mark;
        out.dues.push({
          n, tick: state.clock.tick, wave: state.clock.wave, before,
          made: laid ? 'prop' : waits ? 'owed' : marked ? 'mark' : 'none', until: marked ? after.foodMarkUntil : NO_MARK,
        });
      }
    },
  };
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
  }
  out.end = state.run.end === null ? null : state.run.end.route;
  out.wave = state.clock.wave;
  out.standing = foodProps(state).map((p) => ({ id: p.id, pos: { ...p.pos } }));
  out.lying = foods(state).length;
  for (const p of out.standing) out.nearest = Math.min(out.nearest, far(p.pos, state.rider.pos));
  return out;
}

/** The wave tick of an opportunity (BALANCE-build.md l.122: "One opportunity every `food_every_s` = 70 wave s"). */
export const dueWave = (n: number): number => n * ticksOf(settingNumber('food_every_s'));
