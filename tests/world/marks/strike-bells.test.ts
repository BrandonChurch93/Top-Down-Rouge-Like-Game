import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { bellsStrike } from '../../../src/world/marks/strike-bells';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 96);
const tap = 100;
const on = ticksOf(0.22);
const off = ticksOf(0.8);
const band = { kind: 'wedge' as const, x: 2, y: -1, dir: 2.9, half: 147.5 * Math.PI / 180, hole: 2.075, r: 2.725 };

function draw(age: number, more: Partial<WorldItem> = {}, dir = band.dir) {
  const { sink, parts } = recorder(w.point, tap + age);
  const mark = item('hazard', { lordMark: true, card: 'G3', form: 'live', t: 1, liveAt: tap, endAt: tap + ticksOf(0.82), ...more });
  bellsStrike(mark, { ...band, dir }, sink, n, w);
  return parts;
}

it('rises only on thorn contact, holds still under reduced motion and vanishes at cutoff or an earlier hit', () => {
  expect(draw(on - 1)).toHaveLength(0);
  const sprout = draw(on);
  const grown = draw(off - 1);
  expect(sprout.length).toBeGreaterThan(0);
  expect(sprout.find(p => p.shape === 'disc')!.sx).toBeLessThan(grown.find(p => p.shape === 'disc')!.sx);
  expect(draw(on, { flags: REDUCE_MOTION_BIT })).toEqual(grown);
  expect(draw(off)).toHaveLength(0);
  expect(draw(on, { seen: 'spent' })).toHaveLength(0);
  expect(draw(on, { form: 'tell' })).toHaveLength(0);
  expect(draw(on, { lordMark: undefined })).toHaveLength(0);
  expect(draw(on, { card: 'G5' })).toHaveLength(0);
});

it('leaves the middle and 65-degree opening clear including every petal, thorn and ink edge', () => {
  for (const dir of [0, band.dir, -1.7]) for (const age of [on, on + 4, off - 1]) {
    const parts = draw(age, {}, dir);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
    expect(parts.some(p => p.colour === 0x192572)).toBe(true);
    for (const p of parts) {
      // Enclose each part in a disc, including box corners and triangle tips.
      const extent = p.shape === 'disc' ? p.sx : Math.max(...sidesOf(p).sides.map(s => Math.hypot(s.ax - p.x, s.ay - p.y)));
      const x = p.x - band.x;
      const y = p.y - band.y;
      const radius = Math.hypot(x, y);
      expect(radius - extent).toBeGreaterThan(band.hole);
      expect(radius + extent).toBeLessThan(band.r);
      const angle = Math.acos(Math.cos(Math.atan2(y, x) - dir));
      expect(angle + Math.asin(extent / radius)).toBeLessThan(band.half);
    }
  }
});
