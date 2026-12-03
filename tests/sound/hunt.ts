// A ride of the first level with The Wild Hunt carried from the start, for the proof of the manager's BUILD-30,
// point 1 (tests/sound/hunt.test.ts): the events of every tick, and beside them what the weapon did on that
// tick as the contract's own shapes show it (State.shapes, WeaponShape; src/sim/weapons/storm_falcons.ts and
// the_wild_hunt.ts say them for the scene): a circle of the Hunt is a falcon's dive and stands from the tick
// the dive begins; a capsule of the Hunt is an arrow and stands from the tick it leaves. No event is read to
// know a dive or a volley, so the events can be held against them. No number of the game is typed here.
import { settingNumber } from '../../src/data/index';
import { buildModules, createSim, ticksOf } from '../../src/sim/index';
import type { Modules, SimEvent, Slot, WeaponsModule } from '../../src/sim/index';
import { weapons } from '../../src/sim/weapons/index';
import { BED_SEEDS, EveryTickRider, level, start } from '../sim/integration/bed';

export { start };

export const HUNT = 'the_wild_hunt';

export interface HuntRide {
  /** The events of the ride, in order, each with its tick. */
  events: SimEvent[];
  /** By tick: the falcons that began a dive on it. */
  dives: Map<number, number>;
  /** By tick: the arrows that left on it. */
  arrows: Map<number, number>;
}

/** The real weapons, with the Hunt in the build from the start, as tests/sim/weapons/real_ride.ts carries a fusion. */
function carrying(): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      const slot: Slot = { item: HUNT, rank: settingNumber('rank_cap'), form: 'fusion', since: state.clock.tick, own: {} };
      state.build.weapons.push(slot);
      weapons.rebuild(state, ctx);
    },
  };
}

/** The ride: the bed's rider who steers every tick, on the real modules, for the level's own length or to the run's end. */
export function huntRide(): HuntRide {
  const modules: Modules = { ...buildModules(), weapons: carrying() };
  const seed = BED_SEEDS[0];
  const sim = createSim(start, seed, 'computer', modules);
  const rider = new EveryTickRider(seed);
  const cap = ticksOf(level.lengthS);
  const seen = new Set<number>();
  const out: HuntRide = { events: [], dives: new Map(), arrows: new Map() };
  const one = (into: Map<number, number>, tick: number) => into.set(tick, (into.get(tick) ?? 0) + 1);
  for (let n = 0; n < cap && sim.state.run.end === null; n++) {
    const report = sim.step(rider.inputs(sim.state));
    out.events.push(...report.events);
    for (const shape of sim.state.shapes) {
      if (shape.weapon !== HUNT || seen.has(shape.id)) continue;
      seen.add(shape.id);
      if (shape.shape.kind === 'circle') one(out.dives, shape.from);
      else if (shape.shape.kind === 'capsule') one(out.arrows, shape.from);
      else throw new Error(`The Wild Hunt shows a ${shape.shape.kind}: neither a dive's circle nor an arrow's capsule`);
    }
  }
  return out;
}
