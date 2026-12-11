// O2175, HELD AS BUILT: THE TICK OF THE BEAT `fire` OF src/sim/weapons/comet_flail.ts l.38.
// The plan: game-plan/BALANCE-weapons.md l.1137 and game-plan/SOUND.md l.353 (W079), "each full circle".
// AS BUILT (comet_flail.ts l.28, l.31, l.32): each tick adds the tick's turn (spiked_flail.ts, flailStep) to
// `turned`, a sum in doubles; the beat is said on the tick the sum reaches TURN, and TURN is taken from it.
// Where a circle is a whole count N of steps, the sum of N turns can stand one rounding under TURN: then the
// first beat is on tick N + 1 of the weapon's life and not on tick N, ONE STEP LATE, and each later beat N
// ticks after the one before. At the row's own period (`f_comet_period_s`) that is so today (clause (1)).
// THE LEAD'S RULING: no cure now (one step of a circle, 1 / N of it). The keeper's row O2175 of rev 252: "a
// test that holds it as built, or an expected fail that names the step, no file of src, your pick". THE PICK
// (work/reports/weapons_builder.md, V1): held as built by tests that pass, no expected fail (an expected
// fail's row stands in tests/tools/skips.list.ts, a file of another owner).
// WHEN IT IS CURED (the first beat on tick N): clauses (2) and (3) go red by design and are then written anew
// to the cure; clause (1), of the data and the doubles alone, and clause (4) stay.
//
// THE CLAUSES, one test each:
//   (1) the premise, of the data: at the row's own period a circle is a whole count N of steps, and the sum
//       of N turns in doubles is under TURN: by the sum the first circle is whole on tick N + 1;
//   (2) AS BUILT at the row's own period: over `rank_cap` circles the beats are on the ticks N + 1, 2N + 1 ...
//       and on no other;
//   (3) AS BUILT at every whole count of steps from N down to the ticks of `cooldown_min_s` (the attack rate
//       laid by hand): the beats are on the ticks the sum gives, and on no other;
//   (4) THE BOUND at each of those counts m: the i-th beat is on tick i x m or on tick i x m + 1: never before
//       the circle is whole, never more than one step after.
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW); no test here reads the view.
// Every loop is a count of ticks or of a list. No number of the game is typed: every one is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { CLOCKWISE, stepSeconds } from '../../../src/sim/contract/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { fusionRow, run, still, weaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files; none stands on vitest's own 5,000). No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'comet_flail';
const BEAT = 'fire';
const r = fusionRow(ID);
const rowPeriodS = settingNumber('f_comet_period_s');
const CIRCLES = settingNumber('rank_cap');

/** The period of a circle at an attack rate (frame.ts, periodS). */
const periodAt = (rate: number): number => Math.max(settingNumber('cooldown_min_s'), rowPeriodS / rate);
/** The turn of one tick at a period (spiked_flail.ts l.15, flailStep; comet_flail.ts l.28 takes its size). */
const turnOf = (periodS: number): number => Math.abs((CLOCKWISE * TURN * stepSeconds()) / periodS);

/** The ticks of a weapon's life, counted from 1, on which the sum of the turns reaches TURN (comet_flail.ts l.28 to l.32). */
function byTheSum(turn: number, ticks: number): number[] {
  const out: number[] = [];
  let turned = 0;
  for (let k = 1; k <= ticks; k++) {
    turned += turn;
    if (turned >= TURN) {
      turned -= TURN;
      out.push(k);
    }
  }
  return out;
}

/** A ride of `ticks` ticks at the bed's own attack rate or at one laid by hand, one still body in the reach and off the chain: the ticks of the weapon's life, counted from 1, on which the beat was said. */
function beatsAt(ticks: number, rate?: number): number[] {
  const fx = weaponFixture(ID, r.rank, r.form);
  if (rate !== undefined) fx.state.build.derived.attackRateMult = rate;
  still(fx, 0, settingNumber('aim_reach_densest_L') - settingNumber('aim_densest_grid_L'));
  const out: number[] = [];
  fx.ctx.takeEvents();
  for (let k = 1; k <= ticks; k++) {
    run(fx, 1);
    for (const e of fx.ctx.takeEvents()) if (e.type === 'weaponFired' && e.weapon === ID && e.beat === BEAT) out.push(k);
  }
  return out;
}

/** The steps of a circle at the row's own period, and that they are a whole count. */
function rowSteps(): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  const n = fx.ctx.ticks(rowPeriodS);
  expect(rowPeriodS / stepSeconds()).toBe(n);
  // The bed's own attack rate leaves the row's period as it is.
  expect(periodAt(fx.state.build.derived.attackRateMult)).toBe(rowPeriodS);
  return n;
}

/** Every whole count of steps a circle can be, from the row's own down to the ticks of the shortest period, with the attack rate that gives it. */
function wholeCounts(): { m: number; rate: number }[] {
  const n = rowSteps();
  const least = weaponFixture(ID, r.rank, r.form).ctx.ticks(settingNumber('cooldown_min_s'));
  expect(least).toBeLessThan(n);
  const out: { m: number; rate: number }[] = [];
  for (let m = n; m >= least; m--) out.push({ m, rate: n / m });
  return out;
}

describe('O2175 as built: the tick of the beat `fire` of comet_flail.ts l.38, where a circle is a whole count of steps', () => {
  it('(1) the premise, of the data: at f_comet_period_s a circle is a whole count N of steps, and the sum of N turns in doubles is under TURN: by the sum the first circle is whole on tick N + 1', () => {
    const n = rowSteps();
    const turn = turnOf(rowPeriodS);
    let sum = 0;
    for (let k = 0; k < n; k++) sum += turn;
    expect(sum).toBeLessThan(TURN);
    expect(sum + turn).toBeGreaterThanOrEqual(TURN);
    expect(byTheSum(turn, n + 1)).toEqual([n + 1]);
  });

  it('(2) AS BUILT at f_comet_period_s: over rank_cap circles the beats are on the ticks N + 1, 2N + 1 and so on, one a circle, each ONE STEP after its circle is whole, and on no other tick', () => {
    const n = rowSteps();
    const said = beatsAt(CIRCLES * n + 1);
    expect(said).toEqual(Array.from({ length: CIRCLES }, (_, i) => (i + 1) * n + 1));
    expect(said).toEqual(byTheSum(turnOf(rowPeriodS), CIRCLES * n + 1));
  });

  it('(3) AS BUILT at every whole count of steps from N down to the ticks of cooldown_min_s: the beats of rank_cap circles are on the ticks the sum of the turns gives, and on no other', () => {
    for (const { m, rate } of wholeCounts()) {
      const ticks = CIRCLES * m + 1;
      expect({ m, said: beatsAt(ticks, rate) }).toEqual({ m, said: byTheSum(turnOf(periodAt(rate)), ticks) });
    }
  });

  it('(4) THE BOUND at each of those counts m: there are rank_cap beats in rank_cap circles and a step, the i-th on tick i x m or on tick i x m + 1: never before its circle is whole, never more than one step after', () => {
    for (const { m, rate } of wholeCounts()) {
      const said = beatsAt(CIRCLES * m + 1, rate);
      expect({ m, beats: said.length }).toEqual({ m, beats: CIRCLES });
      said.forEach((tick, i) => {
        const whole = (i + 1) * m;
        expect({ m, i, early: tick < whole, late: tick > whole + 1 }).toEqual({ m, i, early: false, late: false });
      });
    }
  });
});
