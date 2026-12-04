// A save may name a pack's thing as worn or as unlocked (game-plan/PACKS.md section 9: "the save keeps the
// choice"). The save's reader (src/app/save/account.ts) holds every id it reads against the catalogue's
// groups it knows, owned or not, and one id outside them makes the whole account read as invalid (V1's mail
// of Dec 3, 3:27 AM MT, MEASURED on agent/saves 00daab4). So every thing a pack of the list gives must be an
// id the save's reader knows. A pack whose thing stands in another group turns this red with the group's
// name: that name goes to the save's agent, who adds the group to `knownIds`.
import { describe, expect, it, vi } from 'vitest';
import { knownIds } from '../../src/app/save/account';
import catalogue from '../../src/data/catalogue.json';
import type { PackList } from '../../src/packs/list';
import { inOrder } from '../../src/packs/list';
import realList from '../../src/packs/pack-list.json';
import samples from '../../src/packs/sample-list.json';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: a test that
// reads a pack or a carried file names its own limit, of a minute at least, and stands on no default).
const READ_MS = 60_000;
vi.setConfig({ testTimeout: READ_MS });

const groups = (catalogue as unknown as { groups: Record<string, { order: string[] }> }).groups;
const groupsOf = (id: string): string[] => Object.keys(groups).filter((name) => groups[name]!.order.includes(id));

/** Every thing of a list that the save's reader would call unknown, with the catalogue's groups it stands in. */
function unknownToTheSave(list: PackList): string[] {
  const known = knownIds();
  const names = (id: string): boolean => known.weapons.has(id) || known.mounts.has(id) || [...known.cosmetics.values()].some((set) => set.has(id));
  return inOrder(list).flatMap((pack) => pack.gives.filter((id) => !names(id)).map((id) => `${pack.id}: ${id} (${groupsOf(id).join(', ') || 'no group'})`));
}

describe('a pack thing in a save', () => {
  it('no thing of the pack list or of the sample list makes an account that names it read as invalid', () => {
    expect(unknownToTheSave(realList as unknown as PackList)).toEqual([]);
    expect(unknownToTheSave(samples as unknown as PackList)).toEqual([]);
  });

  it('the check is no empty one: a pack that gives an id of a group the save does not read is named with its group', () => {
    const known = knownIds();
    const outside = Object.keys(groups).flatMap((name) => groups[name]!.order.map((id) => ({ name, id })))
      .find(({ id }) => !known.weapons.has(id) && !known.mounts.has(id) && ![...known.cosmetics.values()].some((set) => set.has(id)));
    expect(outside).toBeDefined();
    const sample = inOrder(samples as unknown as PackList)[0]!;
    const list: PackList = { packs: [{ ...sample, gives: [...sample.gives, outside!.id] }] };
    const faults = unknownToTheSave(list);
    expect(faults).toHaveLength(1);
    expect(faults[0]).toContain(outside!.id);
    expect(faults[0]).toContain(outside!.name);
  });
});
