import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { flueStrike } from '../../../src/world/marks/strike-flue';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the Monarch’s iron point and hot coal on the live head, rear spray and both inward gates', () => {
  const pack = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8')) as PackJson;
  const lance = 'field-la6/enemy_la6_the_ashen_monarch_strike';
  const coal = 'field-la6/enemy_la6_the_ashen_monarch_phase3_strike';
  const cut = { ...pack, frames: { [lance]: pack.frames[lance]!, [coal]: pack.frames[coal]! } };
  const n = paintNumbers(true), w = widths(n, .025, true, .0125);
  const lane = { kind: 'lane', square: true, x: 0, y: 1, x2: 0, y2: -3, r: .8 } as const;
  const row = item('hazard', { form: 'live', lordMark: true, card: 'A1', endAt: 105 + ticksOf(.22),
    liveBox: { x: 0, y: 0, hx: 0, hy: -.35, w: .8 } });
  const { sink, parts } = recorder(0, 105);
  const images: number[][] = [];
  const draw: PictureSink = { ...sink,
    part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
      const frame = pack.frames[name]!;
      const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx)));
      const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)));
      expect([...xs, ...ys]).toEqual(name === lance ? [284, 320, 84, 104] : [243, 269, 104, 130]);
      if (name === lance) {
        expect(rot).toBeCloseTo(-Math.PI/2);
        expect(x1-x).toBeLessThan(.35);
        expect(y1-y).toBeLessThan(.8);
      }
      images.push([x, y, Math.hypot(x1-x, y1-y)]);
    },
  };
  hold(cut);
  try {
    flueStrike(row, lane, draw, n, w);
    expect(images.splice(0)).toHaveLength(1);
    expect(parts.splice(0).map(p => p.shape)).toEqual(['tri']);
    flueStrike(row, lane, cutSink(draw, lessOf([[1, 0, 0]]), .001), n, w);
    expect(parts.length).toBeGreaterThan(0);
    flueStrike(row, lane, { ...draw, riderBox: () => ({ x0: -1, y0: -1, x1: 1, y1: 1 }) }, n, w);
    expect(images).toHaveLength(0);
    const rear = { kind: 'wedge', x: 0, y: 0, r: 1.65, hole: 0, dir: Math.PI, half: .96 } as const;
    function sparks(now: number, flags = 0) {
      flueStrike({ ...row, flags }, rear, { ...draw, now }, n, w);
      return images.splice(0);
    }
    expect(sparks(104)).toHaveLength(0);
    expect(sparks(105)).not.toEqual(sparks(111));
    expect(sparks(105, REDUCE_MOTION_BIT)).toEqual(sparks(111, REDUCE_MOTION_BIT));
    for (const strikeBeat of [1, 2] as const) {
      const dir = strikeBeat === 1 ? -.7 : 1.48;
      const gate = { ...rear, dir, half: .144, hole: 3.12, r: 8.32 };
      const part = { inner: 3.12, outer: 3.92, angle: dir, arc: gate.half };
      flueStrike({ ...row, card: 'A7', mark: 'cone.front', strikeBeat, part }, gate, draw, n, w);
      expect(images.length).toBeGreaterThan(0);
      for (const [x, y, pad] of images.splice(0)) {
        const r = Math.hypot(x!, y!);
        expect(r - pad!).toBeGreaterThan(part.inner);
        expect(r + pad!).toBeLessThan(part.outer);
        expect(Math.abs(Math.atan2(y!, x!) - dir) + Math.asin(pad! / r)).toBeLessThan(gate.half);
      }
    }
  } finally { drop(cut); }
  parts.length = 0;
  flueStrike(row, lane, draw, n, w);
  expect(parts.length).toBeGreaterThan(1);
  expect(images).toHaveLength(0);
});
