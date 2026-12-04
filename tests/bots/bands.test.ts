// The band forms of the targets table the reader of bots/plan.ts refuses, read by bots/bands.ts over the
// plan's own file and the data's every level. Every expected word, line and number is read from the plan.
import { describe, expect, it } from 'vitest';
import { levelId } from '../../src/sim/contract/index';
import type { LevelId } from '../../src/sim/contract/index';
import { BAND_FORMS, BAND_FORM_NAMES, bandFormOf, parseBandMore, readTargetsMore } from '../../bots/bands';
import { levelFactsOf } from '../../bots/command';
import { BALANCE_FILE, RIDER_NAMES, parseBand, readTargets, tablesOf } from '../../bots/plan';
import type { RiderName } from '../../bots/plan';
import { balanceText, data, level } from './files';
import { PACK_MS } from './limits';

const everyLevel: LevelId[] = data.tables.levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
const facts = (id: LevelId) => levelFactsOf(id, data);

/** The targets table as the plan's file holds it, and its column of each rider. */
const table = tablesOf(balanceText).find((t) => t.header.includes('Target') && t.header.includes('No upgrades') && t.header.includes('Why'))!;
const columnOf: Record<RiderName, number> = { none: table.header.indexOf('No upgrades'), expected: table.header.indexOf('Expected'), all: table.header.indexOf('All upgrades') };
/** The row of the plan that holds a form, the rider whose cell it is in, and the cell. */
const rowOf = (form: keyof typeof BAND_FORMS) => {
  for (const row of table.rows) for (const rider of RIDER_NAMES) if (BAND_FORMS[form].test(row.cells[columnOf[rider]] ?? '')) return { row, rider, cell: row.cells[columnOf[rider]]! };
  throw new Error(`${BALANCE_FILE} holds no cell of the form ${form}`);
};

describe('the band forms the reader of plan.ts refuses', () => {
  it('finds each form in the targets table of the plan', () => {
    for (const form of BAND_FORM_NAMES) expect(rowOf(form).row.line).toBeGreaterThan(0);
  }, PACK_MS);

  it('reads the targets of every level of the data, where the reader of plan.ts alone refuses some', () => {
    const thrown: string[] = [];
    let refused = 0;
    for (const id of everyLevel) {
      try {
        readTargetsMore(balanceText, facts(id));
      } catch (error) {
        thrown.push(`${id}: ${(error as Error).message}`);
      }
      try {
        readTargets(balanceText, facts(id));
      } catch {
        refused++;
      }
    }
    expect(thrown).toEqual([]);
    // The old reader refuses a lord level and a later land's first level: the forms are not read by it.
    expect(refused).toBeGreaterThan(0);
  }, PACK_MS);

  it('reads a level the reader of plan.ts reads as that reader does', () => {
    expect(readTargetsMore(balanceText, level)).toEqual(readTargets(balanceText, level));
    let same = 0;
    for (const id of everyLevel) {
      let old;
      try {
        old = readTargets(balanceText, facts(id));
      } catch {
        continue;
      }
      expect(readTargetsMore(balanceText, facts(id))).toEqual(old);
      same++;
    }
    expect(same).toBeGreaterThan(0);
  }, PACK_MS);

  it('reads "may be near" as a band with no edge, with the plan\'s own words, on the first level of a later land', () => {
    const { row, rider, cell } = rowOf('nearZero');
    const words = BAND_FORMS.nearZero.exec(cell)!;
    const own = cell.slice(words.index).replace(/[.;]$/, '').trim();
    const firstLand = data.tables.levels[0]!;
    const later = data.tables.levels.find((land) => land.number !== firstLand.number)!;
    const id = levelId({ land: later.number, level: later.levels[0]!.level });
    const read = readTargetsMore(balanceText, facts(id)).find((r) => r.line === row.line)!;
    expect(read.holds).toBe(true);
    expect(read.bands[rider]).toMatchObject({ kind: 'about', lo: null, hi: null, text: own });
    expect(bandFormOf(read.bands[rider].text)).toBe('nearZero');
    expect(read.measure).toBe('clearRate');
    // On the first land the same cell gives its own clause, a range, as plan.ts reads it.
    const first = levelId({ land: firstLand.number, level: firstLand.levels[0]!.level });
    expect(parseBandMore(cell, facts(first))).toEqual(parseBand(cell.slice(0, words.index), facts(first)));
    expect(parseBandMore(cell, facts(first)).kind).toBe('range');
    expect(() => parseBand(cell, facts(id))).toThrow(/no form this reader knows/);
  }, PACK_MS);

  it('reads "reported, no target" as a row no measure of the riders answers, on every lord level', () => {
    const { row, rider, cell } = rowOf('reported');
    const lords = everyLevel.filter((id) => facts(id).lord);
    expect(lords.length).toBeGreaterThan(0);
    for (const id of lords) {
      const read = readTargetsMore(balanceText, facts(id)).find((r) => r.line === row.line)!;
      expect(read.holds).toBe(true);
      expect(read.measure).toBeNull();
      expect(read.bands[rider]).toMatchObject({ kind: 'about', lo: null, hi: null, text: cell.trim() });
      expect(bandFormOf(read.bands[rider].text)).toBe('reported');
      for (const other of RIDER_NAMES) if (other !== rider) expect(read.bands[other].kind).toBe('none');
      expect(() => readTargets(balanceText, facts(id))).toThrow(/no form this reader knows/);
    }
    // A level with no lord does not hold the row, and reads as before.
    const plain = everyLevel.find((id) => !facts(id).lord)!;
    expect(readTargetsMore(balanceText, facts(plain)).find((r) => r.line === row.line)!.holds).toBe(false);
  }, PACK_MS);

  it('reads the list by land as the land\'s own number, the "within" to each side', () => {
    const { row, rider, cell } = rowOf('byLand');
    const found = BAND_FORMS.byLand.exec(cell)!;
    const each = found[1]!.split(', ').map(Number);
    const within = Number(found[2]);
    const lords = everyLevel.filter((id) => facts(id).lord);
    expect(each.length).toBe(data.tables.levels.length);
    expect(lords.length).toBe(each.length);
    lords.forEach((id, i) => {
      const read = readTargetsMore(balanceText, facts(id)).find((r) => r.line === row.line)!;
      expect(read.bands[rider]).toMatchObject({ kind: 'range', unit: 's', lo: each[i]! - within, hi: each[i]! + within, text: cell.trim() });
    });
    // A land the list does not reach is said, not guessed.
    expect(() => parseBandMore(cell, { ...facts(lords[0]!), land: each.length + 1 })).toThrow(/none for land/);
  }, PACK_MS);

  it('reads a number alone as that number, and "Many or never" as a band with no edge', () => {
    const exact = rowOf('exact');
    const many = rowOf('manyOrNever');
    expect(exact.row.line).toBe(many.row.line);
    const lord = everyLevel.find((id) => facts(id).lord)!;
    const read = readTargetsMore(balanceText, facts(lord)).find((r) => r.line === exact.row.line)!;
    const n = Number(exact.cell.trim());
    expect(read.bands[exact.rider]).toMatchObject({ kind: 'range', lo: n, hi: n, text: exact.cell.trim() });
    expect(read.bands[many.rider]).toMatchObject({ kind: 'about', lo: null, hi: null, text: many.cell.trim() });
  }, PACK_MS);

  it('leaves none of its own words in a band of any level', () => {
    for (const id of everyLevel) {
      for (const row of readTargetsMore(balanceText, facts(id))) for (const rider of RIDER_NAMES) expect(row.bands[rider].text).not.toContain('bots/bands.ts');
    }
  }, PACK_MS);

  it('knows no other words for one of the forms', () => {
    expect(bandFormOf('about two minutes')).toBeNull();
    expect(bandFormOf('never')).toBeNull();
    expect(bandFormOf('')).toBeNull();
  }, PACK_MS);
});
