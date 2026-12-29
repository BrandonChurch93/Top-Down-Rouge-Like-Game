import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { courtTell } from '../../../src/world/marks/tell-g8';
import { chevronStep, paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers();
const w = widths(n, 1 / 96);
const wedge = { kind: 'wedge' as const, x: 3, y: -2, dir: 2.9, half: 55 * Math.PI / 180, hole: 1.65, r: 5.5 };

it('fits the wind-up thorns inside each counted crescent and drops the paint at cover', () => {
  const key = 'field-la7/enemy_la7_the_gloaming_queen_phase3_tell';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  function paint(beat: number, t: number, flags = 0, wall = false) {
    const { sink, parts } = recorder();
    const card = { ...wedge, dir: wedge.dir + (beat - 1)*145*Math.PI/180 };
    const thorns: number[][] = [];
    const picture: PictureSink = { ...sink, part(frame, x, y, sx, sy, turn, _tint, _alpha, ax, ay, _add, left, top, right, bottom) {
      expect(frame).toBe(key);
      expect([left, right].map(u => Math.round(206*(ax! + (u-x)/sx)))).toEqual([28, 67]);
      expect([top, bottom].map(v => Math.round(320*(ay! + (v-y)/sy)))).toEqual([44, 57]);
      if (wall) expect(y - Math.hypot(right-left, bottom-top)/2).toBeGreaterThan(card.y);
      else {
        const ink = parts.at(-1)!;
        expect([ink.colour, ink.x, ink.y, ink.rot]).toEqual([n.edge, x, y, turn]);
        expect(right-left).toBeCloseTo(ink.sx);
        expect(bottom-top).toBeLessThan(ink.sy);
      }
      thorns.push([x, y, turn]);
    } };
    const row = item('hazard', { card: 'G8', lordMark: true, form: 'tell', strikeBeat: beat, t, flags });
    courtTell(row, card, wall ? cutSink(picture, lessOf([[0, 1, card.y]]), .001) : picture, n, w);
    if (!wall) expect(parts).toEqual(draw(beat, t, flags, card).parts);
    return thorns;
  }
  expect(paint(1, 0)).toEqual([]);
  hold(cut);
  try {
    for (const beat of [1, 2]) {
      for (const t of [0, .5, 1]) {
        const radii = paint(beat, t).map(([x, y]) => Math.hypot(x!-wedge.x, y!-wedge.y).toFixed(6));
        expect(new Set(radii).size).toBe(beat);
      }
      expect(paint(beat, .7, REDUCE_MOTION_BIT)).toEqual(paint(beat, chevronStep(.7)));
    }
    const clipped = paint(1, .5, 0, true);
    expect(clipped.length).toBeGreaterThan(0);
    expect(clipped.length).toBeLessThan(paint(1, .5).length);
  } finally { drop(cut); }
});

function draw(strikeBeat: number | undefined, t: number, flags = 0, card = wedge) {
  const { sink, parts } = recorder();
  const used = courtTell(item('hazard', { strikeBeat, t, flags }), card, sink, n, w);
  return { used, parts };
}

it.each([1, 2])('keeps beat %i distinct and inside the locked sector including its surround', beat => {
  const card = { ...wedge, dir: wedge.dir + (beat - 1) * 145 * Math.PI / 180 };
  for (const t of [0, 0.5, 1]) {
    const { used, parts } = draw(beat, t, 0, card);
    expect(used).toBe(true);
    for (const colour of [n.edge, n.palette.bright]) {
      const radii = parts.filter(p => p.colour === colour).map(p => Math.hypot(p.x - card.x, p.y - card.y));
      expect(new Set(radii.map(r => r.toFixed(6))).size).toBe(beat);
      if (beat === 2) expect(Math.max(...radii) - Math.min(...radii)).toBeGreaterThan(w.pale + 2 * w.surround);
    }
    for (const p of parts) {
      expect(p.shape).toBe('box');
      for (const { ax, ay } of sidesOf(p).sides) {
        const x = ax - card.x;
        const y = ay - card.y;
        const a = Math.atan2(y, x) - card.dir;
        expect(Math.cos(a)).toBeGreaterThan(Math.cos(card.half));
        expect(Math.hypot(x, y)).toBeGreaterThan(card.hole);
        expect(Math.hypot(x, y)).toBeLessThan(card.r);
      }
    }
  }
});

it('steps both crescents together under reduced motion and finishes at the same radius', () => {
  for (const t of [0, 0.35, 0.7, 0.99, 1]) {
    expect(draw(2, t, REDUCE_MOTION_BIT)).toEqual(draw(2, t === 1 ? t : chevronStep(t)));
  }
  expect(draw(2, 0)).not.toEqual(draw(2, 1));
});

it('leaves the standard front untouched without a valid beat or room for the signs', () => {
  const fallback = { used: false, parts: [] };
  for (const beat of [undefined, 0, 1.5, 3]) expect(draw(beat, 0)).toEqual(fallback);
  expect(draw(2, 0, 0, { ...wedge, r: 1.7 })).toEqual(fallback);
  expect(draw(1, 0, 0, { ...wedge, half: 0 })).toEqual(fallback);
});
