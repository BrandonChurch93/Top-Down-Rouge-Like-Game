import { expect, it } from 'vitest';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { ironStrike } from '../../../src/world/marks/strike-iron';
import { item, recorder } from './raster';

const n = paintNumbers();
function paint(card: Card, mark: ReturnType<typeof item>) {
  const { sink, parts } = recorder(1 / 64);
  ironStrike(mark, card, sink, n, widths(n, sink.pointL));
  return parts.flatMap(p => {
    if (p.shape === 'disc') return [{ x: p.x, y: p.y, reach: p.sx }];
    expect(p.shape).toBe('box');
    const c = Math.cos(p.rot), s = Math.sin(p.rot);
    return [-.5, .5].flatMap(i => [-.5, .5].map(j => ({
      x: p.x + c * i * p.sx - s * j * p.sy, y: p.y + s * i * p.sx + c * j * p.sy, reach: 0,
    })));
  });
}

it('A2 carries one iron weight inside the current slice at either edge of the fan', () => {
  const fan = { kind: 'wedge', x: 3, y: -1, hole: 0, dir: 3, half: Math.PI / 3, r: 3 } as const;
  for (const sign of [-1, 1]) {
    const angle = fan.dir + sign * (fan.half - .1);
    const mark = item('hazard', { card: 'A2', mark: 'cone.front', lordMark: true, form: 'live',
      part: { inner: 0, outer: 3, angle, arc: .1 } });
    const parts = paint(fan, mark);
    expect(parts.length).toBeGreaterThan(1);
    for (const p of parts) {
      const x = p.x - fan.x, y = p.y - fan.y;
      const along = x * Math.cos(angle) + y * Math.sin(angle);
      const across = y * Math.cos(angle) - x * Math.sin(angle);
      expect(along).toBeGreaterThan(2.4);
      expect(Math.hypot(x, y) + p.reach).toBeLessThan(fan.r);
      expect(along * Math.sin(.1) - Math.abs(across) * Math.cos(.1)).toBeGreaterThan(p.reach);
    }
  }
});

it('A4 stays inside a shortened contact and the final head; no trail after spending', () => {
  const lane = { kind: 'lane', square: true, x: 0, y: .35, x2: 0, y2: 1.65, r: .35 } as const;
  for (const [y, hy] of [[.1, .1], [1.675, .325]] as const) {
    const mark = item('hazard', { card: 'A4', mark: 'boltLine', lordMark: true, form: 'live',
      liveBox: { x: 0, y, hx: 0, hy, w: .35 } });
    const parts = paint(lane, mark);
    expect(parts.length).toBeGreaterThan(1);
    for (const p of parts) expect(Math.hypot(p.x, p.y - y) + p.reach).toBeLessThan(hy);
    expect(paint(lane, { ...mark, seen: 'spent' })).toHaveLength(0);
    expect(paint(lane, { ...mark, form: 'tell' })).toHaveLength(0);
  }
});
