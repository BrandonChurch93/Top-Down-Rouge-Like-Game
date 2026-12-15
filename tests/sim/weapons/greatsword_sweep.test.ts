// LOT SG (under O3162), the sweep of src/sim/weapons/greatsword.ts by hand: the changes no test caught, each
// held here by the outcome it moves. No number of the game is typed: every time and count is read from the
// data; the test runs the evolved row on the bed of this folder's tests (helper.ts, weaponFixture).
//
// Held here (greatsword.ts by its lines on the head this file is committed over):
//   l.73  `!isCircle && faced.length === i && ...`: a facing is kept for a side cut alone; the circle keeps
//         none (the slot's own word `faced`, "one angle a side cut", greatsword.ts l.12 to l.13).
//   l.89  `const lo = isCircle ? facing : ...`: the circle's round begins on the facing itself
//         (game-plan/BALANCE-weapons.md l.124, "the third cut is a full circle starting on the facing").
//   l.106 `until: startAt + f.ctx.ticks(to * scale) - 1`: a cut's arc is shown to the last tick of its window
//         as the attack's scale leaves it (BALANCE-weapons.md l.79, "every timing of that attack is multiplied
//         by period divided by the end time"), not to the end of its authored one.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber, settings } from '../../../src/data/index';
import type { WeaponShape } from '../../../src/sim/contract/index';
import { TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { checkRows, rowSetting, run, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const ID = 'greatsword';
const evolved = checkRows(ID).at(-1)!;
const sideCuts = settingNumber('w_greatsword_cuts');
/** The test's own: how many times shorter than the attack's end the period is laid. No value of the game. */
const SHORT = 2;
/** The window of cut `i` (from 0) at its authored length, in seconds from the attack's start (l.124). */
const WINDOWS = [
  ['w_greatsword_cut1_hit_from_s', 'w_greatsword_cut1_hit_to_s'],
  ['w_greatsword_cut2_hit_from_s', 'w_greatsword_cut2_hit_to_s'],
  ['w_greatsword_cut3_hit_from_s', 'w_greatsword_cut3_hit_to_s'],
] as const;
const windowOf = (i: number): [number, number] => [proseNumber(WINDOWS[i]![0]), proseNumber(WINDOWS[i]![1])];

/** The evolved Greatsword run through the first tick of its circle's window, and that tick. */
function atCircle(): { fx: WeaponFixture; tick: number } {
  const fx = weaponFixture(ID, evolved.rank, evolved.form);
  const tick = fx.ctx.ticks(windowOf(sideCuts)[0]);
  run(fx, tick + 1);
  return { fx, tick };
}

/** The Greatsword's live shapes that stand on tick `t`. */
const live = (fx: WeaponFixture, t: number): WeaponShape[] =>
  fx.state.shapes.filter((s) => s.weapon === ID && s.phase === 'live' && s.from <= t && t <= s.until);

describe('the Greatsword, the sweep of LOT SG: the premises, read from the data', () => {
  it('the last row is the evolved one and has the circle; the data names a window for each of its cuts', () => {
    expect(evolved.form).toBe('evolved');
    expect(settings['w_greatsword_circle_cut_evolved'].value).toBe(true);
    expect(WINDOWS.length).toBe(sideCuts + 1);
  });

  it('each cut\'s window begins no sooner than the cut before it ends, so a wind-up begins before its own hit span', () => {
    for (let i = 1; i < WINDOWS.length; i++) expect(windowOf(i)[0]).toBeGreaterThanOrEqual(windowOf(i - 1)[1]);
  });
});

describe('the Greatsword, the sweep of LOT SG: the circle keeps no facing (greatsword.ts l.73)', () => {
  it('on the circle\'s first tick the slot holds one facing a side cut and no more', () => {
    const { fx } = atCircle();
    expect((fx.slot.own['faced'] as number[]).length).toBe(sideCuts);
  });
});

describe('the Greatsword, the sweep of LOT SG: the circle begins on the facing (greatsword.ts l.89)', () => {
  it('on the circle\'s first tick the one live arc is a whole turn whose lesser edge is the facing', () => {
    const { fx, tick } = atCircle();
    const arcs = live(fx, tick);
    expect(arcs.length).toBe(1);
    const s = arcs[0]!.shape;
    if (s.kind !== 'sector') throw new Error(`the Greatsword shows a ${s.kind}, no sector`);
    expect(s.halfAngle).toBeCloseTo(TURN / 2);
    expect(s.dir - s.halfAngle).toBeCloseTo(facingAngle(fx.state));
  });
});

describe('the Greatsword, the sweep of LOT SG: a cut is shown to the end of its scaled window (greatsword.ts l.106)', () => {
  it('under an attack rate that leaves the period shorter than the attack, each live arc\'s `until` is the last tick it stands', () => {
    const fx = weaponFixture(ID, evolved.rank, evolved.form);
    const cooldown = rowSetting('w_greatsword_cooldown_s', evolved);
    const endS = proseNumber('w_greatsword_cut3_end_s');
    // Laid by hand: an attack rate that leaves the period 1/SHORT of the attack's end.
    const rate = (cooldown * SHORT) / endS;
    fx.state.build.derived.attackRateMult = rate;
    const periodS = Math.max(settingNumber('cooldown_min_s'), cooldown / rate);
    expect(periodS).toBeLessThan(endS);
    // The first attack alone: a tick at a time for one period.
    const period = fx.ctx.ticks(periodS);
    const arcs = new Map<number, { until: number; seen: number }>();
    for (let t = 0; t < period; t++) {
      run(fx, 1);
      for (const s of live(fx, t)) arcs.set(s.id, { until: s.until, seen: t });
    }
    expect(arcs.size).toBe(sideCuts + 1);
    for (const one of arcs.values()) expect(one.until).toBe(one.seen);
  });
});
