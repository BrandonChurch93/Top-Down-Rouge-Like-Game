// C1 of work/PHASE-2-MAP.md, 3.1, for the Cinder Hatchets (game-plan/BALANCE-weapons.md l.375 to l.420): the
// `One target` column of the plan's check for ranks 1 to 5 and the evolved row; the fan, the flight, the
// pierce, Burn, the evolved burst, Quiver and Fletching, Area. Every expected number is read from the data,
// computed from settings, or read from the plan's own check (check_weapons.py).
//
// The check's Crowd column is not run: it is the model's own find rate (check_weapons.py l.186, "hr", the
// share of the hatchets that find a body, and a share of a body a pierce), which no field of still bodies
// states. What is run in its place: a hatchet hits its pierce count of bodies more and no more, so a volley
// can deal the row's count times that, and the Crowd column stands under it.
import { describe, expect, it } from 'vitest';
import { asin, cos, sin } from '../../../src/core/math';
import { settingColumns, settingNumber, settingNumbers } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { DEG, dist, facingAngle, LEFT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, checkTolerance, forward, readPlan, rowSetting, run, runWhile, settled, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

const ID = 'cinder_hatchets';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const cooldown = (r: CheckRow) => rowSetting('w_hatchets_cooldown_s', r);
const count = (r: CheckRow) => rowSetting('w_hatchets_count', r);
const damage = (r: CheckRow) => rowSetting('w_hatchets_damage', r);
const fanDeg = (r: CheckRow) => rowSetting('w_hatchets_fan_deg', r);
const pierce = (r: CheckRow) => rowSetting('w_hatchets_pierce', r);
const burns = (r: CheckRow) => rowSetting('w_hatchets_burn', r) as unknown as boolean;
const burstShare = (r: CheckRow) => (r.form === 'evolved' ? settingNumber('w_hatchets_burst_share_evolved') : 0);
const radius = settingNumber('w_hatchets_radius_L');
const range = settingNumber('w_hatchets_range_L');

it('keeps the centre hatchet on its launch form through contact when Collect grants Wildfire Volley', () => {
  const base = rows.at(-2)!;
  const fx = weaponFixture(ID, base.rank);
  const { state, ctx } = fx;
  state.build.relics = [{ item: 'relic_quiver', rank: 1, form: 'base', since: 0, own: {} }];
  weapons.rebuild(state, ctx);
  const target = at(fx, 0, range * 2 / 3);
  const centre = () => state.shapes.find(s => s.weapon === ID && s.shape.kind === 'capsule' && s.shape.y0 === s.shape.y1);
  runWhile(fx, () => !centre());
  const { id, from } = centre()!;
  weapons.applyRecipe(state, ctx, weapons.readyRecipes(state, ctx)[0]!);
  expect(fx.slot.form).toBe('evolved');
  runWhile(fx, () => !fx.hits.length);
  expect(centre()).toMatchObject({ id, from, form: 'base' });
  expect(fx.hits).toMatchObject([{ enemyId: target.id, amount: damage(base) }]);
});

/** The angle of hatchet `i` of a row's volley from the facing, to the knight's left, in degrees. */
const angleOf = (r: CheckRow, i: number) => (count(r) > 1 ? fanDeg(r) / 2 - (i * fanDeg(r)) / (count(r) - 1) : 0);

/** A still foe at a bearing from the facing (degrees, to the left) and a distance. */
function at(fx: WeaponFixture, deg: number, d: number) {
  const a = facingAngle(fx.state) + LEFT * deg * DEG;
  return still(fx, cos(a) * d, sin(a) * d);
}

/** One volley's whole flight: the wind-up, the range at the hatchets' speed, and a tick for the end. */
const flight = (fx: WeaponFixture) =>
  fx.ctx.ticks(settingNumber('w_hatchets_windup_s')) + fx.ctx.ticks(range / settingNumber('w_hatchets_speed_L_s')) + 1;

const blows = (fx: WeaponFixture) => fx.hits.filter((h) => h.kind !== 'status');

/**
 * `n` bodies on the line of the row's first hatchet, nearest first, each further out than the next
 * hatchet's width reaches across (two hatchets' lines part by the fan's spacing) and inside the range.
 */
function lineOf(fx: WeaponFixture, r: CheckRow, n: number) {
  const spacing = (fanDeg(r) / (count(r) - 1)) * DEG;
  const clear = (radius + radius) / sin(spacing);
  expect(clear).toBeLessThan(range);
  return Array.from({ length: n }, (_, i) => at(fx, angleOf(r, 0), clear + (i * (range - clear)) / n));
}

/**
 * The width of one target in the check's model, in degrees (check_weapons.py l.185: of n hatchets across
 * the fan, n x width / (fan + width) hit one target). Read from the check's own line.
 */
function modelWidthDeg(): number {
  const m = /h1 = max\(1\.0, x\["n"\] \* ([0-9.]+) \/ \(x\["fan"\] \+ ([0-9.]+)\)\)/.exec(readPlan('model/check_weapons.py'));
  if (!m || m[1] !== m[2]) throw new Error('check_weapons.py: the line of the hatchets on one target is not as it was read');
  return Number(m[1]);
}

/** The distance at which a body with no size of its own is as wide to a hatchet as the model's target. */
const modelDistance = () => radius / sin((modelWidthDeg() * DEG) / 2);

/**
 * The model's one target stands anywhere across the fan and its own width (check_weapons.py l.185). The
 * mean of a volley's blows over that span, bearing by bearing, a blow a second; then the Burn a hit body
 * carries, a second.
 */
function oneTarget(r: CheckRow): number {
  const span = fanDeg(r) + modelWidthDeg();
  const slices = Math.round(span) * count(r);
  let sum = 0;
  for (let i = 0; i < slices; i++) {
    const fx = weaponFixture(ID, r.rank, r.form);
    at(fx, span / 2 - ((i + 1 / 2) * span) / slices, modelDistance());
    run(fx, flight(fx));
    for (const h of blows(fx)) sum += h.amount;
  }
  return sum / slices / cooldown(r) + burnASecond(r);
}

/** The Burn a second on a body that a hatchet of every volley hits. */
function burnASecond(r: CheckRow): number {
  const fx = weaponFixture(ID, r.rank, r.form);
  at(fx, angleOf(r, 0), modelDistance());
  const span = fx.ctx.ticks(cooldown(r)) * fx.ctx.ticks(settingNumber('status_dot_tick_s'));
  run(fx, span);
  const from = fx.hits.length;
  run(fx, span);
  let sum = 0;
  for (const h of fx.hits.slice(from)) if (h.kind === 'status') sum += h.amount;
  return sum / (span / fx.ctx.ticks(1));
}

describe('the Cinder Hatchets against the plan\'s check (check_weapons.py)', () => {
  it('the check holds its five ranks and its evolved row', () => {
    expect(rows.length).toBe(settingNumber('rank_cap') + 1);
    expect(evolved.form).toBe('evolved');
  });

  for (const r of rows) {
    it(`${r.label}: one target anywhere across the fan takes the One target column, ${r.one}`, () => {
      expect(Math.abs(oneTarget(r) - r.one) / r.one).toBeLessThanOrEqual(checkTolerance());
    });

    it(`${r.label}: the Crowd column, ${r.crowd}, stands under what a volley can deal: its count, each through its pierce`, () => {
      const ceiling = (count(r) * (1 + pierce(r)) * damage(r) * (1 + burstShare(r))) / cooldown(r);
      expect(r.crowd).toBeLessThan(ceiling);
    });
  }

  it('Rank 1: a still target dead ahead takes the One target column to its last digit', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, modelDistance() * forward(fx).x, 0);
    expect(Math.abs(settled(fx, cooldown(r)) - r.one)).toBeLessThanOrEqual(r.unit);
  });
});

describe('the Cinder Hatchets: the fan, the flight, pierce, Burn', () => {
  for (const r of rows) {
    it(`${r.label}: the row's hatchets leave at the wind-up's end, spread evenly across the fan centred on the facing`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // A body on every hatchet's line, far enough out that no other hatchet's width reaches it.
      const foes = Array.from({ length: count(r) }, (_, i) => at(fx, angleOf(r, i), range - radius));
      // Bodies between the lines, and outside both edges by one spacing: no hatchet flies there.
      const spacing = fanDeg(r) / Math.max(1, count(r) - 1);
      const missed = [at(fx, fanDeg(r) / 2 + spacing, range - radius), at(fx, -(fanDeg(r) / 2 + spacing), range - radius)];
      for (let i = 0; i + 1 < count(r); i++) missed.push(at(fx, (angleOf(r, i) + angleOf(r, i + 1)) / 2, range - radius));
      run(fx, fx.ctx.ticks(settingNumber('w_hatchets_windup_s')));
      expect(fx.hits.length).toBe(0);
      expect((fx.slot.own['hatchets'] as unknown[]).length).toBe(0);
      run(fx, 1);
      expect((fx.slot.own['hatchets'] as unknown[]).length).toBe(count(r));
      run(fx, flight(fx));
      const struck = blows(fx).filter((h) => h.amount === damage(r)).map((h) => h.enemyId).sort((a, b) => a - b);
      expect(struck).toEqual(foes.map((e) => e.id).sort((a, b) => a - b));
      // No hatchet meets them (the evolved burst of a hatchet beside may reach one: that is no hatchet's hit).
      for (const e of missed) expect(fx.hits.some((h) => h.enemyId === e.id && h.amount === damage(r))).toBe(false);
      expect(fx.slot.own['hatchets']).toEqual([]);
    });

    it(`${r.label}: a hatchet passes through its pierce count of bodies, hits one more and stops; none flies past its range`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const n = 1 + pierce(r);
      const line = lineOf(fx, r, n + 1);
      const out = at(fx, angleOf(r, count(r) - 1), range + radius + radius);
      run(fx, flight(fx));
      const own = blows(fx).filter((h) => h.amount === damage(r));
      expect(own.map((h) => h.enemyId)).toEqual(line.slice(0, n).map((e) => e.id));
      expect(fx.hits.some((h) => h.enemyId === line[n]!.id && h.amount === damage(r))).toBe(false);
      expect(fx.hits.some((h) => h.enemyId === out.id)).toBe(false);
    });

    it(`${r.label}: a hit ${burns(r) ? 'lays Burn' : 'lays no Burn'}`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const foe = at(fx, angleOf(r, 0), range / 2);
      run(fx, flight(fx));
      expect(foe.status['burning'] === true).toBe(burns(r));
    });
  }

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

  it('Area scales the hatchet and not its range', () => {
    const r = rows[0]!;
    const area = settingNumber('area_mult_cap');
    const struck = (mult: number): number[] => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = mult;
      // Beside the middle hatchet's line, past its authored width and inside its width at the cap of Area.
      const beside = still(fx, (range / 2) * forward(fx).x, (radius + radius * area) / 2);
      // Dead ahead, past the range by more than the hatchet's width at the cap of Area.
      still(fx, (range + radius * area + radius) * forward(fx).x, 0);
      run(fx, flight(fx));
      expect(fx.hits.every((h) => h.enemyId === beside.id)).toBe(true);
      return fx.hits.map((h) => h.enemyId);
    };
    expect(area).toBeGreaterThan(1);
    expect(struck(1).length).toBe(0);
    expect(struck(area).length).toBe(1);
  });
});

describe('the Cinder Hatchets: Wildfire Volley\'s burst', () => {
  const r = evolved;
  const share = settingNumber('w_hatchets_burst_share_evolved');
  const reach = settingNumber('w_hatchets_burst_radius_L_evolved');

  it('a hatchet that has hit bursts as it ends, at its last hit: every body in the burst\'s radius takes the row\'s share', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const [first, last] = lineOf(fx, r, 1 + pierce(r)) as [Enemy, Enemy];
    // Beside the last body, on the fan's outer side: off the hatchet's line, inside the burst.
    const out = dist(last.pos, fx.state.rider.pos);
    const beside = at(fx, angleOf(r, 0) + asin((radius + reach) / 2 / out) / DEG, out);
    run(fx, flight(fx));
    const burst = blows(fx).filter((h) => h.amount !== damage(r));
    expect(burst.map((h) => h.enemyId).sort((x, y) => x - y)).toEqual([last.id, beside.id].sort((x, y) => x - y));
    for (const h of burst) expect(h.amount).toBeCloseTo(damage(r) * share);
    for (const h of burst) expect(h.kind).toBe('area');
    expect(blows(fx).some((h) => h.enemyId === first.id && h.amount !== damage(r))).toBe(false);
    expect(beside.status['burning']).toBe(true);
  });

  it('a hatchet that flies on past a lone body bursts on that body when its range ends', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    const foe = at(fx, angleOf(r, 0), range / 2);
    run(fx, flight(fx));
    const all = blows(fx);
    expect(all.map((h) => h.enemyId)).toEqual([foe.id, foe.id]);
    expect(all[0]!.amount).toBe(damage(r));
    expect(all[1]!.amount).toBeCloseTo(damage(r) * share);
    expect(all[1]!.tick).toBeGreaterThan(all[0]!.tick);
  });

  it('a hatchet that hit nothing bursts nowhere; the rows below the evolved burst never', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    still(fx, -range / 2 * forward(fx).x, 0);
    run(fx, flight(fx));
    expect(fx.hits.length).toBe(0);
    // A body out of a burst's reach is no witness of it (row O3799): the ride's own word is asked. A burst is told
    // as the beat `burst` where it goes off (src/sim/weapons/cinder_hatchets.ts, `burst`): the volley is told, no burst.
    const said = fx.ctx.takeEvents().flatMap((e) => (e.type === 'weaponFired' && e.weapon === ID ? [e.beat] : []));
    expect(said.length).toBeGreaterThan(0);
    expect(said).not.toContain('burst');
    const base = rows.at(-1 - 1)!;
    const plain = weaponFixture(ID, base.rank, base.form);
    at(plain, angleOf(base, 0), range / 2);
    run(plain, flight(plain));
    expect(blows(plain).length).toBe(1);
  });
});

describe('the Cinder Hatchets: Quiver and Fletching', () => {
  const r = rows[0]!;
  const cap = settingNumber('rank_cap');

  function relics(fx: WeaponFixture, items: string[]): void {
    fx.state.build.relics = items.map((item) => ({ item, rank: cap, form: 'base' as const, since: 0, own: {} }));
    weapons.rebuild(fx.state, fx.ctx);
    fx.state.build.derived.critChancePct = 0;
  }

  it('Quiver adds hatchets outside the fan\'s edges at the fan\'s spacing, at its share of the hit', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    relics(fx, ['relic_quiver']);
    const extra = fx.state.build.derived.extraCount;
    expect(extra).toBeGreaterThan(0);
    const spacing = fanDeg(r) / Math.max(1, count(r) - 1);
    const outside = Array.from({ length: extra }, (_, i) => at(fx, (i % 2 === 0 ? 1 : -1) * (fanDeg(r) / 2 + (Math.floor(i / 2) + 1) * spacing), range - radius));
    run(fx, flight(fx));
    const share = settingNumbers('quiver_extra_hit_share')[cap - 1]! / 100;
    expect(fx.hits.map((h) => h.enemyId).sort((a, b) => a - b)).toEqual(outside.map((e) => e.id).sort((a, b) => a - b));
    for (const h of fx.hits) expect(h.amount).toBeCloseTo(damage(r) * share);
  });

  // THE CAP OF THE QUIVER'S HITS ON ONE FOE (game-plan/BALANCE-build.md l.24: "On a single target,
  // `quiver_extra_same_target_cap` = 1 Quiver hit per weapon cycle, in spawn order; unused extras can still hit
  // other enemies"; cinder_hatchets.ts, the pairs of volley and foe). The lead's order of Dec 7, 2026, 3:58 PM
  // MT: "build the test of the cap of the Cinder Hatchets (two hatchets on one body), red first by the cap line
  // cut". Before it no test held the cap for this weapon: the test above lays one body for each extra hatchet.
  // THE BED: Quiver's extras of one side fly next to each other, the fan's spacing apart. One body more of them
  // than the cap meet, laid between the first and the last of those on a line through the knight, so near him
  // that each of them holds it and no other hatchet of the volley does; and a lone body far out on the line of
  // the last of them, which that hatchet alone meets.
  /** One bed and one volley take a moment of the machine, not of the game: this test's own time limit, in milliseconds. */
  const CAP_BED_MS = 60_000;
  it('Quiver\'s cap on one foe: a body more extra hatchets of one volley meet than quiver_extra_same_target_cap takes the cap of them, and the hatchet that passes it by still strikes a body it alone meets', { timeout: CAP_BED_MS }, () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    relics(fx, ['relic_quiver']);
    const extra = fx.state.build.derived.extraCount;
    const quiverCap = settingNumber('quiver_extra_same_target_cap');
    const spacing = fanDeg(r) / Math.max(1, count(r) - 1);
    /** The bearing of Quiver's extra hatchet `i`, as the test above lays its bodies. */
    const extraDeg = (i: number) => (i % 2 === 0 ? 1 : -1) * (fanDeg(r) / 2 + (Math.floor(i / 2) + 1) * spacing);
    const volley = [
      ...Array.from({ length: count(r) }, (_, i) => ({ deg: angleOf(r, i), extra: false })),
      ...Array.from({ length: extra }, (_, i) => ({ deg: extraDeg(i), extra: true })),
    ];
    // The extras of the left side, in the order thrown; the first of them, one more than the cap, meet the body.
    const left = volley.filter((h) => h.extra && h.deg > 0);
    expect(left.length, 'extra hatchets of one side').toBeGreaterThan(quiverCap);
    const meet = left.slice(0, quiverCap + 1);
    const from = meet[0]!.deg;
    const to = meet.at(-1)!.deg;
    const bearing = (from + to) / [from, to].length;
    const near = radius / sin((to - from) * DEG);
    const body = at(fx, bearing, near);
    const lone = at(fx, to, range - radius);
    /** How far a body at a bearing and a distance stands from a hatchet's line. */
    const off = (deg: number, d: number, h: { deg: number }) => d * sin(Math.abs(deg - h.deg) * DEG);
    // The bed's own check: the hatchets that hold each body, by the weapon's own rule (frame.ts, inCapsule).
    expect(volley.filter((h) => off(bearing, near, h) <= radius + body.hurtRadius)).toEqual(meet);
    expect(volley.filter((h) => off(to, range - radius, h) <= radius + lone.hurtRadius)).toEqual([meet.at(-1)!]);
    run(fx, flight(fx));
    const share = settingNumbers('quiver_extra_hit_share')[cap - 1]! / 100;
    const took = (e: Enemy) => blows(fx).filter((h) => h.enemyId === e.id);
    // The body: the cap of the Quiver's hits and no more, though one more extra hatchet flew through it.
    expect(took(body).length).toBe(quiverCap);
    for (const h of took(body)) expect(h.amount).toBeCloseTo(damage(r) * share);
    // The lone body: the hit of the hatchet that passed the first body by.
    expect(took(lone).length).toBe(1);
    for (const h of took(lone)) expect(h.amount).toBeCloseTo(damage(r) * share);
  });

  it('Fletching adds pierce and speed', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    relics(fx, ['relic_fletching']);
    const extraPierce = (settingColumns('relic_fletching')[`Rank ${cap}`] as number[])[1]!;
    expect(fx.state.build.derived.extraPierce).toBe(extraPierce);
    expect(fx.state.build.derived.flightSpeedMult).toBeGreaterThan(1);
    const n = 1 + pierce(r) + extraPierce;
    const line = lineOf(fx, r, n + 1);
    run(fx, flight(fx));
    expect(blows(fx).map((h) => h.enemyId)).toEqual(line.slice(0, n).map((e) => e.id));
    // The faster flight: the furthest body is hit sooner than the row's speed would bring a hatchet to it.
    const slow = fx.ctx.ticks(settingNumber('w_hatchets_windup_s')) + fx.ctx.ticks(dist(line[n - 1]!.pos, fx.state.rider.pos) / settingNumber('w_hatchets_speed_L_s'));
    expect(blows(fx).at(-1)!.tick).toBeLessThan(slow);
  });
});
