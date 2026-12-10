// THE PLAGUE MIRE AND THE END OF ITS ATTACK'S ANIMATION: A GUARD, NO CURE (the keeper's row O1947, the data's
// builder's finding of Dec 7, 2026: "`w_mire_anim_s` ... read by no file of the game. src/sim/weapons/
// plague_mire.ts l.62 reads `w_mire_windup_s` alone; the mire never scales by the animation's end"; the lead's
// ruling of Dec 8, 2026, 10:02 PM MT: "a guard test in the same sha, NO CURE, as for O2160 ... let the test
// read them from the data and say in its name what it guards"). TESTS ALONE: no file under src moved.
//
// THE PLAN: game-plan/BALANCE-weapons.md l.79 (`weapon_anim_scale_rule`: "the attack animation ... keeps its
// authored length unless the period is shorter than the end time; then every timing of that attack is
// multiplied by period divided by the end time"); l.141 (the Mire's row: "A pool bubbles for 0.30 s"); l.968
// ("Attack speed shortens the cast cooldown only"); l.1375 (`w_mire_anim_s`: "mire: attack animation end;
// scales down only when the period is shorter"); game-plan/BALANCE-build.md l.35 (attack rate: "1 +
// p_attack_speed + Hourglass").
//
// WHAT IT GUARDS: the Mire's cast multiplies its bubbling by no scale (plague_mire.ts, `openAt`). That is the
// plan's l.79 only while no period the data can give is shorter than `w_mire_anim_s`: the scale is then 1 on
// every cast. The first test of a row holds that the data cannot give such a period, at the most attack speed
// a build can hold; THE DAY THE DATA CAN, IT IS RED AND NAMES THE FAULT: the Mire's cast is then owed the
// scale. The second measures the Mire as built at that most attack speed: its period is the row's cooldown
// divided by the rate, and a pool opens the whole bubbling after its cast.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks. No number of the game is typed: every length is read from the data.
import { describe, expect, it, vi } from 'vitest';
import { dataTableNumbers, settingColumns, settingNumber } from '../../../src/data/index';
import { PERCENT, animScale } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, liftMarks, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'plague_mire';
const rows = checkRows(ID);
const cooldown = (r: CheckRow) => rowSetting('w_mire_cooldown_s', r);
const endS = settingNumber('w_mire_anim_s');
const grid = settingNumber('aim_densest_grid_L');
/** The casts a row is watched for: the first, and the one a period after it. The test's own count. */
const CASTS = 2;

/**
 * The Mire of a row in the build of the most attack speed the data can give (BALANCE-build.md l.35): every
 * rank the forge sells of the permanent upgrade (the table's prices, one a rank) and the Hourglass at its last
 * rank, made by the game's own `rebuild`.
 */
function fastest(r: CheckRow): { fx: WeaponFixture; most: number } {
  const fx = weaponFixture(ID, r.rank, r.form);
  const ranks = dataTableNumbers('upgrades', 'up_attack_speed', 'Rank 1 to 5 prices').length;
  const hourglass = settingNumber('rank_cap');
  fx.state.meta.start.permanentRanks = { ...fx.state.meta.start.permanentRanks, up_attack_speed: ranks };
  fx.state.build.relics = [{ item: 'relic_hourglass', rank: hourglass, form: 'base' as const, since: fx.state.clock.tick, own: {} }];
  weapons.rebuild(fx.state, fx.ctx);
  const most = fx.state.build.derived.attackRateMult;
  // The build holds what the plan's rule says of those ranks, and more than none.
  const top = settingColumns('relic_hourglass')[`Rank ${hourglass}`] as number;
  expect(most).toBeCloseTo(1 + ranks * settingNumber('up_attack_speed') + top / PERCENT);
  expect(most).toBeGreaterThan(1);
  return { fx, most };
}

/** The shortest period the data can give a row: its cooldown at the most attack speed, never under the floor. */
const shortest = (r: CheckRow, most: number): number => Math.max(settingNumber('cooldown_min_s'), cooldown(r) / most);

describe('the Plague Mire\'s bubbling and the scale of a short attack (BALANCE-weapons.md l.79, l.1375; O1947: w_mire_anim_s is read by no file, named and not mended)', () => {
  it('the check holds the rows guarded: the five ranks and the evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(rows.at(-1)!.form).toBe('evolved');
    expect(endS).toBeGreaterThan(0);
  });

  for (const r of rows) {
    it(`${r.label}: THE GUARD: the data gives the Mire no period shorter than w_mire_anim_s, so the scale its cast does not read is 1 at the most attack speed a build can hold (red the day the data can: the cast is then owed the scale)`, () => {
      const { most } = fastest(r);
      expect(shortest(r, most)).toBeGreaterThanOrEqual(endS);
      expect(animScale(shortest(r, most), endS)).toBe(1);
    });

    it(`${r.label}: AS BUILT at the most attack speed: the casts are the row's cooldown divided by the rate apart, and a pool opens the whole of w_mire_windup_s after its cast`, () => {
      const { fx, most } = fastest(r);
      still(fx, grid, 0);
      const period = fx.ctx.ticks(shortest(r, most));
      const bubbling = fx.ctx.ticks(settingNumber('w_mire_windup_s'));
      expect(bubbling).toBeGreaterThan(0);
      expect(period).toBeGreaterThan(bubbling);
      const seen: { tick: number; phases: string[] }[] = [];
      for (let i = 0; i < period * (CASTS - 1) + bubbling + 1; i++) {
        run(fx, 1, liftMarks);
        seen.push({ tick: fx.state.clock.tick - 1, phases: fx.state.shapes.map((s) => s.phase) });
      }
      const pools = (fx.slot.own['pools'] ?? []) as { born: number; openAt: number }[];
      const casts = [...new Set(pools.map((p) => p.born))];
      expect(casts).toEqual(Array.from({ length: CASTS }, (_, i) => i * period));
      for (const p of pools) expect(p.openAt - p.born).toBe(bubbling);
      // What the scene is told of the first cast: a tell on every tick of the bubbling, live on the tick it opens.
      for (const at of seen.slice(0, bubbling)) expect(new Set(at.phases), `tick ${at.tick}`).toEqual(new Set(['tell']));
      expect(seen[bubbling]!.phases).toContain('live');
    });
  }
});
