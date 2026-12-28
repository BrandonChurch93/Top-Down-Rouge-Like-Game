import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { paintFrostpeak } from '../../../src/world/floors/frostpeak';
import { drop, hold } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

it('keeps the full Frostpeak approach free of ruts, slate and banners while F3 draws in', () => {
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const x = 12.7, y = -4.5;
  function draw(r: number, picture: number, now = 0, flags = 0) {
    const layers: Parameters<WorldSink['picture']>[] = [];
    paintFrostpeak(item('ground', {
      x, y, x2: 32, y2: 28, flags, picture, lordRing: r ? { x, y, r } : undefined,
      state: 'break', stateSince: 0, until: 120,
    }), { now, add() {}, picture: (...args) => layers.push(args) });
    return layers;
  }
  hold(pack, []);
  try {
    const field = draw(0, 1);
    expect(field.some(([name]) => name === 'floor-la5/ruts')).toBe(true);
    expect(field.some(([name]) => name === 'props-la5/pillar')).toBe(false);
    const full = draw(8, 1);
    const banners = (layers: typeof full) => layers.filter(([name]) => name === 'props-la5/pillar');
    expect(banners(full)).toHaveLength(2);
    expect(full.some(([name]) => name === 'floor-la5/causeway')).toBe(true);
    for (const [name, px, py, w, h, angle, , , ax = .5, ay = .5] of full) {
      if (name === 'floor-la5/base' || name === 'floor-la5/drift') continue;
      // Every corner must be beyond the tangent to the original rim.
      const dx = px - x, dy = py - y;
      for (const u of [-ax * w, (1 - ax) * w]) for (const v of [-ay * h, (1 - ay) * h]) {
        const a = dx + u * Math.cos(angle) - v * Math.sin(angle);
        const b = dy + u * Math.sin(angle) + v * Math.cos(angle);
        expect((a * dx + b * dy) / Math.hypot(dx, dy), name).toBeGreaterThan(8);
      }
    }
    const cold = draw(8, 2, 120);
    expect(banners(cold)[0]![6]).not.toBe(banners(full)[0]![6]);
    expect(draw(7.1, 2, 0, FLAG.reduceMotion)).toEqual(cold);
    expect(draw(6.25, 3)).toEqual(cold);
  } finally {
    drop(pack);
  }
});
