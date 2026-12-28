import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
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
