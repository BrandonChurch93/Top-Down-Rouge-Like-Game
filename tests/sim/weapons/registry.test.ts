// The registry against the data (ruling O5, "Never cut the pool"): `weaponOf` throws on an id no file is
// written for, and on no id of the data: every weapon of the data has its file, and every fusion.
import { describe, expect, it } from 'vitest';
import { fusions, weapons } from '../../../src/data/index';
import { WEAPONS, weaponOf } from '../../../src/sim/weapons/registry';

/**
 * The fusions of the data no file is written for yet (work/PHASE-2-MAP.md, 3.1, C3). This list ends empty:
 * a fusion is taken off it by the commit that writes its file.
 */
const NOT_YET: string[] = ['cathedral_of_dawn', 'frostfire_maelstrom', 'stormward_snares', 'the_wild_hunt'];

const throwsOn = (id: string): boolean => {
  try {
    weaponOf(id);
    return false;
  } catch {
    return true;
  }
};

describe('the registry of the weapons against the data', () => {
  it('weaponOf throws on no weapon of the data, and gives the file of that id', () => {
    const ids = Object.keys(weapons);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.filter(throwsOn)).toEqual([]);
    for (const id of ids) expect(weaponOf(id).id).toBe(id);
  });

  it('weaponOf throws on no fusion of the data but those not written yet, which are named here', () => {
    const ids = Object.keys(fusions);
    for (const id of NOT_YET) expect(ids).toContain(id);
    expect(ids.filter(throwsOn).sort()).toEqual([...NOT_YET].sort());
    for (const id of ids.filter((x) => !NOT_YET.includes(x))) expect(weaponOf(id).id).toBe(id);
  });

  it('the registry holds no file the data does not name, and weaponOf throws on an unknown id', () => {
    const known = [...Object.keys(weapons), ...Object.keys(fusions)];
    expect(Object.keys(WEAPONS).filter((id) => !known.includes(id))).toEqual([]);
    expect(() => weaponOf('no_such_weapon')).toThrow();
  });
});
