import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { hitLA5 } from '../../../src/world/bodies/hit-la5';
import { paceLA5 } from '../../../src/world/bodies/pace-la5';
import { FLAG } from '../../../src/world/sheets/words';

const { frames } = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));

it.each([
  ['snow_stalker', 'regular', 'field-la5/', '_stride'],
  ['icebound_huskarl', 'regular', 'field-la5-tough/', ''],
  ['glacial_ram', 'regular', 'field-la5/', '_stride'],
  ['rime_javelineer', 'elite', 'field-la5/', ''],
  ['frost_giant_jarl', 'namedElite', 'field-la5-veteran/', ''],
  ['blizzard_caller', 'namedElite', 'field-la5/', ''],
  ['crag_wyvern', 'regular', 'field-la5/', ''],
  ['crag_wyvern', 'regular', 'field-la5-tough/', '_stride'],
] as const)('%s %s %s%s absorbs a hit without moving the planted row', (name, form, pack, suffix) => {
  const row = { ...blankItem(), kind: 'enemy' as const, form, look: 'enemy_la5_' + name };
  const key = pack + row.look + suffix;
  const { w, h } = frames[key];
  const draw = (p: number, face = 1) => hitLA5(row, key, face*w, h, 0, p)!;
  const first = draw(0), follow = draw(.42);
  expect(first.dx).toBeLessThan(0);
  expect(draw(0, -1).dx).toBeCloseTo(-first.dx);
  expect(Math.hypot(draw(1).dx, draw(1).dy)).toBe(0);
  if (name === 'crag_wyvern') {
    expect(bendWeight(first, (suffix ? 38 : 25) - h)).toBe(0);
    expect(bendWeight(first, (suffix ? 16 : 5) - h)).toBeCloseTo(1);
    expect(first.dy).toBeGreaterThan(0);
    expect(first.to + first.dy).toBeLessThan(first.from);
  } else {
    const gait = paceLA5(row, key, w, h, 0, suffix ? .125 : .625)!;
    expect(bendWeight(first, -.1*h)).toBe(0);
    expect(first.to + Math.max(first.dy, follow.dy) + gait.dy).toBeLessThan(first.from);
    if (name === 'snow_stalker') expect(follow.dx).toBeGreaterThan(first.dx);
    else expect(follow.dx).toBeLessThan(first.dx);
  }
  expect(hitLA5(row, key + '_tell', w, h, 0, .1)).toBeUndefined();
  expect(hitLA5({ ...row, flags: FLAG.stunned }, key, w, h, 0, .1)).toBeUndefined();
});
