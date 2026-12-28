import { expect, it } from 'vitest';
import { splitForge } from '../../../src/world/bodies/split-forge';
import { recorder } from '../marks/raster';

it('leaves low split debris, not another body or spawn circle, and fades in place', () => {
  const paint = (look: string, t: number, fade = 1, tough = false) => {
    const { sink, parts } = recorder();
    splitForge(look, sink, 0, 0, 1, t, fade, tough);
    return parts;
  };
  const looks = ['enemy_la4_sand_wraith', 'enemy_la5_frost_revenant', 'enemy_la6_ember_husk'];
  for (const look of looks) {
    const still = paint(look, .5);
    expect(still.length).toBeGreaterThan(0);
    expect(still.every(p => ['tri', 'diamond', 'box'].includes(p.shape) && Math.abs(p.y) < .32)).toBe(true);
    expect(paint(look, .5, .4)).toEqual(still.map(p => ({ ...p, alpha: .4 })));
    expect(paint(look, .5, 1, true)).not.toEqual(still);
    const width = (t: number) => Math.max(...paint(look, t).map(p => Math.abs(p.x)));
    expect(width(1)).toBeGreaterThan(width(0));
    expect(paint(look, 1, 0)).toEqual([]);
  }
  expect(paint('enemy_la6_ash_thrall', .5)).toEqual([]);
});
