import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { flueStrike } from '../../../src/world/marks/strike-flue';
import { item, recorder } from './raster';

const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);
function draw(card: Card, row: Partial<WorldItem>, now = 0) {
  const { sink, parts } = recorder(0, now);
  flueStrike(item('hazard', { card: 'A1', lordMark: true, form: 'live', ...row }), card, sink, n, w);
  return parts;
}

it('keeps the iron point on the clipped head, including a whole short stop', () => {
  const lane = { kind: 'lane', square: true, x: 1, y: 3, x2: 1, y2: -1, r: .8 } as const;
  const liveBox = { x: 1, y: 2.3, hx: 0, hy: -.07, w: .8 };
  const point = draw(lane, { liveBox });
  expect(point.length).toBeGreaterThan(1);
  for (const p of point) {
    expect(p.shape).toBe('tri');
    expect(p.rot).toBeCloseTo(-Math.PI / 2);
    expect(Math.abs(p.y - liveBox.y) + p.sx / 2).toBeLessThan(.07);
    expect(Math.abs(p.x - liveBox.x) + p.sy / 2).toBeLessThan(.8);
  }
  expect(draw(lane, {})).toEqual([]);
  expect(draw({ ...lane, y2: 3, reach: .21, way: 1 }, {})[0]?.rot).toBe(1);
  expect(draw(lane, { liveBox, seen: 'spent' })).toEqual([]);
});

it('sends rear sparks back from the shortened stop only during the final interval', () => {
  const rear = { kind: 'wedge', x: 2, y: 0, dir: Math.PI, half: 55 * Math.PI / 180, hole: 0, r: 1.65 } as const;
  const row = { liveAt: 100, endAt: 105 + ticksOf(.22) };
  expect(draw(rear, row, 104)).toEqual([]);
  const sparks = draw(rear, row, 105);
  expect(sparks.length).toBeGreaterThan(0);
  for (const p of sparks) expect(p.x).toBeLessThan(rear.x);
  expect(draw(rear, row, row.endAt - 1)[0]!.x).toBeLessThan(sparks[0]!.x);
  expect(draw(rear, row, row.endAt)).toEqual([]);
});

it('keeps both inward sprays inside the actual band, with no paint in the gap', () => {
  for (const strikeBeat of [1, 2]) {
    const dir = strikeBeat === 1 ? -.7 : 1.48;
    const gate = { kind: 'wedge', x: -2, y: 1, dir, half: .144, hole: 3.12, r: 8.32 } as const;
    const row = { card: 'A7', strikeBeat, mark: 'cone.front' };
    for (const [inner, outer] of [[8.22, 8.32], [3.12, 3.92]] as const) {
      const part = { inner, outer, angle: dir, arc: gate.half };
      const sparks = draw(gate, { ...row, part });
      expect(sparks.length).toBeGreaterThan(0);
      for (const p of sparks) {
        const x = p.x - gate.x, y = p.y - gate.y;
        const r = Math.hypot(x, y), pad = Math.max(p.sx * .36, p.sy / 2);
        expect(r - pad).toBeGreaterThanOrEqual(inner - 1e-8);
        expect(r + pad).toBeLessThanOrEqual(outer + 1e-8);
        expect(Math.abs(Math.atan2(y, x) - dir) + Math.asin(pad / r)).toBeLessThanOrEqual(gate.half + 1e-8);
      }
      expect(draw(gate, { ...row, part, seen: 'spent' })).toEqual([]);
      expect(draw(gate, { ...row, part, form: 'tell' })).toEqual([]);
    }
    expect(draw(gate, row)).toEqual([]);
  }
});
