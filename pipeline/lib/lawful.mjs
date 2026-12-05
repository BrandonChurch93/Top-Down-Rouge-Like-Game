// pipeline/LAWFUL.tsv: the values a setting may not take, by a ruling. One line a setting: its name, the rule
// ("above <n>", "at least <n>", "under <n>", "at most <n>" or, for a count, "a whole number at least <n>"), why, who ruled it and the date. The build, and so
// "npm run data" and "npm run data:check", stops by name when a setting of a line holds a value its rule
// refuses, whether the plan gives that value or a line of pipeline/OVERRIDES.tsv lays it. A line also stops the
// build when its setting is gone from the data or holds no number. Every number of a list is held to the rule.
// The table holds no value of the game: the data's value stays the plan's (or the override's); the line only
// says what the data must never carry, and the ruling that says so.
import { parseTsv } from './util.mjs';

export const LAWFUL_HEADER = ['setting', 'rule', 'why', 'ruled_by', 'date'];

export class LawfulError extends Error {}

/** The words of a rule and what each asks of a value v against the rule's number n. */
export const LAWFUL_RULES = {
  above: (v, n) => v > n,
  'at least': (v, n) => v >= n,
  under: (v, n) => v < n,
  'at most': (v, n) => v <= n,
  // a count (a loop's bound): no part of a thing is counted
  'a whole number at least': (v, n) => Number.isInteger(v) && v >= n,
};
const RULE = new RegExp(`^(${Object.keys(LAWFUL_RULES).join('|')}) (-?\\d+(?:\\.\\d+)?)$`);

/** A rule's words in parts ({ word, bound }), or null when they are no rule. */
export function readRule(rule) {
  const m = RULE.exec(rule);
  return m ? { word: m[1], bound: Number(m[2]) } : null;
}

export function readLawful(text, fileName = 'pipeline/LAWFUL.tsv') {
  const { header, rows } = parseTsv(text);
  if (header.join('\t') !== LAWFUL_HEADER.join('\t')) throw new LawfulError(`${fileName}: the header must be exactly: ${LAWFUL_HEADER.join(' <tab> ')}`);
  const seen = new Set();
  return rows.map(({ line, cells }) => {
    if (cells.length !== LAWFUL_HEADER.length) throw new LawfulError(`${fileName}:${line}: ${cells.length} columns, ${LAWFUL_HEADER.length} wanted`);
    const o = Object.fromEntries(LAWFUL_HEADER.map((h, i) => [h, cells[i]]));
    for (const h of LAWFUL_HEADER) if (o[h] === '') throw new LawfulError(`${fileName}:${line}: the column ${h} is empty`);
    const m = RULE.exec(o.rule);
    if (!m) throw new LawfulError(`${fileName}:${line}: the rule "${o.rule}" is none of ${Object.keys(LAWFUL_RULES).map((w) => `"${w} <n>"`).join(', ')}`);
    const key = `${o.setting}\t${m[1]}`;
    if (seen.has(key)) throw new LawfulError(`${fileName}:${line}: the setting ${o.setting} has two lines with the rule "${m[1]}"`);
    seen.add(key);
    return { ...o, word: m[1], bound: Number(m[2]), tsvLine: line };
  });
}

/**
 * Holds the settings as they stand after the overrides to the lines of the table. Throws a LawfulError that
 * names the setting, its value, where the value comes from, the rule and the ruling.
 * @returns the number of lines held
 */
export function checkLawful(settings, provenance, rows, fileName = 'pipeline/LAWFUL.tsv', overridesName = 'pipeline/OVERRIDES.tsv') {
  for (const r of rows) {
    const at = `${fileName}:${r.tsvLine}`;
    const s = settings[r.setting], p = provenance[r.setting];
    if (!s || !p) throw new LawfulError(`${at}: the setting ${r.setting} is gone from the data (no setting of that name is read from the plan)`);
    const values = s.kind === 'number' && typeof s.value === 'number' ? [s.value]
      : s.kind === 'list' && s.of === 'number' && Array.isArray(s.value) && s.value.every((v) => typeof v === 'number') ? s.value : null;
    if (!values || !values.length || !s.parsed) throw new LawfulError(`${at}: the setting ${r.setting} holds no number (kind ${s.kind}); the rule "${r.rule}" is of a number or of a list of numbers`);
    const bad = values.filter((v) => !Number.isFinite(v) || !LAWFUL_RULES[r.word](v, r.bound));
    if (bad.length) {
      const from = p.overridden ? `laid by ${overridesName}:${p.overridden.overridesLine} over the plan's ${p.overridden.plan_value}, ${p.file}:${p.line}` : `${p.file}:${p.line}`;
      throw new LawfulError(`${at}: ${r.setting} = ${JSON.stringify(s.value)} is not lawful (${from}): it must be ${r.rule}. ${r.why} (${r.ruled_by}, ${r.date})`);
    }
  }
  return rows.length;
}
