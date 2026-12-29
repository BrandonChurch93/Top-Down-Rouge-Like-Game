import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it.each([1, -1] as const)('sweeps the Marble Acolyte sword down within Giant Hook facing %i and cuts back at walls', facing => {
  const key = 'body-la8-giant-marble-acolyte/hook-strike-2';
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const fan = { kind: 'wedge', x: 0, y: 0, r: 1.9, hole: 0, dir: facing === 1 ? 0 : Math.PI, half: Math.PI * 55 / 360 } as const;
  const attack = item('hazard', { form: 'live', facing, contactLand: 'LA8', liveAt: 30, endAt: 36,
    card: 'Giant Hook, inherited giant Swarmer move' });
  const { sink, parts } = recorder(.01, 33);
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    const { w, h } = pack.frames[key]!;
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([108, 184]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy)))).toEqual(facing === 1 ? [34, 62] : [62, 34]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  hold(cut);
  try {
    let previous = -Infinity;
    for (const now of [30, 33, 35.5]) {
      parts.length = 0;
      contact(attack, fan, { ...draw, now });
      expect(parts).toHaveLength(1);
      const blade = parts[0]!;
      expect(blade.shape).toBe('box');
      expect(facing * blade.rot).toBeGreaterThan(previous);
      previous = facing * blade.rot;
      expect(Math.sin(blade.rot)).toBeGreaterThan(0);
      if (now === 33) expect(blade.y).toBeCloseTo(0);
      else expect(Math.sign(blade.y)).toBe(Math.sign(now - 33));
      expect(blade.alpha).toBeCloseTo(Math.min(1, 4*(36-now)/6));
      for (const p of outline(blade, 4)) expect(outside(fan, p.x, p.y)).toBeLessThan(1e-7);
    }
    parts.length = 0;
    contact(attack, fan, cutSink(draw, lessOf([[-facing, 0, -1.4]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const vertices = p.shape === 'tri' ? [[.5, 0], [-.5, -.5], [-.5, .5]] as const
        : [[0, -.5], [.36, 0], [0, .5], [-.36, 0]] as const;
      expect(['tri', 'diamond']).toContain(p.shape);
      for (const [u, v] of vertices) {
        const x = p.x + u*p.sx*Math.cos(p.rot) - v*p.sy*Math.sin(p.rot);
        expect(facing * x).toBeLessThanOrEqual(1.40001);
      }
    }
  } finally { drop(cut); }
  parts.length = 0;
  contact(attack, fan, draw);
  expect(parts.some(p => p.shape === 'diamond')).toBe(true);
});
