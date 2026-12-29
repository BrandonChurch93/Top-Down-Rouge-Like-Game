import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { smelterStrike } from '../../../src/world/marks/strike-smelter';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

const n = paintNumbers();
const live = item('hazard', { lordMark: true, card: 'A3', form: 'live', mark: 'ring.front' });
const ring = { kind: 'round', x: 3, y: -2, hole: 4.5, r: 6 } as const;

it('Bellows fire follows both shrinking live bands, including their partial starts and cutoffs', () => {
  for (const [hole, r, inner, outer] of [
    [4.5, 6, 5.6, 6], [4.5, 6, 4.5, 5.1], [1, 2.2, 1.8, 2.2], [1, 2.2, 1, 1.6],
  ] as const) {
    const { sink, parts } = recorder(1 / 64);
    smelterStrike({ ...live, part: { inner, outer } }, { ...ring, hole, r }, sink, n, widths(n, sink.pointL));
    expect(parts.some(p => p.colour !== n.edge)).toBe(true);
    for (const p of parts) {
      const distance = Math.hypot(p.x - ring.x, p.y - ring.y);
      const reach = p.shape === 'disc' ? p.sx : Math.hypot(p.sx, p.sy) / 2;
      expect(distance - reach).toBeGreaterThan(inner);
      expect(distance + reach).toBeLessThan(outer);
    }
  }
});

it('the printed ring alone, waiting beat and spent shell carry no fire', () => {
  const { sink, parts } = recorder(1 / 64);
  const part = { inner: 5, outer: 5.6 };
  for (const mark of [live, { ...live, part, form: 'tell' }, { ...live, part, seen: 'spent' }] as const) {
    smelterStrike(mark, ring, sink, n, widths(n, sink.pointL));
  }
  expect(parts).toHaveLength(0);
});

it('keeps the shared flame crop within each moving front, including under Reduce Motion', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const key = 'fx-steel/spark-1', frame = pack.frames[key]!;
  const fire = { ...pack, frames: { [key]: frame } };
  const { sink, parts } = recorder(1/64);
  const w = widths(n, sink.pointL);
  const forks: number[][] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect(frame.w*(ax! + (x0-x)/sx)).toBeCloseTo(0);
    expect(frame.w*(ax! + (x1-x)/sx)).toBeCloseTo(56);
    expect([y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy)))).toEqual(sy < 0 ? [123, 77] : [77, 123]);
    const mid = Math.hypot(x-ring.x, y-ring.y), reach = Math.hypot(x1-x, y1-y);
    forks.push([mid-reach, mid+reach, x, y, rot, sy]);
  } };
  hold(fire);
  try {
    for (const [hole, r, inner, outer, count] of [[4.5, 6, 5, 5.6, 14], [1, 2.2, 1.3, 1.9, 4]] as const) {
      const pose = (flags: number) => {
        smelterStrike({ ...live, part: { inner, outer }, flags }, { ...ring, hole, r }, draw, n, w);
        expect(forks).toHaveLength(count);
        for (const f of forks) {
          expect(f[0]).toBeGreaterThan(inner);
          expect(f[1]).toBeLessThan(outer);
        }
        return forks.splice(0);
      };
      expect(pose(REDUCE_MOTION_BIT)).toEqual(pose(0));
    }
    parts.length = 0;
    smelterStrike(live, ring, draw, n, w);
    expect(forks).toHaveLength(0);
    smelterStrike({ ...live, part: { inner: 5, outer: 5.08 } }, ring, draw, n, w);
    expect(forks).toHaveLength(0);
    expect(parts.some(p => p.shape === 'sector')).toBe(true);
    smelterStrike({ ...live, part: { inner: 5, outer: 5.6 } }, ring, cutSink(draw, lessOf([[1, 0, ring.x]]), .001), n, w);
    expect(forks.length).toBeGreaterThan(0);
    expect(forks.every(f => f[2]! > ring.x)).toBe(true);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
  } finally { drop(fire); }
});
