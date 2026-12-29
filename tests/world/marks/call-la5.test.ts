import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { callLA5 } from '../../../src/world/marks/call-la5';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { warning } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder, sidesOf } from './raster';

it('pulls Drift Summon snow inward over the opening crust without touching the neutral rim', () => {
  const x = -1, y = 2, r = .35;
  const frames = [0, .5, 1].map(t => {
    const { sink, parts } = recorder();
    callLA5(sink, x, y, r, t);
    let snow = 0, crack = 0;
    for (const part of parts) {
      if (part.shape === 'sector') {
        snow = Math.max(snow, Math.hypot(part.x - x, part.y - y) + Math.max(part.sx, part.sy));
      } else {
        for (const s of sidesOf(part).sides) crack = Math.max(crack, Math.hypot(s.ax - x, s.ay - y));
      }
    }
    expect(Math.max(snow, crack)).toBeLessThan(.85 * r);
    return { snow, crack };
  });
  expect(frames[0]!.snow).toBeGreaterThan(frames[1]!.snow);
  expect(frames[1]!.snow).toBeGreaterThan(frames[2]!.snow);
  expect(frames[2]!.snow).toBeGreaterThan(0);
  expect(frames[1]!.crack).toBeGreaterThan(frames[0]!.crack);
  expect(frames[2]!.crack).toBeGreaterThan(frames[1]!.crack);
});

it('turns two painted snow curls inside the neutral tell only, leaving the floor open', () => {
  const key = 'fx-frost/breath-45';
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const r = .35;
  function draw(t: number, flags = 0, live = false) {
    const row = item('warning', { look: 'neutral', shape: 'circle', card: 'Drift Summon, Blizzard Caller', mark: 'spot',
      form: live ? 'live' : 'tell', size: r, t, flags });
    const { sink, parts } = recorder(.01);
    const snow: number[][] = [];
    sink.picture = (name, x, y, w, h, rot, _tint, alpha, ax, ay) => {
      expect(name).toBe(key);
      expect([ax, ay]).toEqual([.5, .5]);
      expect(alpha).toBeGreaterThan(0);
      const reach = Math.hypot(x,y), bound = Math.hypot(w,h)/2;
      expect(reach + bound).toBeLessThan(.85*r);
      expect(reach - bound).toBeGreaterThan(.14*r);
      snow.push([reach, rot, x, y]);
    };
    warning(row, sink);
    const rim = recorder(.01);
    warning({ ...row, card: undefined }, rim.sink);
    expect(rim.parts.length).toBeGreaterThan(0);
    expect(parts).toEqual(rim.parts);
    return snow;
  }
  hold(cut);
  try {
    const start = draw(0), mid = draw(.5), end = draw(1);
    expect(start).toHaveLength(6);
    for (const [i,p] of start.entries()) {
      expect(p[0]).toBeGreaterThan(mid[i]![0]!);
      expect(mid[i]![0]).toBeGreaterThan(end[i]![0]!);
      expect(end[i]![1]! - p[1]!).toBeCloseTo(4.6);
      expect(p[2]).toBeCloseTo(-start[(i+3)%6]![2]!);
      expect(p[3]).toBeCloseTo(-start[(i+3)%6]![3]!);
    }
    expect(draw(.02, REDUCE_MOTION_BIT)).toEqual(mid);
    expect(draw(1, 0, true)).toHaveLength(0);
    const wall = recorder(.01);
    callLA5(cutSink(wall.sink, lessOf([[1,0,0]]), .001), 0, 0, r, .5);
    expect(wall.parts.length).toBeGreaterThan(0);
    for (const p of wall.parts) for (const s of sidesOf(p).sides) {
      expect(Math.min(s.ax,s.bx)).toBeGreaterThanOrEqual(-1e-7);
    }
  } finally { drop(cut); }
});
