import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { widths } from '../../../src/world/marks/paint';
import { dunesStrike } from '../../../src/world/marks/strike-dunes';
import { item, recorder } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);
const live = { lordMark: true, form: 'live', liveAt: 100, endAt: 128 } as const;

it('holds the painted wind and grit inside the live fronts and clears them at cuts and the rider', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const wind = 'floor-la4/wind_1', grit = 'floor-la4/grit_2';
  const sheet = { ...pack, frames: { [wind]: pack.frames[wind]!, [grit]: pack.frames[grit]! } };
  const lane = { kind: 'lane', square: true, x: 0, y: 4, x2: 0, y2: -4, r: 1.2 } as const;
  const disk = { kind: 'round', x: 0, y: 0, r: 1, hole: 0 } as const;
  const liveBox = { x: 0, y: 0, hx: 0, hy: -.075, w: lane.r };
  function draw(card: string, now: number, flags = 0, mode = '') {
    const { sink, parts } = recorder(1/96, now);
    const stamps: [string, number, number, number, number][] = [];
    if (mode === 'rider') sink.riderBox = () => ({ x0: -2, x1: 2, y0: -2, y1: 2 });
    sink.picture = (key, x, y, sx, sy, rot) => {
      stamps.push([key, x, y, sx, sy]);
      const c = Math.cos(rot), s = Math.sin(rot);
      for (const u of [-sx/2, sx/2]) for (const v of [-sy/2, sy/2]) {
        const px = x + u*c - v*s, py = y + u*s + v*c;
        if (card === 'D2') {
          expect(rot).toBeCloseTo(0);
          expect(Math.abs(px)).toBeLessThan(lane.r);
          expect(py).toBeGreaterThan(liveBox.hy + Math.min(w.pale, -.5*liveBox.hy));
          expect(py).toBeLessThan(-liveBox.hy);
        } else expect(Math.hypot(px, py)).toBeLessThan(disk.r);
      }
    };
    const into = mode === 'cut' ? cutSink(sink, lessOf([[0, 1, 0]]), .001) : sink;
    dunesStrike(item('hazard', { ...live, card, liveBox, flags }), card === 'D2' ? lane : disk, into, n, w);
    if (mode === 'cut') expect(parts.some(p => p.colour === 0xe4a552)).toBe(true);
    return stamps;
  }
  hold(sheet);
  try {
    expect(draw('D2', 101).map(p => p[0])).toEqual(Array(7).fill(wind));
    expect(new Set(draw('D3', 117).map(p => p[0]))).toEqual(new Set([wind, grit]));
    for (const card of ['D2', 'D3']) {
      expect(draw(card, 117)).not.toEqual(draw(card, 126));
      expect(draw(card, 117, REDUCE_MOTION_BIT)).toEqual(draw(card, 121));
      expect(draw(card, 117, 0, 'rider')).toEqual([]);
    }
    expect(draw('D2', 110, 0, 'cut')).toEqual([]);
  } finally { drop(sheet); }
});

it('D2 rolls across the actual box, clear of the bright leading line and both exits', () => {
  const lane = { kind: 'lane', square: true, x: 1, y: 6, x2: 1, y2: -4, r: 1.2 } as const;
  for (const half of [.075, .375]) {
    const liveBox = { x: 1, y: 3, hx: 0, hy: -half, w: 1.2 };
    const { sink, parts } = recorder(1 / 96, 110);
    dunesStrike(item('hazard', { ...live, card: 'D2', liveBox }), lane, sink, n, w);
    expect(parts.some(p => p.x < .3)).toBe(true);
    expect(parts.some(p => p.x > 1.7)).toBe(true);
    for (const p of parts) {
      expect(Math.abs(p.x - 1) + p.sy).toBeLessThan(1.2);
      expect(p.y - p.sx).toBeGreaterThanOrEqual(3 - half + Math.min(w.pale, half / 2) - 1e-8);
      expect(p.y + p.sx).toBeLessThan(3 + half);
    }
  }
});

it('D3 erupts only inside the final disk, not on the harmless seam or before damage', () => {
  const disk = { kind: 'round', x: -2, y: 4, r: 1.25, hole: 0 } as const;
  const row = item('hazard', { ...live, card: 'D3' });
  const { sink, parts } = recorder(1 / 96, 117);
  for (const skip of [item('prop', { ...live, card: 'D3' }),
    { ...row, form: 'tell' }, { ...row, seen: 'spent' as const }, { ...row, lordMark: undefined }]) {
    dunesStrike(skip, disk, sink, n, w);
  }
  expect(parts).toHaveLength(0);
  dunesStrike(row, disk, sink, n, w);
  expect(parts.length).toBeGreaterThan(0);
  for (const p of parts) expect(Math.hypot(p.x + 2, p.y - 4) + Math.max(p.sx, p.sy)).toBeLessThan(disk.r);
  parts.length = 0;
  sink.riderBox = () => ({ x0: -4, x1: 0, y0: 2, y1: 6 });
  dunesStrike(row, disk, sink, n, w);
  expect(parts).toHaveLength(0);
});
