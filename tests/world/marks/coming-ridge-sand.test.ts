import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { comingRidge } from '../../../src/world/marks/coming-ridge';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('leaves a clear crossing between the two painted heaps until the ridge becomes solid', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const wind = 'floor-la4/wind_0', grit = 'floor-la4/grit_0';
  const cut = { ...pack, frames: { [wind]: pack.frames[wind]!, [grit]: pack.frames[grit]! } };
  function draw(t: number, flags = 0, clipped = false, live = false) {
    const { sink, parts } = recorder();
    const heaps: { name: string; along: number; w: number }[] = [];
    sink.picture = (name, x, y, w, h, turn, _tint, _alpha, ax, ay) => {
      expect([ax, ay]).toEqual([.5, .5]);
      expect(turn).toBeCloseTo(Math.atan2(.8, .6));
      const along = .6*x + .8*y, across = .6*y - .8*x;
      expect(Math.abs(along) - w/2).toBeGreaterThan(0);
      expect(Math.hypot(Math.max(0, Math.abs(along) + w/2 - 1), Math.abs(across) + h/2)).toBeLessThan(.2);
      heaps.push({ name, along, w });
    };
    comingRidge(item('warning', { look: 'solid', shape: 'capsule', form: live ? 'live' : 'tell',
      card: 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger', t, flags,
      x: -.6, y: -.8, x2: .6, y2: .8, size: .2 }),
      clipped ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink);
    return { parts, heaps };
  }
  const wall = draw(.9, 0, true);
  expect(wall.parts.length).toBeGreaterThan(0);
  hold(cut);
  try {
    const start = draw(0), end = draw(1);
    expect(start.heaps.map(p => p.name)).toEqual(Array(6).fill(grit));
    expect(end.parts).toHaveLength(0);
    for (const side of [-1, 1]) {
      const sizes = (t: number) => draw(t).heaps.filter(p => p.name === wind && side*p.along > 0).map(p => p.w);
      expect(Math.max(...sizes(1))).toBeGreaterThan(Math.max(...sizes(.6)));
    }
    expect(draw(.4, REDUCE_MOTION_BIT)).toEqual(draw(.6, REDUCE_MOTION_BIT));
    expect(draw(.9, 0, true)).toEqual(wall);
    expect(draw(1, 0, false, true)).toEqual({ parts: [], heaps: [] });
  } finally { drop(cut); }
});
