// THE STEEL LINE'S PULSE: ITS REST, ITS STAGE, ITS REACH AND ITS BEAT (src/sim/weapons/mutation.ts, steel,
// l.317 to l.328). The card's own line (src/data/text.json, card.mutation.mutation_steel_ironclad.line): "When
// you are hit, a pulse pushes foes back, then rests a while." The setting mutation_steel_ironclad gives the
// pulse's radius, its push and its rest (the fourth of the row).
//
// WHY THIS FILE (FOUND Dec 11, 2026, by 18 hand-written changes of those lines, one at a time, against
// mutation.test.ts, steel_pulse_landed.test.ts, steel_pulse_wall.test.ts and steel_pulse_fallen.test.ts;
// MEASURED): six left all four green. Among them the rest itself: with the question of l.319 answered
// `true`, and with the write of l.320 taken away, nothing went red. The two tests that name the cooldown
// (mutation.test.ts l.206 and l.291) read the push on a body the first pulse had pushed: inside the rest
// that body takes no second push whether the pulse rests or not, because the push of a mutation is capped
// for each body over a rolling second (mutation.ts, pushOf; game-plan/BALANCE-build.md l.194) and the first
// pulse spent the cap. So here the rest is read where the cap says nothing: on the pulse's own circle, on
// its beat, and on a body that came to the field after the first pulse.
// Held with it, green before as well: a pulse at the line's first and second stage (none), the reach by the
// build's reach (G), the pulse's beat.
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
const [, radius, , rest] = settings.mutation_steel_ironclad.value as number[];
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

const pushedOn = (e: Enemy, at: number) => (e.status['push'] as { tick: number } | undefined)?.tick === at;

describe('the Steel line\'s pulse rests a while (mutation_steel_ironclad, its fourth; mutation.ts l.319, l.320)', () => {
  it('a hit inside the rest lets out no pulse: no circle, no beat, and no push on a body that came after the first pulse and has all of its push cap left', () => {
    const fx = line(stages);
    const first = body(fx, 1 / HALF);
    tick(fx, false);
    const pulse = tick(fx, true);
    expect(pulse.circles).toBe(1);
    expect(pulse.capsules).toBe(1);
    expect(pushedOn(first, pulse.tick)).toBe(true);
    // The newcomer: the cap of the rolling second has nothing written for it.
    const late = body(fx, 1 / HALF);
    expect(late.status['mutPush']).toBeUndefined();
    const inside = tick(fx, true);
    expect(inside.circles).toBe(0);
    expect(inside.capsules).toBe(0);
    expect(inside.beats).toEqual([]);
    expect(late.status['push']).toBeUndefined();
  });

  it('the rest is the setting\'s, to the tick: a hit on its last tick lets out none, a hit on the tick after it lets out the pulse, and a new rest begins there', () => {
    const fx = line(stages);
    const e = body(fx, 1 / HALF);
    tick(fx, false);
    const pulse = tick(fx, true);
    expect(pulse.circles).toBe(1);
    const ready = pulse.tick + fx.ctx.ticks(rest!);
    // The quiet ticks between: none of them lets out a pulse. The bound: the rest itself.
    while (fx.state.clock.tick < ready - 1) expect(tick(fx, false).circles).toBe(0);
    const last = tick(fx, true);
    expect(last.tick).toBe(ready - 1);
    expect(last.circles).toBe(0);
    expect(last.beats).toEqual([]);
    const again = tick(fx, true);
    expect(again.tick).toBe(ready);
    expect(again.circles).toBe(1);
    expect(pushedOn(e, again.tick)).toBe(true);
    const after = tick(fx, true);
    expect(after.circles).toBe(0);
  });

  it('a hit that is no hit lets out none: a quiet tick after the rest shows nothing', () => {
    const fx = line(stages);
    body(fx, 1 / HALF);
    tick(fx, false);
    expect(tick(fx, false)).toMatchObject({ circles: 0, capsules: 0, beats: [] });
  });
});

describe('the pulse is the last stage\'s alone (BALANCE-build.md, the Steel line\'s stages; mutation.ts l.317)', () => {
  for (let stage = 1; stage < stages; stage++) {
    it(`at stage ${stage} a hit that removes rider health lets out no pulse: no circle, no push`, () => {
      const fx = line(stage);
      const e = body(fx, 1 / HALF);
      tick(fx, false);
      const hit = tick(fx, true);
      expect(hit.circles).toBe(0);
      expect(hit.capsules).toBe(0);
      expect(e.status['push']).toBeUndefined();
    });
  }
});

describe('the pulse\'s reach and its beat (mutation.ts l.322, l.326)', () => {
  it('the reach is the radius by the build\'s reach: a body between the bare radius and the reach is pushed or not as the reach says', () => {
    const fx = line(stages);
    const G = power(fx.state).G;
    if (G === 1) throw new Error('the build\'s reach is 1 on this bed: the case is not made');
    // Midway between the bare radius and the reach.
    const between = still(fx, 0, -(radius! + reach(fx)) / HALF);
    tick(fx, false);
    const pulse = tick(fx, true);
    expect(pulse.circles).toBe(1);
    expect(pushedOn(between, pulse.tick)).toBe(G > 1);
    expect(pulse.capsules).toBe(G > 1 ? 1 : 0);
  });

  it('the pulse says its beat once, at the knight\'s place, on the tick it goes off', () => {
    const fx = line(stages);
    tick(fx, false);
    const pulse = tick(fx, true);
    expect(pulse.circles).toBe(1);
    expect(pulse.beats.map((b) => b.beat)).toEqual(['fire']);
    expect(pulse.beats[0]!.pos).toEqual({ x: fx.state.rider.pos.x, y: fx.state.rider.pos.y });
  });
});
