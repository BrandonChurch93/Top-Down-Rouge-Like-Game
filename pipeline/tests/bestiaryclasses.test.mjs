// The three class words of every Bestiary entry (views.bestiaryClasses): the view against the plan's own lines,
// and the reader stopping by name. No word of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData, recordText } from './helpers.mjs';
import { readBestiaryClasses, BestiaryClassError } from '../lib/bestiaryclasses.mjs';

const views = loadData('views.json'), viewsProv = loadData('provenance/views.json');
const view = views.bestiaryClasses, prov = viewsProv.bestiaryClasses, words = views.bestiaryWords, wordsProv = viewsProv.bestiaryWords;
const rosters = loadData('rosters.json'), rostersProv = loadData('provenance/rosters.json');
const kit = loadData('kit-cards.json'), kitProv = loadData('provenance/kit-cards.json');
const bossCards = loadData('boss-cards.json'), bossProv = loadData('provenance/boss-cards.json');
const files = new Map();
const linesOf = (file) => { if (!files.has(file)) files.set(file, recordText(file).split('\n')); return files.get(file); };
const lineOf = (file, line) => linesOf(file)[line - 1];
const clone = (v) => JSON.parse(JSON.stringify(v));
const ofKind = (kind) => view.order.find((id) => words.entries[id].kind.split(':')[0] === kind);
const aBoss = ofKind('Boss'), aGiant = ofKind('Giant');
const bossesFile = prov.entries[aBoss].speed.file, balanceFile = prov.classWords.file;
const run = (change = () => {}) => {
  const a = { words: clone(words), rosters: clone(rosters), kit: clone(kit), bossCards: clone(bossCards), bosses: [...linesOf(bossesFile)], balance: [...linesOf(balanceFile)] };
  change(a);
  return readBestiaryClasses(a.words, wordsProv, a.rosters, rostersProv, a.kit, kitProv, a.bossCards, bossProv, linesOf, { file: bossesFile, lines: a.bosses }, { file: balanceFile, lines: a.balance });
};
const fails = (change, what) => assert.throws(() => run(change), (e) => e instanceof BestiaryClassError && what.test(e.message), String(what));
// the class words' table, read here apart from the reader: a word, the first number of its cell
const numbers = new Map();
for (let i = prov.classWords.line + 1; lineOf(balanceFile, i + 1)?.startsWith('|'); i++) {
  const [word, number] = lineOf(balanceFile, i + 1).split('|').slice(1, -1).map((c) => c.trim());
  const all = [...number.matchAll(/[\d.]+/g)].map((m) => Number(m[0]));
  if (all.length) numbers.set(word.toUpperCase(), /L\/s/.test(number) ? all[all.length - 1] : all[0]);
}
const stats = (land, name) => rosters.lands.find((l) => `LA${l.number}` === land).bodies.find((b) => b.name === name)?.fields.Stats.classes;

test('bestiary classes: the view is what the reader makes; every body of the Bestiary has three words in capitals, each on its plan line', () => {
  const r = run();
  assert.deepEqual(clone(r.value), view);
  assert.deepEqual(clone(r.provenance), prov);
  assert.deepEqual(view.order, words.order);
  const rule = lineOf(prov.file, prov.line);
  assert.ok(/HEALTH is its health class; DAMAGE is the class of its strongest strike; SPEED is its fastest gait between attacks/.test(rule), 'the rule stands on the view\'s line');
  const count = {};
  for (const id of view.order) {
    const e = view.entries[id], p = prov.entries[id], w = words.entries[id], kind = w.kind.split(':')[0];
    assert.deepEqual(Object.keys(e).sort(), ['damage', 'health', 'speed'], id);
    for (const k of Object.keys(e)) {
      assert.equal(e[k], e[k].toUpperCase(), `${id} ${k}`);
      assert.ok(lineOf(p[k].file, p[k].line).toUpperCase().includes(e[k]), `${id}: its ${k} word ${e[k]} stands on ${p[k].file} line ${p[k].line}`);
    }
    assert.ok(numbers.has(e.damage) && numbers.has(e.speed), `${id}: ${e.damage} and ${e.speed} are words of the class words' table`);
    if (w.from === 'rosters') {
      const c = stats(w.land, w.name);
      assert.deepEqual(e, { health: c.health.class.toUpperCase(), damage: c.damage.class.toUpperCase(), speed: (c.speed ?? c.gait).class.toUpperCase() }, id);
    } else if (w.from === 'lords') {
      assert.deepEqual(Object.values(e).sort(), Object.values(words.lordClassCaps.words).sort(), id);
      for (const line of words.lordClassCaps.order) assert.equal(e[line.split('.').pop()], words.lordClassCaps.words[line], `${id} ${line}`);
    } else {
      assert.equal(e.health, w.healthCaps, id);
      assert.equal(e.health, words.healthCaps[kind], id);
    }
    count[kind] = (count[kind] ?? 0) + 1;
  }
  console.log(`bestiary classes: ${view.order.length} entries (${Object.entries(count).map(([k, n]) => `${n} ${k}`).join(', ')})`);
});

test('bestiary classes: a boss\'s damage word is no weaker than any class word of its kit cards\' strikes, its speed word is the fastest of its role\'s line; a giant\'s speed is its regular\'s', () => {
  const classes = [...numbers.keys()];
  const wordsOf = (raw) => classes.filter((c) => new RegExp('\\b' + c[0] + c.slice(1).toLowerCase() + '\\b').test(raw ?? ''));
  let bosses = 0, giants = 0, strikes = 0;
  for (const id of view.order) {
    const e = view.entries[id], w = words.entries[id], [kind, sub] = w.kind.split(': ');
    if (kind === 'Boss') {
      const card = bossCards[w.land].find((c) => c.name === w.name);
      assert.equal(card.role, sub, id);
      const codes = card.tables.flatMap((t) => t.rows).filter((r) => r['Kit card']).map((r) => /^\w+/.exec(r['Kit card'].raw)[0]);
      assert.ok(codes.length > 0, id);
      for (const code of codes) for (const c of wordsOf(kit.cards[code].fields.Strike.raw)) { assert.ok(numbers.get(c) <= numbers.get(e.damage), `${id}: ${code} strikes ${c}, the view says ${e.damage}`); strikes++; }
      const line = lineOf(prov.entries[id].speed.file, prov.entries[id].speed.line).split(' Helpers:')[0];
      assert.ok(/^(- )?How it (moves|flees): /.test(line), `${id}: its speed stands on a line "How it moves" or "How it flees"`);
      const gaits = wordsOf(line);
      assert.ok(gaits.includes(e.speed), id);
      for (const g of gaits) assert.ok(numbers.get(g) <= numbers.get(e.speed), `${id}: the line names ${g}, the view says ${e.speed}`);
      bosses++;
    }
    if (kind === 'Giant') {
      const regular = stats(w.land, w.name.replace(/^\w+ /, ''));
      assert.ok(regular, `${id}: the rosters hold its regular`);
      assert.equal(e.speed, (regular.speed ?? regular.gait).class.toUpperCase(), id);
      const row = lineOf(prov.entries[id].damage.file, prov.entries[id].damage.line);
      assert.ok(wordsOf(row).includes(e.damage), id);
      giants++;
    }
  }
  assert.ok(bosses > 0 && giants > 0 && strikes > 0);
  console.log(`bestiary classes: ${bosses} bosses held against ${strikes} class words of their kit cards' strikes; ${giants} giants against their regulars`);
});

test('bestiary classes: the reader stops by name; no word is fallen back to', () => {
  const boss = words.entries[aBoss], giant = words.entries[aGiant], role = boss.kind.split(': ')[1];
  const movesAt = prov.entries[aBoss].speed.line - 1;
  const regular = view.order.find((id) => words.entries[id].from === 'rosters'), reg = words.entries[regular];
  const body = (a, land, name) => a.rosters.lands.find((l) => `LA${l.number}` === land).bodies.find((b) => b.name === name);
  fails((a) => { a.bosses[movesAt] = a.bosses[movesAt].replace(/^(- )?How it (moves|flees): /, 'Its way: '); }, new RegExp(`the role ${role} .* has no line "How it moves"`));
  fails((a) => { a.bosses.splice(movesAt, 0, a.bosses[movesAt]); }, /has a second line "How it moves" or "How it flees"/);
  const anyClass = new RegExp('\\b(' + [...numbers.keys()].map((c) => c[0] + c.slice(1).toLowerCase()).join('|') + ')\\b', 'g');
  fails((a) => { a.bosses[movesAt] = a.bosses[movesAt].replace(anyClass, 'a pace'); }, /names no gait of/);
  fails((a) => { let i = prov.classWords.line - 2; while (a.balance[i].trim() === '') i--; a.balance[i] = a.balance[i].split(',')[0] + ':'; }, /does not stand once/);
  fails((a) => { const i = prov.classWords.line + 1; a.balance[i] = a.balance[i].replace(/\| [^|]*= [\d.]+ L\/s[^|]*\|/, '| quick |'); }, /reads as no speed .* and as no damage/);
  fails((a) => { delete body(a, reg.land, reg.name).fields.Stats; }, /hold no line "Stats" with its classes/);
  fails((a) => { body(a, reg.land, reg.name).fields.Stats.classes.damage.class = 'Mighty'; }, /the damage class Mighty of .* is no damage class/);
  fails((a) => { a.bossCards[boss.land] = a.bossCards[boss.land].filter((c) => c.name !== boss.name); }, /hold no card of/);
  fails((a) => { const c = a.bossCards[boss.land].find((x) => x.name === boss.name); c.tables[0].rows[0]['Kit card'].raw = 'Z9 Unknown'; }, /names no kit card/);
  fails((a) => { for (const c of Object.values(a.kit.cards)) c.fields.Strike && (c.fields.Strike.raw = 'it strikes.'); for (const c of a.bossCards[boss.land]) for (const t of c.tables) for (const r of t.rows) if (r.Overrides) r.Overrides.raw = 'None.'; }, /no damage class stands in/);
  fails((a) => { delete a.words.entries[aGiant].healthCaps; }, /has no health word in views\.bestiaryWords/);
  fails((a) => { a.words.entries[aGiant].name = giant.name.replace(/^\w+ /, 'Great '); }, /hold no card of|does not open with/);
  fails((a) => { a.words.entries[aGiant].kind = 'Giant: Tumbler'; }, /0 rows of the giants' table fit/);
  fails((a) => { const i = a.bosses.findIndex((l) => /^\| Giant \| Inherited move at giant size/.test(l)); a.bosses[i] = a.bosses[i].replace('Added attack', 'Its own attack'); }, /the giants' table .* stands 0 times/);
  fails((a) => { a.words.lordClassCaps.order = a.words.lordClassCaps.order.slice(1); }, /one line that ends in health, one in damage and one in speed/);
});
