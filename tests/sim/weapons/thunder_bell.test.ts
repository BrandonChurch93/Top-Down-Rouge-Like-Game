// S3 of work/PHASE-1-MAP.md, 3.8, for the Thunder Bell (game-plan/BALANCE-weapons.md l.654 to l.697): the
// `One target`, `Crowd` and `Boss in reach` columns of the plan's check for ranks 1 to 5 and the evolved
// row; the aim outward from the knight, the spare bolts, the hold, the toll, the strike circle, Shock, the
// Doom Bell's chain and its return on a lone target (LR78), Quiver. Every expected number is read from the
// data.
import { describe, expect, it } from 'vitest';
import { proseNumber, settingNumber, settingNumbers, weapons as weaponRows } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

const ID = 'thunder_bell';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_bell_cooldown_s', r);
const damage = (r: CheckRow) => rowSetting('w_bell_damage', r);
const count = (r: CheckRow) => rowSetting('w_bell_count', r);
const shocks = (r: CheckRow) => rowSetting('w_bell_shock', r) as unknown as boolean;
const reach = settingNumber('aim_reach_nearest_L');
const strike = settingNumber('w_bell_strike_radius_L');
const chainShare = settingNumber('w_bell_chain_share_evolved');
const chainRange = settingNumber('w_bell_chain_range_L_evolved');
const loneShare = settingNumber('w_bell_lone_return_total_share');
const shock = 1 + settingNumber('status_shock_bonus');

/** The `Boss in reach` column of the check: a lone body that takes every bolt, the returns of LR78 counted. */
const bossInReach = (r: CheckRow) => {
  const table = weaponRows[ID]!.tables!.find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows[rows.indexOf(r)]!['Boss in reach']!.raw);
};

const same = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * Math.max(a, b) * PERCENT;
/** The kinds of amount a bolt sends: its strike, its chain's jump, its return. */
const kinds = (r: CheckRow) => ({ strike: damage(r), jump: damage(r) * chainShare, back: damage(r) * loneShare });
/** What a hit is, with or without Shock's bonus on it (a return carries its first hit's). */
function kindOf(r: CheckRow, h: Landed): { kind: 'strike' | 'jump' | 'back'; base: number; shocked: boolean } {
  for (const [kind, base] of Object.entries(kinds(r)) as ['strike' | 'jump' | 'back', number][]) {
    if (same(h.amount, base)) return { kind, base, shocked: false };
    if (same(h.amount, base * shock)) return { kind, base, shocked: true };
  }
  throw new Error(`The Bell sent ${h.amount}, which is no strike, jump or return of ${r.label}`);
}

/** `n` foes inside one strike circle, the first the nearest to the knight. */
function packed(fx: WeaponFixture, n: number): void {
  for (let i = 0; i < n; i++) still(fx, reach / 2 + (i * strike) / n / 2, (i * strike) / n / 2);
}

/**
 * The damage a second of whole peals on `n` packed foes, with Shock's bonus taken off: the check's columns
 * count no Shock (BALANCE-weapons.md l.61: it is a cross-weapon bonus, shown apart), and the bolts of one
 * peal land in one tick, so it cannot be lifted between them. `keep` chooses the hits counted.
 */
function measure(r: CheckRow, n: number, keep: (kind: string) => boolean = () => true): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  packed(fx, n);
  const span = fx.ctx.ticks(cooldown(r)) * settingNumber('rank_cap');
  run(fx, span);
  let sum = 0;
  for (const h of fx.hits) {
    const k = kindOf(r, h);
    if (keep(k.kind)) sum += k.base;
  }
  return sum / (span * stepSeconds());
}

/** The ticks from a peal's start to its bolts' landing, and one whole peal. */
const toll = (fx: WeaponFixture) => fx.ctx.ticks(settingNumber('w_bell_windup_s'));
const peal = (fx: WeaponFixture, r: CheckRow) => run(fx, fx.ctx.ticks(cooldown(r)));
const gap = (fx: WeaponFixture) => fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));

describe('the Thunder Bell against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column in bolts, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1, (kind) => kind !== 'back') - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a lone target takes the Boss in reach column, ${bossInReach(r)}, its returns counted`, () => {
      expect(Math.abs(measure(r, 1) - bossInReach(r))).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Thunder Bell: aim, the toll, the strike circle', () => {
  for (const r of rows.filter((x) => x.form === 'base')) {
    it(`${r.label}: one bolt each on the ${count(r)} nearest, working outward; the bolts land together after the toll`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // One foe more than the bolts, each a strike circle and more from the next, the farthest spawned first.
      const n = count(r) + 1;
      const foes = Array.from({ length: n }, (_, i) => still(fx, ((n - i) * reach) / (n + 1), 0)).reverse();
      peal(fx, r);
      expect(fx.hits.map((h) => h.enemyId)).toEqual(foes.slice(0, count(r)).map((e) => e.id));
      expect(fx.hits.every((h) => h.tick === toll(fx) && h.amount === damage(r))).toBe(true);
      expect(fx.state.stats.damageByWeapon[ID]).toBe(count(r) * damage(r));
    });

    it(`${r.label}: with fewer foes than bolts the spare bolts strike the nearest again`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const near = still(fx, reach / 4, 0);
      const far = still(fx, reach / 2, 0);
      peal(fx, r);
      expect(fx.hits.map((h) => h.enemyId)).toEqual([near.id, far.id, ...Array.from({ length: count(r) - 2 }, () => near.id)]);
    });

    it(`${r.label}: ${shocks(r) ? 'each bolt hit lays a Shock charge, and the next bolt on that body spends it' : 'lays no Shock'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = still(fx, reach / 2, 0);
      run(fx, toll(fx) + 1);
      expect(fx.hits.map((h) => kindOf(r, h).shocked)).toEqual(Array.from({ length: count(r) }, (_, i) => shocks(r) && i > 0));
      expect(foe.status['shock'] !== undefined).toBe(shocks(r));
    });
  }

  const r = rows[0]!;

  it('holds with nothing in reach, and tolls when a foe comes into reach', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach + reach, 0);
    peal(fx, r);
    expect(fx.slot.own['attackNo']).toBeUndefined();
    expect(fx.hits.length).toBe(0);
    foe.pos.x = fx.state.rider.pos.x + reach / 2;
    const at = fx.state.clock.tick;
    peal(fx, r);
    expect(fx.hits.length).toBe(count(r));
    expect(fx.hits[0]!.tick).toBe(at + toll(fx));
  });

  it('a bolt hits its target and any foe inside its strike circle, each once, and none outside it', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    // Rank 1 has two bolts: they land on the two nearest; the two farther foes stand in reach and out of both circles.
    const target = still(fx, reach / 2, 0);
    const beside = still(fx, reach / 2 + strike / 2, 0);
    const out = still(fx, reach / 2 + strike / 2, strike + strike);
    const farther = still(fx, -reach / 2 - strike - strike, 0);
    peal(fx, r);
    // Bolt 1 on the target also takes the foe beside it; bolt 2 on the foe beside it also takes the target.
    expect(fx.hits.filter((h) => h.enemyId === target.id).length).toBe(2);
    expect(fx.hits.filter((h) => h.enemyId === beside.id).length).toBe(2);
    expect(fx.hits.some((h) => h.enemyId === out.id || h.enemyId === farther.id)).toBe(false);
    expect(count(r)).toBe(2);
  });

  it('Area scales the strike circle', () => {
    const area = settingNumber('area_mult_cap');
    for (const mult of [1, area]) {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mult;
      still(fx, reach / 2, 0);
      // Past the authored circle, inside the grown one.
      const beside = still(fx, reach / 2 + (strike * (1 + area)) / 2, 0);
      // Both foes are targets (one bolt each); the grown circle of each also takes the other.
      peal(fx, r);
      expect(fx.hits.filter((h) => h.enemyId === beside.id).length).toBe(mult === 1 ? 1 : 2);
    }
  });

  it('Quiver adds bolts at quiver_extra_hit_share, and no more than quiver_extra_same_target_cap of them on one foe', () => {
    const share = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
    const extra = settingNumber('extra_projectile_cap');
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.extraCount = extra;
    fx.state.build.derived.more['quiverHitShare'] = share;
    // As many foes as bolts, each out of the others' circles: one bolt each, Quiver's on the farthest.
    const n = count(r) + extra;
    for (let i = 0; i < n; i++) still(fx, ((i + 1) * reach) / (n + 1), 0);
    peal(fx, r);
    expect(fx.hits.map((h) => h.amount)).toEqual(Array.from({ length: n }, (_, i) => (i < count(r) ? damage(r) : damage(r) * share)));
    // A lone foe takes the row's bolts and the capped number of Quiver's.
    const lone = weaponFixture(ID, r.rank, r.form);
    lone.state.build.derived.extraCount = extra;
    lone.state.build.derived.more['quiverHitShare'] = share;
    still(lone, reach / 2, 0);
    peal(lone, r);
    expect(lone.hits.length).toBe(count(r) + settingNumber('quiver_extra_same_target_cap'));
  });
});

describe('the Doom Bell: the chain and its return (LR78)', () => {
  const r = evolved;

  it('each bolt chains once, a jump gap after it lands, to the nearest foe it has not struck within the chain\'s range', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const a = still(fx, reach / 4, 0);
    const b = still(fx, reach / 4 + chainRange / 2, 0);
    peal(fx, r);
    const jumps = fx.hits.filter((h) => kindOf(r, h).kind === 'jump');
    // The bolts: a, b, then the spare bolts on a. Each jumps to the other foe.
    expect(jumps.map((h) => h.enemyId)).toEqual([b.id, a.id, ...Array.from({ length: count(r) - 2 }, () => b.id)]);
    expect(jumps.every((h) => h.tick === toll(fx) + gap(fx))).toBe(true);
    expect(fx.hits.filter((h) => kindOf(r, h).kind === 'strike').length).toBe(count(r));
    expect(fx.hits.some((h) => kindOf(r, h).kind === 'back')).toBe(false);
  });

  it('a foe past the chain\'s range takes no jump: the jump returns to the bolt\'s own target', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const a = still(fx, reach / 4, 0);
    const b = still(fx, reach / 4 + chainRange + chainRange / 2, 0);
    peal(fx, r);
    expect(fx.hits.some((h) => kindOf(r, h).kind === 'jump')).toBe(false);
    const back = fx.hits.filter((h) => kindOf(r, h).kind === 'back');
    expect(back.map((h) => h.enemyId)).toEqual([a.id, b.id, ...Array.from({ length: count(r) - 2 }, () => a.id)]);
  });

  it('on a lone target each bolt\'s return deals w_bell_lone_return_total_share of that bolt\'s own hit, takes no bonus and lays or spends no Shock', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach / 2, 0);
    run(fx, toll(fx) + 1);
    const strikes = fx.hits.map((h) => h.amount);
    expect(strikes.length).toBe(count(r));
    const charge = JSON.stringify(foe.status['shock']);
    run(fx, gap(fx));
    const back = fx.hits.slice(count(r));
    expect(back.length).toBe(count(r));
    back.forEach((h, i) => {
      expect(h.tick).toBe(toll(fx) + gap(fx));
      expect(h.amount).toBeCloseTo(strikes[i]! * loneShare);
      expect(h.crit).toBe(false);
    });
    expect(JSON.stringify(foe.status['shock'])).toBe(charge);
    expect(fx.state.stats.damageByWeapon[ID]).toBeCloseTo(fx.hits.reduce((sum, h) => sum + h.amount, 0));
  });

  it('the returns are dropped when the target is gone before they land', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = still(fx, reach / 2, 0);
    run(fx, toll(fx) + 1);
    foe.gone = true;
    peal(fx, r);
    expect(fx.hits.length).toBe(count(r));
  });

  it('a bolt that Quiver added does not chain', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.extraCount = 1;
    fx.state.build.derived.more['quiverHitShare'] = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
    still(fx, reach / 2, 0);
    peal(fx, r);
    // The row's bolts and their returns, and Quiver's one bolt with no return.
    expect(fx.hits.length).toBe(count(r) + count(r) + 1);
  });
});
