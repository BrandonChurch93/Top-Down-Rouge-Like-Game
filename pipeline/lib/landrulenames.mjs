// The text key of the name of a land's rule, by land (views.landRuleNames): what fills the blank of the plan's
// string "Land rule: {rule}" on the Land view.
//
// The plan gives it in its table of blanks (game-plan/GAME-PLAN-text.md, the table whose first column is
// "Placeholder"): the row of the blank says what fills it, and one row says so by a run of keys of the text in
// code marks, the first key whole and the last by its end: "`<stem>_<letters><a>` to `_<letters><b>`". The
// letters and the number are a land's code in small letters (the codes of the lands are read from the data, the
// rosters' own). The view gives, for each land of the run, the key; a land of the data the run leaves out is
// told as without one.
//
// The row is found by what it says and not by the blank's name: it is the one row of the table whose cell gives
// a run of keys ending in codes of lands. No row that reads so, a second one, a run that goes down, a last key
// whose end is not the first's, a key the text does not hold, a code that is no land of the data, or a land
// whose number is not the one its code ends in stops the build by name. No name and no number is typed here and
// none is fallen back to.
export class LandRuleNameError extends Error {}

// A whole key in code marks, the word "to", and the end of the last key in code marks.
const RUN = /`([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)` to `_([a-z]+)(\d+)`/;
export const HOW = 'the row of the plan\'s table of blanks whose cell gives a run of keys of the text in code marks, "`<first key>` to `_<end of the last>`", the ends being codes of lands in small letters; each key between the two is made of the first key\'s stem and a land\'s code, and is a string of the text';

/**
 * @param {{name: string, file: string, line: number, filledFrom: string}[]} blanks the rows of the table of blanks, a blank each
 * @param {Record<string, string>} strings every string of the data, by its key
 * @param {(key: string) => ({file: string, line: number} | undefined)} whereOf the file and line of a key
 * @param {{code?: string, number: number}[]} lands the lands of the data, in the plan's order
 */
export function readLandRuleNames(blanks, strings, whereOf, lands) {
  for (const l of lands) if (!l.code) throw new LandRuleNameError(`view landRuleNames: the land number ${l.number} of the data has no code`);
  const letters = new Set(lands.map((l) => l.code.replace(/\d+$/, '').toLowerCase()));
  // The rows that give a run ending in a land's letters, a row once (two blanks may share a row).
  const rows = new Map();
  for (const b of blanks) {
    const m = RUN.exec(b.filledFrom ?? '');
    if (!m || !letters.has(m[2])) continue;
    const at = `${b.file}:${b.line}`;
    if (!rows.has(at)) rows.set(at, { file: b.file, line: b.line, names: [], m });
    rows.get(at).names.push(b.name);
  }
  if (rows.size === 0) throw new LandRuleNameError('view landRuleNames: no row of the table of blanks gives a run of keys ending in a land\'s code ("`<first key>` to `_<end of the last>`"); the name of a land\'s rule is read from one');
  if (rows.size !== 1) throw new LandRuleNameError(`view landRuleNames: ${rows.size} rows of the table of blanks give a run of keys ending in a land's code (${[...rows.keys()].join(', ')}); one is read`);
  const row = [...rows.values()][0], at = `${row.file}:${row.line}`;
  if (row.names.length !== 1) throw new LandRuleNameError(`${at}: the row names ${row.names.length} blanks (${row.names.join(', ')}); the run of keys is read for one`);
  const [run, firstKey, tail, lastText] = row.m, last = Number(lastText);
  const end = new RegExp(`^(.+)_${tail}(\\d+)$`).exec(firstKey);
  if (!end) throw new LandRuleNameError(`${at}: the first key \`${firstKey}\` of the run does not end as the last, \`_${tail}${lastText}\`, in "_${tail}" and a number`);
  const stem = end[1], first = Number(end[2]);
  if (!(first <= last)) throw new LandRuleNameError(`${at}: the run "${run}" runs from ${first} down to ${last}`);
  const byLand = {}, order = [], keys = {};
  for (let n = first; n <= last; n++) {
    const code = `${tail}${n}`.toUpperCase(), key = `${stem}_${tail}${n}`;
    const land = lands.find((l) => l.code === code);
    if (!land) throw new LandRuleNameError(`${at}: the run "${run}" names ${code}, and the plan holds no land ${code}`);
    if (land.number !== n) throw new LandRuleNameError(`${at}: the run "${run}" names ${code} as the land ${n}, and ${code} is the land number ${land.number} of the data`);
    if (!Object.hasOwn(strings, key)) throw new LandRuleNameError(`${at}: the run "${run}" names \`${key}\`, and the text holds no string ${key}`);
    const where = whereOf(key);
    if (!where) throw new LandRuleNameError(`${at}: the string ${key} has no file and line in the record of the text`);
    byLand[code] = { land: code, number: n, key };
    keys[code] = { file: where.file, line: where.line };
    order.push(code);
  }
  const without = lands.map((l) => l.code).filter((c) => !Object.hasOwn(byLand, c));
  return {
    value: { blank: row.names[0], run, order, byLand, without },
    provenance: { file: row.file, line: row.line, how: HOW, words: run, keys },
    counts: { lands: order.length, without: without.length },
  };
}
