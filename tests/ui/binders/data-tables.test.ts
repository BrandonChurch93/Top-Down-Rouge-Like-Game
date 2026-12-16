// O78: the Store's rows and what opens them, the Stable's mounts and their lands, the mutation lines and the
// forge's kinds are read from the data's own tables (src/data/tables.ts, `dataTable`: the plan's rows by id,
// in the plan's order, with the lands a row names), not from a cell's or a plan table's words by a form typed
// in a binder.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { dataTable, dataTableHas, dataTableIds, dataTableNumber, settingNumber, unlockOf, views } from '../../../src/data/index';
import { STARTERS } from '../../../src/ui/binders/loadout';
import { MOUNTS as MOUNT_IDS, landOfMount } from '../../../src/ui/binders/mount_won';
import { LINES, MOUNTS } from '../../../src/ui/binders/stable';
import { ITEMS, LOCK_KINDS, TABS, deedTarget, kindOf } from '../../../src/ui/binders/store';
import { KINDS, SINGLES } from '../../../src/ui/binders/upgrades';
import { G2_READS_FILES_MS } from './g2-kit';

// The time limit of every test of this file, by its name (tests/ui/binders/g2-kit.ts; the lead's rule 1 of Dec 4, 2026, 1:22 AM MT).
vi.setConfig({ testTimeout: G2_READS_FILES_MS });

const source = (binder: string): string => readFileSync(new URL(`../../../src/ui/binders/${binder}.ts`, import.meta.url), 'utf8');
const NONE = [].length;

describe('the binders of G2 on the data\'s own tables (O78)', () => {
  it('the Store: every row of the table, in the plan\'s order, under its tab in the plan\'s order of tabs, at its price', () => {
    const table = dataTable('store');
    expect(ITEMS.map((i) => i.id)).toEqual(dataTableIds('store'));
    expect(TABS.map((tab) => kindOf(tab))).toEqual(table.groups);
    for (const item of ITEMS) {
      const row = table.rows[item.id as keyof typeof table.rows];
      expect(kindOf(item.tab), item.id).toBe(row.group);
      const priced = Object.values(row.cells).filter((c) => c.kind === 'number');
      expect(priced.map((c) => c.value), item.id).toEqual(item.price === null ? [] : [item.price]);
    }
  });

  it('the Store: a row\'s lock names the land the table says the row names, or an achievement of the achievements\' table', () => {
    const table = dataTable('store');
    for (const item of ITEMS) {
      const row = table.rows[item.id as keyof typeof table.rows], { lock } = item;
      // A row that names a land is held by that land (its lord, or the level it is revealed in); no other is.
      expect(row.lands.length > NONE, item.id).toBe(lock.kind === 'lord' || lock.kind === 'reveal');
      if (lock.kind === 'lord') expect([lock.land.code], item.id).toEqual(row.lands);
      if (lock.kind === 'deed') expect(dataTableHas('achievements', lock.deed), item.id).toBe(true);
    }
    expect(ITEMS.filter((i) => i.lock.kind === 'deed').length).toBeGreaterThan(NONE);
    expect(ITEMS.filter((i) => i.lock.kind === 'lord').length).toBeGreaterThan(NONE);
  });

  it('an achievement\'s count is its row\'s number, or the number of the one setting its row names, or, where its row holds neither, not nothing', () => {
    const table = dataTable('achievements');
    let typed = NONE, bySetting = NONE, neither = NONE;
    for (const deed of dataTableIds('achievements')) {
      const row = table.rows[deed], numbers = Object.values(row.cells).filter((c) => c.kind === 'number');
      if (numbers.length > NONE) { typed += 1; expect([deedTarget(deed)], deed).toEqual(numbers.map((c) => c.value)); }
      else if (row.settings.length > NONE) { bySetting += 1; expect([deedTarget(deed)], deed).toEqual(row.settings.map((s) => settingNumber(s))); }
      else { neither += 1; expect(deedTarget(deed), deed).not.toBeNull(); }
    }
    expect([typed > NONE, bySetting > NONE, neither > NONE]).toEqual([true, true, true]);
  });

  it('the Stable: the mounts of the table in the plan\'s order, each under the land its row names; the mount of no land is the start\'s', () => {
    const table = dataTable('mounts');
    expect(MOUNTS.map((m) => m.id)).toEqual(dataTableIds('mounts'));
    for (const mount of MOUNTS) expect(mount.land === null ? [] : [mount.land.code], mount.id).toEqual(table.rows[mount.id as keyof typeof table.rows].lands);
    expect(MOUNTS.filter((m) => m.land === null).length).toBe([null].length);
  });

  it('the Stable: the mutation lines of the table in the plan\'s order, each with its stages in theirs', () => {
    const table = dataTable('mutations');
    expect(Object.keys(LINES)).toEqual(dataTableIds('mutations'));
    for (const line of dataTableIds('mutations')) {
      const stages = [...(table.rows[line].stages ?? [])].sort((a, b) => a.stage - b.stage);
      expect(stages.length, line).toBeGreaterThan(NONE);
      expect(LINES[line], line).toEqual(stages.map((s) => s.id));
    }
  });

  it('the forge: the kinds of the table in the plan\'s order, each base the number of one column of the table, the same column for all, and the single purchases in theirs', () => {
    expect(KINDS.map((k) => k.id)).toEqual(dataTableIds('upgrades'));
    const base = dataTable('upgrades').header.find((column) => dataTableIds('upgrades').every((id) => dataTable('upgrades').rows[id].cells[column]?.kind === 'number' && KINDS.find((k) => k.id === id)?.base === dataTable('upgrades').rows[id].cells[column]?.value));
    expect(base).toBeDefined();
    for (const kind of KINDS) expect(kind.base, kind.id).toBe(dataTableNumber('upgrades', kind.id as Parameters<typeof dataTableNumber<'upgrades'>>[1], base!));
    expect(SINGLES).toEqual(dataTableIds('upgradeSingles'));
  });

  it('what opens a thing is the data\'s own value (unlockOf): the kind of a row\'s lock, its land, its achievement; a mount\'s land; the starters', () => {
    // Every kind the data tells has one kind of lock, and no lock has a kind the data does not tell.
    expect(Object.keys(LOCK_KINDS)).toEqual(views.unlocks.kinds);
    expect(new Set(Object.values(LOCK_KINDS)).size).toBe(views.unlocks.kinds.length);
    for (const item of ITEMS) {
      const opens = unlockOf(item.id), { lock } = item;
      expect(lock.kind, item.id).toBe(LOCK_KINDS[opens.kind]);
      expect(lock.kind === 'lord' ? lock.land.code : null, item.id).toBe(lock.kind === 'lord' ? opens.land : null);
      expect(lock.kind === 'deed' ? lock.deed : null, item.id).toBe(opens.achievement);
    }
    for (const mount of MOUNTS) expect(mount.land?.code ?? null, mount.id).toBe(unlockOf(mount.id).land);
    for (const mount of MOUNT_IDS) expect(landOfMount(mount), mount).toBe(unlockOf(mount).land);
    expect(STARTERS).toEqual(dataTableIds('store').filter((id) => unlockOf(id).starter));
    expect(STARTERS.length).toBeGreaterThan(NONE);
    expect(MOUNT_IDS).toEqual(dataTableIds('mounts'));
  });

  it('none of the four that ask what opens a thing reads the cell of words for it: each asks unlockOf, and none holds the cell\'s header or a form of the cell\'s word of a starter', () => {
    for (const binder of ['store', 'stable', 'loadout', 'mount_won']) {
      const text = source(binder);
      expect([binder, /\bunlockOf\(/.test(text)]).toEqual([binder, true]);
      expect([binder, text.includes(views.unlocks.cell), text.includes(`${views.unlocks.starterWord}\\b`)]).toEqual([binder, false, false]);
    }
  });

  it('none of the three reads a table of the plan or the catalogue by its words: each reads the data\'s tables', () => {
    for (const binder of ['store', 'stable', 'upgrades']) {
      const text = source(binder);
      expect([binder, /\bplanTable\b/.test(text), /\bcatalogue\[/.test(text)]).toEqual([binder, false, false]);
      expect([binder, /\bdataTable/.test(text)]).toEqual([binder, true]);
    }
  });
});
