// What opens each entry of the store and each mount, in parts (G2's long-open ask: the locks of the store's
// rows, the mount's land and lord, the singles' charges). Every expected value is read from the made data;
// none is typed.
import { describe, expect, it } from 'vitest';
import { dataTable, levels, settingNumber, singleCharge, unlockOf, views, type SettingName } from '../../src/data/index';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('unlocks', () => {
  const u = views.unlocks;
  it('holds one lock for every row of the store and every mount, in the plan\'s order, with the cell\'s own words', () => {
    const store = dataTable('store'), mounts = dataTable('mounts');
    expect(u.order).toEqual([...store.order, ...mounts.order]);
    for (const id of u.order) {
      const lock = unlockOf(id);
      const row = ((lock.table === 'store' ? store : mounts).rows as Record<string, { cells: Record<string, { raw: string }> }>)[id]!;
      expect(lock.words).toBe(row.cells[u.cell]!.raw);
      expect(u.kinds).toContain(lock.kind);
    }
    expect(() => unlockOf(u.order.join('+'))).toThrow();
  }, READS_MADE_DATA_MS);
  it('gives a mount opened by a lord the land, the level and the lord of that land', () => {
    const landOf = new Map(levels.map((l) => [l.code as string, l]));
    const withLord = u.order.filter((id) => unlockOf(id).lord !== null);
    expect(withLord.length).toBeGreaterThan(0);
    for (const id of withLord) {
      const lock = unlockOf(id);
      expect(lock.table).toBe('mounts');
      expect(lock.lord).toBe(landOf.get(lock.land!)!.lord!.name);
      expect(lock.level).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);
  it('gives each single purchase the charge of its setting', () => {
    expect(u.singles.order).toEqual(dataTable('upgradeSingles').order);
    for (const id of u.singles.order) expect(singleCharge(id).charges).toBe(settingNumber(singleCharge(id).chargeSetting as SettingName));
    expect(() => singleCharge(u.singles.order.join('+'))).toThrow();
  }, READS_MADE_DATA_MS);
});
