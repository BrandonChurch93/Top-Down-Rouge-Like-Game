// C1 of work/PHASE-2-MAP.md, 3.1, for the Pyre Nova (game-plan/BALANCE-weapons.md l.422 to l.465): the
// `One target` and `Crowd` columns of the plan's check for ranks 1 to 5 and the evolved row; the growing
// ring and its band, the push by class, the evolved second ring and its Burn, Area and its cap, attack
// speed. Every expected number is read from the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { TURN } from '../../../src/sim/weapons/frame';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { checkRows, checkTolerance, crowdReads, rowSetting, run, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'pyre_nova';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_pyre_cooldown_s', r);
const radius = (r: CheckRow) => rowSetting('w_pyre_radius_L', r);
const damage = (r: CheckRow) => rowSetting('w_pyre_damage', r);
const pushL = (r: CheckRow) => rowSetting('w_pyre_push_L', r);
const rings = (r: CheckRow) => (r.form === 'evolved' ? settingNumber('w_pyre_rings_evolved') : 1);
const band = settingNumber('w_pyre_ring_band_L');
const from = planWord('w_pyre_ring_from_L');

/** `n` still foes in a ring round the knight, at half the ring's last radius. */
function crowd(fx: WeaponFixture, r: CheckRow, n: number): void {
  for (let i = 0; i < n; i++) {
    const a = (i * TURN) / n;
    still(fx, (cos(a) * radius(r)) / 2, (sin(a) * radius(r)) / 2);
  }
}

function measure(r: CheckRow, n: number): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  crowd(fx, r, n);
  return settled(fx, cooldown(r));
}

const direct = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');
const windup = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_pyre_windup_s'));
const span = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_pyre_hit_s'));
/** The ticks from an attack's start to the end of its last ring. */
const attack = (fx: WeaponFixture, r: CheckRow) =>
  fx.ctx.ticks((rings(r) - 1) * planWord('w_pyre_second_ring_after_s')) + windup(fx) + span(fx);
/** One Burn tick of one ring a cooldown: how far a flow counted unbroken may stand from ticks (greatsword.test.ts). */
const burnTick = (r: CheckRow) =>
  rings(r) > 1 ? (settingNumber('status_burn_dps_share') * damage(r) * settingNumber('status_dot_tick_s')) / cooldown(r) : 0;

describe('the Pyre Nova against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1) - r.one)).toBeLessThanOrEqual(r.unit + burnTick(r));
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Pyre Nova: the ring', () => {
  for (const r of rows) {
    it(`${r.label}: the ring grows over its hit span: the near foe first, the foe at its last radius last, none past it, each once a ring`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const near = still(fx, from / 2, 0);
      const mid = still(fx, 0, radius(r) / 2);
      const edge = still(fx, 0, -radius(r));
      const out = still(fx, -(radius(r) + band), 0);
      run(fx, windup(fx));
      expect(fx.hits.length).toBe(0);
      run(fx, attack(fx, r) - windup(fx));
      const hits = direct(fx);
      // The first ring's hits: each body's first (a second ring starts before the first has grown out).
      const first = hits.filter((h, i) => hits.findIndex((x) => x.enemyId === h.enemyId) === i);
      expect(first.map((h) => h.enemyId)).toEqual([near.id, mid.id, edge.id]);
      expect(first[0]!.tick).toBe(windup(fx));
      expect(first[1]!.tick).toBeGreaterThan(first[0]!.tick);
      expect(first[1 + 1]!.tick).toBe(windup(fx) + span(fx) - 1);
      for (const e of [near, mid, edge]) expect(hits.filter((h) => h.enemyId === e.id).length).toBe(rings(r));
      for (const h of hits) expect(h.amount).toBe(damage(r));
      for (const h of hits) expect(h.kind).toBe('area');
      expect(fx.hits.some((h) => h.enemyId === out.id)).toBe(false);
      run(fx, 1);
      expect(fx.slot.own['rings']).toEqual([]);
    });

    it(`${r.label}: the ring is a band: a body that comes in behind it is not hit`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, radius(r) + radius(r), 0);
      // The last tick of the last ring's span: its outer edge is at the last radius, its inner a band inside.
      run(fx, attack(fx, r) - 1);
      expect(radius(r) - band).toBeGreaterThan(from);
      foe.pos.x = fx.state.rider.pos.x + (radius(r) - band) / 2;
      run(fx, 1);
      expect(fx.hits.length).toBe(0);
      // And a body inside the band on that tick is hit.
      const other = weaponFixture(ID, r.rank, r.form);
      const late = still(other, radius(r) + radius(r), 0);
      run(other, attack(other, r) - 1);
      late.pos.x = other.state.rider.pos.x + radius(r) - band / 2;
      run(other, 1);
      expect(direct(other).map((h) => h.enemyId)).toEqual([late.id]);
    });

    it(`${r.label}: a ring hit pushes away from the knight: the row's push on an ordinary body, the class share on an elite, none on a boss`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, radius(r) / 2, 0);
      const elite = still(fx, 0, -radius(r) / 2, 'elite');
      const boss = still(fx, -radius(r) / 2, 0, 'boss');
      run(fx, windup(fx) + span(fx));
      const asked = (e: Enemy) => e.status['push'] as { x: number; y: number } | undefined;
      expect(asked(foe)!.x).toBeCloseTo(pushL(r));
      expect(asked(foe)!.y).toBeCloseTo(0);
      expect(asked(elite)!.y).toBeCloseTo(-pushL(r) * settingNumber('elite_push_root_share'));
      expect(asked(boss)).toBeUndefined();
      expect(direct(fx).map((h) => h.enemyId).sort((a, b) => a - b)).toEqual([foe.id, elite.id, boss.id]);
    });

    it(`${r.label}: ${rings(r) > 1 ? 'the second ring starts its gap after the first and leaves Burn; the first leaves none' : 'one ring, and no Burn'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, radius(r) / 2, 0);
      run(fx, windup(fx) + span(fx));
      expect(direct(fx).length).toBe(1);
      expect(foe.status['burning']).toBeUndefined();
      run(fx, fx.ctx.ticks(cooldown(r)) - windup(fx) - span(fx));
      expect(direct(fx).length).toBe(rings(r));
      expect(foe.status['burning'] === true).toBe(rings(r) > 1);
      if (rings(r) > 1) expect(direct(fx)[1]!.tick - direct(fx)[0]!.tick).toBe(fx.ctx.ticks(planWord('w_pyre_second_ring_after_s')));
    });
  }

  it('the ring\'s centre goes with the knight', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    // Out of the ring's reach from where the attack starts; at half its last radius from where the knight is when it grows.
    const foe = still(fx, radius(r) + radius(r) + radius(r) / 2, 0);
    run(fx, windup(fx));
    fx.state.rider.pos.x += radius(r) + radius(r);
    run(fx, span(fx));
    expect(direct(fx).map((h) => h.enemyId)).toEqual([foe.id]);
  });

  it('Area scales the last radius, and never past the weapon\'s own cap', () => {
    const cap = settingNumber('w_pyre_radius_cap_L');
    const area = settingNumber('area_mult_cap');
    // A row whose radius the cap of Area would carry past the weapon's cap.
    const r = rows.find((x) => radius(x) * area > cap)!;
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.areaMult = area;
    // A window wide enough that the radial hold of every rider-centred attack (shapes.ts) does not bite first.
    const side = (radius(r) * area) / settingNumber('area_local_short_side_share');
    fx.state.view.base = { ...fx.state.view.base, w: side, h: side };
    expect(radius(r) * area).toBeGreaterThan(cap);
    const inside = still(fx, (radius(r) + cap) / 2, 0);
    const past = still(fx, 0, (cap + radius(r) * area) / 2);
    run(fx, fx.ctx.ticks(cooldown(r)));
    expect(direct(fx).map((h) => h.enemyId)).toEqual(Array.from({ length: rings(r) }, () => inside.id));
    expect(fx.hits.some((h) => h.enemyId === past.id)).toBe(false);
  });

  it('attack speed shortens the cooldown', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    const period = fx.ctx.ticks(cooldown(r) / rate);
    expect(period).toBeLessThan(fx.ctx.ticks(cooldown(r)));
    run(fx, period + 1);
    expect(fx.slot.own['attackNo']).toBe(1 + 1);
  });
});
