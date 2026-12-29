import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import type { WorldItem } from '../../../src/contracts/world';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import type { Card } from '../../../src/world/marks/shapes';
import { edictsTell } from '../../../src/world/marks/tell-r5';
import { item, recorder } from './raster';

const n = paintNumbers();
const w = { dark: n.darkL, pale: n.darkL * n.paleShare, surround: n.surroundL, point: 1 / 96 };
const edge = { kind: 'lane', x: 4.8, y: 0, x2: -2.4, y2: 2.4 * Math.sqrt(3), r: .425 } as const;

function draw(fields: Partial<WorldItem>, card: Card = edge) {
  const { sink, parts } = recorder();
  const mark = item('hazard', { form: 'tell', strikeBeat: 3, ...fields });
  const replaced = edictsTell(mark, card, sink, n, w);
  return { replaced, parts };
}

describe('Three Edicts tell', () => {
  it('keeps a gilt inset within each moving dash except under the rider or at a cut', () => {
    const key = 'walls-la8/run_top';
    const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
    const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
    function paint(strikeBeat: number, t: number, flags = 0, cover?: 'wall' | 'rider') {
      const { sink, parts } = recorder();
      const centres: number[] = [];
      const part: PictureSink['part'] = (name, x, y, _w, _h, rot, _tint, _alpha, ax, ay, _add, l, top, right, bottom) => {
        const dash = parts.at(-1)!;
        expect([name, x, y, rot, dash.colour]).toEqual([key, dash.x, dash.y, dash.rot, n.palette.bright]);
        expect(ax! * 2016).toBeCloseTo(127);
        expect(ay! * 116).toBeCloseTo(64);
        expect(right-l).toBeLessThan(dash.sx);
        expect(bottom-top).toBeLessThan(dash.sy);
        centres.push(x);
      };
      const x = (edge.x + edge.x2)/2, y = edge.y2/2;
      if (cover === 'rider') sink.riderBox = () => ({ x0: x-.1, x1: x+.1, y0: y-.1, y1: y+.1 });
      const into = cover === 'wall' ? cutSink(sink, lessOf([[1, 0, x]]), .001) : sink;
      const fields = { strikeBeat, t, flags };
      edictsTell(item('hazard', { form: 'tell', card: 'R5', ...fields }), edge, Object.assign(into, { part }), n, w);
      if (cover !== 'wall') expect(parts).toEqual(draw(fields).parts);
      return centres;
    }
    hold(cut);
    try {
      for (const count of [1, 2, 3]) {
        expect(paint(count, 0)).toHaveLength(count);
        expect(paint(count, 1)).toHaveLength(count);
        expect(paint(count, .89, REDUCE_MOTION_BIT)).toEqual(paint(count, .5));
      }
      expect(paint(3, .5, 0, 'rider')).toHaveLength(2);
      expect(paint(1, .5, 0, 'wall')).toEqual([]);
    } finally { drop(cut); }
    expect(paint(3, .5)).toEqual([]);
  });

  it.each([1, 2, 3])('moves %i distinct outlined dashes along the directed side without overshoot', strikeBeat => {
    const dx = edge.x2 - edge.x, dy = edge.y2 - edge.y;
    const length = Math.hypot(dx, dy);
    let previous = -1;
    for (const t of [0, .25, .5, .9, 1]) {
      const { replaced, parts } = draw({ strikeBeat, t });
      expect(replaced).toBe(true);
      expect(parts).toHaveLength(2 * strikeBeat);
      let end = 0;
      for (let j = 0; j < strikeBeat; j++) {
        const dark = parts[j]!, pale = parts[j + strikeBeat]!;
        expect(dark).toMatchObject({ shape: 'box', colour: n.edge, alpha: 1 });
        expect(pale).toMatchObject({ x: dark.x, y: dark.y, rot: dark.rot, colour: n.palette.bright, alpha: 1 });
        expect(dark.sx - pale.sx).toBeCloseTo(2 * w.surround);
        expect(dark.sy - pale.sy).toBeCloseTo(2 * w.surround);
        expect(dark.rot).toBeCloseTo(Math.atan2(dy, dx));
        const x = dark.x - edge.x, y = dark.y - edge.y;
        expect(x * dy - y * dx).toBeCloseTo(0);
        expect(dark.sy / 2).toBeLessThan(edge.r);
        const along = (x * dx + y * dy) / length;
        expect(along - dark.sx / 2).toBeGreaterThan(end);
        end = along + dark.sx / 2;
      }
      expect(end).toBeGreaterThan(previous);
      expect(end).toBeLessThan(length);
      previous = end;
    }
  });

  it('holds the reduced-motion steps but reaches the same endpoint on release', () => {
    for (const [t, step] of [[.49, 0], [.5, .5], [.89, .5], [.90, .90], [.99, .90], [1, 1]] as const) {
      expect(draw({ flags: REDUCE_MOTION_BIT, t })).toEqual(draw({ t: step }));
    }
  });

  it('leaves spent or live lines, missing beats and unsuitable shapes untouched', () => {
    const empty = { replaced: false, parts: [] };
    for (const strikeBeat of [undefined, 0, 1.5, 4]) expect(draw({ strikeBeat })).toEqual(empty);
    expect(draw({ seen: 'spent' })).toEqual(empty);
    expect(draw({ form: 'live' })).toEqual(empty);
    expect(draw({}, { ...edge, x2: edge.x, y2: .1 })).toEqual(empty);
    expect(draw({}, { kind: 'round', x: 0, y: 0, r: 1, hole: 0 })).toEqual(empty);
  });
});
