// The views: values of the plan that the settings hold only as text (or that stand in the plan's prose),
// read by one reader each into a typed shape, beside the settings and never in their place.
// A view names the setting or the plan line it is read from; its provenance is the plan file and line.
// pipeline/views.where.tsv says where a value of the prose stands (a file and words its one line holds);
// it holds no value of the game. A text the reader cannot read whole fails the build: nothing is guessed.
import { parseTsv, cmp } from './util.mjs';

export class ViewError extends Error {}

const PER_CENT = 100; // a percent is a part of a hundred: a unit, not a number of the game
const S_PER_MIN = 60; // seconds in a minute: a unit of time, not a number of the game
const CLOCK = /^(\d+):([0-5]\d)$/;
const INT = /^\d+$/;
const clock = (s) => { const m = CLOCK.exec(s); return m ? Number(m[1]) * S_PER_MIN + Number(m[2]) : null; };
const NUM = '\\d+(?:\\.\\d+)?';
/** Numbers the plan writes as words. */
export const NUMBER_WORDS = { half: 1 / 2, third: 1 / 3, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
const ITEM = `[A-Za-z][A-Za-z ]*? ${NUM}%`;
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

  // More settings the plan keeps as text, where the words are plain. Each is read whole or the build fails.
  const numList = (t) => t.split(', ').map(Number);
  {
    // "<a share for each land> by land; half on levels <a> to <b>"
    const name = 'land_rule_damage_share', s = setting(name);
    const m = new RegExp(`^(${NUM}(?:, ${NUM})+) by land; (${Object.keys(NUMBER_WORDS).join('|')}) on levels (\\d+) to (\\d+)$`).exec(s.raw);
    if (!m) throw new ViewError(`${s.where}: the text is not "<shares> by land; <word> on levels <a> to <b>"`);
    values.landRuleDamageShare = { setting: name, byLand: numList(m[1]), onLevels: { times: NUMBER_WORDS[m[2]], word: m[2], from: Number(m[3]), to: Number(m[4]) } };
    prov.landRuleDamageShare = { ...s.at, how: 'the setting\'s text: one share for each land in the plan\'s order, then the word of the part that stands on the named levels' };
  }
  {
    // "base x weight of the rank; weights <list> (<a note>)"
    const name = 'price_per_rank', s = setting(name);
    const m = new RegExp(`^base x weight of the rank; weights (${NUM}(?:, ${NUM})+) \\(([^()]*)\\)$`).exec(s.raw);
    if (!m) throw new ViewError(`${s.where}: the text is not "base x weight of the rank; weights <list> (<note>)"`);
    values.pricePerRank = { setting: name, weights: numList(m[1]), note: m[2] };
    prov.pricePerRank = { ...s.at, how: 'the setting\'s text: the weights of the ranks in order, after the word weights' };
  }
  {
    // "<a> to <b> by <c>, last <word> <b>": a ladder of prices, and how many sets stand on its last rung. The
    // row's note says how many sets there are; the catalogue binds each set to its rung. The prices of the cell,
    // in order of size, must be the prices of the catalogue's sets, in order of size.
    const name = 'price_armour_sets', s = setting(name);
    const MONEY = '\\d{1,3}(?:,\\d{3})*', money = (t) => Number(t.replace(/,/g, ''));
    const m = new RegExp(`^(${MONEY}) to (${MONEY}) by (${MONEY}), last (${Object.keys(NUMBER_WORDS).join('|')}) (${MONEY})$`).exec(s.raw);
    if (!m) throw new ViewError(`${s.where}: the text is not "<a> to <b> by <c>, last <word> <price>"`);
    const from = money(m[1]), to = money(m[2]), by = money(m[3]), lastCount = NUMBER_WORDS[m[4]], lastPrice = money(m[5]);
    if (!(by > 0) || to < from || (to - from) % by !== 0 || lastPrice !== to || !Number.isInteger(lastCount)) throw new ViewError(`${s.where}: the ladder does not end on the price of its last sets`);
    const rungs = [];
    for (let x = from; x <= to; x += by) rungs.push(x);
    const prices = [...rungs.slice(0, -1), ...new Array(lastCount).fill(lastPrice)];
    const note = /\| (\d+) gold sets\. \|$/.exec(byPath.get(s.at.file).lines[s.at.line - 1].trim());
    if (!note) throw new ViewError(`${s.where}: the row's note does not say "<n> gold sets."`);
    if (Number(note[1]) !== prices.length) throw new ViewError(`${s.where}: the cell gives ${prices.length} prices and the note says ${note[1]} gold sets`);
    const head = `${name.replace(/^price_/, '').replace(/_sets$/, '')}_`;
    let table = null, tableFile = null;
    for (const [file, md] of byPath) for (const t of md.tables) {
      if (!t.rows.length || !t.rows.every((r) => r.cells[0].startsWith(head))) continue;
      if (table) throw new ViewError(`view: two tables hold the sets ${head}<name> (${tableFile}:${table.line}, ${file}:${t.line})`);
      table = t; tableFile = file;
    }
    const col = table ? table.header.findIndex((h) => /^Price\b/.test(h)) : -1;
    if (col < 0) throw new ViewError(`view: no table of the plan holds the sets ${head}<name> with a column of prices`);
    const sets = {}, order = [], lines = {};
    for (const r of table.rows) {
      const c = r.cells[col];
      if (!new RegExp(`^${MONEY}$`).test(c) || !(money(c) > 0)) continue; // owned from the start, or opened by a deed: no price in gold
      sets[r.cells[0]] = money(c); order.push(r.cells[0]); lines[r.cells[0]] = r.line;
    }
    const bySize = (list) => [...list].sort((x, y) => x - y);
    if (!same(bySize(prices), bySize(order.map((id) => sets[id])))) throw new ViewError(`${s.where}: the prices of the cell (${bySize(prices).join(', ')}) are not the prices of the sets of ${tableFile}:${table.line} (${bySize(order.map((id) => sets[id])).join(', ')})`);
    values.armourSetPrices = { setting: name, raw: s.raw, from, to, by, lastCount, lastPrice, prices: bySize(prices), order, sets };
    prov.armourSetPrices = { ...s.at, how: 'the setting\'s text: the rungs of the ladder, with the named count of sets on its last; the same prices, in order of size, as the priced sets of the catalogue\'s table, which binds each set to its rung', catalogue: { file: tableFile, line: table.line, rows: lines } };
  }
  {
    // "<n> items <p>%, <n> items <p>%"
    const name = 'war_chest_odds', s = setting(name);
    const odds = s.raw.split(', ').map((item) => {
      const m = /^(\d+) items (\d+)%$/.exec(item);
      if (!m) throw new ViewError(`${s.where}: "${item}" is not "<n> items <p>%"`);
      return { items: Number(m[1]), percent: Number(m[2]), share: Number(m[2]) / PER_CENT };
    });
    if (odds.reduce((a, o) => a + o.percent, 0) !== PER_CENT) throw new ViewError(`${s.where}: the odds do not add up to the whole`);
    values.warChestOdds = { setting: name, odds };
    prov.warChestOdds = { ...s.at, how: 'the setting\'s text: the items of a chest and the odds of each, a percent as a share of the whole' };
  }
  for (const [view, name] of [['splitterChildren', 'splitter_children'], ['summonerRaiseCount', 'summoner_raise_count']]) {
    // "<n> (<n> where the roster names it)"
    const s = setting(name);
    const m = /^(\d+) \((\d+) where the roster names it\)$/.exec(s.raw);
    if (!m) throw new ViewError(`${s.where}: the text is not "<n> (<n> where the roster names it)"`);
    values[view] = { setting: name, count: Number(m[1]), whereTheRosterNamesIt: Number(m[2]) };
    prov[view] = { ...s.at, how: 'the setting\'s text: the count, and in brackets the count where the roster names it' };
  }
  {
    // "off, quarter (13 ranks), half (25 ranks), full (50)": the words of the choice, and the ranks of each where the text names them
    const name = 'test_upgrade_set', s = setting(name);
    const options = s.raw.split(', ').map((item) => {
      const m = /^([a-z]+)(?: \((\d+)(?: ranks)?\))?$/.exec(item);
      if (!m) throw new ViewError(`${s.where}: "${item}" is not "<word>" or "<word> (<n> ranks)"`);
      return m[2] === undefined ? { word: m[1] } : { word: m[1], ranks: Number(m[2]) };
    });
    values.testUpgradeSet = { setting: name, options };
    prov.testUpgradeSet = { ...s.at, how: 'the setting\'s text, cut at the commas: the word of a choice and the ranks in its brackets' };
  }
  {
    // The budgets of the weapon kinds: the settings wk_<kind> say only "section 3 table". The table is the one
    // whose header's first cell names the settings as a pattern in code marks (`wk_<kind>`); a row's first
    // word is its kind; every other cell is a number.
    let table = null, tableFile = null, head = null;
    for (const [file, md] of byPath) for (const t of md.tables) {
      const m = /`([a-z]+_)<[a-z]+>`/.exec(t.header[0] ?? '');
      if (!m || !t.rows.length || !t.rows.every((r) => Object.hasOwn(settings, m[1] + r.cells[0].split(' ')[0]) && settings[m[1] + r.cells[0].split(' ')[0]].kind === 'text')) continue;
      if (table) throw new ViewError(`view: two tables hold the settings ${m[1]}<kind> kept as text (${tableFile}:${table.line}, ${file}:${t.line})`);
      table = t; tableFile = file; head = m[1];
    }
    if (!table) throw new ViewError('view: no table holds the budgets of the weapon kinds');
    const kinds = {}, order = [], lines = {};
    for (const r of table.rows) {
      const id = head + r.cells[0].split(' ')[0];
      if (Object.hasOwn(kinds, id)) throw new ViewError(`${tableFile}:${r.line}: ${id} stands twice`);
      const cells = {};
      table.header.slice(1).forEach((h, i) => {
        const c = r.cells[i + 1];
        if (!new RegExp(`^${NUM}$`).test(c)) throw new ViewError(`${tableFile}:${r.line}: the cell "${c}" of ${h} is not a number`);
        cells[h] = Number(c);
      });
      kinds[id] = { setting: id, row: r.cells[0], cells }; order.push(id); lines[id] = r.line;
    }
    const absent = Object.keys(settings).filter((k) => k.startsWith(head) && settings[k].kind === 'text' && !Object.hasOwn(kinds, k));
    if (absent.length) throw new ViewError(`${tableFile}:${table.line}: no row for ${absent.join(', ')}`);
    values.weaponKindBudgets = { header: table.header.slice(1), order, kinds };
    prov.weaponKindBudgets = { file: tableFile, line: table.line, how: 'the one table whose header names the settings as a pattern in code marks and whose every row is such a setting kept as text; a row\'s first word is its kind', rows: lines };
  }

  // 5 and after: values that stand only in the prose. A row of the where file names the value, its plan file and
  // the plan's own words around it, with <n> where a number stands, <w> where a number is written as a word and
  // <list> where numbers stand apart by commas (<_> stands for one word that is not read, <cells> for any words of
  // the same line between, so that a value of a table is bound to its row). The words must stand once in the file. The unit is the one
  // the words give right after the first number (s, L, "degrees" or "-degree" among them), or none.
  // A WRITTEN MINUS (O3341): where the row's words write a minus before <n>, at their start or after a space, the
  // minus is the number's and the value is below nought. <n> alone takes none, and a hyphen that stands after a
  // letter, a figure or another place is the plan's own word, as before.
  const rows = parseTsv(where.text);
  if (rows.header.join('\t') !== 'view\tplan_file\tpattern\tagrees_with') throw new ViewError(`${where.path}: the header must be view, plan_file, pattern, agrees_with`);
  const prose = {}, proseProv = {}, agrees = [], tablesAt = {};
  const PLACE = /<n>|<w>|<list>|<items%>/g;
  for (const r of rows.rows) {
    const [view, planFile, pattern, agreesWith] = r.cells;
    const at = `${where.path} line ${r.line}`;
    if (!view || !planFile || !pattern) throw new ViewError(`${at}: three columns are needed`);
    if (/\d/.test(pattern.replace(PLACE, '').replace(/<_>|<cells>/g, '').replace(/`[^`]*`/g, '').replace(/\bLA(?=<n>)/g, ''))) throw new ViewError(`${at}: the words hold a number; a number of the plan is never typed here`);
    const file = `${planDir}/${planFile}`, md = byPath.get(file);
    if (!md) throw new ViewError(`${at}: the plan file ${file} is not read`);
    if (view.startsWith('table:')) {
      // A table of the plan, by the words of its header's first cell: one table of the file must have them.
      const found = md.tables.filter((t) => t.header[0] === pattern);
      if (found.length !== 1) throw new ViewError(`${at}: ${found.length} tables of ${file} open their header with "${pattern}"; one is needed`);
      tablesAt[view.slice('table:'.length)] = { file, table: found[0] };
      continue;
    }
    const kinds = [...pattern.matchAll(PLACE)].map((m) => m[0]);
    if (!kinds.length) throw new ViewError(`${at}: the words name no place of a number (<n>, <w>, <list> or <items%>)`);
    const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/(^| )-<n>/g, `$1(-${NUM})`).replace(/<n>/g, `(${NUM})`).replace(/<w>/g, `(${Object.keys(NUMBER_WORDS).join('|')})`).replace(/<list>/g, `(${NUM}(?:, ${NUM})+)`)
      .replace(/<items%>/g, `(${ITEM}(?:, ${ITEM})+)`)
      .replace(/<_>/g, '[a-z]+');
    // <cells>: any words of the same line between; the words after the last of them are the plan's words quoted
    const cut = pattern.lastIndexOf('<cells>');
    const source = cut < 0 ? esc(pattern) : `${pattern.slice(0, cut).split('<cells>').map(esc).join('.*?')}.*?(?<tail>${esc(pattern.slice(cut + '<cells>'.length))})`;
    if (cut >= 0 && PLACE.test(pattern.slice(0, cut))) throw new ViewError(`${at}: a number stands before <cells>; the numbers read stand after it`);
    PLACE.lastIndex = 0;
    const re = new RegExp(source, 'g');
    const hits = [];
    md.lines.forEach((l, i) => { for (const m of l.matchAll(re)) hits.push({ line: i + 1, m }); });
    if (hits.length !== 1) throw new ViewError(`${at}: the words "${pattern}" stand ${hits.length} times in ${file}; once is needed`);
    const hit = hits[0].m, words = hit.groups?.tail ?? hit[0];
    const group = (i) => hit[i + 1 + (cut < 0 ? 0 : 1)]; // the tail of the words is the first group where <cells> stands
    // the unit of a place: the one the words give right after it, or after the next place where only "to", "and" or a comma stands between
    // (a number written as a word takes none from a later place: "<w>, <n> degrees each" is a count and then a measure)
    const tails = pattern.split(PLACE).slice(1);
    const unitAt = (i) => /^\)?(?: |-(?=degree))?(L\/s|deg\/s|degrees|degree|deg|ms|mm|pt|px|s|L|%)(?![A-Za-z])/.exec(tails[i])?.[1]?.replace(/^deg(?=$|\/)/, 'degree').replace(/^degrees$/, 'degree') ?? (kinds[i] !== '<w>' && i + 1 < tails.length && /^(?: to| and|,) $/.test(tails[i]) ? unitAt(i + 1) : '');
    const names = view.split(', ');
    if (names.length > 1) {
      // several names for the numbers of one sentence, in the order of the words
      if (kinds.some((k) => k !== '<n>' && k !== '<w>') || kinds.length !== names.length) throw new ViewError(`${at}: ${names.length} names for ${kinds.length} numbers of the words (each <n> or <w>)`);
      if (agreesWith) throw new ViewError(`${at}: a row of several names says no agrees_with`);
      names.forEach((name, i) => {
        if (Object.hasOwn(prose, name)) throw new ViewError(`${at}: the view ${name} stands twice`);
        const t = group(i);
        prose[name] = { unit: unitAt(i), raw: hit[0], readFromProse: true, value: kinds[i] === '<n>' ? Number(t) : NUMBER_WORDS[t] };
        proseProv[name] = { file, line: hits[0].line, how: `number ${i + 1} of ${names.length} of the plan's words "${pattern}" (${where.path} line ${r.line})`, words };
      });
      continue;
    }
    if (Object.hasOwn(prose, view)) throw new ViewError(`${at}: the view ${view} stands twice`);
    const unit = /<(?:n|list)>(?: |-(?=degree))?(L\/s|deg\/s|degrees|degree|deg|ms|mm|pt|px|s|L|%)(?![A-Za-z])/.exec(pattern)?.[1]?.replace(/^deg(?=$|\/)/, 'degree').replace(/^degrees$/, 'degree') ?? '';
    const rec = { unit, raw: hit[0], readFromProse: true };
    if (kinds.includes('<items%>')) {
      if (kinds.length !== 1) throw new ViewError(`${at}: <items%> stands alone in its words`);
      rec.items = group(0).split(', ').map((item) => { const m = new RegExp(`^(.*) (${NUM})%$`).exec(item); return { words: m[1], percent: Number(m[2]) }; });
    } else {
      const numbers = kinds.flatMap((k, i) => {
        const t = group(i);
        return k === '<n>' ? [Number(t)] : k === '<w>' ? [NUMBER_WORDS[t]] : t.split(', ').map(Number);
      });
      if (kinds.length === 1 && kinds[0] !== '<list>') rec.value = numbers[0]; else rec.values = numbers;
    }
    prose[view] = rec;
    proseProv[view] = { file, line: hits[0].line, how: `the plan's words "${pattern}" (${where.path} line ${r.line})`, words };
    if (agreesWith) agrees.push({ view, agreesWith, at });
  }
  // A value the plan writes in two places: the row names the other; the two must be the same or the build fails.
  for (const a of agrees) {
    if (a.agreesWith.startsWith('setting:')) {
      // the other place is a setting of the data: its number must be the number of the words
      const name = a.agreesWith.slice('setting:'.length), st = settings[name], x = prose[a.view];
      if (!st || st.kind !== 'number') throw new ViewError(`${a.at}: ${name} is no setting of the data that holds one number`);
      if (x.value !== st.value) throw new ViewError(`${a.at}: ${a.view} (${proseProv[a.view].file}:${proseProv[a.view].line}, ${x.value}) and the setting ${name} (${settingsProv[name].file}:${settingsProv[name].line}, ${st.value}) differ in the plan`);
      proseProv[a.view].agreesWith = a.agreesWith;
      continue;
    }
    const x = prose[a.view], y = prose[a.agreesWith];
    if (!y) throw new ViewError(`${a.at}: ${a.agreesWith} is no value of this file`);
    if (JSON.stringify([x.value, x.values, x.unit]) !== JSON.stringify([y.value, y.values, y.unit])) throw new ViewError(`${a.at}: ${a.view} (${proseProv[a.view].file}:${proseProv[a.view].line}) and ${a.agreesWith} (${proseProv[a.agreesWith].file}:${proseProv[a.agreesWith].line}) differ in the plan`);
    proseProv[a.view].agreesWith = a.agreesWith;
  }

  // The tactical items of a prop or a carrier (the plan's `drop_chances`, which is no setting): the roll of a
  // standard prop is one sentence; the table of the pickups gives each item's share of the props again and its
  // share of the marked carriers. A view row stands only where the two agree and the roll adds up to the whole.
  {
    const name = 'drop_chances_roll', roll = prose[name], rollAt = proseProv[name];
    if (!roll?.items) throw new ViewError(`${where.path}: no row of items for ${name}`);
    const md = byPath.get(rollAt.file);
    const mark = /`([a-z_]+)`: (\d+)% of standard props and (\d+)\/(\d+) of tactical-marked eligible regulars/;
    const fromTable = [];
    for (const t of md.tables) for (const r of t.rows) for (const c of r.cells) { const m = mark.exec(c); if (m) fromTable.push({ pickup: r.cells[0], line: r.line, name: m[1], percent: Number(m[2]), fraction: [Number(m[3]), Number(m[4])] }); }
    const names = new Set(fromTable.map((x) => x.name));
    if (names.size !== 1 || Object.hasOwn(settings, [...names][0])) throw new ViewError(`${rollAt.file}: the rows of the pickups do not name one share in code marks that is no setting`);
    const items = [], none = [], lines = {};
    for (const it of roll.items) {
      const rowsOf = fromTable.filter((x) => x.pickup.split(' ').includes(it.words));
      if (!rowsOf.length) { none.push(it); continue; }
      if (rowsOf.length !== 1 || rowsOf[0].percent !== it.percent) throw new ViewError(`${rollAt.file}:${rollAt.line}: "${it.words} ${it.percent}%" and the row of the pickups differ`);
      const row = rowsOf[0];
      items.push({ word: it.words, pickup: row.pickup, percent: it.percent, share: it.percent / PER_CENT, carrierFraction: row.fraction, carrierShare: row.fraction[0] / row.fraction[1] });
      lines[it.words] = row.line;
    }
    if (items.length !== fromTable.length || none.length !== 1) throw new ViewError(`${rollAt.file}:${rollAt.line}: the roll and the rows of the pickups do not hold the same items, with one item more for no pickup`);
    if (roll.items.reduce((a, x) => a + x.percent, 0) !== PER_CENT) throw new ViewError(`${rollAt.file}:${rollAt.line}: the roll does not add up to the whole`);
    values.dropChances = { name: [...names][0], raw: roll.raw, readFromProse: true, items, none: { words: none[0].words, percent: none[0].percent, share: none[0].percent / PER_CENT } };
    prov.dropChances = { file: rollAt.file, line: rollAt.line, how: `the sentence of the roll (${where.path}); each item again in its row of the table of the pickups, where its share of the marked carriers stands`, rows: lines };
    delete prose[name]; delete proseProv[name];
  }

  // The radius of the touch stick for each word of touch_stick_size: one line of the feel file, read whole.
  {
    const name = 'touch_stick_size', s = settings[name], open = `- \`${name} = `;
    if (!s || s.kind !== 'word') throw new ViewError(`view: the setting ${name} is not a word`);
    const hits = [];
    for (const [file, md] of byPath) md.lines.forEach((l, i) => { if (l.startsWith(open)) hits.push({ file, line: i + 1, text: l }); });
    if (hits.length !== 1) throw new ViewError(`view: ${hits.length} lines open with "${open}"; one is needed`);
    const h = hits[0], n = NUM;
    const m = new RegExp('^- `' + name + ' = ([a-z]+)`: radius `(' + n + ') mm` \\(`(' + n + ') mm` diameter\\), equal to `(' + n + ') pt` \\(`(' + n + ') px`\\) radius and `(' + n + ') pt` \\(`(' + n + ') px`\\) diameter on ([^.]+)\\. (.*)$').exec(h.text);
    if (!m) throw new ViewError(`${h.file}:${h.line}: the line is not "<word>: radius <mm> (<mm> diameter), equal to <pt> (<px>) radius and <pt> (<px>) diameter on <a device>. ..."`);
    const sizes = { [m[1]]: { radius_mm: Number(m[2]), diameter_mm: Number(m[3]), radius_pt: Number(m[4]), radius_px: Number(m[5]), diameter_pt: Number(m[6]), diameter_px: Number(m[7]) } };
    const order = [m[1]];
    for (const part of m[9].replace(/\.$/, '').split('; ')) {
      const q = new RegExp('^`([a-z]+)` \\(`(' + n + ')x`\\) = `(' + n + ') mm` radius \\(`(' + n + ') pt / (' + n + ') px`\\)$').exec(part);
      if (!q || Object.hasOwn(sizes, q[1])) throw new ViewError(`${h.file}:${h.line}: "${part}" is not "<word> (<n>x) = <mm> radius (<pt> / <px>)"`);
      sizes[q[1]] = { times: Number(q[2]), radius_mm: Number(q[3]), radius_pt: Number(q[4]), radius_px: Number(q[5]) };
      order.push(q[1]);
    }
    if (m[1] !== s.value) throw new ViewError(`${h.file}:${h.line}: the line opens with ${m[1]}; the setting says ${s.value}`);
    values.touchStickSize = { ofSetting: name, on: m[8], order, sizes, readFromProse: true };
    prov.touchStickSize = { file: h.file, line: h.line, how: 'the one line that opens with the setting and its word: the radius of each word in mm, pt and px on the device the line names' };
  }

  // The level from which boss_chest_odds_from_level<n> holds. It does not stand in the name alone: the one line
  // of the plan that names the setting in code marks and says "From level <n> of a land" gives it, and the cell
  // of the setting's own row says it again. Where the two differ the build stops.
  {
    const found = Object.keys(settings).filter((k) => /^boss_chest_odds_from_level\d+$/.test(k));
    if (found.length !== 1) throw new ViewError(`view: ${found.length} settings are named boss_chest_odds_from_level<n>; one is needed`);
    const name = found[0], p = settingsProv[name], hits = [];
    for (const [file, md] of byPath) md.lines.forEach((l, i) => {
      const m = l.includes(`\`${name}\``) ? /\bFrom level (\d+) of a land\b/.exec(l) : null;
      if (m) hits.push({ file, line: i + 1, level: Number(m[1]) });
    });
    if (hits.length !== 1) throw new ViewError(`view: ${hits.length} lines of the plan name ${name} and say "From level <n> of a land"; one is needed`);
    const row = byPath.get(p.file).lines[p.line - 1];
    const cell = /from level (\d+)\b/.exec(row.replace(`\`${name}\``, ''));
    if (!cell) throw new ViewError(`${p.file}:${p.line}: the row of ${name} does not say "from level <n>"`);
    if (Number(cell[1]) !== hits[0].level) throw new ViewError(`${hits[0].file}:${hits[0].line} says from level ${hits[0].level} and the cell of ${p.file}:${p.line} says from level ${cell[1]}: the two lines of ${name} differ`);
    values.bossChestOddsFromLevel = { ofSetting: name, level: hits[0].level };
    prov.bossChestOddsFromLevel = { file: hits[0].file, line: hits[0].line, how: 'the words "From level <n> of a land" of the one line of the plan that names the setting in code marks; the cell of the setting\'s own row says the same level', agreesWith: { file: p.file, line: p.line } };
  }

  // The attacks and speed classes of the feel file's table (the enemies' shots among them): a row's name, the
  // measure in its brackets, its speeds in L/s, its tell and the time needed from rest.
  {
    const at = tablesAt.attackSpeeds;
    if (!at) throw new ViewError(`${where.path}: no row table:attackSpeeds`);
    const t = at.table, h = t.header;
    if (!/\(L\/s\)$/.test(h[1] ?? '') || !/\(s\)$/.test(h[2] ?? '') || !/\(s\)$/.test(h[3] ?? '')) throw new ViewError(`${at.file}:${t.line}: the header's second cell is not in L/s, or its third and fourth are not in s`);
    const order = [], classes = {}, lines = {};
    const nums = (c) => { const parts = c.split(' / '); return parts.every((x) => new RegExp(`^${NUM}$`).test(x)) ? parts.map(Number) : null; };
    for (const r of t.rows) {
      const where_ = `${at.file}:${r.line}`;
      const m = /^([^:(]+?)(?:: ([^(]+?))?(?: \((.*)\))?$/.exec(r.cells[0]);
      if (!m || Object.hasOwn(classes, m[1])) throw new ViewError(`${where_}: "${r.cells[0]}" is not "<name>[: <words>] [(<a measure>)]", or stands twice`);
      const speeds = nums(r.cells[1]), tell = nums(r.cells[2]), need = r.cells[3] === 'n/a' ? null : nums(r.cells[3]);
      if (!speeds || !tell || tell.length !== 1 || (need !== null && need.length !== 1)) throw new ViewError(`${where_}: the speeds, the tell or the time from rest are not numbers`);
      const rec = { name: m[1], row: r.cells[0], speeds_L_s: speeds, tell_s: tell[0], needFromRest_s: need === null ? null : need[0], cells: Object.fromEntries(h.map((x, i) => [x, r.cells[i]])) };
      if (m[2]) { rec.labels = m[2].split(' / '); if (rec.labels.length !== speeds.length) throw new ViewError(`${where_}: ${rec.labels.length} words and ${speeds.length} speeds`); }
      else if (speeds.length !== 1) throw new ViewError(`${where_}: several speeds and no words for them`);
      if (m[3]) {
        const q = new RegExp('^`(' + NUM + ') (L/s|L)` ([a-z]+)(?:, (.*))?$').exec(m[3]);
        if (!q) throw new ViewError(`${where_}: the brackets "${m[3]}" are not "<n> <unit> <word>"`);
        rec.inBrackets = { raw: m[3], value: Number(q[1]), unit: q[2], word: q[3] };
        if (q[4]) rec.inBrackets.note = q[4];
      }
      classes[m[1]] = rec; order.push(m[1]); lines[m[1]] = r.line;
    }
    values.attackSpeeds = { header: h, order, classes };
    prov.attackSpeeds = { file: at.file, line: t.line, how: `the table whose header opens with the words ${where.path} names; a row's name stands before its colon or its brackets`, rows: lines };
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

/**
 * The helpers a boss may have alive at once, by the boss's role. The one line of the plan that names the setting
 * in brackets and code marks and then lists "<Role> <n>; ..." gives them; the row of the decision record the
 * section names says the same numbers in the same order, or the build stops. The roles are the roles of the
 * boss cards, every one of them. The giant's cap is not here: it stands on the giant's own kit card.
 */
export function readBossHelperCaps(byPath, settings, bossCards) {
  const name = 'boss_helper_cap';
  if (!Object.hasOwn(settings, name)) throw new ViewError(`view: the data holds no setting ${name}`);
  const list = new RegExp('\\(`' + name + '`\\): ((?:[A-Z][A-Za-z]* \\d+; )+[A-Z][A-Za-z]* \\d+)\\.');
  const hits = [];
  for (const [file, md] of byPath) md.lines.forEach((l, i) => { const m = list.exec(l); if (m) hits.push({ file, md, line: i + 1, text: l, list: m[1] }); });
  if (hits.length !== 1) throw new ViewError(`view: ${hits.length} lines of the plan name ${name} in brackets and list "<Role> <n>; ..."; one is needed`);
  const h = hits[0], at = `${h.file}:${h.line}`, order = [], caps = {};
  for (const item of h.list.split('; ')) {
    const [role, n] = item.split(' ');
    if (Object.hasOwn(caps, role)) throw new ViewError(`${at}: the role ${role} stands twice in the list of ${name}`);
    order.push(role); caps[role] = Number(n);
  }
  const keeps = 'A stronger form keeps the same cap.';
  if (!h.text.includes(keeps)) throw new ViewError(`${at}: the line of ${name} no longer says "${keeps}"`);
  // the roles of the boss cards and the roles of the list are the same roles
  const roles = [...new Set(Object.values(bossCards).flatMap((cards) => Object.values(cards)).map((c) => c.role).filter((r) => typeof r === 'string'))];
  const noCap = roles.filter((r) => !Object.hasOwn(caps, r)), noCard = order.filter((r) => !roles.includes(r));
  if (noCap.length || noCard.length) throw new ViewError(`${at}: the roles of ${name} are not the roles of the boss cards (no cap: ${noCap.join(', ') || 'none'}; no boss card: ${noCard.join(', ') || 'none'})`);
  // the second place: the row of a decision record of the same file, a record the line's own section names
  const rows = [];
  h.md.lines.forEach((l, i) => { const m = /^\| (D\d+) \| Helpers by role with caps \(((?:\d+, )+\d+)\)/.exec(l); if (m) rows.push({ line: i + 1, record: m[1], caps: m[2].split(', ').map(Number) }); });
  if (rows.length !== 1) throw new ViewError(`${h.file}: ${rows.length} rows of a decision record say "Helpers by role with caps (<list>)"; one is needed`);
  const row = rows[0];
  let named = null;
  for (let i = h.line - 2; i >= 0 && !/^#+ /.test(h.md.lines[i]); i--) { const m = /^Decision records?: (.+?)\.?$/.exec(h.md.lines[i]); if (m) { named = m[1].split(/, | and /); break; } }
  if (!named || !named.includes(row.record)) throw new ViewError(`${at}: the section of ${name} does not name the decision record ${row.record} (${h.file}:${row.line})`);
  if (!same(row.caps, order.map((r) => caps[r]))) throw new ViewError(`${at} says ${order.map((r) => `${r} ${caps[r]}`).join(', ')} and ${row.record} of ${h.file}:${row.line} says ${row.caps.join(', ')}: the two lines of ${name} differ`);
  return {
    value: { ofSetting: name, order, caps, strongerFormKeepsCap: true, record: row.record },
    provenance: { file: h.file, line: h.line, how: 'the list "<Role> <n>; ..." of the one line of the plan that names the setting in brackets and code marks; the row of the decision record its section names says the same numbers in the same order; the roles are those of the boss cards', agreesWith: { file: h.file, line: row.line, record: row.record } },
  };
}
