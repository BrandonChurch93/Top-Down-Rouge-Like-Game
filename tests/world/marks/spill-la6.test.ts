import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';

it('cools one painted Tithe pour inside the striped patch, reverting at cast and wall cuts', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'field-la6/enemy_la6_ashen_tithe_rider_strike';
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const patch = { kind: 'round', x: 2, y: 3, r: .6, hole: 0 } as const;
  const live = item('hazard', { card: 'R1', form: 'live', spillLand: 'LA6', liveAt: 20, endAt: 200 });
  const { sink, parts } = recorder(.01);
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, add, x0, y0, x1, y1) {
    expect([name, add]).toEqual([key, true]);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([80, 118]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([90, 112]);
    sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
  } };
  const render = (now: number, flags = 0, into = draw) => {
    parts.length = 0;
    spill({ ...live, flags }, patch, Object.assign(into, { now }), (now - 20) / 180);
    return parts.slice();
  };
  const fallback = render(20);
  expect(fallback.at(-1)?.colour).toBe(0xffed9c);
  hold(sheet);
  try {
    expect(render(19)).toHaveLength(0);
    expect(render(200)).toHaveLength(0);
    const hot = render(20), cold = render(199);
    expect(hot.slice(0, 6)).toEqual(fallback.slice(0, 6));
    expect(hot.filter(p => p.shape === 'box')).toHaveLength(1);
    for (const point of outline(hot.at(-1)!, 4)) {
      expect(Math.hypot(point.x - patch.x, point.y - patch.y)).toBeLessThan(.46 * patch.r);
    }
    expect(cold.at(-1)!.sx).toBeLessThan(hot.at(-1)!.sx);
    expect(cold.at(-1)!.alpha).toBeLessThan(hot.at(-1)!.alpha);
    expect(render(20, REDUCE_MOTION_BIT)).toEqual(render(110));
    for (const cut of [lessOf([[-1, 0, -2]]), keepOf([[0, 1, 3]])]) {
      const clipped = render(20, 0, cutSink(draw, cut, .001));
      expect(clipped.some(p => p.colour === 0xffffff)).toBe(false);
      expect(clipped.some(p => p.colour === 0xffed9c)).toBe(true);
    }
  } finally { drop(sheet); }
});
