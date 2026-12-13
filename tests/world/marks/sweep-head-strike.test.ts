// MARKS 230: THE HEAD'S WEDGE OF A SWEPT CONE'S STRIKE, read from its parts (found by the sweep of
// sweep.ts, tests alone; sweep.ts, sweepStrike, the look SWEEP.asHead).
// WHAT STOOD BEFORE: the head was asked through the game's painter on cones with no hole, the part's angle
// within a half turn of the cone's. 27 wrong changes of these lines passed every test; 23 fail a row here.
// WHAT IS ASKED HERE, of the parts laid:
//   1. a part whose angle is the cone's own and whole turns more is laid as the same wedge; a part that
//      reaches outside the cone's angle is not laid;
//   2. the wedge is one made sector from the point to under the rim; on a cone with a hole wider than the
//      paint it begins under the hole's own line; a hole no wider than the paint is none;
//   3. the two pale lines lie inward of the wedge's two sides, as wide as a pale line, from where they fit
//      side by side (or from under the hole's line, the farther of the two) to under the rim;
//   4. no pale line where none is handed, where its width is nothing, or where the two never fit.
// NOT ASKED, the four that stand: a part that ends exactly on the cone's side, and a line of exactly no
// length, each to the last digit of a sum (`<=` for `<`, `>` for `>=`); and two that change nothing laid
// (with no hole the lines' start is asked as less than nothing, and where they fit is the greater).
import { describe, expect, it, vi } from 'vitest';
import { SWEEP } from '../../../src/world/marks/numbers';
import type { Lay } from '../../../src/world/marks/shapes';
import { sweepAsk, sweepStrike, type SweepPart } from '../../../src/world/marks/sweep';
import { READ_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: READ_LIMIT_MS });

interface Laid { shape: string; x: number; y: number; sx: number; sy: number; rot: number; p0: number; p1: number }
const TURN = Math.PI * 2;
/** The test's own: a cone, what it is grown by, a pale line's width (L). */
const UNDER = 0.4;
const PALE = 0.03;
const W = { pale: PALE, surround: 0.031 };
const cone = (hole: number) => ({ kind: 'wedge' as const, x: 1.5, y: -0.75, r: 3, hole, half: 0.9, dir: 0.4 });
const ASK = sweepAsk(`${SWEEP.word}.${SWEEP.asHead}`, false);

function strike(hole: number, part: SweepPart, w = W, withPale = true): { ok: boolean; core: Laid[]; pale: Laid[] } {
  const core: Laid[] = [];
  const pale: Laid[] = [];
  const into = (list: Laid[]): Lay => (shape, x, y, sx, sy, rot, p0 = 0, p1 = 0) => { list.push({ shape, x, y, sx, sy, rot, p0, p1 }); };
  if (ASK === null) throw new Error('the head is not a word of the sweep');
  const ok = sweepStrike(cone(hole), part, into(core), UNDER, w, ASK, withPale ? into(pale) : undefined);
  return { ok, core, pale };
}

describe('the head of a swept cone\'s strike, read from its parts', () => {
  it('a guard: the word asks the head', () => {
    expect(ASK?.head).toBe(true);
  });

  it('a part whole turns round from the cone\'s own angle is the same wedge; one that reaches outside the cone is not laid', () => {
    const c = cone(0);
    for (const turns of [-3, -1, 0, 1, 2]) {
      for (const off of [-0.5, 0, 0.6]) {
        const got = strike(0, { angle: c.dir + off + turns * TURN, arc: 0.25 });
        expect(got.ok, `${turns} turns, ${off} off`).toBe(true);
        expect(got.core.length).toBe(1);
        expect(got.core[0]!.shape).toBe('sector');
        expect(Math.cos(got.core[0]!.rot - (c.dir + off))).toBeCloseTo(1, 9);
      }
      for (const off of [-0.8, 0.7, 2.5, Math.PI]) {
        const got = strike(0, { angle: c.dir + off + turns * TURN, arc: 0.25 });
        expect(got.ok, `${turns} turns, ${off} off`).toBe(false);
        expect(got.core.length + got.pale.length).toBe(0);
      }
    }
  });

  it('the wedge: one sector from the point, or from under a hole\'s line, to under the rim', () => {
    const c = cone(0);
    const part = { angle: c.dir + 0.2, arc: 0.3 };
    for (const [hole, inner] of [[0, 0], [0.2, 0], [UNDER, 0], [0.55, 0.55 - UNDER], [1.1, 1.1 - UNDER]] as const) {
      const { core } = strike(hole, part);
      expect(core.length, `a hole of ${hole}`).toBe(1);
      const s = core[0]!;
      expect([s.shape, s.x, s.y, s.rot, s.p0]).toEqual(['sector', c.x, c.y, part.angle, part.arc]);
      expect(s.sx).toBeCloseTo(c.r + UNDER, 9);
      expect(s.sy).toBeCloseTo(c.r + UNDER, 9);
      expect(s.p1 * s.sx, `a hole of ${hole}`).toBeCloseTo(inner, 9);
    }
  });

  it('the two pale lines: inward of the two sides, a pale line wide, from where they fit (or from under the hole\'s line) to under the rim', () => {
    const c = cone(0);
    const most = c.r + UNDER;
    for (const arc of [0.08, 0.3]) {
      const part = { angle: c.dir - 0.1, arc };
      const fit = PALE / Math.tan(arc);
      for (const hole of [0, 0.2, 0.55, 1.1]) {
        const from = Math.max(hole > UNDER ? hole - UNDER : 0, fit);
        const { pale } = strike(hole, part);
        expect(pale.length, `a hole of ${hole}`).toBe(2);
        for (const [i, side] of [-1, 1].entries()) {
          const b = pale[i]!;
          const e = part.angle + side * arc;
          expect(b.shape).toBe('box');
          expect(Math.cos(b.rot - e)).toBeCloseTo(1, 9);
          expect(b.sx, `a hole of ${hole}, an arc of ${arc}`).toBeCloseTo(most - from, 9);
          expect(b.sy).toBeCloseTo(PALE, 9);
          // Its middle: half way along the side, half a line inward of it.
          const along = (b.x - c.x) * Math.cos(e) + (b.y - c.y) * Math.sin(e);
          const across = (b.x - c.x) * -Math.sin(e) + (b.y - c.y) * Math.cos(e);
          expect(along).toBeCloseTo((from + most) / 2, 9);
          expect(across * -side).toBeCloseTo(PALE / 2, 9);
        }
      }
    }
  });

  it('no pale line where none is handed, where its width is nothing, or where the two never fit', () => {
    const c = cone(0);
    const part = { angle: c.dir, arc: 0.3 };
    const bare = strike(0, part, W, false);
    expect([bare.ok, bare.core.length, bare.pale.length]).toEqual([true, 1, 0]);
    const thin = strike(0, part, { pale: 0, surround: W.surround });
    expect([thin.ok, thin.core.length, thin.pale.length]).toEqual([true, 1, 0]);
    // A part so narrow that two lines fit side by side only past the rim.
    const narrow = strike(0, { angle: c.dir, arc: 0.005 });
    expect(PALE / Math.tan(0.005)).toBeGreaterThan(c.r + UNDER);
    expect([narrow.ok, narrow.core.length, narrow.pale.length]).toEqual([true, 1, 0]);
  });
});
