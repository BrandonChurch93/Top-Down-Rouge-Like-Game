import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { eliteCall } from '../../../src/world/marks/elite-calls';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT, SPOT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('gathers only the unembroidered cloth inside one Countess birth and restores cuttable pleats at a wall', () => {
  const key = 'rider/rim-cape-hang-2';
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  function draw(t: number, flags = 0, wall = false) {
    const { sink, parts } = recorder();
    const folds: number[][] = [];
    const r = .35;
    sink.picture = (frame, x, y, w, h, turn, _tint, _alpha, ax = 0, ay = 0, _add, cut = 0) => {
      expect(frame).toBe(key);
      expect((1-cut)*pack.frames[key]!.h).toBeCloseTo(28);
      for (const u of [-ax*w, (1-ax)*w]) for (const v of [-ay*h, (1-cut-ay)*h]) {
        expect(Math.hypot(x + u*Math.cos(turn) - v*Math.sin(turn),
          y + u*Math.sin(turn) + v*Math.cos(turn))).toBeLessThan(r*SPOT.close);
      }
      folds.push([x, y, w, h, turn]);
    };
    eliteCall(item('hazard', { card: 'Fairy Ring Snare, Armillary Countess',
      form: 'tell', mark: 'spot', size: r, t, flags }),
    wall ? cutSink(sink, lessOf([[1, 0, 0]]), .001) : sink);
    return { folds, parts };
  }
  const clipped = draw(.5, 0, true);
  expect(clipped.parts.length).toBeGreaterThan(0);
  const trim = draw(.5).parts.filter(p => p.colour === 0xe5dfdf);
  expect(trim).toHaveLength(3);
  hold(art);
  try {
    const mid = draw(.5);
    expect(mid.folds).toHaveLength(3);
    expect(mid.parts.filter(p => p.colour === 0xe5dfdf)).toEqual(trim);
    expect(draw(0).folds).not.toEqual(draw(1).folds);
    expect(draw(0, REDUCE_MOTION_BIT)).toEqual(mid);
    expect(draw(1, REDUCE_MOTION_BIT)).toEqual(mid);
    expect(draw(.5, 0, true)).toEqual(clipped);
  } finally { drop(art); }
});
