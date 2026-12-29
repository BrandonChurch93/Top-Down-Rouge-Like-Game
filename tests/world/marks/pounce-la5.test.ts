import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('rakes with the Snow Stalker forepaw inside the live cap and clips the fallback at rock', () => {
  const key = 'body-la5-giant-snow-stalker/pounce-strike-1';
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const cap = { x0: 1.97, y0: 1.04, x1: 2, y1: 1, r: .65 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA5', card: 'G2', liveAt: 30, endAt: 48,
    liveCapsule: cap, pounceAngle: Math.atan2(-.04, .03) });
  const { sink, parts } = recorder(.01, 39);
  const turns: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)))).toEqual([105, 142]);
    expect([y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([82, 107]);
    expect(Math.hypot(x-cap.x1, y-cap.y1) + Math.hypot(x1-x0, y1-y0)/2).toBeLessThan(cap.r);
    turns.push(rot);
  } };
  rush(attack, draw);
  expect(parts.length).toBeGreaterThan(0);
  parts.length = 0;
  hold(cut);
  try {
    for (let now = 30; now < 48; now++) rush(attack, { ...draw, now });
    expect(turns).toHaveLength(18);
    expect(turns[17]).toBeGreaterThan(turns[0]!);
    expect(parts).toHaveLength(0);
    rush(attack, { ...draw, now: 48 });
    expect(parts).toHaveLength(0);
    rush(attack, cutSink(draw, lessOf([[1, 0, cap.x1]]), .001));
    expect(turns).toHaveLength(18);
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      expect(p.shape).toBe('tri');
      const dx = p.sx * Math.cos(p.rot) / 2, dy = p.sy * Math.sin(p.rot) / 2;
      expect(Math.min(p.x + dx, p.x - dx - Math.abs(dy))).toBeGreaterThanOrEqual(cap.x1 - 1e-7);
    }
  } finally { drop(cut); }
});
