// WHAT A LEVEL LOADS OF ITS LAND'S PACK, for the played check (tests/doorways/picture-memory-check.mjs). From the
// sheets' builder's T47 (his mail of Dec 5, 2026, 5:15 AM MT; the lead's yes of 6:08 AM MT: "the played check
// judges by the level: the base and the groups pipeline/art/LEVELS.tsv names; red first"): a land's pack is a
// base and groups, a body a group; a sheet of a group says so in the pack's `sheets[]` (`group`), a sheet
// without the word is the base; a level loads the base and the groups of its own bodies, which
// pipeline/art/LEVELS.tsv names, a row a level (`level`, `names`). So "the run holds the land's whole bytes" is
// no longer what a run does, by design: it holds the level's own files, and none of the land's others.
// In a tree without the table, or for a land whose pack names no group, a level loads its land whole, as before.
// tests/doorways/level-held.test.ts holds these functions on made tables and rows.

import { COLUMNS, LEVELS, levelsOf } from '../../src/app/doorways/level-table.mjs';

// The table's name, its columns and its reading are the ledger's too (src/app/doorways/level-table.mjs: a land's
// row in the ledger's peak is its heaviest level): one reading, handed on here as it stood.
export { COLUMNS, LEVELS, levelsOf };
export const GROUP_FIELD = 'group';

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

/**
 * THROUGH A CHANGE OF LEVEL THE HELD BYTES NEVER PASS THE HEAVIER OF THE TWO (the lead's ruling of Dec 5, 2026,
 * 8:40 AM MT, and of 9:17 AM MT: "if the game holds two levels lists for even one step, the row must count
 * that"). The ledger counts of a land its heaviest level alone; that holds only while no page holds the lists
 * of two levels at once. The played check rides a change and hands in: `from` and `to`, each ride's `level`,
 * the bytes it `heldBytes` in all and those of them its land's own sheets (`landBytes`); `samples`, what the
 * page held after each picture drawn through the change (`at`, `heldBytes`, `landBytes`); `peakBytes`, the
 * page's own peak through the change (counted at every texture made, so between two pictures too); and
 * `grainBytes`, the grain of the count (the page's own lettering). The faults, by name:
 * a picture at which the land's own sheets weigh more than the heavier of the two levels' (both lists held);
 * and a peak that passes, by more than the grain, the most held in either ride or at a picture whose land is
 * one level's (held between two pictures, where no picture shows it). What a screen of the change holds
 * beside the land (Victory's own pictures) is no fault of the loader: such a picture is in the most held.
 * What was not ridden is no pass: no picture read, or a ride after the change that holds nothing of its land.
 */
export function changeFaults({ from, to, samples, peakBytes, grainBytes = 0 }) {
  const road = `from ${from.level} to ${to.level}`;
  if (samples.length === 0) return [`${road}: no picture was read through the change: nothing is judged`];
  if (!(to.landBytes > 0) || !(from.landBytes > 0)) return [`${road}: the ride of ${to.landBytes > 0 ? from.level : to.level} holds nothing of its land: nothing is judged`];
  const heavier = Math.max(from.landBytes, to.landBytes);
  const faults = [];
  for (const s of samples) if (s.landBytes > heavier) faults.push(`${road}: at ${s.at} the land's own sheets hold ${s.landBytes} bytes, more than the heavier of the two levels' (${heavier}): the lists of both levels are held at once`);
  const most = Math.max(from.heldBytes, to.heldBytes, ...samples.filter((s) => s.landBytes <= heavier).map((s) => s.heldBytes));
  if (peakBytes > most + grainBytes) faults.push(`${road}: the page's peak through the change, ${peakBytes} bytes, passes the most held in either ride or at a picture read through it (${most} bytes${grainBytes > 0 ? `, and the grain of the count, ${grainBytes}` : ''}): more was held between two pictures than any picture shows`);
  return faults;
}
