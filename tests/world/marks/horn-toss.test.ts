import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, recorder } from './raster';

it('keeps the Wastes grit and glass inside their moving black edges only during the fissure', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const grit = 'floor-la4/grit_1', glass = 'field-la4/enemy_la4_obsidian_scarab_guard';
  const sheet = { ...pack, frames: { [grit]: pack.frames[grit]!, [glass]: pack.frames[glass]! } };
  const row = item('hazard', { card: 'Horn-Toss Fissure, Obsidian Scarab-Guard',
    mark: 'fissure', form: 'live', liveAt: 10, endAt: 20 });
  function draw(now: number, length = 4, width = 1, wall = false, it = row) {
    const { sink, parts } = recorder(0, now);
    const crops: string[] = [];
    const c = .8, s = .6;
    const paint: PictureSink = { ...sink, part(key, x, y, _sx, _sy, a, _tint, _alpha, _ax, _ay, add, l, t, r, b) {
      expect(add).toBe(false);
      const edge = parts.at(-1)!;
      expect(edge.colour).toBe(0x14121a);
      for (const u of [l-x, r-x]) for (const v of [t-y, b-y]) {
        const px = x + u*Math.cos(a) - v*Math.sin(a), py = y + u*Math.sin(a) + v*Math.cos(a);
        expect(inPart(edge, px, py)).toBe(true);
        expect(Math.abs(px*c + py*s)).toBeLessThan(length/2);
        expect(Math.abs(py*c - px*s)).toBeLessThan(width/2);
        if (wall) expect(px).toBeGreaterThan(0);
      }
      crops.push(key);
    } };
    eliteContact(it, { kind: 'lane', square: true, reach: 0, r: width/2,
      x: -c*length/2, y: -s*length/2, x2: c*length/2, y2: s*length/2 },
      wall ? cutSink(paint, lessOf([[1, 0, 0]]), .001) : paint);
    return { parts, crops };
  }
  const bare = draw(15);
  expect(bare.parts.filter(p => p.shape === 'tri')).toHaveLength(10);
  hold(sheet);
  try {
    for (const tick of [10, 15, 19]) for (const length of [.45, 4]) {
      const { parts, crops } = draw(tick, length, 1.6);
      expect(crops).toEqual([grit, grit, glass, glass, glass, glass, grit, grit, grit, grit]);
      expect(parts.filter(p => p.shape === 'tri')).toHaveLength(5);
    }
    expect(draw(15).parts).toEqual(bare.parts.filter(p => p.shape === 'box' || p.colour === 0x14121a));
    expect(draw(10, 4, 1, false, { ...row, flags: REDUCE_MOTION_BIT })).toEqual(draw(15));
    const cut = draw(10, 4, 1, true);
    expect(cut.crops.length).toBeGreaterThan(0);
    expect(cut.parts.some(p => p.colour === 0x8cb8b0)).toBe(true);
    expect(draw(20)).toEqual({ parts: [], crops: [] });
    expect(draw(15, 4, 1, false, { ...row, mark: 'bracket' })).toEqual({ parts: [], crops: [] });
  } finally { drop(sheet); }
});
