// THE EDGES OF THE CATHEDRAL OF DAWN THAT NO FAST TEST HELD (the lead's wh33 of Dec 10, 2026, 10:39 PM MT: the
// sweep goes on, four weapon files a lot; the weapons' builder's word of 10:42 PM: cathedral_of_dawn.ts).
//
// HOW THEY WERE FOUND: every one of the 33 places of src/sim/weapons/cathedral_of_dawn.ts where one sign may
// be turned (the seed 20261210 draws 40 where a file has more), each ridden alone against 109 files of
// tests/sim/weapons (every file that rides no long loop bed, iron_snares_ring.test.ts and
// stormward_snares_ring.test.ts). A change that stood is held here by a clause that is red on the change and
// green on the rule as it stands. Each clause names its place (the line of cathedral_of_dawn.ts at main
// caf5e0f3) and the sign that stood.
//
// NAMED AS READ, no clause:
//  - l.57, `b < beams` turned to `<=` (the beams a body is asked against): the star closes the circle
//    (f_cathedral_beams times f_cathedral_beam_step_deg is one whole turn: the first clause below holds it as
//    its premise), so one beam more lies on the first.
//  - l.57 and l.61, `facing + LEFT * b * step` turned to `-`: for the same reason the star turned the other way
//    round is the same star: the same strips are asked and the same boxes shown, listed the other way about.
//    No rule and no picture reads which of them is listed first after the facing's. The clause of l.61 below
//    is green on the change of l.61's `+`: the boxes are compared as a set.
//  - l.75, `f.now < due` turned to `<=`: that line is reached on a tick with no flash alone, and a tick with no
//    flash is before the tick the flash is due (frame.ts, `cycle`, l.169): the tick `due` is never met there.
//
// No number of the game is typed: every amount, time and length is read from the data or from the bed.
import { describe, expect, it } from 'vitest';
import { cos, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { DEG, facingAngle, LEFT, TURN } from '../../../src/sim/weapons/frame';
import { fusionRow, run, still, weaponFixture } from '../weapons/helper';
import type { WeaponFixture } from '../weapons/helper';

const ID = 'cathedral_of_dawn';
const r = fusionRow(ID);
const beams = settingNumber('f_cathedral_beams');
const step = settingNumber('f_cathedral_beam_step_deg') * DEG;
const length = settingNumber('f_cathedral_beam_length_L');
const width = settingNumber('f_cathedral_beam_width_L');
const smokeRadius = settingNumber('f_cathedral_smoke_radius_L');
const flashS = settingNumber('f_cathedral_beam_cooldown_s');
const half = (n: number): number => n / [n, n].length;
const fixture = (): WeaponFixture => weaponFixture(ID, r.rank, r.form);

interface Box { x: number; y: number; hx: number; hy: number; w: number }
/** The boxes the fusion shows on this tick in the phase asked. */
function boxes(fx: WeaponFixture, phase: 'tell' | 'live'): Box[] {
  const out: Box[] = [];
  for (const s of fx.state.shapes) if (s.weapon === ID && s.phase === phase && s.shape.kind === 'box') out.push(s.shape as unknown as Box);
  return out;
}
/** The star as the plan lays it: beam `b` from the knight, `b` steps from his facing to his left, the row's length and width. */
function star(fx: WeaponFixture): Box[] {
  const at = fx.state.rider.pos;
  const out: Box[] = [];
  for (let b = 0; b < beams; b++) {
    const a = facingAngle(fx.state) + LEFT * b * step;
    const hx = cos(a) * half(length);
    const hy = sin(a) * half(length);
    out.push({ x: at.x + hx, y: at.y + hy, hx, hy, w: half(width) });
  }
  return out;
}
/** Every beam of the star is shown, each by a box of its own, and no box more. */
function expectStar(shown: Box[], want: Box[]): void {
  expect(shown.length).toBe(want.length);
  const taken = new Set<number>();
  for (const w of want) {
    let best = 0;
    for (let i = 0; i < shown.length; i++) if (Math.hypot(shown[i]!.hx - w.hx, shown[i]!.hy - w.hy) < Math.hypot(shown[best]!.hx - w.hx, shown[best]!.hy - w.hy)) best = i;
    const s = shown[best]!;
    expect(s.x).toBeCloseTo(w.x);
    expect(s.y).toBeCloseTo(w.y);
    expect(s.hx).toBeCloseTo(w.hx);
    expect(s.hy).toBeCloseTo(w.hy);
    expect(s.w).toBeCloseTo(w.w);
    taken.add(best);
  }
  expect(taken.size).toBe(want.length);
}

describe('the star that is shown (cathedral_of_dawn.ts, `star`, l.61)', () => {
  it('the premise of the changes named as read: the star closes the circle, its beams times its step are one whole turn', () => {
    expect(beams * step).toBeCloseTo(TURN);
  });

  it('l.61, `LEFT * b * step` turned to `b / step`: on the tick of a flash the boxes shown are the star\'s own beams, one every row\'s step round from the facing, each the row\'s length and width', () => {
    const fx = fixture();
    run(fx, 1);
    expectStar(boxes(fx, 'live'), star(fx));
    expect(boxes(fx, 'tell')).toEqual([]);
  });

  it('l.61, the same change: the tell before the next flash shows the same star', () => {
    const fx = fixture();
    run(fx, fx.ctx.ticks(flashS));
    expectStar(boxes(fx, 'tell'), star(fx));
    expect(boxes(fx, 'live')).toEqual([]);
  });
});

describe('the order of the smoke\'s hits (cathedral_of_dawn.ts, `smoke`, l.30)', () => {
  it('l.30, `a.id - b.id` turned to `+`: the bodies in the smoke are hit in the order of their ids, however the field lists them', () => {
    const fx = fixture();
    // Between two beams, inside the smoke and clear of both beams' edges (cathedral_of_dawn.test.ts, `between`, `clearInSmoke`).
    const count = [beams, beams, beams].length;
    const three = [];
    for (let b = 0; b < count; b++) {
      const a = facingAngle(fx.state) + LEFT * (b * step + half(step));
      three.push(still(fx, cos(a) * (smokeRadius - width), sin(a) * (smokeRadius - width)));
    }
    const ids = three.map((e) => e.id);
    expect(ids).toEqual([...ids].sort((p, q) => p - q));
    // The field's list turned about by this test's hand: the youngest body first.
    fx.state.enemies.reverse();
    expect(fx.state.enemies.map((e) => e.id)).toEqual([...ids].reverse());
    run(fx, 1);
    expect(fx.hits.map((h) => [h.enemyId, h.kind])).toEqual(ids.map((id) => [id, 'area']));
  });
});

describe('the tell of a star that is hurried (cathedral_of_dawn.ts, `star`, l.74)', () => {
  it('l.74, `ownNumber(own, \'startAt\', f.now) + 1` turned to `- 1`: where the flash\'s cooldown is no longer than the Ray\'s wind-up, the tell stands from the tick after the flash before it to the tick before the next', () => {
    const fx = fixture();
    // PICK of this file: a rate no build reaches, laid by hand, so the flash's cooldown is the game's shortest.
    fx.state.build.derived.attackRateMult = flashS / settingNumber('cooldown_min_s');
    const period = fx.ctx.ticks(settingNumber('cooldown_min_s'));
    // The premise: the wind-up would begin no later than the flash before it.
    expect(period).toBeLessThanOrEqual(fx.ctx.ticks(settingNumber('w_ray_windup_s')));
    expect(period).toBeGreaterThan(1);
    const rounds = [beams, beams, beams].length;
    let tells = 0;
    for (let now = 0; now < rounds * period; now++) {
      run(fx, 1);
      const last = now - (now % period);
      const said = fx.state.shapes.filter((s) => s.weapon === ID && s.phase === 'tell').map((s) => [s.from, s.until]);
      if (now === last) expect(said).toEqual([]);
      else {
        expect(said).toEqual(Array.from({ length: beams }, () => [last + 1, last + period - 1]));
        tells += 1;
      }
    }
    expect(tells).toBe(rounds * (period - 1));
  });
});
