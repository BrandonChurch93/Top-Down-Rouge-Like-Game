import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { gust } from '../../../src/world/marks/gust';
import { gustLA8 } from '../../../src/world/marks/gust-la8';
import { cutSink, lessOf } from '../../../src/world/marks/hole';
import { GUST, REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { drop, hold, type PackJson } from '../../../src/world/sheets/pack';
import { item, recorder } from './raster';

it('keeps the Hierarch’s painted powder inside each seeded wisp through travel and fade', () => {
  const pack = JSON.parse(readFileSync('public/assets/common/pack.json', 'utf8')) as PackJson;
  const keys = ['fx-steel/puff-2', 'fx-steel/puff-3'];
  const loaded = { ...pack, frames: Object.fromEntries(keys.map(k => [k, pack.frames[k]!])) };
  function draw(seed: number, span: number, alpha: number, wall = false) {
    const { sink, parts } = recorder();
    const angle = .7 + seed;
    const pictures: { key: string; sx: number; sy: number; opacity: number }[] = [];
    sink.picture = (key, x, y, sx, sy, rot, _tint, opacity, ax, ay, add) => {
      expect([x, y, rot, ax, ay, !!add]).toEqual([2, -1, angle, .5, .5, false]);
      expect(Math.hypot(sx, sy)).toBeLessThan(span);
      expect(Math.abs(sy)).toBeLessThan(span * GUST.broadOf[0]);
      expect(Math.abs(sx)).toBeGreaterThan(3 * Math.abs(sy));
      pictures.push({ key, sx, sy, opacity });
    };
    gustLA8(wall ? cutSink(sink, lessOf([[1, 0, 2]]), .001) : sink, 2, -1, angle, span, alpha, seed);
    return { pictures, parts };
  }
  function front(size: number, flags: number) {
    const { sink } = recorder();
    const points: number[][] = [];
    sink.picture = (_key, x, y) => points.push([x, y]);
    gust(item('warning', { gustLand: 'LA8', form: 'live', look: 'gust', size, flags }), sink);
    return points;
  }
  expect(draw(1, .3, 1).parts.length).toBeGreaterThan(0);
  hold(loaded);
  try {
    const variants = new Set<string>();
    for (const span of GUST.puffL) for (const seed of [0, 1, 2, 3]) {
      const full = draw(seed, span, 1);
      expect(full.pictures).toHaveLength(1);
      expect(full.parts).toHaveLength(0);
      const puff = full.pictures[0]!;
      variants.add(puff.key);
      expect(draw(seed, span, .25).pictures).toEqual([{ ...puff, opacity: puff.opacity / 4 }]);
    }
    expect(variants).toEqual(new Set(keys));
    expect(draw(0, .3, 0)).toEqual({ pictures: [], parts: [] });
    const clipped = draw(1, .3, 1, true);
    expect(clipped.pictures).toHaveLength(0);
    expect(clipped.parts.length).toBeGreaterThan(0);
    const moving = front(3, REDUCE_MOTION_BIT);
    expect(moving.length).toBeGreaterThan(0);
    expect(moving).toEqual(front(3, 0));
    expect(moving).not.toEqual(front(4, REDUCE_MOTION_BIT));
  } finally { drop(loaded); }
});
