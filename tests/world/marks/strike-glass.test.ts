import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { glassStrike } from '../../../src/world/marks/strike-glass';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);
const way = 2.4, ux = Math.cos(way), uy = Math.sin(way);
const inset = Math.max(0, w.dark + w.pale - n.outsetL);

function draw(code: string, front: number, now = 30, extra: Partial<WorldItem> = {}) {
  const { sink, parts } = recorder(0, now);
  const r = code === 'G2' ? .45 : .5;
  const lane = { kind: 'lane' as const, square: true, way, reach: r, r,
    x: 2 + ux * r, y: -4 + uy * r, x2: 2 + ux * (6 - r), y2: -4 + uy * (6 - r) };
  const hx = ux * front / 2, hy = uy * front / 2;
  const row = item('hazard', { form: 'live', lordMark: true, card: code, mark: 'boltLine',
    liveAt: 10, endAt: 85, liveBox: front < 6 ? { x: 2 + hx, y: -4 + hy, hx, hy, w: r } : undefined, ...extra });
  glassStrike(row, lane, sink, n, w);
  function check(x: number, y: number, pad: number) {
    const d = (x - 2) * ux + (y + 4) * uy;
    const side = (y + 4) * ux - (x - 2) * uy;
    expect(d - pad).toBeGreaterThan(inset);
    expect(d + pad).toBeLessThan(front - inset);
    expect(Math.abs(side) + pad).toBeLessThan(r - inset);
  }
  for (const p of parts) {
    if (p.shape === 'disc') check(p.x, p.y, p.sx);
    else for (const s of sidesOf(p).sides) check(s.ax, s.ay, 0);
  }
  return parts;
}

it('G2 leaves anchored glass only behind the real front, including the whole-line hold', () => {
  expect(draw('G2', .08)).toEqual([]);
  const early = draw('G2', 2);
  const full = draw('G2', 6);
  expect(early.length).toBeGreaterThan(0);
  expect(full.length).toBeGreaterThan(early.length);
  expect(full.slice(0, early.length)).toEqual(early);
});

it('G6 ripples in place on one axis and holds still with reduced motion', () => {
  const a = draw('G6', 6, 10), b = draw('G6', 6, 48);
  expect(a).not.toEqual(b);
  const roots = b.filter(p => p.shape === 'tri' && p.colour === 0x52777a);
  expect(roots.length).toBeGreaterThan(1);
  for (const p of roots) expect((p.y + 4) * ux - (p.x - 2) * uy).toBeCloseTo(0);
  const reduced = { flags: REDUCE_MOTION_BIT };
  expect(draw('G6', 6, 10, reduced)).toEqual(draw('G6', 6, 84, reduced));
});

it('rejects false figures, reused codes, tells, spent ground and repeated edge passes', () => {
  for (const code of ['G2', 'G6']) {
    for (const change of [{ kind: 'enemy' }, { pale: .3 }, { lordMark: undefined },
      { seen: 'spent' }, { form: 'tell' }, { edges: true }, { card: 'G7' }] as const) {
      expect(draw(code, 6, 30, change)).toEqual([]);
    }
  }
});
