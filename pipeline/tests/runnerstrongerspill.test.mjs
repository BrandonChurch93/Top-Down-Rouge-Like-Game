// What the stronger Runner's own card spills as it recovers, by land (views.runnerStrongerSpill): the view against
// the plan's own lines, and the reader stopping by name. No word of the game is typed here: the words the reader
// looks for are the rows of pipeline/runner-stronger-spill.where.tsv.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData, recordText } from './helpers.mjs';
import { readRunnerStrongerSpill, RunnerStrongerSpillError, RUNNER_STRONGER_SPILL_HEADER } from '../lib/runnerstrongerspill.mjs';

const whereName = 'pipeline/runner-stronger-spill.where.tsv';
const whereText = fs.readFileSync(path.join(ROOT, whereName), 'utf8');
const views = loadData('views.json'), viewsProv = loadData('provenance/views.json');
const view = views.runnerStrongerSpill, prov = viewsProv.runnerStrongerSpill;
const lands = views.runnerLands, landsProv = viewsProv.runnerLands;
const settings = loadData('settings.json');
const bossCards = loadData('boss-cards.json'), bossProv = loadData('provenance/boss-cards.json');
const kitCards = loadData('kit-cards.json'), kitProv = loadData('provenance/kit-cards.json');
const clone = (v) => JSON.parse(JSON.stringify(v));
const low = (t) => t.toLowerCase();
const words = Object.fromEntries(whereText.split('\n').slice(1).filter(Boolean).map((l) => l.split('\t')).map((c) => [c[0], c[1]]));
const run = (change = () => {}) => {
  const a = { where: whereText, bossCards: clone(bossCards), kitCards: clone(kitCards), settings: clone(settings), lands: clone(lands), files: {} };
  change(a);
  const linesOf = (file) => a.files[file] ?? (a.files[file] = recordText(file).split('\n'));
  return readRunnerStrongerSpill({ path: whereName, text: a.where }, { value: a.lands, provenance: landsProv }, a.bossCards, bossProv, { value: a.kitCards, provenance: kitProv }, a.settings, linesOf);
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof RunnerStrongerSpillError && what.test(e.message), String(what));
// the bullet of a land, changed by a function of its text
const bullet = (a, land, f) => {
  const p = prov.byLand[land];
  a.files[p.file] = recordText(p.file).split('\n');
  a.files[p.file][p.line - 1] = f(a.files[p.file][p.line - 1]);
};
const named = view.order.filter((l) => !view.byLand[l].same), same = view.order.filter((l) => view.byLand[l].same);

test('runnerStrongerSpill: the view is the reader\'s, and every land that has a Runner has an entry', () => {
  const r = run();
  assert.deepEqual(r.value, view);
  assert.deepEqual(r.provenance, prov);
  assert.deepEqual(view.order, lands.order);
  assert.ok(view.order.length > 0 && named.length > 0 && same.length > 0);
});

test('runnerStrongerSpill: the card is the one kit card whose field holds the words, on the line the record names', () => {
  const holds = Object.values(kitCards.cards).flatMap((c) => Object.entries(c.fields).filter(([, f]) => f.raw.includes(words.kit)).map(([field]) => [c.code, field]));
  assert.deepEqual(holds, [[view.card, view.field]]);
  assert.equal(prov.kit.file, kitCards.file);
  assert.ok(recordText(prov.kit.file).split('\n')[prov.kit.line - 1].includes(words.kit), `${prov.kit.file}:${prov.kit.line}`);
});

test('runnerStrongerSpill: each name is a number of the settings and stands in code marks in the sentence of the Runner\'s own bullet', () => {
  for (const land of view.order) {
    const e = view.byLand[land], p = prov.byLand[land], first = lands.byLand[land][lands.role];
    const line = recordText(p.file).split('\n')[p.line - 1];
    const card = bossProv[land][bossCards[land].findIndex((b) => b.name === lands.byLand[land].boss)];
    assert.equal(p.file, card.file, land);
    assert.ok(p.line > card.line && p.line <= card.endLine, `${land}: line ${p.line} in the Runner's card`);
    assert.ok(line.startsWith('- ') && line.slice(0, line.indexOf(':')).includes(words.label), `${p.file}:${p.line}`);
    assert.ok(line.includes(p.sentence), `${p.file}:${p.line}`);
    assert.ok(Object.keys(e.settings).length > 0, land);
    for (const [word, name] of Object.entries(e.settings)) {
      assert.ok(lands.spillWords.includes(word), name);
      assert.equal(settings[name].kind, 'number', name);
      assert.ok(name.startsWith(first + '.') && name.endsWith('.' + word), name);
    }
    if (e.same) {
      assert.ok(p.sentence.includes(words.same) && !low(line).includes(low(words.named)), land);
      assert.ok(p.sentence.startsWith(e.attack + ' '), land);
      // a row of the Runner's own tables holds the attack beside the card's code
      const rows = bossCards[land].find((b) => b.name === lands.byLand[land].boss).tables.flatMap((t) => t.rows);
      assert.ok(rows.some((r) => Object.values(r).some((c) => c.raw === view.card) && Object.values(r).some((c) => c.raw === e.attack)), land);
      // the same spill: the names of the pattern that end in a spill's word, on the Runner's first part
      const pattern = lands.names.filter((n) => n.includes('.') && lands.spillWords.includes(n.slice(n.lastIndexOf('.') + 1)));
      assert.deepEqual(Object.values(e.settings).sort(), pattern.map((n) => `${first}.${n}`).sort(), land);
      assert.equal(e.event, undefined, land);
    } else {
      assert.ok(low(p.sentence).includes(low(words.named)) && !line.includes(words.same), land);
      const names = Object.values(e.settings);
      assert.equal(names.length, 1, land);
      assert.ok(p.sentence.includes('`' + names[0] + '` = '), names[0]);
      assert.equal(names[0], `${first}.${e.event}.${Object.keys(e.settings)[0]}`, land);
      assert.equal(lands.byLand[land].events[e.event][Object.keys(e.settings)[0]], settings[names[0]].value, names[0]);
      assert.equal(e.attack, undefined, land);
    }
  }
});

test('runnerStrongerSpill: the reader stops by name', () => {
  const head = RUNNER_STRONGER_SPILL_HEADER.join('\t');
  const rows = whereText.split('\n').slice(1).filter(Boolean);
  fails((a) => { a.where = a.where.replace(head, head.replace('words', 'word')); }, /the header must be/);
  fails((a) => { a.where = [head, ...rows.slice(1)].join('\n') + '\n'; }, /no row "kit"/);
  fails((a) => { a.where = [head, ...rows, rows[0]].join('\n') + '\n'; }, /stands on two rows/);
  fails((a) => { a.where = [head, ...rows, rows[0].replace(/^[^\t]+/, 'other')].join('\n') + '\n'; }, /is none of/);
  fails((a) => { a.where = [head, rows[0].split('\t').slice(0, 2).join('\t'), ...rows.slice(1)].join('\n') + '\n'; }, /a row needs/);
  // the kit card
  fails((a) => { const f = a.kitCards.cards[view.card].fields[view.field]; f.raw = f.raw.replace(words.kit, ''); }, /0 fields of the kit cards hold/);
  fails((a) => { const other = a.kitCards.order.find((c) => c !== view.card), f = a.kitCards.cards[other].fields; f[Object.keys(f)[0]].raw += ' ' + words.kit; }, /2 fields of the kit cards hold/);
  // the bullet
  const A = named[0], B = same[0];
  fails((a) => bullet(a, A, (l) => l.replace(words.label, '')), /0 bullets .* bear the words/);
  fails((a) => { bullet(a, A, (l) => l); const p = prov.byLand[A]; a.files[p.file].splice(p.line, 0, a.files[p.file][p.line - 1]); }, /2 bullets .* bear the words/);
  fails((a) => bullet(a, A, (l) => l.replace(new RegExp(words.named, 'gi'), '')), /names no spill of the stronger form/);
  fails((a) => bullet(a, B, (l) => l.replace(words.same, '')), /names no spill of the stronger form/);
  fails((a) => bullet(a, A, (l) => l + ' ' + view.byLand[B].attack + ' ' + words.same + '.'), /says it both ways/);
  fails((a) => bullet(a, A, (l) => l.replace(prov.byLand[A].sentence, prov.byLand[A].sentence + ' ' + prov.byLand[A].sentence)), /2 sentences/);
  // the named way
  const nameA = Object.values(view.byLand[A].settings)[0];
  // a sentence that names one spill: with its code marks gone no setting is given
  const one = named.find((l) => (prov.byLand[l].sentence.match(/` = /g) ?? []).length === 1);
  assert.ok(one, 'a land whose sentence names one spill');
  const nameOne = Object.values(view.byLand[one].settings)[0];
  fails((a) => bullet(a, one, (l) => l.replaceAll('`' + nameOne + '` = ', nameOne + ' = ')), /gives no setting in code marks/);
  fails((a) => bullet(a, one, (l) => l.replace(prov.byLand[one].sentence, prov.byLand[one].sentence.replace(/\.$/, '') + ', as ' + words.named + ' own card says.')), /stand 2 times in the sentence/);
  fails((a) => { delete a.settings[nameA]; }, /the plan holds no setting/);
  fails((a) => { a.settings[nameA] = { kind: 'word', raw: 'x', value: 'x', parsed: true }; }, /is no number/);
  fails((a) => { delete a.lands.byLand[A].events[view.byLand[A].event]; }, /is no spill of the Runner's own events/);
  // a sentence whose brackets hold more names than one, with no word that orders them
  const two = named.find((l) => (prov.byLand[l].sentence.match(/` = /g) ?? []).length > 1 && prov.byLand[l].sentence.includes(` ${words.each} `));
  assert.ok(two, 'a land whose sentence names two spills, each in its place');
  fails((a) => bullet(a, two, (l) => l.replace(` ${words.each} `, ' ')), /names .* in its brackets and no word orders them|2 settings/);
  fails((a) => bullet(a, two, (l) => l.replace(' and ' + words.named, ', ' + words.named)), /subjects/);
  // the same way
  fails((a) => bullet(a, B, (l) => l.replace(view.byLand[B].attack + ' ' + words.same, 'Some Other Swing ' + words.same)), /no row of the Runner's tables holds/);
});
