// The weapons of the data, each carried on a ride of the first level, for the weapons' owed list
// (tests/sound/arms.test.ts): the map's row O362, "the names are proved against the data, not against a beat
// the rules sent". An arm is a weapon in one form under the word the pairing names it by: a weapon's own id,
// its evolved id (the armoury's row, `Evolved ID`), a fusion's id. The ride is the bed's rider who steers
// every tick, on the real modules, with the arm in the build from the start at the rank cap, as
// tests/sound/hunt.ts carries the Hunt. A weapon, and the base of an evolved one, is the run's starter, so the
// run's start says it carried as a run's does; a fusion is no starter, it is known by its first hit. No number
// of the game is typed here.
//
// Two ways to ride. 'away' is the bed's rider, who turns from every body that comes near. 'at' is the rider
// of this file who rides at the nearest body: the weapons' owner's word (mail of Dec 4, 2026, 4:19 PM MT) that
// a block needs a hit taken, a heal a wound, a lance a body in its lane, and that the bed's rider never rides
// into those.
import { fusions, settingNumber, weapons as weaponRows } from '../../src/data/index';
import { hypot } from '../../src/core/math';
import { STEER_GRID, buildModules, createSim, ticksOf } from '../../src/sim/index';
import type { InputBody, Modules, RunStart, SimEvent, Slot, State, WeaponsModule } from '../../src/sim/index';
import { weapons } from '../../src/sim/weapons/index';
import { BED_SEEDS, EveryTickRider, level, start } from '../sim/integration/bed';
import { rideBegun } from './read';

export { level, start };

export interface Arm {
  /** The word the pairing names it by. */
  word: string;
  /** The slot's item and form. */
  item: string;
  form: Slot['form'];
}

/** The armoury's column of a weapon's evolved id (src/data/weapons.json, `armoury`). */
const EVOLVED_ID = 'Evolved ID';

/** Every arm of the data: each weapon, its evolved form, each fusion. */
export const ARMS: Arm[] = [
  ...Object.keys(weaponRows).map((item): Arm => ({ word: item, item, form: 'base' })),
  ...Object.entries(weaponRows).map(([item, row]): Arm => {
    const word = row.armoury[EVOLVED_ID];
    if (word === undefined || word === '') throw new Error(`The armoury names no evolved id for ${item}`);
    return { word, item, form: 'evolved' };
  }),
  ...Object.keys(fusions).map((item): Arm => ({ word: item, item, form: 'fusion' })),
];

/** How a ride is steered: away from the bodies (the bed's rider), or at the nearest one. */
export type Way = 'away' | 'at';

export interface ArmRide {
  arm: Arm;
  way: Way;
  start: RunStart;
  events: SimEvent[];
  /** The ticks ridden, and how the run ended if it did. */
  ticks: number;
  end: string | null;
}

/** The real weapons, with the arm in the build from the start, at the rank cap. */
function carrying(arm: Arm): WeaponsModule {
  return {
    ...weapons,
    init(state, ctx) {
      weapons.init(state, ctx);
      // The starter is in the build already: an arm that is the starter is that slot, not a second one.
      const held = state.build.weapons.find((s) => s.item === arm.item);
      if (held) {
        held.rank = settingNumber('rank_cap');
        held.form = arm.form;
      } else {
        const slot: Slot = { item: arm.item, rank: settingNumber('rank_cap'), form: arm.form, since: state.clock.tick, own: {} };
        state.build.weapons.push(slot);
      }
      weapons.rebuild(state, ctx);
    },
  };
}

/**
 * The rider who rides at the nearest body, at full tilt, and so into its hit. Under an overlay (a hand, a
 * chest, the revive's prompt) and on an empty field he is the bed's rider.
 */
export class AtRider {
  private readonly kiter: EveryTickRider;

  constructor(seed: number) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const wander = this.kiter.inputs(state);
    if (state.run.overlay !== null) return wander;
    const from = state.rider.pos;
    const far = (enemy: State['enemies'][number]) => hypot(enemy.pos.x - from.x, enemy.pos.y - from.y);
    let aim: State['enemies'][number] | undefined;
    for (const enemy of state.enemies) if (aim === undefined || far(enemy) < far(aim)) aim = enemy;
    const d = aim === undefined ? 0 : far(aim);
    if (aim === undefined || !(d > 0)) return wander;
    // `+ 0` as the bed's riders do: no minus zero goes into an input.
    return [{ type: 'steer', x: Math.round(((aim.pos.x - from.x) / d) * STEER_GRID) + 0, y: Math.round(((aim.pos.y - from.y) / d) * STEER_GRID) + 0 }];
  }
}

/** How long an arm is ridden: the level's own length, or `seconds` of it where a shorter ride is asked for. */
export function armRide(arm: Arm, seconds: number = level.lengthS, way: Way = 'away'): ArmRide {
  rideBegun();
  const modules: Modules = { ...buildModules(), weapons: carrying(arm) };
  const seed = BED_SEEDS[0];
  const begun: RunStart = arm.form === 'fusion' ? start : { ...start, loadout: { ...start.loadout, starter: arm.item } };
  const sim = createSim(begun, seed, 'computer', modules);
  const rider = way === 'away' ? new EveryTickRider(seed) : new AtRider(seed);
  const cap = ticksOf(seconds);
  const out: ArmRide = { arm, way, start: begun, events: [], ticks: 0, end: null };
  // The build is laid in the module's init, where the rules say no `evolved`: the ride says it for them, as
  // the rules do at an evolution (src/sim/weapons/recipes.ts, applyRecipe: the slot keeps the base weapon's id
  // with form 'evolved', and the event names what it became).
  if (arm.form === 'evolved') out.events.push({ type: 'evolved', item: arm.item, into: arm.word, tick: sim.state.clock.tick });
  for (let n = 0; n < cap && sim.state.run.end === null; n++) {
    out.events.push(...sim.step(rider.inputs(sim.state)).events);
    out.ticks += 1;
  }
  out.end = sim.state.run.end === null ? null : sim.state.run.end.route;
  return out;
}
