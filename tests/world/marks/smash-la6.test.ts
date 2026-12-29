import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { smash } from '../../../src/world/marks/smash';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('seats one painted Behemoth collar during Column Crush, keeping the cuttable base at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'field-la6/enemy_la6_basalt_behemoth_strike';
  const frame = pack.frames[key]!;
  const sheet = { ...pack, frames: { [key]: frame } };
  const attack = item('hazard', { form: 'live', card: 'B2', smashLand: 'LA6', liveAt: 10, endAt: 16 });
  const disk = { kind: 'round', x: 3, y: 4, r: 2, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 10);
  const feet: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect([name, x, rot]).toEqual([key, disk.x, Math.PI / 2]);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([178, 232]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([124, 166]);
    expect(y1 - y0).toBeLessThan(.44 * disk.r);
    feet.push(y + x1 - x);
  } };
  smash(attack, disk, draw);
  expect(parts.some(p => p.colour === 0x775546)).toBe(true);
  hold(sheet);
  try {
    for (let now = 9; now <= 16; now++) {
      parts.length = 0;
      smash(attack, disk, { ...draw, now });
      if (now < 10 || now >= 16) { expect(parts).toHaveLength(0); continue; }
      const fallback = recorder(.01, now);
      smash(attack, disk, fallback.sink);
      const base = fallback.parts.find(p => p.colour === 0x775546)!;
      expect(feet.at(-1)).toBeCloseTo(base.y + (.012 + .085) * disk.r);
      expect(parts).toEqual(fallback.parts.slice(0, -7));
    }
    expect(feet).toHaveLength(6);
    parts.length = 0;
    smash(attack, disk, cutSink(draw, lessOf([[1, 0, disk.x]]), .001));
    expect(parts.some(p => p.colour === 0x775546)).toBe(true);
    expect(feet).toHaveLength(6);
  } finally { drop(sheet); }
});
