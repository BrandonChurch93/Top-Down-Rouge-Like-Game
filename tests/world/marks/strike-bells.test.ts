import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { bellsStrike } from '../../../src/world/marks/strike-bells';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 96);
const tap = 100;
const on = ticksOf(0.22);
const off = ticksOf(0.8);
const band = { kind: 'wedge' as const, x: 2, y: -1, dir: 2.9, half: 147.5 * Math.PI / 180, hole: 2.075, r: 2.725 };

it('grows only the packed bluebell inside the active band and clips obstructed sprouts as shapes', () => {
  const key = 'arena-la7/rim_3';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  function flowers(age: number, flags = 0, wall = false) {
    const { sink, parts } = recorder(w.point, tap + age);
    const blooms: number[][] = [];
    const part: PictureSink['part'] = (frame, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      expect(rot).toBe(0);
      expect((ax! + (x1-x)/Math.abs(sx))*48).toBeCloseTo(15);
      expect((ay! + (y1-y)/sy)*64).toBeCloseTo(21);
      const radius = Math.hypot(x-band.x, y-band.y);
      const extent = Math.hypot(x1-x0, y1-y0)/2;
      expect(radius-extent).toBeGreaterThan(band.hole);
      expect(radius+extent).toBeLessThan(band.r);
      const angle = Math.acos(Math.cos(Math.atan2(y-band.y, x-band.x)-band.dir));
      expect(angle + Math.asin(extent/radius)).toBeLessThan(band.half);
      if (wall) expect(x0).toBeGreaterThan(band.x);
      blooms.push([x, y, sy]);
    };
    const into = Object.assign(sink, { part });
    const mark = item('hazard', { lordMark: true, card: 'G3', form: 'live', liveAt: tap, flags });
    bellsStrike(mark, band, wall ? cutSink(into, lessOf([[1, 0, band.x]]), .001) : into, n, w);
    return { blooms, parts };
  }
  const bare = flowers(on);
  expect(bare.parts.some(p => p.shape === 'disc')).toBe(true);
  hold(art);
  try {
    const grown = flowers(off-1);
    expect(grown.blooms).toHaveLength(bare.parts.filter(p => p.colour === 0x8dcaff).length);
    expect(flowers(on).blooms[0]![2]).toBeLessThan(grown.blooms[0]![2]!);
    expect(flowers(on, REDUCE_MOTION_BIT)).toEqual(grown);
    expect(flowers(on-1).blooms).toHaveLength(0);
    expect(flowers(off).blooms).toHaveLength(0);
    const cut = flowers(off-1, 0, true);
    expect(cut.blooms.length).toBeGreaterThan(0);
    expect(cut.blooms.length).toBeLessThan(grown.blooms.length);
  } finally { drop(art); }
});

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
