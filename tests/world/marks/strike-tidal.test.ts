import { expect, it } from 'vitest';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { tidalStrike } from '../../../src/world/marks/strike-tidal';
import { inPart, item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 96);

it.each([
  ['B2', 5.5, 2, 70, 3.7, 4.5],
  ['B5', 3, 0, 75, 1.2, 1.8],
  ['B5', 3, 0, 75, 0, .6],
] as const)('%s crest fits the live water, never the dry wedge or rider', (card, r, hole, gap, inner, outer) => {
  const angle = 2.9, arc = Math.PI - gap * Math.PI / 360;
  const band = { kind: 'wedge', x: 2, y: -4, r, hole, dir: angle, half: arc } as const;
  const row = item('hazard', { card, lordMark: true, mark: 'cone.front', form: 'live', part: { angle, arc, inner, outer } });
  const { sink, parts } = recorder();
  tidalStrike(row, band, sink, n, w);
  expect(parts.length).toBeGreaterThan(0);
  for (const p of parts) {
    if (p.shape === 'sector') {
      expect(p.sx * p.p1).toBeGreaterThan(inner);
      expect(p.sx).toBeLessThan(outer);
      expect(Math.abs(p.rot - angle) + p.p0).toBeLessThan(arc);
    } else {
      expect(p.shape).toBe('disc');
      const dx = p.x - band.x, dy = p.y - band.y;
      const d = Math.hypot(dx, dy);
      expect(d - p.sx).toBeGreaterThan(inner);
      expect(d + p.sx).toBeLessThan(outer);
      expect(Math.acos((dx * Math.cos(angle) + dy * Math.sin(angle)) / d) + Math.asin(p.sx / d)).toBeLessThan(arc);
    }
  }
  const lip = parts.find(p => p.shape === 'sector')!;
  const mid = lip.sx * (1 + lip.p1) / 2;
  const x = band.x + mid * Math.cos(lip.rot), y = band.y + mid * Math.sin(lip.rot);
  expect(inPart(lip, x, y)).toBe(true);
  parts.length = 0;
  sink.riderBox = () => ({ x0: x - .1, x1: x + .1, y0: y - .1, y1: y + .1 });
  tidalStrike(row, band, sink, n, w);
  expect(parts.some(p => inPart(p, x, y))).toBe(false);
  expect(parts.length).toBeGreaterThan(0);
  parts.length = 0;
  for (const skip of [{ form: 'tell' }, { seen: 'spent' as const }, { lordMark: undefined }, { part: undefined }]) {
    tidalStrike({ ...row, ...skip }, band, sink, n, w);
  }
  expect(parts).toHaveLength(0);
});
