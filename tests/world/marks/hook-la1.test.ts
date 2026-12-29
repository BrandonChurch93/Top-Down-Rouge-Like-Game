import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { hookLA1 } from '../../../src/world/marks/hook-la1';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from './raster';

it.each([1, -1] as const)('wraps only the Boar’s steel under the original bevel and notch, facing %i', side => {
  const key = 'body-la1-giant-boar-raider/hook-strike-1';
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const x = 3, y = -1, span = .7, angle = 2.7;
  const { sink, parts } = recorder();
  let strips = 0;
  const out: typeof sink & Pick<PictureSink, 'part'> = { ...sink,
    part(id, px, py, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      const pivot = parts[0]!;
      expect(parts.at(-1)?.colour).toBe(0x987563);
      expect([id, tint, alpha, Math.sign(sy)]).toEqual([key, 0xffffff, pivot.alpha, -side]);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-px)/sx))))
        .toEqual([106 + 12*strips, 118 + 12*strips]);
      expect(Math.round(frame.h * ay!)).toBe([60, 60, 58, 55, 50][strips]);
      expect(Math.hypot(px-pivot.x, py-pivot.y)).toBeCloseTo(.31*span);
      for (const u of [x0-px, x1-px]) for (const v of [y0-py, y1-py]) {
        const dx = px-x + u*Math.cos(rot) - v*Math.sin(rot);
        const dy = py-y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(dx, dy)).toBeLessThan(span/2);
      }
      strips++;
    },
  };
  hookLA1(out, x, y, angle, span, 0, side);
  expect(strips).toBe(0);
  expect(parts.splice(0)[2]?.colour).toBe(0xc5b6a7);
  hold(sheet);
  try {
    for (const t of [0, .5, .99, 1]) {
      hookLA1(sink, x, y, angle, span, t, side);
      const plain = parts.splice(0);
      strips = 0;
      hookLA1(out, x, y, angle, span, t, side);
      expect(strips).toBe(t === 1 ? 0 : 5);
      expect(parts.splice(0)).toEqual(plain.filter(p => p.colour !== 0xc5b6a7));
    }
    const wall = cutSink(out, keepOf([[1, 0, x + .22*span]]), .001);
    hookLA1(wall, x, y, 0, span, 0, side);
    expect(strips).toBe(0);
    expect(parts.some(p => p.colour === 0xc5b6a7)).toBe(true);
  } finally { drop(sheet); }
});
