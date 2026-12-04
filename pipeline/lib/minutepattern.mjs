// The minute pattern inside a level (views.minutePattern): which roles a row of new arrivals may hold, slot by
// slot, for the run of 600 s (levels 1 to 9) and the run of 900 s (level 10). Ordered by the lead on Dec 3,
// 2026, 4:57 PM MT: the rows of the plan are built, not a pick in their place.
//
// The pattern stands under the heading "The minute pattern inside a level" of game-plan/ENEMIES-behaviours.md:
// one paragraph (who owns what; which column a level reads), five clauses, each a bullet with its name in bold,
// and one table of three columns, the start of a row and the two runs.
//
// A cell of a run is prose. What the reader reads by itself is the slot expression: "A + B or C + optional D",
// each plus sign a slot in written order, each "or" (or comma) an alternative in written order, a slot's own
// words before its alternatives ("optional", "known", "familiar", "one"), an alternative a role of the file's
// own headings (by its whole name, or by the one word of it that no other role bears: "Heavy", "Flanker") or a
// lesson the clause "Lesson slots" names in code marks (`Lesson A`, `Lesson B`).
// Every other word of a cell is laid BY HAND in pipeline/minute-pattern.where.tsv: the plan's line, the column,
// the words as they stand in the cell, and what they give (a closed list, GIVES below). The reader walks each
// cell from its first sign to its last and takes nothing for granted: a cell is its hand rows and its slot
// expressions, in order, and nothing else. A cell with a word no hand row holds and no slot expression reads, a
// hand row whose words the cell no longer holds, a role no heading bears, a lesson the clause does not name: each
// stops the build by name, so that `npm run data` and `npm run data:check` go red on the day the plan's line
// changes. No role, no number and no word of the pattern is typed here.
import { parseTsv } from './util.mjs';

export class MinutePatternError extends Error {}

export const HEADING = 'The minute pattern inside a level';
export const WHERE_HEADER = 'line\tcolumn\twords\tgives';
/** What a hand row may give. Each is a key of the view; none is a word of the game. */
export const GIVES = [
  'same',              // the cell is the other run's cell of the row
  'only',              // the row holds no ordinary arrivals: its words say what it holds
  'notInRun',          // the run has no such row
  'levels',            // the words open a part of the cell that holds for these levels alone
  'boss',              // a boss comes first, then the slots
  'bossIfScheduled',   // a boss comes first where the level has it; the slots stand with it or without
  'afterLessonBeat',   // of the slot before the words
  'scheduledElite',
  'otherwisePair',
  'oneSupport',
  'goldEvent',         // a role of the words takes a slot
  'scriptedEvent',     // an event takes the slot the words count
  'noOptionalSlot',
  'noNewRole',
  'safeGap',           // of the slot before the words
  'quiet',             // a length the words give with its name in code marks
  'note',              // words of pace and place that are no rule of the slots
];
const OF_SLOT = new Set(['afterLessonBeat', 'safeGap']);
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const OWNS = 'This section owns eligible roles and slot order below.';
const COLUMN = /^(\d+) s run \(levels? (\d+)(?: to (\d+))?\)$/;
const WHICH = /Levels (\d+) to (\d+) use the left column \(`([A-Za-z][\w.]*)`\); level (\d+) uses the right \(`([A-Za-z][\w.]*)`\)/;
const START = /^(\d+) s \((\d+):(\d\d)\)$/;
const CLAUSE = /^- \*\*([^*]+)\*\*: (.+)$/;
const SUPPORTS = /Do not choose the same support \(([^)]+)\) in consecutive blocks\./;
const EMPTY = /An empty required slot tries an eligible unused (.+?) and then (.+?);/;
const LESSON_NAME = /`(Lesson [A-Z])` means/g;
const LEVELS = /\blevels (\d+) (and|to) (\d+)\b/;
const SLOT_WORDS = ['optional', 'one', 'known', 'familiar'];
const NAMED = /`([A-Za-z][\w.]*)` (\d+(?:\.\d+)?) s\b/;
const SLOT_COUNTED = new RegExp(`\\bslot (${COUNT_WORDS.join('|')})\\b`);
const LAST_OCCUPIED = /\bfor the last occupied non-([A-Z][\w ]*?) slot\b/;
const SAFE_EXIT = /\bif it has a safe exit\b/;
/** The key of the slot a gold event takes (no number: the plan counts it from the row's end), by the role the words rule out. */
export const lastOccupiedSlot = (role) => `lastOccupiedNon${role.replace(/ /g, '')}`;

const squeeze = (s) => s.replace(/\s+/g, '');
const list = (s) => s.split(/,\s*|\s+or\s+|\s+and\s+/).map((x) => x.trim()).filter(Boolean);

/**
 * @param {{file: string, lines: string[], headings: {line: number, level: number, text: string}[], tables: {line: number, sectionLine: number, header: string[], rows: {line: number, cells: string[]}[]}[]}} md
 * @param {Record<string, {value: unknown}>} settings
 * @param {{path: string, text: string}} where
 * @param {string[]} rosterRoles the roles the rosters' bodies bear (each body's cell Behaviour)
 */
export function readMinutePattern(md, settings, where, rosterRoles) {
  const file = md.file;
  const heads = md.headings.filter((h) => h.text === HEADING);
  if (heads.length !== 1) throw new MinutePatternError(`${file}: ${heads.length} headings read "${HEADING}"; the minute pattern stands under one`);
  const head = heads[0];
  const tables = md.tables.filter((t) => t.sectionLine === head.line);
  if (tables.length !== 1) throw new MinutePatternError(`${file}:${head.line}: ${tables.length} tables stand under "${HEADING}"; one is read`);
  const table = tables[0];

  // The roles: the headings of the file one step under the top that have a card of their own name beneath them
  // ("### Swarmer" with "#### Hook, Swarmer").
  const roles = [];
  md.headings.forEach((h, i) => {
    if (h.level !== 3) return;
    for (let j = i + 1; j < md.headings.length && md.headings[j].level > 3; j++) {
      if (md.headings[j].level === 4 && md.headings[j].text.endsWith(`, ${h.text}`)) { roles.push(h.text); return; }
    }
  });
  if (roles.length === 0) throw new MinutePatternError(`${file}: no heading of a role with a card of its own name stands in the file; a slot has no role to name`);
  if (new Set(roles).size !== roles.length) throw new MinutePatternError(`${file}: a role stands under two headings`);
  const roleOf = (written, at) => {
    const hits = roles.includes(written) ? [written] : roles.filter((r) => r.split(' ').includes(written));
    if (hits.length !== 1) throw new MinutePatternError(`${at}: "${written}" is ${hits.length === 0 ? 'no role of the file\'s headings and no word of one' : `a word of ${hits.length} roles (${hits.join(', ')})`}`);
    // A role a row names is a role some body of the rosters bears.
    if (!rosterRoles.includes(hits[0])) throw new MinutePatternError(`${at}: "${hits[0]}" is the role of no body of the rosters`);
    return hits[0];
  };

  // The paragraph: who owns the slot order, and which column a level reads.
  const sentence = (re, what) => {
    const hits = [];
    for (let n = head.line + 1; n < table.line; n++) { const m = typeof re === 'string' ? ((md.lines[n - 1] ?? '').includes(re) ? [re] : null) : re.exec(md.lines[n - 1] ?? ''); if (m) hits.push({ line: n, m }); }
    if (hits.length !== 1) throw new MinutePatternError(`${file}:${head.line}: ${hits.length} lines under "${HEADING}" say ${what}; one is read`);
    return hits[0];
  };
  const owns = sentence(OWNS, `"${OWNS}"`);
  const which = sentence(WHICH, '"Levels <n> to <n> use the left column (`<setting>`); level <n> uses the right (`<setting>`)"');

  // The columns: the two runs, each with its length, its levels and the setting of its length.
  if (table.header.length !== 3) throw new MinutePatternError(`${file}:${table.line}: the table has ${table.header.length} columns; the start of a row and two runs are read`);
  const said = [
    { levels: { from: Number(which.m[1]), to: Number(which.m[2]) }, lengthSetting: which.m[3] },
    { levels: { from: Number(which.m[4]), to: Number(which.m[4]) }, lengthSetting: which.m[5] },
  ];
  const columns = table.header.slice(1).map((name, i) => {
    const m = COLUMN.exec(name), at = `${file}:${table.line}`;
    if (!m) throw new MinutePatternError(`${at}: column ${i + 2} reads "${name}" and not "<n> s run (levels <n> to <n>)" or "<n> s run (level <n>)"`);
    const col = { name, lengthS: Number(m[1]), lengthSetting: said[i].lengthSetting, levels: { from: Number(m[2]), to: Number(m[3] ?? m[2]) } };
    if (col.levels.from !== said[i].levels.from || col.levels.to !== said[i].levels.to) throw new MinutePatternError(`${at}: the column "${name}" is of levels ${col.levels.from} to ${col.levels.to}, the sentence of line ${which.line} gives it levels ${said[i].levels.from} to ${said[i].levels.to}; the two differ`);
    if (!Object.hasOwn(settings, col.lengthSetting)) throw new MinutePatternError(`${file}:${which.line}: the data holds no setting ${col.lengthSetting}`);
    if (settings[col.lengthSetting].value !== col.lengthS) throw new MinutePatternError(`${at}: the column "${name}" is a run of ${col.lengthS} s, the setting ${col.lengthSetting} stands at ${settings[col.lengthSetting].value}; the two differ`);
    return col;
  });

  // The clauses: every bullet between the paragraph and the table, by its name in bold.
  const clauses = [], clauseLines = {};
  for (let n = head.line + 1; n < table.line; n++) {
    const line = md.lines[n - 1] ?? '';
    if (!line.startsWith('- ')) continue;
    const m = CLAUSE.exec(line);
    if (!m) throw new MinutePatternError(`${file}:${n}: a bullet under "${HEADING}" does not read "- **<name>**: <words>"`);
    if (Object.hasOwn(clauseLines, m[1])) throw new MinutePatternError(`${file}:${n}: the clause "${m[1]}" stands twice`);
    clauses.push({ name: m[1], raw: m[2] });
    clauseLines[m[1]] = n;
  }
  if (clauses.length === 0) throw new MinutePatternError(`${file}:${head.line}: no clause stands under "${HEADING}"`);
  const inClauses = (re, what) => {
    const hits = clauses.map((c) => ({ c, m: re.exec(c.raw) })).filter((h) => h.m);
    if (hits.length !== 1) throw new MinutePatternError(`${file}:${head.line}: ${hits.length} clauses under "${HEADING}" say ${what}; one is read`);
    return { line: clauseLines[hits[0].c.name], m: hits[0].m, clause: hits[0].c };
  };
  const sup = inClauses(SUPPORTS, '"Do not choose the same support (<roles>) in consecutive blocks."');
  const supports = list(sup.m[1]).map((w) => roleOf(w, `${file}:${sup.line}`));
  const emp = inClauses(EMPTY, '"An empty required slot tries an eligible unused <role> and then <role>;"');
  const emptyRequiredSlot = [emp.m[1], emp.m[2]].map((w) => roleOf(w.trim(), `${file}:${emp.line}`));
  const lessonClauses = clauses.filter((c) => new RegExp(LESSON_NAME.source).test(c.raw));
  if (lessonClauses.length !== 1) throw new MinutePatternError(`${file}:${head.line}: ${lessonClauses.length} clauses under "${HEADING}" name a lesson in code marks ("\`Lesson <letter>\` means"); one is read`);
  const lessons = [...lessonClauses[0].raw.matchAll(LESSON_NAME)].map((m) => m[1]);
  if (new Set(lessons).size !== lessons.length) throw new MinutePatternError(`${file}:${clauseLines[lessonClauses[0].name]}: a lesson is named twice`);

  // The hand rows, by line and column.
  const tsv = parseTsv(where.text);
  if (tsv.header.join('\t') !== WHERE_HEADER) throw new MinutePatternError(`${where.path}: the header must be ${WHERE_HEADER.split('\t').join(', ')}`);
  const hand = new Map();
  for (const r of tsv.rows) {
    const [line, column, words = '', gives] = r.cells, at = `${where.path}:${r.line}`;
    if (!/^\d+$/.test(line ?? '')) throw new MinutePatternError(`${at}: "${line}" is no line of the plan`);
    if (!columns.some((c) => c.name === column)) throw new MinutePatternError(`${at}: "${column}" is no column of the table (${columns.map((c) => c.name).join('; ')})`);
    if (!GIVES.includes(gives)) throw new MinutePatternError(`${at}: "${gives}" is nothing a hand row gives (${GIVES.join(', ')})`);
    if (words.trim() === '') throw new MinutePatternError(`${at}: the row holds no words`);
    const k = `${line}\t${column}`;
    (hand.get(k) ?? hand.set(k, []).get(k)).push({ words: words.trim(), gives, line: r.line, used: false });
  }

  // A slot expression: slots by plus signs, alternatives by "or" and commas.
  const slotsOf = (text, at) => text.split(' + ').map((part) => {
    const raw = part.trim();
    let rest = raw;
    const words = [];
    for (;;) {
      const w = SLOT_WORDS.find((x) => rest.startsWith(`${x} `));
      if (!w) break;
      if (words.includes(w)) throw new MinutePatternError(`${at}: the slot "${raw}" says "${w}" twice`);
      words.push(w); rest = rest.slice(w.length + 1).trim();
    }
    const alternatives = rest.split(/,\s+or\s+|,\s+|\s+or\s+/).map((written) => {
      const w = written.trim();
      if (w === '') throw new MinutePatternError(`${at}: the slot "${raw}" holds an alternative of no words`);
      if (lessons.includes(w)) return { written: w, role: null, lesson: w };
      return { written: w, role: roleOf(w, `${at}: of the words "${text.trim()}"`), lesson: null };
    });
    const named = alternatives.map((a) => a.role ?? a.lesson);
    if (new Set(named).size !== named.length) throw new MinutePatternError(`${at}: the slot "${raw}" names an alternative twice`);
    return { alternatives, optional: words.includes(SLOT_WORDS[0]), known: words.includes(SLOT_WORDS[2]) || words.includes(SLOT_WORDS[3]), words, raw };
  });

  // One cell: its hand rows and its slot expressions, in order, and nothing else.
  const readCell = (raw, rowLine, column) => {
    const at = `${file}:${rowLine} (${column.name})`;
    const rowsOf = hand.get(`${rowLine}\t${column.name}`) ?? [];
    const cell = { raw, sameAs: null, only: null, notInRun: false, branches: [] };
    const used = [];
    let branch = null;
    const open = (levels) => { branch = { levels, boss: null, slots: [], rules: [], notes: [] }; cell.branches.push(branch); return branch; };
    const cur = () => branch ?? open(null);
    let pos = 0, next = 0, read = '';
    const skip = () => { while (pos < raw.length && /\s/.test(raw[pos])) pos++; };
    for (skip(); pos < raw.length; skip()) {
      const h = rowsOf[next];
      if (h && raw.startsWith(h.words, pos)) {
        h.used = true; used.push(h.line); next++; pos += h.words.length; read += h.words;
        const plain = h.words.replace(/^[\s.,;]+|[\s.,;]+$/g, '');
        if (h.gives === 'same') {
          const other = columns.find((c) => c !== column);
          cell.sameAs = other.name;
        } else if (h.gives === 'only') cell.only = plain;
        else if (h.gives === 'notInRun') cell.notInRun = true;
        else if (h.gives === 'levels') {
          const m = LEVELS.exec(h.words);
          if (!m) throw new MinutePatternError(`${where.path}:${h.line}: the words "${h.words}" give no "levels <n> and <n>" or "levels <n> to <n>"`);
          const from = Number(m[1]), to = Number(m[3]);
          if (!(from < to) || (m[2] === 'and' && to !== from + 1)) throw new MinutePatternError(`${at}: "${m[0]}" is no span of levels`);
          if (from < column.levels.from || to > column.levels.to) throw new MinutePatternError(`${at}: "${m[0]}" lies outside the column's levels ${column.levels.from} to ${column.levels.to}`);
          open({ from, to });
        } else if (h.gives === 'boss' || h.gives === 'bossIfScheduled') {
          const b = cur();
          if (b.boss || b.slots.length > 0) throw new MinutePatternError(`${at}: the words "${h.words}" of a boss stand after a boss or a slot of the same part`);
          b.boss = { words: plain, ifScheduled: h.gives === 'bossIfScheduled' };
        } else if (h.gives === 'note') cur().notes.push(plain);
        else {
          const b = cur(), rule = { rule: h.gives, words: plain };
          if (OF_SLOT.has(h.gives)) {
            if (b.slots.length === 0) throw new MinutePatternError(`${at}: the words "${h.words}" are of the slot before them and none stands there`);
            rule.slot = b.slots.length;
          }
          if (h.gives === 'goldEvent') {
            // The role the words bring in: the one role named in them that no slot of the part holds.
            const held = new Set(b.slots.flatMap((s) => s.alternatives.map((a) => a.role)));
            const brought = roles.filter((r) => new RegExp(`(?<![\\w-])${r}(?![\\w-])`).test(h.words) && !held.has(r));
            if (brought.length !== 1) throw new MinutePatternError(`${at}: the words "${h.words}" name ${brought.length} roles that no slot of the cell holds; the one the event brings is read`);
            rule.role = brought[0];
          }
          if (h.gives === 'scriptedEvent') {
            const m = SLOT_COUNTED.exec(h.words);
            if (!m) throw new MinutePatternError(`${at}: the words "${h.words}" count no slot ("slot <count word>")`);
            rule.slot = COUNT_WORDS.indexOf(m[1]);
            if (rule.slot < 1 || rule.slot > b.slots.length) throw new MinutePatternError(`${at}: the words "${h.words}" give slot ${rule.slot} and the cell holds ${b.slots.length} slots`);
          }
          if (h.gives === 'quiet') {
            const m = NAMED.exec(h.words);
            if (!m) throw new MinutePatternError(`${at}: the words "${h.words}" give no length with its name in code marks ("\`<name>\` <n> s")`);
            rule.name = m[1]; rule.value_s = Number(m[2]);
            if (Object.hasOwn(settings, m[1]) && settings[m[1]].value !== rule.value_s) throw new MinutePatternError(`${at}: the cell gives ${m[1]} ${m[2]} s, the setting stands at ${settings[m[1]].value}; the two differ`);
          }
          b.rules.push(rule);
        }
        continue;
      }
      // A slot expression: up to the next hand row's words, or to the cell's end.
      const end = h ? raw.indexOf(h.words, pos) : raw.length;
      if (end < 0) throw new MinutePatternError(`${at}: the cell no longer holds the words "${h.words}" of ${where.path}:${h.line} (the cell reads "${raw}")`);
      let text = raw.slice(pos, end).trim();
      // The full stop that ends the sentence after its last slot is no word.
      if (text.endsWith('.')) text = text.slice(0, -1);
      if (text.trim() === '') throw new MinutePatternError(`${at}: the cell "${raw}" holds signs that are no words between its hand rows`);
      const b = cur();
      if (b.slots.length > 0) throw new MinutePatternError(`${at}: the words "${text.trim()}" would be a second slot expression of one part of the cell; a hand row is missing in ${where.path}`);
      b.slots = slotsOf(text, at);
      read += raw.slice(pos, end); pos = end;
    }
    if (next < rowsOf.length) throw new MinutePatternError(`${at}: the cell no longer holds the words "${rowsOf[next].words}" of ${where.path}:${rowsOf[next].line} (the cell reads "${raw}")`);
    if (squeeze(read) !== squeeze(raw)) throw new MinutePatternError(`${at}: the cell reads "${raw}" and the reader took "${read}"; a word would be lost`);
    const kinds = [cell.sameAs !== null, cell.only !== null, cell.notInRun, cell.branches.length > 0].filter(Boolean).length;
    if (kinds !== 1) throw new MinutePatternError(`${at}: the cell "${raw}" is ${kinds} things at once (the other run's cell, a row of no arrivals, no row of the run, slots); one is read`);
    for (const b of cell.branches) {
      if (b.slots.length === 0) throw new MinutePatternError(`${at}: a part of the cell "${raw}" holds no slot`);
    }
    if (cell.branches.length > 1) {
      const spans = cell.branches.map((b) => b.levels);
      if (spans.some((s) => s === null)) throw new MinutePatternError(`${at}: the cell "${raw}" holds ${cell.branches.length} parts and one of them names no levels`);
      spans.forEach((s, i) => { if (i > 0 && s.from !== spans[i - 1].to + 1) throw new MinutePatternError(`${at}: the parts of the cell "${raw}" leave a level between ${spans[i - 1].to} and ${s.from} or name one twice`); });
      if (spans[0].from !== column.levels.from || spans[spans.length - 1].to !== column.levels.to) throw new MinutePatternError(`${at}: the parts of the cell "${raw}" hold levels ${spans[0].from} to ${spans[spans.length - 1].to} and the column levels ${column.levels.from} to ${column.levels.to}`);
    }
    return { cell, whereLines: used };
  };

  const rows = [], rowProv = [];
  for (const r of table.rows) {
    if (r.cells.length !== 3) throw new MinutePatternError(`${file}:${r.line}: the row has ${r.cells.length} cells; three are read`);
    const m = START.exec(r.cells[0]);
    if (!m) throw new MinutePatternError(`${file}:${r.line}: the cell "${r.cells[0]}" does not read "<n> s (<m>:<ss>)"`);
    const startS = Number(m[1]), clock = `${m[2]}:${m[3]}`;
    const last = rows[rows.length - 1];
    if (last && !(startS > last.startS)) throw new MinutePatternError(`${file}:${r.line}: the row starts at ${startS} s, not after the row before it (${last.startS} s)`);
    const made = columns.map((c, i) => readCell(r.cells[i + 1], r.line, c));
    const cells = made.map((x) => x.cell);
    // "Same.": the cell is the other run's cell of the row, slot for slot.
    cells.forEach((cell, i) => {
      if (cell.sameAs === null) return;
      const other = cells[columns.findIndex((c) => c.name === cell.sameAs)];
      if (other.sameAs !== null || other.branches.length === 0) throw new MinutePatternError(`${file}:${r.line}: the cell of "${columns[i].name}" is the same as a cell that holds no slots of its own`);
      if (other.branches.some((b) => b.levels !== null)) throw new MinutePatternError(`${file}:${r.line}: the cell of "${columns[i].name}" is the same as a cell whose parts are by levels of the other run`);
      cell.branches = JSON.parse(JSON.stringify(other.branches));
    });
    rows.push({ startS, clock, cells });
    rowProv.push({ line: r.line, whereLines: made.map((x) => x.whereLines) });
  }
  if (rows.length === 0) throw new MinutePatternError(`${file}:${table.line}: the table under "${HEADING}" has no row`);
  for (const list of hand.values()) for (const h of list) if (!h.used) throw new MinutePatternError(`${where.path}:${h.line}: the plan's table has no cell at that line and column, or the cell no longer holds the words "${h.words}"`);
  // Each run: its rows go on to its length, its last row with arrivals or without stands at its length, and past
  // it the run has no row.
  columns.forEach((c, i) => {
    for (const row of rows) {
      const cell = row.cells[i], at = `${file}:${rowProv[rows.indexOf(row)].line} (${c.name})`;
      if (row.startS > c.lengthS && !cell.notInRun) throw new MinutePatternError(`${at}: a row of ${row.startS} s stands in a run of ${c.lengthS} s`);
      if (row.startS <= c.lengthS && cell.notInRun) throw new MinutePatternError(`${at}: the run of ${c.lengthS} s has no row at ${row.startS} s`);
      if ((row.startS === c.lengthS) !== (cell.only !== null)) throw new MinutePatternError(`${at}: ${cell.only !== null ? `the row of no arrivals ("${cell.only}") stands at ${row.startS} s and the run ends at ${c.lengthS} s` : `the run ends at ${row.startS} s and its row there holds arrivals`}`);
    }
  });

  // The rows of each run as its reader walks them (asked by the enemies' agent, Dec 3, 2026, 5:05 PM MT): one
  // for each part of a cell, in written order, a cell of two parts two rows of one start; a row of no arrivals
  // with no slot and its words in `only`; a row the run does not have left out.
  const has = (b, rule) => b.rules.some((x) => x.rule === rule);
  const runs = columns.map((c, i) => rows.flatMap((row) => {
    const cell = row.cells[i];
    if (cell.notInRun) return [];
    const blank = { startS: row.startS, levels: { ...c.levels }, slots: [], bossFirst: false, ifScheduled: false, eliteInWave: false, noOptionalThird: false, noNewRole: false, oneSupport: false, safeGap: false, quietLast: null, quietLastS: null, event: null, only: null, raw: cell.raw };
    if (cell.only !== null) return [{ ...blank, only: cell.only }];
    return cell.branches.map((b) => {
      const events = b.rules.filter((x) => x.rule === 'goldEvent' || x.rule === 'scriptedEvent');
      if (events.length > 1) throw new MinutePatternError(`${file}:${rowProv[rows.indexOf(row)].line} (${c.name}): the cell holds ${events.length} events that take a slot; one is read`);
      const e = events[0], gold = e?.rule === 'goldEvent';
      const lastNon = gold ? LAST_OCCUPIED.exec(e.words) : null;
      if (gold && !lastNon) throw new MinutePatternError(`${file}:${rowProv[rows.indexOf(row)].line} (${c.name}): the words "${e.words}" no longer say which slot the gold event takes ("for the last occupied non-<role> slot")`);
      if (lastNon && !roles.includes(lastNon[1])) throw new MinutePatternError(`${file}:${rowProv[rows.indexOf(row)].line} (${c.name}): the words "${e.words}" rule out "${lastNon[1]}", no role of the file's headings`);
      const quiet = b.rules.find((x) => x.rule === 'quiet');
      return {
        ...blank,
        levels: { ...(b.levels ?? c.levels) },
        slots: b.slots.map((s, n) => ({ optional: s.optional, afterLessonBeat: b.rules.some((x) => x.rule === 'afterLessonBeat' && x.slot === n + 1), alternatives: s.alternatives.map((a) => ({ role: a.role ?? a.lesson, known: s.known })) })),
        bossFirst: b.boss !== null,
        ifScheduled: b.boss?.ifScheduled === true,
        eliteInWave: has(b, 'scheduledElite'),
        noOptionalThird: has(b, 'noOptionalSlot'),
        noNewRole: has(b, 'noNewRole'),
        // "add only one support", and a slot that says "one" before its alternatives.
        oneSupport: has(b, 'oneSupport') || b.slots.some((s) => s.words.includes(SLOT_WORDS[1])),
        safeGap: has(b, 'safeGap'),
        quietLast: quiet?.name ?? null,
        quietLastS: quiet?.value_s ?? null,
        event: e ? { kind: gold ? 'gold' : 'scripted', slot: gold ? lastOccupiedSlot(lastNon[1]) : e.slot, body: gold ? e.role : null, safeExit: SAFE_EXIT.test(e.words) } : null,
      };
    });
  }));

  return {
    value: { columns, roles, lessons, supports, emptyRequiredSlot, clauses, rows, runs },
    provenance: {
      file, line: table.line, headingLine: head.line, ownsLine: owns.line, columnsLine: which.line, where: where.path,
      clauses: clauseLines, supportsLine: sup.line, emptyRequiredSlotLine: emp.line, lessonsLine: clauseLines[lessonClauses[0].name],
      rows: rowProv, handRows: tsv.rows.length,
      how: `the table under the heading "${HEADING}": a row by its start; a cell of a run by its slot expression ("A + B or C + optional D": a slot for each plus sign, an alternative for each "or" or comma, in written order; a role by its whole name or by the one word of it no other role bears; a lesson by the name the clause gives in code marks) and, for every other word of it, by the hand rows of ${where.path} (the plan's line, the column, the words, what they give); a cell that holds a word neither reads stops the build`,
    },
  };
}
