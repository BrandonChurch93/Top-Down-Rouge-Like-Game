import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { spill } from '../../../src/world/marks/spill';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('drops and settles one slag caltrop inside the Ember Vault stripes, never across a cut', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const rock = 'props-la6/medium', seam = 'floor-la6/fissure';
  const art = { ...pack, frames: { [rock]: pack.frames[rock]!, [seam]: pack.frames[seam]! } };
  const trap = item('hazard', { form: 'live', spillLand: 'LA6', card: 'M3', liveAt: 10, endAt: 110 });
  const patch = { kind: 'round', x: 2, y: 1, r: .7, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 10);
  const crops: string[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    const frame = pack.frames[name]!;
    expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual(name === rock ? [84, 146] : [10, 56]);
    expect(frame.h*(ay! + (y0-y)/sy)).toBeCloseTo(0);
    expect(frame.h*(ay! + (y1-y)/sy)).toBeCloseTo(name === rock ? 52 : 46);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const c = Math.cos(rot), s = Math.sin(rot);
      expect(Math.hypot(x-patch.x + u*c-v*s, y-patch.y + u*s+v*c)).toBeLessThan(.62*patch.r);
    }
    crops.push(name);
    sink.add('box', x, y, x1-x0, y1-y0, rot, 0xffffff, 1);
  } };
  spill(trap, patch, draw, 0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  hold(art);
  try {
    const pose = (tick: number, flags = 0) => {
      parts.length = crops.length = 0;
      spill({ ...trap, flags }, patch, { ...draw, now: tick }, (tick-10)/100);
      expect(crops).toEqual([rock, rock, rock, rock, seam]);
      return parts.slice();
    };
    const start = pose(10), land = pose(14), kick = pose(17), rest = pose(20);
    expect(start[0]!.y).toBeLessThan(land[0]!.y);
    expect(kick[0]!.rot).toBeGreaterThan(rest[0]!.rot);
    expect(pose(10, REDUCE_MOTION_BIT)).toEqual(rest);
    parts.length = crops.length = 0;
    spill(trap, patch, { ...draw, now: 110 }, 1);
    expect(parts).toHaveLength(0);
    spill(trap, patch, cutSink(draw, lessOf([[1, 0, 1.9]]), .001), 0);
    expect(crops).toHaveLength(0);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
  } finally { drop(art); }
});
