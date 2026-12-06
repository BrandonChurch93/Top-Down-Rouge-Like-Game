// The values no line of the plan gives (views.picks): a word laid by an order, each with its source written
// beside it in pipeline/picks.where.tsv and marked PICK. They are no settings: src/data/settings.json is the
// plan plus pipeline/OVERRIDES.tsv and nothing else. Each row names the words of the plan its value completes
// (several are parted by " || "); every one must stand on exactly one line of the named file of the plan, and
// the build stops by name when a line no longer reads so, so that a pick does not outlive the rule it serves.
// A name a setting or a value of the prose already bears is refused.
// A pick may be a number the plan lends: its value cell then is no figure but the read "=plan value of <a
// setting's name>", and the value is the plan's own number of that setting, as it stood before any row of
// pipeline/OVERRIDES.tsv (the record's plan_value where a row changed it, the setting's own figures where none
// did). The row's words must stand on that setting's own line of the plan, so that the row names the line it
// reads. The pick then holds the plan's figures as its value, the number, its unit and the setting's name.
// A pick may be a colour the plan names in words and gives no figures ("warm bone"): its name then ends as the
// plan's colour settings end (_rgb) and its value is a colour as the plan writes one, # and six figures of
// sixteen in capitals; a name that ends so with another value stops the build.
// A pick may be a number laid by an order (the lead's word of Dec 6, 2026, 1:07 PM MT: "a named measure ... a
// pick for the look"): no line of the plan gives it and the plan lends none, so its figures stand in the row's own
// value cell, one plain number above 0 (figures, or figures, a full stop and figures; no sign, no unit). The pick
// then holds the figures as its value and the number beside them. A value cell that holds a figure and is none of
// a plain number, a colour under a colour's name and a read stops the build by name, so that no figure with a
// letter beside it passes as a word.
// A number laid by an order may be a measure in a unit of the plan (the lead's ruling to the giants' painter of
// Dec 6, 2026, 3:56 PM MT: "you measure it on your cut picture at the game size ... and ask the data builder for the
// one row with that figure; the rules read the row"): its name then ends as the plan's settings in that unit end,
// with the unit's capital letter (_L), which a name may bear at its end and nowhere else. The value cell stays one
// plain number, and the unit is said by the name alone.
import { parseTsv } from './util.mjs';

export class PickError extends Error {}

const HEADER = 'name\tvalue\tplan_file\tplan_words\tsource';
const MARK = 'PICK: ';
const READ = '=plan value of ';
const COLOUR_NAME = /_rgb$/, COLOUR = /^#[0-9A-F]{6}$/;
const PLAIN = /^\d+(?:\.\d+)?$/;
// a name as the plan writes a setting's: small letters, figures, _ and full stops, and at its end the capital letter of a unit where it has one (_L)
const NAME = /^[a-z][a-z0-9_.]*(?:_[A-Z]+)?$/;

/**
 * @param where { path, text } of pipeline/picks.where.tsv
 * @param plan a Map of the plan's files by their path ({ lines })
 * @param taken the names already given (settings, values of the prose)
 * @param record { settings, provenance } the settings as made (the plan plus the overrides) and their provenance, for a pick that reads the plan's value of one
 */
export function readPicks(where, plan, taken, record = { settings: {}, provenance: {} }) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new PickError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  if (rows.length === 0) throw new PickError(`${where.path}: the file holds no row`);
  const order = [], values = {}, prov = {};
  for (const r of rows) {
    const at = `${where.path}:${r.line}`;
    const [name, value, planFile, planWords, source] = r.cells;
    if (r.cells.length !== header.length || r.cells.some((c) => !c)) throw new PickError(`${at}: a row needs ${header.join(', ')}`);
    if (!NAME.test(name)) throw new PickError(`${at}: "${name}" is no name`);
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
    if (COLOUR_NAME.test(name) && !COLOUR.test(value)) throw new PickError(`${at}: ${name} is named as a colour and "${value}" is no colour as the plan writes one (# and six figures of sixteen, in capitals)`);
    if (!value.startsWith('=')) {
      const colour = COLOUR_NAME.test(name);
      if (!colour && /\d/.test(value) && !PLAIN.test(value)) throw new PickError(`${at}: the value "${value}" of ${name} holds a figure and is no one plain number (figures, or figures, a full stop and figures; no sign and no unit)`);
      if (!colour && PLAIN.test(value)) {
        // A number laid by an order: the figures of the row's own value cell.
        const number = Number(value);
        if (!(number > 0)) throw new PickError(`${at}: the number ${value} of ${name} is not above 0`);
        values[name] = { value, source, number, unit: null };
        prov[name] = { file: where.path, line: r.line, plan: served, laid: { how: `a number laid by an order: the figures of the row's own value cell; no line of the plan gives it and the plan lends none` } };
        continue;
      }
      values[name] = { value, source };
      prov[name] = { file: where.path, line: r.line, plan: served };
      continue;
    }
    // A number the plan lends: the plan's own value of a setting, before any row of the overrides.
    if (!value.startsWith(READ) || value.length === READ.length) throw new PickError(`${at}: the value of ${name} opens "=" and is no read known here ("${READ}<a setting's name>")`);
    const of = value.slice(READ.length);
    const s = record.settings[of], p = record.provenance[of];
    if (!s || !p) throw new PickError(`${at}: ${name} reads the plan's value of ${of}, and the settings hold no ${of}`);
    if (s.kind !== 'number') throw new PickError(`${at}: ${name} reads the plan's value of ${of}, and ${of} is no number (${s.kind})`);
    if (p.overridden && typeof p.overridden.plan_value !== 'string') throw new PickError(`${at}: ${name} reads the plan's value of ${of}, and the record of its override holds no plan_value`);
    const raw = p.overridden ? p.overridden.plan_value : s.raw;
    if (typeof raw !== 'string' || !/^-?\d+(?:\.\d+)?$/.test(raw)) throw new PickError(`${at}: the plan's value of ${of} ("${raw}") is not one plain number`);
    if (!served.some((x) => x.file === p.file && x.line === p.line)) throw new PickError(`${at}: none of the words ${name} names stands on the line of ${of} (${p.file} line ${p.line})`);
    values[name] = { value: raw, source, number: Number(raw), unit: s.unit ?? null, planValueOf: of };
    prov[name] = { file: where.path, line: r.line, plan: served, read: { how: `the plan's own value of the setting ${of}, as its line of the plan gives it before any row of pipeline/OVERRIDES.tsv (${p.overridden ? `a row changes the setting; the record of that row keeps the plan's value` : 'no row changes the setting today'})`, setting: of, file: p.file, line: p.line, overridden: Boolean(p.overridden) } };
  }
  const first = prov[order[0]];
  return {
    value: { order, values },
    provenance: { file: first.file, line: first.line, how: `a word laid by an order, with its source beside it and marked PICK, by its row of ${where.path}; no line of the plan gives it; the words of the plan it completes are found on their one line each`, values: prov },
    counts: { picks: order.length },
  };
}
