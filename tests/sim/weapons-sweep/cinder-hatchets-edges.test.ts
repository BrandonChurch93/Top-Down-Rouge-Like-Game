// THE EDGES OF THE CINDER HATCHETS THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the
// sweep goes on, four weapon files a lot; the weapons' builder's word of 10:42 PM: cinder_hatchets.ts, the
// first of his spares; "a sweep is a second look" beside his own clauses file).
//
// HOW THEY WERE FOUND: 40 small changes of src/sim/weapons/cinder_hatchets.ts, drawn by the seed 20261210
// from the 58 places where one sign may be turned, each ridden alone against 109 files of tests/sim/weapons
// (every file that rides no long loop bed, iron_snares_ring.test.ts and stormward_snares_ring.test.ts). A
// change that stood is held here by a clause that is red on the change and green on the rule as it stands.
// Each clause names its place (the line of cinder_hatchets.ts at main caf5e0f3) and the sign that stood.
//
// NAMED AS READ, no clause:
//  - l.42, l.43 and l.44, `own > 1` turned to `>= 1`: the edge is a row of ONE hatchet, and no row holds one
//    (w_hatchets_count: the first clause below holds it as its premise).
//  - l.102, `row(f, 'pierce') + f.d.extraPierce > 0` turned to `>= 0`: every row holds a pierce of one and a
//    build adds none below nought, so the sum is never nought (the same premise clause).
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';
import { builtMost } from '../weapons/most_build';
import type { Most } from '../weapons/most_build';

const ID = 'cinder_hatchets';
const rows = checkRows(ID);
const range = settingNumber('w_hatchets_range_L');
const windup = settingNumber('w_hatchets_windup_s');
const anim = settingNumber('w_hatchets_anim_s');
const count = (r: CheckRow): number => rowSetting('w_hatchets_count', r);
const fanDeg = (r: CheckRow): number => rowSetting('w_hatchets_fan_deg', r);
const cooldown = (r: CheckRow): number => rowSetting('w_hatchets_cooldown_s', r);
const half = (n: number): number => n / [n, n].length;
/** The ticks this file leaves between a volley's start and the hit it watches for. The test's own count. */
const SPARE = [ID, ID].length;

/** A build as the builder's clauses lay it (cinder_hatchets_clauses.test.ts, `built`): the most of a stat, and a relic at its last rank. */
function built(r: CheckRow, most: Most[], relic: string): WeaponFixture {
  const fx = builtMost(ID, r, ...most);
  fx.state.build.relics.push({ item: relic, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = [].length;
  fx.state.build.mutation = {};
  return fx;
}
/** A place `along` L from the knight, `deg` degrees from his facing to his left. */
function place(fx: WeaponFixture, deg: number, along: number): Vec {
  const a = facingAngle(fx.state) + LEFT * deg * DEG;
  const at = fx.state.rider.pos;
  return { x: at.x + cos(a) * along, y: at.y + sin(a) * along };
}
/** The angle of the row's own hatchet `i` and of Quiver's extra `i`, in degrees to the knight's left (BALANCE-build.md l.24). */
const spacing = (r: CheckRow): number => fanDeg(r) / (count(r) - 1);
const ownDeg = (r: CheckRow, i: number): number => half(fanDeg(r)) - i * spacing(r);
const extraDeg = (r: CheckRow, i: number): number => (i % [i, i].length === [].length ? 1 : -1) * (half(fanDeg(r)) + (Math.floor(half(i)) + 1) * spacing(r));
const direct = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id && h.kind === 'direct');
/** The hatchets in flight on this tick, as the scene is shown them. */
const flying = (fx: WeaponFixture) => fx.state.shapes.filter((s) => s.weapon === ID && s.shape.kind === 'capsule');

describe('the premise of the changes named as read', () => {
  it('every row holds more hatchets than one and a pierce of one or more', () => {
    for (const r of rows) {
      expect(count(r)).toBeGreaterThan(1);
      expect(rowSetting('w_hatchets_pierce', r)).toBeGreaterThan([].length);
    }
  });
});

describe('the wind-up of a volley that is hurried (cinder_hatchets.ts, `tick`, l.94)', () => {
  it.each(rows)('l.94, `num(\'w_hatchets_windup_s\') * scale` turned to `/`, $label: at the shortest cooldown the hatchets leave when the shrunk wind-up ends', (r) => {
    const fx = weaponFixture(ID, r.rank, r.form);
    // PICK of this file: a rate no build reaches, laid by hand, so the period is the game's shortest cooldown.
    const periodS = settingNumber('cooldown_min_s');
    fx.state.build.derived.attackRateMult = cooldown(r) / periodS;
    const scale = periodS / anim;
    expect(scale).toBeLessThan(1);
    const wind = fx.ctx.ticks(windup * scale);
    // The premise: the shrunk wind-up ends inside the period, the wind-up laid over the scale does not.
    expect(wind).toBeLessThan(fx.ctx.ticks(periodS));
    expect(fx.ctx.ticks(windup / scale)).toBeGreaterThanOrEqual(fx.ctx.ticks(periodS));
    run(fx, wind);
    expect(flying(fx)).toEqual([]);
    run(fx, 1);
    expect(flying(fx).map((s) => s.from)).toEqual(Array.from({ length: count(r) }, () => wind));
  });
});

describe('the word a guard reads under Fletching (cinder_hatchets.ts, `tick`, l.102)', () => {
  it.each(rows)('l.102, `row(f, \'pierce\') + f.d.extraPierce` turned to `-`, $label: with Fletching at its last rank a hatchet\'s hit still says it pierces', (r) => {
    const fx = built(r, [], 'relic_fletching');
    // The premise: Fletching gives no less pierce than the row's own, so their difference is not above nought.
    expect(fx.state.build.derived.extraPierce).toBeGreaterThanOrEqual(rowSetting('w_hatchets_pierce', r));
    // Far enough out that the hatchet beside it flies clear of the foe.
    const at = place(fx, ownDeg(r, [].length), range - half(half(range)));
    const foe = still(fx, at.x - fx.state.rider.pos.x, at.y - fx.state.rider.pos.y);
    run(fx, fx.ctx.ticks(cooldown(r)));
    const hits = direct(fx, foe);
    expect(hits.length).toBe(1);
    expect(hits.map((h) => h.pierces)).toEqual([true]);
  });
});

describe('Quiver\'s cap on one foe in one volley, over the start of the next (cinder_hatchets.ts, `tick`, l.99)', () => {
  /** The bed of a row under the most Attack speed a build holds and the Quiver at its last rank, with its times. */
  function bed(r: CheckRow) {
    const fx = built(r, ['speed'], 'relic_quiver');
    const d = fx.state.build.derived;
    const gap = fx.ctx.ticks(Math.max(settingNumber('cooldown_min_s'), cooldown(r) / d.attackRateMult));
    const step = settingNumber('w_hatchets_speed_L_s') * d.flightSpeedMult * stepSeconds();
    return { fx, gap, step, wind: fx.ctx.ticks(windup), air: Math.ceil(range / step) };
  }
  /** The rows whose volley is still in the air, with ticks to spare, when the next one starts. */
  const OVER = rows.filter((r) => { const b = bed(r); return b.gap + SPARE + SPARE < b.wind + b.air; });

  it('the data reaches the case: under the most Attack speed a build holds, on some row a volley still flies when the next starts; and the Quiver adds two hatchets or more, at a share of their own', () => {
    expect(OVER.length).toBeGreaterThan([].length);
    for (const r of OVER) {
      const d = bed(r).fx.state.build.derived;
      expect(d.extraCount).toBeGreaterThan(1);
      expect(d.more['quiverHitShare']).toBeLessThan(1);
      expect(settingNumber('quiver_extra_same_target_cap')).toBe(1);
    }
  });

  it.each(OVER)('l.99, `q[0] >= ownNumber(f.own, \'attackNo\', 0) - 1` turned to `>`, $label: a foe one of Quiver\'s hatchets has hit takes no hit of another of the same volley, though the next volley has started before that one reaches it', (r) => {
    // Where the first of Quiver's hatchets meets a foe early (far enough out that the row's own hatchet beside it flies clear), and where the second meets one after the next volley's start.
    const early = (b: ReturnType<typeof bed>): Vec => place(b.fx, extraDeg(r, [].length), half(range));
    const late = (b: ReturnType<typeof bed>): Vec => place(b.fx, extraDeg(r, 1), (b.gap + SPARE - b.wind) * b.step);
    const lay = (b: ReturnType<typeof bed>, p: Vec): Enemy => still(b.fx, p.x - b.fx.state.rider.pos.x, p.y - b.fx.state.rider.pos.y);
    const watch = (b: ReturnType<typeof bed>): number => b.gap + SPARE + SPARE;

    // The premise, on a bed of its own: a foe that waits at the late place takes the second hatchet's hit, at
    // Quiver's share, after the next volley's start and before a hatchet of that volley has left.
    const first = bed(r);
    expect((first.gap + SPARE - first.wind) * first.step).toBeLessThan(range);
    const waits = lay(first, late(first));
    run(first.fx, watch(first));
    expect(watch(first)).toBeLessThanOrEqual(first.gap + first.wind);
    const taken = direct(first.fx, waits);
    expect(taken.length).toBe(1);
    expect(taken[0]!.tick).toBeGreaterThanOrEqual(first.gap);
    const share = taken[0]!.amount;
    expect(share).toBeCloseTo(rowSetting('w_hatchets_damage', r) * first.fx.state.build.derived.more['quiverHitShare']!);

    // The clause: the foe takes the first of Quiver's hatchets early, then stands at the late place.
    const b = bed(r);
    const foe = lay(b, early(b));
    run(b.fx, b.gap - SPARE);
    expect(direct(b.fx, foe).map((h) => h.amount)).toEqual([share]);
    foe.pos = late(b);
    run(b.fx, watch(b) - (b.gap - SPARE));
    expect(b.fx.slot.own['attackNo']).toBe([b, b].length);
    expect(direct(b.fx, foe).map((h) => h.amount)).toEqual([share]);
  });
});
