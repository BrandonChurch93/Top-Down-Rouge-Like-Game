import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { fallLA5 } from '../../../src/world/bodies/fall-la5';

it.each([
  ['icebound_huskarl', 'regular', 'field-la5-tough/', '_tell'],
  ['crag_wyvern', 'elite', 'field-la5/', '_stride'],
  ['rime_javelineer', 'regular', 'field-la5/', '_strike'],
  ['frost_giant_jarl', 'namedElite', 'field-la5-veteran/', '_strike'],
  ['shatter_wisp', 'regular', 'field-la5/', ''],
] as const)('%s folds the retained cut without moving its anchor or folding the fallen art twice', (body, form, pack, suffix) => {
  const row = { ...blankItem(), kind: 'enemy' as const, look: 'enemy_la5_' + body, form, deadAt: 0 };
  const key = pack + row.look;
  const draw = (t: number, face = 1) => fallLA5(row, key + suffix, face*2, 1, 0, t)!;
  expect(Math.hypot(draw(0).dx, draw(0).dy)).toBe(0);
  const end = draw(1);
  expect(bendWeight(end, -.08)).toBe(0);
  expect(end.dy).toBeGreaterThan(draw(.5).dy);
  expect(end.to + end.dy).toBeLessThan(end.from);
  expect(Math.abs(end.dx)).toBeGreaterThan(0);
  expect(draw(1, -1).dx).toBeCloseTo(-end.dx);
  if (suffix === '_strike') expect(end.to).toBeGreaterThan(fallLA5(row, key, 2, 1, 0, 1)!.to);
  expect(fallLA5(row, key + '_fall', 2, 1, 0, 1)).toBeUndefined();
  expect(fallLA5({ ...row, form: 'boss' }, key, 2, 1, 0, .5)).toBeUndefined();
});
