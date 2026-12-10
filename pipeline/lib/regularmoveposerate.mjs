// The poses a second of a regular's walk, by its gait: the plan's `regular_move_pose_rate_per_s`
// (views.regularMovePoseRate). The plan gives the name in code marks in one cell of its table of clips
// (game-plan/ENEMIES-behaviours.md, the row Move: "`regular_move_pose_rate_per_s` <n> frames/s <gait>, <n> <gait>,
// ... ."), a rate a gait, and no row of a settings table holds it. The bodies read the cell by a pattern of their
// own (row O1448 of the map); here the four have a name of the data.
// pipeline/regular-move-pose-rate.where.tsv names the value and the plan file. No number and no gait is typed
// here or there: the gaits are the words the cell writes after its rates. The build stops by name when the name
// stands on no line or on more than one, when the line is no row of a table, when the cell no longer reads as the
// name, a rate with its unit and a gait, then a rate and a gait each, to a full stop; when the unit is none a
// second; when a gait stands twice or a rate is not above 0.
import { parseTsv } from './util.mjs';

export class RegularMovePoseRateError extends Error {}

const HEADER = 'name\tfile\twhy';
const NUM = '\\d+(?:\\.\\d+)?';
const GAIT = '[A-Z][a-z]+';
// the name says "a second" by its end, the cell by the end of its unit
const NAME_END = '_per_s', UNIT_END = '/s';

/**
 * @param where { path, text } of pipeline/regular-move-pose-rate.where.tsv
 * @param planDir the folder of the plan's files
 * @param linesOf the lines of a file of the plan, by its path (undefined for a file the plan does not hold)
 */
export function readRegularMovePoseRate(where, planDir, linesOf) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new RegularMovePoseRateError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  if (rows.length !== 1) throw new RegularMovePoseRateError(`${where.path}: ${rows.length} rows; one is needed`);
  const r = rows[0];
  if (r.cells.length !== header.length || r.cells.some((c) => !c)) throw new RegularMovePoseRateError(`${where.path}:${r.line}: a row needs ${header.join(', ')}`);
  const [name, fileName] = r.cells, file = `${planDir}/${fileName}`;
  if (!name.endsWith(NAME_END)) throw new RegularMovePoseRateError(`${where.path}:${r.line}: the name ${name} does not end with ${NAME_END}`);
  const lines = linesOf(file);
  if (!lines) throw new RegularMovePoseRateError(`${where.path}:${r.line}: the plan holds no file ${file}`);
  const marked = '`' + name + '`';
  const hits = lines.map((l, i) => ({ l, line: i + 1 })).filter((h) => h.l.includes(marked));
  if (hits.length !== 1) throw new RegularMovePoseRateError(`${file}: ${marked} stands on ${hits.length} lines; one is needed`);
  const { l, line } = hits[0];
  if (!l.startsWith('|')) throw new RegularMovePoseRateError(`${file} line ${line}: the line of ${marked} is no row of a table`);
  const cells = l.split('|').slice(1, -1).map((c) => c.trim());
  const at = cells.findIndex((c) => c.includes(marked));
  // the heading of the cell's column: the row above the rule of the table
  let top = line - 1;
  while (top > 0 && lines[top - 1].startsWith('|')) top--;
  const headings = (lines[top] ?? '').split('|').slice(1, -1).map((c) => c.trim());
  if (!/^\|(?:\s*:?-+:?\s*\|)+\s*$/.test(lines[top + 1] ?? '') || headings.length !== cells.length || at < 1) throw new RegularMovePoseRateError(`${file} line ${line}: the row of ${marked} stands under no heading of a table with as many cells, or the name is in the row's first cell`);
  const m = new RegExp(marked + ` (${NUM}) ([a-z]+${UNIT_END.replace('/', '\\/')}) (${GAIT})((?:, ${NUM} ${GAIT})*)\\.`).exec(cells[at]);
  if (!m) throw new RegularMovePoseRateError(`${file} line ${line}: the cell no longer reads "${marked} <rate> <unit>${UNIT_END} <gait>, <rate> <gait>, ... ."`);
  const pairs = [[m[1], m[3]], ...[...m[4].matchAll(new RegExp(`, (${NUM}) (${GAIT})`, 'g'))].map((p) => [p[1], p[2]])];
  if (pairs.length < 2) throw new RegularMovePoseRateError(`${file} line ${line}: ${marked} names ${pairs.length} gait; two or more are needed`);
  const perS = {}, order = [];
  for (const [raw, gait] of pairs) {
    if (Object.hasOwn(perS, gait)) throw new RegularMovePoseRateError(`${file} line ${line}: the gait ${gait} stands twice under ${marked}`);
    const rate = Number(raw);
    if (!Number.isFinite(rate) || rate <= 0) throw new RegularMovePoseRateError(`${file} line ${line}: the rate "${raw}" of the gait ${gait} is not above 0`);
    perS[gait] = rate; order.push(gait);
  }
  // name: the plan's own name in code marks. It is no setting of the data (no row of a settings table holds it), so
  // the view does not call it one.
  const value = { name, unit: m[2], row: cells[0], column: headings[at], order, perS };
  const provenance = {
    file, line, where: where.path, row: cells[0], column: headings[at], words: m[0],
    how: `the cell of the row "${cells[0]}" under the heading "${headings[at]}": the name in code marks, then a rate with its unit and a gait, then a rate and a gait each, to the full stop; the gaits are the cell's own words`,
  };
  return { value, provenance, counts: { gaits: order.length } };
}
