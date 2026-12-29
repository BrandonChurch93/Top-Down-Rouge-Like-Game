import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the painted Boggart stone and knuckles inside each moving B1 and B4 front', () => {
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const stone = 'field-la7/enemy_la7_briar_boggart', fist = stone + '_strike';
  const cut = { ...pack, frames: { [stone]: pack.frames[stone]!, [fist]: pack.frames[fist]! } };
  const { sink, parts } = recorder(.01, 34);
  const names: string[] = [];
  const liveBox = { x: 2, y: 1, hx: .3, hy: .4, w: .7 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA7', card: 'B1', liveAt: 30, endAt: 38, liveBox });
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    names.push(name);
    const { w, h } = pack.frames[name]!;
    expect([Math.round((ax! + (x0-x)/sx)*w), Math.round((ay! + (y0-y)/sy)*h)])
      .toEqual(name === stone ? [247, 54] : [269, 234]);
    const half = Math.hypot(liveBox.hx, liveBox.hy);
    for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
      const dx = x - liveBox.x + u*Math.cos(rot) - v*Math.sin(rot);
      const dy = y - liveBox.y + v*Math.cos(rot) + u*Math.sin(rot);
      expect(Math.abs(dx*liveBox.hx + dy*liveBox.hy) / half).toBeLessThan(half);
      expect(Math.abs(dy*liveBox.hx - dx*liveBox.hy) / half).toBeLessThan(liveBox.w);
    }
  } };
  hold(cut);
  try {
    for (const card of ['B1', 'B4']) {
      for (const now of [31, 33]) {
        rush({ ...attack, card, liveBox }, { ...draw, now });
        expect(names).toEqual([stone, fist]);
        names.length = 0;
      }
      liveBox.hx = -.09;
      liveBox.hy = .12;
    }
    rush({ ...attack, liveBox: { ...liveBox, hx: .02, hy: 0 } }, draw);
    expect(parts.some(p => p.shape === 'box')).toBe(true);
    parts.length = 0;
    rush({ ...attack, liveBox }, cutSink(draw, lessOf([[1, 0, 1.5]]), .001));
    expect(names).toHaveLength(0);
    expect(parts.length).toBeGreaterThan(0);
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(parts.some(p => p.shape === 'disc')).toBe(true);
});
