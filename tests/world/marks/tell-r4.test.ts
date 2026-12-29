import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { widths } from '../../../src/world/marks/paint';
import { marbleTell } from '../../../src/world/marks/tell-r4';
import { inPart, item, recorder } from './raster';

const n = paintNumbers();
const slab = { kind: 'lane', x: 5, y: -3, x2: 5, y2: -3, square: true, reach: 1.125, r: 1.125, way: 0 } as const;

it('keeps the marble lips inside the growing square, below the count and clear of the corner studs', () => {
  const pack = JSON.parse(readFileSync('public/assets/la8/pack.json', 'utf8')) as PackJson;
  const key = 'walls-la8/run_top', cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  function stamp(beat: number, t: number, way: number, flags = 0, clipped = false) {
    const { sink, parts } = recorder();
    const lips: number[] = [];
    const part: PictureSink['part'] = (name, x, y, _w, _h, rot, _tint, _alpha, _ax, _ay, _add, l, top, right, bottom) => {
      expect([name, rot, parts.length]).toEqual([key, way, 1]);
      const front = parts[0]!.sx/2;
      const v = (y-slab.y)*Math.cos(way) - (x-slab.x)*Math.sin(way);
      expect(Math.abs(v) + (bottom-top)/2).toBeLessThan(front);
      const cornerBacking = draw(beat, t, way, flags).parts[1]!;
      expect((right-l)/2 + cornerBacking.sx).toBeLessThan(front);
      lips.push(v);
    };
    const into = clipped ? cutSink(sink, lessOf([[1, 0, slab.x]]), .001) : sink;
    marbleTell(item('hazard', { card: 'R4', form: 'tell', strikeBeat: beat, t, flags }),
      { ...slab, way }, Object.assign(into, { part }), n, widths(n, .025));
    if (!clipped) expect(parts).toEqual(draw(beat, t, way, flags).parts);
    return lips;
  }
  hold(cut);
  try {
    for (const way of [0, Math.PI/4]) for (const beat of [1, 2]) {
      const start = stamp(beat, 0, way), end = stamp(beat, 1, way);
      expect(start[0]).toBeLessThan(0);
      expect(start[1]).toBeGreaterThan(0);
      expect(end[1]).toBeGreaterThan(start[1]!);
      expect(stamp(beat, .1, way, REDUCE_MOTION_BIT)).toEqual(stamp(beat, .3, way, REDUCE_MOTION_BIT));
    }
    expect(stamp(2, 1, 0, 0, true)).toEqual([]);
  } finally { drop(cut); }
  expect(stamp(1, 1, 0)).toEqual([]);
});

function draw(strikeBeat: number | undefined, t: number, way = 0, flags = 0, square = true) {
  const { sink, parts } = recorder();
  const mark = item('hazard', { card: 'R4', form: 'tell', strikeBeat, t, flags });
  const used = marbleTell(mark, { ...slab, way, square }, sink, n, widths(n, 0.025));
  return { used, parts };
}

it('keeps the single solid stamp and two cut stamps legible from lock through the offbeat hold', () => {
  for (const way of [0, Math.PI / 4]) for (const t of [0, 0.5, 1]) for (const beat of [1, 2]) {
    const { used, parts } = draw(beat, t, way);
    expect(used).toBe(true);
    const bars = parts.filter(p => p.colour === n.palette.bright && p.sy > p.sx);
    expect(bars).toHaveLength(beat);
    const topFirst = [...parts].reverse();
    for (const bar of bars) {
      const at = (v: number) => topFirst.find(p => inPart(p, bar.x - v * Math.sin(way), bar.y + v * Math.cos(way)))?.colour;
      expect(at(0)).toBe(beat === 1 ? n.palette.bright : n.edge);
      expect(at(bar.sy / 4)).toBe(n.palette.bright);
      expect(at(-bar.sy / 4)).toBe(n.palette.bright);
    }
    for (const p of parts) {
      const dx = p.x - slab.x, dy = p.y - slab.y;
      expect(p.rot).toBe(way);
      expect(Math.abs(dx * Math.cos(way) + dy * Math.sin(way)) + p.sx / 2).toBeLessThan(slab.reach);
      expect(Math.abs(dy * Math.cos(way) - dx * Math.sin(way)) + p.sy / 2).toBeLessThan(slab.r);
    }
  }
});

it('fills toward the corners, stepping instead of sliding under reduced motion', () => {
  const span = (t: number, flags = 0) => draw(2, t, 0, flags).parts.find(p => p.colour === n.palette.core)!.sx;
  expect(span(0.3)).toBeGreaterThan(span(0.1));
  expect(span(0.3, REDUCE_MOTION_BIT)).toBe(span(0.1, REDUCE_MOTION_BIT));
  expect(span(0.5, REDUCE_MOTION_BIT)).toBeGreaterThan(span(0.3, REDUCE_MOTION_BIT));
  expect(span(1, REDUCE_MOTION_BIT)).toBe(span(1));
});

it('leaves the generic front untouched without a known beat or square footprint', () => {
  for (const result of [draw(undefined, 0), draw(3, 0), draw(2, 0, 0, 0, false)]) {
    expect(result).toEqual({ used: false, parts: [] });
  }
});
