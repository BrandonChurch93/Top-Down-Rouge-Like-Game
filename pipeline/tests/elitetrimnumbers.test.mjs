// The numbers and the class of the named elites' veteran trims (views.eliteTrimNumbers): the view against the
// plan's own lines, read here again, and the reader stopping by name. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadData, recordText, ROOT } from './helpers.mjs';
import { readEliteTrimNumbers, EliteTrimNumberError } from '../lib/elitetrimnumbers.mjs';

const views = loadData('views.json'), provAll = loadData('provenance/views.json');
const view = views.eliteTrimNumbers, prov = provAll.eliteTrimNumbers, trims = views.eliteTrims;
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json');
const cardMeasures = loadData('enemy-card-measures.json');
const classWords = loadData('attack-cards.json').classes;
const wherePath = prov.where, whereTxt = fs.readFileSync(path.join(ROOT, wherePath), 'utf8');
const lines = recordText(prov.file).split('\n');
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (text = whereTxt, change = () => {}, t = trims) => { const cards = clone(enemyCards); change(cards); return readEliteTrimNumbers(cards, enemyProv, cardMeasures.cards ?? cardMeasures, prov.file, t, classWords, { path: wherePath, text }); };
const fails = (text, words, change, t) => assert.throws(() => run(text, change, t), (e) => e instanceof EliteTrimNumberError && words.test(e.message), String(words));
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

test('elite trim numbers: the view is what the reader makes; every number and class stands in the Changes of the card that bears the trim', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone(r.provenance), prov);
  assert.ok(view.order.length > 0);
  let numbers = 0, classes = 0;
  for (const name of view.order) {
    const e = view.elites[name], p = prov.elites[name], t = trims.elites[name];
    assert.equal(e.name, name);
    assert.equal(e.card, t.card, name);
    assert.equal(e.trim, t.trim, name);
    for (const [key, value] of Object.entries(e.numbers)) {
      const at = p.names[key], line = lines[at.line - 1];
      assert.ok(line.startsWith('- **Changes**: '), `${name} ${key}: line ${at.line} is the Changes of a card`);
      assert.ok(line.includes(` veteran trim ${t.verb} `), `${name} ${key}`);
      // the pattern of the row, read again over the plan's line: its group holds the number, in figures or as a count word
      const source = at.read.slice('Changes/'.length, -1);
      assert.ok(!/\d/.test(source.replace(/\\d/g, '').replace(/\[\\d\.\]/g, '')), `${name} ${key}: the pattern holds no figure`);
      const got = new RegExp(source).exec(line)?.[1];
      assert.ok(got !== undefined, `${name} ${key}`);
      const count = COUNT_WORDS.indexOf(got.toLowerCase());
      assert.equal(value, count >= 0 ? count : Number(got), `${name} ${key}`);
      assert.ok(view.names.includes(key));
      numbers++;
    }
    if (e.class !== null) {
      assert.ok(classWords.includes(e.class), name);
      assert.ok(lines[p.class.line - 1].includes(e.class), name);
      const once = trims.strikeClasses[name];
      if (once.length) assert.deepEqual(once, [e.class], name); else assert.ok(p.class.read, `${name}: a class the words "<Class> once" do not give stands by a row`);
      classes++;
    } else assert.deepEqual(trims.strikeClasses[name], [], name);
  }
  assert.deepEqual([...view.names].sort(), [...new Set(view.order.flatMap((n) => Object.keys(view.elites[n].numbers)))].sort());
  // every elite that wears a trim has its numbers here
  assert.deepEqual(view.order, trims.order);
  console.log(`elite trim numbers: ${view.order.length} elites, ${numbers} numbers under ${view.names.length} names, ${classes} classes`);
});

test('elite trim numbers: a card that bears no trim, a field that is not Changes, a typed figure, words that moved and a word that is no class stop the build', () => {
  const rows = whereTxt.trimEnd().split('\n').slice(1).map((l) => l.split('\t'));
  const [card, key, read] = rows.find((r) => r[1] !== 'class');
  const bare = Object.keys(trims.cards).find((h) => trims.cards[h] === null);
  fails(`${whereTxt}${bare}\t${key}\t${read}\n`, /bears no veteran trim/);
  fails(`${whereTxt}${card}\tx_${key}\tTell#s0\n`, /not of the Changes of the card by a pattern/);
  fails(`${whereTxt}${card}\tx_${key}\tStrike/${read.slice('Changes/'.length)}\n`, /not of the Changes of the card by a pattern/);
  fails(`${whereTxt}${card}\t${key}\t${read}\n`, /has the key .+ twice/);
  const value = String(view.elites[trims.cards[card]].numbers[key]);
  fails(`${whereTxt}${card}\tx_${key}\tChanges/these words stand ${value}/\n`, /holds a figure/);
  fails(`${whereTxt}${card}\tx_${key}\tChanges/these words stand nowhere ([\\d.]+)/\n`, /no longer holds the words/);
  fails(whereTxt.replace('card\tkey\tread', 'card\tkey\twhere'), /the header must be/);
  // the plan's line moves: the Changes of the card lose the words of a row
  fails(whereTxt, /no longer holds the words/, (cards) => { const c = cards.cards.find((x) => x.file === prov.file && x.heading === card); c.fields.Changes.raw = c.fields.Changes.raw.replace(/\d/g, 'x'); });
  // the class: a word that is no damage class, a second row of the key, a class that is not the one the Changes write "once"
  const classRow = rows.find((r) => r[1] === 'class');
  assert.ok(classRow, 'a row of the key class');
  fails(`${whereTxt}${classRow.join('\t')}\n`, /has the key class twice/);
  fails(whereTxt.replace(classRow.join('\t'), [classRow[0], 'class', 'Changes/Level \\w+ (\\w+) trim/'].join('\t')), /is no damage class of the plan/);
  const withOnce = view.order.find((n) => trims.strikeClasses[n].length === 1), other = classWords.find((c) => c !== trims.strikeClasses[withOnce][0]);
  const lied = clone(trims); lied.strikeClasses[trims.cards[classRow[0]]] = [other === view.elites[trims.cards[classRow[0]]].class ? classWords.find((c) => c !== other) : other];
  fails(whereTxt, /one of the two must go/, undefined, lied);
  const two = clone(trims); two.strikeClasses[withOnce] = [...classWords.slice(0, 2)];
  fails(whereTxt, /must say which is the trim's/, undefined, two);
});
