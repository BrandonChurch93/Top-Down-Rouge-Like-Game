import { expect, it } from 'vitest';
import { bendWeight } from '../../../src/scenes/level/bend';
import { blankItem } from '../../../src/scenes/level/kinds';
import { arriveLA5 } from '../../../src/world/bodies/arrive-la5';
import { paceLA5 } from '../../../src/world/bodies/pace-la5';
import { FLAG } from '../../../src/world/sheets/words';

it.each([
  ['snow_stalker', 'regular', 'field-la5-tough/', '_stride'],
  ['icebound_huskarl', 'elite', 'field-la5/', ''],
  ['frost_giant_jarl', 'namedElite', 'field-la5-veteran/', ''],
  ['blizzard_caller', 'namedElite', 'field-la5/', ''],
] as const)('%s plants, takes weight and meets its pursuit contact', (body, form, pack, suffix) => {
  const row = { ...blankItem(), kind: 'enemy' as const, look: 'enemy_la5_' + body, form };
  const key = pack + row.look + suffix;
  const draw = (p: number) => arriveLA5(row, key, -1, 1, .12, p);
  const count = form === 'regular' ? 3 : 4;
  const poses = Array.from({ length: count }, (_, i) => draw(Math.min(.99999, i/(count - 1)))!);
  for (const pose of poses) expect(bendWeight(pose, -.1)).toBe(0);
  expect(new Set(poses.map(p => p.dx)).size).toBe(count);
  const contact = paceLA5(row, key, -1, 1, .12, suffix ? 0 : .5)!;
  expect(poses.at(-1)!.dx).toBeCloseTo(contact.dx, 6);
  expect(poses.at(-1)!.dy).toBeCloseTo(contact.dy, 6);
  expect(draw(1)).toBeUndefined();
  for (const skip of [{ form: 'child' }, { form: 'boss' }, { pose: 'air' }, { pose: 'under' },
    { state: 'tell' }, { flags: FLAG.reduceMotion }])
    expect(arriveLA5({ ...row, ...skip }, key, -1, 1, .12, .3)).toBeUndefined();
});
