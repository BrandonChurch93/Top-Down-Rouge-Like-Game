import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, outline, recorder } from './raster';

it('sweeps only the Bog Drowned iron hook, reverting to the cuttable stroke at cover or without art', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'body-la3-giant-bog-drowned/hook-strike-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA3', liveAt: 30, endAt: 36,
    card: 'Giant Hook, inherited giant Swarmer move' });
  const fan = { kind: 'wedge', x: 0, y: 0, r: 1.9, hole: 0, dir: Math.PI, half: Math.PI * 55 / 360 } as const;
  const { sink, parts } = recorder(.01, 33);
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([143, 207]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([26, 62]);
    sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
  } };
  hold(cut);
  try {
    for (let now = 30; now < 36; now++) {
      parts.length = 0;
      contact(attack, fan, { ...draw, now });
      const hooks = parts.filter(p => p.shape === 'box');
      expect(hooks).toHaveLength(1);
      for (const p of outline(hooks[0]!, 4)) expect(outside(fan, p.x, p.y)).toBeLessThan(1e-7);
    }
    parts.length = 0;
    contact(attack, fan, { ...draw, now: 36 });
    expect(parts).toHaveLength(0);
    contact(attack, fan, cutSink(draw, lessOf([[1, 0, -1.4]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(parts.some(p => p.shape === 'box')).toBe(false);
  } finally { drop(cut); }
  parts.length = 0;
  contact(attack, fan, draw);
  expect(parts.some(p => p.shape === 'sector')).toBe(true);
});
