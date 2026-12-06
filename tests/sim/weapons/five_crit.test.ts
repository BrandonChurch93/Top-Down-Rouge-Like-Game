// A crit of each of the helper's five weapons, once, by name, through the frame's hit(): with the build's
// crit chance at the whole (every draw of the stream `crit` is under it) the weapon's first hit is a crit of
// the row's damage times crit_damage_mult, and every hit that rolls is the same hit of a twin run without
// crit, times that. A return (LR78) and a status tick roll nothing: they are never a crit.
// No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const critMult = settingNumber('crit_damage_mult');
const reach = settingNumber('aim_reach_nearest_L');

interface Case { id: string; name: string; damage: string; cooldown: string; near: (r: CheckRow) => number }
const cases: Case[] = [
  { id: 'frost_horn', name: 'the Frost Horn', damage: 'w_horn_damage', cooldown: 'w_horn_cooldown_s', near: (r) => rowSetting('w_horn_length_L', r) / 2 },
  { id: 'iron_bulwark', name: 'the Iron Bulwark', damage: 'w_bulwark_damage', cooldown: 'w_bulwark_pulse_s', near: (r) => rowSetting('w_bulwark_radius_L', r) / 2 },
  { id: 'thunder_bell', name: 'the Thunder Bell', damage: 'w_bell_damage', cooldown: 'w_bell_cooldown_s', near: () => reach / 2 },
  { id: 'censer', name: 'the Censer', damage: 'w_censer_damage', cooldown: 'w_censer_tick_s', near: (r) => rowSetting('w_censer_radius_L', r) / 2 },
  { id: 'blight_curse', name: 'the Blight Curse', damage: 'w_curse_damage', cooldown: 'w_curse_cooldown_s', near: () => reach / 4 },
];

/** Two whole periods of the weapon on one still foe in front of the knight, at a crit chance. */
function ride(c: Case, r: CheckRow, critChancePct: number): WeaponFixture {
  const fx = weaponFixture(c.id, r.rank, r.form);
  fx.state.build.derived.critChancePct = critChancePct;
  still(fx, c.near(r) * forward(fx).x, 0);
  const period = fx.ctx.ticks(rowSetting(c.cooldown, r));
  run(fx, period + period);
  return fx;
}

describe('a crit of each of the five, through the frame\'s hit()', () => {
  for (const c of cases) {
    const rows = checkRows(c.id);
    for (const r of [rows[0]!, rows.at(-1)!]) {
      it(`${c.name} (${r.label}): its first hit is a crit of the row's damage times crit_damage_mult; every hit that rolls is its twin's times that`, () => {
        const plain = ride(c, r, 0);
        const crit = ride(c, r, PERCENT);
        expect(plain.hits.length).toBeGreaterThan(0);
        expect(plain.hits.every((h) => !h.crit)).toBe(true);
        expect(crit.hits.length).toBe(plain.hits.length);
        // The first hit: the row's damage as written, on a body with no mark on it yet.
        expect(plain.hits[0]!.amount).toBeCloseTo(rowSetting(c.damage, r));
        expect(crit.hits[0]!.crit).toBe(true);
        expect(crit.hits[0]!.amount).toBeCloseTo(rowSetting(c.damage, r) * critMult);
        expect(critMult).toBeGreaterThan(1);
        crit.hits.forEach((h, i) => {
          const twin = plain.hits[i]!;
          expect([h.enemyId, h.tick, h.weapon]).toEqual([twin.enemyId, twin.tick, twin.weapon]);
          if (h.crit) expect(h.amount).toBeCloseTo(twin.amount * critMult);
        });
        // The damage counted for the weapon is what was sent.
        const sent = crit.hits.reduce((sum, h) => sum + h.amount, 0);
        expect(crit.state.stats.damageByWeapon[c.id]).toBeCloseTo(sent);
      });
    }
  }
});
