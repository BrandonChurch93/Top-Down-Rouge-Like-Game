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

// Made here, and no word of the game: a made-up plan of one land with a regular, a lord, a boss and a giant, so
// that every stop of the reader can be met by one change and its words held whole. The class words' line is
// the first of its file and their table its last lines; the giants' table opens the bosses' file; a line "How
// it moves" stands under a heading that is no role's; a line "Happens" stands on the line after the boss's card.
const B_LEAD = 'The class words, with their numbers:';
const B_BOSSES = 'made-up/BOSSES.md', B_BALANCE = 'made-up/BALANCE.md', B_ROSTERS = 'made-up/ROSTERS.md', B_KIT = 'made-up/KIT.md', B_WORDS = 'made-up/WORDS.md';
const madeWorld = () => ({
  balance: [B_LEAD, '', '| Word | Number | Notes |', '|---|---|---|', '| Walk | = 1 L/s | made here |', '| Run | = 2 L/s | made here |', '| Light | 1 | made here |', '| Heavy | 2 health and more | made here |', '| Health classes | - | Frail, Tough. |'],
  words: { order: ['wolf', 'lord', 'thief', 'giant'], entries: {
    wolf: { land: 'LA1', kind: 'Regular', name: 'Wolf', from: 'rosters' },
    lord: { land: 'LA1', kind: 'Lord', name: 'Made Lord', from: 'lords' },
    thief: { land: 'LA1', kind: 'Boss: Tumbler', name: 'Horse Thief', from: 'text', healthCaps: 'TOUGH' },
    giant: { land: 'LA1', kind: 'Giant: Wolf', name: 'Giant Wolf', from: 'text', healthCaps: 'FRAIL' },
  }, lordClassCaps: { order: ['made.health', 'made.damage', 'made.speed'], words: { 'made.health': 'TOUGH', 'made.damage': 'HEAVY', 'made.speed': 'WALK' } } },
  wordsProv: { lordClassCaps: { file: B_WORDS, line: 3, how: 'made here' }, healthCaps: { Boss: { file: B_BALANCE, line: 30, how: 'made here' }, Giant: { file: B_BALANCE, line: 31, how: 'made here' } } },
  rosters: { lands: [{ number: 1, bodies: [{ name: 'Wolf', fields: { Stats: { classes: { health: { class: 'Frail' }, damage: { class: 'Light' }, gait: { class: 'Run' } } } } }] }] },
  rostersProv: { lands: [{ file: B_ROSTERS, bodies: [{ line: 4, fields: 6 }] }] },
  kit: { cards: { K1: { fields: { Strike: { raw: 'A Heavy blow.' } } }, K2: { fields: { Strike: { raw: 'A Light tap.' } } }, K3: { fields: {} } } },
  kitProv: { K1: { file: B_KIT, fields: { Strike: 12 } }, K2: { file: B_KIT, fields: { Strike: 22 } }, K3: { file: B_KIT, fields: {} } },
  bossCards: { LA1: [{ name: 'Horse Thief', role: 'Tumbler', tables: [{ rows: [{ 'Kit card': { raw: 'K2 Tap' }, Overrides: { raw: 'none' } }, { Words: { raw: 'made here' } }] }] }, { name: 'Giant Wolf', tables: [] }] },
  bossProv: { LA1: [{ file: B_BOSSES, line: 10, endLine: 13, tables: [{ rowLines: [12, 13] }] }, { file: B_BOSSES, line: 15, endLine: 15, tables: [] }] },
  bosses: [
    '| Giant | Inherited move at giant size | Added attack |', '|---|---|---|', '| Giant Wolf | A Light bite | Slam (card K1) |', '',
    '### 1.1 Tumbler', '- How it moves: at a Walk. Helpers: they Run.', '## Made here', 'How it moves: under no role, at a Run.', '',
    '## Horse Thief', '- Sees: a Heavy shadow.', '| K2 Tap | none |', '| made here |', '- Happens: after the card, made here.', '## Giant Wolf',
  ],
});
const runMade = (w) => readBestiaryClasses(w.words, w.wordsProv, w.rosters, w.rostersProv, w.kit, w.kitProv, w.bossCards, w.bossProv, () => w.bosses, { file: B_BOSSES, lines: w.bosses }, { file: B_BALANCE, lines: w.balance });
const madeWith = (change) => { const w = madeWorld(); change(w); return runMade(w); };
const madeStops = (message, change) => assert.throws(() => madeWith(change), (e) => { assert.ok(e instanceof BestiaryClassError, `${message}: ${e.stack}`); assert.equal(e.message, message); return true; }, message);
const madeStats = (w) => w.rosters.lands[0].bodies[0].fields.Stats.classes;

test('bestiary classes: a made-up plan reads to three words for a regular, a lord, a boss and a giant, each from its own place', () => {
  const w = madeWorld(), r = runMade(w), lineOfText = (lines, text) => lines.findIndex((l) => l.includes(text)) + 1;
  const stats = madeStats(w), lords = w.words.lordClassCaps.words;
  assert.deepEqual(r.value, { order: w.words.order, entries: {
    wolf: { health: stats.health.class.toUpperCase(), damage: stats.damage.class.toUpperCase(), speed: stats.gait.class.toUpperCase() },
    lord: { health: lords['made.health'], damage: lords['made.damage'], speed: lords['made.speed'] },
    // the boss: the stronger word stands on its line "Sees", not in its kit card; the faster gait stands after "Helpers:" and is not read
    thief: { health: w.words.entries.thief.healthCaps, damage: 'HEAVY', speed: 'WALK' },
    // the giant: the stronger word stands in the kit card of its row; its gait is its regular's
    giant: { health: w.words.entries.giant.healthCaps, damage: 'HEAVY', speed: stats.gait.class.toUpperCase() },
  } });
  assert.deepEqual(r.counts, { entries: 4, rosters: 1, lords: 1, bosses: 1, giants: 1 });
  const roster = { file: B_ROSTERS, line: w.rostersProv.lands[0].bodies[0].fields }, lord = w.wordsProv.lordClassCaps;
  const p = r.provenance, how = (x) => { assert.equal(typeof x.how, 'string'); assert.ok(x.how.length > 0); return { file: x.file, line: x.line }; };
  assert.equal(p.file, lord.file); assert.equal(p.line, lord.line);
  assert.deepEqual(p.classWords, { file: B_BALANCE, line: lineOfText(w.balance, '| Word | Number |') });
  for (const k of ['health', 'damage', 'speed']) { assert.deepEqual(how(p.entries.wolf[k]), roster); assert.deepEqual(p.entries.lord[k], lord); }
  assert.deepEqual(p.entries.thief.health, w.wordsProv.healthCaps.Boss);
  assert.deepEqual(how(p.entries.thief.damage), { file: B_BOSSES, line: lineOfText(w.bosses, '- Sees: ') });
  assert.deepEqual(how(p.entries.thief.speed), { file: B_BOSSES, line: lineOfText(w.bosses, '- How it moves: ') });
  assert.deepEqual(p.entries.giant.health, w.wordsProv.healthCaps.Giant);
  assert.deepEqual(how(p.entries.giant.damage), { file: B_KIT, line: w.kitProv.K1.fields.Strike });
  assert.deepEqual(how(p.entries.giant.speed), roster);
  // A speed in place of a gait is read as the gait is.
  assert.equal(madeWith((x) => { madeStats(x).speed = { class: 'Walk' }; delete madeStats(x).gait; }).value.entries.wolf.speed, 'WALK');
  // The stronger word in the Overrides of the kit card's row is read from that row's line.
  const over = madeWith((x) => { x.bossCards.LA1[0].tables[0].rows[0].Overrides.raw = 'a Heavy one'; x.bosses[10] = '- Sees: a Light shadow.'; });
  assert.equal(over.value.entries.thief.damage, 'HEAVY');
  assert.deepEqual(how(over.provenance.entries.thief.damage), { file: B_BOSSES, line: w.bossProv.LA1[0].tables[0].rowLines[0] });
  // A line "Happens" on the line after the card's last is no line of the card.
  const after = madeWith((x) => { x.bosses[10] = '- Sees: a Light shadow.'; x.bosses[13] = '- Happens: a Heavy fall, after the card.'; });
  assert.equal(after.value.entries.thief.damage, 'LIGHT');
  // The giants' table as the last lines of the file is read to its end.
  const tableOnly = madeWith((x) => { x.bosses = x.bosses.slice(0, 3); x.words.order = ['wolf', 'lord', 'giant']; });
  assert.deepEqual(tableOnly.value.entries.giant, r.value.entries.giant);
});

test('bestiary classes: on a made-up plan every stop of the class words\' table and of a body\'s line "Stats" says its own words', () => {
  const once = `${B_BALANCE}: the line "${B_LEAD}" does not stand once; the order of the class words is read from the table under it`;
  madeStops(once, (w) => { w.balance[0] = 'Other words.'; });
  madeStops(once, (w) => { w.balance.push(B_LEAD); });
  const opens = (line) => `${B_BALANCE} line ${line}: the table under "${B_LEAD}" no longer opens with the columns Word and Number`;
  madeStops(opens(5), (w) => { w.balance = ['# Made here', B_LEAD, '', '']; });
  madeStops(opens(3), (w) => { w.balance[2] = '| Words | Number | Notes |'; });
  madeStops(`${B_BALANCE} line 6: the class word Run has the number "quick", which reads as no speed ("= <n> L/s") and as no damage ("<n>" or "<n> health")`, (w) => { w.balance[5] = '| Run | quick | made here |'; });
  const holds = (g, d, h) => `${B_BALANCE} line 3: the table of the class words holds ${g} gaits, ${d} damage classes and ${h} health classes; each must hold one at least`;
  const less = (rows) => (w) => { w.balance = w.balance.filter((l, i) => !rows.includes(i)); };
  madeStops(holds(0, 2, 2), less([4, 5]));
  madeStops(holds(2, 0, 2), less([6, 7]));
  madeStops(holds(2, 2, 0), less([8]));
  madeStops('the rosters hold no line "Stats" with its classes for Wolf of land 1 (the Bestiary\'s wolf)', (w) => { delete w.rosters.lands[0].bodies[0].fields.Stats; });
  const gives = `${B_ROSTERS} line 6: the line "Stats" of Wolf does not give one health class, one damage class and one speed or gait`;
  madeStops(gives, (w) => { delete madeStats(w).health; });
  madeStops(gives, (w) => { madeStats(w).health = {}; });
  madeStops(gives, (w) => { madeStats(w).damage = {}; });
  madeStops(gives, (w) => { delete madeStats(w).gait; });
  madeStops(gives, (w) => { madeStats(w).speed = { class: 'Walk' }; });
  madeStops(`${B_ROSTERS} line 6: the health class Made of Wolf is no health class of ${B_BALANCE} line 3`, (w) => { madeStats(w).health.class = 'Made'; });
  madeStops(`${B_ROSTERS} line 6: the damage class Made of Wolf is no damage class of ${B_BALANCE} line 3`, (w) => { madeStats(w).damage.class = 'Made'; });
  madeStops(`${B_ROSTERS} line 6: the speed Made of Wolf is no gait of ${B_BALANCE} line 3`, (w) => { madeStats(w).gait.class = 'Made'; });
});

test('bestiary classes: on a made-up plan every stop of a role\'s line, of the giants\' table, of a boss and of a giant says its own words', () => {
  madeStops(`${B_BOSSES} line 7: the role Tumbler has a second line "How it moves" or "How it flees" (the first is line 6); its gait is read from one`, (w) => { w.bosses[6] = '- How it flees: at a Run.'; });
  madeStops(`${B_BOSSES}: the role Tumbler (the Bestiary's thief) has no line "How it moves" or "How it flees" under a heading "### <n>.<n> Tumbler"`, (w) => { w.bosses[5] = '- Its way: at a Walk.'; });
  madeStops(`${B_BOSSES} line 6: the line of the role Tumbler names no gait of ${B_BALANCE} line 3`, (w) => { w.bosses[5] = '- How it moves: at a pace. Helpers: they Run.'; });
  const stands = (n) => `${B_BOSSES}: the giants' table (Giant, Inherited move at giant size, Added attack) stands ${n} times`;
  madeStops(stands(0), (w) => { w.bosses[0] = '| Giant | Its move | Added attack |'; });
  madeStops(stands(2), (w) => { w.bosses.push(w.bosses[0]); });
  madeStops(`${B_BOSSES} line 3: the row "Great Wolf" of the giants' table does not open with "Giant"`, (w) => { w.bosses[2] = '| Great Wolf | A Light bite | Slam (card K1) |'; });
  const noCard = `${B_BOSSES} line 3: the added attack of Giant Wolf names no kit card ("(card <code>)")`;
  madeStops(noCard, (w) => { w.bosses[2] = '| Giant Wolf | A Light bite | Slam |'; });
  madeStops(noCard, (w) => { w.bosses[2] = '| Giant Wolf | A Light bite | Slam (card K9) |'; });
  madeStops(`${B_BOSSES} line 3: the kit card K3 has no field "Strike"`, (w) => { w.bosses[2] = '| Giant Wolf | A Light bite | Slam (card K3) |'; });
  madeStops('the lords\' class words stand under made.health, made.damage; the view wants one line that ends in health, one in damage and one in speed', (w) => { w.words.lordClassCaps.order.pop(); });
  // A boss.
  madeStops('the Bestiary\'s thief (Boss: Tumbler) has no health word in views.bestiaryWords', (w) => { delete w.words.entries.thief.healthCaps; });
  madeStops('the land cards of LA1 hold no card of Made here (the Bestiary\'s thief)', (w) => { w.words.entries.thief.name = 'Made here'; });
  madeStops(`${B_BOSSES} line 10: the card of Horse Thief is a Runner and the catalogue's thief a Tumbler`, (w) => { w.bossCards.LA1[0].role = 'Runner'; });
  madeStops(`${B_BOSSES} line 12: the cell "Kit card" of Horse Thief names no kit card`, (w) => { w.bossCards.LA1[0].tables[0].rows[0]['Kit card'].raw = 'K9 Made'; });
  madeStops(`${B_BOSSES} line 12: the kit card K3 has no field "Strike"`, (w) => { w.bossCards.LA1[0].tables[0].rows[0]['Kit card'].raw = 'K3 Made'; });
  madeStops(`${B_BOSSES} line 10: no damage class stands in the kit cards, the Overrides or the signature of Horse Thief`, (w) => { w.kit.cards.K2.fields.Strike.raw = 'A tap.'; w.bosses[10] = '- Sees: a shadow.'; });
  // A giant.
  const fit = (n, sub) => `${B_BOSSES} line 1: ${n} rows of the giants' table fit the giant of the ${sub} (Giant Wolf); one is read`;
  madeStops(fit(0, 'Stag'), (w) => { w.words.entries.giant.kind = 'Giant: Stag'; });
  madeStops(fit(2, 'Wolf'), (w) => { w.bosses.splice(3, 0, '| Giant Wolf | A Light bite | Slam (card K2) |'); w.bossProv.LA1.forEach((p) => { p.line++; p.endLine++; }); });
  madeStops(`${B_BOSSES} line 3: no damage class stands in the inherited move or in the card K1 of the giant of the Wolf`, (w) => { w.bosses[2] = '| Giant Wolf | A bite | Slam (card K1) |'; w.kit.cards.K1.fields.Strike.raw = 'A blow.'; });
  madeStops('the giant giant is shown as "Great Wolf", which does not open with "Giant"; its regular is found by the rest of the name', (w) => { w.words.entries.giant.name = 'Great Wolf'; w.bossCards.LA1[1].name = 'Great Wolf'; });
  madeStops('the Bestiary\'s giant is a Mount: Wolf; the view knows a regular, a named elite, a giant, a boss and a lord', (w) => { w.words.entries.giant.kind = 'Mount: Wolf'; });
});
