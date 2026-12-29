import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { cardBox } from '../../../src/sim/enemies/hand';
import { crossingPair } from '../../../src/world/marks/crossing-pair';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { inPart, item, recorder } from './raster';

it.each([
  ['la1', 'body-la1-gargoyle-hound-elite/strike-2'],
  ['la2', 'field-la2/enemy_la2_dire_wolf_strike'],
] as const)('keeps the %s toe cuts inside the launch and the same four corners whichever square axis leads', (land, key) => {
  const pack = JSON.parse(readFileSync('public/assets/' + land + '/pack.json', 'utf8')) as PackJson;
  const art = { ...pack, frames: { [key]: pack.frames[key]! } };
  const lane = { kind: 'lane', square: true, x: 0, y: 0, x2: 1, y2: 0, r: .4 } as const;
  function draw(depth: number, now = 10, flags = 0, rotate = false, wall = false) {
    const liveBox = rotate ? cardBox(0, -depth, 0, depth, .4) : cardBox(-depth, 0, depth, 0, .4);
    const row = item('hazard', { card: 'Crossing Pair, elite Pack Flanker', form: 'live',
      mark: 'chevrons', liveAt: 10, endAt: 20, liveBox, flags });
    const { sink, parts } = recorder(0, now);
    const toes: number[][] = [];
    const part: PictureSink['part'] = (frame, x, y, _sx, _sy, turn, _tint, _alpha, _ax, _ay, _add, x0, y0, x1, y1) => {
      expect(frame).toBe(key);
      for (const u of [x0-x, x1-x]) for (const v of [y0-y, y1-y]) {
        const px = x + u*Math.cos(turn) - v*Math.sin(turn);
        const py = y + u*Math.sin(turn) + v*Math.cos(turn);
        expect(Math.abs(px)).toBeLessThan(depth);
        expect(Math.abs(py)).toBeLessThan(.4);
        expect(Math.sign(px)).toBe(Math.sign(x));
        expect(Math.sign(py)).toBe(Math.sign(y));
        if (wall) expect(px).toBeGreaterThan(0);
        else expect(parts.some(p => p.colour === 0x171317 && inPart(p, px, py))).toBe(true);
      }
      toes.push([x, y, Math.cos(turn), Math.sin(turn), y1-y0].map(v => +v.toFixed(7)));
    };
    const into = Object.assign(sink, { part });
    crossingPair(row, lane, wall ? cutSink(into, lessOf([[1, 0, 0]]), .001) : into);
    return { parts, toes: toes.sort() };
  }
  const fallback = draw(.05);
  expect(fallback.toes).toHaveLength(0);
  hold(art);
  try {
    const launch = draw(.05);
    expect(launch.parts).toEqual(fallback.parts);
    expect(launch.toes).toHaveLength(4);
    expect(draw(.4).toes).toHaveLength(4);
    expect(draw(.4, 10, 0, true).toes).toEqual(draw(.4).toes);
    expect(draw(.4, 10, 0, false, true).toes).toHaveLength(2);
    expect(draw(.4, 10, REDUCE_MOTION_BIT)).toEqual(draw(.4, 15));
    expect(draw(.4, 19).toes).not.toEqual(draw(.4).toes);
    for (const tick of [9, 20]) expect(draw(.4, tick).toes).toHaveLength(0);
  } finally { drop(art); }
});
