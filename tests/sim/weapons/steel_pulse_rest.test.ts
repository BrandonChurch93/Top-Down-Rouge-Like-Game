// THE STEEL LINE'S PULSE SAYS ITS BEAT (src/sim/weapons/mutation.ts, steel, l.322; contract 3, W3: a line's
// named moment is the event weaponFired under `mutation_<line>`).
//
// WHY THIS FILE (FOUND Dec 11, 2026, by 18 hand-written changes of the pulse's lines, l.317 to l.359, one at
// a time, against mutation.test.ts, steel_pulse_landed.test.ts, steel_pulse_wall.test.ts and
// steel_pulse_fallen.test.ts; MEASURED): the pulse's beat taken away left all four green.
// WHAT THIS FILE LEAVES TO ANOTHER: the pulse's rest (l.319, l.320), its stage (l.317) and its reach by G
// (l.326) were green against those four as well, but the weapons builder's
// tests/sim/weapons/mutation_clauses.test.ts (his head edb05a64, not on main on this day) holds the three,
// at its l.380, l.391 and l.409; no clause is held twice, so they are not written here. The copy of the
// pulse's place (l.328) changes nothing a caller sees: no test of it.
//
// No number of the game is typed here: every one is read from the data or computed from the settings.
import { describe, expect, it } from 'vitest';
import { catalogue, settingNumber, settings } from '../../../src/data/index';
import type { Enemy, SimEvent } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId, power } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { run, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';

const LINE = 'steel';
const STEEL = mutationId(LINE);
const cap = settingNumber('rank_cap');
const stages = (settings.mutation_stage_share.value as number[]).length;
const [, radius] = settings.mutation_steel_ironclad.value as number[];
/** The first weapon of the armoury whose element is the line's. */
const carried = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined).find((id) => factsOf(id)!.element.toLowerCase() === LINE)!;
/** The stages by their order, as mutation.test.ts makes them: 1 carried at rank 1, 2 at the middle rank, the last evolved. */
const AT: [number, Form][] = [[1, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];
/** The test's own: a half. No number of the game. */
const HALF = 2;

/** A run that carries the line's weapon at a stage's rank and form, the line of the mount made again. */
function line(stage: number): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(carried, rank, form);
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  if (Object.values(fx.state.build.mutation).join() !== String(stage)) throw new Error(`the mount does not stand at stage ${stage} of one line alone`);
  return fx;
}

/** The pulse's reach on this build. */
const reach = (fx: WeaponFixture) => radius! * power(fx.state).G;
/** A still body at a share of the pulse's reach from the knight. */
const body = (fx: WeaponFixture, share: number): Enemy => still(fx, 0, -reach(fx) * share);

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
interface Tick { tick: number; circles: number; capsules: number; beats: Fired[] }

/** One tick of step 7; before it, where `hit`, a hit that removed rider health. What the line showed and said on it. */
function tick(fx: WeaponFixture, hit: boolean): Tick {
  if (hit) fx.state.stats.hitsTaken += 1;
  const at = fx.state.clock.tick;
  fx.ctx.takeEvents();
  run(fx, 1);
  const mine = fx.state.shapes.filter((s) => s.weapon === STEEL);
  return {
    tick: at,
    circles: mine.filter((s) => s.shape.kind === 'circle').length,
    capsules: mine.filter((s) => s.shape.kind === 'capsule').length,
    beats: fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === STEEL),
  };
}

describe('the Steel line\'s pulse says its beat (mutation.ts l.322)', () => {
  it('the pulse says its beat once, at the knight\'s place, on the tick it goes off', () => {
    const fx = line(stages);
    tick(fx, false);
    const pulse = tick(fx, true);
    expect(pulse.circles).toBe(1);
    expect(pulse.beats.map((b) => b.beat)).toEqual(['fire']);
    expect(pulse.beats[0]!.pos).toEqual({ x: fx.state.rider.pos.x, y: fx.state.rider.pos.y });
  });

  it('a tick with no hit, and no body at the mount, says no beat of the line', () => {
    const fx = line(stages);
    body(fx, 1 / HALF);
    tick(fx, false);
    expect(tick(fx, false)).toMatchObject({ circles: 0, capsules: 0, beats: [] });
  });
});
