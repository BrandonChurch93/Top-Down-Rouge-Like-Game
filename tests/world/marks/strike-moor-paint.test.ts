import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { paintNumbers, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { cardOf, widths } from '../../../src/world/marks/paint';
import { moorStrike } from '../../../src/world/marks/strike-moor';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
const anchor = 'field-la3/enemy_la3_the_drowned_baron_strike';
const wake = 'finale-la3/enemy_la3_the_drowned_baron_k6';
const peat = 'field-la3/queen_peat';
const n = paintNumbers(true), w = widths(n, 1/48, true, 1/96);

it.each([0, 1, 2] as const)('keeps Baron flukes and jets off the rider and inside impact %i', beat => {
  const row = item('hazard', { look: 'circle.Heavy', lordMark: true, form: 'live',
    card: beat ? 'B3' : 'B1', strikeBeat: beat || undefined, size: beat ? 1 : 1.35,
    liveAt: 10, endAt: beat ? 24 : 11 });
  const r = row.size - w.dark - w.surround;
  function paint(now: number, flags = 0, cover = '', spent = false) {
    const { sink, parts } = recorder(.01, now);
    const stamps: { key: string; x: number; y: number }[] = [];
    function record(key: string, x: number, y: number, radius: number) {
      expect(Math.hypot(x,y) + radius).toBeLessThan(r);
      if (beat === 1) expect(Math.abs(x) - radius).toBeGreaterThan(.30*r);
      stamps.push({ key, x, y });
    }
    const draw: PictureSink = { ...sink,
      riderBox: () => cover === 'rider' ? { x0: 0, x1: 2, y0: -2, y1: 2 } : null,
      picture(key, x, y, sx, sy) {
        expect(key).toBe(peat);
        record(key, x, y, Math.hypot(sx, sy)/2);
      },
      part(key, x, y, sx, sy, _rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        const frame = pack.frames[key]!;
        const xs = [x0,x1].map(p => Math.round(frame.w*(ax!+(p-x)/sx))).sort((a,b) => a-b);
        const ys = [y0,y1].map(p => Math.round(frame.h*(ay!+(p-y)/sy)));
        expect([...xs, ...ys]).toEqual(key === wake ? [150,245,159,184] : [278,320,150,210]);
        record(key, x, y, Math.hypot(x1-x0,y1-y0)/2);
      },
    };
    moorStrike({ ...row, flags, seen: spent ? 'spent' : undefined }, cardOf(row),
      cover === 'wall' ? cutSink(draw, keepOf([[1,0,.45*r]]), .001) : draw, n, w);
    return { stamps, parts };
  }
  hold(pack);
  try {
    const middle = paint(beat ? 17 : 10);
    expect(middle.stamps.map(p => p.key)).toEqual([wake, beat ? peat : anchor, wake, beat ? peat : anchor]);
    for (const cover of ['rider','wall']) {
      const covered = paint(10, 0, cover);
      expect(covered.stamps.filter(p => p.x < 0)).toHaveLength(2);
      // The far clod stops at .43r, just clear of the wall at .45r.
      const clearClod = beat === 2 && cover === 'wall';
      expect(covered.stamps.filter(p => p.x > 0).map(p => p.key)).toEqual(clearClod ? [peat] : []);
      expect(covered.parts.some(p => p.colour === 0x477778)).toBe(true);
    }
    expect(paint(10, 0, '', true).stamps).toHaveLength(0);
    if (beat) {
      expect(middle.stamps[1]!.y).toBeLessThan(paint(10).stamps[1]!.y);
      expect(paint(10, REDUCE_MOTION_BIT)).toEqual(middle);
    }
  } finally { drop(pack); }
  const bare = paint(10);
  expect(bare.stamps).toHaveLength(0);
  expect(bare.parts.some(p => p.shape === 'tri')).toBe(true);
});
