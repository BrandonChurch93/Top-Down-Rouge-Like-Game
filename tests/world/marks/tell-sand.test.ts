import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import type { Card } from '../../../src/world/marks/shapes';
import { sandTell } from '../../../src/world/marks/tell-sand';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

const n = paintNumbers();

it('keeps packed glass and sandstone on their own points and omits uncuttable crops at walls', () => {
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const glass = 'field-la4/enemy_la4_obsidian_scarab_guard', grit = 'floor-la4/grit_1';
  const sheet = { ...pack, frames: { [glass]: pack.frames[glass]!, [grit]: pack.frames[grit]! } };
  const lane: Card = { kind: 'lane', square: true, reach: 0, x: 2, y: .45, x2: -2, y2: .45, r: .4 };
  const ring: Card = { kind: 'round', x: 0, y: 0, r: 1.25, hole: 0 };
  function draw(card: Card, t: number, wall = false, flags = 0) {
    const { sink, parts } = recorder(1 / 64);
    const crops: number[][] = [];
    const paint: PictureSink = { ...sink, part(key, x, y, _sx, _sy, angle, _tint, _alpha, _ax, _ay, _add, l, top, right, bottom) {
      const reach = Math.hypot(right - l, bottom - top) / 2;
      if (wall) expect(x - reach).toBeGreaterThan(0);
      if (card.kind === 'lane') {
        expect(key).toBe(glass);
        expect(Math.abs(x) + reach).toBeLessThan(2);
        expect(Math.abs(y - card.y) + reach).toBeLessThan(card.r);
      } else {
        expect(key).toBe(grit);
        const grain = parts.at(-1)!;
        expect([grain.x, grain.y, grain.colour]).toEqual([x, y, n.palette.bright]);
        expect(reach).toBeLessThan(grain.sx);
      }
      crops.push([x, y, angle]);
    } };
    const mark = item('hazard', { form: 'tell', card: card === lane ? 'D1' : 'D3', t, flags });
    sandTell(mark, card, wall ? cutSink(paint, lessOf([[1, 0, 0]]), .001) : paint, n, widths(n, sink.pointL));
    return { parts, crops };
  }
  const bare = [draw(lane, .5), draw(ring, .5)];
  hold(sheet);
  try {
    for (const [i, card] of [lane, ring].entries()) {
      expect(bare[i]!.crops).toHaveLength(0);
      expect(draw(card, .5).parts).toEqual(bare[i]!.parts);
      expect(draw(card, 0, false, REDUCE_MOTION_BIT).crops).toEqual(draw(card, 1, false, REDUCE_MOTION_BIT).crops);
    }
    expect(draw(lane, 0).crops[0]![0]).toBeGreaterThan(1);
    expect(draw(lane, 1).crops[0]![0]).toBeLessThan(-1);
    expect(draw(lane, .5, true).crops).toHaveLength(0);
    expect(draw(ring, .5).crops).toHaveLength(15);
    expect(draw(ring, .5, true).crops.length).toBeGreaterThan(0);
  } finally { drop(sheet); }
});
function sign(code: string, card: Card, t: number, flags = 0) {
  const { sink, parts } = recorder(1 / 64);
  const mark = item('hazard', { lordMark: true, card: code, form: 'tell', t, flags });
  expect(sandTell(mark, card, sink, n, widths(n, sink.pointL))).toBe(true);
  return parts.filter(p => p.colour === n.palette.bright);
}

it('D1 starts at each stone and follows its own clipped leftward lane without bridging the seam', () => {
  for (const y of [-1.45, 1.45]) {
    const x2 = y < 0 ? -3.6 : -1.6;
    const lane: Card = { kind: 'lane', square: true, x: 2.6, y, x2, y2: y, r: 0.4, way: Math.PI };
    const start = sign('D1', lane, 0);
    const end = sign('D1', lane, 1);
    expect(start.every(p => p.x > 2.3)).toBe(true);
    expect(end.every(p => p.x < x2 + 0.3)).toBe(true);
    expect([...start, ...end].every(p => Math.abs(p.y - y) + p.sx / 2 < lane.r)).toBe(true);
    expect(end.length).toBeGreaterThan(0);
  }
});

it('D3 grains turn and move inward inside a fixed ring; reduced motion holds their places', () => {
  const ring: Card = { kind: 'round', x: -2, y: 3, r: 1.25, hole: 0 };
  const points = (t: number, flags = 0) => sign('D3', ring, t, flags).map(p => ({ x: p.x - ring.x, y: p.y - ring.y, r: p.sx }));
  const start = points(0), mid = points(0.5);
  expect(start.length).toBeGreaterThan(1);
  start.forEach(({ x, y, r }, i) => {
    expect(Math.hypot(x, y) + r).toBeLessThan(ring.r);
    expect(Math.hypot(mid[i]!.x, mid[i]!.y)).toBeLessThan(Math.hypot(x, y));
    expect(x * mid[i]!.y - y * mid[i]!.x).toBeGreaterThan(0);
  });
  expect(points(0, REDUCE_MOTION_BIT)).toEqual(points(1, REDUCE_MOTION_BIT));
});
