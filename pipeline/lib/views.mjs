// The views: values of the plan that the settings hold only as text (or that stand in the plan's prose),
// read by one reader each into a typed shape, beside the settings and never in their place.
// A view names the setting or the plan line it is read from; its provenance is the plan file and line.
// pipeline/views.where.tsv says where a value of the prose stands (a file and words its one line holds);
// it holds no value of the game. A text the reader cannot read whole fails the build: nothing is guessed.
import { parseTsv, cmp } from './util.mjs';

export class ViewError extends Error {}

const S_PER_MIN = 60; // seconds in a minute: a unit of time, not a number of the game
const CLOCK = /^(\d+):([0-5]\d)$/;
const INT = /^\d+$/;
const clock = (s) => { const m = CLOCK.exec(s); return m ? Number(m[1]) * S_PER_MIN + Number(m[2]) : null; };
const NUM = '\\d+(?:\\.\\d+)?';
/** Numbers the plan writes as words. */
const NUMBER_WORDS = { half: 1 / 2, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

/** "a, b (label); c, d (label)" : the lists of a cell and the label of each. */
function groupsOf(text, where) {
  return text.split('; ').map((g) => {
    const m = /^(.*) \(([^()]*)\)$/.exec(g);
    if (!m) throw new ViewError(`${where}: "${g}" is not "<list> (<label>)"`);
    return { list: m[1], label: m[2] };
  });
}

/** A list of times: whole seconds, or clocks m:ss; a word before a time marks it ("lord 900"). */
function timesOf(list, where) {
  const times = [], marked = {};
  for (const item of list.split(', ')) {
    const m = /^(?:([a-z]+) )?(\d+(?::[0-5]\d)?)$/.exec(item);
    const t = m ? (INT.test(m[2]) ? Number(m[2]) : clock(m[2])) : null;
    if (t === null) throw new ViewError(`${where}: "${item}" is not a time`);
    times.push(t);
    if (m[1]) marked[m[1]] = t;
  }
  return { times, marked };
}

/** "levels 1 and 2", "Levels 3 to 9 (...)", "level 10" : the numbers of the levels the words name. */
function levelsOf(label) {
  const m = /^levels? (\d+)(?: and (\d+)| to (\d+))?(?: \(.*\))?$/i.exec(label);
  if (!m) return null;
  const a = Number(m[1]);
  if (m[2]) return [a, Number(m[2])];
  if (m[3]) { const out = []; for (let n = a; n <= Number(m[3]); n++) out.push(n); return out; }
  return [a];
}

export function readViews(byPath, planDir, settings, settingsProv, where) {
  const values = {}, prov = {};
  const setting = (name) => {
    const s = settings[name], p = settingsProv[name];
    if (!s || !p || typeof s.raw !== 'string') throw new ViewError(`view: the setting ${name} is not one text of the plan`);
    return { raw: s.raw, at: { file: p.file, line: p.line }, where: `${p.file}:${p.line} (${name})` };
  };

  // 1. The times of the bosses and the elites, by the number of the level.
  // The table whose header names both settings gives each kind of level its two lists as clocks; the
  // setting rows give the same lists in seconds. A view row stands only where the two agree.
  {
    const names = ['boss_times_s', 'elite_times_s'];
    let table = null, tableFile = null;
    for (const [file, md] of byPath) for (const t of md.tables) {
      if (names.every((n) => t.header.some((h) => h.includes(`\`${n}\``)))) {
        if (table) throw new ViewError(`view: two tables name ${names.join(' and ')} in their header (${tableFile}:${table.line}, ${file}:${t.line})`);
        table = t; tableFile = file;
      }
    }
    if (!table) throw new ViewError(`view: no table names ${names.join(' and ')} in its header`);
    const col = (n) => table.header.findIndex((h) => h.includes(`\`${n}\``));
    const kinds = table.rows.map((r) => {
      const levels = levelsOf(r.cells[0]);
      if (!levels) throw new ViewError(`${tableFile}:${r.line}: "${r.cells[0]}" names no levels`);
      const at = `${tableFile}:${r.line}`;
      return { levels, line: r.line, label: r.cells[0], boss: timesOf(r.cells[col(names[0])], at), elite: timesOf(r.cells[col(names[1])], at) };
    });
    const make = (name, pick, byLevels) => {
      const s = setting(name);
      const rows = [], lines = [];
      for (const g of groupsOf(s.raw, s.where)) {
        const t = timesOf(g.list, s.where);
        const hits = kinds.filter((k) => (byLevels ? same(k.levels, levelsOf(g.label) ?? []) : true) && same(pick(k).times, t.times));
        if (hits.length !== 1) throw new ViewError(`${s.where}: the list "${g.list} (${g.label})" stands on ${hits.length} rows of the table at ${tableFile}:${table.line}; one is needed`);
        if (!same(Object.entries(pick(hits[0]).marked).flat(), Object.entries(t.marked).flat())) throw new ViewError(`${s.where}: the marked times of "${g.list}" differ from ${tableFile}:${hits[0].line}`);
        rows.push({ label: g.label, levels: hits[0].levels, times_s: t.times, marked: t.marked });
        lines.push({ file: tableFile, line: hits[0].line, label: hits[0].label });
      }
      const seen = rows.flatMap((r) => r.levels);
      if (new Set(seen).size !== seen.length) throw new ViewError(`${s.where}: a level stands in two lists`);
      return { value: { setting: name, rows }, prov: { ...s.at, rows: lines, how: 'the setting\'s text, each list held against the row of the table that gives the same times as clocks; the levels are that row\'s' } };
    };
    const boss = make(names[0], (k) => k.boss, true);
    const elite = make(names[1], (k) => k.elite, false);
    values.bossTimes = boss.value; prov.bossTimes = boss.prov;
    values.eliteTimes = elite.value; prov.eliteTimes = elite.prov;
  }

  // 1b. Lists of times by the length of the level: "<times> (<n> minute ...)". The quarter marks say of
  // themselves that they are a quarter, a half and three quarters of the level's length, so a list whose
  // label names no minutes ("lord levels") is of the length its own marks give, and only if all three agree.
  const byLength = (name, quarters) => {
    const s = setting(name);
    const text = quarters ? s.raw.slice(s.raw.indexOf(': ') + 2) : s.raw;
    if (quarters && !/^a quarter, a half and three quarters of the level's length: /.test(s.raw)) throw new ViewError(`${s.where}: the text does not open with the rule of the quarters`);
    const rows = groupsOf(text, s.where).map((g) => {
      const { times, marked } = timesOf(g.list, s.where);
      if (Object.keys(marked).length) throw new ViewError(`${s.where}: a marked time in "${g.list}"`);
      const m = /^(\d+) minute\b/.exec(g.label);
      let length = m ? Number(m[1]) * S_PER_MIN : null;
      if (quarters) {
        const whole = times.length === 3 ? times[1] * 2 : null;
        if (whole === null || times[0] * 4 !== whole || times[2] * 4 !== whole * 3) throw new ViewError(`${s.where}: "${g.list}" is not a quarter, a half and three quarters of one length`);
        if (length !== null && length !== whole) throw new ViewError(`${s.where}: "${g.label}" is ${length} s but its marks are of ${whole} s`);
        length = whole;
      }
      if (length === null) throw new ViewError(`${s.where}: the label "${g.label}" names no length`);
      return { label: g.label, levelLength_s: length, times_s: times };
    });
    const lens = rows.map((r) => r.levelLength_s);
    if (new Set(lens).size !== lens.length) throw new ViewError(`${s.where}: two lists of one length`);
    return { value: { setting: name, rows }, prov: { ...s.at, how: quarters ? 'the setting\'s text; clocks in seconds; the length of a list is twice its middle mark, checked against the rule the text opens with and against the minutes of the label where it names them' : 'the setting\'s text; the length of a list is the minutes its label names' } };
  };
  { const v = byLength('quarter_bonus_marks', true); values.quarterBonusMarks = v.value; prov.quarterBonusMarks = v.prov; }
  { const v = byLength('ev_gold_runner_times_s', false); values.goldRunnerTimes = v.value; prov.goldRunnerTimes = v.prov; }

  // 2. The weights of the cards, by the plan's own words; a weight in brackets stands with its words.
  {
    const s = setting('card_weights');
    const weights = {}, inBrackets = {}, order = [];
    for (const item of s.raw.split(/, (?![^(]*\))/)) {
      const m = /^([a-z ]+) (\d+)(?: \(([a-z ]+) (\d+)\))?$/.exec(item);
      if (!m || Object.hasOwn(weights, m[1])) throw new ViewError(`${s.where}: "${item}" is not "<words> <weight>" or "<words> <weight> (<words> <weight>)"`);
      weights[m[1]] = Number(m[2]); order.push(m[1]);
      if (m[3]) inBrackets[m[1]] = { words: m[3], weight: Number(m[4]) };
    }
    values.cardWeights = { setting: 'card_weights', order, weights, inBrackets };
    prov.cardWeights = { ...s.at, how: 'the setting\'s text, cut at the commas outside brackets: the words, then the weight' };
  }
  {
    const s = setting('gamblers_bones_chest_shift');
    const m = /^per rank, (\d+) points? from (\d+) items? to (\d+) items and (\d+) points? to (\d+) items \(rank (\d+): (\d+)\/(\d+)\/(\d+)\)$/.exec(s.raw);
    if (!m) throw new ViewError(`${s.where}: the text is not "per rank, <n> points from <a> item to <b> items and <n> point to <c> items (rank <r>: <x>/<y>/<z>)"`);
    const n = m.slice(1).map(Number);
    values.gamblersBonesChestShift = {
      setting: 'gamblers_bones_chest_shift',
      perRank: [{ points: n[0], fromItems: n[1], toItems: n[2] }, { points: n[3], fromItems: n[1], toItems: n[4] }],
      example: { rank: n[5], odds: [n[6], n[7], n[8]] },
    };
    prov.gamblersBonesChestShift = { ...s.at, how: 'the setting\'s text: the points moved per rank from the first count of items to each other, and the odds it names for one rank, in the order written' };
  }

  // 5 and after: values that stand only in the prose. A row of the where file names the value, its plan file and
  // the plan's own words around it, with <n> where a number stands, <w> where a number is written as a word and
  // <list> where numbers stand apart by commas. The words must stand once in the file. The unit is the one
  // the words give right after the first number (s or L), or none.
  const rows = parseTsv(where.text);
  if (rows.header.join('\t') !== 'view\tplan_file\tpattern') throw new ViewError(`${where.path}: the header must be view, plan_file, pattern`);
  const prose = {}, proseProv = {};
  for (const r of rows.rows) {
    const [view, planFile, pattern] = r.cells;
    const at = `${where.path} line ${r.line}`;
    if (!view || !planFile || !pattern) throw new ViewError(`${at}: three columns are needed`);
    if (/\d/.test(pattern.replace(/<n>|<w>|<list>/g, '').replace(/`[^`]*`/g, '').replace(/\bLA(?=<n>)/g, ''))) throw new ViewError(`${at}: the words hold a number; a number of the plan is never typed here`);
    const file = `${planDir}/${planFile}`, md = byPath.get(file);
    if (!md) throw new ViewError(`${at}: the plan file ${file} is not read`);
    const kinds = [...pattern.matchAll(/<n>|<w>|<list>/g)].map((m) => m[0]);
    if (!kinds.length) throw new ViewError(`${at}: the words name no place of a number (<n>, <w> or <list>)`);
    const source = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/<n>/g, `(${NUM})`).replace(/<w>/g, `(${Object.keys(NUMBER_WORDS).join('|')})`).replace(/<list>/g, `(${NUM}(?:, ${NUM})+)`);
    const re = new RegExp(source, 'g');
    const hits = [];
    md.lines.forEach((l, i) => { for (const m of l.matchAll(re)) hits.push({ line: i + 1, m }); });
    if (hits.length !== 1) throw new ViewError(`${at}: the words "${pattern}" stand ${hits.length} times in ${file}; once is needed`);
    if (Object.hasOwn(prose, view)) throw new ViewError(`${at}: the view ${view} stands twice`);
    const numbers = kinds.flatMap((k, i) => {
      const t = hits[0].m[i + 1];
      return k === '<n>' ? [Number(t)] : k === '<w>' ? [NUMBER_WORDS[t]] : t.split(', ').map(Number);
    });
    const unit = /<(?:n|list)> (s|L)\b/.exec(pattern)?.[1] ?? '';
    const rec = { unit, raw: hits[0].m[0], readFromProse: true };
    if (kinds.length === 1 && kinds[0] !== '<list>') rec.value = numbers[0]; else rec.values = numbers;
    prose[view] = rec;
    proseProv[view] = { file, line: hits[0].line, how: `the plan's words "${pattern}" (${where.path} line ${r.line})` };
  }

  // 5. The frame stall after which the page pauses: no setting holds it.
  {
    const name = 'frameStallPause';
    if (!prose[name] || prose[name].unit !== 's' || typeof prose[name].value !== 'number') throw new ViewError(`${where.path}: no line of seconds for the view ${name}`);
    values[name] = { value_s: prose[name].value, raw: /`([^`]+)`/.exec(prose[name].raw)[1], readFromProse: true };
    prov[name] = { file: proseProv[name].file, line: proseProv[name].line, how: `the measure in code marks right after the words; no setting holds it (${where.path})` };
    delete prose[name]; delete proseProv[name];
  }
  for (const name of Object.keys(prose)) if (Object.hasOwn(settings, name)) throw new ViewError(`${where.path}: ${name} is a setting of the data; a view of the prose may not take its name`);
  values.prose = prose;
  prov.prose = { file: where.path, line: 1, how: 'each value by the plan\'s own words around it; its plan file and line stand under values', values: proseProv };

  const counts = { views: Object.keys(values).length, proseValues: Object.keys(values.prose).length };
  return { values, provenance: prov, counts, names: Object.keys(values).sort(cmp) };
}
