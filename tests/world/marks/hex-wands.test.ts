import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { hazard } from '../../../src/world/marks/paint';
import { makeEliteBed, runOut, start } from '../../sim/enemies/elites/bed';
import { recorder } from './raster';

it('brings both wand lights to the locked X and clears the trail behind each bolt', () => {
  const heading = 'Crossed Hex-Wands, Elder Briar Witch';
  const bed = makeEliteBed('Elder Briar Witch');
  const scene = new SceneModel();
  const target = { x: 3, y: 1 };
  bed.rider(target.x, target.y);
  const at = start(bed, heading);
  bed.rider(0, -3);
  const warned = new Set<number>(), passed = new Set<number>();
  runOut(bed, at, () => {
    scene.tick(bed.state, []);
    const rows = scene.list(bed.state, .5);
    for (const h of bed.hazards()) {
      if (h.card !== heading || h.shape.kind !== 'capsule' || h.phase === 'spent') continue;
      const row = rows.find(v => v.kind === 'hazard' && v.id === h.id && !v.line)!;
      const { sink, parts } = recorder(0, bed.state.clock.tick);
      hazard(row, sink);
      const lights = parts.filter(p => p.shape === 'diamond');
      if (h.phase === 'tell') {
        const tip = lights.at(-1)!;
        expect(tip).toBeDefined();
        expect(tip.x).toBeCloseTo(row.x + (target.x - row.x) * row.t);
        expect(tip.y).toBeCloseTo(row.y + (target.y - row.y) * row.t);
        if (row.t > .9) warned.add(h.id);
      } else {
        expect(lights).toHaveLength(0);
        expect(row.x).toBeCloseTo(h.shape.x0);
        expect(row.y).toBeCloseTo(h.shape.y0);
        if (row.x > target.x + row.size) passed.add(h.id);
      }
    }
  });
  expect(warned.size).toBe(2);
  expect(passed).toEqual(warned);
});
