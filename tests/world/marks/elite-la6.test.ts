import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, outline, recorder } from './raster';

it('mirrors two isolated Champion edges inside the moving box only while the rush is live', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'field-la6/enemy_la6_dread_champion';
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const lane = { kind: 'lane', x: -3, y: -4, x2: 3, y2: 4, r: .6 } as const;
  const rush = item('hazard', { card: 'Twin-Blade Rush, Dread Champion', form: 'live', liveAt: 10, endAt: 20 });
  const { sink, parts } = recorder();
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([224, 320]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy))).sort((a,b) => a-b)).toEqual([95, 135]);
    expect(Math.sign(sy)).toBe(Math.sign(-.8 * x + .6 * y));
    sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
  } };
  const render = (now: number, depth = 1, flags = 0, into = draw) => {
    parts.length = 0;
    const liveBox = { x: 0, y: 0, hx: .3 * depth, hy: .4 * depth, w: lane.r };
    eliteContact({ ...rush, liveBox, flags }, lane, Object.assign(into, { now }));
    return parts.slice();
  };
  expect(render(15).filter(p => p.shape === 'diamond')).toHaveLength(6);
  hold(sheet);
  try {
    expect(render(9)).toHaveLength(0);
    expect(render(20)).toHaveLength(0);
    for (const depth of [.12, 1, 2.8]) for (let now = 10; now < 20; now++) {
      const blades = render(now, depth);
      expect(blades.map(p => p.shape)).toEqual(['box', 'box']);
      for (const blade of blades) for (const {x, y} of outline(blade, 4)) {
        const along = .6 * x + .8 * y, across = -.8 * x + .6 * y;
        expect(along).toBeGreaterThanOrEqual(-.5 * depth - 1e-8);
        expect(along).toBeLessThanOrEqual(.25 * depth + 1e-8);
        expect(Math.abs(across)).toBeLessThanOrEqual(lane.r + 1e-8);
        expect(Math.sign(across)).toBe(Math.sign(-.8 * blade.x + .6 * blade.y));
      }
    }
    expect(render(10)).not.toEqual(render(15));
    expect(render(10, 1, REDUCE_MOTION_BIT)).toEqual(render(15));
    // A wall parallel to the lane clips one sword, not its mirror.
    const beside = render(15, 1, 0, cutSink(draw, lessOf([[-.8, .6, -.39]]), .001));
    expect(beside.filter(p => p.colour === 0xffffff)).toEqual([render(15)[1]]);
    const covered = (across: number) => beside.some(p => inPart(p, -.06 - .8*across, -.08 + .6*across));
    expect(covered(-.38)).toBe(true);
    expect(covered(-.40)).toBe(false);
    const clipped = render(15, 1, 0, cutSink(draw, lessOf([[1, 0, 0]]), .001));
    expect(clipped.length).toBeGreaterThan(0);
    expect(clipped.some(p => p.colour === 0xffffff)).toBe(false);
  } finally { drop(sheet); }
});
