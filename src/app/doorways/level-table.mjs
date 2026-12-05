// WHAT A LEVEL LOADS OF ITS LAND'S PACK, AS THE TREE'S TABLE SAYS IT (pipeline/art/LEVELS.tsv, the sheets'
// builder's: a row a level, made by the tool its first line names; a land's pack is a base and groups, a body a
// group, and a level loads the base and the groups of its own bodies). Read by the ledger of picture memory
// (src/app/doorways/picture-memory.mjs: a land's row in the peak is its HEAVIEST LEVEL; the lead's ruling of
// Dec 5, 2026, 8:40 AM MT: "a lands row in the ledgers peak is its HEAVIEST LEVEL by pipeline/art/LEVELS.tsv,
// read by name; a land without the table stays whole") and by the played check (tests/doorways/level-held.mjs).
// No number of the game and no level's name is typed here: the table is read by its header's names.

export const LEVELS = 'pipeline/art/LEVELS.tsv';
/** The columns of the table that are read here, by their names in its header. */
export const COLUMNS = Object.freeze({ level: 'level', bytes: 'bytes', names: 'names', whole: 'whole' });
/** The name of the ledger's line of a land's heaviest level. */
export const LEVEL_LINE = 'level';
/** What stands between a land's code and a level's number in a level's name (src/data/levels.json: a land's `code`, a level's `level`). */
const OF_LAND = '.';

/**
 * The table's rows: a Map of a level's id to the bytes the table says it loads, the groups it names, and the
 * bytes of its land's pack whole (null where the table holds no such column). A line that begins with `#` is a
 * comment; the first other line is the header. A header without the level, the bytes or the names, and a row
 * without its level or its bytes, are a throw.
 */
export function levelsOf(text) {
  const lines = String(text).split('\n').filter((l) => l !== '' && !l.startsWith('#'));
  if (lines.length === 0) throw new Error(`${LEVELS} holds no header.`);
  const head = lines[0].split('\t');
  const at = (name) => { const i = head.indexOf(name); if (i < 0) throw new Error(`${LEVELS} holds no column \`${name}\` (its header: ${head.join(', ')}).`); return i; };
  const [level, bytes, names] = [at(COLUMNS.level), at(COLUMNS.bytes), at(COLUMNS.names)];
  const whole = head.indexOf(COLUMNS.whole);
  const found = new Map();
  for (const line of lines.slice(1)) {
    const cells = line.split('\t');
    if (!cells[level] || !/^\d+$/.test(cells[bytes] ?? '')) throw new Error(`${LEVELS}: the row "${line.slice(0, 80)}" names no level or no bytes.`);
    found.set(cells[level], { bytes: Number(cells[bytes]), names: (cells[names] ?? '').split(' ').filter((n) => n !== ''), whole: whole >= 0 && /^\d+$/.test(cells[whole] ?? '') ? Number(cells[whole]) : null });
  }
  return found;
}

/**
 * The heaviest level of each land the table names: a Map of a land's code to its level of the most bytes (the
 * first of equals, in the table's order), those bytes, and the land's whole as the table says it. `levels` is
 * the table (`levelsOf`) or null (no table: an empty Map); `codes` are the lands' codes, from the data. A land
 * with no row of the table is not in the Map: it is counted whole. A level of no land of the data is a throw.
 */
export function heaviestLevels(levels, codes) {
  const found = new Map();
  if (levels === null || levels === undefined) return found;
  const landOf = (level) => codes.find((code) => level.startsWith(`${code}${OF_LAND}`)) ?? null;
  for (const [level, row] of levels) {
    const land = landOf(level);
    if (land === null) throw new Error(`${LEVELS}: the level ${level} is of no land of the data (${codes.join(', ')}).`);
    const most = found.get(land);
    if (most === undefined || row.bytes > most.bytes) found.set(land, { level, bytes: row.bytes, whole: row.whole });
  }
  // In the order of the data's lands.
  return new Map(codes.filter((code) => found.has(code)).map((code) => [code, found.get(code)]));
}
