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
 * THROUGH A CHANGE OF LEVEL THE PAGE NEVER HOLDS TWO LEVELS' LISTS (the lead's rulings of Dec 5, 2026, 8:40 AM
 * and 9:17 AM MT: "if the game holds two levels lists for even one step, the row must count that"; and of
 * 12:16 PM MT, the clause as it stands: "the peak through a change of level is judged against the most held
 * BESIDE the land at any picture plus the heavier levels list ... Keep the old figure in the record as a told
 * line (held between two pictures: N bytes), not a judge"). The ledger counts of a land its heaviest level
 * alone; that holds only while no page holds the lists of two levels at once. The played check rides a change
 * and hands in: `from` and `to`, each ride's `level`, the bytes it `heldBytes` in all and those of them its
 * land's own sheets (`landBytes`); `samples`, what the page held after each picture drawn through the change
 * (`at`, `heldBytes`, `landBytes`); `peakBytes`, the page's own peak through the change (counted at every
 * texture made, so between two pictures too); and `grainBytes`, the grain of the count (the page's own
 * lettering). `changeTold` gives the figures: the heavier of the two levels' lists, the most held BESIDE the
 * land at a picture (or in either ride) and where, their sum (the limit), the most held in all at a picture
 * and where, and what the peak holds over that: held between two pictures, told and no judge (a picture of
 * the window's own size let go a picture late is no second list; the first reading of this clause, the peak
 * against the most a picture shows, was red on it on the trial of T48 by 3,981,312 bytes).
 * THE FAULTS, by name: a picture at which the land's own sheets weigh more than the heavier of the two levels'
 * (both lists held); and a peak that passes, by more than the grain, the limit (more than one level's list
 * was held between two pictures, where no picture shows it). What a screen of the change holds beside the
 * land (Victory's own pictures) is no fault of the loader: it is in the most held beside the land.
 * WHAT IS NOT JUDGED IS NO PASS: no picture read; a ride that holds nothing of its land; and lists so light
 * that the clause cannot tell a second one (the lighter list must weigh more than what is held beside the land
 * differs across the pictures, and the grain: else both lists at the lightest picture stand under the limit).
 * THE LAND'S OWN SHEETS READ AT EVERY TEXTURE MADE (the trial of T64, Dec 10, 2026). The peak against the limit
 * is an inference: it takes every byte the whole peak holds over the pictures for a list. On the trial of T64
 * a lord's Victory made its own lettering before it gave back the ride's, inside its first picture; the whole
 * peak stood 2,485,372 bytes over every picture, and of the land's sheets not one was made (a probe that
 * wrote a line at every texture made or given back). Where the ride hands in `landPeakBytes` and
 * `landLeastBytes`, the most and the least the land's own sheets weighed at ANY texture made through the
 * change, and `landPeakAt`, the picture or press it was read after (tests/doorways/level-change.mjs,
 * `changeRide` with `watch`), the clause is judged on them: the land's own sheets weigh more than the heavier
 * list between two pictures and both lists were held at once, by name; what the whole peak holds over the
 * pictures is told (`changeTold`) and judges nothing; lists too light for the inference are judged all the
 * same. Such a reading is itself held to the pictures: one that saw less of the land than a picture shows, or
 * never saw it as low as a picture shows, read nothing, and nothing is judged. A ride that hands in no reading
 * is judged by the whole peak, as before.
 */
const besideOf = (s) => s.heldBytes - s.landBytes;
/**
 * The reading at every texture made, held to the pictures: null where the ride hands none in; else its faults
 * (a reading that is no number, or that saw less, or never as little, as a picture shows), an empty list
 * where it stands.
 */
function readingFaults(road, shown, landPeakBytes, landLeastBytes) {
  if ((landPeakBytes === undefined || landPeakBytes === null) && (landLeastBytes === undefined || landLeastBytes === null)) return null;
  if (!Number.isFinite(landPeakBytes) || !Number.isFinite(landLeastBytes)) return [`${road}: the reading at every texture made is no number of bytes (the most ${landPeakBytes}, the least ${landLeastBytes}): nothing is judged`];
  const [most, least] = [Math.max(...shown), Math.min(...shown)];
  if (landPeakBytes < most) return [`${road}: the reading at every texture made saw at the most ${landPeakBytes} bytes of the land's own sheets, less than a picture shows (${most}): nothing is judged`];
  if (landLeastBytes > least) return [`${road}: the reading at every texture made saw at the least ${landLeastBytes} bytes of the land's own sheets, more than a picture shows (${least}): nothing is judged`];
  return [];
}
export function changeTold({ from, to, samples, peakBytes }) {
  const heavierBytes = Math.max(from.landBytes, to.landBytes);
  // The pictures of one level's list or of none; one that holds more of the land is a fault of its own and in no sum here.
  const read = [{ ...from, at: `the ride of ${from.level}` }, ...samples.filter((s) => s.landBytes <= heavierBytes), { ...to, at: `the ride of ${to.level}` }];
  const beside = read.reduce((a, b) => (besideOf(b) > besideOf(a) ? b : a), read[1] ?? read[0]);
  const most = read.reduce((a, b) => (b.heldBytes > a.heldBytes ? b : a), read[1] ?? read[0]);
  return { heavierBytes, besideBytes: besideOf(beside), besideAt: beside.at, limitBytes: besideOf(beside) + heavierBytes, mostBytes: most.heldBytes, mostAt: most.at, betweenBytes: Math.max(0, peakBytes - most.heldBytes) };
}
export function changeFaults({ from, to, samples, peakBytes, grainBytes = 0, landPeakBytes, landLeastBytes, landPeakAt }) {
  const road = `from ${from.level} to ${to.level}`;
  if (samples.length === 0) return [`${road}: no picture was read through the change: nothing is judged`];
  if (!(to.landBytes > 0) || !(from.landBytes > 0)) return [`${road}: the ride of ${to.landBytes > 0 ? from.level : to.level} holds nothing of its land: nothing is judged`];
  const told = changeTold({ from, to, samples, peakBytes });
  const faults = [];
  for (const s of samples) if (s.landBytes > told.heavierBytes) faults.push(`${road}: at ${s.at} the land's own sheets hold ${s.landBytes} bytes, more than the heavier of the two levels' (${told.heavierBytes}): the lists of both levels are held at once`);
  // The land's own sheets read at every texture made: the clause itself, and the whole peak judges nothing.
  const shown = [from.landBytes, to.landBytes, ...samples.map((s) => s.landBytes)];
  const reading = readingFaults(road, shown, landPeakBytes, landLeastBytes);
  if (reading !== null) {
    if (reading.length > 0) return [...faults, ...reading];
    if (landPeakBytes > told.heavierBytes && landPeakBytes > Math.max(...shown)) faults.push(`${road}: between two pictures (after ${landPeakAt ?? 'a picture that is not named'}) the land's own sheets held ${landPeakBytes} bytes, more than the heavier of the two levels' (${told.heavierBytes}): the lists of both levels were held at once`);
    return faults;
  }
  const read = samples.filter((s) => s.landBytes <= told.heavierBytes);
  const least = Math.min(besideOf(from), besideOf(to), ...read.map(besideOf));
  const lighter = Math.min(from.landBytes, to.landBytes);
  if (lighter <= told.besideBytes - least + grainBytes) faults.push(`${road}: the clause cannot tell a second list: the lighter of the two levels' lists weighs ${lighter} bytes, and what is held beside the land differs by ${told.besideBytes - least} bytes across the pictures${grainBytes > 0 ? ` (the grain of the count, ${grainBytes})` : ''}: nothing is judged of the peak`);
  else if (peakBytes > told.limitBytes + grainBytes) faults.push(`${road}: the page's peak through the change, ${peakBytes} bytes, passes the most held beside the land at a picture (${told.besideBytes} bytes, at ${told.besideAt}) with the heavier of the two levels' list (${told.heavierBytes} bytes): ${told.limitBytes} bytes${grainBytes > 0 ? `, and the grain of the count, ${grainBytes}` : ''}: more than one level's list was held between two pictures`);
  return faults;
}

/**
 * A ROAD THAT LEAVES THE LAND: A LORD'S VICTORY AND ITS CONTINUE (the lead's ruling of Dec 5, 2026, 9:52 AM MT:
 * "a lord's Victory is a second test AFTER T48"; of an earlier mail: "a let-go of a land's pictures hangs on
 * Defeat and Victory by name alone"). A lord's Victory offers no Next: Continue leaves the land for the World
 * map. The played check rides it and hands in `from` (the ride left: its `level`, the bytes it `heldBytes` in
 * all and those its land's own sheets, `landBytes`), `samples` (what the page held after each picture and
 * press, in their order), `peakBytes` and `grainBytes`, as for `changeFaults`.
 * THE FAULTS, by name: a picture at which the land's own sheets weigh more than the level's list (it is held
 * twice); the land's own sheets still held at the last picture read (the land is not let go: one let go a
 * picture late passes, the clause is the last picture's); and a peak that passes, by more than the grain, the
 * most held beside the land at a picture with the level's list (the list was held twice between two
 * pictures). WHAT IS NOT JUDGED IS NO PASS, as in `changeFaults`: no picture read, a ride that holds nothing
 * of its land, a list too light to tell a second one from the screens' own pictures.
 * With `landPeakBytes`, `landLeastBytes` and `landPeakAt` handed in (the land's own sheets read at every
 * texture made, as for `changeFaults`) the third clause is judged on them and the whole peak judges nothing.
 */
export function leaveFaults({ from, samples, peakBytes, grainBytes = 0, landPeakBytes, landLeastBytes, landPeakAt }) {
  const road = `from ${from.level} out of its land`;
  if (samples.length === 0) return [`${road}: no picture was read through it: nothing is judged`];
  if (!(from.landBytes > 0)) return [`${road}: the ride of ${from.level} holds nothing of its land: nothing is judged`];
  const told = changeTold({ from, to: from, samples, peakBytes });
  const faults = [];
  for (const s of samples) if (s.landBytes > from.landBytes) faults.push(`${road}: at ${s.at} the land's own sheets hold ${s.landBytes} bytes, more than the level's list (${from.landBytes}): the list is held twice`);
  const last = samples[samples.length - 1];
  if (last.landBytes > 0) faults.push(`${road}: at ${last.at}, the last picture read, the land's own sheets still hold ${last.landBytes} bytes: the land is not let go`);
  // The land's own sheets read at every texture made (see `changeFaults`): the clause itself.
  const shown = [from.landBytes, ...samples.map((s) => s.landBytes)];
  const reading = readingFaults(road, shown, landPeakBytes, landLeastBytes);
  if (reading !== null) {
    if (reading.length > 0) return [...faults, ...reading];
    if (landPeakBytes > from.landBytes && landPeakBytes > Math.max(...shown)) faults.push(`${road}: between two pictures (after ${landPeakAt ?? 'a picture that is not named'}) the land's own sheets held ${landPeakBytes} bytes, more than the level's list (${from.landBytes}): the list was held twice`);
    return faults;
  }
  const least = Math.min(besideOf(from), ...samples.filter((s) => s.landBytes <= from.landBytes).map(besideOf));
  if (from.landBytes <= told.besideBytes - least + grainBytes) faults.push(`${road}: the clause cannot tell a second list: the level's list weighs ${from.landBytes} bytes, and what is held beside the land differs by ${told.besideBytes - least} bytes across the pictures${grainBytes > 0 ? ` (the grain of the count, ${grainBytes})` : ''}: nothing is judged of the peak`);
  else if (peakBytes > told.limitBytes + grainBytes) faults.push(`${road}: the page's peak through it, ${peakBytes} bytes, passes the most held beside the land at a picture (${told.besideBytes} bytes, at ${told.besideAt}) with the level's list (${from.landBytes} bytes): ${told.limitBytes} bytes${grainBytes > 0 ? `, and the grain of the count, ${grainBytes}` : ''}: the list was held twice between two pictures`);
  return faults;
}

/**
 * The lord's levels of a land among those the table names: `levels` is the table (`levelsOf`) or null (none:
 * an empty list); `land` the land's code; `isLord(level)` the data's own word of a level (its last fight is a
 * lord's: bots/command.ts, `levelFactsOf`). In the table's order. A land whose lord's level the table does
 * not name gives an empty list: nothing of it is ridden, and the check says so.
 */
export function lordLevels(levels, land, isLord) {
  if (levels === null || levels === undefined) return [];
  return [...levels.keys()].filter((level) => level.startsWith(`${land}.`) && isLord(level));
}
