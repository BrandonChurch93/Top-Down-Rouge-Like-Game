// The guard of the reads by place (the lead's ruling of Dec 5, 2026, 2:38 AM MT): some code reads a measure of
// a card by its card, its field, its unit and its PLACE among the measures of that unit (the lords' `measure`
// of src/sim/boss/lords/numbers.ts, about 184 calls; the enemies' `measure` of src/sim/enemies/bodies.ts). A
// later rev of the data that reads a field's words another way would move the number under such a read and
// nothing would say so. pipeline/MEASURE-PLACES.tsv carries every field's measures in the data's order, made by
// `node pipeline/measure-places.mjs --write`; this file holds the data to it and names the card, the field and
// the unit when a measure is added, taken out, changes its unit or changes its place. No number of the game is
// typed here: every moved row below is made from a card of the data, found by its shape.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { enemyCards } from '../../src/data/index';
import { movedPlaces, placesOf, placesText, readPlaces, PLACES_CURE, PLACES_FILE, PLACES_HEADER } from '../../pipeline/measure-places.mjs';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. This reads a carried file.
const READS_A_CARRIED_FILE_MS = 60_000;

type Measure = { unit: string; value: number };
type Row = { plan_file: string; card: string; field: string; measures: Measure[] };
type Moved = { plan_file: string; card: string; field: string; unit?: string; kind: string; said: string };
const rowsOf = placesOf as unknown as (cards: unknown) => Row[];
const moved = movedPlaces as unknown as (carried: Row[], now: Row[]) => Moved[];
const read = readPlaces as unknown as (text: string, fileName?: string) => Row[];
const textOf = placesText as unknown as (rows: Row[]) => string;

const file = path.join(__dirname, '..', '..', PLACES_FILE as string);
const now = rowsOf(enemyCards);
const copyOf = (rows: Row[]): Row[] => rows.map((r) => ({ ...r, measures: r.measures.map((m) => ({ ...m })) }));
/** The places of the measures of a unit in a row's list. */
const placesOfUnit = (r: Row, unit: string): number[] => r.measures.flatMap((m, i) => (m.unit === unit ? [i] : []));

describe('the carried places of the cards\' measures', () => {
  it('is there, with its header, and reads back to the text it was made as', () => {
    expect(fs.existsSync(file), `make it: node pipeline/measure-places.mjs --write`).toBe(true);
    const text = fs.readFileSync(file, 'utf8');
    expect(text.split('\n')[0]).toBe((PLACES_HEADER as string[]).join('\t'));
    expect(textOf(read(text))).toBe(text);
  }, READS_A_CARRIED_FILE_MS);

  it('holds every measure of every card of the data in the data\'s order: nothing moved under a read by place', () => {
    const carried = read(fs.readFileSync(file, 'utf8'));
    expect(carried.length).toBeGreaterThan(0);
    expect(moved(carried, now).map((m) => m.said), PLACES_CURE as string).toEqual([]);
  }, READS_A_CARRIED_FILE_MS);

  it('holds a row for every card of the data that has a measure, the lords\' cards among them', () => {
    const carried = read(fs.readFileSync(file, 'utf8'));
    const cardsOf = (rows: Row[]) => [...new Set(rows.map((r) => `${r.plan_file}: ${r.card}`))].sort();
    expect(cardsOf(carried)).toEqual(cardsOf(now));
    const withMeasures = enemyCards.filter((c) => Object.values(c.fields).some((f) => f.measures.length > 0));
    expect(cardsOf(now)).toHaveLength(withMeasures.length);
    const lords = withMeasures.filter((c) => c.file.endsWith('ENEMIES-lords.md'));
    expect(lords.length).toBeGreaterThan(0);
    for (const c of lords) expect(carried.some((r) => r.plan_file === c.file && r.card === c.heading), c.heading).toBe(true);
  }, READS_A_CARRIED_FILE_MS);
});

describe('a measure that moves under a read by place is named', () => {
  // A field of a lord's card with two measures of one unit that are not the same number: found, not typed.
  const lordRows = now.filter((r) => r.plan_file.endsWith('ENEMIES-lords.md'));
  const pick = (() => {
    for (const r of lordRows) {
      for (const unit of new Set(r.measures.map((m) => m.unit))) {
        const at = placesOfUnit(r, unit);
        const second = at.find((i) => r.measures[i]!.value !== r.measures[at[0]!]!.value);
        if (second !== undefined) return { row: r, unit, first: at[0]!, second };
      }
    }
    throw new Error('no field of a lord\'s card holds two measures of one unit that differ');
  })();
  const index = now.indexOf(pick.row);
  const names = (found: Moved[]) => found.map((m) => `${m.kind} | ${m.card} | ${m.field} | ${m.unit ?? ''}`);
  const here = (kind: string, unit: string) => `${kind} | ${pick.row.card} | ${pick.row.field} | ${unit}`;

  it('finds nothing in the data held against itself', () => {
    expect(moved(copyOf(now), now)).toEqual([]);
  }, READS_A_CARRIED_FILE_MS);

  it('two measures of one unit change places: the card, the field and the unit, as a moved place', () => {
    const then = copyOf(now);
    const m = then[index]!.measures;
    [m[pick.first], m[pick.second]] = [m[pick.second]!, m[pick.first]!];
    const found = moved(then, now);
    expect(names(found)).toEqual([here('place', pick.unit)]);
    expect(found[0]!.said).toContain('a read by place lands on another number');
    expect(found[0]!.said).toContain(pick.row.plan_file);
  }, READS_A_CARRIED_FILE_MS);

  it('a measure more: as a count, and the other units of the field are not named', () => {
    const then = copyOf(now);
    then[index]!.measures.splice(pick.first, 1);
    const found = moved(then, now);
    expect(names(found)).toEqual([here('count', pick.unit)]);
    expect(found[0]!.said).toContain('may land on another number');
  }, READS_A_CARRIED_FILE_MS);

  it('a measure fewer: as a count', () => {
    const then = copyOf(now);
    then[index]!.measures.unshift({ ...pick.row.measures[pick.first]! });
    expect(names(moved(then, now))).toEqual([here('count', pick.unit)]);
  }, READS_A_CARRIED_FILE_MS);

  it('a measure read under another unit: a count of both units', () => {
    const then = copyOf(now);
    const other = 'a unit no card holds';
    then[index]!.measures[pick.first]!.unit = other;
    expect(names(moved(then, now)).sort()).toEqual([here('count', pick.unit), here('count', other)].sort());
  }, READS_A_CARRIED_FILE_MS);

  it('a number that changed in its own place: as a value, said as landing where it did', () => {
    const then = copyOf(now);
    const all = then[index]!.measures.map((m) => m.value);
    // a number the field does not hold: one more than the most of them
    then[index]!.measures[pick.first]!.value = Math.max(...all) + 1;
    const found = moved(then, now);
    expect(names(found)).toEqual([here('value', pick.unit)]);
    expect(found[0]!.said).toContain('lands where it did');
  }, READS_A_CARRIED_FILE_MS);

  it('two neighbours of two units change places: as an order between units, no unit named', () => {
    const row = lordRows.find((r) => r.measures.some((m, i) => i > 0 && r.measures[i - 1]!.unit !== m.unit));
    expect(row).toBeDefined();
    const at = now.indexOf(row!);
    const i = row!.measures.findIndex((m, k) => k > 0 && row!.measures[k - 1]!.unit !== m.unit);
    const then = copyOf(now);
    const m = then[at]!.measures;
    [m[i - 1], m[i]] = [m[i]!, m[i - 1]!];
    expect(names(moved(then, now))).toEqual([`between | ${row!.card} | ${row!.field} | `]);
  }, READS_A_CARRIED_FILE_MS);

  it('a field that lost every measure, and a field the file has no row for', () => {
    const fewer = copyOf(now).filter((_, k) => k !== index);
    expect(names(moved(now, fewer))).toEqual([`gone | ${pick.row.card} | ${pick.row.field} | `]);
    expect(names(moved(fewer, now))).toEqual([`new | ${pick.row.card} | ${pick.row.field} | `]);
  }, READS_A_CARRIED_FILE_MS);
});

describe('the carried file is read strictly', () => {
  const text = textOf(now);
  const lines = text.split('\n');

  it('stops by the line on another header, a column too many, a second row of one field and a measure it cannot read', () => {
    expect(() => read(['card', ...lines.slice(1)].join('\n'))).toThrow(/:1: the header must be exactly/);
    expect(() => read([lines[0], `${lines[1]}\tmore`, ...lines.slice(2)].join('\n'))).toThrow(/:2: 5 columns, 4 wanted/);
    expect(() => read([lines[0], lines[1], lines[1], ...lines.slice(2)].join('\n'))).toThrow(/:3: a second row of/);
    const cells = lines[1]!.split('\t');
    const noUnit = [...cells.slice(0, 3), cells[3]!.split(' ')[0]].join('\t');
    expect(() => read([lines[0], noUnit, ...lines.slice(2)].join('\n'))).toThrow(/:2: ".*" is no measure/);
  }, READS_A_CARRIED_FILE_MS);
});
