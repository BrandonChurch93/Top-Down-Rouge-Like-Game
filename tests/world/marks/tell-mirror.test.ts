import { expect, it } from 'vitest';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { mirrorTell } from '../../../src/world/marks/tell-mirror';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 48);
const way = 2.4;
const ux = Math.cos(way);
const uy = Math.sin(way);

function draw(code: string, t: number, flags = 0, copy = false, form = 'tell') {
  const { sink, parts } = recorder();
  const mark = item(copy ? 'prop' : 'hazard', { card: code, form, t, flags, lordMark: copy ? undefined : true });
  const r = code === 'G2' ? .45 : .5;
  const len = (code === 'G2' ? 12 : 6) - 2 * r;
  const card = { kind: 'lane' as const, square: true, way, reach: r, r,
    x: 2, y: -4, x2: 2 + ux * len, y2: -4 + uy * len };
  const used = mirrorTell(mark, card, sink, n, w);
  return { parts, used };
}

it.each(['G2', 'G6'])('%s keeps one moving point inside the real rotated rectangle', code => {
  const half = code === 'G2' ? .45 : .5;
  const end = (code === 'G2' ? 12 : 6) - half;
  let last = -Infinity;
  for (const t of [0, .5, 1]) {
    const { used, parts } = draw(code, t);
    expect(used).toBe(true);
    const heads = parts.filter(p => p.shape === 'tri');
    expect(heads).toHaveLength(1);
    const head = heads[0]!;
    expect(head.rot).toBe(way);
    expect(head.colour).toBe(n.palette.bright);
    const along = (head.x - 2) * ux + (head.y + 4) * uy;
    expect(along).toBeGreaterThan(last);
    last = along;
    const corners = parts.filter(p => p.shape === 'disc');
    expect(corners).toHaveLength(3);
    for (const p of corners) {
      const d = (p.x - 2) * ux + (p.y + 4) * uy;
      const side = (p.y + 4) * ux - (p.x - 2) * uy;
      expect(p.colour).toBe(n.edge);
      expect(d - p.sx).toBeGreaterThanOrEqual(-half - 1e-10);
      expect(d + p.sx).toBeLessThanOrEqual(end + 1e-10);
      expect(Math.abs(side) + p.sx).toBeLessThan(half);
    }
  }
  expect(draw(code, .01, REDUCE_MOTION_BIT)).toEqual(draw(code, .02, REDUCE_MOTION_BIT));
  expect(draw(code, 1, REDUCE_MOTION_BIT)).toEqual(draw(code, 1));
  expect(draw(code, .5, 0, true)).toEqual({ used: false, parts: [] });
  expect(draw(code, 1, 0, false, 'live')).toEqual({ used: false, parts: [] });
});

it('leaves a growing bright shaft only behind the Mirror Court spear', () => {
  const shaft = (code: string, t: number) => draw(code, t).parts.find(p =>
    p.shape === 'box' && p.colour === n.palette.bright && p.alpha === 1);
  expect(shaft('G2', .75)!.sx).toBeGreaterThan(shaft('G2', .25)!.sx);
  expect(shaft('G6', .75)).toBeUndefined();
});
