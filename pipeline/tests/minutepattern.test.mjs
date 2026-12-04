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
