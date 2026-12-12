// THE EDGES OF SAINT'S RAY THAT NO FAST TEST HELD (the lead's wh32 of Dec 10, 2026, 8:51 PM MT: the sweep of
// small changes on the next four files the weapons' builder names; his word of 8:55 PM: saints_ray.ts).
//
// HOW THEY WERE FOUND: 40 small changes of src/sim/weapons/saints_ray.ts, drawn by the seed 20261210 from
// the 68 places where one sign may be turned, each ridden alone against 108 files of tests/sim/weapons
// (every file that rides no long loop bed, and iron_snares_ring.test.ts). A change that stood is held here
// by a clause that is red on the change and green on the rule as it stands. Each clause names its place
// (the line of saints_ray.ts at main caf5e0f3) and the sign that stood.
//
// NAMED AS READ, no clause: l.71 `facing + (b * TURN) / beams` turned to `-`, l.92 `cos(after + turn)`
// turned to `-` and l.93 `before + turn` turned to `-`: each lays a beam's turn the other way round, and
// with the one beam or the two of every row of the data (a turn of nought, or of half a circle) the other
// way round is the same line. A row of three beams would be moved by each.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { CLOCKWISE } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { TURN, facingAngle } from '../../../src/sim/weapons/frame';
import { inBeam } from '../../../src/sim/weapons/saints_ray';
import { checkRows, forward, rowSetting, run, still, weaponFixture } from '../weapons/helper';
import type { CheckRow, WeaponFixture } from '../weapons/helper';

const RAY = 'saints_ray';
const rows = checkRows(RAY);
const FIRST = rows[0]!;
const cooldown = (r: CheckRow): number => rowSetting('w_ray_cooldown_s', r);
const sweep = (r: CheckRow): number => rowSetting('w_ray_sweep_s', r);
const length = (r: CheckRow): number => rowSetting('w_ray_length_L', r);
const windup = settingNumber('w_ray_windup_s');
const half = (n: number): number => n / [n, n].length;
/** Half the beam's width: the strip's reach to each side of its middle line. */
const side = half(settingNumber('w_ray_width_L'));
/** The size of a body that has one: a boss's hurt radius (the bed's still target has none). */
const size = settingNumber('enemy_boss_hurt_radius_L');
/** The beam along the first axis: no turn at all, so a length along it is exactly that length. */
const ALONG = [].length;
const ORIGIN = { x: [].length, y: [].length };
const beams = (r: CheckRow): number => rowSetting('w_ray_beams', r);
/** A still body half the beam's length from the knight, a share of a whole turn clockwise of his facing. */
function round(fx: WeaponFixture, r: CheckRow, share: number): Enemy {
  const a = facingAngle(fx.state) + CLOCKWISE * share * TURN;
  return still(fx, cos(a) * half(length(r)), sin(a) * half(length(r)));
}
const hitsOn = (fx: WeaponFixture, e: Enemy): number => fx.hits.filter((h) => h.enemyId === e.id).length;
/** The hurried cast. PICK of this file: a rate no build reaches, laid by hand, so the period is the game's shortest cooldown. */
function hurried(r: CheckRow): { fx: WeaponFixture; scale: number } {
  const fx = weaponFixture(RAY, r.rank, r.form);
  const period = settingNumber('cooldown_min_s');
  fx.state.build.derived.attackRateMult = cooldown(r) / period;
  return { fx, scale: period / sweep(r) };
}

describe('the strip of the beam (saints_ray.ts, `inBeam`, l.29 and l.33)', () => {
  it('the premise: along the first axis nothing is turned, so a body laid on an edge stands exactly on it', () => {
    expect(cos(ALONG)).toBe(1);
    expect(sin(ALONG)).toBe(0);
    expect(size).toBeGreaterThan(0);
  });

  it('l.29, `e.pos.x - root.x` turned to `+`: the strip is measured from its root, wherever the root stands: a body half the beam\'s length along it is in the beam', () => {
    const reach = length(FIRST);
    const root = { x: reach, y: reach };
    expect(inBeam({ pos: { x: root.x + half(reach), y: root.y }, hurtRadius: size }, root, ALONG, reach, side)).toBe(true);
    // And one as far behind the root is not.
    expect(inBeam({ pos: { x: root.x - half(reach), y: root.y }, hurtRadius: size }, root, ALONG, reach, side)).toBe(false);
  });

  it('l.33, `along >= -e.hurtRadius` turned to `>`: a body whose rim just touches the root from behind is in the beam', () => {
    expect(inBeam({ pos: { x: -size, y: ORIGIN.y }, hurtRadius: size }, ORIGIN, ALONG, length(FIRST), side)).toBe(true);
  });

  it('l.33, `along <= length + e.hurtRadius` turned to `<`: a body whose rim just touches the beam\'s far end is in the beam', () => {
    const reach = length(FIRST);
    expect(inBeam({ pos: { x: reach + size, y: ORIGIN.y }, hurtRadius: size }, ORIGIN, ALONG, reach, side)).toBe(true);
  });

  it('l.33, `across <= half + e.hurtRadius` turned to `<`: a body whose rim just touches the beam\'s side is in the beam', () => {
    const reach = length(FIRST);
    expect(inBeam({ pos: { x: half(reach), y: side + size }, hurtRadius: size }, ORIGIN, ALONG, reach, side)).toBe(true);
    expect(inBeam({ pos: { x: half(reach), y: -(side + size) }, hurtRadius: size }, ORIGIN, ALONG, reach, side)).toBe(true);
  });
});

describe('the circle of a cast that is hurried (saints_ray.ts, `tick`, l.46)', () => {
  it.each(rows)('l.46, `sweepS * scale` turned to `/`, $label: at the shortest cooldown the circle shrinks by the cast\'s scale, period over sweep: a foe a quarter turn off the facing is passed by every beam before the next cast\'s beams appear', (r) => {
    const { fx, scale } = hurried(r);
    // The premise: the shortest cooldown is shorter than the row's sweep, so the cast is scaled.
    expect(scale).toBeLessThan(1);
    const facing = forward(fx);
    const aside = still(fx, -facing.y * half(length(r)), facing.x * half(length(r)));
    // The first cast, whole: its wind-up and its circle, each shrunk by the scale.
    const whole = fx.ctx.ticks(windup * scale) + fx.ctx.ticks(sweep(r) * scale);
    run(fx, whole);
    expect(fx.hits.filter((h) => h.enemyId === aside.id).length).toBe(rowSetting('w_ray_beams', r));
  });
});

describe('what the beam sweeps between two ticks (saints_ray.ts, `tick`, l.86, l.87 and l.93)', () => {
  it.each(rows)('l.86 `Math.min(before, after)` turned to `max`, l.87 `Math.max(before, after)` turned to `min`, l.93 `hi + turn` turned to `-`, $label: a hurried beam steps far in a tick, and a foe between two steps of it is hit by every beam all the same', (r) => {
    const { fx, scale } = hurried(r);
    expect(scale).toBeLessThan(1);
    const steps = fx.ctx.ticks(sweep(r) * scale);
    // The premise: a foe half a step round stands clear of the beam's strip on the tick before and the tick after.
    expect(sin(half(TURN / steps)) * half(length(r))).toBeGreaterThan(side);
    const between = Array.from({ length: steps }, (_, k) => round(fx, r, (k + half(1)) / steps));
    run(fx, fx.ctx.ticks(windup * scale) + steps);
    expect(between.map((e) => hitsOn(fx, e))).toEqual(between.map(() => beams(r)));
  });
});

describe('the beam\'s wake (saints_ray.ts, `tick`, l.83)', () => {
  it.each(rows)('l.83, `CLOCKWISE * TURN * s.turned` turned to `CLOCKWISE / TURN`, $label: the beam hits what it passes over on a tick, not all it has passed: a foe that comes to a place every beam has passed already is not hit by this cast', (r) => {
    const fx = weaponFixture(RAY, r.rank, r.form);
    const circle = fx.ctx.ticks(sweep(r));
    const eighth = half(half(half(1)));
    // A body that stands there from the start is passed by every beam: the place is in the beam's way.
    const there = round(fx, r, eighth);
    // Three quarters of the circle in, every beam has passed an eighth of a turn from the facing.
    expect(eighth + half(1)).toBeLessThan(half(1) + half(half(1)));
    const ran = fx.ctx.ticks(windup) + Math.floor(circle * (half(1) + half(half(1))));
    run(fx, ran);
    expect(hitsOn(fx, there)).toBe(beams(r));
    const late = round(fx, r, eighth);
    run(fx, fx.ctx.ticks(windup) + circle - ran);
    expect(hitsOn(fx, late)).toBe(0);
    expect(hitsOn(fx, there)).toBe(beams(r));
  });
});

describe('how long the beam\'s shape is said to stand (saints_ray.ts, `tick`, l.92)', () => {
  it.each(rows)('l.92, `until: s.from + s.ticks - 1` turned to `+ 1`, $label: the beam\'s shape stands from the end of the wind-up to the last tick of its circle', (r) => {
    const fx = weaponFixture(RAY, r.rank, r.form);
    run(fx, fx.ctx.ticks(windup) + 1);
    const live = fx.state.shapes.filter((s) => s.weapon === RAY && s.phase === 'live');
    expect(live.length).toBe(beams(r));
    expect(live.map((s) => s.from)).toEqual(live.map(() => fx.ctx.ticks(windup)));
    expect(live.map((s) => s.until)).toEqual(live.map(() => fx.ctx.ticks(windup) + fx.ctx.ticks(sweep(r)) - 1));
  });
});
