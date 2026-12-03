// The lords' shared numbers that the plan writes in its sentences and gives no setting of their own, in a view
// of their own (views.lordRules), each from the plan's own line of game-plan/ENEMIES-lords.md:
//   gateShares   "`lord_three_phase_gate_first_share` = two thirds and `lord_three_phase_gate_second_share` =
//                one third of maximum health remaining": the plan's two names, each a fraction in words;
//   gateKeys_s   "Use the three per-gate keys below at 0.00, 0.85 and 1.70 s";
//   deathKeys_s  "play its six death keys at 0.00, ... and 2.50 s in `lord_death_s`";
//   baseRest     "the exact evenly stepped base rest: 0.65 s less 0.25 s multiplied by the fraction of the seven
//                steps between the Keep and the present land", land by land, beside the table's shown column.
// No number is typed here: a sentence that no longer reads so stops the build by name, a list that is not as
// long as its count word says does, and so does an exact rest that does not round to the table's cell.
import { NUMBER_WORDS } from './views.mjs';

export class LordRuleError extends Error {}

const NUM = '\\d+(?:\\.\\d+)?';
const LIST = `(${NUM}(?:, ${NUM})*) and (${NUM}) s`;
// the fraction words of the plan: "<count> third(s)"
const PARTS = { third: 3, thirds: 3 };
const one = (lines, re, file, what) => {
  const hits = [];
  lines.forEach((l, i) => { const m = re.exec(l); if (m) hits.push({ line: i + 1, m }); });
  if (hits.length !== 1) throw new LordRuleError(`view lordRules: ${hits.length} lines of ${file} read "${what}"; one is needed`);
  return hits[0];
};
const count = (word, at) => { if (!Number.isInteger(NUMBER_WORDS[word])) throw new LordRuleError(`${at}: "${word}" is no count word`); return NUMBER_WORDS[word]; };
const list = (m, a, b) => [...m[a].split(', '), m[b]].map(Number);

/**
 * @param {{file: string, lines: string[]}} lords the lords' file
 * @param {{tables: any[]}} lordsMd the same file's tables as the build parsed them (line, header, rows)
 * @param {number} landCount
 * @param {Record<string, any>} settings
 */
export function readLordRules(lords, tablesOf, landCount, settings) {
  const { file, lines } = lords;
  const value = {}, provenance = {};

  // the two gates
  {
    const h = one(lines, /`(lord_three_phase_gate_first_share)` = (\w+) (thirds?) and `(lord_three_phase_gate_second_share)` = (\w+) (thirds?) of maximum health remaining/, file, '`..._first_share` = <fraction> and `..._second_share` = <fraction> of maximum health remaining');
    const at = `${file}:${h.line}`, shares = {}, order = [];
    for (const [name, n, part] of [[h.m[1], h.m[2], h.m[3]], [h.m[4], h.m[5], h.m[6]]]) {
      if (Object.hasOwn(settings, name)) throw new LordRuleError(`${at}: ${name} is a setting already; the view must read the setting`);
      const numerator = count(n, at), denominator = PARTS[part];
      if (numerator >= denominator) throw new LordRuleError(`${at}: ${name} = ${n} ${part} is no share of the whole`);
      shares[name] = { name, words: `${n} ${part}`, numerator, denominator, value: numerator / denominator };
      order.push(name);
    }
    if (!(shares[order[0]].value > shares[order[1]].value)) throw new LordRuleError(`${at}: the first gate does not stand above the second`);
    value.gateShares = { order, shares };
    provenance.gateShares = { file, line: h.line, how: 'the plan\'s two names in code marks, each "= <count word> third(s)": numerator and denominator are the words\', value is the one over the other' };
  }
  // the keys of a gate and of the death
  for (const [key, re, what, setting] of [
    ['gateKeys_s', new RegExp(`Use the (\\w+) per-gate keys below at ${LIST}`), 'Use the <count> per-gate keys below at <times> s', 'lord_phase_break_s'],
    ['deathKeys_s', new RegExp(`play its (\\w+) death keys at ${LIST} in \`(lord_death_s)\``), 'play its <count> death keys at <times> s in `lord_death_s`', 'lord_death_s'],
  ]) {
    const h = one(lines, re, file, what), at = `${file}:${h.line}`;
    const times = list(h.m, 2, 3);
    if (times.length !== count(h.m[1], at)) throw new LordRuleError(`${at}: "${h.m[1]}" keys are said and ${times.length} times are listed`);
    if (times.some((t, i) => i > 0 && !(t > times[i - 1]))) throw new LordRuleError(`${at}: the keys' times do not rise`);
    const within = settings[setting];
    if (!within || typeof within.value !== 'number') throw new LordRuleError(`${at}: the data holds no number ${setting}`);
    if (!(times[times.length - 1] < within.value)) throw new LordRuleError(`${at}: the last key stands at ${times[times.length - 1]} s and ${setting} is ${within.raw}`);
    value[key] = { times_s: times, within: setting };
    provenance[key] = { file, line: h.line, how: `"${what}": the times in the plan's order, as many as the count word says, all inside ${setting}` };
  }
  // the base rest
  {
    const h = one(lines, new RegExp(`the exact evenly stepped base rest: (${NUM}) s less (${NUM}) s multiplied by the fraction of the (\\w+) steps between the Keep and the present land`), file, 'the exact evenly stepped base rest: <n> s less <n> s multiplied by the fraction of the <count> steps between the Keep and the present land');
    const at = `${file}:${h.line}`;
    const start_s = Number(h.m[1]), drop_s = Number(h.m[2]), steps = count(h.m[3], at);
    if (steps !== landCount - 1) throw new LordRuleError(`${at}: "${h.m[3]}" steps and ${landCount} lands`);
    const table = tablesOf.find((t) => t.line > h.line && t.header.some((c) => /^Base rest, s$/.test(c)));
    if (!table) throw new LordRuleError(`${at}: no table with a column "Base rest, s" follows the sentence`);
    const col = table.header.indexOf('Base rest, s');
    if (table.rows.length !== landCount) throw new LordRuleError(`${file}:${table.line}: the table has ${table.rows.length} rows and the plan ${landCount} lands`);
    const byLand = [], shown = [];
    table.rows.forEach((row, i) => {
      const cells = row.cells, where = `${file}:${row.line}`;
      const n = /^(\d+)\. /.exec(cells[0]);
      if (!n || Number(n[1]) !== i + 1) throw new LordRuleError(`${where}: the row does not open with "${i + 1}. "`);
      const cell = cells[col];
      if (!new RegExp(`^${NUM}$`).test(cell)) throw new LordRuleError(`${where}: the base rest "${cell}" is no number`);
      const exact = start_s - (drop_s * i) / steps;
      const places = (cell.split('.')[1] ?? '').length;
      if (exact.toFixed(places) !== cell) throw new LordRuleError(`${where}: the table shows ${cell} and the sentence of line ${h.line} gives ${exact} for land ${i + 1}`);
      byLand.push(exact); shown.push(Number(cell));
    });
    value.baseRest = { start_s, drop_s, steps, byLand_s: byLand, shown_s: shown };
    provenance.baseRest = { file, line: h.line, tableLine: table.line, how: 'the sentence\'s two times and its count of steps: land n rests start_s less drop_s times (n - 1) over the steps, exactly; shown_s is the table\'s column "Base rest, s", which each exact rest rounds to' };
  }
  return { value, provenance: { file, line: provenance.gateShares.line, how: 'four sentences of the lords\' file, each found by its own words: the two gates\' shares, the keys of a gate, the keys of the death, the base rest by land', ...provenance } };
}
