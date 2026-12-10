// A ride of the first level with The Wild Hunt carried from the start, for the proof of the manager's BUILD-30,
// point 1 (tests/sound/hunt.test.ts): the events of every tick, and beside them what the weapon did on that
// tick as the contract's own shapes show it (State.shapes, WeaponShape; src/sim/weapons/storm_falcons.ts and
// the_wild_hunt.ts say them for the scene): a falcon's dive is a circle of the Hunt that is seen OUT OF PHASE
// `tell` (the bird flies), counted at the tick that circle stands from, the tick the dive begins; a circle of
// the Hunt is NOT a dive by itself (see TURNED); a capsule of the Hunt is an arrow and stands from the tick it
// leaves. No event is read to know a dive or a volley, so the events can be held against them. No number of
// the game is typed here.
//
// TURNED Dec 6, 2026 (the weapons' helper, by the lead's ruling of 6:16 PM MT and the sound builder's yes of
// 6:22 PM MT, with the tells row of the lead's mail of 5:41 PM MT: "a show at the foe for the dives of the
// Falcons, Eagles and the Wild Hunt"). Until then every circle of the Hunt was read as a dive. A dive now says
// TWO circles from the tick it begins (storm_falcons.ts, `flock`): its own at the falcon, and its tell at the
// foe it goes for. WeaponShape carries no name, and BOTH are of phase `tell` on that first tick (the dive's
// own is a tell while the bird rises), so a first tick cannot part them. Their lives do: the dive's own
// circle LEAVES phase `tell` when the bird flies (and strikes), the tell at the foe never does. A dive is
// therefore a circle that is seen out of phase `tell`, counted at the tick it stands from; a circle that
// never is, is a tell and counts for nothing here, so a dive that lost its tell is a dive still (the tell is
// held by tests/sim/weapons/dive_tell.test.ts, not by the sound). ONE PLACE is read by the pair (DIVE_SAYS):
// the dives the ride's end cuts in their rise, whose own circle had no tick left to leave the phase.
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

/**
 * What the flock says for one dive while the bird rises (src/sim/weapons/storm_falcons.ts, `flock`: the
 * `show` of `dive...` and the `show` of `tell...`; the rules export no count of them): each a circle of phase
 * `tell` that stands from the dive's first tick. Read only for the dives the ride's end cuts in their rise.
 * A day that brings a dive with another count of circles is named by the throw below.
 */
const DIVE_SAYS = ['its own circle, at the falcon', 'its tell, at the foe it goes for'];

/** A circle of the Hunt as the ride saw it: the tick it stands from, whether it was ever out of phase `tell`, the last step it was said on. */
interface Circle { from: number; left: boolean; last: number }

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

/**
 * The ride: the bed's rider who steers every tick, on the real modules, for the level's own length or to the run's end.
 * `endAfter`, where given, ends it by hand after that many steps (the same ride, cut short): for the test of
 * the dives a ride's end cuts in their rise (tests/sim/weapons/hunt_rise_cut.test.ts). The sound's own tests give none.
 */
export function huntRide(endAfter?: number): HuntRide {
  const modules: Modules = { ...buildModules(), weapons: carrying() };
  const seed = BED_SEEDS[0];
  const sim = createSim(start, seed, 'computer', modules);
  const rider = new EveryTickRider(seed);
  const whole = ticksOf(level.lengthS);
  const cap = endAfter === undefined ? whole : Math.min(whole, endAfter);
  const seen = new Set<number>();
  const out: HuntRide = { events: [], dives: new Map(), arrows: new Map() };
  const one = (into: Map<number, number>, tick: number) => into.set(tick, (into.get(tick) ?? 0) + 1);
  const circles = new Map<number, Circle>();
  let steps = 0;
  for (let n = 0; n < cap && sim.state.run.end === null; n++) {
    steps = n;
    const report = sim.step(rider.inputs(sim.state));
    out.events.push(...report.events);
    for (const shape of sim.state.shapes) {
      if (shape.weapon !== HUNT) continue;
      if ('what' in shape) continue; // A shape with the contract's word (WeaponShape.what) is no dive and no arrow: the lead's yes of Dec 9, 2026, 7:35 PM MT, as 3dd82d2a.
      if (shape.shape.kind === 'circle') {
        const circle = circles.get(shape.id) ?? { from: shape.from, left: false, last: n };
        if (shape.phase !== 'tell') circle.left = true;
        circle.last = n;
        circles.set(shape.id, circle);
        continue;
      }
      if (seen.has(shape.id)) continue;
      seen.add(shape.id);
      if (shape.shape.kind === 'capsule') one(out.arrows, shape.from);
      else throw new Error(`The Wild Hunt shows a ${shape.shape.kind}: neither a dive's circle nor an arrow's capsule`);
    }
  }
  // The dives: the circles that left phase `tell`, at the tick each stands from.
  for (const circle of circles.values()) if (circle.left) one(out.dives, circle.from);
  // The dives the ride's end cut in their rise: no circle of their first tick left the phase, and every one
  // of them still stood on the ride's last step. Each such dive is DIVE_SAYS circles.
  const rising = new Map<number, number>();
  for (const circle of circles.values()) {
    if (circle.left || out.dives.has(circle.from)) continue;
    if (circle.last !== steps) throw new Error(`The Wild Hunt shows a circle from tick ${circle.from} that ended in phase tell before the ride's end, and no dive of that tick flew`);
    one(rising, circle.from);
  }
  for (const [tick, said] of rising) {
    if (said % DIVE_SAYS.length !== 0) throw new Error(`The Wild Hunt shows ${said} circles from tick ${tick} at the ride's end, none yet out of phase tell: no whole count of rising dives, each ${DIVE_SAYS.join(' and ')}`);
    out.dives.set(tick, said / DIVE_SAYS.length);
  }
  return out;
}
