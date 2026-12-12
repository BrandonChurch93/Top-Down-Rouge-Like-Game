// The numbers a row of the plan's sound list names in its words (views.cueNumbers; the lead's word of Dec 9,
// 2026, 11:04 PM MT, pb13): what the made data holds against pipeline/cue-numbers.where.tsv and the plan's own
// rows, read again here, and the build stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readEliteNumbers, EliteNumberError } from '../lib/elitenumbers.mjs';
import { BuildError, CUE_ENTRY_MAP, cueEntryMap, holdCueMapReads } from '../lib/build.mjs';

const view = loadData('views.json').cueNumbers, prov = loadData('provenance/views.json').cueNumbers;
const sound = loadData('sound.json'), soundProv = loadData('provenance/sound.json');
const wherePath = prov.where, whereText = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const rows = whereText.split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const cueIds = [...new Set(rows.map((r) => r[0]))];
const file = prov.file, plan = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
const header = plan[0].split('\t');
// The map of the sounds stands beside the list: its lines that give a sound an entry key are one more field of every cue (row O3296).
const mapFile = `${path.posix.dirname(file)}/coverage.tsv`, mapText = fs.readFileSync(path.join(ROOT, mapFile), 'utf8'), mapLines = mapText.split('\n');
// The words of a count (from nought) and of a place in an order (from one): lists of words, no number of the game.
const COUNTS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const ORDERS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
const inAWord = (w) => (COUNTS.includes(w.toLowerCase()) ? COUNTS.indexOf(w.toLowerCase()) : ORDERS.includes(w.toLowerCase()) ? ORDERS.indexOf(w.toLowerCase()) + 1 : /^\d+$/.test(w) ? Number(w) : NaN);
// The reader as the build calls it: a cue for a card, a column of its row for a field.
const textColumns = soundProv.columns.cues.filter((c) => !soundProv.numericColumns.cues?.includes(c) && c !== 'length_s' && c !== 'takes');
const asCards = (cues, map) => {
  const words = cueEntryMap(map).map((l) => l.words).join('\n');
  return { cards: sound.cueOrder.map((id) => ({ heading: id, file, fields: Object.fromEntries([...textColumns.map((c) => [c, { raw: String(cues[id][c] ?? ''), measures: [] }]), [CUE_ENTRY_MAP, { raw: words, measures: [] }]]) })) };
};
const asProv = () => ({ cards: sound.cueOrder.map((id) => ({ line: soundProv.cues[id].line, fields: Object.fromEntries([...textColumns, CUE_ENTRY_MAP].map((c) => [c, soundProv.cues[id].line])) })) });
const run = (o = {}) => {
  const r = readEliteNumbers(asCards(o.cues ?? sound.cues, o.map ?? mapText), asProv(), {}, file, () => null, { path: wherePath, text: o.where ?? whereText });
  holdCueMapReads(r, cueEntryMap(o.map ?? mapText), mapFile, wherePath);
  return r;
};
const clone = (v) => JSON.parse(JSON.stringify(v));

test('cue numbers: the view holds what the reader makes for every cue of the where file; every number is the word or the figures the row\'s pattern finds on the cue\'s own line of the plan', () => {
  assert.equal(wherePath, 'pipeline/cue-numbers.where.tsv');
  assert.ok(rows.length > 0);
  const r = run();
  assert.deepEqual(view.order, cueIds);
  assert.deepEqual(r.order, cueIds);
  assert.deepEqual(view.names, [...new Set(rows.map((x) => x[1]))].sort());
  assert.deepEqual(prov.counts, { cues: cueIds.length, numbers: rows.length });
  let n = 0, mapReads = 0;
  for (const [cue, key, read] of rows) {
    const held = view.cues[cue], p = prov.cues[cue];
    assert.deepEqual(clone(r.cards[cue].numbers), held.numbers, cue);
    assert.deepEqual(clone(r.provenance[cue]), p, cue);
    assert.equal(held.cue, cue);
    assert.equal(held.file, file);
    assert.equal(held.name, sound.cues[cue].name, cue);
    assert.equal(p.line, soundProv.cues[cue].line, cue);
    // the cue's own line of the plan, the column the read names, and the word its pattern finds there
    const cells = plan[p.line - 1].split('\t');
    assert.equal(cells[0], cue);
    const column = read.slice(0, read.indexOf('/')), source = read.slice(read.indexOf('/') + 1, -1);
    if (column === CUE_ENTRY_MAP) {
      // read from the map: its file, every line of it that holds the words, and the one key they all give
      const at = mapLines.map((l, i) => ({ line: i + 1, word: new RegExp(source).exec(l.split('\t')[0])?.[1] })).filter((l) => l.word !== undefined);
      assert.ok(at.length > 0, `${cue}: ${key}`);
      assert.equal(p.names[key].file, mapFile, cue);
      assert.deepEqual(p.names[key].lines, at.map((l) => l.line), cue);
      assert.equal(p.names[key].line, at[0].line, cue);
      for (const l of at) assert.equal(held.numbers[key], inAWord(l.word), `${cue}: ${key} is not "${l.word}" of ${mapFile} line ${l.line}`);
      assert.ok(!header.includes(column), `${column} is a column of ${file}`);
      assert.ok(Number.isInteger(held.numbers[key]) && held.numbers[key] > 0, `${cue}: ${key}`);
      assert.deepEqual(p.names[key].where, { file: wherePath, line: 2 + rows.findIndex((x) => x[0] === cue && x[1] === key) });
      mapReads++; n++;
      continue;
    }
    assert.equal(p.names[key].file, file, cue);
    assert.ok(header.includes(column), `${cue}: ${column} is no column of ${file}`);
    const found = new RegExp(source).exec(cells[header.indexOf(column)])?.[1];
    assert.ok(found !== undefined, `${cue}: ${key}`);
    assert.equal(held.numbers[key], inAWord(found), `${cue}: ${key} is not "${found}" of ${file} line ${p.line}`);
    assert.ok(Number.isInteger(held.numbers[key]) && held.numbers[key] > 0, `${cue}: ${key}`);
    assert.deepEqual(p.names[key].where, { file: wherePath, line: 2 + rows.findIndex((x) => x[0] === cue && x[1] === key) });
    n++;
  }
  assert.equal(n, rows.length);
  assert.ok(mapReads > 0, 'the where file reads the map for no cue');
  console.log(`cue numbers: ${n} on ${cueIds.length} cues of ${file}, ${mapReads} of them from ${mapFile}`);
});

test('cue numbers: a cue the list does not hold, a column the list has not, words gone from the row and a word that is no number each stop the build by name; nothing is fallen back to', () => {
  const fails = (o, re) => assert.throws(() => run(o), (e) => e instanceof EliteNumberError && re.test(e.message), String(re));
  const failsBuild = (o, re) => assert.throws(() => run(o), (e) => e instanceof BuildError && re.test(e.message), String(re));
  const line = (r) => r.join('\t');
  fails({ where: `${whereText}${line(['No such cue', rows[0][1], rows[0][2]])}\n` }, /holds no card "No such cue"/);
  fails({ where: `${whereText}${line(rows[0])}\n` }, /twice/);
  fails({ where: whereText.replace(line(rows[0]), line([rows[0][0], rows[0][1], `no_such_column${rows[0][2].slice(rows[0][2].indexOf('/'))}`])) }, /has no field no_such_column/);
  for (const [cue, key, read] of rows) {
    const column = read.slice(0, read.indexOf('/')), source = read.slice(read.indexOf('/') + 1, -1);
    if (column === CUE_ENTRY_MAP) {
      // the words gone from every line of the map: the reader stops; another key on the last of its lines: the build stops
      const re = new RegExp(source), at = mapLines.map((l, i) => i).filter((i) => re.test(mapLines[i].split('\t')[0]));
      const without = mapLines.map((l, i) => (at.includes(i) ? l.split(re.exec(l)[0]).join('') : l)).join('\n');
      fails({ map: without }, new RegExp(`no longer holds the words.*of ${cue}\\)`));
      const last = at[at.length - 1], m = re.exec(mapLines[last]), held = view.cues[cue].numbers[key];
      const moved = mapLines.map((l, i) => (i === last ? l.replace(m[0], m[0].replace(m[1], String(held + 1))) : l)).join('\n');
      if (at.length > 1) failsBuild({ map: moved }, new RegExp(`${key} of ${cue} is ${held} on line ${at[0] + 1} of .* and "${held + 1}" on line ${last + 1}: the map must give`));
      else assert.equal(run({ map: moved }).cards[cue].numbers[key], held + 1, cue);
      continue;
    }
    const raw = String(sound.cues[cue][column]), found = new RegExp(source).exec(raw);
    const gone = clone(sound.cues);
    gone[cue][column] = raw.split(found[0]).join('');
    if (!new RegExp(source).test(gone[cue][column])) fails({ cues: gone }, new RegExp(`no longer holds the words.*of ${cue}\\)`));
    // a word where the row's pattern takes any word: it must be a count or a place in an order
    if (/^\d+$/.test(found[1])) continue;
    const other = clone(sound.cues);
    other[cue][column] = raw.replace(found[0], found[0].replace(found[1], 'some'));
    fails({ cues: other }, /hold no number: "some"/);
  }
});
