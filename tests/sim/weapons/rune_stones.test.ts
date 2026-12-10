// C2 of work/PHASE-2-MAP.md, for the Rune Stones (game-plan/BALANCE-weapons.md l.699 to l.749; timing
// l.136; the shared rules l.96 to l.110): the `One target`, `Crowd` and `Boss in reach` columns of the
// plan's check for ranks 1 to 5 and the evolved row; the fan, the bounces and their reach, the returns of
// LR78, the box, the life, the most alive, Shock, Quiver, Fletching and Duration. Every expected number is
// read from the data.
import { describe, expect, it } from 'vitest';
import { atan2 } from '../../../src/core/math';
import { proseNumber, settingNumber, settingNumbers, weapons as weaponRows } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import { DEG, LEFT, PERCENT, facingAngle, wrap } from '../../../src/sim/weapons/frame';
import { checkRows, checkTolerance, crowdReads, forward, liftMarks, rideStraight, rowSetting, run, runWhile, still, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';
import type { Enemy } from '../../../src/sim/contract/index';

const ID = 'rune_stones';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_runestones_cooldown_s', r);
const damage = (r: CheckRow) => rowSetting('w_runestones_damage', r);
const count = (r: CheckRow) => rowSetting('w_runestones_count', r);
const bounces = (r: CheckRow) => rowSetting('w_runestones_bounces', r);
const shocks = (r: CheckRow) => rowSetting('w_runestones_shock', r) as unknown as boolean;
const fan = settingNumbers('w_runestones_fan_deg');
const radius = settingNumber('w_runestones_radius_L');
const reach = settingNumber('w_runestones_bounce_reach_L');
const box = settingNumber('w_runestones_box_L');
const life = settingNumber('w_runestones_life_s');
const most = settingNumber('w_runestones_max_alive');
const loneShare = settingNumber('w_runestones_lone_return_total_share');
const windup = settingNumber('w_runestones_windup_s');
const gap = proseNumber('rune_stone_jump_gap_s');

interface Flying { x: number; y: number; dx: number; dy: number; back: number; shot: number; extra: boolean; share: number }
const stones = (fx: WeaponFixture) => (fx.slot.own['stones'] ?? []) as unknown as Flying[];
/**
 * Where a body stands `far` L ahead of the knight on his way forward (helper.ts, `forward`: the direction last
 * ridden, to the right at a run's start; GAME-PLAN-systems.md l.92) and `side` L across it: an offset from him.
 * The side his picture shows (rider.facing) is not read: no weapon reads it.
 */
const off = (fx: WeaponFixture, far: number, side = 0): [number, number] => {
  const way = forward(fx);
  return [way.x * far - way.y * side, way.y * far + way.x * side];
};
/** A stone that flies back against his way forward: it has turned. */
const back = (fx: WeaponFixture, s: Flying): boolean => { const way = forward(fx); return s.dx * way.x + s.dy * way.y < 0; };
const flying = (fx: WeaponFixture) => stones(fx).filter((s) => s.back < 0);
const sum = (hits: Landed[]) => hits.reduce((s, h) => s + h.amount, 0);
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
/** A stone's own hit; a return is a share of one, far below it. */
const isHit = (r: CheckRow) => (h: Landed) => h.amount >= damage(r);

const shock = 1 + settingNumber('status_shock_bonus');

/**
 * Takes Shock's bonus off the hits that carry it: the check's columns count no Shock (BALANCE-weapons.md
 * l.57), and the stones of one cast meet a body within a tick of each other, the later ones spending the
 * charge the first laid. A hit is a stone's own (the row's damage, or Quiver's share of it) or a return (the
 * lone share of one, over the bounces left); one that reads as such a hit times the bonus is set back to it.
 */
function unshock(fx: WeaponFixture, r: CheckRow, shares: number[] = [1]): void {
  if (!shocks(r)) return;
  const plain: number[] = [];
  for (const share of shares) {
    plain.push(damage(r) * share);
    for (let left = 1; left <= bounces(r) + settingNumber('extra_pierce_cap'); left++) plain.push((damage(r) * share * loneShare) / left);
  }
  const same = (a: number, b: number) => Math.abs(a - b) <= b / PERCENT / PERCENT;
  for (const h of fx.hits) {
    const base = plain.find((p) => same(h.amount, p * shock));
    if (base !== undefined && !plain.some((p) => same(h.amount, p))) h.amount = base;
  }
}

const bossInReach = (r: CheckRow) => {
  const table = weaponRows[ID]!.tables!.find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows[rows.indexOf(r)]!['Boss in reach']!.raw);
};

/**
 * `n` still bodies in a line on the facing: the first near enough that every stone of the fan meets it (a
 * test body has no size: it stands a few stone radii ahead), the rest each a part of the bounce's reach on.
 */
function line(fx: WeaponFixture, n: number, form: Enemy['form'] = 'regular', step = reach / 4): Enemy[] {
  const first = radius + radius + radius + radius;
  return Array.from({ length: n }, (_, i) => still(fx, ...off(fx, first + i * step), form));
}

/** The damage a second of whole cooldowns on `n` still bodies in a line; `keep` chooses the hits counted. */
function measure(r: CheckRow, n: number, form: Enemy['form'] = 'regular', keep: (h: Landed) => boolean = () => true): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  line(fx, n, form);
  const span = fx.ctx.ticks(cooldown(r)) * settingNumber('rank_cap');
  // The check's columns count no Shock (BALANCE-weapons.md l.57): the marks are lifted before each tick.
  run(fx, span, liftMarks);
  unshock(fx, r);
  return sum(fx.hits.filter(keep)) / (span * stepSeconds());
}

describe('the Rune Stones against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: a still target takes the One target column in the stones' own hits, ${r.one}`, () => {
      expect(Math.abs(measure(r, 1, 'regular', isHit(r)) - r.one)).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a boss in reach takes the Boss in reach column, ${bossInReach(r)}, every stone's returns counted`, () => {
      expect(Math.abs(measure(r, 1, 'boss') - bossInReach(r))).toBeLessThanOrEqual(r.unit);
    });
    it(`${r.label}: a crowd takes the Crowd column, ${r.crowd}`, () => {
      expect(crowdReads(r, (n) => measure(r, n)).off).toBeLessThanOrEqual(checkTolerance());
    });
  }
});

describe('the Rune Stones: the fan, the bounces, the returns', () => {
  for (const r of rows) {
    it(`${r.label}: fires on every cooldown with nothing near; ${count(r)} stone(s) leave at the end of the wind-up on the facing, ${fan[count(r) - 1]} deg to each side`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      run(fx, fx.ctx.ticks(windup));
      expect(stones(fx).length).toBe(0);
      run(fx, 1);
      const turns = stones(fx).map((s) => wrap(atan2(s.dy, s.dx) - facingAngle(fx.state)) / (LEFT * DEG)).sort((a, b) => a - b);
      expect(turns.length).toBe(count(r));
      const half = fan[count(r) - 1]!;
      turns.forEach((t, i) => expect(t).toBeCloseTo(count(r) > 1 ? -half + (i * (half + half)) / (count(r) - 1) : 0));
      run(fx, fx.ctx.ticks(cooldown(r)));
      expect(new Set(stones(fx).map((s) => s.shot)).size).toBeGreaterThan(1);
    });

    it(`${r.label}: ${bounces(r)} bounces give ${bounces(r) + 1} hits a stone, each on a foe it has not hit; the hit after the last bounce ends it`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foes = line(fx, bounces(r) + 1 + 1);
      run(fx, fx.ctx.ticks(cooldown(r)), liftMarks);
      unshock(fx, r);
      for (const e of foes.slice(0, -1)) expect(of(fx, e).map((h) => h.amount)).toEqual(Array.from({ length: count(r) }, () => damage(r)));
      expect(of(fx, foes.at(-1)!).length).toBe(0);
      expect(stones(fx).length).toBe(0);
    });

    it(`${r.label}: on a lone body each stone's ${bounces(r)} bounces return, one every ${gap} s, together w_runestones_lone_return_total_share of its hit`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const [foe] = line(fx, 1);
      run(fx, fx.ctx.ticks(cooldown(r)), liftMarks);
      unshock(fx, r);
      const mine = of(fx, foe!);
      const own = mine.filter(isHit(r));
      const back = mine.filter((h) => !isHit(r)(h));
      expect(own.length).toBe(count(r));
      expect(back.length).toBe(count(r) * bounces(r));
      for (const h of back) expect(h.amount).toBeCloseTo((damage(r) * loneShare) / bounces(r));
      expect(sum(back)).toBeCloseTo(count(r) * damage(r) * loneShare);
      // One a jump gap after the stone's hit; a return has no place on the ground and rolls nothing.
      const firstHit = Math.min(...own.map((h) => h.tick));
      const lastHit = Math.max(...own.map((h) => h.tick));
      expect(Math.min(...back.map((h) => h.tick))).toBe(firstHit + fx.ctx.ticks(gap));
      expect(Math.max(...back.map((h) => h.tick))).toBe(lastHit + bounces(r) * fx.ctx.ticks(gap));
      expect(back.every((h) => h.from === undefined && !h.crit)).toBe(true);
      // A return adds no status (l.103).
      expect(foe!.status['shock'] !== undefined).toBe(false);
    });

    it(`${r.label}: with two bodies the stone hits both and the bounces left return to the second; a body past ${reach} L of the last is not bounced to`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const [a, b] = line(fx, 1 + 1);
      const out = still(fx, b!.pos.x - fx.state.rider.pos.x, reach + radius + radius);
      run(fx, fx.ctx.ticks(cooldown(r)), liftMarks);
      unshock(fx, r);
      expect(of(fx, a!).map((h) => h.amount)).toEqual(Array.from({ length: count(r) }, () => damage(r)));
      const back = of(fx, b!).filter((h) => !isHit(r)(h));
      expect(of(fx, b!).filter(isHit(r)).length).toBe(count(r));
      expect(back.length).toBe(count(r) * (bounces(r) - 1));
      expect(sum(back)).toBeCloseTo(count(r) * damage(r) * loneShare);
      expect(of(fx, out).length).toBe(0);
    });

    it(`${r.label}: ${shocks(r) ? 'a stone\'s hit lays a Shock charge, and the next stone\'s hit on that body spends it' : 'no Shock'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const [foe] = line(fx, 1);
      runWhile(fx, () => fx.hits.length === 0);
      expect(foe!.status['shock'] !== undefined).toBe(shocks(r));
      run(fx, fx.ctx.ticks(cooldown(r)) - fx.state.clock.tick);
      const own = of(fx, foe!).filter(isHit(r)).map((h) => h.amount);
      expect(own.length).toBe(count(r));
      own.forEach((amount, i) => expect(amount).toBeCloseTo(shocks(r) && i > 0 ? damage(r) * shock : damage(r)));
    });
  }

  it('a stone that passes through a body it has hit lands no second hit on it', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const [a, b] = line(fx, 1 + 1);
    // The stone turns from the first body to the second, which is gone before it comes; it flies on to the
    // box's edge and back along its own line, through the first body again and again, for its whole life.
    runWhile(fx, () => fx.hits.length === 0);
    b!.gone = true;
    let turned = false;
    run(fx, fx.ctx.ticks(cooldown(r)) - fx.state.clock.tick, () => {
      if (stones(fx).some((s) => back(fx, s))) turned = true;
    });
    expect(turned).toBe(true);
    expect(of(fx, a!).length).toBe(count(r));
    expect(of(fx, b!).length).toBe(0);
  });

  it('the returns left are dropped when the body is gone', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const [foe] = line(fx, 1);
    runWhile(fx, () => fx.hits.length <= 1);
    foe!.gone = true;
    run(fx, fx.ctx.ticks(cooldown(r)) - fx.state.clock.tick);
    expect(fx.hits.length).toBe(1 + 1);
    expect(stones(fx).length).toBe(0);
  });
});

describe('the Rune Stones: the box, the life, the most alive', () => {
  for (const r of rows) {
    it(`${r.label}: a stone turns at the edges of the ${box} L box round the knight, also when he rides, and is gone after ${life} s`, () => {
      for (const rides of [false, true]) {
        const fx = weaponFixture(ID, r.rank, r.form);
        let turned = false;
        let farthest = 0;
        run(fx, fx.ctx.ticks(windup) + fx.ctx.ticks(life), () => {
          if (rides) rideStraight(fx);
          const at = fx.state.rider.pos;
          for (const s of stones(fx).filter((x) => x.shot === 1)) {
            farthest = Math.max(farthest, Math.abs(s.x - at.x), Math.abs(s.y - at.y));
            if (back(fx, s)) turned = true;
          }
        });
        expect(turned).toBe(true);
        // Never past the edge by more than the knight's own ride of one tick.
        expect(farthest).toBeLessThanOrEqual(box / 2 + fx.state.build.derived.mountSpeed * stepSeconds());
        expect(farthest).toBeGreaterThan(box / 2 - rowSetting('w_runestones_speed_L_s', r) * stepSeconds() - fx.state.build.derived.mountSpeed * stepSeconds());
        expect(stones(fx).filter((s) => s.shot === 1).length).toBe(count(r));
        run(fx, 1);
        expect(stones(fx).filter((s) => s.shot === 1).length).toBe(0);
      }
    });
  }

  it('Duration lengthens the life', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const mult = settingNumber('weapon_duration_mult_cap');
    fx.state.build.derived.durationMult = mult;
    run(fx, fx.ctx.ticks(windup) + fx.ctx.ticks(life * mult));
    expect(stones(fx).filter((s) => s.shot === 1).length).toBe(count(r));
    run(fx, 1);
    expect(stones(fx).filter((s) => s.shot === 1).length).toBe(0);
  });

  it(`never more than ${most} stones in flight: the oldest vanishes when a new one would pass it`, () => {
    const r = evolved;
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.build.derived.extraCount = settingNumber('extra_projectile_cap');
    fx.state.build.derived.durationMult = settingNumber('weapon_duration_mult_cap');
    let top = 0;
    let oldest = 0;
    run(fx, fx.ctx.ticks(cooldown(r)) * settingNumber('rank_cap'), () => {
      top = Math.max(top, flying(fx).length);
      if (flying(fx).length > 0) oldest = Math.min(...flying(fx).map((s) => s.shot));
    });
    expect(top).toBe(most);
    // The stones left are the newest: the first casts' are gone before their lives end.
    expect(oldest).toBeGreaterThan(1 + 1);
  });
});

describe('the Rune Stones and the build', () => {
  it('Quiver adds stones at the fan\'s edges, left and right in turn, each one spacing farther out, at Quiver\'s share', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const extra = settingNumber('extra_projectile_cap');
      const share = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
      fx.state.build.derived.extraCount = extra;
      fx.state.build.derived.more['quiverHitShare'] = share;
      run(fx, fx.ctx.ticks(windup) + 1);
      const all = stones(fx);
      expect(all.length).toBe(count(r) + extra);
      const turn = (s: Flying) => wrap(atan2(s.dy, s.dx) - facingAngle(fx.state)) / (LEFT * DEG);
      const added = all.filter((s) => s.extra);
      expect(added.length).toBe(extra);
      expect(added.every((s) => s.share === share)).toBe(true);
      // The pattern's spacing: between two neighbours of the row's fan; for one stone, that of the two stones' fan.
      const half = fan[count(r) - 1]!;
      const spacing = count(r) > 1 ? (half + half) / (count(r) - 1) : fan[count(r)]! + fan[count(r)]!;
      added.forEach((s, k) => {
        const out = half + spacing * (Math.floor(k / 2) + 1);
        expect(turn(s)).toBeCloseTo(k % 2 === 0 ? out : -out);
      });
    }
  });

  it('Quiver on a lone body: its stones together add quiver_extra_same_target_cap hits a cast', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const share = settingNumbers('quiver_extra_hit_share')[0]! / PERCENT;
      fx.state.build.derived.extraCount = settingNumber('extra_projectile_cap');
      fx.state.build.derived.more['quiverHitShare'] = share;
      // So near that every stone of the widened fan meets it.
      const foe = still(fx, ...off(fx, radius / 2));
      run(fx, fx.ctx.ticks(cooldown(r)), liftMarks);
      unshock(fx, r, [1, share]);
      const mine = of(fx, foe);
      expect(mine.filter((h) => h.amount === damage(r)).length).toBe(count(r));
      expect(mine.filter((h) => Math.abs(h.amount - damage(r) * share) < loneShare).length).toBe(settingNumber('quiver_extra_same_target_cap'));
    }
  });

  it('Fletching\'s pierce becomes bounces, one for one', () => {
    for (const r of rows) {
      const fx = weaponFixture(ID, r.rank, r.form);
      const more = settingNumber('extra_pierce_cap');
      fx.state.build.derived.extraPierce = more;
      // Close enough together that the stones reach the last of them inside their life.
      const foes = line(fx, bounces(r) + more + 1 + 1, 'regular', reach / (bounces(r) + more + 1));
      run(fx, fx.ctx.ticks(cooldown(r)), liftMarks);
      unshock(fx, r);
      for (const e of foes.slice(0, -1)) expect(of(fx, e).length).toBe(count(r));
      expect(of(fx, foes.at(-1)!).length).toBe(0);
    }
  });

  it('Area sizes the stone: a larger stone meets a foe beside its path', () => {
    const r = rows[0]!;
    const area = settingNumber('area_mult_cap');
    const hitBeside = (mult: number) => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mult;
      const beside = still(fx, ...off(fx, radius + radius + radius, radius * (1 + area) / 2));
      run(fx, fx.ctx.ticks(cooldown(r)));
      return of(fx, beside).length > 0;
    };
    expect(hitBeside(1)).toBe(false);
    expect(hitBeside(area)).toBe(true);
  });
});
