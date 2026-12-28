import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { bendWeight } from '../../../src/scenes/level/bend';
import { fallLA2 } from '../../../src/world/bodies/fall-la2';

it('folds the retained Blackwood cut toward the feet without inverting the rows or bending the fallen art', () => {
  function pose(name: string, suffix: string, progress: number, side = 1) {
    const look = 'enemy_la2_' + name, veteran = name === 'alpha_dire_wolf';
    const item: WorldItem = {
      kind: 'enemy', form: veteran ? 'namedElite' : 'regular', look, deadAt: 42, flags: 0, id: 1,
      facing: side > 0 ? 1 : -1, x: 0, y: 0, x2: 0, y2: 0, angle: 0, arc: 0, t: 0, value: 0, size: .4, size2: 0,
    };
    const key = (veteran ? 'field-la2-veteran/' : 'field-la2-tough/') + look + suffix;
    return fallLA2(item, key, side*1.2, 1, 0, progress);
  }
  for (const name of ['thorn_archer', 'barkskin_treant', 'alpha_dire_wolf', 'bramble_pod']) {
    const start = pose(name, '_strike', 0)!, end = pose(name, '_strike', 1)!;
    expect(Math.hypot(start.dx, start.dy)).toBe(0);
    expect(bendWeight(end, -.1)).toBe(0);
    expect(end.dy).toBeGreaterThan(0);
    expect(end.to + end.dy).toBeLessThan(end.from);
    expect(pose(name, '_strike', 1, -1)!.dx).toBeCloseTo(-end.dx);
    expect(pose(name, '_fall', 1)).toBeUndefined();
  }
  for (const cut of ['', '_stride', '_tell', '_strike']) {
    const wing = pose('night_owlkin', cut, 1)!;
    expect(bendWeight(wing, -60/141)).toBe(0);
    expect(Math.abs(wing.to + wing.dy - wing.from)).toBeLessThan(Math.abs(wing.to - wing.from));
  }
  expect(pose('hollowmoon_owl', '', .5)).toBeUndefined();
});
