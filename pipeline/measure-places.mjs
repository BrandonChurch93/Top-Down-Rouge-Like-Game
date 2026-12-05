// The guard of the reads by place (the lead's ruling of Dec 5, 2026, 2:38 AM MT).
//   node pipeline/measure-places.mjs            lists what moved since the carried file was made, ends with 1 when anything did
//   node pipeline/measure-places.mjs --write    makes pipeline/MEASURE-PLACES.tsv anew from src/data/enemy-cards.json
//
// WHY. Some code of the game reads a measure of an enemy's or a lord's card by its PLACE: the card, the field,
// the unit and the place among the measures of that unit in the field, in the order of the plan's words
// (src/sim/boss/lords/numbers.ts `measure`, about 184 calls in src/sim/boss/lords/; src/sim/enemies/bodies.ts
// `measure`; the first length of a field in src/sim/director/sweep.ts and the lengths of a field in
// src/sim/director/file.ts). A kit card's one measure of a unit (src/sim/boss/role.ts `cardMeasure`) is not
// here: that read stops by name when the field holds none or several. Such a read holds no name, so when a later rev of the data reads a field's words another way (a
// measure more, a measure fewer, another unit, another order) the read lands on another number of the plan and
// nothing says so. The carried file holds, for every field of every card of src/data/enemy-cards.json that has
// a measure, its measures in the data's order, each with its unit; tests/data/measure-places.test.ts holds the
// data to it. WHEN IT IS RED: read again every read by place of the card and the field it names, mend the read
// or the data, and only then make the file anew with --write. A value that changed in its own place (the plan
// or a ruling changed the number) is said as such: a read by place still lands on it.
//
// The file is made by this script and by nothing else. It holds no number that the data does not hold: every
// value in it is the plan's own, read by pipeline/data.mjs into src/data/enemy-cards.json, with the plan's file
// and the card's heading in the row.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PLACES_FILE = 'pipeline/MEASURE-PLACES.tsv';
export const PLACES_DATA = 'src/data/enemy-cards.json';
export const PLACES_HEADER = ['plan_file', 'card', 'field', 'measures'];
export const PLACES_CURE = 'read again every read by place of the card and the field (src/sim/boss/lords/numbers.ts measure, src/sim/enemies/bodies.ts measure, src/sim/director/sweep.ts, src/sim/director/file.ts), then: node pipeline/measure-places.mjs --write';

export class PlacesError extends Error {}

/**
 * The rows the data holds now: one for every field of every card that has a measure, the cards in the data's
 * order and the fields of a card by their names.
 * @param {{ file: string, heading: string, fields: Record<string, { measures?: { unit: string, value: number }[] }> }[]} cards
 * @returns {{ plan_file: string, card: string, field: string, measures: { unit: string, value: number }[] }[]}
 */
export function placesOf(cards) {
  const rows = [];
  for (const c of cards) {
    for (const field of Object.keys(c.fields).sort()) {
      const measures = c.fields[field].measures ?? [];
      if (!measures.length) continue;
      rows.push({ plan_file: c.file, card: c.heading, field, measures: measures.map((m) => ({ unit: m.unit, value: m.value })) });
    }
  }
  return rows;
}

const cellOf = (measures) => measures.map((m) => `${JSON.stringify(m.value)} ${m.unit}`).join(', ');

/** The text of the carried file for the rows. */
export function placesText(rows) {
  for (const r of rows) {
    for (const cell of [r.plan_file, r.card, r.field]) if (/[\t\n]/.test(cell)) throw new PlacesError(`a tab or a line end stands in "${cell}": the file cannot carry it`);
    for (const m of r.measures) {
      if (typeof m.value !== 'number' || !Number.isFinite(m.value)) throw new PlacesError(`${r.plan_file}, card "${r.card}", field ${r.field}: a measure is no finite number: ${JSON.stringify(m.value)}`);
      if (m.unit === '' || /[\s,]/.test(m.unit)) throw new PlacesError(`${r.plan_file}, card "${r.card}", field ${r.field}: the unit "${m.unit}" cannot be carried (empty, a space or a comma in it)`);
    }
  }
  return [PLACES_HEADER.join('\t'), ...rows.map((r) => [r.plan_file, r.card, r.field, cellOf(r.measures)].join('\t'))].join('\n') + '\n';
}

/** Reads the carried file. Stops by the line on a header, a row or a measure it cannot read. */
export function readPlaces(text, fileName = PLACES_FILE) {
  const lines = text.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  if (lines[0] !== PLACES_HEADER.join('\t')) throw new PlacesError(`${fileName}:1: the header must be exactly: ${PLACES_HEADER.join(' <tab> ')}`);
  const seen = new Set();
  return lines.slice(1).map((line, i) => {
    const at = `${fileName}:${i + 2}`;
    const cells = line.split('\t');
    if (cells.length !== PLACES_HEADER.length) throw new PlacesError(`${at}: ${cells.length} columns, ${PLACES_HEADER.length} wanted`);
    const [plan_file, card, field, cell] = cells;
    const key = [plan_file, card, field].join('\t');
    if (seen.has(key)) throw new PlacesError(`${at}: a second row of ${plan_file}, card "${card}", field ${field}`);
    seen.add(key);
    const measures = cell.split(', ').map((one) => {
      const cut = one.lastIndexOf(' ');
      const value = cut > 0 ? Number(one.slice(0, cut)) : NaN;
      const unit = cut > 0 ? one.slice(cut + 1) : '';
      if (!Number.isFinite(value) || unit === '' || JSON.stringify(value) !== one.slice(0, cut)) throw new PlacesError(`${at}: "${one}" is no measure (a number, a space, its unit)`);
      return { unit, value };
    });
    return { plan_file, card, field, measures };
  });
}

const sameList = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const sameBag = (a, b) => sameList([...a].sort((x, y) => x - y), [...b].sort((x, y) => x - y));
const ofUnit = (measures, unit) => measures.filter((m) => m.unit === unit).map((m) => m.value);

/**
 * What moved between the carried rows and the rows of the data now. Each finding names the plan's file, the
 * card, the field, the unit where one is meant, a kind and a sentence.
 *   gone     the carried row's card or field holds no measure now
 *   new      the data holds measures of a card's field the file has no row for
 *   count    a unit of the field holds more or fewer measures: a read by place may land on another number
 *   place    a unit holds the same measures in another order: a read by place lands on another number
 *   value    a unit holds as many measures and one or more is another number: a read by place lands in place
 *   between  every unit holds its own measures in its own order; only the order between two units changed
 * @returns {{ plan_file: string, card: string, field: string, unit?: string, kind: string, said: string }[]}
 */
export function movedPlaces(carried, now) {
  const keyOf = (r) => [r.plan_file, r.card, r.field].join('\t');
  const nowBy = new Map(now.map((r) => [keyOf(r), r]));
  const carriedBy = new Map(carried.map((r) => [keyOf(r), r]));
  const out = [];
  const where = (r) => `${r.plan_file}, card "${r.card}", field ${r.field}`;
  for (const was of carried) {
    const is = nowBy.get(keyOf(was));
    if (!is) { out.push({ plan_file: was.plan_file, card: was.card, field: was.field, kind: 'gone', said: `${where(was)}: GONE: the file holds [${cellOf(was.measures)}], the data holds no measure there now` }); continue; }
    if (cellOf(was.measures) === cellOf(is.measures)) continue;
    const units = [...new Set([...was.measures, ...is.measures].map((m) => m.unit))];
    let found = 0;
    for (const unit of units) {
      const a = ofUnit(was.measures, unit), b = ofUnit(is.measures, unit);
      if (sameList(a, b)) continue;
      found++;
      const lists = `was [${a.join(', ')}], is [${b.join(', ')}]`;
      if (a.length !== b.length) out.push({ plan_file: was.plan_file, card: was.card, field: was.field, unit, kind: 'count', said: `${where(was)}, unit ${unit}: ${a.length} MEASURES BECAME ${b.length}: ${lists}: a read by place may land on another number` });
      else if (sameBag(a, b)) out.push({ plan_file: was.plan_file, card: was.card, field: was.field, unit, kind: 'place', said: `${where(was)}, unit ${unit}: THE SAME MEASURES IN ANOTHER ORDER: ${lists}: a read by place lands on another number` });
      else out.push({ plan_file: was.plan_file, card: was.card, field: was.field, unit, kind: 'value', said: `${where(was)}, unit ${unit}: A NUMBER CHANGED: ${lists}: as many measures as before, so a read by place lands where it did unless the order moved too` });
    }
    if (!found) out.push({ plan_file: was.plan_file, card: was.card, field: was.field, kind: 'between', said: `${where(was)}: the order BETWEEN units changed: was [${cellOf(was.measures)}], is [${cellOf(is.measures)}]: every unit holds its own measures in its own order, a read by place lands where it did` });
  }
  for (const is of now) {
    if (!carriedBy.has(keyOf(is))) out.push({ plan_file: is.plan_file, card: is.card, field: is.field, kind: 'new', said: `${where(is)}: NEW: the data holds [${cellOf(is.measures)}], the file has no row for it` });
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const now = placesOf(JSON.parse(fs.readFileSync(path.join(root, PLACES_DATA), 'utf8')).cards);
  const file = path.join(root, PLACES_FILE);
  if (process.argv.includes('--write')) {
    fs.writeFileSync(file, placesText(now));
    console.log(`${PLACES_FILE}: written, ${now.length} rows of ${new Set(now.map((r) => `${r.plan_file}\t${r.card}`)).size} cards (${PLACES_DATA})`);
  } else {
    if (!fs.existsSync(file)) { console.log(`${PLACES_FILE}: not there; make it: node pipeline/measure-places.mjs --write`); process.exit(1); }
    const moved = movedPlaces(readPlaces(fs.readFileSync(file, 'utf8')), now);
    for (const m of moved) console.log(m.said);
    console.log(`${PLACES_FILE}: ${now.length} rows of the data; ${moved.length} moved${moved.length ? `. ${PLACES_CURE}` : ''}`);
    process.exit(moved.length ? 1 : 0);
  }
}
