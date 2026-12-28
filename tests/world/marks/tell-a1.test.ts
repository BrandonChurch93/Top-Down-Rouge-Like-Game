import { describe, expect, it } from 'vitest';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { furnaceTell } from '../../../src/world/marks/tell-a1';
import { item, recorder } from './raster';

const n = paintNumbers(true);
const w = widths(n, .025, true, .0125);
const lane = { kind: 'lane', square: true, x: 3, y: 2, x2: 3, y2: 5.4, r: .8 } as const;
const fan = { kind: 'wedge', x: 3, y: 5.6, r: 1.65, dir: -Math.PI / 2, half: 55 * Math.PI / 180, hole: 0 } as const;

function draw(card: Card, t: number, age = 0, run = 36, flags = 0) {
  const { sink, parts } = recorder(0, 100 + age);
  const row = item('hazard', { card: 'A1', form: 'tell', t, flags, liveAt: 100, endAt: 100 + run + ticksOf(.22) });
  const painted = furnaceTell(row, card, sink, n, w);
  return { painted, parts, bright: parts.filter(p => p.colour === n.palette.bright) };
}

describe('Furnace Lance', () => {
  it('runs a single forward arrow down the locked five-L lane', () => {
    const tips = [0, .5, 1].map(t => {
      const { bright, parts } = draw(lane, t);
      expect(bright.map(p => p.shape)).toEqual(['box', 'tri']);
      expect(bright[1]!.rot).toBeCloseTo(Math.PI / 2);
      for (const p of parts) {
        expect(p.y - p.sx / 2).toBeGreaterThanOrEqual(1.2 - 1e-9);
        expect(p.y + p.sx / 2).toBeLessThanOrEqual(6.2 + 1e-9);
        expect(p.sy).toBeLessThanOrEqual(1.6);
      }
      return bright[1]!.y + bright[1]!.sx / 2;
    });
    expect(tips[0]!).toBeLessThan(tips[1]!);
    expect(tips[1]!).toBeLessThan(tips[2]!);
    expect(tips[2]!).toBeGreaterThan(6);
  });

  it('uses the supplied bearing and reach even when rim clipping collapses both spine ends', () => {
    const short = { ...lane, y2: lane.y, way: Math.PI, reach: .55 };
    const { bright, parts } = draw(short, 1);
    expect(bright[1]!.rot).toBe(Math.PI);
    for (const p of parts) expect(Math.abs(p.x - lane.x) + p.sx / 2).toBeLessThanOrEqual(.55 + 1e-9);
    expect(draw({ ...short, reach: .01 }, 1).parts).toEqual([]);
  });

  it('shows two reverse crescents from lock, then advances only during actual travel', () => {
    const lock = draw(fan, 0, -90);
    expect(lock.bright).toHaveLength(2);
    expect(draw(fan, 1)).toEqual(lock);
    expect(draw(fan, 1, 18)).toEqual(draw(fan, 1, 4, 8));
    const late = draw(fan, 1, 7, 8);
    expect(late.bright[0]!.sx).toBeGreaterThan(lock.bright[0]!.sx);
    for (const p of late.parts) {
      expect([p.shape, p.x, p.y, p.rot]).toEqual(['sector', fan.x, fan.y, fan.dir]);
      expect(p.sx).toBeLessThanOrEqual(fan.r);
      expect(p.p0).toBeGreaterThan(0);
      expect(p.p0).toBeLessThan(fan.half);
    }
    expect(late.bright[0]!.sx).toBeLessThan(late.bright[1]!.sx * late.bright[1]!.p1);
  });

  it('steps both motions without advancing the delayed pair during the wind-up', () => {
    expect(draw(lane, .7, 0, 10, REDUCE_MOTION_BIT)).toEqual(draw(lane, .5));
    expect(draw(fan, 1, 7, 10, REDUCE_MOTION_BIT)).toEqual(draw(fan, 1, 5, 10));
  });
});
