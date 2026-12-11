// The sizes the names of a Level up hand may take (views.handNames; the keeper's row O2754, the lead's order of
// Dec 10, 2026, 12:51 PM MT): the rungs of the ladder by which the names of a hand step down together, the step
// they go down by after the last rung, the size they stop at, and the air a name keeps under its tags.
//
// Two files of the planning record say it, and both are read as text and never run:
//   the rule       research/round7/compose/look/level_up/RULES.md, point 13 (a) (the lead, Dec 2, 2026, 7:17 AM
//                  MT), and the known item of that file that says it again: "every name of that hand steps down its ladder together (`name_l` to `name`) ...; where
//                  no rung is left, the names go down together two points at a time, to the size of the card's
//                  own words and no further", and "at least a quarter of the size the name's rung has at Text
//                  size 100%";
//   the type scale research/round7/compose/dk/shapes.py: the line `NAMES = (...)` (the shapes, in the order of a
//                  row's cells), the rows of `_TYPE = {` (a role and its size in each shape at Text size 100%:
//                  points, on the computer pixels, as that file says) and the line `FIXED = (...)` (the roles
//                  that do not grow with the Text size).
// pipeline/hand-names.where.tsv names, a row a part, the file and the words that are read there, with a mark
// where the read thing stands: <role> for a role's name, <count> for a count in a word, <share> for a share in a
// word. The where file holds no number, and no role's name: the two rungs are the rule's own, and the floor's
// role is the one row of the type scale whose own comment opens with the words of the row.
// A count and a share stand in the rule as English words (two; a quarter): the words of a count and of a share
// are read by the two lists below, which name no thing of the game.
// Stops, each by name: a header that is another; a part that is missing, unknown or stands twice; a row with a
// number or without its mark; words that stand in no line of the rule's file, or in lines that read otherwise; a role the type scale holds in no
// row or in two; a row of the scale that is not one whole number a shape; a rung smaller than the one after it
// or under the floor; a step that is no whole number above nought; a share that is none.
import { parseTsv } from './util.mjs';

export class HandNameError extends Error {}

export const WHERE_HEADER = 'part\tplan_file\treads\twhy';
export const PARTS = ['rungs', 'step', 'air', 'floor'];
const MARK = { rungs: '<role>', step: '<count>', air: '<share>' };
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const SHARE_WORDS = { half: 2, third: 3, quarter: 4, fifth: 5, sixth: 6, eighth: 8, tenth: 10 };
const ROLE = '`([a-z][a-z0-9_]*)`';
const WORD = '([a-z]+)';
const SHAPES = /^NAMES = \(([^()]*)\)\s*(?:#.*)?$/;
const FIXED = /^FIXED = \(([^()]*)\)\s*(?:#.*)?$/;
const SCALE_OPENS = /^_TYPE = \{\s*(?:#.*)?$/;
const SCALE_CLOSES = /^\}\s*(?:#.*)?$/;
const SCALE_ROW = /^\s*'([a-z][a-z0-9_]*)':\s*\(([^()]*)\),?\s*(?:#\s*(.*))?$/;
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The lines of a file with their numbers, a line's end of the other kind taken off. */
const linesOf = (text) => text.split('\n').map((l, i) => ({ n: i + 1, text: l.replace(/\r$/, '') }));

/** The words of a where row as a pattern: every word as it stands, the read thing at each mark. */
function patternOf(words, mark, read, times, at) {
  const parts = words.split(mark);
  if (parts.length !== times + 1) throw new HandNameError(`${at}: the words "${words}" must hold ${mark} ${times === 1 ? 'once' : `${times} times`}, where the read thing stands`);
  return new RegExp(parts.map(escape).join(read));
}

/** The one line of a file that the pattern reads. */
function oneLine(file, lines, re, what, at) {
  const hits = lines.map((l) => ({ line: l.n, text: l.text, m: re.exec(l.text) })).filter((h) => h.m);
  if (hits.length !== 1) throw new HandNameError(`${at}: ${hits.length} lines of ${file} read "${what}"${hits.length ? ` (lines ${hits.map((h) => h.line).join(', ')})` : ''}; one is needed`);
  return hits[0];
}

/** The lines of a file that the pattern reads: one at least, and every one reads the same thing (a rule and the known item that repeats it). */
function sameLines(file, lines, re, what, at) {
  const hits = lines.map((l) => ({ line: l.n, m: re.exec(l.text) })).filter((h) => h.m);
  if (!hits.length) throw new HandNameError(`${at}: no line of ${file} reads "${what}"`);
  const read = (h) => h.m.slice(1).join(' to ');
  const other = hits.find((h) => read(h) !== read(hits[0]));
  if (other) throw new HandNameError(`${at}: ${file}:${hits[0].line} reads "${read(hits[0])}" and ${file}:${other.line} reads "${read(other)}" where the words are "${what}"; the lines of the file differ`);
  return { line: hits[0].line, m: hits[0].m, also: hits.slice(1).map((h) => h.line) };
}

/** The names in single marks of a line `X = ('a', 'b', ...)`. */
function namesOf(file, hit, what) {
  const names = hit.m[1].split(',').map((w) => w.trim()).filter((w, i, all) => !(w === '' && i === all.length - 1)).map((w) => {
    const m = /^'([a-z][a-z0-9_]*)'$/.exec(w);
    if (!m) throw new HandNameError(`${file}:${hit.line}: "${w}" of ${what} is no name in single marks`);
    return m[1];
  });
  if (!names.length) throw new HandNameError(`${file}:${hit.line}: ${what} holds no name`);
  const twice = names.find((w, i) => names.indexOf(w) !== i);
  if (twice) throw new HandNameError(`${file}:${hit.line}: ${what} holds ${twice} twice`);
  return names;
}

/** The type scale of the file: its shapes, its rows by role (sizes, line, comment) and the roles that do not grow. */
function scaleOf(file, text) {
  const lines = linesOf(text), at = file;
  const shapesAt = oneLine(file, lines, SHAPES, 'NAMES = (...)', at);
  const shapes = namesOf(file, shapesAt, 'NAMES');
  const fixedAt = oneLine(file, lines, FIXED, 'FIXED = (...)', at);
  const fixed = namesOf(file, fixedAt, 'FIXED');
  const opens = oneLine(file, lines, SCALE_OPENS, '_TYPE = {', at);
  const closes = lines.find((l) => l.n > opens.line && SCALE_CLOSES.test(l.text));
  if (!closes) throw new HandNameError(`${file}:${opens.line}: the table _TYPE is not closed by a line "}"`);
  const rows = new Map();
  for (const l of lines.slice(opens.line, closes.n - 1)) {
    const m = SCALE_ROW.exec(l.text);
    if (!m) continue;
    if (rows.has(m[1])) throw new HandNameError(`${file}:${l.n}: the role ${m[1]} stands twice in _TYPE (line ${rows.get(m[1]).line} holds it already)`);
    rows.set(m[1], { line: l.n, cells: m[2].split(',').map((c) => c.trim()), comment: m[3] ?? '', raw: l.text });
  }
  if (!rows.size) throw new HandNameError(`${file}:${opens.line}: the table _TYPE holds no row that reads as a role and its sizes`);
  return { shapes, shapesLine: shapesAt.line, fixed, fixedLine: fixedAt.line, rows, opens: opens.line, closes: closes.n };
}

/** The sizes of a role: one whole number a shape, above nought. */
function sizesOf(file, scale, role, at) {
  const row = scale.rows.get(role);
  if (!row) throw new HandNameError(`${at}: the type scale of ${file} (lines ${scale.opens} to ${scale.closes}) holds no row of the role ${role}`);
  if (row.cells.length !== scale.shapes.length || row.cells.some((c) => !/^[1-9]\d*$/.test(c))) throw new HandNameError(`${file}:${row.line}: the row of ${role} is not one whole number for each of the ${scale.shapes.length} shapes (${row.cells.join(', ')})`);
  return { row, sizes: row.cells.map(Number) };
}

/**
 * @param {(relPath: string) => string} readFile reads a file of the planning record (a fault if it cannot be read)
 * @param {{path: string, text: string}} where pipeline/hand-names.where.tsv
 */
export function readHandNames(readFile, where) {
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== WHERE_HEADER) throw new HandNameError(`${where.path}: the header must be ${WHERE_HEADER.split('\t').join(', ')}`);
  const rows = {};
  for (const r of tsv.rows) {
    const [part, file, reads, why] = r.cells, at = `${where.path} line ${r.line}`;
    if (r.cells.length !== WHERE_HEADER.split('\t').length || r.cells.some((c) => !c)) throw new HandNameError(`${at}: four columns are needed`);
    if (!PARTS.includes(part)) throw new HandNameError(`${at}: "${part}" is no part of the names' sizes (the parts: ${PARTS.join(', ')})`);
    if (Object.hasOwn(rows, part)) throw new HandNameError(`${at}: the part ${part} stands twice`);
    if (/\d/.test([part, reads].join(' '))) throw new HandNameError(`${at}: the row holds a number; a value is never written here`);
    rows[part] = { file, reads, why, at, line: r.line };
  }
  const missing = PARTS.filter((p) => !Object.hasOwn(rows, p));
  if (missing.length) throw new HandNameError(`${where.path}: no row of the part${missing.length === 1 ? '' : 's'} ${missing.join(', ')}`);
  const texts = new Map();
  const read = (file) => { if (!texts.has(file)) texts.set(file, readFile(file)); return texts.get(file); };

  // The rule: the two rungs, the step and the air, each the one line of its file that reads the row's words.
  const rungsAt = sameLines(rows.rungs.file, linesOf(read(rows.rungs.file)), patternOf(rows.rungs.reads, MARK.rungs, ROLE, 2, rows.rungs.at), rows.rungs.reads, rows.rungs.at);
  const rungRoles = [rungsAt.m[1], rungsAt.m[2]];
  if (rungRoles[0] === rungRoles[1]) throw new HandNameError(`${rows.rungs.file}:${rungsAt.line}: the ladder names the role ${rungRoles[0]} twice`);
  const stepAt = sameLines(rows.step.file, linesOf(read(rows.step.file)), patternOf(rows.step.reads, MARK.step, WORD, 1, rows.step.at), rows.step.reads, rows.step.at);
  const step = COUNT_WORDS.indexOf(stepAt.m[1]);
  if (step < 1) throw new HandNameError(`${rows.step.file}:${stepAt.line}: "${stepAt.m[1]}" is no count above nought in a word (${COUNT_WORDS.slice(1).join(', ')}), so the names have no step`);
  const airAt = sameLines(rows.air.file, linesOf(read(rows.air.file)), patternOf(rows.air.reads, MARK.air, WORD, 1, rows.air.at), rows.air.reads, rows.air.at);
  if (!Object.hasOwn(SHARE_WORDS, airAt.m[1])) throw new HandNameError(`${rows.air.file}:${airAt.line}: "${airAt.m[1]}" is no share in a word (${Object.keys(SHARE_WORDS).join(', ')}), so a name has no air to keep`);
  const airParts = SHARE_WORDS[airAt.m[1]];

  // The type scale: the shapes, the rungs' rows, and the floor's row by its own comment.
  const scaleFile = rows.floor.file;
  const scale = scaleOf(scaleFile, read(scaleFile));
  const floorRows = [...scale.rows].filter(([, row]) => row.comment.startsWith(rows.floor.reads));
  if (floorRows.length !== 1) throw new HandNameError(`${rows.floor.at}: ${floorRows.length} rows of the type scale of ${scaleFile} open their comment with "${rows.floor.reads}"${floorRows.length ? ` (${floorRows.map(([role]) => role).join(', ')})` : ''}; one is needed`);
  const floorRole = floorRows[0][0];
  if (rungRoles.includes(floorRole)) throw new HandNameError(`${rows.floor.at}: the floor's role ${floorRole} is a rung of the ladder`);
  const rungs = rungRoles.map((role) => sizesOf(scaleFile, scale, role, `${rows.rungs.file}:${rungsAt.line}`));
  const floor = sizesOf(scaleFile, scale, floorRole, rows.floor.at);
  const shapes = {};
  scale.shapes.forEach((shape, i) => {
    const mine = rungs.map((r) => r.sizes[i]), least = floor.sizes[i];
    for (let k = 0; k < mine.length; k++) {
      if (k > 0 && mine[k] > mine[k - 1]) throw new HandNameError(`${scaleFile}:${rungs[k].row.line}: on ${shape} the rung ${rungRoles[k]} (${mine[k]}) is larger than the rung before it, ${rungRoles[k - 1]} (${mine[k - 1]}); a ladder steps down`);
      if (mine[k] < least) throw new HandNameError(`${scaleFile}:${rungs[k].row.line}: on ${shape} the rung ${rungRoles[k]} (${mine[k]}) is under the floor ${floorRole} (${least}); a name goes no further down than the floor`);
    }
    // Every size a name of the hand may take, largest first: the rungs, then a step at a time, the floor last.
    const ladder = mine.filter((s, k) => k === 0 || s !== mine[k - 1]);
    for (let s = ladder[ladder.length - 1] - step; s > least; s -= step) ladder.push(s);
    if (ladder[ladder.length - 1] !== least) ladder.push(least);
    shapes[shape] = { rungs: mine, floor: least, ladder };
  });
  const scales = Object.fromEntries([...rungRoles, floorRole].map((role) => [role, !scale.fixed.includes(role)]));
  const files = [...new Set([rows.rungs.file, rows.step.file, rows.air.file, scaleFile])];
  return {
    value: {
      order: scale.shapes,
      roles: { rungs: rungRoles, floor: floorRole },
      scales,
      step,
      air: { parts: airParts, share: 1 / airParts, raw: airAt.m[1] },
      shapes,
    },
    provenance: {
      file: rows.rungs.file, line: rungsAt.line, where: where.path,
      how: `each part by its row of ${where.path}: the two rungs are the roles the rule names in code marks where a line reads "${rows.rungs.reads}"; the step is the count in a word where a line reads "${rows.step.reads}"; the air is the share in a word where a line reads "${rows.air.reads}", of the size the name's rung has at Text size 100%; the floor is the one role of the type scale whose own comment opens with "${rows.floor.reads}". A size is the cell of its role's row of the table _TYPE of ${scaleFile} in the place its shape has in the line NAMES, at Text size 100%, in the unit of that file (points; on the computer pixels); every line of the rule's file that reads a row's words reads the same (alsoLines); a role grows with the Text size unless the line FIXED names it. The ladder of a shape is its rungs, a size once, then a step at a time, the floor last.`,
      parts: {
        rungs: { file: rows.rungs.file, line: rungsAt.line, alsoLines: rungsAt.also, where: rows.rungs.line },
        step: { file: rows.step.file, line: stepAt.line, alsoLines: stepAt.also, where: rows.step.line, raw: stepAt.m[1] },
        air: { file: rows.air.file, line: airAt.line, alsoLines: airAt.also, where: rows.air.line, raw: airAt.m[1] },
        floor: { file: scaleFile, line: floor.row.line, where: rows.floor.line, raw: floor.row.comment },
      },
      roles: Object.fromEntries([...rungRoles.map((role, k) => [role, rungs[k].row]), [floorRole, floor.row]].map(([role, row]) => [role, { file: scaleFile, line: row.line, raw: row.raw }])),
      shapes: { file: scaleFile, line: scale.shapesLine },
      fixed: { file: scaleFile, line: scale.fixedLine },
    },
    files,
  };
}
