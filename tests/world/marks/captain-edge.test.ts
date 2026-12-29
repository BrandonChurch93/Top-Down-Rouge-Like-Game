import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the painted falchion inside the locked cleave, including a narrow turn across the angle seam', () => {
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const key = 'body-la1-ironclad-captain/cleave-tell-4';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const dir = 3.05, r = 2.5;
  function paint(now: number, half: number, wall = false, flags = 0) {
    const { sink, parts } = recorder(.01, now);
    const blades: { angle: number; alpha: number }[] = [];
    const angle = (x: number, y: number) => Math.atan2(y*Math.cos(dir)-x*Math.sin(dir), x*Math.cos(dir)+y*Math.sin(dir));
    const part: PictureSink['part'] = (name, x, y, w, h, rot, _tint, alpha, ax, ay, _add, l, top, right, bottom) => {
      expect(name).toBe(key);
      expect(((l-x)/w + ax!) * 132).toBeCloseTo(43);
      expect(((right-x)/w + ax!) * 132).toBeCloseTo(98);
      expect(((top-y)/h + ay!) * 151).toBeCloseTo(0);
      expect(((bottom-y)/h + ay!) * 151).toBeCloseTo(33);
      for (const u of [l-x, right-x]) for (const v of [top-y, bottom-y]) {
        const px = x + u*Math.cos(rot) - v*Math.sin(rot), py = y + u*Math.sin(rot) + v*Math.cos(rot);
        expect(Math.hypot(px, py)).toBeLessThan(r);
        expect(Math.abs(angle(px, py))).toBeLessThan(half);
      }
      blades.push({ angle: angle(x, y), alpha });
    };
    const into = wall ? cutSink(sink, lessOf([[0, 1, 0]]), .01) : sink;
    Object.assign(into, { part });
    eliteContact(item('hazard', { card: 'Heavy Cleave, Ironclad Captain', form: 'live', liveAt: 30, endAt: 50, flags }),
      { kind: 'wedge', x: 0, y: 0, hole: 0, dir, half, r }, into);
    return { blades, parts };
  }
  const half = 55 * Math.PI / 180, clipped = paint(40, half, true);
  hold(cut);
  try {
    for (const width of [half, .32]) {
      const start = paint(30, width), finish = paint(45, width);
      expect(start.blades).toHaveLength(1);
      expect(start.blades[0]!.angle).toBeGreaterThan(0);
      expect(finish.blades[0]!.angle).toBeLessThan(0);
      expect(finish.blades[0]!.alpha).toBeCloseTo(.5);
      expect(finish.parts.some(p => p.colour === 0xbe2636)).toBe(true);
    }
    expect(paint(30, half, false, REDUCE_MOTION_BIT)).toEqual(paint(40, half));
    expect(paint(40, half, true)).toEqual(clipped);
    expect(paint(50, half)).toEqual({ blades: [], parts: [] });
  } finally { drop(cut); }
});
