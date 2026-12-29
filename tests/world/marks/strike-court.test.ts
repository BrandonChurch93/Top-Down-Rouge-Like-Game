import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { lordStrike } from '../../../src/world/marks/lord-strikes';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { courtStrike } from '../../../src/world/marks/strike-court';
import { item, recorder, sidesOf } from './raster';

const n = paintNumbers(), w = widths(n, 1 / 96);
const fan = { kind: 'wedge' as const, x: 3, y: -2, dir: 2.9, half: 55 * Math.PI / 180, hole: 1.65, r: 5.5 };

function draw(beat: number, tick: number, fields: Partial<WorldItem> = {}) {
  const dir = fan.dir + (beat - 1) * 145 * Math.PI / 180;
  const outer = fan.hole + (fan.r - fan.hole) * tick / 45;
  const inner = Math.max(fan.hole, outer - 0.7);
  const part = { angle: Math.atan2(Math.sin(dir), Math.cos(dir)), arc: fan.half, inner, outer };
  const { sink, parts } = recorder();
  const mark = item('hazard', { card: 'G8', form: 'live', lordMark: true, strikeBeat: beat, part, ...fields });
  courtStrike(mark, { ...fan, dir }, sink, n, w);
  return { parts, inner, outer, dir };
}

it.each([1, 2])('keeps the moving thorns inside wave %i from launch to its last live tick', beat => {
  for (const tick of [1, 8, 22, 45]) {
    const { parts, inner, outer, dir } = draw(beat, tick);
    expect(parts.some(p => p.colour !== n.edge)).toBe(true);
    const tips = parts.filter(p => p.colour === n.edge);
    expect(tips.some(p => Math.sin(p.rot - dir) < -0.5)).toBe(true);
    expect(tips.some(p => Math.sin(p.rot - dir) > 0.5)).toBe(true);
    for (const p of parts) {
      for (const { ax, ay } of sidesOf(p).sides) {
        const x = ax - fan.x, y = ay - fan.y;
        expect(x * Math.cos(p.rot) + y * Math.sin(p.rot)).toBeGreaterThan(inner);
        expect(Math.hypot(x, y)).toBeLessThan(outer);
        expect(Math.cos(Math.atan2(y, x) - dir)).toBeGreaterThan(Math.cos(fan.half));
      }
    }
  }
});

it('leaves both faces bare during the pause and never lights copies or other Queen cards', () => {
  expect(draw(1, 45, { seen: 'spent' }).parts).toEqual([]);
  expect(draw(2, 1, { form: 'tell' }).parts).toEqual([]);
  expect(draw(2, 45, { seen: 'spent' }).parts).toEqual([]);
  expect(draw(1, 1, { lordMark: undefined }).parts).toEqual([]);
  expect(draw(1, 1, { part: undefined }).parts).toEqual([]);
  expect(draw(1, 0).parts).toEqual([]);
  for (const card of ['G1', 'G3', 'G5', 'G7']) expect(draw(1, 22, { card }).parts).toEqual([]);
});

it('keeps painted Last Court thorns behind the moving rim on both bows and cuts them at cover', () => {
  const key = 'field-la7/enemy_la7_the_gloaming_queen_phase3_strike';
  const pack = JSON.parse(readFileSync('public/assets/la7/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const { sink, parts } = recorder();
  const draw: PictureSink = { ...sink, part(name, x, y, sx, sy, rot, tint, alpha, ax, ay, _add, x0, y0, x1, y1) {
    expect(name).toBe(key);
    expect([x0,x1].map(u => Math.round(frame.w * (ax! + (u-x)/Math.abs(sx))))).toEqual([66,90]);
    expect([y0,y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)))).toEqual([46,84]);
    sink.add('box', x, y, x1-x0, y1-y0, rot, tint, alpha);
  } };
  hold(cut);
  try {
    for (const beat of [1,2]) {
      const dir = fan.dir + (beat-1)*145*Math.PI/180;
      const card = { ...fan, dir };
      let bearings: number[] | undefined;
      for (let tick = 1; tick <= 45; tick++) {
        const outer = fan.hole + (fan.r - fan.hole)*tick/45, inner = Math.max(fan.hole, outer - .7);
        const part = { angle: Math.atan2(Math.sin(dir), Math.cos(dir)), arc: fan.half, inner, outer };
        const mark = item('hazard', { lordMark: true, card: 'G8', strikeBeat: beat, form: 'live', part });
        parts.length = 0;
        lordStrike(mark, card, draw, n, w);
        expect(parts).toHaveLength(11);
        const angles = parts.map(p => p.rot);
        if (!bearings) bearings = angles;
        expect(angles).toEqual(bearings);
        const rim = outer - Math.min(w.dark + w.pale, .14*(outer-inner));
        for (const p of parts) {
          expect(p.shape).toBe('box');
          const reach = Math.hypot(p.x-fan.x, p.y-fan.y);
          expect(reach - p.sy/2).toBeGreaterThan(inner);
          for (const {ax,ay} of sidesOf(p).sides) {
            const x = ax-fan.x, y = ay-fan.y;
            expect(Math.hypot(x,y)).toBeLessThanOrEqual(rim + 1e-7);
            expect(Math.cos(Math.atan2(y,x)-dir)).toBeGreaterThan(Math.cos(fan.half));
          }
        }
        if (tick !== 22) continue;
        const wall = parts[5]!.x;
        parts.length = 0;
        lordStrike({ ...mark, seen: 'spent' }, card, draw, n, w);
        lordStrike({ ...mark, form: 'tell' }, card, draw, n, w);
        lordStrike({ ...mark, lordMark: undefined }, card, draw, n, w);
        expect(parts).toHaveLength(0);
        lordStrike(mark, card, cutSink(draw, lessOf([[1,0,wall]]), .001), n, w);
        expect(parts.some(p => p.shape === 'tri')).toBe(true);
        for (const p of parts) for (const edge of sidesOf(p).sides) {
          expect(edge.ax).toBeGreaterThanOrEqual(wall - 1e-7);
        }
      }
    }
  } finally { drop(cut); }
});
