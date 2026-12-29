import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { queenTell } from '../../../src/world/marks/tell-g3';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { chevronStep, paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 96);
const open = -2.8;
const gapHalf = 32.5 * Math.PI / 180;
const card = { kind: 'wedge' as const, x: 3, y: 1, hole: 2.075, r: 2.725, dir: open + Math.PI, half: Math.PI - gapHalf };

function draw(t: number, flags = 0) {
  const { sink, parts } = recorder();
  expect(queenTell(item('hazard', { t, flags }), card, sink, n, w)).toBe(true);
  return parts;
}

it('keeps the packed bluebells inside the four travelling beads, falling back at a wall', () => {
  const key = 'arena-la7/rim_3';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  function paint(t: number, flags = 0, wall?: number) {
    const { sink, parts } = recorder();
    const bells: number[][] = [];
    const into: PictureSink = { ...sink, part(frame, x, y, sx, sy, turn, _tint, _alpha, ax, ay, _add, left, top, right, bottom) {
      expect(frame).toBe(key);
      expect(48*(ax! + (left-x)/Math.abs(sx))).toBeCloseTo(0);
      expect(48*(ax! + (right-x)/Math.abs(sx))).toBeCloseTo(15);
      expect(64*(ay! + (top-y)/sy)).toBeCloseTo(3);
      expect(64*(ay! + (bottom-y)/sy)).toBeCloseTo(21);
      expect(turn).toBe(0);
      if (wall !== undefined) expect(left).toBeGreaterThan(wall);
      else {
        const bead = parts.at(-1)!;
        expect([bead.colour, bead.x, bead.y]).toEqual([n.palette.bright, x, y]);
        expect(Math.hypot(right-left, bottom-top)/2).toBeLessThan(bead.sx);
      }
      bells.push([x, y, sx, sy]);
    } };
    const row = item('hazard', { card: 'G3', lordMark: true, form: 'tell', t, flags });
    queenTell(row, card, wall === undefined ? into : cutSink(into, lessOf([[1, 0, wall]]), .001), n, w);
    if (wall === undefined) expect(parts).toEqual(draw(t, flags));
    return bells;
  }
  expect(paint(.5)).toEqual([]);
  hold(cut);
  try {
    for (const t of [0, .5, 1]) expect(paint(t)).toHaveLength(4);
    expect(paint(.4, REDUCE_MOTION_BIT)).toEqual(paint(chevronStep(.4)));
    const wall = Math.min(...draw(.5).map(p => p.x));
    const kept = paint(.5, 0, wall);
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.length).toBeLessThan(4);
  } finally { drop(cut); }
});

it('runs both pairs along the locked band to opposite lips of the safe gap without crossing it', () => {
  let previous = [0, 0, 0, 0];
  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const parts = draw(t);
    expect(parts.filter(p => p.colour === n.palette.bright)).toHaveLength(4);
    const edges = parts.filter(p => p.colour === n.edge);
    expect(edges).toHaveLength(4);
    const angles = edges.map(p => {
      expect(p.shape).toBe('disc');
      const x = p.x - card.x;
      const y = p.y - card.y;
      const radius = Math.hypot(x, y);
      expect(radius).toBeCloseTo(2.4);
      expect(radius - p.sx).toBeGreaterThan(card.hole);
      expect(radius + p.sx).toBeLessThan(card.r);
      const delta = Math.atan2(y, x) - open;
      const separation = Math.acos(Math.cos(delta));
      expect(separation - Math.asin(p.sx / radius)).toBeGreaterThan(gapHalf);
      return Math.sign(Math.sin(delta)) * (Math.PI - separation);
    }).sort((a, b) => a - b);
    expect(angles[0]).toBeCloseTo(-angles[3]!);
    expect(angles[1]).toBeCloseTo(-angles[2]!);
    angles.forEach((a, i) => expect(Math.abs(a)).toBeGreaterThan(Math.abs(previous[i]!)));
    previous = angles;
  }
  expect(previous[3]).toBeGreaterThan(card.half - 0.2);
  expect(draw(0.4, REDUCE_MOTION_BIT)).toEqual(draw(chevronStep(0.4)));
  expect(draw(1, REDUCE_MOTION_BIT)).toEqual(draw(1));
  const { sink, parts } = recorder();
  expect(queenTell(item('hazard', {}), { ...card, hole: 2.72 }, sink, n, w)).toBe(false);
  expect(parts).toHaveLength(0);
});
