// The real loop for the elites' tests: a level of the game, ridden by createSim and buildModules, whose elite
// is brought by the director's own hand on the ride's first ticks. Cut out of ./sixteen-loop.test.ts (which
// says why it rides so) when a second file came to ride the same way (./children-loop.test.ts); nothing of
// the ride changed with the cut.
//
// HOW IT RIDES (as ./field-cleared.test.ts rides, and for its reasons): the real loop and the real modules
// (createSim, buildModules); the elite's slot is made due on the ride's first tick by the loop's own word of
// it (State.due.elites), so the director brings him by its own hand onto a field that is still thin, and
// brings the level's regulars after him as it does in the game. The knight's health is kept whole on every
// tick, so that no ride ends before its state is reached, and he answers what is asked of him (a reward's
// choice) as the bed's every-tick rider does.
// THE KNIGHT RIDES A CIRCLE, as ./soak.test.ts has him ride on its bed: a circle through the place he starts
// on, as wide as the caller says (the longest range of the elite's two cards), at his own speed, by his own
// steering. He comes into and out of each card's range as a rider does who neither flees nor waits; no card is
// handed a place.
// HE GOES ROUND WHAT HOLDS HIM (the lead's yes of Dec 6, 2026, 12:29 PM MT, tests only). The circle's steering
// alone pressed him square into a log on one ride (LA3.2, seed 20261203: the game slides a rider along a solid
// by the part of his steering that lies along it, so he came to rest where none of it did, and stood there
// from about tick 300 until his own weapons had killed the elite). A rider who neither flees nor waits does
// not stand in a log: where the step his steering asks for would end inside a solid of the level, he steers
// along that solid's side instead, the way round that goes with his circle. The step asked of him is one
// tick of his mount's own speed, and his body is the rider's own (rider_body_radius_L), both read by name.
// PICK (no plan line names a test's rider; the lead's YES of Dec 6, 2026, 9:58 AM MT, and of 12:29 PM for the
// way round): this rider. To undo: `inputs` below (the way round alone: `round`).
// The view is the level's own, as the data lays it (field_zoom_start): no bed is laid here.
// No number of the game is typed: each is read by its name.
import { hypot } from '../../../../src/core/math';
import { STEER_GRID, buildData, firstRideStart, solidGap, solidNormal, solidsOf, stepSeconds } from '../../../../src/sim/contract/index';
import type { DataId, Hazard, InputBody, LevelId, Modules, RunStart, State } from '../../../../src/sim/contract/index';
import { eliteCards } from '../../../../src/sim/enemies/elites/index';
import { buildModules, createSim } from '../../../../src/sim/index';
import type { Sim, SimEvent } from '../../../../src/sim/index';
import { EveryTickRider } from '../../integration/bed';
import { makeBed } from '../driver';
import { atWindowItself, idByName } from './bed';

/**
 * The time a test that rides by this file may take: a test's own clock, no number of the game. Each rides the real loop
 * (createSim), so it has the long limit of the lead's rule of Dec 4, 2026, 1:22 AM MT.
 */
export const REAL_LOOP_MS = 240_000;

export const data = buildData();
/** The first level on which the elites wear their veteran's trim, by the data's own name of it. */
export const VETERAN_FROM = data.number('elite_veteran_from_level');
/** The cards as the hand reads them, plain: their names, their headings and the keys of their numbers. */
export const probe = atWindowItself(makeBed());
export const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
export const names = [...new Set(all.map((c) => c.elite))];

export interface Ride {
  sim: Sim;
  state: State;
  /** The elite: his number and his body. */
  id: number;
  body: DataId;
  /** The middle of the knight's circle. */
  mid: { readonly x: number; readonly y: number };
  step(): SimEvent[];
}

/** The levels of a land ("LA2") from that level on, in the plan's order: each id the data holds. */
export function levelsOf(land: string, from: number): LevelId[] {
  const out: LevelId[] = [];
  // The loop's bound: no land holds more levels than the longest land of the data's own table.
  const most = Math.max(...data.tables.levels.map((l) => l.levels.length));
  for (let n = from; n <= most; n++) {
    const id = `${land}.${n}` as LevelId;
    try { data.level(id); } catch { return out; }
    out.push(id);
  }
  return out;
}

/**
 * A ride of a level whose elite of that slot arrives on its first ticks: the slot is named due once, before
 * the director's first step, and the director brings him as it brings every elite, and everybody after him.
 * `far`: how wide the knight's circle is, in L; `seed`: the ride's seed. Null when no elite arrived within a second.
 */
export function rideOf(level: LevelId, slot: number, far: number, seed: number): Ride | null {
  const start: RunStart = { ...firstRideStart(data), level, firstRun: false };
  const built = buildModules();
  let told = false;
  const modules: Modules = {
    ...built,
    director: {
      ...built.director,
      spawn(state, ctx) {
        if (!told) {
          told = true;
          state.due.elites.push(slot);
        }
        built.director.spawn(state, ctx);
      },
    },
  };
  const sim = createSim(start, seed, 'computer', modules);
  const state = sim.state;
  const answers = new EveryTickRider(seed);
  /** The middle of the knight's circle: `far` beside the place he starts on, so that the circle goes through it. */
  const mid = { x: state.rider.pos.x + far, y: state.rider.pos.y };
  /**
   * The knight's hand: along the circle, and back onto it by as much as he is off it (the share of the
   * circle's own width he is off, at most the whole of his steering).
   */
  const inputs = (): InputBody[] => {
    if (state.run.overlay !== null) return answers.inputs(state);
    const rx = state.rider.pos.x - mid.x;
    const ry = state.rider.pos.y - mid.y;
    const d = hypot(rx, ry);
    if (!(d > 0)) return [{ type: 'steer', x: -STEER_GRID, y: 0 }];
    const ux = rx / d;
    const uy = ry / d;
    const off = Math.max(-1, Math.min(1, (far - d) / far));
    const along = 1 - Math.abs(off);
    const x = -uy * along + ux * off;
    const y = ux * along + uy * off;
    const n = hypot(x, y);
    if (!(n > 0)) return [];
    const [sx, sy] = round(x / n, y / n, -uy, ux);
    return [{ type: 'steer', x: Math.round(sx * STEER_GRID) + 0, y: Math.round(sy * STEER_GRID) + 0 }];
  };
  /**
   * The way round: the steering (sx, sy), of length 1, as it is, unless one tick of it at his mount's speed
   * would end his body inside a solid of the level. Then: along that solid's side, of its two ways the one
   * that goes with the circle (ax, ay), the same one each time where neither does.
   */
  const round = (sx: number, sy: number, ax: number, ay: number): [number, number] => {
    const body = sim.data.number('rider_body_radius_L');
    const reach = state.build.derived.mountSpeed * stepSeconds();
    const px = state.rider.pos.x + sx * reach;
    const py = state.rider.pos.y + sy * reach;
    for (const solid of solidsOf(state)) {
      if (!(solidGap(solid.shape, px, py, body) < 0)) continue;
      const out = solidNormal(solid.shape, state.rider.pos.x, state.rider.pos.y);
      const with_ = -out.y * ax + out.x * ay;
      return with_ < 0 ? [out.y, -out.x] : [-out.y, out.x];
    }
    return [sx, sy];
  };
  const ride: Ride = {
    sim,
    state,
    id: -1,
    body: '' as DataId,
    mid,
    step() {
      state.rider.hp = state.rider.maxHp;
      const events = sim.step(inputs()).events;
      for (const e of events) if (e.type === 'eliteArrived' && ride.id < 0) { ride.id = e.id; ride.body = e.body; }
      return events;
    },
  };
  for (let i = 0; i < sim.ctx.ticks(1) && ride.id < 0; i++) ride.step();
  return ride.id < 0 ? null : ride;
}

/** The ride of the first level of the elite's own land, from that level on, that brings him, and of its first slot that does. */
export function rideTo(name: string, from: number, far: number, seed: number): { ride: Ride; level: LevelId } {
  const who = idByName(name);
  for (const level of levelsOf(who.land, from)) {
    const slots = data.level(level).eliteTimesS.length;
    for (let slot = 0; slot < slots; slot++) {
      const ride = rideOf(level, slot, far, seed);
      if (ride && ride.body === who.id) return { ride, level };
    }
  }
  throw new Error(`No level of ${who.land} from its level ${from} on brings "${name}"`);
}

/** Everything on the list with his number that is not spent. */
export const his = (ride: Ride): Hazard[] => ride.state.hazards.filter((h) => h.owner === 'enemies' && h.ownerId === ride.id && h.phase !== 'spent');
export const said = (hs: Hazard[]): string[] => hs.map((h) => `${String(h.own['form'])} ${h.phase} of "${h.attack}"`);
