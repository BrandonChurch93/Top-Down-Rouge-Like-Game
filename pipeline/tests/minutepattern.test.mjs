// The minute pattern inside a level (views.minutePattern): the view against the plan's own table, read here
// again, and every fault by name. No role, no start and no word of a row is typed here: each expected one is
// read from the plan's lines, the hand rows of pipeline/minute-pattern.where.tsv or the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { parseTsv } from '../lib/util.mjs';
import { readMinutePattern, MinutePatternError, GIVES, HEADING, WHERE_HEADER } from '../lib/minutepattern.mjs';

const views = loadData('views.json'), prov = loadData('provenance/views.json').minutePattern;
const settings = loadData('settings.json'), rosters = loadData('rosters.json');
const planText = recordText(prov.file), whereText = fs.readFileSync(path.join(ROOT, prov.where), 'utf8');
const rosterRoles = [...new Set(rosters.lands.flatMap((l) => l.bodies.map((b) => b.fields.Behaviour.raw)))];
const made = (o = {}) => readMinutePattern({ file: prov.file, ...parseMd(o.plan ?? planText) }, o.settings ?? settings, { path: prov.where, text: o.where ?? whereText }, o.rosterRoles ?? rosterRoles);
const fails = (o, re) => assert.throws(() => made(o), (e) => e instanceof MinutePatternError && re.test(e.message), String(re));
const planLines = planText.split('\n');
/** The plan with one line changed. */
const withLine = (n, f) => ({ plan: planLines.map((l, i) => (i === n - 1 ? f(l) : l)).join('\n') });
/** The hand rows with some left out or changed. */
const whereLines = whereText.split('\n');
const withWhere = (f) => ({ where: whereLines.map((l, i) => f(l, i + 1)).filter((l) => l !== null).join('\n') });
const clone = (v) => JSON.parse(JSON.stringify(v));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hand = parseTsv(whereText);
const cellsOf = (n) => planLines[n - 1].split('|').slice(1, -1).map((c) => c.trim());

test('minute pattern: the view is what the reader makes of the plan; every row is a row of the plan\'s table under its heading, every cell the cell as written, every start the row\'s own seconds and its clock', () => {
  const view = views.minutePattern, m = made();
  assert.deepEqual(m.value, view);
  assert.deepEqual(clone(m.provenance), prov);
  assert.equal(planLines[prov.headingLine - 1].replace(/^#+\s*/, ''), HEADING);
  assert.deepEqual(cellsOf(prov.line).slice(1), view.columns.map((c) => c.name));
  // every row of the table between its header and the next blank line, and no other
  const tableRows = [];
  for (let n = prov.line + 2; (planLines[n - 1] ?? '').startsWith('|'); n++) tableRows.push(n);
  assert.deepEqual(prov.rows.map((r) => r.line), tableRows);
  assert.equal(view.rows.length, tableRows.length);
  view.rows.forEach((row, i) => {
    const cells = cellsOf(prov.rows[i].line);
    assert.equal(cells[0], `${row.startS} s (${row.clock})`);
    const [min, sec] = row.clock.split(':').map(Number);
    assert.equal(min * 60 + sec, row.startS, cells[0]);
    row.cells.forEach((cell, c) => assert.equal(cell.raw, cells[c + 1]));
  });
  // a column is as long as its setting, the name of which the section's own sentence gives in code marks
  for (const c of view.columns) {
    assert.equal(settings[c.lengthSetting].value, c.lengthS);
    assert.ok(planLines[prov.columnsLine - 1].includes(`\`${c.lengthSetting}\``));
    assert.ok(c.name.startsWith(`${c.lengthS} s run`));
  }
  assert.equal(view.rows[view.rows.length - 1].startS, Math.max(...view.columns.map((c) => c.lengthS)));
  assert.equal(view.rows[0].startS, 0);
  console.log(`minute pattern: ${view.rows.length} rows of ${view.columns.length} runs, ${view.runs.map((r) => r.length).join(' and ')} rows a run, ${view.roles.length} roles, ${prov.handRows} hand rows`);
});

test('minute pattern: every role a slot names is a heading of the file and the role of a body of the rosters; every written word of an alternative stands in its cell; the lessons, the supports and the order of an empty required slot are the words of their clauses', () => {
  const view = views.minutePattern;
  const heads = parseMd(planText).headings.map((h) => h.text);
  for (const r of view.roles) assert.ok(heads.includes(r), r);
  let slots = 0, alternatives = 0;
  for (const row of view.rows) for (const cell of row.cells) for (const b of cell.branches) for (const s of b.slots) {
    slots++;
    // a cell that repeats the other run's holds that cell's slots
    assert.ok((cell.sameAs === null ? cell.raw : row.cells[view.columns.findIndex((c) => c.name === cell.sameAs)].raw).includes(s.raw), s.raw);
    assert.equal(s.optional, /\boptional\b/.test(s.raw), s.raw);
    assert.equal(s.known, /\b(known|familiar)\b/.test(s.raw), s.raw);
    for (const a of s.alternatives) {
      alternatives++;
      assert.ok(s.raw.includes(a.written), a.written);
      assert.ok((a.role === null) !== (a.lesson === null), a.written);
      if (a.role !== null) {
        assert.ok(view.roles.includes(a.role) && rosterRoles.includes(a.role), a.role);
        assert.ok(a.role === a.written || a.role.split(' ').includes(a.written), a.written);
      } else {
        assert.ok(view.lessons.includes(a.lesson) && a.lesson === a.written, a.written);
      }
    }
  }
  assert.ok(slots > 0 && alternatives >= slots);
  const clause = (line) => planLines[line - 1];
  for (const l of view.lessons) assert.ok(clause(prov.lessonsLine).includes(`\`${l}\``), l);
  assert.ok(view.lessons.length > 0);
  for (const r of view.supports) assert.ok(view.roles.includes(r) && clause(prov.supportsLine).includes(r), r);
  assert.ok(view.supports.length > 1);
  // "tries an eligible unused <first> and then <second>": the two in the order the clause writes them
  const at = view.emptyRequiredSlot.map((r) => clause(prov.emptyRequiredSlotLine).indexOf(`unused ${r}`) + clause(prov.emptyRequiredSlotLine).indexOf(`then ${r}`));
  assert.ok(view.emptyRequiredSlot.length > 1 && at.every((x) => x >= 0) && at.every((x, i) => i === 0 || x > at[i - 1]));
  view.clauses.forEach((c) => assert.ok(clause(prov.clauses[c.name]).startsWith(`- **${c.name}**: `) && clause(prov.clauses[c.name]).endsWith(c.raw), c.name));
  console.log(`minute pattern: ${slots} slots of ${alternatives} alternatives, ${view.clauses.length} clauses`);
});

test('minute pattern: every hand row stands at a row of the table, names a column of it, holds words that stand in that cell, and gives one thing of the closed list; every cell is read whole (its slots and its hand rows leave no word)', () => {
  const view = views.minutePattern;
  assert.equal(hand.header.join('\t'), WHERE_HEADER);
  assert.equal(hand.rows.length, prov.handRows);
  const used = new Set();
  for (const r of hand.rows) {
    const [line, column, words, gives] = r.cells;
    const i = prov.rows.findIndex((x) => String(x.line) === line), c = view.columns.findIndex((x) => x.name === column);
    assert.ok(i >= 0 && c >= 0, `${prov.where}:${r.line}`);
    assert.ok(cellsOf(Number(line))[c + 1].includes(words.trim()), `${prov.where}:${r.line}`);
    assert.ok(GIVES.includes(gives), gives);
    assert.ok(prov.rows[i].whereLines[c].includes(r.line), `${prov.where}:${r.line}`);
    used.add(gives);
  }
  // what the hand rows leave of a cell is its slot expressions: every word of what is left is a role's, a lesson's or a slot's own
  const squeeze = (s) => s.replace(/[\s.,;]+/g, ' ').trim();
  view.rows.forEach((row, i) => row.cells.forEach((cell, c) => {
    let left = cell.raw;
    for (const n of prov.rows[i].whereLines[c]) { const w = hand.rows.find((r) => r.line === n).cells[2].trim(); assert.ok(left.includes(w), w); left = left.replace(w, ' + '); }
    const want = cell.branches.flatMap((b) => b.slots.map((s) => squeeze(s.raw))).filter(Boolean);
    const got = left.split('+').map(squeeze).filter(Boolean);
    assert.deepEqual(got, cell.sameAs === null ? want : [], `${prov.file}:${prov.rows[i].line}`);
  }));
  console.log(`minute pattern: the hand rows give ${[...used].sort().join(', ')}`);
});

test('minute pattern: the rows of a run are the parts of its cells in written order, a cell of two parts two rows of one start, a row the run does not have left out, a row of no arrivals with its words and no slot; every mark of a row is a rule its cell holds', () => {
  const view = views.minutePattern;
  view.columns.forEach((col, c) => {
    const want = [];
    for (const row of view.rows) {
      const cell = row.cells[c];
      if (cell.notInRun) continue;
      if (cell.only !== null) { want.push({ startS: row.startS, levels: col.levels, slots: 0, only: cell.only, raw: cell.raw, b: null }); continue; }
      for (const b of cell.branches) want.push({ startS: row.startS, levels: b.levels ?? col.levels, slots: b.slots.length, only: null, raw: cell.raw, b });
    }
    const run = view.runs[c];
    assert.equal(run.length, want.length);
    run.forEach((r, i) => {
      const w = want[i], rules = (w.b?.rules ?? []).map((x) => x.rule);
      assert.deepEqual({ startS: r.startS, levels: r.levels, slots: r.slots.length, only: r.only, raw: r.raw }, { startS: w.startS, levels: w.levels, slots: w.slots, only: w.only, raw: w.raw });
      r.slots.forEach((s, n) => {
        const from = w.b.slots[n];
        assert.equal(s.optional, from.optional);
        assert.deepEqual(s.alternatives, from.alternatives.map((a) => ({ role: a.role ?? a.lesson, known: from.known })));
        assert.equal(s.afterLessonBeat, w.b.rules.some((x) => x.rule === 'afterLessonBeat' && x.slot === n + 1));
      });
      assert.equal(r.bossFirst, (w.b?.boss ?? null) !== null);
      assert.equal(r.ifScheduled, w.b?.boss?.ifScheduled === true);
      assert.equal(r.ifScheduled, rules.includes('otherwisePair'));
      assert.equal(r.eliteInWave, rules.includes('scheduledElite'));
      assert.equal(r.noOptionalThird, rules.includes('noOptionalSlot'));
      if (r.noOptionalThird) assert.ok(r.slots.every((s) => !s.optional));
      assert.equal(r.noNewRole, rules.includes('noNewRole'));
      assert.equal(r.oneSupport, rules.includes('oneSupport') || (w.b?.slots ?? []).some((s) => /\bone\b/.test(s.raw)));
      if (r.oneSupport) assert.ok(r.slots.some((s) => s.alternatives.every((a) => view.supports.includes(a.role))));
      assert.equal(r.safeGap, rules.includes('safeGap'));
      const quiet = (w.b?.rules ?? []).find((x) => x.rule === 'quiet');
      assert.equal(r.quietLast, quiet?.name ?? null);
      assert.equal(r.quietLastS, quiet?.value_s ?? null);
      if (quiet) assert.ok(new RegExp(`\`${esc(quiet.name)}\` ${quiet.value_s} s\\b`).test(r.raw));
      const ev = (w.b?.rules ?? []).filter((x) => x.rule === 'goldEvent' || x.rule === 'scriptedEvent');
      assert.equal(r.event === null, ev.length === 0);
      if (r.event) {
        assert.equal(r.event.kind === 'gold', ev[0].rule === 'goldEvent');
        assert.ok(ev[0].words.includes(r.event.kind));
        assert.equal(r.event.safeExit, ev[0].words.includes('safe exit'));
        if (r.event.kind === 'gold') {
          assert.equal(r.event.body, ev[0].role);
          assert.ok(view.roles.includes(r.event.body) && ev[0].words.includes(r.event.body) && r.slots.every((s) => s.alternatives.every((a) => a.role !== r.event.body)));
          const ruledOut = view.roles.find((role) => r.event.slot === `lastOccupiedNon${role.replace(/ /g, '')}`);
          assert.ok(ruledOut && ev[0].words.includes(`non-${ruledOut} slot`));
        } else {
          assert.equal(r.event.body, null);
          assert.ok(Number.isInteger(r.event.slot) && r.event.slot >= 1 && r.event.slot <= r.slots.length);
        }
      }
    });
    // a run's rows start at nought, end at the run's length with a row of no arrivals, and hold every level of the run at every start
    assert.equal(run[0].startS, 0);
    assert.equal(run[run.length - 1].startS, col.lengthS);
    assert.ok(run[run.length - 1].only !== null && run.slice(0, -1).every((r) => r.only === null && r.slots.length > 0));
    for (const s of new Set(run.map((r) => r.startS))) {
      const parts = run.filter((r) => r.startS === s);
      assert.equal(parts[0].levels.from, col.levels.from);
      assert.equal(parts[parts.length - 1].levels.to, col.levels.to);
      parts.forEach((p, i) => { if (i > 0) assert.equal(p.levels.from, parts[i - 1].levels.to + 1); });
    }
  });
});

test('minute pattern: a line of the plan that no longer reads as its hand row holds, a hand row left out, a word of a cell that is no role, a role no body of the rosters bears, a column whose length is not its setting\'s and a hand row that gives nothing of the list each stop the build by name', () => {
  const view = views.minutePattern;
  // every hand row in turn: its words changed in the plan's line stop the build with the hand row's own place
  for (const r of hand.rows) {
    const [line, , words] = r.cells, w = words.trim();
    const letter = /[a-z]/.exec(w);
    const changed = w.replace(letter[0], letter[0] === 'x' ? 'y' : 'x');
    fails(withLine(Number(line), (l) => l.replace(w, changed)), new RegExp(`${esc(prov.file)}:${line} .*|${esc(prov.where)}:${r.line}\\b`));
  }
  // every hand row in turn left out: the words it held are no slot
  for (const r of hand.rows) fails(withWhere((l, n) => (n === r.line ? null : l)), new RegExp(`${esc(prov.file)}:${r.cells[0]}\\b`));
  // every row of the table in turn: a role of it misspelt is no role
  view.rows.forEach((row, i) => {
    const n = prov.rows[i].line, a = row.cells.flatMap((c) => c.branches.flatMap((b) => b.slots.flatMap((s) => s.alternatives))).find((x) => x.role !== null);
    if (!a) return;
    fails(withLine(n, (l) => l.replace(a.written, `${a.written}q`)), new RegExp(`${esc(prov.file)}:${n}\\b`));
  });
  const role = view.rows.flatMap((row) => row.cells.flatMap((c) => c.branches.flatMap((b) => b.slots.flatMap((s) => s.alternatives.map((a) => a.role))))).find(Boolean);
  fails({ rosterRoles: rosterRoles.filter((r) => r !== role) }, new RegExp(`"${esc(role)}" is the role of no body of the rosters`));
  const col = view.columns[0];
  fails({ settings: { ...settings, [col.lengthSetting]: { ...settings[col.lengthSetting], value: col.lengthS + 1 } } }, new RegExp(`the setting ${col.lengthSetting} stands at ${col.lengthS + 1}; the two differ`));
  const { [col.lengthSetting]: _gone, ...rest } = settings;
  fails({ settings: rest }, new RegExp(`the data holds no setting ${col.lengthSetting}`));
  const first = hand.rows[0];
  fails(withWhere((l, n) => (n === first.line ? l.replace(/\t[^\t]*$/, '\tzz') : l)), new RegExp(`${esc(prov.where)}:${first.line}: "zz" is nothing a hand row gives`));
  // a hand row moved to a line that is no row of the table: its cell misses it, or the row stands at no cell
  fails(withWhere((l, n) => (n === first.line ? l.replace(/^\d+/, String(prov.headingLine)) : l)), new RegExp(`${esc(prov.where)}:${first.line}\\b|${esc(prov.file)}:${first.cells[0]}\\b`));
  fails(withWhere((l, n) => (n === 1 ? `${l}\tmore` : l)), /the header must be/);
  // a row's start that is not after the row before it, a heading that is gone, a second table
  const second = prov.rows[1].line;
  fails(withLine(second, (l) => l.replace(/\| *\d+ s \(/, '| 0 s (')), new RegExp(`${esc(prov.file)}:${second}\\b`));
  fails(withLine(prov.headingLine, (l) => `${l} of old`), /0 headings read/);
  // a row added past the run's end, and a cell of the long run emptied to the words of the short one's
  const lastLine = prov.rows[prov.rows.length - 1].line, notIn = view.rows[view.rows.length - 1].cells.find((c) => c.notInRun);
  const only = view.rows[view.rows.length - 1].cells.find((c) => c.only !== null);
  fails(withLine(lastLine, (l) => l.replace(only.raw, notIn.raw)), new RegExp(`${esc(prov.file)}:${lastLine}\\b`));
});

// A made-up pattern (the lead's pb51 sweep, Dec 10, 2026): one-line changes of the reader that no test above
// caught are caught here. No role, length, level or word of the game: every heading, sentence, cell and hand row
// is made here, and what the reader makes of them is written out by hand.
const LEFT = '20 s run (levels 1 to 6)', RIGHT = '30 s run (level 7)';
const OWNS_SAID = 'This section owns eligible roles and slot order below.';
const MADE_PLAN = [
  '# Made-up behaviours',
  '### Pack Biter',
  '#### Hook, Pack Biter',
  '### Slow Heavy',
  'Words between.',
  '#### Card, Slow Heavy',
  '### Far Spitter',
  '#### Card, Far Spitter',
  '### Healer',
  '#### Card, Healer',
  '### Gold Carrier',
  '#### Card, Gold Carrier',
  '### No Card',
  '#### A card of another name',
  '### Last',
  '#### Card, No Card',
  '## Not a role',
  '#### Card, Not a role',
  `- ${OWNS_SAID}`,
  `## ${HEADING}`,
  `${OWNS_SAID} Levels 1 to 6 use the left column (\`short_run_s\`); level 7 uses the right (\`long_run_s\`).`,
  '- **Lesson slots**: `Lesson A` means the first; `Lesson B` means the second.',
  '- **Supports**: Do not choose the same support (Healer, Spitter) in consecutive blocks.',
  '- **Empty**: An empty required slot tries an eligible unused Biter and then Heavy; then none.',
  `| Start | ${LEFT} | ${RIGHT} |`,
  '| --- | --- | --- |',
  '| 0 s (0:00) | Biter + optional Heavy or Spitter. | Same. |',
  '| 10 s (0:10) | In levels 1 and 2: known Biter, Heavy, or Spitter + Lesson A after the beat. In levels 3 to 6: boss first, then one Healer or Spitter + familiar Heavy with a safe gap; add only one support. | Boss if it has one, then Biter + Lesson B; otherwise the pair. No optional slot. No new role. |',
  '| 20 s (0:20) | Level ends. | Biter + Heavy; the gold event brings a Gold Carrier for the last occupied non-Slow Heavy slot if it has a safe exit; a scheduled elite joins; quiet for `quiet_last_s` 5 s; slow pace. |',
  '| 25 s (0:25) | Not in this run. | Heavy + Biter; the scripted event takes slot two. |',
  '| 30 s (0:30) | Not in this run. | Level ends. |',
  '',
  'Words after the table.',
  '### Tail',
  '#### A card of no role',
];
const GOLD = '; the gold event brings a Gold Carrier for the last occupied non-Slow Heavy slot if it has a safe exit';
// the hand rows: the start of the plan's row, the column, the words, what they give
const MADE_HAND = [
  ['| 0 s', RIGHT, 'Same.', 'same'],
  ['| 10 s', LEFT, 'In levels 1 and 2:', 'levels'],
  ['| 10 s', LEFT, 'after the beat.', 'afterLessonBeat'],
  ['| 10 s', LEFT, 'In levels 3 to 6:', 'levels'],
  ['| 10 s', LEFT, 'boss first, then', 'boss'],
  ['| 10 s', LEFT, 'with a safe gap', 'safeGap'],
  ['| 10 s', LEFT, '; add only one support.', 'oneSupport'],
  ['| 10 s', RIGHT, 'Boss if it has one, then', 'bossIfScheduled'],
  ['| 10 s', RIGHT, '; otherwise the pair.', 'otherwisePair'],
  ['| 10 s', RIGHT, 'No optional slot.', 'noOptionalSlot'],
  ['| 10 s', RIGHT, 'No new role.', 'noNewRole'],
  ['| 20 s', LEFT, 'Level ends.', 'only'],
  ['| 20 s', RIGHT, GOLD, 'goldEvent'],
  ['| 20 s', RIGHT, '; a scheduled elite joins', 'scheduledElite'],
  ['| 20 s', RIGHT, '; quiet for `quiet_last_s` 5 s', 'quiet'],
  ['| 20 s', RIGHT, '; slow pace.', 'note'],
  ['| 25 s', LEFT, 'Not in this run.', 'notInRun'],
  ['| 25 s', RIGHT, '; the scripted event takes slot two.', 'scriptedEvent'],
  ['| 30 s', LEFT, 'Not in this run.', 'notInRun'],
  ['| 30 s', RIGHT, 'Level ends.', 'only'],
];
const MADE_SETTINGS = { short_run_s: { value: 20 }, long_run_s: { value: 30 }, quiet_last_s: { value: 5 } };
const MADE_ROLES = ['Pack Biter', 'Slow Heavy', 'Far Spitter', 'Healer', 'Gold Carrier'];
const MADE_FILE = 'made-up/B.md', MADE_WHERE = 'made-up.where.tsv';
const lineOf = (plan, start) => { const i = plan.findIndex((l) => l.startsWith(start)); assert.ok(i >= 0, start); return i + 1; };
/** The made-up pattern read, with a plan, hand rows, settings or roles of the rosters put in the place of the made-up ones. */
const madeUp = ({ plan = MADE_PLAN, hand = MADE_HAND, settings: s = MADE_SETTINGS, roles = MADE_ROLES, header = WHERE_HEADER } = {}) => readMinutePattern(
  { file: MADE_FILE, ...parseMd(plan.join('\n')) }, s,
  { path: MADE_WHERE, text: `${[header, ...hand.map(([start, ...rest]) => [typeof start === 'string' && start.startsWith('|') ? lineOf(plan, start) : start, ...rest].join('\t'))].join('\n')}\n` }, roles);
/** The made-up plan with the one line that starts so changed (or, with null, left out), and lines added after another. */
const planWith = (start, f, plan = MADE_PLAN) => { const n = lineOf(plan, start); return plan.flatMap((l, i) => (i === n - 1 ? [f === null ? null : f(l)].flat().filter((x) => x !== null) : [l])); };
/** The made-up hand rows with the row of these words changed, left out (null), or with rows added after it. */
const handWith = (words, f, hand = MADE_HAND) => { assert.equal(hand.filter((r) => r[2] === words).length, 1, words); return hand.flatMap((r) => (r[2] === words ? [f === null ? null : f(r)].flat().filter((x) => x !== null).reduce((rows, x) => (Array.isArray(x) ? [...rows, x] : rows), []) : [r])); };
/** The line of the hand rows' file at which the row of these words stands (the header is line 1). */
const handLine = (words, hand = MADE_HAND) => hand.findIndex((r) => r[2] === words) + 2;
const stopsBy = (o, message) => assert.throws(() => madeUp(o), (e) => { assert.ok(e instanceof MinutePatternError, String(e.stack)); assert.equal(e.message, message); return true; });

test('minute pattern, made-up: the roles are the third-level headings with a card of their own name under them; the columns, clauses, lessons, supports and the cells of every row, slot by slot and rule by rule, are what the lines say', () => {
  const r = madeUp(), v = r.value, p = r.provenance;
  // a heading of another level, a heading whose card stands under a later heading, a heading with a card of another name and the file's last heading are no roles
  assert.deepEqual(v.roles, ['Pack Biter', 'Slow Heavy', 'Far Spitter', 'Healer', 'Gold Carrier']);
  assert.deepEqual(v.columns, [
    { name: LEFT, lengthS: 20, lengthSetting: 'short_run_s', levels: { from: 1, to: 6 } },
    { name: RIGHT, lengthS: 30, lengthSetting: 'long_run_s', levels: { from: 7, to: 7 } },
  ]);
  // the bullet above the heading is no clause of the pattern, and its words are no second saying of who owns
  assert.deepEqual(v.clauses, [
    { name: 'Lesson slots', raw: '`Lesson A` means the first; `Lesson B` means the second.' },
    { name: 'Supports', raw: 'Do not choose the same support (Healer, Spitter) in consecutive blocks.' },
    { name: 'Empty', raw: 'An empty required slot tries an eligible unused Biter and then Heavy; then none.' },
  ]);
  assert.deepEqual([v.lessons, v.supports, v.emptyRequiredSlot], [['Lesson A', 'Lesson B'], ['Healer', 'Far Spitter'], ['Pack Biter', 'Slow Heavy']]);
  const role = (written, name) => ({ written, role: name, lesson: null }), lesson = (name) => ({ written: name, role: null, lesson: name });
  const biter = role('Biter', 'Pack Biter'), heavy = role('Heavy', 'Slow Heavy'), spitter = role('Spitter', 'Far Spitter'), healer = role('Healer', 'Healer');
  const slot = (raw, alternatives, words = []) => ({ alternatives, optional: false, known: false, words, raw });
  const cell = (raw, more) => ({ raw, sameAs: null, only: null, notInRun: false, branches: [], ...more });
  const part = (slots, more = {}) => ({ levels: null, boss: null, slots, rules: [], notes: [], ...more });
  const cellAt = (start, c) => v.rows[lineOf(MADE_PLAN, start) - lineOf(MADE_PLAN, '| 0 s')].cells[c];
  const rawAt = (start, c) => MADE_PLAN[lineOf(MADE_PLAN, start) - 1].split(' | ')[c + 1].replace(/ \|$/, '');
  assert.deepEqual(v.rows.map((row) => [row.startS, row.clock]), [[0, '0:00'], [10, '0:10'], [20, '0:20'], [25, '0:25'], [30, '0:30']]);
  // slots by plus signs, alternatives by "or" and commas, a slot's own words before its alternatives; "Same." holds the other run's slots
  const first = [part([slot('Biter', [biter]), { ...slot('optional Heavy or Spitter', [heavy, spitter], ['optional']), optional: true }])];
  assert.deepEqual(cellAt('| 0 s', 0), cell('Biter + optional Heavy or Spitter.', { branches: first }));
  assert.deepEqual(cellAt('| 0 s', 1), cell('Same.', { sameAs: LEFT, branches: first }));
  // two parts by their levels; the words of a slot ("after the beat", "with a safe gap") are of the slot before them, by its count
  assert.deepEqual(cellAt('| 10 s', 0), cell(rawAt('| 10 s', 0), { branches: [
    part([{ ...slot('known Biter, Heavy, or Spitter', [biter, heavy, spitter], ['known']), known: true }, slot('Lesson A', [lesson('Lesson A')])],
      { levels: { from: 1, to: 2 }, rules: [{ rule: 'afterLessonBeat', words: 'after the beat', slot: 2 }] }),
    part([slot('one Healer or Spitter', [healer, spitter], ['one']), { ...slot('familiar Heavy', [heavy], ['familiar']), known: true }],
      { levels: { from: 3, to: 6 }, boss: { words: 'boss first, then', ifScheduled: false }, rules: [{ rule: 'safeGap', words: 'with a safe gap', slot: 2 }, { rule: 'oneSupport', words: 'add only one support' }] }),
  ] }));
  assert.deepEqual(cellAt('| 10 s', 1), cell(rawAt('| 10 s', 1), { branches: [part([slot('Biter', [biter]), slot('Lesson B', [lesson('Lesson B')])], {
    boss: { words: 'Boss if it has one, then', ifScheduled: true },
    rules: [{ rule: 'otherwisePair', words: 'otherwise the pair' }, { rule: 'noOptionalSlot', words: 'No optional slot' }, { rule: 'noNewRole', words: 'No new role' }],
  })] }));
  assert.deepEqual(cellAt('| 20 s', 0), cell('Level ends.', { only: 'Level ends' }));
  // the gold event brings the one role of its words that no slot holds; the quiet has its name and its length; a note is no rule
  assert.deepEqual(cellAt('| 20 s', 1), cell(rawAt('| 20 s', 1), { branches: [part([slot('Biter', [biter]), slot('Heavy', [heavy])], {
    rules: [
      { rule: 'goldEvent', words: 'the gold event brings a Gold Carrier for the last occupied non-Slow Heavy slot if it has a safe exit', role: 'Gold Carrier' },
      { rule: 'scheduledElite', words: 'a scheduled elite joins' },
      { rule: 'quiet', words: 'quiet for `quiet_last_s` 5 s', name: 'quiet_last_s', value_s: 5 },
    ],
    notes: ['slow pace'],
  })] }));
  assert.deepEqual(cellAt('| 25 s', 0), cell('Not in this run.', { notInRun: true }));
  assert.deepEqual(cellAt('| 25 s', 1), cell(rawAt('| 25 s', 1), { branches: [part([slot('Heavy', [heavy]), slot('Biter', [biter])], { rules: [{ rule: 'scriptedEvent', words: 'the scripted event takes slot two', slot: 2 }] })] }));
  assert.deepEqual(cellAt('| 30 s', 0), cell('Not in this run.', { notInRun: true }));
  assert.deepEqual(cellAt('| 30 s', 1), cell('Level ends.', { only: 'Level ends' }));
  // where each thing stands: the lines of the made-up plan, and for every cell the lines of its hand rows in the order of its words
  const { how, ...places } = p;
  assert.ok(how.includes(MADE_WHERE));
  const lines = (...words) => words.map((w) => handLine(w));
  assert.deepEqual(places, {
    file: MADE_FILE, line: lineOf(MADE_PLAN, '| Start'), headingLine: lineOf(MADE_PLAN, `## ${HEADING}`), ownsLine: lineOf(MADE_PLAN, OWNS_SAID), columnsLine: lineOf(MADE_PLAN, OWNS_SAID), where: MADE_WHERE,
    clauses: { 'Lesson slots': lineOf(MADE_PLAN, '- **Lesson slots**'), Supports: lineOf(MADE_PLAN, '- **Supports**'), Empty: lineOf(MADE_PLAN, '- **Empty**') },
    supportsLine: lineOf(MADE_PLAN, '- **Supports**'), emptyRequiredSlotLine: lineOf(MADE_PLAN, '- **Empty**'), lessonsLine: lineOf(MADE_PLAN, '- **Lesson slots**'),
    rows: [
      { line: lineOf(MADE_PLAN, '| 0 s'), whereLines: [[], lines('Same.')] },
      { line: lineOf(MADE_PLAN, '| 10 s'), whereLines: [lines('In levels 1 and 2:', 'after the beat.', 'In levels 3 to 6:', 'boss first, then', 'with a safe gap', '; add only one support.'), lines('Boss if it has one, then', '; otherwise the pair.', 'No optional slot.', 'No new role.')] },
      { line: lineOf(MADE_PLAN, '| 20 s'), whereLines: [[handLine('Level ends.')], lines(GOLD, '; a scheduled elite joins', '; quiet for `quiet_last_s` 5 s', '; slow pace.')] },
      { line: lineOf(MADE_PLAN, '| 25 s'), whereLines: [[handLine('Not in this run.')], lines('; the scripted event takes slot two.')] },
      { line: lineOf(MADE_PLAN, '| 30 s'), whereLines: [[MADE_HAND.length], [MADE_HAND.length + 1]] }, // the last two hand rows of the file
    ],
    handRows: MADE_HAND.length,
  });
});

test('minute pattern, made-up: the rows of each run are the parts of its cells with their marks: the boss, the lesson beat, the elite, the one support, the safe gap, the quiet and the event with its slot', () => {
  const v = madeUp().value;
  const blank = { slots: [], bossFirst: false, ifScheduled: false, eliteInWave: false, noOptionalThird: false, noNewRole: false, oneSupport: false, safeGap: false, quietLast: null, quietLastS: null, event: null, only: null };
  const slot = (roles, more = {}) => ({ optional: false, afterLessonBeat: false, alternatives: roles.map((role) => ({ role, known: false })), ...more });
  const known = (roles) => ({ optional: false, afterLessonBeat: false, alternatives: roles.map((role) => ({ role, known: true })) });
  const raw = (start, c) => MADE_PLAN[lineOf(MADE_PLAN, start) - 1].split(' | ')[c + 1].replace(/ \|$/, '');
  const left = { from: 1, to: 6 }, right = { from: 7, to: 7 };
  assert.deepEqual(v.runs[0], [
    { ...blank, startS: 0, levels: left, raw: raw('| 0 s', 0), slots: [slot(['Pack Biter']), slot(['Slow Heavy', 'Far Spitter'], { optional: true })] },
    { ...blank, startS: 10, levels: { from: 1, to: 2 }, raw: raw('| 10 s', 0), slots: [known(['Pack Biter', 'Slow Heavy', 'Far Spitter']), slot(['Lesson A'], { afterLessonBeat: true })] },
    { ...blank, startS: 10, levels: { from: 3, to: 6 }, raw: raw('| 10 s', 0), slots: [slot(['Healer', 'Far Spitter']), known(['Slow Heavy'])], bossFirst: true, oneSupport: true, safeGap: true },
    { ...blank, startS: 20, levels: left, raw: 'Level ends.', only: 'Level ends' },
  ]);
  assert.deepEqual(v.runs[1], [
    { ...blank, startS: 0, levels: right, raw: 'Same.', slots: [slot(['Pack Biter']), slot(['Slow Heavy', 'Far Spitter'], { optional: true })] },
    { ...blank, startS: 10, levels: right, raw: raw('| 10 s', 1), slots: [slot(['Pack Biter']), slot(['Lesson B'])], bossFirst: true, ifScheduled: true, noOptionalThird: true, noNewRole: true },
    { ...blank, startS: 20, levels: right, raw: raw('| 20 s', 1), slots: [slot(['Pack Biter']), slot(['Slow Heavy'])], eliteInWave: true, quietLast: 'quiet_last_s', quietLastS: 5, event: { kind: 'gold', slot: 'lastOccupiedNonSlowHeavy', body: 'Gold Carrier', safeExit: true } },
    { ...blank, startS: 25, levels: right, raw: raw('| 25 s', 1), slots: [slot(['Slow Heavy']), slot(['Pack Biter'])], event: { kind: 'scripted', slot: 2, body: null, safeExit: false } },
    { ...blank, startS: 30, levels: right, raw: 'Level ends.', only: 'Level ends' },
  ]);
  // a slot said to be "one" marks its row as of one support with no hand row for it
  const noRow = madeUp({ plan: planWith('| 10 s', (l) => l.replace('; add only one support.', '')), hand: handWith('; add only one support.', null) });
  assert.equal(noRow.value.runs[0][2].oneSupport, true);
  assert.equal(noRow.value.runs[0][1].oneSupport, false);
  // the first slot counted is slot one; a length whose name is no setting is read as it stands; the words of the owner may stand in the table's first header
  const one = madeUp({ plan: planWith('| 25 s', (l) => l.replace('slot two', 'slot one')), hand: handWith('; the scripted event takes slot two.', (r) => [[r[0], r[1], '; the scripted event takes slot one.', r[3]]]) });
  assert.deepEqual(one.value.runs[1][3].event, { kind: 'scripted', slot: 1, body: null, safeExit: false });
  const { quiet_last_s: _none, ...fewer } = MADE_SETTINGS;
  assert.deepEqual(madeUp({ settings: fewer }).value, v);
  assert.deepEqual(madeUp({ plan: planWith('| Start', (l) => l.replace('Start', OWNS_SAID)) }).value, v);
});

test('minute pattern, made-up: the file with no role or a role twice, a word of two roles or of none, the sentences, the header, the columns and the clauses that do not read, and a hand row of no line, no column or no words each stop the build with their own words', () => {
  const at = (plan, start) => `${MADE_FILE}:${lineOf(plan, start)}`;
  const head = at(MADE_PLAN, `## ${HEADING}`), table = at(MADE_PLAN, '| Start');
  let plan = planWith('Words after the table.', (l) => [l, '', '| A | B |', '| --- | --- |', '| 1 | 2 |']);
  stopsBy({ plan }, `${head}: 2 tables stand under "${HEADING}"; one is read`);
  stopsBy({ plan: MADE_PLAN.filter((l) => !l.startsWith('#### ')) }, `${MADE_FILE}: no heading of a role with a card of its own name stands in the file; a slot has no role to name`);
  stopsBy({ plan: planWith('### Last', (l) => ['### Healer', '#### Card, Healer', l]) }, `${MADE_FILE}: a role stands under two headings`);
  // a word of a slot that is no role, and a word two roles bear
  plan = planWith('| 0 s', (l) => l.replace('Biter +', 'Biterq +'));
  stopsBy({ plan }, `${at(plan, '| 0 s')} (${LEFT}): of the words "Biterq + optional Heavy or Spitter": "Biterq" is no role of the file's headings and no word of one`);
  plan = planWith('### Last', (l) => ['### Far Heavy', '#### Card, Far Heavy', l]);
  stopsBy({ plan }, `${at(plan, '- **Empty**')}: "Heavy" is a word of 2 roles (Slow Heavy, Far Heavy)`);
  // the paragraph
  plan = planWith(OWNS_SAID, (l) => l.replace(OWNS_SAID, 'Owned elsewhere.'));
  stopsBy({ plan }, `${head}: 0 lines under "${HEADING}" say "${OWNS_SAID}"; one is read`);
  stopsBy({ plan: planWith('- **Empty**', (l) => [l, OWNS_SAID]) }, `${head}: 2 lines under "${HEADING}" say "${OWNS_SAID}"; one is read`);
  // the header and its columns
  stopsBy({ plan: planWith('| Start', (l) => `${l} More |`) }, `${table}: the table has 4 columns; the start of a row and two runs are read`);
  stopsBy({ plan: planWith('| Start', (l) => l.replace('30 s run', '30 s walk')) }, `${table}: column 3 reads "30 s walk (level 7)" and not "<n> s run (levels <n> to <n>)" or "<n> s run (level <n>)"`);
  const said = lineOf(MADE_PLAN, OWNS_SAID);
  stopsBy({ plan: planWith('| Start', (l) => l.replace('levels 1 to 6', 'levels 1 to 5')) }, `${table}: the column "20 s run (levels 1 to 5)" is of levels 1 to 5, the sentence of line ${said} gives it levels 1 to 6; the two differ`);
  stopsBy({ plan: planWith('| Start', (l) => l.replace('levels 1 to 6', 'levels 2 to 6')) }, `${table}: the column "20 s run (levels 2 to 6)" is of levels 2 to 6, the sentence of line ${said} gives it levels 1 to 6; the two differ`);
  // the clauses
  plan = planWith('- **Empty**', (l) => [l, '- a bullet with no name']);
  stopsBy({ plan }, `${at(plan, '- a bullet')}: a bullet under "${HEADING}" does not read "- **<name>**: <words>"`);
  plan = planWith('- **Empty**', (l) => [l, '- **Supports**: said again.']);
  stopsBy({ plan }, `${MADE_FILE}:${lineOf(plan, '- **Empty**') + 1}: the clause "Supports" stands twice`);
  stopsBy({ plan: MADE_PLAN.filter((l) => !l.startsWith('- **')) }, `${head}: no clause stands under "${HEADING}"`);
  stopsBy({ plan: planWith('- **Supports**', null) }, `${head}: 0 clauses under "${HEADING}" say "Do not choose the same support (<roles>) in consecutive blocks."; one is read`);
  stopsBy({ plan: planWith('- **Lesson slots**', null) }, `${head}: 0 clauses under "${HEADING}" name a lesson in code marks ("\`Lesson <letter>\` means"); one is read`);
  plan = planWith('- **Lesson slots**', (l) => l.replace('Lesson B', 'Lesson A'));
  stopsBy({ plan: plan.map((l) => l.replace('Lesson B', 'Lesson A')) }, `${at(plan, '- **Lesson slots**')}: a lesson is named twice`);
  // the hand rows
  stopsBy({ hand: handWith('Same.', (r) => [['x', r[1], r[2], r[3]]]) }, `${MADE_WHERE}:${handLine('Same.')}: "x" is no line of the plan`);
  stopsBy({ hand: handWith('Same.', (r) => [[r[0], 'nope', r[2], r[3]]]) }, `${MADE_WHERE}:${handLine('Same.')}: "nope" is no column of the table (${LEFT}; ${RIGHT})`);
  stopsBy({ hand: [...MADE_HAND, ['| 0 s', RIGHT, ' ', 'note']] }, `${MADE_WHERE}:${MADE_HAND.length + 2}: the row holds no words`);
  stopsBy({ hand: [...MADE_HAND, [1, RIGHT, 'Words of no cell.', 'note']] }, `${MADE_WHERE}:${MADE_HAND.length + 2}: the plan's table has no cell at that line and column, or the cell no longer holds the words "Words of no cell."`);
});

test('minute pattern, made-up: a slot that says a word twice, holds an alternative of no words or names one twice, and every hand row whose words do not give what it says, each stop the build with their own words', () => {
  const row = (start) => `${MADE_FILE}:${lineOf(MADE_PLAN, start)}`;
  const cellWith = (start, from, to) => planWith(start, (l) => { assert.ok(l.includes(from), from); return l.replace(from, to); });
  const wordsWith = (words, to, gives) => handWith(words, (r) => [[r[0], r[1], to, gives ?? r[3]]]);
  // the slots
  stopsBy({ plan: cellWith('| 0 s', 'optional Heavy', 'optional optional Heavy') }, `${row('| 0 s')} (${LEFT}): the slot "optional optional Heavy or Spitter" says "optional" twice`);
  stopsBy({ plan: cellWith('| 0 s', 'Heavy or Spitter', 'Heavy, , Spitter') }, `${row('| 0 s')} (${LEFT}): the slot "optional Heavy, , Spitter" holds an alternative of no words`);
  stopsBy({ plan: cellWith('| 0 s', 'Heavy or Spitter', 'Heavy or Slow Heavy') }, `${row('| 0 s')} (${LEFT}): the slot "optional Heavy or Slow Heavy" names an alternative twice`);
  // levels
  stopsBy({ hand: wordsWith('boss first, then', 'boss first, then', 'levels') }, `${MADE_WHERE}:${handLine('boss first, then')}: the words "boss first, then" give no "levels <n> and <n>" or "levels <n> to <n>"`);
  for (const span of ['levels 2 to 2', 'levels 1 and 3']) stopsBy({ plan: cellWith('| 10 s', 'levels 1 and 2', span), hand: wordsWith('In levels 1 and 2:', `In ${span}:`) }, `${row('| 10 s')} (${LEFT}): "${span}" is no span of levels`);
  stopsBy({ plan: cellWith('| 10 s', 'levels 3 to 6', 'levels 3 to 7'), hand: wordsWith('In levels 3 to 6:', 'In levels 3 to 7:') }, `${row('| 10 s')} (${LEFT}): "levels 3 to 7" lies outside the column's levels 1 to 6`);
  // the parts of a cell: each by its levels, none left out, from the column's first to its last
  stopsBy({ plan: cellWith('| 10 s', 'In levels 1 and 2: ', ''), hand: handWith('In levels 1 and 2:', null) }, `${row('| 10 s')} (${LEFT}): the cell "${MADE_PLAN[lineOf(MADE_PLAN, '| 10 s') - 1].split(' | ')[1].replace('In levels 1 and 2: ', '')}" holds 2 parts and one of them names no levels`);
  let plan = cellWith('| 10 s', 'levels 3 to 6', 'levels 4 to 6');
  stopsBy({ plan, hand: wordsWith('In levels 3 to 6:', 'In levels 4 to 6:') }, `${row('| 10 s')} (${LEFT}): the parts of the cell "${plan[lineOf(plan, '| 10 s') - 1].split(' | ')[1]}" leave a level between 2 and 4 or name one twice`);
  plan = cellWith('| 10 s', 'levels 3 to 6', 'levels 3 to 5');
  stopsBy({ plan, hand: wordsWith('In levels 3 to 6:', 'In levels 3 to 5:') }, `${row('| 10 s')} (${LEFT}): the parts of the cell "${plan[lineOf(plan, '| 10 s') - 1].split(' | ')[1]}" hold levels 1 to 5 and the column levels 1 to 6`);
  // a boss after a boss; words of the slot before them with no slot before them
  stopsBy({ plan: cellWith('| 10 s', 'boss first, then', 'boss first, then boss first, then'), hand: handWith('boss first, then', (r) => [r, r]) }, `${row('| 10 s')} (${LEFT}): the words "boss first, then" of a boss stand after a boss or a slot of the same part`);
  stopsBy({ plan: cellWith('| 25 s', '| Heavy + Biter', '| with a safe gap Heavy + Biter'), hand: handWith('; the scripted event takes slot two.', (r) => [[r[0], r[1], 'with a safe gap', 'safeGap'], r]) }, `${row('| 25 s')} (${RIGHT}): the words "with a safe gap" are of the slot before them and none stands there`);
  // the events and the quiet
  const gold = GOLD.replace('a Gold Carrier', 'a Slow Heavy');
  stopsBy({ plan: cellWith('| 20 s', GOLD, gold), hand: wordsWith(GOLD, gold) }, `${row('| 20 s')} (${RIGHT}): the words "${gold}" name 0 roles that no slot of the cell holds; the one the event brings is read`);
  stopsBy({ plan: cellWith('| 25 s', 'takes slot two', 'takes a slot'), hand: wordsWith('; the scripted event takes slot two.', '; the scripted event takes a slot.') }, `${row('| 25 s')} (${RIGHT}): the words "; the scripted event takes a slot." count no slot ("slot <count word>")`);
  stopsBy({ plan: cellWith('| 25 s', 'takes slot two', 'takes slot three'), hand: wordsWith('; the scripted event takes slot two.', '; the scripted event takes slot three.') }, `${row('| 25 s')} (${RIGHT}): the words "; the scripted event takes slot three." give slot 3 and the cell holds 2 slots`);
  stopsBy({ plan: cellWith('| 25 s', 'takes slot two', 'takes slot zero'), hand: wordsWith('; the scripted event takes slot two.', '; the scripted event takes slot zero.') }, `${row('| 25 s')} (${RIGHT}): the words "; the scripted event takes slot zero." give slot 0 and the cell holds 2 slots`);
  stopsBy({ plan: cellWith('| 20 s', '; quiet for `quiet_last_s` 5 s', '; quiet for a while'), hand: wordsWith('; quiet for `quiet_last_s` 5 s', '; quiet for a while') }, `${row('| 20 s')} (${RIGHT}): the words "; quiet for a while" give no length with its name in code marks ("\`<name>\` <n> s")`);
  stopsBy({ settings: { ...MADE_SETTINGS, quiet_last_s: { value: 6 } } }, `${row('| 20 s')} (${RIGHT}): the cell gives quiet_last_s 5 s, the setting stands at 6; the two differ`);
  stopsBy({ plan: cellWith('| 20 s', '; a scheduled elite joins', '; the scripted event takes slot one'), hand: wordsWith('; a scheduled elite joins', '; the scripted event takes slot one', 'scriptedEvent') }, `${row('| 20 s')} (${RIGHT}): the cell holds 2 events that take a slot; one is read`);
  const noSlot = GOLD.replace(' for the last occupied non-Slow Heavy slot', '');
  stopsBy({ plan: cellWith('| 20 s', GOLD, noSlot), hand: wordsWith(GOLD, noSlot) }, `${row('| 20 s')} (${RIGHT}): the words "${noSlot.slice(2)}" no longer say which slot the gold event takes ("for the last occupied non-<role> slot")`);
  const noRole = GOLD.replace('non-Slow Heavy', 'non-Tall Giant');
  stopsBy({ plan: cellWith('| 20 s', GOLD, noRole), hand: wordsWith(GOLD, noRole) }, `${row('| 20 s')} (${RIGHT}): the words "${noRole.slice(2)}" rule out "Tall Giant", no role of the file's headings`);
});


test('minute pattern, made-up: a cell whose words a hand row no longer finds, signs that are no words, a second slot expression, a hand row past the cell\'s end, a cell that is two things or none, a part with no slot, a row that does not read and a run whose rows do not end at its length each stop the build with their own words', () => {
  const row = (start) => `${MADE_FILE}:${lineOf(MADE_PLAN, start)}`;
  const cells = (plan, start) => plan[lineOf(plan, start) - 1].split(' | ').map((c) => c.replace(/ \|$/, ''));
  const cellWith = (start, from, to) => planWith(start, (l) => { assert.ok(l.includes(from), from); return l.replace(from, to); });
  const base = (start, c) => cells(MADE_PLAN, start)[c];
  // the first hand row of a cell that begins with slots: its words are gone from the cell
  stopsBy({ hand: handWith(GOLD, (r) => [[r[0], r[1], '; the golden event', r[3]]]) },
    `${row('| 20 s')} (${RIGHT}): the cell no longer holds the words "; the golden event" of ${MADE_WHERE}:${handLine(GOLD)} (the cell reads "${base('| 20 s', 2)}")`);
  // a hand row past the cell's end
  stopsBy({ hand: handWith('Same.', (r) => [r, [r[0], r[1], 'More.', 'note']]) },
    `${row('| 0 s')} (${RIGHT}): the cell no longer holds the words "More." of ${MADE_WHERE}:${handLine('Same.') + 1} (the cell reads "Same.")`);
  // a full stop alone after the hand rows
  stopsBy({ plan: cellWith('| 20 s', '| Level ends. |', '| Level ends. . |') }, `${row('| 20 s')} (${LEFT}): the cell "Level ends. ." holds signs that are no words between its hand rows`);
  // a hand row left out: its words would be a second slot expression
  stopsBy({ hand: handWith('No optional slot.', null) }, `${row('| 10 s')} (${RIGHT}): the words "No optional slot" would be a second slot expression of one part of the cell; a hand row is missing in ${MADE_WHERE}`);
  // two things at once, and nothing
  stopsBy({ plan: cellWith('| 30 s', '| Level ends. |', '| Level ends. Biter |') }, `${row('| 30 s')} (${RIGHT}): the cell "Level ends. Biter" is 2 things at once (the other run's cell, a row of no arrivals, no row of the run, slots); one is read`);
  stopsBy({ plan: cellWith('| 0 s', '| Same. |', '| |'), hand: handWith('Same.', null) }, `${row('| 0 s')} (${RIGHT}): the cell "" is 0 things at once (the other run's cell, a row of no arrivals, no row of the run, slots); one is read`);
  // a part with a note and no slot
  stopsBy({ plan: cellWith('| 25 s', 'Heavy + Biter; the scripted event takes slot two.', 'A slow pace.'), hand: handWith('; the scripted event takes slot two.', (r) => [[r[0], r[1], 'A slow pace.', 'note']]) }, `${row('| 25 s')} (${RIGHT}): a part of the cell "A slow pace." holds no slot`);
  // the rows
  stopsBy({ plan: planWith('| 0 s', (l) => l.replace(' | Same. |', ' |')), hand: handWith('Same.', null) }, `${row('| 0 s')}: the row has 2 cells; three are read`);
  stopsBy({ plan: planWith('| 10 s', (l) => l.replace('| 10 s (0:10)', '| 10 sec (0:10)')), hand: MADE_HAND.map((r) => (r[0] === '| 10 s' ? ['| 10 sec', ...r.slice(1)] : r)) }, `${row('| 10 s')}: the cell "10 sec (0:10)" does not read "<n> s (<m>:<ss>)"`);
  const noRows = MADE_PLAN.filter((l) => !/^\| \d/.test(l));
  stopsBy({ plan: noRows, hand: [] }, `${MADE_FILE}:${lineOf(noRows, '| Start')}: the table under "${HEADING}" has no row`);
  // "Same." beside a cell with no slots of its own, and beside a cell whose parts are by levels
  stopsBy({ plan: cellWith('| 20 s', `| ${base('| 20 s', 2)} |`, '| Same. |'), hand: [...MADE_HAND.filter((r) => !(r[0] === '| 20 s' && r[1] === RIGHT)), ['| 20 s', RIGHT, 'Same.', 'same']] }, `${row('| 20 s')}: the cell of "${RIGHT}" is the same as a cell that holds no slots of its own`);
  stopsBy({ plan: cellWith('| 10 s', `| ${base('| 10 s', 2)} |`, '| Same. |'), hand: [...MADE_HAND.filter((r) => !(r[0] === '| 10 s' && r[1] === RIGHT)), ['| 10 s', RIGHT, 'Same.', 'same']] }, `${row('| 10 s')}: the cell of "${RIGHT}" is the same as a cell whose parts are by levels of the other run`);
  // the runs: a row past the run's end, a row the run should have, the run's end with arrivals, a row of no arrivals before the end
  stopsBy({ plan: cellWith('| 25 s', '| Not in this run. |', '| Biter |'), hand: MADE_HAND.filter((r) => !(r[0] === '| 25 s' && r[1] === LEFT)) }, `${row('| 25 s')} (${LEFT}): a row of 25 s stands in a run of 20 s`);
  const notIn = (start, column) => ({ plan: cellWith(start, `| ${base(start, column === LEFT ? 1 : 2)} |`, '| Not in this run. |'), hand: [...MADE_HAND.filter((r) => !(r[0] === start && r[1] === column)), [start, column, 'Not in this run.', 'notInRun']] });
  stopsBy(notIn('| 10 s', LEFT), `${row('| 10 s')} (${LEFT}): the run of 20 s has no row at 10 s`);
  stopsBy(notIn('| 20 s', LEFT), `${row('| 20 s')} (${LEFT}): the run of 20 s has no row at 20 s`);
  stopsBy({ plan: cellWith('| 30 s', '| Level ends. |', '| Biter |'), hand: MADE_HAND.filter((r) => !(r[0] === '| 30 s' && r[1] === RIGHT)) }, `${row('| 30 s')} (${RIGHT}): the run ends at 30 s and its row there holds arrivals`);
  stopsBy({ plan: cellWith('| 25 s', `| ${base('| 25 s', 2)} |`, '| Level ends. |'), hand: [...MADE_HAND.filter((r) => !(r[0] === '| 25 s' && r[1] === RIGHT)), ['| 25 s', RIGHT, 'Level ends.', 'only']] }, `${row('| 25 s')} (${RIGHT}): the row of no arrivals ("Level ends") stands at 25 s and the run ends at 30 s`);
});
