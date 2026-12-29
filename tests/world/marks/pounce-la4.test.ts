import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('snaps two mirrored Jackal scimitars inside the moving capsule and trims at cover', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const key = 'body-la4-giant-jackal-raider/pounce-recovery-1';
  const sheet = { ...pack, frames: { [key]: pack.frames[key]! } };
  const cap = { x0: 1, y0: -1, x1: 2, y1: -1, r: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA4', card: 'G2',
    liveCapsule: cap, pounceAngle: 0, liveAt: 30, endAt: 36 });
  const { sink, parts } = recorder(.01, 30);
  const turns: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    const { w, h } = pack.frames[key]!;
    expect([name, alpha]).toEqual([key, 1]);
    expect([x0, x1].map(u => Math.round(w * (ax! + (u-x)/sx)))).toEqual([140, 166]);
    expect([y0, y1].map(v => Math.round(h * (ay! + (v-y)/sy))).sort((a,b) => a-b)).toEqual([22, 61]);
    const c = Math.cos(rot), s = Math.sin(rot);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      expect(Math.hypot(x + u*c - v*s - cap.x1, y + u*s + v*c - cap.y1)).toBeLessThan(cap.r);
    }
    expect(Math.sign(sy)).toBe(Math.sign(rot));
    turns.push(rot);
  } };
  rush(attack, draw);
  expect(parts.length).toBeGreaterThan(0);
  parts.length = 0;
  hold(sheet);
  try {
    for (const now of [30, 35, 36]) rush(attack, { ...draw, now });
    expect(parts).toHaveLength(0);
    expect(turns).toHaveLength(4);
    expect(turns[0]).toBe(-turns[1]!);
    expect(turns[2]).toBe(-turns[3]!);
    expect(turns[1]!).toBeGreaterThan(turns[3]!);
    rush(attack, cutSink(draw, lessOf([[1, 0, cap.x1]]), .001));
    expect(turns).toHaveLength(4);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(sheet); }
});
