// WHAT A LEVEL LOADS OF ITS LAND'S PACK, for the played check (tests/doorways/picture-memory-check.mjs). From the
// sheets' builder's T47 (his mail of Dec 5, 2026, 5:15 AM MT; the lead's yes of 6:08 AM MT: "the played check
// judges by the level: the base and the groups pipeline/art/LEVELS.tsv names; red first"): a land's pack is a
// base and groups, a body a group; a sheet of a group says so in the pack's `sheets[]` (`group`), a sheet
// without the word is the base; a level loads the base and the groups of its own bodies, which
// pipeline/art/LEVELS.tsv names, a row a level (`level`, `names`). So "the run holds the land's whole bytes" is
// no longer what a run does, by design: it holds the level's own files, and none of the land's others.
// In a tree without the table, or for a land whose pack names no group, a level loads its land whole, as before.
// tests/doorways/level-held.test.ts holds these functions on made tables and rows.

export const LEVELS = 'pipeline/art/LEVELS.tsv';
export const GROUP_FIELD = 'group';
/** The columns of the table that are read here, by their names in its header. */
export const COLUMNS = Object.freeze({ level: 'level', bytes: 'bytes', names: 'names' });

/**
 * The table's rows: a Map of a level's id to the bytes the table says it loads and the groups it names. A line
 * that begins with `#` is a comment; the first other line is the header. A header without the three columns
 * and a row without its level or its bytes are a throw.
 */
export function levelsOf(text) {
  const lines = String(text).split('\n').filter((l) => l !== '' && !l.startsWith('#'));
  if (lines.length === 0) throw new Error(`${LEVELS} holds no header.`);
  const head = lines[0].split('\t');
  const at = (name) => { const i = head.indexOf(name); if (i < 0) throw new Error(`${LEVELS} holds no column \`${name}\` (its header: ${head.join(', ')}).`); return i; };
  const [level, bytes, names] = [at(COLUMNS.level), at(COLUMNS.bytes), at(COLUMNS.names)];
  const found = new Map();
  for (const line of lines.slice(1)) {
    const cells = line.split('\t');
    if (!cells[level] || !/^\d+$/.test(cells[bytes] ?? '')) throw new Error(`${LEVELS}: the row "${line.slice(0, 80)}" names no level or no bytes.`);
    found.set(cells[level], { bytes: Number(cells[bytes]), names: (cells[names] ?? '').split(' ').filter((n) => n !== '') });
  }
  return found;
}

/**
 * The files of its land a level loads. `land` are the ledger's rows of the level's land (`file`, `bytes`);
 * `levels` is the table (`levelsOf`), or null where the tree holds none; `groupOf(file)` is the group a sheet's
 * row of its pack names, or null for a sheet of the base. Returns `files` (the rows the level loads), `rest`
 * (the land's rows it does not), `whole` (whether it loads the land whole), `groups` (the groups it loads) and
 * `tableBytes` (what the table says the level loads; null where it loads the land whole).
 * A land none of whose sheets names a group, and a tree with no table, load whole. Where the pack names groups
 * and the table stands, a level that is no row of it, and a group the table names that no sheet carries, are
 * a throw: what the table does not say is not what a level loads.
 */
export function levelFiles({ land, level, levels, groupOf }) {
  const grouped = land.map((r) => ({ row: r, group: groupOf(r.file) ?? null }));
  if (levels === null || levels === undefined || grouped.every((g) => g.group === null)) return { files: [...land], rest: [], whole: true, groups: [], tableBytes: null };
  const row = levels.get(level);
  if (row === undefined) throw new Error(`${LEVELS} holds no row of the level ${level}, and its land's pack names groups: what the level loads is not said.`);
  const carried = new Set(grouped.map((g) => g.group).filter((g) => g !== null));
  const lacking = row.names.filter((n) => !carried.has(n));
  if (lacking.length > 0) throw new Error(`${LEVELS} names for ${level} the group${lacking.length === 1 ? '' : 's'} ${lacking.join(', ')}, and no sheet of the land's pack carries ${lacking.length === 1 ? 'it' : 'them'}.`);
  const mine = new Set(row.names);
  const files = grouped.filter((g) => g.group === null || mine.has(g.group)).map((g) => g.row);
  const rest = grouped.filter((g) => g.group !== null && !mine.has(g.group)).map((g) => g.row);
  return { files, rest, whole: rest.length === 0, groups: [...row.names], tableBytes: row.bytes };
}
