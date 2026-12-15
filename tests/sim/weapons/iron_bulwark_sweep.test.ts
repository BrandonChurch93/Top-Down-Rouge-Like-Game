// LOT SG (under O3162), the sweep of src/sim/weapons/iron_bulwark.ts by hand: the changes no test caught, each
// held here by the outcome it moves. No number of the game is typed: every length, time and count is read from
// the data; the factors named below are this test's own and name no value of the game.
//
// Held here (iron_bulwark.ts by its lines on the head this file is committed over):
//   l.74  `Math.min(proseNumber('w_bulwark_wave_from_L'), radius)`: the front starts no farther out than the
//         wave's own radius (game-plan/BALANCE-weapons.md l.133, "The wave grows from 0.3 L to its radius").
//   l.87  `addBleed(f, e, result.basis, ...)`: the evolved wave's Bleed is laid on the hit's basis, the row's
//         damage under the build's gain of Damage (game-plan/BALANCE-build.md l.81), not on the bare row.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import type { Fixture } from '../../../src/sim/contract/index';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'iron_bulwark';
const rows = checkRows(ID);
const first = rows[0]!;
const evolved = rows.at(-1)!;
const radius = (r: CheckRow) => rowSetting('w_bulwark_radius_L', r);
const damage = (r: CheckRow) => rowSetting('w_bulwark_damage', r);
const fromL = () => proseNumber('w_bulwark_wave_from_L');
/** The ticks from a wave's start to the end of its hit span (iron_bulwark.test.ts, waveTicks). */
const waveTicks = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_bulwark_windup_s')) + fx.ctx.ticks(settingNumber('w_bulwark_hit_s'));

/** The test's own: how many times smaller than the wave's start the shrunk wave's radius is. No value of the game. */
const SHRINK = 2;
/** The test's own: the gain of Damage laid on the build by hand. No value of the game. */
const GAIN = 2;
/** The test's own: where between the shrunk radius and the wave's start the body stands, as a share of the way. */
const BETWEEN = 0.5;

/** The radii of the live wave's circle, a tick at a time, over `ticks` ticks. */
function fronts(fx: WeaponFixture, ticks: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < ticks; i++) {
    run(fx, 1);
    for (const s of fx.state.shapes) {
      if (s.weapon === ID && s.shape.kind === 'circle' && s.phase !== 'tell') out.push(s.shape.r);
    }
  }
  return out;
}

describe('the Iron Bulwark, the sweep of LOT SG: the wave no wider than its start (iron_bulwark.ts l.74)', () => {
  for (const r of [first, evolved]) {
    it(`${r.label}: under an Area that leaves the radius below the wave's start, the front stands on the radius and never beyond it`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // Laid by hand: an Area so small that the wave's radius is 1/SHRINK of the start the data names.
      const small = fromL() / SHRINK;
      fx.state.build.derived.areaMult = small / radius(r);
      expect(small).toBeLessThan(fromL());
      // A still body past the small radius and inside the start the data names.
      const foe = still(fx, small + (fromL() - small) * BETWEEN, 0);
      expect(foe.hurtRadius).toBe(0);
      const seen = fronts(fx, waveTicks(fx));
      expect(seen.length).toBe(fx.ctx.ticks(settingNumber('w_bulwark_hit_s')));
      for (const front of seen) expect(front).toBeCloseTo(small);
      expect(fx.hits.filter((h) => h.enemyId === foe.id)).toEqual([]);
    });
  }
});

describe('the Iron Bulwark, the sweep of LOT SG: the evolved Bleed on the hit\'s basis (iron_bulwark.ts l.87)', () => {
  it('the premise: the evolved row Bleeds, and the gain laid by hand is not 1', () => {
    expect(rowSetting('w_bulwark_bleed', evolved) as unknown as boolean).toBe(true);
    expect(GAIN).not.toBe(1);
  });

  it('under a gain of Damage the stack\'s basis is the row\'s damage times the gain', () => {
    const fx = weaponFixture(ID, evolved.rank, evolved.form);
    fx.state.build.derived.damageMult = GAIN;
    const foe = still(fx, radius(evolved) / 2, 0);
    run(fx, waveTicks(fx));
    const stacks = (foe.status['bleed'] as { basis: number }[] | undefined) ?? [];
    expect(stacks.length).toBe(1);
    expect(stacks[0]!.basis).toBeCloseTo(damage(evolved) * GAIN);
  });
});
