import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../src/scenes/level/table';
import { broodBirth } from '../../src/world/brood-birth';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
import { FLAG } from '../../src/world/sheets/words';
import { splitRiseTicks } from '../../src/world/split-source';
import { makeBed, VIEW_OF_ONE } from '../sim/enemies/driver';
import { item, recorder } from './marks/raster';

it('opens just two painted husk lips behind the unchanged S3 Briarling during S4', () => {
  const { state } = makeBed(1, VIEW_OF_ONE, 'LA2.5');
  const key = 'field-la2/enemy_la2_bramble_pod_strike';
  const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const start = splitRiseTicks * .75;
  function draw(age: number, lateBrood = true, flags = 0) {
    const { sink, parts } = recorder();
    const lips: number[][] = [];
    const drawSink: PictureSink = { ...sink,
      part(name, x, y, sx, sy, rot, _tint, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(parts).toHaveLength(0);
        expect(name).toBe(key);
        const xs = [x0, x1].map(u => Math.round(frame.w * (ax! + (u-x)/sx))).sort((a,b) => a-b);
        const ys = [y0, y1].map(v => Math.round(frame.h * (ay! + (v-y)/sy)));
        expect([...xs, ...ys]).toEqual([35, 85, 38, 118]);
        expect(Math.sign(sx)).toBe(-Math.sign(x));
        lips.push([x, y, rot]);
      },
    };
    const child = item('enemy', { look: 'enemy_la2_bramble_pod', form: 'regular', x: 0, y: 0,
      size: .3, facing: 1, flags, splitterAge: age, lateBrood });
    expect(broodBirth(child, drawSink, state)).toBe(true);
    return { lips, parts };
  }
  hold(cut);
  try {
    const base = draw(start, false), first = draw(start), last = draw(splitRiseTicks - 1);
    expect(base.lips).toHaveLength(0);
    expect(base.parts.length).toBeGreaterThan(0);
    expect(first.parts).toEqual(base.parts);
    expect(first.lips).toHaveLength(2);
    expect(last.lips[1]![0]!).toBeGreaterThan(first.lips[1]![0]!);
    expect(draw(start - 1).lips).toHaveLength(0);
    expect(draw(splitRiseTicks).lips).toHaveLength(0);
    expect(draw(start, true, FLAG.reduceMotion)).toEqual(draw(splitRiseTicks - 1, true, FLAG.reduceMotion));
  } finally { drop(cut); }
  expect(draw(start).parts.filter(p => p.colour === 0x100e12)).toHaveLength(4);
});
