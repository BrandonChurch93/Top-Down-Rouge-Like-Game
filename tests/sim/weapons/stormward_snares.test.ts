// C3 of work/PHASE-2-MAP.md, 3.1, for the fusion Stormward Snares, Thunder Bell + Iron Snares
// (game-plan/BALANCE-weapons.md l.1009 to l.1023, l.1104 to l.1109; the chains' rule LR78, l.96 to l.110): the
// `One target`, `Crowd` and `Boss in reach` columns of the plan's check (check_weapons.py, ev_fusion); the
// line of snares behind the knight, the snap with its root and Bleed, the bolt each snap calls on the snared
// spot, its two jumps, the returns of a bolt with nowhere to go, Shock; Area, Duration, attack speed, Quiver.
// Every expected number is read from the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { fusions, proseNumber, settingNumber, settingNumbers } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, Fixture } from '../../../src/sim/contract/index';
import { PERCENT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { planWord } from '../../../src/sim/weapons/plan_words';
import { checkTolerance, crowdReads, fusionRow, liftMarks, rideStraight, run, still, weaponFixture } from './helper';
import type { Landed, WeaponFixture } from './helper';

const ID = 'stormward_snares';
const r = fusionRow(ID);
type Stat = 'snap_damage' | 'bolt_damage' | 'cooldown_s' | 'count' | 'snap_radius_L' | 'root_s' | 'jumps' | 'jump_share' | 'jump_range_L' | 'lone_return_total_share';
const own = (stat: Stat) => settingNumber(`f_stormward_${stat}`);
const snap = own('snap_damage');
const bolt = own('bolt_damage');
const cooldown = own('cooldown_s');
const count = own('count');
const snapL = own('snap_radius_L');
const rootS = own('root_s');
const jumps = own('jumps');
const jump = bolt * own('jump_share');
const range = own('jump_range_L');
const lone = own('lone_return_total_share');
/** The Snares' Bleed time at their last rank: the fusion's row names none (stormward_snares.ts, its PICK). */
const bleedS = settingNumbers('w_snares_bleed_s').at(-1)!;
const trigger = settingNumber('w_snares_trigger_radius_L');
const strike = settingNumber('w_bell_strike_radius_L');
const first = planWord('w_snares_line_first_L');
const gap = planWord('w_snares_line_gap_L');
const shock = 1 + settingNumber('status_shock_bonus');
const area = settingNumber('area_mult_cap');

const bossInReach = (): number => {
  const table = Object.values(fusions).flatMap((x) => x.tables ?? []).find((t) => t.header.includes('Boss in reach'))!;
  return Number(table.rows.find((x) => x['Fusion']!.raw === r.label)!['Boss in reach']!.raw);
};

const storm = () => weaponFixture(ID, r.rank, r.form);
const blows = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');
const of = (fx: WeaponFixture, e: Enemy) => blows(fx).filter((h) => h.enemyId === e.id);
const dropAt = (fx: Fixture) => fx.ctx.ticks(settingNumber('w_snares_windup_s'));
const armAt = (fx: Fixture) => dropAt(fx) + fx.ctx.ticks(planWord('w_snares_armed_after_s'));
const jumpGap = (fx: Fixture) => fx.ctx.ticks(proseNumber('bell_chain_jump_gap_s'));
const snares = (fx: WeaponFixture) => (fx.slot.own['snares'] ?? []) as { x: number; y: number; sprungAt: number }[];
const bolts = (fx: WeaponFixture) => (fx.slot.own['bolts'] ?? []) as { x: number; y: number }[];
/** The place of snare `i` of a drop, as an offset from the knight at the drop. */
const behind = (fx: Fixture, i: number) => -(first + i * gap) * fx.state.rider.facing;
const same = (a: number, b: number) => Math.abs(a - b) <= Number.EPSILON * Math.max(a, b) * PERCENT;
/** One Bleed tick of the snaps of a cooldown: how far a flow counted unbroken may stand from ticks (iron_snares.test.ts). */
const bleedTick = (count * settingNumber('status_bleed_dps_share') * snap * settingNumber('status_dot_tick_s')) / cooldown;

type Kind = 'snap' | 'bolt' | 'jump' | 'back' | 'bleed';
/** What a hit of a ride with no mark left standing is: by its kind and its amount. */
function kindOf(h: Landed): Kind {
  if (h.kind === 'status') return 'bleed';
  if (same(h.amount, snap)) return 'snap';
  if (same(h.amount, bolt)) return 'bolt';
  if (same(h.amount, jump)) return 'jump';
  if (same(h.amount, (bolt * lone) / jumps)) return 'back';
  throw new Error(`Stormward Snares sent ${h.amount}, which is no snap, bolt, jump or return of the row`);
}

/**
 * The damage a second once the flow is settled: the knight rides straight and `n` foes follow his track in
 * one clump, far enough behind that every snare is armed when they come to it (iron_snares.test.ts,
 * `followed`). Shock is lifted every tick: the check's columns count no Shock (BALANCE-weapons.md l.61).
 * `keep` chooses the hits counted.
 */
function followed(n: number, form: Enemy['form'], keep: (kind: Kind) => boolean): number {
  const fx = storm();
  const speed = fx.state.build.derived.mountSpeed;
  const back = first + (count - 1) * gap + trigger + speed * (settingNumber('w_snares_windup_s') + planWord('w_snares_armed_after_s')) * (1 + 1);
  expect(back / speed).toBeLessThan(settingNumber('w_snares_armed_s'));
  for (let i = 0; i < n; i++) still(fx, -back * fx.state.rider.facing, 0, form);
  const each = (f: Fixture) => {
    rideStraight(f);
    liftMarks(f);
  };
  const span = fx.ctx.ticks(cooldown) * fx.ctx.ticks(settingNumber('status_dot_tick_s'));
  run(fx, span, each);
  const from = fx.hits.length;
  run(fx, span, each);
  let sum = 0;
  for (const h of fx.hits.slice(from)) if (keep(kindOf(h))) sum += h.amount;
  return sum / (span * stepSeconds());
}

describe('Stormward Snares against the plan\'s check (check_weapons.py)', () => {
  it(`a foe following the knight's track takes the One target column, ${r.one} (its returns counted apart)`, () => {
    expect(Math.abs(followed(1, 'regular', (k) => k !== 'back') - r.one)).toBeLessThanOrEqual(r.unit + bleedTick);
  });

  it(`a crowd takes the Crowd column, ${r.crowd}`, () => {
    expect(crowdReads(r, (n) => followed(n, 'regular', (k) => k !== 'back')).off).toBeLessThanOrEqual(checkTolerance());
  });

  it(`a boss in reach takes the Boss in reach column, ${bossInReach()}: the snaps, the bolts and their returns`, () => {
    expect(Math.abs(followed(1, 'boss', () => true) - bossInReach())).toBeLessThanOrEqual(r.unit + bleedTick);
  });

  it('on a lone body every bolt draws its unused jumps as returns, and no jump', () => {
    const fx = storm();
    const speed = fx.state.build.derived.mountSpeed;
    still(fx, -(first + count * gap + speed * cooldown) * fx.state.rider.facing, 0);
    run(fx, fx.ctx.ticks(cooldown) * settingNumber('rank_cap'), (f) => {
      rideStraight(f);
      liftMarks(f);
    });
    const kinds = blows(fx).map(kindOf);
    const n = (k: Kind) => kinds.filter((x) => x === k).length;
    expect(n('snap')).toBeGreaterThan(0);
    expect(n('bolt')).toBe(n('snap'));
    expect(n('jump')).toBe(0);
    // The last bolt's returns may still be on their way at the ride's end.
    expect(n('back')).toBeGreaterThan((n('bolt') - 1) * jumps);
    expect(n('back')).toBeLessThanOrEqual(n('bolt') * jumps);
  });
});

describe('Stormward Snares: the line, the snap, the bolt', () => {
  it('the row\'s snares land at the wind-up\'s end in a line straight behind the knight, and stay on the ground', () => {
    const fx = storm();
    const from = { ...fx.state.rider.pos };
    run(fx, dropAt(fx));
    expect(snares(fx).length).toBe(0);
    run(fx, 1);
    expect(snares(fx).map((s) => s.x - from.x)).toEqual(Array.from({ length: count }, (_, i) => behind(fx, i)));
    for (const s of snares(fx)) expect(s.y).toBe(from.y);
    const before = snares(fx).map((s) => s.x);
    run(fx, armAt(fx), rideStraight);
    expect(snares(fx).map((s) => s.x)).toEqual(before);
  });

  it('a snare springs no sooner than it is armed; the snap hits every foe in its radius once, roots it and lays Bleed; then the bolt falls', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    // Inside the snap, outside the trigger and the bolt's strike circle.
    const near = still(fx, behind(fx, 0), (trigger + snapL) / 2);
    const out = still(fx, behind(fx, 0), -(snapL + trigger));
    run(fx, armAt(fx));
    expect(fx.hits.length).toBe(0);
    run(fx, 1);
    // The snap first, on both; then the bolt on the foe that sprang the snare.
    const hits = blows(fx);
    expect(hits.map((h) => [h.enemyId, h.amount, h.kind])).toEqual([[on.id, snap, 'area'], [near.id, snap, 'area'], [on.id, bolt, 'direct']]);
    for (const h of hits) expect(h.tick).toBe(armAt(fx));
    for (const e of [on, near]) {
      expect(e.status['rootUntil']).toBe(armAt(fx) + fx.ctx.ticks(rootS));
      const stacks = e.status['bleed'] as { until: number }[];
      expect(stacks.length).toBe(settingNumber('w_snares_bleed_stacks_per_hit'));
      expect(stacks[0]!.until).toBe(armAt(fx) + fx.ctx.ticks(bleedS));
    }
    expect(of(fx, out).length).toBe(0);
    // The sprung snare is gone when its snap is over; the others of the drop wait.
    run(fx, fx.ctx.ticks(settingNumber('w_snares_hit_s')));
    expect(snares(fx).length).toBe(count - 1);
  });

  it('the bolt falls on the foe that sprang the snare, not on the snare\'s own place: a foe at the trigger\'s edge is struck', () => {
    const fx = storm();
    // Inside the trigger circle, outside a strike circle laid on the snare itself.
    expect(strike).toBeLessThan(trigger);
    const edge = still(fx, behind(fx, 0), (strike + trigger) / 2);
    run(fx, armAt(fx) + 1);
    expect(of(fx, edge).map((h) => h.amount)).toEqual([snap, bolt]);
    expect(bolts(fx).map((b) => [b.x, b.y])).toEqual([[edge.pos.x, edge.pos.y]]);
  });

  it('of two foes on the trigger the nearer to the snare is the snared spot; the other, inside the strike circle, is struck too, after it', () => {
    const fx = storm();
    const far = still(fx, behind(fx, 0), strike / (1 + 1));
    const nearer = still(fx, behind(fx, 0), -strike / (1 + 1 + 1));
    run(fx, armAt(fx) + 1);
    expect(blows(fx).map((h) => [h.enemyId, h.amount])).toEqual([[nearer.id, snap], [far.id, snap], [nearer.id, bolt], [far.id, bolt]]);
    expect(bolts(fx).map((b) => [b.x, b.y])).toEqual([[nearer.pos.x, nearer.pos.y]]);
  });

  it('for a guard the snap is an area hit from the snare, the bolt a direct hit from the sky with no place, the jump a direct hit from the body it leaves', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    const next = still(fx, behind(fx, 0), snapL + trigger);
    const snare = { x: on.pos.x, y: on.pos.y };
    run(fx, armAt(fx) + jumpGap(fx) + 1);
    const [a, b, c] = blows(fx);
    expect([a!.kind, a!.from]).toEqual(['area', snare]);
    expect(b!.kind).toBe('direct');
    expect(b!.from).toBeUndefined();
    expect([c!.enemyId, c!.kind, c!.from]).toEqual([next.id, 'direct', { x: on.pos.x, y: on.pos.y }]);
  });

  it('a boss springs a snare like any foe and takes the snap and the bolt in full', () => {
    const fx = storm();
    const boss = still(fx, behind(fx, 0), 0, 'boss');
    run(fx, armAt(fx) + 1);
    expect(of(fx, boss).map((h) => h.amount)).toEqual([snap, bolt]);
  });
});

describe('Stormward Snares: the bolt\'s jumps and its returns (LR78)', () => {
  /** A foe on the first snare and others in a row off the line, each `step` L from the one before. */
  function row(fx: WeaponFixture, n: number, step: number): Enemy[] {
    return Array.from({ length: n }, (_, i) => still(fx, behind(fx, 0), i * step));
  }
  /** Nearer than the jump's range, outside the snap and outside every other snare's trigger. */
  const step = (snapL + range) / (1 + 1);

  it('the bolt jumps twice, a jump gap apart, each to the nearest foe it has not struck within the range of the body last hit', () => {
    const fx = storm();
    expect(step * jumps).toBeGreaterThan(range);
    const line = row(fx, jumps + 1 + 1, step);
    run(fx, armAt(fx) + jumps * jumpGap(fx) + fx.ctx.ticks(cooldown) / (1 + 1));
    expect(blows(fx).map((h) => [h.enemyId, h.amount, h.tick])).toEqual([
      [line[0]!.id, snap, armAt(fx)],
      [line[0]!.id, bolt, armAt(fx)],
      ...Array.from({ length: jumps }, (_, i) => [line[i + 1]!.id, jump, armAt(fx) + (i + 1) * jumpGap(fx)]),
    ]);
    // A chain that ends on its last jump has no jump unused: no return, and the foe past it is never reached.
    expect(of(fx, line.at(-1)!).length).toBe(0);
    expect(bolts(fx).length).toBe(0);
  });

  it('a jump reaches no farther than the range, measured from the body last hit', () => {
    const reached = (far: number): number => {
      const fx = storm();
      const on = still(fx, behind(fx, 0), 0);
      const other = still(fx, behind(fx, 0), far);
      run(fx, armAt(fx) + jumps * jumpGap(fx) + 1);
      expect(of(fx, on).length).toBeGreaterThan(0);
      return of(fx, other).filter((h) => h.amount === jump).length;
    };
    expect(reached((snapL + range) / (1 + 1))).toBe(1);
    expect(reached(range + trigger)).toBe(0);
  });

  it('with no unhit body in reach the unused jumps return to the body last hit, one a jump gap, together the lone share of the hit the bolt dealt it', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    run(fx, armAt(fx) + jumps * jumpGap(fx) + 1);
    const each = (bolt * lone) / jumps;
    expect(of(fx, on).map((h) => [h.amount, h.tick])).toEqual([
      [snap, armAt(fx)], [bolt, armAt(fx)],
      ...Array.from({ length: jumps }, (_, i) => [each, armAt(fx) + (i + 1) * jumpGap(fx)]),
    ]);
    expect(of(fx, on).slice(-jumps).reduce((sum, h) => sum + h.amount, 0)).toBeCloseTo(bolt * lone);
    // A return is a direct hit with no place, takes no Shock and spends none.
    for (const h of of(fx, on).slice(-jumps)) expect([h.kind, h.from, h.crit]).toEqual(['direct', undefined, false]);
    expect(on.status['shock']).toBeDefined();
    run(fx, jumpGap(fx) * jumps);
    expect(of(fx, on).length).toBe(1 + 1 + jumps);
    expect(bolts(fx).length).toBe(0);
  });

  it('a chain that went from the first body to a second and ran out returns on the second, for the share of the jump it took', () => {
    const fx = storm();
    const [on, second] = row(fx, 1 + 1, step);
    run(fx, armAt(fx) + (jumps + 1) * jumpGap(fx) + 1);
    expect(of(fx, on!).map((h) => h.amount)).toEqual([snap, bolt]);
    const unused = jumps - 1;
    expect(of(fx, second!).map((h) => [h.amount, h.tick])).toEqual([
      [jump, armAt(fx) + jumpGap(fx)],
      ...Array.from({ length: unused }, (_, i) => [(jump * lone) / unused, armAt(fx) + (i + 1 + 1) * jumpGap(fx)]),
    ]);
  });

  it('the returns carry the bolt\'s critical roll: the share is of the hit as it was dealt', () => {
    const fx = storm();
    fx.state.build.derived.critChancePct = PERCENT;
    const on = still(fx, behind(fx, 0), 0);
    run(fx, armAt(fx) + jumps * jumpGap(fx) + 1);
    const crit = settingNumber('crit_damage_mult');
    const hits = of(fx, on);
    expect(hits.map((h) => h.crit)).toEqual([true, true, ...Array.from({ length: jumps }, () => false)]);
    expect(hits[1]!.amount).toBe(bolt * crit);
    for (const h of hits.slice(-jumps)) expect(h.amount).toBeCloseTo((bolt * crit * lone) / jumps);
  });

  it('if the body is gone before its returns are drawn, the returns left are dropped', () => {
    const fx = storm();
    const on = still(fx, behind(fx, 0), 0);
    run(fx, armAt(fx) + jumpGap(fx) + 1);
    expect(of(fx, on).length).toBe(1 + 1 + 1);
    on.gone = true;
    run(fx, jumpGap(fx) * (jumps + 1));
    expect(of(fx, on).length).toBe(1 + 1 + 1);
    expect(bolts(fx).length).toBe(0);
  });

  it('every hit of a bolt lays Shock, its jumps\' too; a later snap on a shocked foe takes the bonus and spends it', () => {
    const fx = storm();
    const line = row(fx, jumps + 1, step);
    run(fx, armAt(fx) + jumps * jumpGap(fx) + 1);
    for (const e of line) expect(e.status['shock']).toBeDefined();
    // The first snap landed before its own bolt: it took no Shock.
    expect(of(fx, line[0]!)[0]!.amount).toBe(snap);
    // The foe walks onto the second snare: its snap takes the Shock the first bolt laid.
    line[0]!.pos.x = fx.state.rider.pos.x + behind(fx, 1);
    run(fx, 1);
    const after = of(fx, line[0]!).slice(1 + 1);
    expect(after.map((h) => h.amount)).toEqual([snap * shock, bolt]);
  });
});

describe('Stormward Snares: the stats (as the Snares; bolts as the Bell; Quiver no)', () => {
  it('Area scales the snap radius and the bolt\'s strike circle', () => {
    const struck = (mult: number, off: number, amount: number): number => {
      const fx = storm();
      fx.state.build.derived.areaMult = mult;
      still(fx, behind(fx, 0), 0);
      const wide = still(fx, behind(fx, 0), off);
      run(fx, armAt(fx) + 1);
      return of(fx, wide).filter((h) => h.amount === amount).length;
    };
    const snapEdge = (snapL + snapL * area) / (1 + 1);
    expect(struck(1, snapEdge, snap)).toBe(0);
    expect(struck(area, snapEdge, snap)).toBe(1);
    // Outside the trigger, so it springs nothing itself; between the strike circle and the strike circle grown.
    expect(trigger).toBeLessThan(strike * area);
    const boltEdge = (trigger + strike * area) / (1 + 1);
    expect(struck(1, boltEdge, bolt)).toBe(0);
    expect(struck(area, boltEdge, bolt)).toBe(1);
  });

  it('a snare that nothing springs vanishes when its armed life is over; Duration lengthens it', () => {
    const life = (mult: number): number => {
      const fx = storm();
      fx.state.build.derived.durationMult = mult;
      run(fx, dropAt(fx) + 1);
      const x = snares(fx)[0]!.x;
      let ticks = 0;
      while (snares(fx).some((s) => s.x === x) && ticks < fx.ctx.ticks(settingNumber('w_snares_armed_s') * mult) * (1 + 1)) {
        run(fx, 1, rideStraight);
        ticks += 1;
      }
      return ticks;
    };
    const fx = storm();
    const armed = fx.ctx.ticks(planWord('w_snares_armed_after_s'));
    expect(life(1)).toBe(armed + fx.ctx.ticks(settingNumber('w_snares_armed_s')));
    const more = settingNumber('weapon_duration_mult_cap');
    expect(life(more)).toBe(armed + fx.ctx.ticks(settingNumber('w_snares_armed_s') * more));
  });

  it('no more than w_snares_max_alive wait on the ground', () => {
    const most = settingNumber('w_snares_max_alive');
    const fx = storm();
    // A life long enough that only the cap takes a snare away.
    fx.state.build.derived.durationMult = most;
    const drops = Math.ceil(most / count) + 1;
    let seen = 0;
    run(fx, drops * fx.ctx.ticks(cooldown), (f) => {
      rideStraight(f);
      seen = Math.max(seen, snares(fx).length);
    });
    expect(count * drops).toBeGreaterThan(most);
    expect(seen).toBe(most);
  });

  it('attack speed shortens the cooldown; Quiver adds no snare, no bolt and no jump', () => {
    const fx = storm();
    const rate = 1 + settingNumber('up_attack_speed');
    fx.state.build.derived.attackRateMult = rate;
    const period = fx.ctx.ticks(cooldown / rate);
    expect(period).toBeLessThan(fx.ctx.ticks(cooldown));
    run(fx, period + 1);
    expect(fx.slot.own['attackNo']).toBe(1 + 1);

    const quiver = storm();
    quiver.state.build.relics = [{ item: 'relic_quiver', rank: settingNumber('rank_cap'), form: 'base' as const, since: 0, own: {} }];
    weapons.rebuild(quiver.state, quiver.ctx);
    expect(quiver.state.build.derived.extraCount).toBeGreaterThan(0);
    quiver.state.build.derived.critChancePct = 0;
    const step = (snapL + range) / (1 + 1);
    const line = Array.from({ length: jumps + 1 + 1 }, (_, i) => still(quiver, behind(quiver, 0), i * step));
    run(quiver, dropAt(quiver) + 1);
    expect(snares(quiver).length).toBe(count);
    run(quiver, armAt(quiver) + (jumps + 1) * jumpGap(quiver));
    expect(blows(quiver).map((h) => h.amount)).toEqual([snap, bolt, ...Array.from({ length: jumps }, () => jump)]);
    expect(of(quiver, line.at(-1)!).length).toBe(0);
  });
});
