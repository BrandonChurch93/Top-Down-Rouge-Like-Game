import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, outside, recorder } from './raster';

it('sweeps only the Ash Thrall cleaver through the live cone and clips its trace at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'body-la6-giant-ash-thrall/hook-strike-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const attack = item('hazard', { form: 'live', contactLand: 'LA6',
    card: 'Giant Hook, inherited giant Swarmer move', liveAt: 30, endAt: 36 });
  const fan = { kind: 'wedge', x: 0, y: 0, r: 1.9, hole: 0, dir: 0, half: Math.PI * 55 / 360 } as const;
  const { sink, parts } = recorder(.01, 33);
  const angles: number[] = [];
  const draw: PictureSink = { ...sink,
    picture() { throw Error('whole Thrall at the contact'); },
    part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
      expect(name).toBe(key);
      expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u - x) / sx)))).toEqual([173, 253]);
      expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v - y) / sy)))).toEqual([15, 65]);
      expect(Math.hypot(x, y)).toBeCloseTo(.74 * fan.r);
      angles.push(rot);
      sink.add('box', x, y, x1 - x0, y1 - y0, rot, tint, alpha);
    },
  };
  hold(cut);
  try {
    for (let now = 30; now < 36; now++) contact(attack, fan, { ...draw, now });
    expect(angles).toHaveLength(6);
    expect(angles[5]!).toBeGreaterThan(angles[0]!);
    for (const p of parts) for (const v of outline(p, 16)) expect(outside(fan, v.x, v.y)).toBeLessThan(1e-7);
    parts.length = 0;
    contact(attack, fan, cutSink(draw, lessOf([[-1, 0, -1.42]]), .001));
    expect(angles).toHaveLength(6);
    const edge = parts.flatMap(p => {
      if (p.shape !== 'tri') return outline(p, 16).map(v => v.x);
      const dx = .5 * p.sx * Math.cos(p.rot), dy = .5 * p.sy * Math.sin(p.rot);
      return [p.x + dx, p.x - dx + dy, p.x - dx - dy];
    });
    expect(Math.max(...edge)).toBeCloseTo(1.42);
  } finally { drop(cut); }
  parts.length = 0;
  contact(attack, fan, draw);
  expect(angles).toHaveLength(6);
  expect(parts.length).toBeGreaterThan(1);
});
