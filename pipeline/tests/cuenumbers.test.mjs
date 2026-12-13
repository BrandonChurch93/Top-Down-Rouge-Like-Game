// The numbers a row of the plan's sound list names in its words (views.cueNumbers; the lead's word of Dec 9,
// 2026, 11:04 PM MT, pb13): what the made data holds against pipeline/cue-numbers.where.tsv and the plan's own
// rows, read again here, and the build stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { readEliteNumbers, EliteNumberError } from '../lib/elitenumbers.mjs';
import { BuildError, CUE_ENTRY_MAP, CUE_ENTRY_MAP_BY_BODY, bestiaryBodyOf, cueEntryMap, cueMapReadsByBody, holdCueMapReads } from '../lib/build.mjs';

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
  return { cards: sound.cueOrder.map((id) => ({ heading: id, file, fields: Object.fromEntries([...textColumns.map((c) => [c, { raw: String(cues[id][c] ?? ''), measures: [] }]), [CUE_ENTRY_MAP, { raw: words, measures: [] }], [CUE_ENTRY_MAP_BY_BODY, { raw: words, measures: [] }]]) })) };
};
const asProv = () => ({ cards: sound.cueOrder.map((id) => ({ line: soundProv.cues[id].line, fields: Object.fromEntries([...textColumns, CUE_ENTRY_MAP, CUE_ENTRY_MAP_BY_BODY].map((c) => [c, soundProv.cues[id].line])) })) });
const run = (o = {}) => {
  const r = readEliteNumbers(asCards(o.cues ?? sound.cues, o.map ?? mapText), asProv(), {}, file, () => null, { path: wherePath, text: o.where ?? whereText });
  holdCueMapReads(r, cueEntryMap(o.map ?? mapText), mapFile, wherePath);
  r.byBody = cueMapReadsByBody(r, cueEntryMap(o.map ?? mapText), mapFile, wherePath, bestiaryBodyOf(loadData('catalogue.json').groups));
  return r;
};
const clone = (v) => JSON.parse(JSON.stringify(v));

// ROW O3496 (the lead's word of Dec 12, 2026, pb117 (2)): a family's sound the plan's map gives one entry key on one
// body's line and another on another body's. What the plan says is read here from the map alone, by no pattern of
// the where file: a cue's member lines ("<sound> (<body>, LA<n>)") name its bodies and each body's own sound, and
// the body's own entry line ("<body> (LA<n>) ... with <sound> at entry key <k>") gives that sound its key. No value
// of the game is typed here.
const plainWords = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
const mapHeader = mapLines[0].split('\t'), mapRows = mapLines.map((l, i) => ({ line: i + 1, cells: l.split('\t') }));
const bodyIdOf = (shown, land) => {
  const ids = [];
  for (const [name, g] of Object.entries(loadData('catalogue.json').groups)) {
    const m = /^Bestiary \/ LA(\d+):/.exec(name);
    if (!m || Number(m[1]) !== land) continue;
    for (const id of g.order) if (plainWords(g.items[id]['Shown name'].raw) === plainWords(shown)) ids.push(id);
  }
  assert.equal(ids.length, 1, `${shown} (LA${land}) is ${ids.length} bodies of the Bestiary`);
  return ids[0];
};
/** By cue, by body id: the entry key the map gives the cue's sound on that body's own line; only the cues of a family's member lines. */
const entryKeysByBody = () => {
  const entries = [];
  for (const r of mapRows) {
    if (!/ at entry key /.test(r.cells[0])) continue;
    const m = /^(.+?) \(LA(\d+)\)(.*)$/.exec(r.cells[0]);
    assert.ok(m, `${mapFile} line ${r.line} opens with no body and land`);
    for (const part of m[3].split(/ and | with /)) {
      const k = /^(?:\[its own\] )?(.+?) at entry key (\d+)/.exec(part.trim());
      if (k) entries.push({ line: r.line, shown: m[1], land: Number(m[2]), sound: k[1], key: Number(k[2]) });
    }
  }
  const byCue = {};
  for (const r of mapRows) {
    if (r.cells[mapHeader.indexOf('kind')] !== 'member') continue;
    const m = /^(.+) \(([^(),]+), LA(\d+)\)$/.exec(r.cells[0]);
    if (!m) continue;
    for (const e of entries) {
      if (plainWords(e.sound) !== plainWords(m[1]) || plainWords(e.shown) !== plainWords(m[2]) || e.land !== Number(m[3])) continue;
      for (const cue of r.cells[mapHeader.indexOf('cue_ids')].split(/[^A-Za-z0-9]+/).filter(Boolean)) (byCue[cue] ??= {})[bodyIdOf(e.shown, e.land)] = e.key;
    }
  }
  return { entries, byCue };
};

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
    assert.deepEqual(r.byBody[cue], held.byBody, cue);
    assert.deepEqual(clone(r.provenance[cue]), p, cue);
    assert.equal(held.cue, cue);
    assert.equal(held.file, file);
    assert.equal(held.name, sound.cues[cue].name, cue);
    assert.equal(p.line, soundProv.cues[cue].line, cue);
    // the cue's own line of the plan, the column the read names, and the word its pattern finds there
    const cells = plan[p.line - 1].split('\t');
    assert.equal(cells[0], cue);
    const column = read.slice(0, read.indexOf('/')), source = read.slice(read.indexOf('/') + 1, -1);
    if (column === CUE_ENTRY_MAP_BY_BODY) {
      // read from the map by body (row O3496): every line of it that holds the words gives the body it opens with its own key, and the cue holds no one number under the key
      const at = mapLines.map((l, i) => ({ line: i + 1, words: l.split('\t')[0], word: new RegExp(source).exec(l.split('\t')[0])?.[1] })).filter((l) => l.word !== undefined);
      assert.ok(at.length > 1, `${cue}: ${key}`);
      assert.equal(p.names[key].file, mapFile, cue);
      assert.deepEqual(p.names[key].lines, at.map((l) => l.line), cue);
      assert.equal(p.names[key].line, at[0].line, cue);
      assert.ok(!Object.hasOwn(held.numbers, key), `${cue}: ${key}`);
      assert.ok(!header.includes(column), `${column} is a column of ${file}`);
      const firstLine = {};
      for (const l of at) {
        const m = /^(.+?) \(LA(\d+)\)/.exec(l.words), body = bodyIdOf(m[1], Number(m[2]));
        assert.equal(held.byBody[body][key], inAWord(l.word), `${cue}: ${key} of ${body} is not "${l.word}" of ${mapFile} line ${l.line}`);
        firstLine[body] ??= l.line;
      }
      assert.deepEqual(p.names[key].byBody, firstLine, cue);
      assert.deepEqual(Object.keys(firstLine).sort(), Object.keys(held.byBody).sort(), cue);
      assert.ok(new Set(Object.values(held.byBody).map((b) => b[key])).size > 1, `${cue}: every body on one ${key}`);
      assert.deepEqual(p.names[key].where, { file: wherePath, line: 2 + rows.findIndex((x) => x[0] === cue && x[1] === key) });
      mapReads++; n++;
      continue;
    }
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
    if (column === CUE_ENTRY_MAP_BY_BODY) {
      // by body (row O3496): the words gone from every line of the map: the reader stops; a line that opens with no body of the Bestiary, and every body on one key: the build stops by name
      const re = new RegExp(source), at = mapLines.map((l, i) => i).filter((i) => re.test(mapLines[i].split('\t')[0]));
      const without = mapLines.map((l, i) => (at.includes(i) ? l.split(re.exec(l)[0]).join('') : l)).join('\n');
      fails({ map: without }, new RegExp(`no longer holds the words.*of ${cue}\\)`));
      const noBody = mapLines.map((l, i) => (i === at[0] ? `No Such Body${l.slice(l.indexOf(' (LA'))}` : l)).join('\n');
      failsBuild({ map: noBody }, new RegExp(`${key} of ${cue} is read by body, and line ${at[0] + 1} of .* opens with no one body of the Bestiary`));
      const first = re.exec(mapLines[at[0]])[1];
      const oneKey = mapLines.map((l, i) => { const m = at.includes(i) ? re.exec(l) : null; return m ? l.replace(m[0], m[0].replace(m[1], first)) : l; }).join('\n');
      failsBuild({ map: oneKey }, new RegExp(`${key} of ${cue} is read by body, and every body the map names for it stands on the one key ${first}`));
      // one body on two lines with two numbers (its own line laid once more with another key), and a key that is no place from one (nought): the build stops by name (floor reader 5's remark of Dec 12, 2026, 10:49 PM MT)
      const body = Object.entries(prov.cues[cue].names[key].byBody).find(([, l]) => l === at[0] + 1)[0];
      const m0 = re.exec(mapLines[at[0]]), other = String(Number(first) + 1), nought = String(Number(first) - Number(first));
      const twice = [...mapLines.slice(0, at[0] + 1), mapLines[at[0]].replace(m0[0], m0[0].replace(m0[1], other)), ...mapLines.slice(at[0] + 1)].join('\n');
      failsBuild({ map: twice }, new RegExp(`${key} of ${cue} is ${first} on line ${at[0] + 1} of .* and "${other}" on line ${at[0] + 2}, for the one body ${body}`));
      const noPlace = mapLines.map((l, i) => (i === at[0] ? l.replace(m0[0], m0[0].replace(m0[1], nought)) : l)).join('\n');
      failsBuild({ map: noPlace }, new RegExp(`${key} of ${cue} on line ${at[0] + 1} of .* is no place from one: "${nought}"`));
      continue;
    }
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

test('cue numbers, row O3496: a cue whose bodies the map sets on more than one entry key holds a number BY BODY ID and no one number; every body is one the pairing pairs with the cue', () => {
  const { entries, byCue } = entryKeysByBody();
  assert.ok(entries.length > 0, `${mapFile} gives no sound an entry key`);
  const apart = Object.fromEntries(Object.entries(byCue).filter(([, bodies]) => new Set(Object.values(bodies)).size > 1));
  assert.ok(Object.keys(apart).length > 0, 'the map sets no cue on two keys by body: the row is void');
  const triggers = loadData('sound-triggers.json');
  for (const [cue, bodies] of Object.entries(apart)) {
    const row = rows.find((r) => r[0] === cue);
    assert.ok(row, `${wherePath} holds no row for ${cue}, a cue the map sets on the keys ${JSON.stringify(bodies)} by body`);
    const key = row[1], held = view.cues[cue];
    assert.ok(held, `the view holds no cue ${cue}`);
    assert.deepEqual(held.byBody, Object.fromEntries(Object.entries(bodies).map(([body, n]) => [body, { [key]: n }])), `${cue}: by body`);
    assert.ok(!Object.hasOwn(held.numbers, key), `${cue} holds one ${key} beside the keys by body: a reader by the cue alone would be told another body's`);
    const paired = (triggers.cues[cue] ?? []).map((p) => p.key.split(triggers.join)[0]);
    for (const body of Object.keys(bodies)) assert.ok(paired.includes(body), `${cue}: the pairing pairs no ${body} with it`);
  }
  // and no cue holds a number by body that the map does not set apart
  assert.deepEqual(view.order.filter((cue) => view.cues[cue].byBody !== undefined).sort(), Object.keys(apart).sort());
  console.log(`cue numbers by body: ${Object.keys(apart).length} cues (${Object.keys(apart).sort().join(', ')}), ${Object.values(apart).reduce((n, b) => n + Object.keys(b).length, 0)} bodies, of ${entries.length} sounds the map gives an entry key`);
});

// THE READER ITSELF (row O3496; floor reader 5's word of Dec 12, 2026, 10:26 PM MT): the reader is part of the cure,
// since a row by body names two sounds in one pattern, with a bar between them. Every row below is made from a row
// of the where file and a number the made view holds; the words between the bars are no words of the plan.
test('the where reader: a read that opens with another cue and a bar takes that cue\'s field as before; a bar inside the pattern of a read that opens with a field of the row\'s own cue is the pattern\'s own', () => {
  const head = whereText.split('\n')[0], line = (r) => r.join('\t');
  const where = (...made) => `${[head, ...made.map(line)].join('\n')}\n`;
  const parts = (read) => ({ column: read.slice(0, read.indexOf('/')), source: read.slice(read.indexOf('/') + 1, -1) });
  const either = (read) => `${parts(read).column}/(?:no such words|${parts(read).source})/`;
  const plain = rows.filter((r) => !r[2].includes('|') && Object.hasOwn(view.cues[r[0]]?.numbers ?? {}, r[1]));
  const ofList = plain.find((r) => parts(r[2]).column !== CUE_ENTRY_MAP), ofMap = plain.find((r) => parts(r[2]).column === CUE_ENTRY_MAP);
  assert.ok(ofList && ofMap && ofList[0] !== ofMap[0], 'the where file holds no row of a column of the list and no row of the map on two cues');
  const [listCue, listKey, listRead] = ofList, [mapCue, mapKey, mapRead] = ofMap;
  const listHeld = view.cues[listCue].numbers[listKey], mapHeld = view.cues[mapCue].numbers[mapKey];
  // AS BEFORE: another cue's field; another cue's field by a pattern that holds a bar; another cue's number by its key; and a slash before the bar after no field of the row's cue is still another card's heading, which no cue is
  assert.equal(run({ where: where([mapCue, listKey, `${listCue}|${listRead}`]) }).cards[mapCue].numbers[listKey], listHeld);
  assert.equal(run({ where: where([mapCue, listKey, `${listCue}|${either(listRead)}`]) }).cards[mapCue].numbers[listKey], listHeld);
  assert.equal(run({ where: where(ofList, [mapCue, listKey, `${listCue}|=${listKey}`]) }).cards[mapCue].numbers[listKey], listHeld);
  assert.throws(() => run({ where: where([listCue, listKey, `no_such_column/(?:no such words|${parts(listRead).source})/`]) }), (e) => e instanceof EliteNumberError && /holds no card "no_such_column\//.test(e.message));
  // THE CURE: the row's own field, a column of the list and the map's lines, by a pattern that holds a bar
  assert.equal(run({ where: where([listCue, listKey, either(listRead)]) }).cards[listCue].numbers[listKey], listHeld, `${listCue}: ${either(listRead)}`);
  assert.equal(run({ where: where([mapCue, mapKey, either(mapRead)]) }).cards[mapCue].numbers[mapKey], mapHeld, `${mapCue}: ${either(mapRead)}`);
});
