import { expect, it } from 'vitest';
import { firstLightTicks } from '../../../src/world/marks/first-light-ticks';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { inPart, item, recorder } from './raster';

const n = paintNumbers();
const fan = { kind: 'wedge', x: -3, y: 2, hole: 1.5, r: 9, half: Math.PI / 4, dir: 2.1 } as const;
function ticks(strikeBeat: number, t: number, flags = 0) {
  const { sink, parts } = recorder(1 / 64);
  const mark = item('hazard', { lordMark: true, card: 'R6', form: 'tell', strikeBeat, t, flags });
  firstLightTicks(mark, fan, sink, n, widths(n, sink.pointL));
  return parts;
}

it('one ray row travels before the two hollow rows; both leave the refuge clear', () => {
  for (const beat of [1, 2]) {
    let previous = 0;
    for (const t of [0, .5, 1]) {
      const parts = ticks(beat, t);
      const rows = new Set<number>();
      for (const p of parts) {
        const r = Math.hypot(p.x - fan.x, p.y - fan.y);
        const reach = p.shape === 'box' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy);
        expect(r - reach).toBeGreaterThan(fan.hole);
        expect(r + reach).toBeLessThan(fan.r);
        expect(parts.some(q => inPart(q, p.x, p.y))).toBe(beat === 1);
        if (p.colour === n.palette.bright) rows.add(Math.round(r * 1000));
      }
      expect(rows.size).toBe(beat);
      expect(Math.min(...rows)).toBeGreaterThan(previous);
      previous = Math.min(...rows);
    }
  }
});

it('keeps both rows of preview ticks clear of the first sweep’s grown sides', () => {
  const preview = ticks(2, 0);
  expect(preview.length).toBeGreaterThan(0);
  for (const p of preview) {
    const dx = p.x - fan.x, dy = p.y - fan.y;
    for (const side of [-1, 1]) {
      const a = fan.dir + side * fan.half;
      const gap = side * (dx * Math.sin(a) - dy * Math.cos(a));
      expect(gap - Math.max(p.sx, p.sy)).toBeGreaterThan(n.outsetL);
    }
  }
});

it('keeps the second pair hollow and still between reduced-motion steps', () => {
  const early = ticks(2, .01, REDUCE_MOTION_BIT);
  expect(early).toEqual(ticks(2, .02, REDUCE_MOTION_BIT));
  expect(early.every(p => p.shape === 'annulus' && p.p0 > 0)).toBe(true);
});
