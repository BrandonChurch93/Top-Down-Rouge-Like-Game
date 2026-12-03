// The pack list's limits (game-plan/PACKS.md section 10, the table of the list's fields), and the check a
// build runs on a list before anything is made: a list outside a limit fails the build
// (`packs_list_file_limits`, PACKS.md section 12).
// This file runs where a build is made and in the tests, never in the page. The limits' numbers are not
// typed here: they are read from the plan's own table, as the data keeps it (src/data/plan-tables/PACKS.json).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const PLAN_TABLE = join(here, '..', 'data', 'plan-tables', 'PACKS.json');
const CATALOGUE = join(here, '..', 'data', 'catalogue.json');

/** The row of the limits' table for a field, by the field's name in the plan. */
function limitCell(field) {
  const file = JSON.parse(readFileSync(PLAN_TABLE, 'utf8'));
  const table = file.tables.find((t) => t.header.includes('Its limit'));
  if (!table) throw new Error('The plan table of PACKS.md with the column "Its limit" is not in src/data/plan-tables/PACKS.json.');
  const row = table.rows.find((r) => r[0] === field);
  if (!row) throw new Error(`The limits' table of PACKS.md has no row "${field}".`);
  return row[table.header.indexOf('Its limit')];
}
function numbers(field, pattern) {
  const cell = limitCell(field);
  const found = pattern.exec(cell);
  if (!found) throw new Error(`The limit of "${field}" in PACKS.md reads "${cell}", which this check cannot read.`);
  return found.slice(1).map(Number);
}

/** The limits, read from the plan. */
export function packListLimits() {
  const [nameMin, nameMax] = numbers('name', /(\d+) to (\d+) characters/);
  const [lineMax] = numbers('line', /(\d+) characters at most/);
  const [appleIdMax] = numbers("Apple's product id", /up to (\d+) characters/);
  const [ratioW, ratioH, minW, minH] = numbers('picture', /(\d+) by (\d+), at (\d+) by (\d+) px or more/);
  return { nameMin, nameMax, lineMax, appleIdMax, picture: { ratioW, ratioH, minW, minH } };
}

/** Apple: "Letters, numbers, hyphens, periods and underscores" (PACKS.md section 10). */
const APPLE_ID = /^[A-Za-z0-9._-]+$/;
/** Google: "It starts with a number or a lowercase letter and holds numbers, lowercase letters, underscores and periods". */
const GOOGLE_ID = /^[a-z0-9][a-z0-9_.]*$/;

/** A text's length as a store counts it: its characters, not its code units. */
const chars = (text) => [...text].length;

/** Every id of the catalogue: a thing a pack may give (PACKS.md section 10, "what it gives: Catalogue ids"). */
export function catalogueIds() {
  const groups = JSON.parse(readFileSync(CATALOGUE, 'utf8')).groups;
  const ids = new Set();
  for (const group of Object.values(groups)) for (const id of group.order) ids.add(id);
  return ids;
}

/**
 * Every fault of a pack list, in words; none when the list holds. `env.catalogueIds` is the set a thing must
 * be in (the catalogue's by default). `env.pictureSize(path)` gives a picture's size in px, or null where the
 * build cannot read it; without it the pictures are not measured (the sample list's pictures are paintings
 * the game already has, PACKS.md section 10).
 */
export function checkPackList(list, env = {}) {
  const faults = [];
  const limits = packListLimits();
  const known = env.catalogueIds ?? catalogueIds();
  if (list === null || typeof list !== 'object' || !Array.isArray(list.packs)) return ['The pack list holds no array "packs".'];
  const seen = { id: new Set(), appleId: new Set(), googleId: new Set(), order: new Set() };
  list.packs.forEach((pack, i) => {
    const at = `Pack ${i + 1}${typeof pack?.id === 'string' ? ` ("${pack.id}")` : ''}`;
    for (const field of ['id', 'appleId', 'googleId', 'name', 'line', 'picture']) {
      if (typeof pack?.[field] !== 'string' || pack[field] === '') { faults.push(`${at}: the field "${field}" is missing or empty.`); }
    }
    if (!Array.isArray(pack?.gives) || pack.gives.length === 0) faults.push(`${at}: the field "gives" names no thing.`);
    if (!Number.isInteger(pack?.order)) faults.push(`${at}: the field "order" is not a whole number.`);
    if (faults.some((f) => f.startsWith(`${at}:`))) return;
    for (const field of Object.keys(seen)) {
      if (seen[field].has(pack[field])) faults.push(`${at}: its "${field}" (${pack[field]}) stands twice in the list.`);
      seen[field].add(pack[field]);
    }
    const n = chars(pack.name);
    if (n < limits.nameMin || n > limits.nameMax) faults.push(`${at}: the name has ${n} characters; a name has ${limits.nameMin} to ${limits.nameMax}.`);
    const l = chars(pack.line);
    if (l > limits.lineMax) faults.push(`${at}: the line has ${l} characters; a line has ${limits.lineMax} at most.`);
    if (!APPLE_ID.test(pack.appleId)) faults.push(`${at}: Apple's product id "${pack.appleId}" holds a character Apple does not take (letters, numbers, hyphens, periods and underscores).`);
    if (chars(pack.appleId) > limits.appleIdMax) faults.push(`${at}: Apple's product id has ${chars(pack.appleId)} characters; it has up to ${limits.appleIdMax}.`);
    if (!GOOGLE_ID.test(pack.googleId)) faults.push(`${at}: Google's product id "${pack.googleId}" is outside Google's characters (it starts with a number or a lowercase letter and holds numbers, lowercase letters, underscores and periods).`);
    for (const thing of pack.gives) {
      if (typeof thing !== 'string' || !known.has(thing)) faults.push(`${at}: it gives "${thing}", which is no id of the catalogue.`);
    }
    if (new Set(pack.gives).size !== pack.gives.length) faults.push(`${at}: it gives a thing twice.`);
    if (env.pictureSize) {
      const size = env.pictureSize(pack.picture);
      const p = limits.picture;
      if (size === null) faults.push(`${at}: its picture "${pack.picture}" could not be read.`);
      else if (size.width * p.ratioH !== size.height * p.ratioW) faults.push(`${at}: its picture is ${size.width} by ${size.height} px, which is not ${p.ratioW} by ${p.ratioH}.`);
      else if (size.width < p.minW || size.height < p.minH) faults.push(`${at}: its picture is ${size.width} by ${size.height} px; a pack's picture has ${p.minW} by ${p.minH} px or more.`);
    }
  });
  return faults;
}

/** The sample packs as the plan's own table gives them (PACKS.md section 10, the sample list): name, line, price string, owned. */
export function planSamples() {
  const file = JSON.parse(readFileSync(PLAN_TABLE, 'utf8'));
  const table = file.tables.find((t) => t.header[0] === 'Sample');
  if (!table) throw new Error('The plan table of PACKS.md with the column "Sample" is not in src/data/plan-tables/PACKS.json.');
  const col = (name) => table.header.indexOf(name);
  const bare = (cell) => cell.replace(/^`|`$/g, '');
  return table.rows.map((row) => ({
    name: bare(row[col('Sample')]),
    line: bare(row[col('Its line')]),
    gives: row[col('What it gives')],
    price: /`/.test(row[col('Price string')]) ? bare(row[col('Price string')]) : null,
    owned: row[col('Owned')] === 'yes',
  }));
}
