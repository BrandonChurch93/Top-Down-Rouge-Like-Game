// The weapons' rule of words `weapon_anim_scale_rule` ("scale only when short"; game-plan/BALANCE-weapons.md
// l.79: "the attack animation (wind-up, hit span, end) keeps its authored length unless the period is shorter
// than the end time; then every timing of that attack is multiplied by period divided by the end time"),
// measured in play APART FROM THE HAND. The hand builds the rule as words (src/sim/weapons/frame.ts,
// animScale), and the weapons' own test of the wind-ups asks that same function for what it expects
// (tests/sim/weapons/contract3.test.ts l.951). This test writes the plan's sentence out for itself and asks
// the game one thing it can be seen by: the tick the Longbow's first arrow lands on a still foe. The flight is
// the same at every attack speed, so the first hit comes earlier by exactly the ticks the wind-up lost.
// MEASURED here: one weapon's wind-up, on every row of its check. NOT measured: the hit span and the end, and
// the other weapons. No number of the game is typed: the cooldown, the wind-up, the end time and the shortest
// period are read; the attack speeds tried are shares of the end time, the test's own probes.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import { weapons } from '../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapon's own loop.
const RUNS_THE_LOOP_MS = 240_000;

const RULE = 'weapon_anim_scale_rule';
const ID = 'longbow';
const reach = settingNumber('aim_reach_nearest_L');
const windup = settingNumber('w_longbow_windup_s');
const end = settingNumber('w_longbow_anim_s');
const shortest = settingNumber('cooldown_min_s');
const cooldown = (r: CheckRow) => rowSetting('w_longbow_cooldown_s', r);
/** The period of the row at an attack speed: the cooldown over the speed, never under the plan's shortest. */
const period = (r: CheckRow, rate: number) => Math.max(shortest, cooldown(r) / rate);
/** The plan's sentence: 1 unless the period is shorter than the end time, then the period divided by the end time. */
const planScale = (r: CheckRow, rate: number) => (period(r, rate) < end ? period(r, rate) / end : 1);
/**
 * The attack speeds tried for a row: 1, and those that make the period this share of the end time. The first is
 * longer than the end time (no scale), the others shorter; the last would go under the shortest period.
 */
const PERIOD_SHARES_OF_END = [3 / 2, 3 / 4, 1 / 2, 1 / 4];
const ratesOf = (r: CheckRow) => PERIOD_SHARES_OF_END.map((share) => cooldown(r) / (end * share));

/** The tick, counted from the fixture's start, the first arrow lands on a still foe at that attack speed. */
function firstHitTick(r: CheckRow, rate: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.attackRateMult = rate;
  still(fx, reach / 4, 0);
  const most = fx.ctx.ticks(cooldown(r)) * 2;
  let n = 0;
  while (fx.hits.length === 0 && n < most) { run(fx, 1); n++; }
  expect(fx.hits.length, `a hit within two cooldowns at the speed ${rate}`).toBeGreaterThan(0);
  return n;
}

describe('an attack\'s timings scale only when its period is shorter than its end time', () => {
  it('the plan gives the rule as words, and the Longbow\'s wind-up is shorter than its end time', () => {
    expect(typeof (settings as Record<string, { value: unknown } | undefined>)[RULE]?.value).toBe('string');
    expect(windup).toBeGreaterThan(0);
    expect(windup).toBeLessThan(end);
    expect(checkRows(ID).length).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  for (const r of checkRows(ID)) {
    it(`${r.label}: the first arrow lands earlier by the ticks its wind-up lost to the plan's scale, and no earlier while the period is no shorter than the end time`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const ticks = (s: number) => fx.ctx.ticks(s);
      const plain = firstHitTick(r, 1);
      const rates = ratesOf(r);
      const told = rates.map((rate) => ({ rate, scale: planScale(r, rate), got: firstHitTick(r, rate), plan: plain - ticks(windup) + ticks(windup * planScale(r, rate)) }));
      for (const t of told) expect(t.got, JSON.stringify(told)).toBe(t.plan);
      // the test's own teeth: a speed with no scale lands on the plain tick, and one with a scale lands earlier
      expect(told.some((t) => t.scale === 1 && t.got === plain), JSON.stringify(told)).toBe(true);
      expect(told.some((t) => t.scale < 1 && t.got < plain), JSON.stringify(told)).toBe(true);
      // the shortest period holds: the last speed would make a period under it, and its scale is the shortest's
      expect(cooldown(r) / rates[rates.length - 1]!).toBeLessThan(shortest);
      expect(told[told.length - 1]!.scale).toBe(shortest / end);
    }, RUNS_THE_LOOP_MS);
  }
});
