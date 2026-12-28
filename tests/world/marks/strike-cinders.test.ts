import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { cindersStrike } from '../../../src/world/marks/strike-cinders';
import { item, recorder } from './raster';

const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);
const disk = { kind: 'round', x: 3, y: -2, r: .95, hole: 0 } as const;

function draw(age: number, more: Partial<WorldItem> = {}, shape: Card = disk, covered = false) {
  const { sink, parts } = recorder(0, 100 + age);
  if (covered) sink.riderBox = () => ({ x0: 2, y0: -3, x1: 4, y1: -1 });
  cindersStrike(item('hazard', { lordMark: true, card: 'A5', strikeBeat: 1, form: 'live',
    liveAt: 100, ...more }), shape, sink, n, w);
  return parts;
}

it('starts a single short spray on each Litany landing, never on the held tail', () => {
  const second = { strikeBeat: 2 };
  const onset = ticksOf(.75);
  expect(draw(0).some(p => p.shape === 'diamond')).toBe(true);
  expect(draw(ticksOf(.3) - 1)).toEqual([]);
  expect(draw(onset - 1, second)).toEqual([]);
  expect(draw(onset, second).some(p => p.shape === 'diamond')).toBe(true);
  expect(draw(ticksOf(1.05), second)).toEqual([]);
});

it('rebounds the censer at disk cutoff and leaves the delayed lance untouched', () => {
  const chain = { card: 'A6' };
  const landing = { ...disk, r: 1.4 };
  expect(draw(ticksOf(.4) - 1, chain, landing).some(p => p.shape === 'box')).toBe(true);
  expect(draw(ticksOf(.4), chain, landing)).toEqual([]);
  expect(draw(0, { ...chain, strikeBeat: 2 })).toEqual([]);
  expect(draw(0, chain, { ...landing, kind: 'wedge', dir: 1, half: .1 })).toEqual([]);
});

it('keeps both impacts inside the rim and off the rider, spent shells and holes', () => {
  for (const card of ['A5', 'A6']) {
    const parts = draw(6, { card });
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const pad = p.shape === 'box' || p.shape === 'diamond' ? Math.hypot(p.sx, p.sy) / 2 : Math.max(p.sx, p.sy);
      expect(Math.hypot(p.x - disk.x, p.y - disk.y) + pad).toBeLessThan(disk.r + n.outsetL - w.dark - w.pale);
    }
    expect(draw(6, { card }, disk, true)).toEqual([]);
    expect(draw(6, { card, seen: 'spent' })).toEqual([]);
    expect(draw(6, { card, form: 'tell' })).toEqual([]);
    expect(draw(6, { card, lordMark: undefined })).toEqual([]);
    expect(draw(6, { card }, { ...disk, hole: .3 })).toEqual([]);
  }
});
