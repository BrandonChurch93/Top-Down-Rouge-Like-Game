import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { fallLA3 } from '../../../src/world/bodies/fall-la3';
import { item } from '../marks/raster';

it('retains the Drowned hook on recruited deaths but not scripted or split bodies', () => {
  const actor = item('enemy', { form: 'regular', look: 'enemy_la3_bog_drowned', deadAt: 12 });
  const fold = (row: typeof actor) => fallLA3(row, 'field-la3/' + actor.look + '_strike', -1, 1, 0, .7);
  expect(fold(actor)!.dy).toBeGreaterThan(0);
  for (const form of ['event', 'helper']) {
    const recruit = { ...actor, form, fieldRecruit: true };
    expect(fold(recruit)).toEqual(fold(actor));
    expect(fold({ ...actor, form })).toBeUndefined();
    expect(fold({ ...recruit, splitterAge: 0 })).toBeUndefined();
    expect(fold({ ...recruit, form: 'boss' })).toBeUndefined();
  }
});

it('crumples the retained Dive wing above its lower root without dragging the needle', () => {
  const bug = item('enemy', { form: 'regular', look: 'enemy_la3_plague_mosquito', deadAt: 10 });
  const key = 'field-la3-tough/' + bug.look;
  const strike = key + '_strike';
  const start = fallLA3(bug, strike, 192, 174, 0, 0)!;
  expect(Math.hypot(start.dx, start.dy)).toBe(0);
  const mid = fallLA3(bug, strike, 192, 174, 0, .5)!;
  expect(bendWeight(mid, -80)).toBe(0);
  expect(bendWeight(mid, -107)).toBeGreaterThan(.3);
  expect(bendWeight(fallLA3(bug, key, 192, 174, 0, .5)!, -107)).toBe(0);
  const end = fallLA3(bug, strike, 192, 174, 0, 1)!;
  expect(mid.dy).toBeGreaterThan(end.dy / 2);
  expect(end.dy).toBeGreaterThan(30);
  expect(end.dy).toBeLessThan(end.from - end.to);
  expect(fallLA3(bug, key + '_fall', 192, 174, 0, 1)).toBeUndefined();
});

it('folds the retained Witch tell across the raft in mirrored, rotated cut space', () => {
  const witch = item('enemy', { form: 'veteran', look: 'enemy_la3_coven_mire_witch', deadAt: 8 });
  const key = 'field-la3-veteran/' + witch.look + '_tell';
  const fold = fallLA3(witch, key, 280, 320, 0, 1)!;
  expect(bendWeight(fold, -60)).toBe(0);
  expect(fold.dy).toBeGreaterThan(110);
  expect(fold.dx).toBeGreaterThan(50);
  const flipped = fallLA3(witch, key, -280, 320, Math.PI/2, 1)!;
  expect(flipped.dx).toBeCloseTo(-fold.dy);
  expect(flipped.dy).toBeCloseTo(-fold.dx);
  expect(fallLA3({ ...witch, form: 'boss' }, key, 280, 320, 0, 1)).toBeUndefined();
});
