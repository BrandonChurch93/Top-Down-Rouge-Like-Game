import { expect, it } from 'vitest';
import { bombardier } from '../../src/sim/boss/bombardier';
import { chainBlast } from '../../src/sim/boss/bombardier-la4';
import { wastesBomb } from '../../src/world/wastes-bomb';
import { roleFixture } from '../sim/boss/role-helpers';
import { item, recorder } from './marks/raster';

it('keeps the clod on its lob, rolls the cracked shell behind the lane front and isolates LA4 objects', () => {
  const sign = chainBlast();
  const { state, kit } = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', false, sign.land);
  const lob = item('burst', { look: 'keg_lob', x: 4, y: 2, x2: -2, y2: 2, t: .5, size: kit.lob.radiusL });
  const { parts, sink } = recorder();
  expect(wastesBomb(roleFixture(frame => bombardier(frame, []), 'Bombardier').state, lob, sink)).toBe(false);
  expect(wastesBomb(state, { ...lob, form: 'shadow' }, sink)).toBe(false);
  expect(wastesBomb(state, { ...lob, kind: 'hazard', state: 'cinderBurst' } as typeof lob, sink)).toBe(false);
  expect(parts).toHaveLength(0);
  expect(wastesBomb(state, lob, sink)).toBe(true);
  expect(parts[0]!.x).toBeCloseTo(1);
  expect(parts[0]!.y).toBeLessThan(lob.y);
  parts.length = 0;
  wastesBomb(state, { ...lob, t: 1 }, sink);
  expect(parts[0]).toMatchObject({ x: lob.x, y: lob.y });
  const roll = (flown: number) => {
    const r = recorder();
    expect(wastesBomb(state, { ...lob, look: 'keg_roll', size: .5, flown, angle: Math.PI }, r.sink)).toBe(true);
    return r.parts;
  };
  const sphere = roll(0).find(p => p.shape === 'disc' && p.sx === p.sy)!;
  expect(sphere.x - sphere.sx).toBeCloseTo(lob.x);
  expect(roll(0)).not.toEqual(roll(.5));
  const dread = roleFixture(frame => bombardier(frame, [sign]), 'Bombardier', true, sign.land);
  for (const look of ['keg_set', 'keg_blast', 'great_barrel', 'great_burst']) {
    const b = recorder();
    expect(wastesBomb(dread.state, { ...lob, look }, b.sink), look).toBe(true);
    expect(b.parts.length).toBeGreaterThan(0);
  }
});
