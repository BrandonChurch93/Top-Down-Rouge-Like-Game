import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('curls only the three Marsh Leech tails on the live striped Spawn Spill patch', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'field-la3/enemy_la3_marsh_leech';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const row = item('hazard', { look: 'circle.Graze', form: 'live', mark: 'patch', card: 'R1', size: .7,
    spillLand: 'LA3', liveAt: 10, endAt: 70 });
  function paint(now: number, flags = 0, wall = false, plain = false) {
    const { sink, parts } = recorder(.01, now);
    const turns: number[] = [];
    const draw: PictureSink = { ...sink,
      picture() { throw Error('whole leech on a patch'); },
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect(frame.w*(ax! + (x0-x)/sx)).toBeCloseTo(0);
        expect(frame.w*(ax! + (x1-x)/sx)).toBeCloseTo(50);
        expect(frame.h*(ay! + (y0-y)/sy)).toBeCloseTo(23);
        expect(frame.h*(ay! + (y1-y)/sy)).toBeCloseTo(105);
        expect(Math.hypot(x, y) + Math.hypot(x1-x, y1-y)).toBeLessThan(row.size);
        turns.push(rot);
      },
    };
    hazard({ ...row, flags, spillLand: plain ? undefined : 'LA3' },
      wall ? cutSink(draw, keepOf([[1, 0, .24]]), .001) : draw);
    return { turns, parts };
  }
  hold(cut);
  try {
    const start = paint(10);
    expect(start.turns).toHaveLength(3);
    expect(start.parts.some(p => p.shape === 'box')).toBe(true);
    expect(start.parts).toEqual(paint(10, 0, false, true).parts);
    expect(paint(15).turns).not.toEqual(start.turns);
    expect(paint(15, REDUCE_MOTION_BIT).turns).toEqual(paint(40).turns);
    expect(paint(9).turns).toHaveLength(0);
    expect(paint(70).turns).toHaveLength(0);
    const clipped = paint(10, 0, true);
    expect(clipped.turns).toHaveLength(2);
    expect(clipped.parts.some(p => p.colour === 0x594329)).toBe(true);
  } finally { drop(cut); }
  expect(paint(10).parts.some(p => p.colour === 0x594329)).toBe(true);
});
