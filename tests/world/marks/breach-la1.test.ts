import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('breaks Keep masonry and ram oak only inside the live Wall Breaker landing', () => {
  const block = 'walls-la1/block_heap_chunks', ram = 'body-la1-giant-battering-rammer/breaker-strike-2';
  const pack = JSON.parse(readFileSync('public/assets/la1/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [block]: pack.frames[block]!, [ram]: pack.frames[ram]! } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA1', card: 'G3', liveAt: 10, endAt: 19 });
  const circle = { kind: 'round', x: 0, y: 0, r: 2, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 14);
  const pictures: string[] = [];
  let wall = -Infinity;
  function inside(key: string, x: number, y: number, w: number, h: number) {
    const reach = Math.hypot(w, h) / 2;
    expect(Math.hypot(x, y) + reach).toBeLessThan(circle.r);
    expect(x - reach).toBeGreaterThanOrEqual(wall);
    pictures.push(key);
  }
  const draw: PictureSink = { ...sink, picture: inside,
    part(key, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      if (key === ram) {
        const f = pack.frames[ram]!;
        expect([x0, x1].map(u => Math.round(f.w * (ax! + (u-x)/sx)))).toEqual([136, 144]);
        expect([y0, y1].map(v => Math.round(f.h * (ay! + (v-y)/sy)))).toEqual([120, 141]);
      }
      inside(key, x, y, x1-x0, y1-y0);
    } };
  contact(attack, circle, draw);
  const fallback = [...parts];
  expect(fallback.length).toBeGreaterThan(0);
  hold(cut);
  try {
    for (let now = 10; now < 19; now++) {
      parts.length = pictures.length = 0;
      contact(attack, circle, { ...draw, now });
      expect(pictures.filter(k => k === block)).toHaveLength(4);
      expect(pictures.filter(k => k === ram)).toHaveLength(2);
    }
    parts.length = pictures.length = 0;
    contact(attack, circle, { ...draw, now: 19 });
    expect([...pictures, ...parts]).toHaveLength(0);
    wall = 0;
    contact(attack, circle, cutSink(draw, lessOf([[1, 0, wall]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(pictures.filter(k => k === ram)).toHaveLength(1);
  } finally { drop(cut); }
  parts.length = 0;
  wall = -Infinity;
  contact(attack, circle, draw);
  expect(parts).toEqual(fallback);
});
