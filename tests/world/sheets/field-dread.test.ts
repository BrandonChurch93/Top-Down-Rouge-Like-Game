import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { buildData } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { groupsOf } from '../../../src/world/sheets/levels';
import { drop, dropGroup, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';

const dread = 'field-dread';
const packOf = (land: string): PackJson =>
  JSON.parse(readFileSync(`public/assets/${land}/pack.json`, 'utf8')) as PackJson;

it('follows the first stronger fight in each land, not the regular tier threshold', () => {
  const data = buildData();
  for (const n of [2, 3, 4, 5, 6, 7, 8]) {
    const land = 'la' + n;
    const pack = packOf(land);
    const first = n <= 3 ? 5 : 6;
    expect(groupsOf(pack, land + '.' + (first - 1))).not.toContain(dread);
    const groups = groupsOf(pack, land + '.' + first);
    expect(groups?.filter(g => g === dread)).toEqual([dread]);
    expect(groupsOf(pack, land + '.10')).toEqual(expect.arrayContaining([dread, 'lord-finale']));
    const keys = Object.keys(pack.frames).filter(k => k.startsWith('field-' + land + '-dread/'));
    const roster = data.tables.levels.find(row => row.number === n)!.bosses;
    const bosses = roster.map(row => bodyId(data, land.toUpperCase(), row['Name']!.raw.replace(/ \(WN\)$/, '')));
    expect(new Set(bosses).size).toBe(6);
    const identities: string[] = [...bosses];
    if (n === 6) identities.push('enemy_la6_twin_forge_wardens_hammer', 'enemy_la6_twin_forge_wardens_cannon');
    const expected = identities.flatMap(id => ['', '_tell', '_strike', '_fall', '_open']
      .map(pose => `field-${land}-dread/${id}${pose}`));
    expect(keys.sort()).toEqual(expected.sort());
    hold(pack, groups);
    try {
      for (const key of keys) {
        const plain = frameInfo(key.replace('-dread/', '/'))!;
        const { w, h, wL, hL, ax, ay } = plain;
        expect(frameInfo(key)).toMatchObject({ w, h, wL, hL, ax, ay });
      }
      for (const id of identities) {
        for (const variant of ['', '-dread']) {
          const base = `field-${land}${variant}/${id}`;
          const twin = id.startsWith('enemy_la6_twin_forge_wardens_');
          const standing = twin ? base.replace(/_(hammer|cannon)$/, '') : base;
          const { w, h, wL, hL, ax, ay } = frameInfo(standing)!;
          if (twin) {
            for (const suffix of ['', '_tell', '_strike', '_fall']) {
              expect(frameInfo(base + suffix)).toMatchObject({ w, h, wL, hL, ax, ay });
            }
          }
          expect(frameInfo(base + '_open')).toMatchObject({ w, h, wL, hL, ax, ay });
        }
      }
      dropGroup(pack, dread);
      for (const key of keys) {
        expect(frameInfo(key)).toBeNull();
        expect(frameInfo(key.replace('-dread/', '/'))).not.toBeNull();
      }
    } finally { drop(pack); }
  }
});

it('adds an explicit stronger boss once, not a lord phase, a regular, or a foreign boss', () => {
  const pack = packOf('la2');
  const boss = { look: 'enemy_la2_briar_huntmistress', form: 'boss', picture: 2 };
  expect(groupsOf(pack, 'LA2.1', [boss, boss])?.filter(g => g === dread)).toEqual([dread]);
  expect(groupsOf(pack, 'LA2.9', [boss])?.filter(g => g === dread)).toEqual([dread]);
  expect(groupsOf(pack, 'LA2.1', [
    { ...boss, picture: 1 },
    { ...boss, look: 'enemy_la2_the_horned_warden' },
    { ...boss, look: 'enemy_la2_dire_wolf', form: 'regular' },
    { ...boss, look: 'enemy_la8_gold_seam_titan' },
  ])).not.toContain(dread);
  expect(groupsOf({ groups: {}, looks: [] }, 'LA2.9', [boss])).toEqual([]);
});
