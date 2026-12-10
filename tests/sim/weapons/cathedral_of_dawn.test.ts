// C3 of work/PHASE-2-MAP.md, 3.1, for the fusion Cathedral of Dawn (game-plan/BALANCE-weapons.md l.1056 to
// l.1070, l.1126 to l.1132): the `One target` and `Crowd` columns of the plan's check; the smoke's tick, the
// star's flash and its beams, Smite on every hit, Area and the Ray's cap, attack speed. Every expected
// number is read from the data, computed from settings, or read from the plan's check.
//
// The check's two columns are the model's own counts, not one crowd a run can stand up: One target is the
// smoke and a share of the flashes (beam_lone_share), Crowd is a part-count of foes in the smoke (H) and a
// part-count of foes a beam (check_weapons.py, "Cathedral of Dawn"). The tests run the whole cases either
// side of each count and read the column between them, with the model's own counts read from its lines.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT } from '../../../src/sim/weapons/frame';
import { checkTolerance, forward, fusionRow, readPlan, run, settled, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

const ID = 'cathedral_of_dawn';
const r = fusionRow(ID);
const smokeDamage = settingNumber('f_cathedral_smoke_damage');
const tickS = settingNumber('f_cathedral_tick_s');
const smokeRadius = settingNumber('f_cathedral_smoke_radius_L');
const beams = settingNumber('f_cathedral_beams');
const length = settingNumber('f_cathedral_beam_length_L');
const beamDamage = settingNumber('f_cathedral_beam_damage');
const flashS = settingNumber('f_cathedral_beam_cooldown_s');
const width = settingNumber('f_cathedral_beam_width_L');
const step = settingNumber('f_cathedral_beam_step_deg') * DEG;
const smite = 1 + settingNumber('status_smite_bonus');

const fixture = () => weaponFixture(ID, r.rank, r.form);
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const flash = (fx: WeaponFixture) => fx.ctx.ticks(flashS);
const smokeTick = (fx: WeaponFixture) => fx.ctx.ticks(tickS);
/**
 * Where a body stands `far` L ahead of the knight on his way forward (helper.ts, `forward`: the direction last
 * ridden, to the right at a run's start; GAME-PLAN-systems.md l.92) and `side` L across it: an offset from him.
 * The side his picture shows (rider.facing) is not read: no weapon reads it.
 */
const off = (fx: WeaponFixture, far: number, side = 0): [number, number] => {
  const way = forward(fx);
  return [way.x * far - way.y * side, way.y * far + way.x * side];
};

/** A still body `away` from the knight on the star's beam `b` (0 the facing), `turn` radians further to his left. */
function onBeam(fx: WeaponFixture, b: number, away: number, turn = 0, form: Enemy['form'] = 'regular'): Enemy {
  const a = facingAngle(fx.state) + LEFT * (b * step + turn);
  return still(fx, cos(a) * away, sin(a) * away, form);
}
/** A still body half way between beam `b` and the next. */
const between = (fx: WeaponFixture, b: number, away: number, form: Enemy['form'] = 'regular') => onBeam(fx, b, away, step / 2, form);
/** How far inside the smoke a body between two beams stands clear of both: past the place the beams' edges part. */
const clearInSmoke = smokeRadius - width;
/** A place on a beam outside the smoke: part `i` of `n` of the way from the smoke's edge to the beam's end. */
const outside = (i: number, n: number) => smokeRadius + ((length - smokeRadius) * i) / (n + 1);

/** A number of the model's own lines for this fusion: an assumption of the check, UNKNOWN until play. */
function modelNumber(pattern: RegExp): number {
  const m = pattern.exec(readPlan('model/check_weapons.py'));
  if (!m) throw new Error(`check_weapons.py: Cathedral of Dawn has no ${pattern}`);
  return Number(m[1]);
}

/** `inSmoke` foes in the smoke between the beams, and `aBeam` foes on each beam outside the smoke. */
function measure(inSmoke: number, aBeam: number): number {
  const fx = fixture();
  if (inSmoke > beams) throw new Error('more foes than gaps between the beams');
  for (let b = 0; b < inSmoke; b++) between(fx, b, clearInSmoke);
  for (let b = 0; b < beams; b++) for (let i = 1; i <= aBeam; i++) onBeam(fx, b, outside(i, aBeam));
  return settled(fx, flashS);
}

describe('Cathedral of Dawn against the plan\'s check (check_weapons.py)', () => {
  it('a foe between two beams in the smoke stands clear of both', () => {
    expect(clearInSmoke * sin(step / 2)).toBeGreaterThan(width / 2);
    expect(clearInSmoke).toBeLessThan(smokeRadius);
  });

  it(`a still target takes the One target column, ${r.one}: the smoke, and the model's share of the flashes`, () => {
    const share = modelNumber(/"Cathedral of Dawn": \(\([^)]*\),\s*dict\([^)]*beam_lone_share=([0-9.]+)/);
    // A lone foe in the smoke clear of the beams, and one in the smoke on the facing's beam.
    const off = measure(1, 0);
    const lone = fixture();
    onBeam(lone, 0, clearInSmoke);
    const on = settled(lone, flashS);
    expect(off).toBeCloseTo(smokeDamage / tickS);
    expect(on).toBeCloseTo(smokeDamage / tickS + beamDamage / flashS);
    expect(Math.abs(off + (on - off) * share - r.one)).toBeLessThanOrEqual(r.unit);
  });

  it(`a crowd takes the Crowd column, ${r.crowd}: the model's count of foes in the smoke and of foes a beam`, () => {
    const H = modelNumber(/H = (\d+) \* \(x\["rs"\] \/ [0-9.]+\) \*\* 2\n\s+beam = /) * (smokeRadius / modelNumber(/H = \d+ \* \(x\["rs"\] \/ ([0-9.]+)\) \*\* 2\n\s+beam = /)) * (smokeRadius / modelNumber(/H = \d+ \* \(x\["rs"\] \/ ([0-9.]+)\) \*\* 2\n\s+beam = /));
    const aBeam = modelNumber(/crowd = smoke \* H \+ beam \* x\["beams"\] \* ([0-9.]+)/);
    const low = Math.floor(H);
    const few = Math.floor(aBeam);
    const base = measure(low, few);
    const read = base + (measure(low + 1, few) - base) * (H - low) + (measure(low, few + 1) - base) * (aBeam - few);
    expect(Math.abs(read - r.crowd) / r.crowd).toBeLessThanOrEqual(checkTolerance());
  });
});

describe('Cathedral of Dawn: the smoke', () => {
  it('ticks from the first tick and every row\'s tick after, on each foe inside the circle and none outside it, in id order, as an area hit', () => {
    const fx = fixture();
    const inside = [between(fx, 0, clearInSmoke), between(fx, 1, clearInSmoke)];
    const out = between(fx, 1 + 1, smokeRadius + width);
    const ticks = 1 + 1 + 1;
    run(fx, (ticks - 1) * smokeTick(fx) + 1);
    expect(fx.hits.length).toBe(inside.length * ticks);
    fx.hits.forEach((h, i) => {
      expect(h.enemyId).toBe(inside[i % inside.length]!.id);
      expect(h.tick).toBe(Math.floor(i / inside.length) * smokeTick(fx));
      expect(h.amount).toBe(smokeDamage);
      expect(h.kind).toBe('area');
    });
    expect(of(fx, out).length).toBe(0);
  });

  it('the smoke goes with the knight', () => {
    const fx = fixture();
    const foe = between(fx, 0, clearInSmoke);
    run(fx, 1);
    expect(of(fx, foe).length).toBe(1);
    fx.state.rider.pos.x += length + length;
    run(fx, smokeTick(fx));
    expect(of(fx, foe).length).toBe(1);
  });
});

describe('Cathedral of Dawn: the star', () => {
  it('flashes on the first tick and every row\'s cooldown after: the row\'s damage, a direct hit, on a foe on each beam, the first beam on the facing; none between the beams, none past their length', () => {
    const fx = fixture();
    const on = Array.from({ length: beams }, (_, b) => onBeam(fx, b, outside(1, 1)));
    const off = Array.from({ length: beams }, (_, b) => between(fx, b, outside(1, 1)));
    const past = onBeam(fx, 0, length + width);
    // The first beam is on the facing: its foe stands straight ahead of the knight.
    const way = forward(fx);
    const to = { x: on[0]!.pos.x - fx.state.rider.pos.x, y: on[0]!.pos.y - fx.state.rider.pos.y };
    expect(to.x * way.y - to.y * way.x).toBeCloseTo(0);
    expect(Math.sign(to.x * way.x + to.y * way.y)).toBe(1);
    const flashes = 1 + 1;
    run(fx, (flashes - 1) * flash(fx) + 1);
    for (const e of on) {
      const mine = of(fx, e);
      expect(mine.map((h) => h.tick)).toEqual(Array.from({ length: flashes }, (_, i) => i * flash(fx)));
      for (const h of mine) {
        expect(h.amount).toBe(beamDamage);
        expect(h.kind).toBe('direct');
      }
    }
    for (const e of [...off, past]) expect(of(fx, e).length).toBe(0);
  });

  it('a beam is the row\'s width: a foe inside half of it to a side is crossed, one past it is not', () => {
    const fx = fixture();
    const away = outside(1, 1);
    const inside = still(fx, ...off(fx, away, width / (1 + 1 + 1)));
    const beside = still(fx, ...off(fx, away, -width));
    run(fx, 1);
    expect(of(fx, inside).length).toBe(1);
    expect(of(fx, beside).length).toBe(0);
  });

  it('a foe two beams cross, near the knight where they meet, is hit once a flash', () => {
    const fx = fixture();
    const near = between(fx, 0, width / 2);
    // Inside both beams' half widths.
    expect((width / 2) * sin(step / 2)).toBeLessThan(width / 2);
    run(fx, 1);
    expect(of(fx, near).filter((h) => h.kind === 'direct').length).toBe(1);
    expect(of(fx, near).filter((h) => h.kind === 'area').length).toBe(1);
  });

  it('the star is cut as the flash starts and does not linger: a foe that comes onto a beam after the flash waits for the next', () => {
    const fx = fixture();
    const foe = between(fx, 0, outside(1, 1));
    run(fx, 1);
    const a = facingAngle(fx.state);
    foe.pos = { x: fx.state.rider.pos.x + cos(a) * outside(1, 1), y: fx.state.rider.pos.y + sin(a) * outside(1, 1) };
    run(fx, flash(fx) - 1);
    expect(of(fx, foe).length).toBe(0);
    run(fx, 1);
    expect(of(fx, foe).map((h) => h.tick)).toEqual([flash(fx)]);
  });
});

describe('Cathedral of Dawn: Smite on every hit (BALANCE-weapons.md l.1129)', () => {
  for (const form of ['elite', 'giant', 'boss'] as const) {
    it(`a ${form} takes the smoke's tick and the beam's flash with Smite; an ordinary foe takes neither with it`, () => {
      const fx = fixture();
      const bigInSmoke = between(fx, 0, clearInSmoke, form);
      const bigOnBeam = onBeam(fx, 1, outside(1, 1), 0, form);
      const small = onBeam(fx, 1 + 1, clearInSmoke);
      run(fx, 1);
      expect(of(fx, bigInSmoke).map((h) => h.amount)).toEqual([smokeDamage * smite]);
      expect(of(fx, bigOnBeam).map((h) => h.amount)).toEqual([beamDamage * smite]);
      expect(of(fx, small).map((h) => h.amount).sort((x, y) => x - y)).toEqual([smokeDamage, beamDamage].sort((x, y) => x - y));
    });
  }
});

describe('Cathedral of Dawn: the stats, the smoke as the Censer and the beams as the Saint\'s Ray (BALANCE-weapons.md l.1239)', () => {
  it('Area widens the smoke, and lengthens the beams never past w_ray_length_cap_L', () => {
    const cap = settingNumber('w_ray_length_cap_L');
    const area = settingNumber('area_mult_cap');
    expect(length * area).toBeGreaterThan(cap);
    const fx = fixture();
    fx.state.build.derived.areaMult = area;
    const inSmoke = between(fx, 0, (smokeRadius + smokeRadius * area) / 2);
    const inside = onBeam(fx, 1, (cap + length) / 2);
    const past = onBeam(fx, 1 + 1, cap + cap);
    run(fx, 1);
    expect(of(fx, inSmoke).map((h) => h.kind)).toEqual(['area']);
    expect(of(fx, inside).map((h) => h.kind)).toEqual(['direct']);
    expect(of(fx, past).length).toBe(0);
    // Without Area neither is reached.
    const plain = fixture();
    const a = between(plain, 0, (smokeRadius + smokeRadius * area) / 2);
    const b = onBeam(plain, 1, (cap + length) / 2);
    run(plain, 1);
    expect(of(plain, a).length + of(plain, b).length).toBe(0);
  });

  it('attack speed shortens the flash\'s cooldown and the smoke\'s tick, the tick never under cooldown_min_s', () => {
    const fx = fixture();
    // The attack speed upgrade at every rank: one rank of it shortens the smoke's tick by less than a whole tick.
    const rate = 1 + settingNumber('up_attack_speed') * settingNumber('rank_cap');
    fx.state.build.derived.attackRateMult = rate;
    const inSmoke = between(fx, 0, clearInSmoke);
    const onStar = onBeam(fx, 1, outside(1, 1));
    const shorter = fx.ctx.ticks(flashS / rate);
    expect(shorter).toBeLessThan(flash(fx));
    run(fx, shorter + 1);
    expect(of(fx, onStar).map((h) => h.tick)).toEqual([0, shorter]);
    // The floor of every cooldown (frame.ts, periodS).
    const held = fx.ctx.ticks(Math.max(settingNumber('cooldown_min_s'), tickS / rate));
    const ticks = of(fx, inSmoke).map((h) => h.tick);
    expect(ticks[1]! - ticks[0]!).toBe(held);
    expect(held).toBeLessThan(smokeTick(fx));
  });

  it('Projectile count, Duration, Projectile speed and pierce change nothing', () => {
    const place = (fx: WeaponFixture) => {
      between(fx, 0, clearInSmoke);
      onBeam(fx, 1, outside(1, 1));
    };
    const plain = fixture();
    place(plain);
    run(plain, flash(plain) + 1);
    const fx = fixture();
    place(fx);
    const d = fx.state.build.derived;
    d.extraCount += 1;
    d.extraPierce += 1;
    d.durationMult += 1;
    d.flightSpeedMult += 1;
    run(fx, flash(fx) + 1);
    expect(fx.hits.map((h) => [h.tick, h.enemyId, h.amount])).toEqual(plain.hits.map((h) => [h.tick, h.enemyId, h.amount]));
  });
});
