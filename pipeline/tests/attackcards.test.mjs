// The attack cards: each against the plan's own lines, read here without the builder's reader where it can be,
// and each stopping by name when the plan or a where row no longer reads so. No value of the game is typed
// here: every expected one is read from the plan's text or from the made data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, CONFIG, loadData, recordText } from './helpers.mjs';
import { parseMd } from '../lib/md.mjs';
import { readAttackCards, readMarkWords, marksIn, AttackCardError } from '../lib/attackcards.mjs';

const planDir = path.dirname(CONFIG.plan.door);
const made = loadData('attack-cards.json'), prov = loadData('provenance/attack-cards.json');
const settings = loadData('settings.json'), settingsProv = loadData('provenance/settings.json');
const enemyCards = loadData('enemy-cards.json'), enemyProv = loadData('provenance/enemy-cards.json');
const kitCards = loadData('kit-cards.json'), kitProv = loadData('provenance/kit-cards.json');
const bossCards = loadData('boss-cards.json'), bossProv = loadData('provenance/boss-cards.json');
const planTablesProv = loadData('provenance/plan-tables.json');
const marksPath = 'pipeline/marks.where.tsv', cardsPath = 'pipeline/attack-cards.where.tsv';
const marksText = fs.readFileSync(path.join(ROOT, marksPath), 'utf8'), cardsText = fs.readFileSync(path.join(ROOT, cardsPath), 'utf8');
const line = (file, n) => recordText(file).split('\n')[n - 1];
const byPath = () => new Map(fs.readdirSync(path.join(ROOT, planDir)).filter((f) => f.endsWith('.md')).map((f) => [`${planDir}/${f}`, parseMd(recordText(`${planDir}/${f}`))]));
const planTables = () => {
  const slug = Object.keys(planTablesProv).find((s) => planTablesProv[s].file === kitCards.file);
  return { values: { [slug]: loadData(`plan-tables/${slug}.json`) }, provenance: { [slug]: planTablesProv[slug] } };
};
const clone = (v) => JSON.parse(JSON.stringify(v));
const run = (o = {}) => readAttackCards({ byPath: o.byPath ?? byPath(), planDir, settings, settingsProv, enemyCards: o.enemyCards ?? enemyCards, enemyProv, kitCards: o.kitCards ?? kitCards, kitProv, bossCards, bossProv, planTables: planTables() },
  { path: marksPath, text: o.marks ?? marksText }, { path: cardsPath, text: o.cards ?? cardsText });

test('attack cards: the made file is what the reader makes; every enemy card with a Tell and a Strike, every kit card and every boss card is there once', () => {
  const r = run();
  assert.deepEqual(clone(r.value), made);
  assert.deepEqual(clone(r.provenance), prov);
  const want = enemyCards.cards.filter((c) => c.fields.Tell && c.fields.Strike).map((c) => c.heading);
  assert.deepEqual(made.cards.filter((c) => c.set !== 'kit').map((c) => c.card), want);
  assert.deepEqual(made.cards.filter((c) => c.set === 'kit').map((c) => c.card), kitCards.order);
  assert.deepEqual(made.bosses.map((b) => `${b.land} ${b.name}`), Object.keys(bossCards).sort().flatMap((la) => bossCards[la].map((b) => `${la} ${b.name}`)));
  assert.equal(new Set(made.cards.map((c) => `${c.set}\t${c.card}`)).size, made.cards.length);
});

test('attack cards: every mark stands in the plan\'s own line of the card in the plan\'s words, and a card without a mark names none of the plan\'s terms there', () => {
  const terms = Object.values(prov.terms).flatMap((t) => t.words);
  const holds = (text, w) => new RegExp(`(?<![A-Za-z-])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`).test(text);
  made.cards.forEach((c, i) => {
    const p = prov.cards[i], g = c.groundMark;
    assert.equal(p.card, c.card);
    const tell = line(p.file, p.groundMark.line), elite = p.groundMark.eliteLine ? line(p.file, p.groundMark.eliteLine) : '';
    for (const m of g.marks) for (const w of m.words) assert.ok(holds(tell, w), `${p.file}:${p.groundMark.line} holds "${w}" (${c.card})`);
    for (const m of g.eliteMarks ?? []) for (const w of m.words) assert.ok(holds(tell, w) || holds(elite, w), `${p.file}: the elite's mark "${w}" of ${c.card}`);
    for (const n of g.neutral) assert.ok(tell.includes(n), `${p.file}:${p.groundMark.line} holds "${n}"`);
    assert.equal(g.lays, g.marks.length + (g.eliteMarks ?? []).length > 0, c.card);
    if (!g.lays) for (const w of terms) assert.ok(!holds(tell, w), `${p.file}:${p.groundMark.line} names "${w}" and the card ${c.card} is said to lay no mark`);
    if (g.regularNone) assert.equal(g.laysForRegular, g.marks.length > 0, c.card);
    for (const m of [...g.marks, ...(g.eliteMarks ?? [])]) assert.ok(made.shapes.includes(m.shape), `${m.term}: ${m.shape}`);
    for (const [name, at] of Object.entries(p.common)) {
      const text = line(at.file, at.line), v = c[name];
      // a card said to do no damage: the plan's line says so in its own words
      if (v === true) { assert.ok(/\b(?:zero|no) (?:direct )?(?:damage|harm)\b/i.test(text), `${at.file}:${at.line} says ${name} of ${c.card}`); continue; }
      if (Array.isArray(v)) { for (const x of v) assert.ok(text.includes(x), `${at.file}:${at.line} holds ${name} ${x} of ${c.card}`); continue; }
      assert.ok(typeof v === 'number' ? new RegExp(`(?<![\\d.])${String(v).replace('.', '\\.')}0*(?!\\d)`).test(text) : text.includes(v), `${at.file}:${at.line} holds ${name} ${v} of ${c.card}`);
    }
  });
});

test('attack cards: the counts are the cards counted, and the cards a regular lays no mark for are the plan\'s own list', () => {
  const of = (list) => ({ cards: list.length, withMark: list.filter((c) => c.groundMark.lays).length, withoutMark: list.filter((c) => !c.groundMark.lays).length });
  for (const set of made.sets) {
    const got = made.counts.bySet[set], want = of(made.cards.filter((c) => c.set === set));
    assert.deepEqual({ cards: got.cards, withMark: got.withMark, withoutMark: got.withoutMark }, want, set);
    assert.equal(got.withMark + got.withoutMark, got.cards);
  }
  assert.equal(made.counts.enemy.cards + made.counts.kit.cards, made.cards.length);
  assert.equal(made.counts.bosses.cards, made.bosses.length);
  assert.equal(made.counts.bosses.attacks, made.bosses.reduce((n, b) => n + b.attacks.length, 0));
  // The plan's sentence, read here from the line: each name of it opens the heading of one card said so, and no other card is.
  const at = prov.regularList, text = line(at.file, at.line);
  const none = made.cards.filter((c) => c.groundMark.regularNone);
  assert.equal(none.length, at.names.length);
  for (const n of at.names) { assert.ok(text.includes(n), `${at.file}:${at.line} holds ${n}`); assert.equal(none.filter((c) => c.card.startsWith(n)).length, 1, n); }
  assert.ok(none.every((c) => c.set === 'behaviours'));
  // The shapes are the words of the plan's sentence.
  for (const s of made.shapes) assert.ok(line(prov.shapes.file, prov.shapes.line).includes(s), s);
});

test('attack cards: a lord card with only a neutral treatment in the plan\'s line of the lords\' marks lays no mark, every other lays one; a boss\'s attack is its kit card\'s, a giant has its inherited move and its added attack', () => {
  const lords = made.cards.filter((c) => c.set === 'lords'), text = line(prov.lordMarks.file, prov.lordMarks.line);
  assert.ok(lords.length > 0);
  for (const c of lords) {
    assert.ok(new RegExp(`\\b${c.code}\\b`).test(text), `${prov.lordMarks.file}:${prov.lordMarks.line} names ${c.code}`);
    assert.equal(c.lordMark.every((t) => t.treatment === 'neutral'), !c.groundMark.lays, c.card);
  }
  const kit = new Map(made.cards.filter((c) => c.set === 'kit').map((c) => [c.card, c]));
  made.bosses.forEach((b, i) => {
    const p = prov.bosses[i];
    assert.equal(p.attacks.length, b.attacks.length);
    if (b.giantOf) {
      assert.deepEqual(b.attacks.map((a) => a.kind), ['inherited', 'added']);
      const row = line(p.attacks[0].file, p.attacks[0].line);
      assert.ok(row.includes(`(card ${b.attacks[1].kitCard})`) && row.includes(`${b.attacks[0].card.split(',')[0].replace(/^Giant /, '')}:`), `${p.attacks[0].file}:${p.attacks[0].line}`);
    } else {
      assert.ok(b.attacks.length > 0, b.name);
      b.attacks.forEach((a, j) => {
        const row = line(p.attacks[j].file, p.attacks[j].line);
        assert.ok(row.includes(a.name) && row.includes(a.kitCard) && row.includes(a.ownMarkWords), `${p.attacks[j].file}:${p.attacks[j].line}`);
        assert.equal(a.lays, kit.get(a.kitCard).groundMark.lays);
        assert.equal(a.form, kit.get(a.kitCard).form);
      });
    }
  });
});

test('attack cards: a row that says another mark than the plan, a card without a row, a row without a card, a shape that is not the plan\'s and a plan line that no longer reads so each stop the build by name', () => {
  const rows = cardsText.split('\n'), first = made.cards.find((c) => c.groundMark.lays && !c.groundMark.regularNone);
  const at = rows.findIndex((r) => r.split('\t')[1] === first.card), cells = rows[at].split('\t');
  const none = made.cards.find((c) => !c.groundMark.lays).card;
  const noneMark = rows.find((r) => r.split('\t')[1] === none).split('\t')[3];
  assert.throws(() => run({ cards: rows.map((r, i) => (i === at ? [cells[0], cells[1], cells[2], noneMark].join('\t') : r)).join('\n') }), (e) => e instanceof AttackCardError && e.message.includes(first.card) && e.message.includes('no longer reads so'));
  assert.throws(() => run({ cards: rows.filter((r, i) => i !== at).join('\n') }), (e) => e instanceof AttackCardError && e.message.includes(first.card) && e.message.includes('has no row'));
  assert.throws(() => run({ cards: `${cardsText}${cells[0]}\tno such card\t${cells[2]}\t${cells[3]}\n` }), (e) => e instanceof AttackCardError && e.message.includes('no such card'));
  // The plan's words change: the term of the first marked card is written otherwise in its Tell.
  const changed = clone(enemyCards), i = changed.cards.findIndex((c) => c.heading === first.card), word = first.groundMark.marks[0].words[0];
  changed.cards[i].fields.Tell.raw = changed.cards[i].fields.Tell.raw.split(word).join(word.toLowerCase().replace(/ /g, '_'));
  assert.throws(() => run({ enemyCards: changed }), (e) => e instanceof AttackCardError && e.message.includes(first.card) && e.message.includes('no longer reads so'));
  // A shape that is not a word of the plan's sentence.
  const m = marksText.split('\n'), k = m.findIndex((r) => r.startsWith('mark\t'));
  assert.throws(() => run({ marks: m.map((r, j) => (j === k ? [...r.split('\t').slice(0, 3), 'blob'].join('\t') : r)).join('\n') }), (e) => e instanceof AttackCardError && e.message.includes('blob'));
  // The sentence of the shapes is gone from the plan.
  const plan = byPath(), file = prov.shapes.file, md = plan.get(file);
  plan.set(file, { ...md, lines: md.lines.map((l, j) => (j === prov.shapes.line - 1 ? l.replace('shows a hit before it lands', 'shows it') : l)) });
  assert.throws(() => run({ byPath: plan }), (e) => e instanceof AttackCardError && e.message.includes('not once'));
  // The vocabulary reads a text on its own.
  const v = readMarkWords(byPath(), planDir, { path: marksPath, text: marksText });
  assert.deepEqual(marksIn(`${first.groundMark.marks[0].words[0]} here`, v).map((x) => x.term), [first.groundMark.marks[0].term]);
});

test('attack cards: a shot\'s strike_s is the body\'s strike (the source\'s strike or its release poses), never the shot\'s travel', () => {
  const cards = Object.values(made.cards), provCards = Object.values(prov.cards);
  let source = 0, release = 0;
  for (const p of provCards) {
    const from = p.common?.strike_s;
    if (!from || !/shot's travel/.test(from.how)) continue;
    const card = cards.find((c) => c.card === p.card && c.set === p.set) ?? cards.find((c) => c.card === p.card);
    const words = line(from.file, from.line);
    const travel = /L (?:maximum travel in|over) ([\d.]+) s\b/.exec(line(from.file, prov.cards[Object.keys(prov.cards).find((k) => prov.cards[k] === p)].common.strikeClass.line));
    assert.ok(travel, `${p.card}: its Strike times a shot's travel`);
    assert.notEqual(card.strike_s, Number(travel[1]), `${p.card}: strike_s is not the travel`);
    if (from.field === 'Strike') { const m = /Source strike ([\d.]+) s\b/.exec(words); assert.ok(m, p.card); assert.equal(card.strike_s, Number(m[1]), p.card); source++; }
    else { assert.equal(from.field, 'Recovery'); const m = /after the ([\d.]+) s release pose sequence/.exec(words); assert.ok(m, p.card); assert.equal(card.strike_s, Number(m[1]), p.card); release++; }
    assert.ok(!card.unclear.some((u) => u.name === 'strike_s'), p.card);
  }
  assert.ok(source > 0, 'a card with the source\'s strike is read');
  assert.ok(release > 0, 'a card with the release poses is read');
  // no enemy card keeps a shot's travel as its strike: where the Strike's first sentence times a travel and the
  // card has a strike_s, it came by one of the two rules above
  for (const p of provCards) {
    const from = p.common?.strike_s;
    if (!from || from.field !== 'Strike' || /shot's travel/.test(from.how)) continue;
    const first = line(from.file, from.line).split(/(?<=\.) /)[0];
    assert.ok(!/L maximum travel in [\d.]+ s\b/.test(first), `${p.card}: its strike_s is read from a sentence that times a travel`);
  }
});
