import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { eliteContact } from '../../../src/world/marks/elite';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outline, recorder } from './raster';

it('keeps the painted Scarab lance in the current moving box through launch, return and braking', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'field-la4/enemy_la4_obsidian_scarab_guard_strike';
  const frame = pack.frames[key]!;
  const strike = { ...pack, frames: { [key]: frame } };
  const lane = { kind: 'lane', x: 0, y: 0, x2: 3, y2: 2, r: .45 } as const;
  const attack = item('hazard', { form: 'live', card: 'Obsidian Lance-Charge, Obsidian Scarab-Guard',
    liveAt: 10, endAt: 30, liveBox: { x: 2, y: 1, hx: .475, hy: 0, w: .45 } });
  const { sink, parts } = recorder(.01, 20);
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0, x1].map(u => Math.round(frame.w*(ax! + (u-x)/sx)))).toEqual([198, 320]);
    expect([y0, y1].map(v => Math.round(frame.h*(ay! + (v-y)/sy)))).toEqual([52, 109]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  eliteContact(attack, lane, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
  hold(strike);
  try {
    const pose = (now: number, angle: number, half: number, flags = 0) => {
      parts.length = 0;
      const c = Math.cos(angle), s = Math.sin(angle);
      const liveBox = { x: 2, y: 1, hx: half*c, hy: half*s, w: .45 };
      eliteContact({ ...attack, liveBox, flags }, lane, { ...draw, now });
      expect(parts).toHaveLength(1);
      const horn = parts[0]!;
      expect(horn.shape).toBe('box');
      expect(Math.cos(horn.rot - angle - .2)).toBeCloseTo(1);
      for (const p of outline(horn, 4)) {
        expect(Math.abs((p.x-2)*c + (p.y-1)*s)).toBeLessThan(half);
        expect(Math.abs((p.y-1)*c - (p.x-2)*s)).toBeLessThan(.45);
      }
      return horn;
    };
    pose(10, .6, .025);
    const full = pose(20, -2.5, .475);
    expect(pose(10, -2.5, .475).sx).toBeLessThan(full.sx);
    expect(pose(29, -2.5, .475).sx).toBeLessThan(full.sx);
    expect(pose(29, -2.5, .475, REDUCE_MOTION_BIT)).toEqual(full);
    parts.length = 0;
    eliteContact(attack, lane, { ...draw, now: 30 });
    expect(parts).toHaveLength(0);
    eliteContact(attack, lane, cutSink(draw, lessOf([[-1, 0, -2.2]]), .001));
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
    for (const part of parts) {
      if (part.shape === 'box') {
        for (const p of outline(part, 4)) expect(p.x).toBeLessThan(2.200001);
        continue;
      }
      expect(part.shape).toBe('tri');
      const tip = Math.cos(part.rot)*part.sx/2, edge = Math.abs(Math.sin(part.rot)*part.sy/2);
      expect(part.x + Math.max(tip, edge-tip)).toBeLessThan(2.200001);
    }
  } finally { drop(strike); }
});
