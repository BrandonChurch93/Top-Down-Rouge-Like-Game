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

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
// First the words of the marks on a made-up plan and a made-up where file: no file, term or shape of the game.
const MADE_DIR = 'made-up', MADE_FILE = 'made-up/A.md', MADE_WHERE = 'made-up.where.tsv';
const MADE_LINES = [
  '**Lords**: the line of the lords, made here.',
  'A mark shows a hit before it lands: cone, lane or ring. Every attack has one.',
  'Elsewhere it is said again, before it lands: and no more.',
  'No mark on Alpha (the first), Beta and the bite in Gamma; each keeps its shape.',
];
const MADE_ROWS = [
  ['shapes', 'A.md', 'before it lands: <…>. Every attack', ''],
  ['regularList', 'A.md', 'No mark on <…>; each keeps', ''],
  ['treatments', 'A.md', '**Lords**:', ''],
  ['mark', 'Cone', 'Cone | Cones', 'cone'],
  ['mark', 'Lane', 'Lane | Lanes', 'lane'],
  ['regular', 'none for a regular', 'No mark for a regular | has no mark', ''],
  ['elite', 'the elite\'s mark', 'Mark when an elite uses it', ''],
  ['neutral', 'no danger', 'No danger mark | no danger mark', ''],
  ['treatment', 'way A', 'Way A:', ''],
];
const madeWords = (rows = MADE_ROWS, header = 'kind\tname\twords\tshape') => readMarkWords(new Map([[MADE_FILE, parseMd(MADE_LINES.join('\n'))]]), MADE_DIR, { path: MADE_WHERE, text: `${[header, ...rows.map((r) => r.join('\t'))].join('\n')}\n` });
/** The made-up rows with the row of this kind changed, left out (null) or followed by more. */
const rowsWith = (kind, f) => MADE_ROWS.flatMap((r) => (r[0] === kind && r === MADE_ROWS.find((x) => x[0] === kind) ? (f === null ? [] : f(r)) : [r]));
const stopsWith = (f, message) => assert.throws(f, (e) => { assert.ok(e instanceof AttackCardError, String(e.stack)); assert.equal(e.message, message); return true; });
const rowAt = (kind) => `${MADE_WHERE} line ${MADE_ROWS.findIndex((r) => r[0] === kind) + 2}`;

test('attack cards, made-up: the words of the marks are the rows of the where file, the shapes and the names of the list the words between the plan\'s own, and the line of the lords the line from its opening words', () => {
  const v = madeWords();
  assert.deepEqual(v.shapes, ['cone', 'lane', 'ring']);
  // the line that says the opening words again without the closing ones is not the sentence
  assert.deepEqual(v.shapesAt, { file: MADE_FILE, line: 2, how: 'the list between the plan\'s words "before it lands: " and ". Every attack"' });
  // a bracket is left out, and a name after " in " is the card's
  assert.deepEqual(v.regularList, ['Alpha', 'Beta', 'Gamma']);
  assert.deepEqual(v.regularListAt, { file: MADE_FILE, line: 4, how: 'the names between the plan\'s words "No mark on " and "; each keeps"; a name after " in " is the card\'s' });
  // words that open their line are found there
  assert.equal(v.treatmentsLine, MADE_LINES[0]);
  assert.deepEqual(v.treatmentsAt, { file: MADE_FILE, line: 1 });
  assert.deepEqual(v.marks, [{ term: 'Cone', shape: 'cone', words: ['Cone', 'Cones'], at: rowAt('mark') }, { term: 'Lane', shape: 'lane', words: ['Lane', 'Lanes'], at: `${MADE_WHERE} line 6` }]);
  assert.deepEqual(v.regular, [{ name: 'none for a regular', words: 'No mark for a regular', at: rowAt('regular') }, { name: 'none for a regular', words: 'has no mark', at: rowAt('regular') }]);
  assert.deepEqual(v.elite, [{ name: 'the elite\'s mark', words: 'Mark when an elite uses it', at: rowAt('elite') }]);
  assert.deepEqual(v.neutral, [{ name: 'no danger', words: 'No danger mark', at: rowAt('neutral') }, { name: 'no danger', words: 'no danger mark', at: rowAt('neutral') }]);
  assert.deepEqual(v.treatments, [{ name: 'way A', words: 'Way A:', at: rowAt('treatment') }]);
  assert.equal(v.where, MADE_WHERE);
  assert.deepEqual([...v.termOf.keys()], ['Cone', 'Cones', 'Lane', 'Lanes']);
});

test('attack cards, made-up: the marks a text names, each term once in the order of its first place with the words that name it, and the count written before it: a number word or a bare whole number with plain words between, never across a joining word, another mark or a measure', () => {
  const v = madeWords();
  const cone = (more) => ({ term: 'Cone', shape: 'cone', ...more }), lane = (more) => ({ term: 'Lane', shape: 'lane', ...more });
  assert.deepEqual(marksIn('A Cone here', v), [cone({ words: ['Cone'] })]);
  assert.deepEqual(marksIn('Cones, then a Cone and more Cones beside a Lane', v), [cone({ words: ['Cones', 'Cone'] }), lane({ words: ['Lane'] })]);
  // the count: a number word, with a capital or without, and the plain words between; a bare whole number
  assert.deepEqual(marksIn('Two Cones', v), [cone({ words: ['Cones'], count: 2, countWords: 'Two' })]);
  assert.deepEqual(marksIn('It lays three long thin Lanes', v), [lane({ words: ['Lanes'], count: 3, countWords: 'three long thin' })]);
  assert.deepEqual(marksIn('4 Cones', v), [cone({ words: ['Cones'], count: 4, countWords: '4' })]);
  // the count of the first place stands; a later place gives none where the first had none
  assert.deepEqual(marksIn('Two Cones, then five Cones', v), [cone({ words: ['Cones'], count: 2, countWords: 'Two' })]);
  assert.deepEqual(marksIn('A Cone, then five Cones', v), [cone({ words: ['Cone', 'Cones'], count: 5, countWords: 'five' })]);
  // no count across a joining word, across another mark, or from a number that is a measure
  assert.deepEqual(marksIn('Two bites and Cones', v), [cone({ words: ['Cones'] })]);
  assert.deepEqual(marksIn('Two Lanes beside Cone', v), [lane({ words: ['Lanes'], count: 2, countWords: 'Two' }), cone({ words: ['Cone'] })]);
  assert.deepEqual(marksIn('3 s Cone', v), [cone({ words: ['Cone'] })]);
  assert.deepEqual(marksIn('3 s wide Cone', v), [cone({ words: ['Cone'] })]);
  assert.deepEqual(marksIn('12 3rd Cones', v), [cone({ words: ['Cones'] })]);
  // a number with plain words that are no measure is a count
  assert.deepEqual(marksIn('3 wide Cones', v), [cone({ words: ['Cones'], count: 3, countWords: '3 wide' })]);
  assert.deepEqual(marksIn('no mark of the list', v), []);
});

test('attack cards, made-up: a where file of another header, a plan file that is not there, words that stand no once, a row short of a column, a mark with no shape or a shape that is not the plan\'s, a kind of no list, a needed row left out and a word under two marks each stop the build with their own words', () => {
  stopsWith(() => madeWords(MADE_ROWS, 'kinds\tname\twords\tshape'), `${MADE_WHERE}: the header must be kind, name, words, shape`);
  stopsWith(() => madeWords(rowsWith('shapes', (r) => [[r[0], 'Z.md', r[2], r[3]]])), `${rowAt('shapes')}: ${MADE_DIR}/Z.md is not in the plan`);
  stopsWith(() => madeWords(rowsWith('shapes', (r) => [[r[0], r[1], 'no such words<…>. Every attack', r[3]]])), `${rowAt('shapes')}: the words "no such words" stand 0 times in ${MADE_FILE}, not once (the sentence of the shapes)`);
  stopsWith(() => madeWords(rowsWith('shapes', (r) => [[r[0], r[1], 'before it lands: ', r[3]]])), `${rowAt('shapes')}: the words "before it lands: " stand 2 times in ${MADE_FILE}, not once (the sentence of the shapes)`);
  stopsWith(() => madeWords(rowsWith('regularList', (r) => [[r[0], r[1], 'No mark at <…>; each keeps', r[3]]])), `${rowAt('regularList')}: the words "No mark at " stand 0 times in ${MADE_FILE}, not once (the list of the cards a regular lays no mark for)`);
  stopsWith(() => madeWords(rowsWith('treatments', (r) => [[r[0], r[1], '**Ladies**:', r[3]]])), `${rowAt('treatments')}: the words "**Ladies**:" stand 0 times in ${MADE_FILE}, not once (the line of the lords' marks)`);
  // a row whose words open with the gap: the closing words at the head of their line close an empty list
  stopsWith(() => madeWords(rowsWith('shapes', (r) => [[r[0], r[1], '<…>**Lords**', r[3]]])), `${rowAt('mark')}: the shape "cone" is not one of the plan's (: ${MADE_FILE}:1)`);
  const last = `${MADE_WHERE} line ${MADE_ROWS.length + 2}`;
  for (const short of [['', 'Ring', 'Ring', 'ring'], ['mark', '', 'Ring', 'ring'], ['mark', 'Ring', '', 'ring']]) stopsWith(() => madeWords([...MADE_ROWS, short]), `${last}: kind, name and words are needed`);
  stopsWith(() => madeWords([...MADE_ROWS, ['mark', 'Ring', 'Ring', '']]), `${last}: a mark needs a shape`);
  stopsWith(() => madeWords([...MADE_ROWS, ['colour', 'Ring', 'Ring', 'ring']]), `${last}: the kind is shapes, regularList, treatments, mark, treatment, neutral, regular or elite`);
  for (const kind of ['shapes', 'regularList', 'treatments']) stopsWith(() => madeWords(rowsWith(kind, null)), `${MADE_WHERE}: the rows shapes, regularList and treatments are needed`);
  stopsWith(() => madeWords(rowsWith('mark', (r) => [[r[0], r[1], r[2], 'blob']])), `${rowAt('mark')}: the shape "blob" is not one of the plan's (cone, lane, ring: ${MADE_FILE}:2)`);
  for (const kind of ['regular', 'elite']) stopsWith(() => madeWords(rowsWith(kind, null)), `${MADE_WHERE}: the rows regular and elite are needed`);
  stopsWith(() => madeWords([...MADE_ROWS, ['mark', 'Ring', 'Ring | Cone', 'ring']]), `${MADE_WHERE}: a word stands under two marks`);
});

// Then the reader of the cards on the data as made, with one thing of it changed at a time. What is put in the
// place of the plan's is made here and said so; every other word is read from the where files, the plan or the made data.
const inputs = () => ({ byPath: byPath(), planDir, settings, settingsProv, enemyCards, enemyProv, kitCards, kitProv, bossCards, bossProv, planTables: planTables() });
const runWith = (over = {}, marks = marksText, cards = cardsText) => readAttackCards({ ...inputs(), ...over }, { path: marksPath, text: marks }, { path: cardsPath, text: cards });
const cardRows = cardsText.split('\n').filter((l) => l !== '');
const markRows = marksText.split('\n').filter((l) => l !== '');
/** The where file of the marks with a second way of saying the elite's mark, made here: words that stand in no card. */
const twoWaysOfTheElite = `${markRows.map((r) => { const c = r.split('\t'); if (c[0] === 'elite') c[2] = `${c[2]} | words of no card, made here`; return c.join('\t'); }).join('\n')}\n`;
assert.notEqual(twoWaysOfTheElite, marksText);
/** The plan with one line changed. */
const planWithLine = (file, n, f) => { const plan = byPath(), md = plan.get(file); plan.set(file, { ...md, lines: md.lines.map((l, i) => (i === n - 1 ? f(l) : l)) }); return plan; };
/** The enemy cards with the card of this heading changed. */
const enemyWith = (heading, f) => { const changed = clone(enemyCards); f(changed.cards.find((c) => c.heading === heading)); return changed; };

test('attack cards: the where file of the cards with another header, a row short of a column and a card that stands twice each stop the build with their own words; so does a class of the strike that is no setting', () => {
  stopsWith(() => runWith({}, marksText, cardsText.replace(/^set\t/, 'sets\t')), `${cardsPath}: the header must be set, card, form, mark`);
  const last = `${cardsPath} line ${cardRows.length + 1}`, [set, card, form, mark] = cardRows[1].split('\t');
  for (const short of [['', 'made here', form, mark], [set, '', form, mark], [set, 'made here', '', mark], [set, 'made here', form, '']]) stopsWith(() => runWith({}, marksText, `${cardRows.join('\n')}\n${short.join('\t')}\n`), `${last}: four columns are needed`);
  stopsWith(() => runWith({}, marksText, `${cardRows.join('\n')}\n${cardRows[1]}\n`), `${last}: the card "${card}" of ${set} stands twice`);
  // the class of the rally's strike: no such setting, a setting that is no word, a word that is no setting
  const noClass = 'attack cards: rally_strike_class does not name a damage class that is a setting';
  const { rally_strike_class: cls, ...rest } = settings;
  stopsWith(() => runWith({ settings: rest }), noClass);
  stopsWith(() => runWith({ settings: { ...rest, rally_strike_class: { ...cls, kind: 'number' } } }), noClass);
  stopsWith(() => runWith({ settings: { ...rest, rally_strike_class: { ...cls, value: 'made_here_no_class' } } }), noClass);
});

test('attack cards: a card with a Tell and no Strike is no attack card; a card with no Recovery has no time of it and none unclear; two times beside the word cooldown are told as unclear, no time beside it is not; a field of the elite\'s mark on a card that lays its own mark is not kept as the elite\'s', () => {
  const plain = made.cards.find((c) => c.set === 'behaviours' && !c.groundMark.regularNone);
  const row = cardRows.findIndex((r) => r.split('\t')[0] === plain.set && r.split('\t')[1] === plain.card) + 1;
  // with its Strike gone the card is not read, and its row of the where file names no card
  stopsWith(() => runWith({ enemyCards: enemyWith(plain.card, (c) => { delete c.fields.Strike; }) }), `${cardsPath} line ${row}: no card of the plan is "${plain.set}" of "${plain.card}"`);
  const of = (r) => r.value.cards.find((c) => c.set === plain.set && c.card === plain.card);
  const base = of(runWith());
  assert.equal(typeof base.recovery_s, 'number');
  const noRecovery = of(runWith({ enemyCards: enemyWith(plain.card, (c) => { delete c.fields.Recovery; }) }));
  assert.ok(!('recovery_s' in noRecovery));
  assert.deepEqual(noRecovery.unclear, base.unclear.filter((u) => u.name !== 'recovery_s'));
  // the cooldown
  const cool = made.cards.find((c) => c.set !== 'kit' && typeof c.cooldown_s === 'number'), when = enemyCards.cards.find((c) => c.heading === cool.card).fields.When.raw;
  const ofCool = (r) => r.value.cards.find((c) => c.set === cool.set && c.card === cool.card);
  const twice = ofCool(runWith({ enemyCards: enemyWith(cool.card, (c) => { c.fields.When.raw = `${when} ${when}`; }) }));
  assert.ok(!('cooldown_s' in twice));
  assert.deepEqual(twice.unclear.filter((u) => u.name === 'cooldown_s'), [{ name: 'cooldown_s', field: 'When', why: '2 times stand beside the word cooldown', words: `${when} ${when}` }]);
  const none = ofCool(runWith({ enemyCards: enemyWith(cool.card, (c) => { c.fields.When.raw = 'Made here: when it likes.'; }) }));
  assert.ok(!('cooldown_s' in none));
  assert.deepEqual(none.unclear.filter((u) => u.name === 'cooldown_s'), []);
  // the field of the elite's mark, put here on a card that lays its own mark: the made data and its places stand as they were
  const label = markRows.find((r) => r.startsWith('elite\t')).split('\t')[2].split(' | ')[0];
  assert.ok(!Object.keys(enemyCards.cards.find((c) => c.heading === plain.card).fields).some((k) => k.toLowerCase() === label.toLowerCase()));
  const withField = runWith({ enemyCards: enemyWith(plain.card, (c) => { c.fields[label] = { raw: 'Made here.' }; }) });
  assert.deepEqual(clone(withField.value), made);
  assert.deepEqual(clone(withField.provenance), prov);
  // a second way of saying the elite's mark in the where file leaves every card as it was
  const more = runWith({}, twoWaysOfTheElite);
  assert.deepEqual(clone(more.value), made);
  // the counts handed to the build
  const r = runWith();
  assert.deepEqual(r.counts, {
    cards: made.cards.length, ...Object.fromEntries(made.sets.map((s) => [s, made.cards.filter((c) => c.set === s).length])),
    bossCards: made.bosses.length, bossAttacks: made.bosses.reduce((n, b) => n + b.attacks.length, 0),
    withMark: made.cards.filter((c) => c.groundMark.lays).length, withoutMark: made.cards.filter((c) => !c.groundMark.lays).length,
  });
  assert.equal(r.counts.withMark + r.counts.withoutMark, r.counts.cards);
});

test('attack cards: a card whose Tell says a regular lays no mark, and that names no mark for an elite either, lays none', () => {
  const none = made.cards.find((c) => c.groundMark.regularNone && c.groundMark.marks.length === 0);
  const label = markRows.find((r) => r.startsWith('elite\t')).split('\t')[2].split(' | ')[0];
  const says = markRows.find((r) => r.startsWith('regular\t')).split('\t')[2].split(' | ')[0];
  const rowNo = cardRows.findIndex((r) => r.split('\t')[0] === none.set && r.split('\t')[1] === none.card);
  // the Tell is the plan's words that say so and nothing more (made here); the field of the elite's mark is gone; the row of the where file says the same
  const changed = enemyWith(none.card, (c) => { c.fields.Tell.raw = `${says}.`; for (const k of Object.keys(c.fields)) if (k.toLowerCase() === label.toLowerCase()) delete c.fields[k]; });
  const cards = cardRows.map((r, i) => (i === rowNo ? [...r.split('\t').slice(0, 3), 'none for a regular; when elite: '].join('\t') : r)).join('\n') + '\n';
  const g = runWith({ enemyCards: changed }, marksText, cards).value.cards.find((c) => c.set === none.set && c.card === none.card).groundMark;
  assert.deepEqual(g, { lays: false, regularNone: true, laysForRegular: false, marks: [], eliteMarks: [], neutral: [] });
  // a sentence of the elite's mark in the Tell itself (made here, with the first mark of the where file): the mark is the elite's and
  // not the regular's, by any one of the ways the where file says it (a second way is made here, and stands in no sentence)
  const [, term, words, shape] = markRows.find((r) => r.startsWith('mark\t')).split('\t'), word = words.split(' | ')[0];
  const inTell = enemyWith(none.card, (c) => { c.fields.Tell.raw = `${says}. ${label}: ${word}.`; for (const k of Object.keys(c.fields)) if (k.toLowerCase() === label.toLowerCase()) delete c.fields[k]; });
  const cardsOf = (mark) => cardRows.map((r, i) => (i === rowNo ? [...r.split('\t').slice(0, 3), mark].join('\t') : r)).join('\n') + '\n';
  for (const marks of [marksText, twoWaysOfTheElite]) {
    const e = runWith({ enemyCards: inTell }, marks, cardsOf(`none for a regular; when elite: ${term}`)).value.cards.find((c) => c.set === none.set && c.card === none.card).groundMark;
    assert.deepEqual(e, { lays: true, regularNone: true, laysForRegular: false, marks: [], eliteMarks: [{ term, shape, words: [word] }], neutral: [] });
  }
});

test('attack cards: the line of the lords\' marks: a sentence with the words of two treatments, a lord card the line does not name, a code of no lord card, and a lord whose mark and treatment do not go together each stop the build with their own words; a lord with a neutral treatment beside another still lays its mark', () => {
  const at = prov.lordMarks, where = `${at.file}:${at.line}`, text = line(at.file, at.line);
  const head = markRows.find((r) => r.startsWith('treatments\t')).split('\t')[2];
  const treatments = markRows.filter((r) => r.startsWith('treatment\t')).map((r) => r.split('\t'));
  // the first sentence of the line that holds a treatment's words, and a row made here with the sentence's own opening as its words
  const first = text.slice(text.indexOf(head)).split(/(?<=[.;]) /).find((s) => treatments.some((t) => s.includes(t[2])));
  stopsWith(() => runWith({}, `${markRows.join('\n')}\ntreatment\tmade here\t${first.slice(0, 12)}\t\n`), `${where}: the sentence "${first.slice(0, 60)}" holds the words of 2 treatments`);
  // a lord card whose code the line does not name (the code is made here, and the card's row with it)
  const lords = made.cards.filter((c) => c.set === 'lords'), lord = lords.find((c) => c.groundMark.lays), code = 'Z9';
  assert.ok(!lords.some((c) => c.code === code) && !new RegExp(`\\b${code}\\b`).test(text));
  const renamed = lord.card.replace(lord.code, code), tellLine = prov.cards.find((p) => p.set === 'lords' && p.card === lord.card).groundMark.line;
  const cards = cardRows.map((r) => (r.split('\t')[0] === 'lords' && r.split('\t')[1] === lord.card ? r.replace(lord.card, renamed) : r)).join('\n') + '\n';
  stopsWith(() => runWith({ enemyCards: enemyWith(lord.card, (c) => { c.heading = renamed; }) }, marksText, cards), `${lord.file}:${tellLine}: the lord card "${renamed}" is not named in the line of the lords' marks (${where})`);
  // a sentence made here at the line's end with the words of the neutral treatment
  const neutral = treatments.find((t) => t[1] === 'neutral')[2];
  const withSentence = (c) => planWithLine(at.file, at.line, (l) => `${l} ${c} ${neutral}.`);
  stopsWith(() => runWith({ byPath: withSentence(code) }), `${where}: the line names ${code}, no lord card has that code`);
  // the same sentence for a lord that lays a mark: its treatments are the plan's and the neutral one, and it still lays its mark
  const mixed = runWith({ byPath: withSentence(lord.code) }).value.cards.find((c) => c.code === lord.code);
  assert.deepEqual(mixed.lordMark, [...lord.lordMark, { treatment: 'neutral' }]);
  assert.equal(mixed.groundMark.lays, true);
  // the first treatment of that lord named neutral in the where file: the first lord card of that treatment alone names a danger mark and is given none
  const name = lord.lordMark[0].treatment;
  assert.notEqual(name, 'neutral');
  const turned = lords.find((c) => c.lordMark.every((t) => t.treatment === name || t.treatment === 'neutral') === c.groundMark.lays);
  const marks = markRows.map((r) => (r.startsWith(`treatment\t${name}\t`) ? r.replace(`treatment\t${name}\t`, 'treatment\tneutral\t') : r)).join('\n') + '\n';
  const turnedLine = prov.cards.find((p) => p.set === 'lords' && p.card === turned.card).groundMark.line;
  stopsWith(() => runWith({}, marks), `${turned.file}:${turnedLine}: "${turned.card}" names a danger mark and ${where} gives it ${turned.lordMark.map(() => 'neutral').join(', ')}`);
  // a name made here at the head of the plan's list of the cards a regular lays no mark for
  const list = prov.regularList, listHead = markRows.find((r) => r.startsWith('regularList\t')).split('\t')[2].split('<…>')[0];
  const mine = made.cards.filter((c) => c.groundMark.regularNone).map((c) => c.card);
  stopsWith(() => runWith({ byPath: planWithLine(list.file, list.line, (l) => l.replace(listHead, `${listHead}Made Here, `)) }), `${list.file}:${list.line}: the plan's list of ground_mark_for_regular = none (${['Made Here', ...list.names].join(', ')}) is not the cards whose Tell says so (${mine.join('; ')})`);
});

test('attack cards: the giants\' table gone, a row of it that names no kit card, a kit card of no such code or a move of no card, a giant no row names, a boss card with no table of its attacks and an attack of no kit card each stop the build with their own words; a table of another header before the giants\' or before a boss\'s attacks is not read in its place', () => {
  const slug = Object.keys(planTablesProv).find((s) => planTablesProv[s].file === kitCards.file);
  const tablesWith = (f) => { const t = clone(planTables()); f(t.values[slug].tables, t.provenance[slug].tables); return t; };
  const isGiants = (t) => t.header[0] === 'Giant';
  const giants = planTables().values[slug].tables.find(isGiants), giantsAt = planTablesProv[slug].tables[giants.id];
  assert.equal(giantsAt.headerLine, prov.giantsTable.line);
  stopsWith(() => runWith({ planTables: tablesWith((tables) => { tables.splice(tables.findIndex(isGiants), 1); }) }), `${kitCards.file}: no table whose first column is Giant`);
  const rowStop = `${kitCards.file}:${giantsAt.rowLines[0]}: the row "${giants.rows[0][0]}" does not name one inherited card and one kit card`;
  const giantRow = (f) => ({ planTables: tablesWith((tables) => { const r = tables.find(isGiants).rows[0]; f(r); }) });
  stopsWith(() => runWith(giantRow((r) => { r[2] = 'Made here, with no card'; })), rowStop);
  stopsWith(() => runWith(giantRow((r) => { r[2] = r[2].replace(/\(card [A-Za-z]+\d\)/, '(card Zz9)'); })), rowStop);
  stopsWith(() => runWith(giantRow((r) => { r[1] = `Made Here${r[1].slice(r[1].indexOf(':'))}`; })), rowStop);
  // a table of three columns made here, before the giants': the made data stands as it was
  const before = runWith({ planTables: tablesWith((tables) => { tables.unshift({ id: 'made-here', header: ['A', 'B', 'C'], rows: [] }); }) });
  assert.deepEqual(clone(before.value), made);
  // a giant whose behaviour no row names
  const lands = Object.keys(bossCards).sort(), land = lands.find((la) => bossCards[la].some((b) => b.giantOf)), gi = bossCards[land].findIndex((b) => b.giantOf);
  const bossesWith = (la, i, f) => { const b = clone(bossCards), p = clone(bossProv); f(b[la][i], p[la][i]); return { bossCards: b, bossProv: p }; };
  const gp = bossProv[land][gi];
  stopsWith(() => runWith(bossesWith(land, gi, (b) => { b.giantOf = 'Made Here'; })), `${gp.file}:${gp.line}: "${bossCards[land][gi].name}" is the giant of "Made Here", which 0 rows of the giants' table name (${kitCards.file}:${giantsAt.headerLine})`);
  // a boss
  const bl = lands.find((la) => bossCards[la].some((b) => !b.giantOf)), bi = bossCards[bl].findIndex((b) => !b.giantOf), boss = bossCards[bl][bi], bp = bossProv[bl][bi];
  stopsWith(() => runWith(bossesWith(bl, bi, (b) => { b.tables = []; })), `${bp.file}:${bp.line}: the boss card "${boss.name}" holds no table of its attacks (columns Kit card and Mark)`);
  const ti = boss.tables.findIndex((t) => t.header.includes('Kit card') && t.header.includes('Mark')), attack = boss.tables[ti].rows[0];
  stopsWith(() => runWith(bossesWith(bl, bi, (b) => { b.tables[ti].rows[0]['Kit card'].raw = 'Zz9'; })), `${bp.tables[ti].file}:${bp.tables[ti].rowLines[0]}: the kit card "Zz9" of "${attack.Attack.raw}" is no kit card of ${kitCards.file}`);
  // a table with a Mark column and no Kit card column, made here, before the boss's attacks: the made data stands as it was
  const other = runWith(bossesWith(bl, bi, (b, p) => { b.tables.unshift({ file: bp.file, heading: b.name, header: ['Mark', 'Made here'], rows: [] }); p.tables.unshift({ file: bp.file, headerLine: 0, rowLines: [] }); }));
  assert.deepEqual(clone(other.value), made);
  assert.deepEqual(clone(other.provenance), prov);
});
