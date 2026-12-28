import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { REDUCE_MOTION_BIT } from '../../../src/world/marks/numbers';
import { hazard } from '../../../src/world/marks/paint';
import { item, recorder } from './raster';

it('runs a single clipped countdown bead on the regular Spore Puff tell only', () => {
  // Lit Fuse has no mark word; the Great Barrel tests exercise a different clock.
  const draw = (t: number, more: Partial<WorldItem> = {}) => {
    const { sink, parts } = recorder(1/32);
    hazard(item('hazard', { x: 0, y: 0, look: 'circle.Heavy', size: 1.35,
      card: 'Lit Fuse, Sapper', form: 'tell', t, ...more }), sink);
    return parts.filter(p => p.shape === 'disc');
  };
  const right = draw(.25), bottom = draw(.5);
  expect(right).toHaveLength(2);
  expect(right[0]!.sx).toBeGreaterThan(right[1]!.sx);
  expect(right[1]!.x).toBeGreaterThan(1.35);
  expect(bottom[1]!.y).toBeCloseTo(right[1]!.x);
  expect(bottom[1]!.x).toBeCloseTo(0);
  const quiet = { flags: REDUCE_MOTION_BIT };
  expect(draw(.11, quiet)).toEqual(draw(.12, quiet));
  expect(draw(.25, { paintCut: { ring: { x: 0, y: 0, r: 1 } } })).toEqual([]);
  expect(draw(.25, { card: 'Deep Fuse, elite Sapper' })).toEqual([]);
  expect(draw(1, { form: 'live' })).toEqual([]);
});
