import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { rakeNorth } from '../../../src/world/marks/rake-north';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it.each([
  { land: 'LA5', body: 'frost-draugr', crop: [178, 37, 287, 67], hand: 1 },
  { land: 'LA6', body: 'ash-thrall', crop: [173, 65, 253, 15], hand: -1 },
])('$land sweeps one painted blade within both locks, reverting to cuttable steel at walls', ({
  land, body, crop, hand,
}) => {
  const name = land.toLowerCase();
  const key = `body-${name}-giant-${body}/hook-strike-1`;
  const pack = JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const draw = (age: number, flags = 0, dir = .25, half = 55*Math.PI/360, wall = false) => {
    const fan = { kind: 'wedge', x: 2, y: -1, dir, half, r: .75, hole: 0 } as const;
    const mark = item('hazard', { card: 'Raking Pair, elite Swarmer', contactLand: land,
      form: 'live', liveAt: 30, endAt: 36, flags });
    const { sink, parts } = recorder(.01, 30 + age);
    const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
      part(id, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect([id, tint, alpha]).toEqual([key, 0xffffff, 1]);
        const u = (p: number) => Math.round(frame.w * (ax! + (p-x)/sx));
        const v = (p: number) => Math.round(frame.h * (ay! + (p-y)/sy));
        expect([u(x0), v(y0), u(x1), v(y1)]).toEqual(crop);
        sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
      },
    };
    rakeNorth(mark, fan, wall ? cutSink(out, keepOf([[1, 0, fan.x + .7*fan.r]]), .001) : out);
    if (parts.some(p => p.colour === 0xffffff)) {
      expect(parts).toHaveLength(2);
      const grip = parts[0]!;
      expect(grip.rot).toBeCloseTo(dir + hand * (flags ? 0 : age/6 - .5) * half);
      for (const p of parts) for (const q of outline(p)) expect(outside(fan, q.x, q.y)).toBeLessThan(1e-7);
    }
    return parts;
  };
  expect(draw(3).some(p => p.shape === 'tri')).toBe(true);
  hold(sheet);
  try {
    for (const dir of [3.08, 3.08 + 35*Math.PI/180]) for (const half of [55*Math.PI/360, .15]) {
      for (const age of [0, 1, 2, 3, 4, 5, 5.99]) expect(draw(age, 0, dir, half).at(-1)?.colour).toBe(0xffffff);
    }
    expect(draw(0, REDUCE_MOTION_BIT)).toEqual(draw(5, REDUCE_MOTION_BIT));
    expect(draw(-1)).toEqual([]);
    expect(draw(6)).toEqual([]);
    const clipped = draw(3, 0, 0, .48, true);
    expect(clipped.some(p => p.colour === 0xffffff)).toBe(false);
    expect(clipped.some(p => p.colour !== 0x110f18)).toBe(true);
  } finally { drop(sheet); }
});
