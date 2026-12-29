import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { rush } from '../../../src/world/marks/rush';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;

it.each(['R3', 'S1', 'S4'] as const)('keeps the painted %s bite or rake inside its moving front and cuts the fallback at walls', card => {
  const gore = card === 'R3';
  const key = (card === 'S4' ? 'field-la6-dread/' : 'field-la6/') +
    (gore ? 'enemy_la6_ashen_tithe_rider_strike' : 'enemy_la6_ember_wyrm_strike');
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const { sink, parts } = recorder(.01, 36);
  const c = .6, s = -.8;
  const liveBox = { x: 2, y: 1, hx: .5 * c, hy: .5 * s, w: gore ? .7 : .9 };
  const attack = item('hazard', { form: 'live', rushLand: 'LA6', card, liveBox, liveAt: 30, endAt: 90 });
  const crops: number[][] = [];
  const spread: number[] = [];
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    crops.push([frame.w * (ax! + (x0 - x) / sx), frame.h * (ay! + (y0 - y) / sy),
      frame.w * (x1 - x0) / sx, frame.h * (y1 - y0) / sy].map(Math.round));
    spread.push((y - liveBox.y) * c - (x - liveBox.x) * s);
    expect(Math.cos(rot) * s - Math.sin(rot) * c).toBeCloseTo(1);
    for (const u of [x0 - x, x1 - x]) for (const v of [y0 - y, y1 - y]) {
      const dx = x - liveBox.x + u * Math.cos(rot) - v * Math.sin(rot);
      const dy = y - liveBox.y + u * Math.sin(rot) + v * Math.cos(rot);
      expect(Math.abs(c * dx + s * dy)).toBeLessThan(.5);
      expect(Math.abs(c * dy - s * dx)).toBeLessThan(liveBox.w);
    }
  } };
  hold(cut);
  try {
    const inner = [201, 131, 17, 25], outer = [212, 119, 17, 24];
    const spans: number[] = [];
    for (const now of [38, 89]) {
      liveBox.x += c * 2;
      liveBox.y += s * 2;
      crops.length = spread.length = 0;
      rush(attack, { ...draw, now });
      expect(crops).toEqual(gore ? [[278, 135, 10, 22], [294, 135, 10, 30]] : [inner, outer, inner, outer]);
      spans.push(Math.max(...spread) - Math.min(...spread));
    }
    if (gore) expect(spans[1]).toBeLessThan(spans[0]!);
    else expect(spans[1]).toBeGreaterThan(spans[0]!);
    crops.length = 0;
    rush(attack, { ...draw, now: 90 });
    expect(parts).toHaveLength(0);
    rush(attack, cutSink(draw, lessOf([[1, 0, liveBox.x]]), .001));
    expect(parts.length).toBeGreaterThan(0);
    parts.length = 0;
    rush({ ...attack, liveBox: { ...liveBox, hx: .05, hy: 0 } }, draw);
    expect(parts.some(p => p.shape === 'tri')).toBe(true);
    expect(crops).toHaveLength(0);
  } finally { drop(cut); }
  parts.length = 0;
  rush(attack, draw);
  expect(parts.some(p => p.shape === 'tri')).toBe(true);
});
