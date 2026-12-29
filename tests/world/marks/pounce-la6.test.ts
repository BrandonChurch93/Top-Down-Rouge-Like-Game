import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('closes the Hellhound’s two painted tooth rows inside the live cap, using cuttable points at cover or without art', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const key = 'body-la6-giant-hellhound/pounce-strike-1';
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const cap = { x0: 1, y0: 0, x1: 2, y1: 1, r: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA6', card: 'G2', liveCapsule: cap,
    pounceAngle: Math.PI / 4, liveAt: 30, endAt: 39 });
  const { sink, parts } = recorder(.01, 31);
  const crops: number[][] = [];
  const turns: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    crops.push([frame.w * (ax! + (x0 - x) / sx), frame.h * (ay! + (y0 - y) / sy),
      frame.w * (ax! + (x1 - x) / sx), frame.h * (ay! + (y1 - y) / sy)].map(Math.round));
    turns.push(rot);
    for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
      expect(Math.hypot(x - cap.x1 + u * Math.cos(rot) - v * Math.sin(rot),
        y - cap.y1 + u * Math.sin(rot) + v * Math.cos(rot))).toBeLessThan(cap.r);
    }
  } };
  hold(cut);
  try {
    for (const now of [30, 38]) {
      crops.length = 0;
      rush(attack, { ...draw, now });
      expect(crops).toEqual([[154, 65, 174, 75], [144, 74, 161, 82]]);
    }
    expect(turns[2]).toBeGreaterThan(turns[0]!);
    expect(turns[3]).toBeLessThan(turns[1]!);
    expect(parts).toHaveLength(0);
    crops.length = 0;
    rush(attack, cutSink(draw, lessOf([[1, 0, 2]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    expect(crops).toHaveLength(0);
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(parts.filter(p => p.shape === 'tri')).toHaveLength(6);
});
