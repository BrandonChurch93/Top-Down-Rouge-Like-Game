import { expect, it } from 'vitest';
import { splitLate } from '../../../src/world/bodies/split-late';
import { recorder } from '../marks/raster';

const fae = 'enemy_la7_glamour_changeling', idol = 'enemy_la8_shattered_idol';
function draw(look: string, t: number, fade = 1, tough = false) {
  const { sink, parts } = recorder();
  splitLate(look, sink, 3, 5, 1, t, fade, tough);
  return parts;
}

it.each([fae, idol])('%s breaks low, folds inward and leaves only fading chips', look => {
  const open = draw(look, .6);
  const span = (t: number) => Math.max(...draw(look, t).map(p => Math.abs(p.x - 3)));
  expect(span(.6)).toBeGreaterThan(span(0));
  expect(span(1)).toBeLessThan(span(.6));
  expect(open.some(p => p.shape === (look === fae ? 'half' : 'box'))).toBe(true);
  expect(open).not.toEqual(draw(look, .6, 1, true));
  for (const p of open) {
    expect(['half', 'box', 'diamond', 'tri']).toContain(p.shape);
    const reach = p.shape === 'half' ? Math.max(p.sx, p.sy) : Math.hypot(p.sx, p.sy) / 2;
    expect(Math.abs(p.y - 5) + reach).toBeLessThan(.22);
  }
  const dust = draw(look, 1, .2);
  expect(dust.length).toBeGreaterThan(0);
  expect(dust.every(p => p.shape === 'diamond' && p.alpha <= .2)).toBe(true);
  expect(draw(look, 1, 0)).toEqual([]);
});

it('leaves the copy and brood alone', () => {
  expect(draw('enemy_la7_glamour_changeling_copy', .6)).toEqual([]);
  expect(draw('enemy_la8_idol_shard', .6)).toEqual([]);
});
