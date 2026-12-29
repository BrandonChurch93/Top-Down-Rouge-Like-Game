import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { PictureSink } from '../../../src/scenes/level/table';
import { outriderFacts, outriderRibbon, outriderSnap, outriderTies } from '../../../src/world/effects/outrider';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { recorder } from '../marks/raster';

it('hangs the embroidered point from the moving tie without changing the ribbon, broken ends or snap', () => {
  const key = 'field-la4/enemy_la4_sand_khan_of_the_jackals';
  const pack = JSON.parse(readFileSync('public/assets/la4/pack.json', 'utf8')) as PackJson;
  const frame = pack.frames[key]!;
  const cut = { ...pack, frames: { [key]: frame } };
  const facts = outriderFacts(), ribbon = outriderRibbon(facts), snap = outriderSnap(facts);
  const cases = ['', 'paused', 'brokenFlank'].map((state, i) => ({
    state, id: 7, x: i === 1 ? -3 : 4, y: 2, size: .4, x2: 0, y2: 1, khanDisc: { x: .7, y: -1 }, t: .6,
  }));
  function draw(row: typeof cases[number], snapping = false) {
    const { parts, sink } = recorder();
    const tip = outriderTies(row).pennant;
    let bottom = tip.y, width = facts.pennantLongL;
    const paint: PictureSink = { ...sink,
      part(name, x, y, w, h, _turn, _colour, _alpha, ax, ay, _add, x0, y0, x1, y1) {
        expect(name).toBe(key);
        expect((x0+x1)/2).toBeCloseTo(tip.x);
        expect(y0).toBeCloseTo(bottom);
        expect(x1-x0).toBeGreaterThan(0);
        expect(x1-x0).toBeLessThan(width);
        expect(frame.w*(ax!+(x0-x)/w)).toBeGreaterThanOrEqual(143);
        expect(frame.w*(ax!+(x1-x)/w)).toBeLessThanOrEqual(168);
        expect(frame.h*(ay!+(y0-y)/h)).toBeGreaterThanOrEqual(200);
        expect(frame.h*(ay!+(y1-y)/h)).toBeLessThan(233);
        width = x1-x0;
        bottom = y1;
      },
    };
    (snapping ? snap : ribbon)(row, paint);
    return { parts, height: bottom-tip.y };
  }
  const bare = cases.map(row => draw(row)), shards = draw(cases[0]!, true);
  hold(cut);
  try {
    cases.forEach((row, i) => {
      const fallback = bare[i]!;
      expect(fallback.height).toBe(0);
      expect(fallback.parts.filter(p => p.shape === 'tri')).toHaveLength(2);
      const painted = draw(row);
      expect(painted.height).toBeCloseTo(facts.pennantHighL);
      expect(painted.parts).toEqual(fallback.parts.filter(p => p.shape !== 'tri' || p.sx > facts.pennantHighL));
    });
    expect(draw(cases[0]!, true)).toEqual(shards);
  } finally { drop(cut); }
});
