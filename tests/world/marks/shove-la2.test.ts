import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('carries just the Treant shield inside the live shove and clips the bark at a wall', () => {
  const key = 'body-la2-giant-barkskin-treant/shove-tell-1';
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA2', liveAt: 20, endAt: 30,
    card: 'Giant Shield Shove, inherited giant Heavy Shieldbearer move' });
  const fan = { kind: 'wedge', x: 0, y: 0, r: 2.25, dir: Math.PI, half: 35 * Math.PI / 180, hole: 0 } as const;
  const { sink, parts } = recorder(.01, 25);
  const shields: string[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    shields.push(name);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([91, 157]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([46, 153]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  hold(cut);
  try {
    for (let now = 20; now < 30; now++) {
      parts.length = shields.length = 0;
      contact(attack, fan, { ...draw, now });
      expect(shields).toEqual([key]);
      for (const p of parts) for (const v of outline(p)) expect(outside(fan, v.x, v.y)).toBeLessThan(1e-7);
    }
    parts.length = shields.length = 0;
    contact(attack, fan, { ...draw, now: 30 });
    expect(parts).toHaveLength(0);
    const wall = -1.4;
    contact(attack, fan, cutSink(draw, lessOf([[1, 0, wall]]), .001));
    expect(shields).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
    // The cutter triangulates the slab at the wall. Check its point and
    // both corners of the base, not the uncut rectangle around the triangle.
    const edges = parts.flatMap(p => {
      if (p.shape !== 'tri') return outline(p).map(v => v.x);
      const dx = p.sx * Math.cos(p.rot) / 2, dy = p.sy * Math.sin(p.rot) / 2;
      return [p.x + dx, p.x - dx - dy, p.x - dx + dy];
    });
    expect(Math.min(...edges)).toBeGreaterThanOrEqual(wall - 1e-7);
  } finally { drop(cut); }
});
