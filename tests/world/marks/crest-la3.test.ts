import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { contact } from '../../../src/world/marks/contact';
import { cutSink, keepOf } from '../../../src/world/marks/hole';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, outside, recorder } from './raster';

it('lifts peat inside the Mire wave sector and freezes only its local motion under Reduce Motion', () => {
  const pack = JSON.parse(readFileSync('public/assets/la3/pack.json', 'utf8')) as PackJson;
  const key = 'field-la3/queen_peat';
  const cut = { ...pack, frames: { [key]: pack.frames[key]! } };
  const row = item('hazard', { form: 'live', crestLand: 'LA3', card: 'B3', liveAt: 10, endAt: 30 });
  const card = { kind: 'round', x: 0, y: 0, r: 5, hole: 0 } as const;
  function paint(now: number, inner: number, flags = 0, wall = false) {
    const part = { inner, outer: inner + .6, arc: .22, angle: 0 };
    const sector = { ...card, kind: 'wedge', r: part.outer, hole: inner, half: part.arc, dir: 0 } as const;
    const { sink, parts } = recorder(.01, now);
    const clods: number[][] = [];
    sink.picture = (name, x, y, w, h, rot, _tint, _alpha, ax = .5, ay = .5) => {
      expect(name).toBe(key);
      clods.push([x, y, rot]);
      for (const u of [-ax, 1-ax]) for (const v of [-ay, 1-ay]) {
        expect(outside(sector, x + u*w*Math.cos(rot) - v*h*Math.sin(rot),
          y + u*w*Math.sin(rot) + v*h*Math.cos(rot))).toBeLessThan(1e-7);
      }
    };
    contact({ ...row, part, flags }, card, wall ? cutSink(sink, keepOf([[1, 0, inner + .42]]), .001) : sink);
    return { clods, parts };
  }
  hold(cut);
  try {
    const start = paint(10, .1), crest = paint(20, .1);
    expect(start.clods).toHaveLength(1);
    expect(crest.clods[0]![0]).toBeGreaterThan(start.clods[0]![0]!);
    expect(crest.parts.some(p => p.colour === 0x67978f)).toBe(true);
    expect(paint(10, .1, REDUCE_MOTION_BIT)).toEqual(crest);
    const early = paint(11, 1, REDUCE_MOTION_BIT), late = paint(29, 2, REDUCE_MOTION_BIT);
    expect(late.clods[0]![0]! - early.clods[0]![0]!).toBeCloseTo(1);
    expect(late.clods[0]![2]).toBe(early.clods[0]![2]);
    const clipped = paint(20, 1, 0, true);
    expect(clipped.clods).toHaveLength(0);
    expect(clipped.parts.some(p => p.colour === 0xa27947)).toBe(true);
  } finally { drop(cut); }
  expect(paint(20, 1).parts.some(p => p.colour === 0xa27947)).toBe(true);
});
