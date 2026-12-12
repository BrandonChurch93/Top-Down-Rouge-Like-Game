// THE CATHEDRAL OF DAWN, CLAUSE BY CLAUSE (src/sim/weapons/cathedral_of_dawn.ts; game-plan/BALANCE-weapons.md
// l.1056 to l.1070, the row; l.1126 to l.1132, the words; l.1239, the stats).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order"): 76 hand-written changes of cathedral_of_dawn.ts, one at a time, were run against the fusion's own
// test, then against the 12 other quick files of tests/sim/weapons that run its tick, then against the long
// file props_edges.test.ts and the two files outside this folder that run it. Each case below holds a clause
// that every one of them left green. What the file does not hold, and why, stands in
// work/reports/weapons_helper.md.
//
// HOW A CASE IS LAID: the fusion is carried alone on the weapons' bed. Where a clause speaks of the knight's
// place, he is laid away from the bed's middle before the first tick, the view with him: a bed's middle is
// the nought of both axes, and a clause that forgot his place would not show there.
//
// No number of the game is typed here: every one is read from the data or from what the weapon said. The
// test's own numbers (a half, twice, ample) are named and are no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { cos, hypot, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import type { Enemy, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { DEG, facingAngle, LEFT } from '../../../src/sim/weapons/frame';
import { fusionRow, run, still, weaponFixture } from './helper';
import type { WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'cathedral_of_dawn';
const r = fusionRow(ID);
const smokeRadius = settingNumber('f_cathedral_smoke_radius_L');
const beams = settingNumber('f_cathedral_beams');
const length = settingNumber('f_cathedral_beam_length_L');
const width = settingNumber('f_cathedral_beam_width_L');
const step = settingNumber('f_cathedral_beam_step_deg') * DEG;
const flashS = settingNumber('f_cathedral_beam_cooldown_s');
const cap = settingNumber('w_ray_length_cap_L');
const areaCap = settingNumber('area_mult_cap');
const windupS = settingNumber('w_ray_windup_s');
const least = settingNumber('cooldown_min_s');

/** The test's own: a half, twice, ample. No number of the game. */
const HALF = 2;
const TWICE = 2;
const AMPLE = 8;

const fixture = () => weaponFixture(ID, r.rank, r.form);
const of = (fx: WeaponFixture, e: Enemy) => fx.hits.filter((h) => h.enemyId === e.id);
const flashes = (fx: WeaponFixture, e: Enemy) => of(fx, e).filter((h) => h.kind === 'direct');
const knight = (fx: WeaponFixture): Vec => ({ x: fx.state.rider.pos.x, y: fx.state.rider.pos.y });
const shapes = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === ID);

/** The knight is laid away from the bed's middle, along the field and across it, the view with him. */
function away(fx: WeaponFixture): Vec {
  const by = length + length;
  fx.state.rider.pos.x += by;
  fx.state.rider.pos.y += by;
  fx.state.rider.prev = { ...fx.state.rider.pos };
  fx.state.view.x += by;
  fx.state.view.y += by;
  return knight(fx);
}

/**
 * A still body on the star's beam `b` (0 the facing, then one a step to the knight's left), `far(hurt)` from
 * `root` along it and `side(hurt)` across it, `hurt` its own hurt radius. `root` unnamed: the knight's place.
 */
function onBeam(fx: WeaponFixture, b: number, far: (hurt: number) => number, side: (hurt: number) => number = () => 0, root: Vec = knight(fx)): Enemy {
  const a = facingAngle(fx.state) + LEFT * b * step;
  const e = still(fx, 0, 0);
  const along = far(e.hurtRadius);
  const across = side(e.hurtRadius);
  e.pos = { x: root.x + cos(a) * along - sin(a) * across, y: root.y + sin(a) * along + cos(a) * across };
  e.prev = { ...e.pos };
  return e;
}
/** Outside the smoke, half way along a beam. */
const midBeam = () => (smokeRadius + length) / HALF;

describe('cathedral_of_dawn.ts, what a hit tells a guard: where it comes from (contract 2, EnemyHit.from)', () => {
  it('l.32, l.85: the smoke\'s tick and the beam\'s flash both come from the knight\'s place', () => {
    const fx = fixture();
    const at = away(fx);
    const inSmoke = onBeam(fx, 0, () => smokeRadius / HALF);
    const onStar = onBeam(fx, 1, midBeam);
    run(fx, 1);
    const smoke = of(fx, inSmoke).filter((h) => h.kind === 'area');
    const beam = flashes(fx, onStar);
    expect(smoke).toHaveLength(1);
    expect(beam).toHaveLength(1);
    expect(smoke[0]!.from).toEqual(at);
    expect(beam[0]!.from).toEqual(at);
  });
});

describe('cathedral_of_dawn.ts, the smoke as the scene is shown it (contract 3, W1)', () => {
  it('l.25: the smoke\'s circle is listed round the knight where he stands, and goes with him', () => {
    const fx = fixture();
    const circle = () => {
      const listed = shapes(fx).filter((s) => s.shape.kind === 'circle');
      expect(listed).toHaveLength(1);
      const c = listed[0]!.shape;
      if (c.kind !== 'circle') throw new Error(`the smoke is a circle, not a ${c.kind}`);
      return { x: c.x, y: c.y };
    };
    const at = away(fx);
    run(fx, 1);
    expect(circle()).toEqual(at);
    // He rides on.
    fx.state.rider.pos.x += smokeRadius;
    fx.state.rider.pos.y -= smokeRadius;
    run(fx, 1);
    expect(circle()).toEqual(knight(fx));
    expect(circle()).not.toEqual(at);
  });
});

describe('cathedral_of_dawn.ts, the star', () => {
  it('l.57: the beams leave the knight where he stands, not the bed\'s middle', () => {
    const fx = fixture();
    const middle = knight(fx);
    const at = away(fx);
    expect(hypot(at.x - middle.x, at.y - middle.y)).toBeGreaterThan(length + length);
    const his = onBeam(fx, 1, midBeam);
    const old = onBeam(fx, 1, midBeam, undefined, middle);
    run(fx, 1);
    expect(flashes(fx, his)).toHaveLength(1);
    expect(of(fx, old)).toHaveLength(0);
  });

  it('l.48: under Area a beam is never longer than w_ray_length_cap_L: a body past the cap and inside the row\'s length by Area is not crossed', () => {
    expect(length * areaCap).toBeGreaterThan(cap);
    expect(cap).toBeGreaterThanOrEqual(length);
    const fx = fixture();
    fx.state.build.derived.areaMult = areaCap;
    const inside = onBeam(fx, 0, () => (length + cap) / HALF);
    const past = onBeam(fx, 1, (hurt) => cap + hurt + (length * areaCap - cap) / HALF);
    run(fx, 1);
    expect(flashes(fx, inside)).toHaveLength(1);
    expect(of(fx, past)).toHaveLength(0);
  });

  it('l.49: Area widens a beam: a body beside it past the row\'s half width and inside the half width by Area is crossed with Area, not without', () => {
    expect(areaCap).toBeGreaterThan(1);
    const half = width / HALF;
    const beside = (fx: WeaponFixture) => onBeam(fx, 0, midBeam, (hurt) => hurt + (half + half * areaCap) / HALF);
    const wide = fixture();
    wide.state.build.derived.areaMult = areaCap;
    const crossed = beside(wide);
    run(wide, 1);
    expect(flashes(wide, crossed)).toHaveLength(1);
    const plain = fixture();
    const missed = beside(plain);
    run(plain, 1);
    expect(flashes(plain, missed)).toHaveLength(0);
  });
});

describe('cathedral_of_dawn.ts, the tell of the star (the lead\'s ruling of Dec 6, 2026, 5:41 PM MT)', () => {
  it('l.74: where the flash\'s cooldown is shorter than the Ray\'s wind-up, the tell stands from the tick after the flash before, never from sooner', () => {
    const fx = fixture();
    // A made build: the flash's cooldown is held at the least cooldown, which is under the Ray's wind-up.
    expect(least).toBeLessThan(windupS);
    fx.state.build.derived.attackRateMult = (flashS / least) * AMPLE;
    const period = fx.ctx.ticks(least);
    expect(period).toBeLessThan(fx.ctx.ticks(windupS));
    expect(period).toBeGreaterThan(TWICE);
    let last = -1;
    let told = 0;
    const ticks = period * TWICE + 1;
    for (let i = 0; i < ticks; i++) {
      const tick = fx.state.clock.tick;
      run(fx, 1);
      const mine = shapes(fx);
      const tells = mine.filter((s) => s.phase === 'tell');
      if (mine.some((s) => s.show === true)) {
        // The tick of a flash: no tell beside it.
        expect(tells).toEqual([]);
        last = tick;
        continue;
      }
      expect(last).toBeGreaterThanOrEqual(0);
      expect(tells).toHaveLength(beams);
      for (const t of tells) {
        expect(t.from).toBe(last + 1);
        expect(t.until).toBe(last + period - 1);
      }
      told += 1;
    }
    // The first flash on the first tick, and two more: every tick between them carried the tell.
    expect(last).toBe(period * TWICE);
    expect(told).toBe((period - 1) * TWICE);
  });
});
