import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('splits and settles a single sandstone flag inside the Quake band, clear of the 70-degree gap', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'floor-la4/flags_4', frame = pack.frames[key]!;
  const stone = { ...pack, frames: { [key]: frame } };
  const quake = item('hazard', { form: 'live', card: 'B3', crestLand: 'LA4', liveAt: 10, endAt: 30 });
  const band = { kind: 'wedge', x: 0, y: 0, hole: 1, r: 1.6, dir: .7, half: 145*Math.PI/180 } as const;
  const { sink, parts } = recorder(.01, 20);
  const rows: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([197, 251]);
    rows.push(...[y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy))));
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  contact(quake, band, draw);
  expect(rows).toHaveLength(0);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  hold(stone);
  try {
    const pose = (now: number, r: number) => {
      parts.length = rows.length = 0;
      const arc = { ...band, r };
      contact(quake, arc, { ...draw, now });
      expect(parts).toHaveLength(12);
      for (let i = 0; i < rows.length; i += 4) expect(rows.slice(i, i+4)).toEqual([0, 28, 28, 56]);
      for (const part of parts) for (const p of outline(part, 4)) expect(outside(arc, p.x, p.y)).toBeLessThan(1e-7);
      const [a, b] = [parts[0]!, parts[1]!];
      return { distance: Math.hypot(a.x-b.x, a.y-b.y), angle: b.rot-a.rot };
    };
    pose(10, 1.04);
    const rising = pose(12, 1.6), peak = pose(20, 1.6), settling = pose(28, 1.6);
    expect(peak.distance).toBeGreaterThan(rising.distance);
    expect(peak.angle).toBeGreaterThan(rising.angle);
    expect(settling.distance).toBeCloseTo(rising.distance);
    expect(settling.angle).toBeCloseTo(rising.angle);
    parts.length = rows.length = 0;
    contact(quake, band, cutSink(draw, lessOf([[1, 0, 2]]), .001));
    expect(rows).toHaveLength(0);
    expect(parts).toHaveLength(0);
  } finally { drop(stone); }
});
