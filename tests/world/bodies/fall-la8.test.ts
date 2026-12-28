import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { fallLA8 } from '../../../src/world/bodies/fall-la8';
import { item } from '../marks/raster';

it('folds Highdawn attack cuts above their supports and hands off once to the painted fall', () => {
  const draw = (name: string, form: string, progress: number, suffix = '', face = 1, rot = 0) => {
    const look = 'enemy_la8_' + name;
    const tier = face > 0 ? '' : form === 'namedElite' ? '-veteran' : '-tough';
    const body = item('enemy', { look, form, deadAt: 42 });
    return fallLA8(body, 'field-la8' + tier + '/' + look + suffix, face, 1, face * rot, progress);
  };
  for (const [name, form, suffix] of [
    ['marble_acolyte', 'regular', '_stride'], ['marble_praetor', 'regular', '_tell'],
    ['votive_censer', 'regular', ''], ['winged_sentinel', 'regular', '_strike'],
    ['judicator_of_the_gate', 'namedElite', '_strike'], ['chime_caller', 'namedElite', '_tell'],
  ] as const) {
    const start = draw(name, form, 0, suffix)!;
    expect(Math.hypot(start.dx, start.dy)).toBe(0);
    const end = draw(name, form, 1, suffix, 1, -.12)!;
    const mirror = draw(name, form, 1, suffix, -1, -.12)!;
    expect(bendWeight(end, 0)).toBe(0);
    expect(end.dy).toBeGreaterThan(0);
    expect(mirror.dx).toBeCloseTo(-end.dx);
    expect(mirror.dy).toBeCloseTo(end.dy);
    // The bent strip must not turn inside out before the fallen cut.
    expect(end.dy * Math.cos(-.12) - end.dx * Math.sin(-.12)).toBeLessThan(end.from - end.to);
    expect(draw(name, form, 1, '_fall')).toBeUndefined();
  }
  const dive = draw('winged_sentinel', 'regular', 1, '_strike')!;
  expect(bendWeight(dive, -.2)).toBe(0);
  expect(bendWeight(dive, -.75)).toBe(1);
  const shield = draw('judicator_of_the_gate', 'namedElite', .3)!;
  expect(shield.dx).toBeLessThan(0);
  expect(shield.dy).toBe(0);
  expect(draw('marble_acolyte', 'giant', .5)).toBeUndefined();
  expect(draw('gold_seam_titan', 'boss', .5)).toBeUndefined();
});
