import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('breaks Highdawn ivory on the four Wall Breaker chip paths, never through cover', () => {
  const key = 'props-la8/small';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const ring = { kind: 'round', x: 0, y: 0, r: 1.6, hole: 0 } as const;
  const hit = item('hazard', { form: 'live', contactLand: 'LA8', card: 'G3', liveAt: 30, endAt: 50 });
  const { sink, parts } = recorder(.01, 40);
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    const { w, h } = pack.frames[key]!;
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([14, 57]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)))).toEqual([1, 26]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  const chips = () => parts.filter(p => p.colour === 0xffffff);
  hold(cut);
  try {
    for (const now of [30, 40, 49]) {
      parts.length = 0;
      contact(hit, ring, { ...draw, now });
      expect(chips()).toHaveLength(4);
      for (const chip of chips()) {
        expect(chip.alpha).toBeCloseTo(Math.min(1, (50-now)/5));
        for (const p of outline(chip, 4)) expect(outside(ring, p.x, p.y)).toBe(0);
      }
    }
    parts.length = 0;
    contact(hit, ring, { ...draw, now: 50 });
    expect(parts).toHaveLength(0);
    contact(hit, ring, cutSink(draw, lessOf([[1, 0, 0]]), .001));
    expect(chips()).toHaveLength(2);
    expect(chips().every(p => p.x > 0)).toBe(true);
  } finally { drop(cut); }
  parts.length = 0;
  contact(hit, ring, draw);
  expect(parts.filter(p => p.colour === 0x909eb3)).toHaveLength(4);
});
