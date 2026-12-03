// The values no line of the plan gives (views.picks): a word laid by an order, each with its source written
// beside it in pipeline/picks.where.tsv and marked PICK. They are no settings: src/data/settings.json is the
// plan plus pipeline/OVERRIDES.tsv and nothing else. Each row names the words of the plan its value completes
// (several are parted by " || "); every one must stand on exactly one line of the named file of the plan, and
// the build stops by name when a line no longer reads so, so that a pick does not outlive the rule it serves.
// A name a setting or a value of the prose already bears is refused.
import { parseTsv } from './util.mjs';

export class PickError extends Error {}

const HEADER = 'name\tvalue\tplan_file\tplan_words\tsource';
const MARK = 'PICK: ';

/**
 * @param where { path, text } of pipeline/picks.where.tsv
 * @param plan a Map of the plan's files by their path ({ lines })
 * @param taken the names already given (settings, values of the prose)
 */
export function readPicks(where, plan, taken) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new PickError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  if (rows.length === 0) throw new PickError(`${where.path}: the file holds no row`);
  const order = [], values = {}, prov = {};
  for (const r of rows) {
    const at = `${where.path}:${r.line}`;
    const [name, value, planFile, planWords, source] = r.cells;
    if (r.cells.length !== header.length || r.cells.some((c) => !c)) throw new PickError(`${at}: a row needs ${header.join(', ')}`);
    if (!/^[a-z][a-z0-9_.]*$/.test(name)) throw new PickError(`${at}: "${name}" is no name`);
    if (name in values) throw new PickError(`${at}: the name ${name} stands on two rows`);
    if (taken.has(name)) throw new PickError(`${at}: the name ${name} is already a setting or a value of the prose`);
    if (!source.startsWith(MARK)) throw new PickError(`${at}: the source of ${name} must open "${MARK}"`);
    const files = [...plan.keys()].filter((k) => k.endsWith('/' + planFile));
    if (files.length !== 1) throw new PickError(`${at}: ${files.length} files of the plan are named ${planFile}`);
    const lines = plan.get(files[0]).lines;
    const served = planWords.split(' || ').map((words) => {
      const hits = [];
      lines.forEach((l, i) => { if (l.includes(words)) hits.push(i + 1); });
      if (hits.length !== 1) throw new PickError(`${at}: the words "${words}" that ${name} completes stand on ${hits.length} lines of ${files[0]}; one is needed`);
      return { file: files[0], line: hits[0], words };
    });
    order.push(name);
    values[name] = { value, source };
    prov[name] = { file: where.path, line: r.line, plan: served };
  }
  const first = prov[order[0]];
  return {
    value: { order, values },
    provenance: { file: first.file, line: first.line, how: `a word laid by an order, with its source beside it and marked PICK, by its row of ${where.path}; no line of the plan gives it; the words of the plan it completes are found on their one line each`, values: prov },
    counts: { picks: order.length },
  };
}
