// How many roles a block of a level may hold (views.roleCaps): the view against the plan's own line and the
// minute pattern's clause, and the reader stopping by name. No word or number of the game is typed here: the
// sentences come from the where table, the expected numbers from the plan's line through the number words.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readRoleCaps, RoleCapsError } from '../lib/rolecaps.mjs';
import { NUMBER_WORDS } from '../lib/views.mjs';

const views = loadData('views.json'), provAll = loadData('provenance/views.json');
const view = views.roleCaps, prov = provAll.roleCaps;
const whereText = fs.readFileSync(path.join(ROOT, prov.where), 'utf8');
const lines = recordText(prov.file).split('\n');
const run = (change = (a) => a) => {
  const a = change({ where: whereText, lines: [...lines] });
  return readRoleCaps({ path: prov.where, text: a.where }, { file: prov.file, lines: a.lines });
};
const stops = (change, re) => assert.throws(() => run(change), (e) => e instanceof RoleCapsError && re.test(e.message));
const leaf = (name) => name.split('.').reduce((v, k) => v[k], view);

test('roleCaps: the made view is the reader\'s over the plan, and every number stands as the plan writes it on its line', () => {
  const r = run();
  assert.deepEqual(view, r.value);
  assert.deepEqual(prov, r.provenance);
  const names = Object.keys(prov.names).filter((n) => 'raw' in prov.names[n]);
  assert.equal(names.length, r.counts.numbers);
  assert.ok(names.length > 0);
  for (const name of names) {
    const p = prov.names[name], line = lines[p.line - 1];
    assert.ok(line.includes(p.words), name);
    assert.equal(lines.filter((l) => l.includes(p.words)).length, 1, name);
    assert.ok(p.words.includes(p.raw), name);
    const read = /^\d/.test(p.raw) ? Number(p.raw) : NUMBER_WORDS[p.raw.toLowerCase()];
    assert.equal(leaf(name), read, name);
    assert.ok(Number.isInteger(read), name);
    assert.ok(p.nameIsAPick, name);
  }
  // the two sentences are the plan's, and the minute pattern's clause of the same line holds both
  assert.ok(view.words.caps && view.words.event);
  const clause = Object.entries(provAll.minutePattern.clauses).find(([, l]) => l === prov.line);
  assert.ok(clause, 'a clause of the minute pattern stands on the line');
  const raw = views.minutePattern.clauses.find((c) => c.name === clause[0]).raw;
  assert.ok(raw.includes(view.words.caps) && raw.includes(view.words.event));
  // the kinds stand in their sentence, in their order
  assert.equal(view.eventKinds.length, r.counts.kinds);
  let from = 0;
  for (const k of view.eventKinds) { const i = view.words.event.indexOf(k, from); assert.ok(i >= 0, k); from = i + k.length; }
  assert.ok(view.capstoneLevels.from <= view.capstoneLevels.to);
});

test('roleCaps: the reader stops by name when the plan or the where table no longer reads so', () => {
  const at = prov.line - 1, words = view.words;
  const raw = (name) => prov.names[name].raw;
  // the sentence gone, or standing twice
  stops((a) => { a.lines[at] = a.lines[at].replace(words.caps, ''); return a; }, /stand 0 times/);
  stops((a) => { a.lines.push(words.caps); return a; }, /stand 2 times/);
  stops((a) => { a.lines[at] = a.lines[at].replace(words.event, ''); return a; }, /stand 0 times/);
  // a word that is no number word; figures where a word stood
  stops((a) => { a.lines[at] = a.lines[at].replace(words.caps, words.caps.replace(raw('lessonRegularRoles'), 'several')); return a; }, /is no number word/);
  stops((a) => { a.lines[at] = a.lines[at].replace(words.caps, words.caps.replace(raw('ordinaryBlockRoles'), raw('capstoneLevels.from'))); return a; }, /stand 0 times/);
  // the levels the wrong way round
  stops((a) => { a.lines[at] = a.lines[at].replace(words.caps, words.caps.replace(`${raw('capstoneLevels.from')} to ${raw('capstoneLevels.to')}`, `${raw('capstoneLevels.to')} to ${raw('capstoneLevels.from')}`)); return a; }, /runs from/);
  // the where table: a figure in the words, a name too few, a name twice, a kind that does not stand, a row gone
  const rows = whereText.split('\n');
  const row = (what) => rows.findIndex((l) => l.split('\t')[0] === what);
  const edit = (i, f) => (a) => { const r = [...rows]; r[i] = f(r[i].split('\t')).join('\t'); a.where = r.join('\n'); return a; };
  stops(edit(row('caps'), (c) => { c[2] = c[2].replace('<n>', raw('capstoneLevels.from')); return c; }), /hold a figure/);
  stops(edit(row('caps'), (c) => { c[1] = c[1].split(',').slice(1).join(','); return c; }), /places of a number for/);
  stops(edit(row('event'), (c) => { c[1] = rows[row('caps')].split('\t')[1].split(',')[0]; return c; }), /stands twice/);
  stops(edit(row('event kind'), (c) => { c[2] = c[2] + ' of another kind'; return c; }), /does not stand, in the rows' order, in the sentence/);
  stops((a) => { a.where = rows.filter((l) => l.split('\t')[0] !== 'event').join('\n'); return a; }, /no row says the words of event/);
  stops((a) => { a.where = rows.filter((l) => l.split('\t')[0] !== 'event kind').join('\n'); return a; }, /no row says a kind/);
  stops((a) => { a.where = ['what\twords', ...rows.slice(1)].join('\n'); return a; }, /the header must be/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('roleCaps: a name that is no name, a name under a number, a dotted name twice, a row with a cell more or one cell empty, a row of no kind, a kind with a name, a kind twice, a sentence on two rows, a figure that is no whole number, a span that holds another name than from and to, and a name that is the view\'s own, each by its own name; a nought, a span of one level and a kind that opens its sentence are read', () => {
  const at = prov.line - 1, words = view.words, raw = (name) => prov.names[name].raw;
  const rows = whereText.split('\n');
  const row = (what) => rows.findIndex((l) => l.split('\t')[0] === what);
  const edit = (i, f) => (a) => { const r = [...rows]; r[i] = f(r[i].split('\t')).join('\t'); a.where = r.join('\n'); return a; };
  const [sentence, , kindRow] = ['caps', 'event', 'event kind'], capsNames = rows[row(sentence)].split('\t')[1].split(', ');
  const plain = capsNames.filter((n) => !n.includes('.')), from = capsNames.find((n) => n.endsWith('.from')), to = capsNames.find((n) => n.endsWith('.to'));
  const [head] = from.split('.'), eventName = rows[row('event')].split('\t')[1];
  assert.ok(plain.length > 1 && from && to && eventName);
  const renamed = (what, old, name) => edit(row(what), (c) => { c[1] = c[1].split(', ').map((n) => (n === old ? name : n)).join(', '); return c; });
  // the names
  stops(renamed(sentence, to, `${to}.x`), new RegExp(`: "${head}\\.to\\.x" is no name \\(a word, or two joined by a dot\\)$`));
  stops(renamed(sentence, to, `${head}.-to`), new RegExp(`: "${head}\\.-to" is no name \\(a word, or two joined by a dot\\)$`));
  stops(renamed(sentence, plain[1], `${plain[0]}.x`), new RegExp(`: the name ${plain[0]} is a number already and cannot hold x$`));
  stops(renamed(sentence, to, from), new RegExp(`: the name ${head}\\.from stands twice$`));
  stops(renamed(sentence, to, `${head}.upTo`), new RegExp(`: ${head} must hold from and to, it holds from, upTo$`));
  for (const own of ['eventKinds', 'words']) stops(renamed('event', eventName, own), /: eventKinds and words are the view's own names$/);
  // the rows
  const needs = /: a row needs what, names, words, why \(names may be empty on a row of a kind\)$/;
  stops(edit(row(kindRow), (c) => [...c, c.at(-1)]), needs);
  for (const n of [0, 2, 3]) stops(edit(row(kindRow), (c) => c.map((x, i) => (i === n ? '' : x))), needs);
  stops(edit(row(kindRow), (c) => { c[0] = `other ${c[0]}`; return c; }), new RegExp(`: "other ${kindRow}" is none of .*\\b${kindRow}\\b`));
  stops(edit(row(kindRow), (c) => { c[1] = eventName; return c; }), /: a row of a kind names no number$/);
  stops((a) => { a.where = [...rows.slice(0, row(kindRow) + 1), rows[row(kindRow)], ...rows.slice(row(kindRow) + 1)].join('\n'); return a; }, new RegExp(`: the kind "${view.eventKinds[0]}" stands twice$`));
  stops((a) => { a.where = [...rows.slice(0, row(sentence) + 1), rows[row(sentence)], ...rows.slice(row(sentence) + 1)].join('\n'); return a; }, new RegExp(`: ${sentence} stands on two rows$`));
  // the figures of the plan's line
  const span = `${raw(from)} to ${raw(to)}`, withSpan = (text) => (a) => { a.lines[at] = a.lines[at].replace(words.caps, () => words.caps.replace(span, () => text)); return a; };
  assert.ok(words.caps.includes(span));
  stops(withSpan(`${raw(from)}.5 to ${raw(to)}`), new RegExp(`: "${raw(from)}\\.5" of .* line ${prov.line} does not read as a whole number$`));
  assert.deepEqual(run(withSpan(`${0} to ${raw(to)}`)).value[head], { from: 0, to: Number(raw(to)) });
  assert.deepEqual(run(withSpan(`${raw(to)} to ${raw(to)}`)).value[head], { from: Number(raw(to)), to: Number(raw(to)) });
  // a kind that is the first words of its sentence
  const opening = words.event.slice(0, words.event.indexOf(view.eventKinds[0]) + view.eventKinds[0].length);
  assert.ok(opening.length > view.eventKinds[0].length, 'the first kind does not open the sentence of itself');
  assert.equal(run(edit(row(kindRow), (c) => { c[2] = opening; return c; })).value.eventKinds[0], opening);
});
