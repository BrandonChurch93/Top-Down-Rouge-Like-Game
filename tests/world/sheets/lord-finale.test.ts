import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { groupsOf } from '../../../src/world/sheets/levels';
import { drop, dropGroup, frameInfo, hold, type PackJson } from '../../../src/world/sheets/pack';

const group = 'lord-finale';
const packOf = (land: string): PackJson =>
  JSON.parse(readFileSync(`public/assets/${land}/pack.json`, 'utf8')) as PackJson;

it('loads each land’s final six poses for the lord, not the preceding Dread fights', () => {
  for (const n of [2, 3, 4, 5, 6, 7, 8]) {
    const land = 'la' + n;
    const pack = packOf(land);
    const phase = Object.keys(pack.frames).find(key => key.endsWith('_phase3'))!;
    const prefix = phase.replace('field-', 'finale-').replace(/_phase3$/, '_k');
    expect(groupsOf(pack, land + '.9')).not.toContain(group);
    const groups = groupsOf(pack, land + '.10');
    expect(groups?.filter(g => g === group)).toEqual([group]);
    hold(pack, groups);
    try {
      const { w, h, ax, ay, wL, hL } = pack.frames[phase]!;
      for (let key = 1; key <= 6; key++) expect(frameInfo(prefix + key)).toMatchObject({ w, h, ax, ay, wL, hL });
      dropGroup(pack, group);
      expect(frameInfo(prefix + 6)).toBeNull();
      expect(frameInfo(phase)).not.toBeNull();
    } finally { drop(pack); }
  }
});

it('also recognizes a shown lord in boss form, but not a different land or a missing sheet', () => {
  const pack = packOf('la2');
  const warden = { look: 'enemy_la2_the_horned_warden', form: 'boss', picture: 2 };
  expect(groupsOf(pack, 'LA2.1', [warden])).toContain(group);
  expect(groupsOf(pack, 'LA2.10', [warden, warden])?.filter(g => g === group)).toEqual([group]);
  expect(groupsOf(pack, 'LA2.1', [
    { ...warden, look: 'enemy_la2_briar_huntmistress' },
    { ...warden, look: 'enemy_la8_the_dawn_archon', form: 'lord' },
  ])).not.toContain(group);
  expect(groupsOf({ groups: {}, looks: [] }, 'LA2.10', [warden])).toEqual([]);
});
