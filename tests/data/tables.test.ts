// The tables of their own (the statuses, the pickups, the mutation lines and stages, the mounts, the upgrades,
// the store with its prices, the achievements and the lessons) and the settings the saves and the host check
// read by name. Every expected value is read from the made data or its provenance; none is typed here.
import { describe, expect, it } from 'vitest';
import {
  catalogue, dataTable, dataTableHas, dataTableIds, dataTableNames, dataTableNumber, dataTableNumbers, dataTableRow, dataTables,
  settingNumber, settingNumbers, settings, strings,
} from '../../src/data/index';
import type { DataTableName, SettingName, TextKey } from '../../src/data/index';
import * as tablesModule from '../../src/data/tables';
import tablesProvenance from '../../src/data/provenance/tables.json';
import settingsProvenance from '../../src/data/provenance/settings.json';

const prov = tablesProvenance as unknown as Record<string, { file: string; lines: Record<string, number>; where: { file: string; line: number } }>;
const settingsProv = settingsProvenance as unknown as Record<string, { file: string; line: number; source: string; words?: string }>;

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit, and none stands on vitest's
// 5,000 ms. These read the made data and the plan's files from the disk.
const READS_MADE_DATA_MS = 60_000;

describe('the tables of their own', () => {
  it('names every table, gives its ids in the plan\'s order, and every row has a plan file and line', () => {
    expect(dataTableNames.length).toBeGreaterThan(0);
    expect(Object.keys(dataTables).sort()).toEqual([...dataTableNames].sort());
    for (const name of dataTableNames) {
      const t = dataTable(name), ids = dataTableIds(name) as string[];
      expect(ids.length, name).toBeGreaterThan(0);
      expect(new Set(ids).size, name).toBe(ids.length);
      expect(typeof t.idRule).toBe('string');
      expect(prov[name]!.file).toBe(t.file);
      for (const id of ids) {
        expect(dataTableHas(name, id), id).toBe(true);
        expect(prov[name]!.lines[id], `${name}.${id}`).toBeGreaterThan(0);
        const row = dataTableRow(name, id as never);
        expect(row.name.length).toBeGreaterThan(0);
        for (const s of row.settings) expect(settings[s], s).toBeDefined();
        for (const k of row.textKeys ?? []) expect(typeof strings[k], k).toBe('string');
      }
      expect(dataTableHas(name, 'no such row of the plan')).toBe(false);
      expect(() => dataTableRow(name, 'no such row of the plan' as never)).toThrow(/holds no row/);
    }
    // a fresh list each time
    const name = dataTableNames[0] as DataTableName;
    expect(dataTableIds(name)).not.toBe(dataTableIds(name));
    expect(tablesModule.dataTables).toBe(dataTables);
  }, READS_MADE_DATA_MS);

  it('gives a price to every row of the store that is sold, by the id the catalogue has, under the plan\'s tabs', () => {
    const store = dataTable('store'), priceColumn = store.header[store.header.length - 1] as string;
    expect(store.groups!.length).toBeGreaterThan(0);
    let priced = 0;
    for (const id of dataTableIds('store')) {
      const row = dataTableRow('store', id), group = catalogue[`Store and Outfitter / ${row.group}`]!;
      expect(store.groups, id).toContain(row.group);
      expect(group.items[id]![priceColumn]!.raw, id).toBe(row.cells[priceColumn]!.raw);
      if (row.cells[priceColumn]!.kind === 'number') { expect(dataTableNumber('store', id, priceColumn)).toBe(group.items[id]![priceColumn]!.value); priced++; }
      else expect(() => dataTableNumber('store', id, priceColumn), id).toThrow(/is not one number/);
    }
    // the rows with no price are the rewards of the achievements, one each
    const rewards = dataTableIds('achievements').map((a) => dataTableRow('achievements', a).cells['Reward ID']!.raw);
    expect(dataTableIds('store').length - priced).toBe(rewards.length);
    for (const r of rewards) expect(dataTableHas('store', r), r).toBe(true);
  }, READS_MADE_DATA_MS);

  it('gives each upgrade its setting, its two strings and the prices of its ranks, whose sum is the plan\'s own total of the row', () => {
    const t = dataTable('upgrades');
    const [perRank, , basePrice, rankPrices, allRanks] = t.header.slice(1) as [string, string, string, string, string];
    let all = 0;
    for (const id of dataTableIds('upgrades')) {
      const row = dataTableRow('upgrades', id);
      expect(row.settings).toContain(id);
      expect(typeof settingNumber(id as SettingName)).toBe('number');
      expect(row.cells[perRank]!.raw.length).toBeGreaterThan(0);
      const prices = dataTableNumbers('upgrades', id, rankPrices);
      expect(prices.length).toBeGreaterThan(0);
      expect(prices.reduce((a, b) => a + b, 0), id).toBe(dataTableNumber('upgrades', id, allRanks));
      expect(dataTableNumber('upgrades', id, basePrice)).toBeGreaterThan(0);
      all += dataTableNumber('upgrades', id, allRanks);
      expect(row.textKeys!.length).toBeGreaterThan(0);
      expect(() => dataTableNumbers('upgrades', id, basePrice)).toThrow(/is not a list of numbers/);
    }
    // the plan's last row of the table gives the sum of every rank of every kind
    expect(t.otherRows!.length).toBeGreaterThan(0);
    expect(t.otherRows!.some((r) => r.cells[allRanks]!.value === all)).toBe(true);
    for (const id of dataTableIds('upgradeSingles')) {
      expect(dataTableRow('upgradeSingles', id).settings).toContain(id);
      expect(settingNumber(id as SettingName)).toBeGreaterThan(0);
    }
  }, READS_MADE_DATA_MS);

  it('gives each mutation line its stages in order, each with the id and the name its card\'s strings hold, and each status its settings', () => {
    for (const id of dataTableIds('mutations')) {
      const row = dataTableRow('mutations', id), stages = row.stages!;
      expect(stages.map((s) => s.stage)).toEqual(stages.map((_, i) => i + 1));
      for (const s of stages) {
        expect(s.id.startsWith(`mutation_${id}_`), s.id).toBe(true);
        expect(strings[`card.mutation.${s.id}.name` as TextKey]).toBe(s.name);
        expect(s.textKeys.length).toBeGreaterThan(0);
      }
      expect(row.parts!.places!.name.toLowerCase().startsWith(id)).toBe(true);
    }
    expect(dataTable('mutations').sectionSettings!.length).toBeGreaterThan(0);
    expect(dataTable('mutations').bullets!.length).toBeGreaterThan(0);
    for (const id of dataTableIds('statuses')) {
      const row = dataTableRow('statuses', id);
      expect(row.name.toLowerCase().startsWith(id)).toBe(true);
      expect(row.settings.filter((s) => s.startsWith(`status_${id}`)).length, id).toBeGreaterThan(0);
      expect(row.parts!.systems!.name.toLowerCase().startsWith(id)).toBe(true);
    }
  }, READS_MADE_DATA_MS);

  it('gives the mounts, the achievements and the lessons by the ids the catalogue and the text file hold', () => {
    expect(dataTableIds('mounts')).toEqual(catalogue.Stable!.order);
    for (const id of dataTableIds('mounts')) expect(dataTableRow('mounts', id).parts!.systems!.cells.Picture!.raw.split(/[ ,]/)[0], id).toBe(dataTableRow('mounts', id).cells.Picture!.raw.split(/[ ,]/)[0]);
    expect(dataTableIds('achievements')).toEqual(catalogue.Achievements!.order);
    for (const id of dataTableIds('lessons')) expect(dataTableRow('lessons', id).cells.Text!.raw).toBe('`' + strings[id as TextKey] + '`');
    expect(dataTableIds('landLessons').length).toBe(dataTableIds('landPages').length);
    for (const id of dataTableIds('landLessons')) expect(dataTableRow('landLessons', id).lands).toContain(id);
  }, READS_MADE_DATA_MS);
});

describe('the settings the saves and the host check read by name', () => {
  it('holds the two schema versions as numbers of the plan\'s sentence and leaves the export code\'s format as the plan\'s text', () => {
    for (const name of ['account_schema_version', 'run_schema_version'] as const) {
      expect(Number.isInteger(settingNumber(name)), name).toBe(true);
      expect(settings[name].raw).toBe(String(settingNumber(name)));
      expect(settingsProv[name]!.source).toBe('sentence');
    }
    expect(settingsProv.account_schema_version!.line).toBe(settingsProv.run_schema_version!.line);
    expect(settings.export_code_format.kind).toBe('text');
    expect(settings.export_code_format.parsed).toBe(false);
    expect(typeof settings.export_code_format.raw).toBe('string');
    expect(() => settingNumbers('account_schema_version')).toThrow();
  }, READS_MADE_DATA_MS);
  it('holds the values the plan gives only in its words, each with the words it was read from', () => {
    const fromWords = (Object.keys(settings) as SettingName[]).filter((n) => settingsProv[n]!.source === 'prose');
    expect(fromWords.length).toBeGreaterThan(0);
    for (const name of fromWords) {
      const prov = settingsProv[name] as { words: string; numberInAWord?: boolean; wordInCodeMarks?: boolean; overridden?: { plan_value: string; new_value: string } };
      // a value a line of pipeline/OVERRIDES.tsv lays over the plan's words: the words hold the plan's value of the
      // line's record, as the plan writes it, and the data holds the line's new value
      const s = settings[name], raw = (prov.overridden ? prov.overridden.plan_value : s.raw) as string, number = raw.split(' ')[0] as string;
      expect(prov.words, name).toContain(number);
      if (prov.overridden) { expect(s.raw, name).toBe(prov.overridden.new_value); expect(settingNumber(name), name).toBe(Number(prov.overridden.new_value)); continue; }
      // a colour is held as the plan writes it; a number the plan writes as a word keeps the word as its raw text
      if ((s.kind as string) === 'colour') { expect(s.value, name).toBe(raw); expect(raw, name).toMatch(/^#[0-9A-Fa-f]{6}$/); continue; }
      // a value a land (a row with <lands>): the words hold the value's text whole, and every number of the map stands in it
      if ((s.kind as string) === 'map' && (prov as { aValueALand?: boolean }).aValueALand) {
        expect(prov.words, name).toContain(raw);
        for (const n of Object.values(s.value as Record<string, number>)) expect(raw.match(/\d+(?:\.\d+)?/g)!.map(Number), name).toContain(n);
        continue;
      }
      if ((s.kind as string) === 'word' && prov.wordInCodeMarks) { expect(s.value, name).toBe(raw); expect(prov.words, name).toBe('`' + name + ' = ' + raw + '`'); continue; }
      if ((s.kind as string) === 'word') { expect(s.value, name).toBe(raw); expect(Object.hasOwn(settings, raw.toLowerCase()), name).toBe(true); continue; }
      if (prov.numberInAWord) { expect(raw, name).toMatch(/^[A-Za-z]+$/); expect(Number.isInteger(settingNumber(name)), name).toBe(true); continue; }
      // a share the plan writes in hundredths bears its sign on the number ("8%"); every other unit stands after a space
      const signed = s.unitInValue === '%' && number.endsWith('%');
      expect(settingNumber(name), name).toBe(Number((signed ? number.slice(0, -1) : number).replace(/,/g, '')));
      if (s.unitInValue && !signed) expect(settingsProv[name]!.words).toContain(`${number} ${s.unitInValue}`);
    }
    expect(fromWords).toContain('wallet_gold_max');
    // the wallet's bound is as long as the plan says in words: the count of its digits stands beside it
    expect(settingsProv.wallet_gold_max!.words).toContain((settings.wallet_gold_max.raw as string));
  }, READS_MADE_DATA_MS);
});
