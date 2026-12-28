import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { groupsOf } from '../../../src/world/sheets/levels';
import { drop, dropGroup, frameInfo, hold, holdGroup, type PackJson } from '../../../src/world/sheets/pack';

const pack = JSON.parse(readFileSync('public/assets/la2/pack.json', 'utf8')) as PackJson;
const group = 'field-tough';
const look = 'enemy_la2_dire_wolf';

it('adds the tougher field sheet at the tier change and keeps the ordinary pose when it leaves', () => {
  const early = groupsOf(pack, 'LA2.5');
  expect(early).not.toContain(group);
  expect(groupsOf(pack, 'LA2.6')!.filter(g => g === group)).toEqual([group]);
  const ordinary = 'field-la2/' + look + '_tell';
  const tough = 'field-la2-tough/' + look + '_tell';
  hold(pack, early);
  try {
    expect(frameInfo(ordinary)).not.toBeNull();
    expect(frameInfo(tough)).toBeNull();
    holdGroup(pack, group);
    expect(frameInfo(tough)).not.toBeNull();
    dropGroup(pack, group);
    expect(frameInfo(tough)).toBeNull();
    expect(frameInfo(ordinary)).not.toBeNull();
  } finally { drop(pack); }
});

it('includes explicit tougher spawns once, not second boss pictures or absent sheets', () => {
  const spawns = ['regular', 'event', 'child'].map(form => ({ look, form, picture: 2 }));
  for (const spawn of spawns) expect(groupsOf(pack, 'LA2.5', [spawn])).toContain(group);
  expect(groupsOf(pack, 'LA2.6', spawns)!.filter(g => g === group)).toHaveLength(1);
  expect(groupsOf(pack, 'LA2.5', [
    { look, form: 'regular', picture: 1 },
    { look: 'enemy_la2_briar_huntmistress', form: 'boss', picture: 2 },
    { look: 'enemy_la2_the_horned_warden', form: 'lord', picture: 2 },
  ])).not.toContain(group);
  expect(groupsOf({ groups: {}, looks: [] }, 'LA2.6', spawns)).toEqual([]);
});
