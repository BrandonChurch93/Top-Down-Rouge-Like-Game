import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { groupsOf } from '../../../src/world/sheets/levels';
import { drop, dropGroup, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';

const veteran = 'field-veteran';
const packOf = (land: string): PackJson =>
  JSON.parse(readFileSync(`public/assets/${land}/pack.json`, 'utf8')) as PackJson;

it('loads both named veterans at the named-slot threshold and releases just their eight cuts', () => {
  for (const land of ['la2', 'la3', 'la4', 'la5', 'la6', 'la7', 'la8']) {
    const pack = packOf(land);
    expect(groupsOf(pack, land + '.5')).not.toContain(veteran);
    const groups = groupsOf(pack, land + '.6');
    expect(groups?.filter(g => g === veteran)).toEqual([veteran]);
    expect(groupsOf(pack, land + '.10')?.filter(g => g === veteran)).toEqual([veteran]);
    const keys = Object.keys(pack.frames).filter(k => k.startsWith('field-' + land + '-veteran/'));
    expect(keys).toHaveLength(8);
    hold(pack, groups);
    try {
      for (const key of keys) {
        const { w, h, wL, hL, ax, ay } = frameInfo(key.replace('-veteran/', '/'))!;
        expect(frameInfo(key)).toMatchObject({ w, h, wL, hL, ax, ay });
      }
      dropGroup(pack, veteran);
      for (const key of keys) {
        expect(frameInfo(key)).toBeNull();
        expect(frameInfo(key.replace('-veteran/', '/'))).not.toBeNull();
      }
    } finally { drop(pack); }
  }
});

it('accepts an explicit veteran once, but not an early named elite, a regular or a foreign look', () => {
  const pack = packOf('la2');
  const wolf = { look: 'enemy_la2_alpha_dire_wolf', form: 'veteran' };
  expect(groupsOf(pack, 'LA2.1', [wolf, wolf])?.filter(g => g === veteran)).toEqual([veteran]);
  expect(groupsOf(pack, 'LA2.6', [wolf])?.filter(g => g === veteran)).toEqual([veteran]);
  expect(groupsOf(pack, 'LA2.5', [
    { ...wolf, form: 'namedElite', picture: 2 },
    { ...wolf, form: 'elite' },
    { ...wolf, look: 'enemy_la2_dire_wolf' },
    { ...wolf, look: 'enemy_la3_coven_mire_witch' },
  ])).not.toContain(veteran);
  expect(groupsOf({ groups: {}, looks: [] }, 'LA2.6', [wolf])).toEqual([]);
});
