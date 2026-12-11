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

// Made-up lands, cards and settings: one land that says "the same spill", one that names its setting, one whose
// sentence has two subjects that "each" spill. No value of the game is typed here.
test('runnerStrongerSpill: on made lands the three ways of a bullet are read, a card at the first place and a bullet on the card\'s last line are found, and every stop says its own words', () => {
  const WHERE = 'made.where.tsv', VIEW = 'view runnerStrongerSpill';
  const rowsOf = { kit: 'spilling extra coins', label: 'spills', named: "the stronger form's", each: 'each', same: 'recovery uses the same spill' };
  const whereOf = (r = rowsOf) => `${RUNNER_STRONGER_SPILL_HEADER.join('\t')}\n${Object.entries(r).map(([what, w]) => `${what}\t${w}\tmade`).join('\n')}\n`;
  const num = (value) => ({ kind: 'number', value });
  const made = () => ({
    where: whereOf(),
    lands: { value: {
      role: 'runner', names: ['spill.coins', 'speed', 'spill.other', 'coins', 'spill.gems'], spillWords: ['coins', 'gems'], order: ['a', 'b', 'c'],
      byLand: {
        a: { runner: 'hare', boss: 'The Hare', events: {} },
        b: { runner: 'stoat', boss: 'The Stoat', events: { dash: { coins: 1, bones: 1 }, hop: { gems: 1 } } },
        c: { runner: 'vole', boss: 'The Vole', events: { dig: { coins: 1 }, thump: { gems: 1 } } },
      },
    } },
    bossCards: {
      a: [{ name: 'The Hare', tables: [{ rows: [{ Code: { raw: 'MR2' }, Attack: { raw: 'Dash' } }, { Code: { raw: 'MR9' }, Attack: { raw: 'Dash' } }] }, { rows: [{ Code: { raw: 'MR2' }, Attack: { raw: 'Hop' } }] }] }],
      b: [{ name: 'Another', tables: [] }, { name: 'The Stoat', tables: [] }],
      c: [{ name: 'The Vole', tables: [] }],
    },
    bossProv: {
      a: [{ file: 'made/a.md', heading: 'The Hare (Runner)', line: 3, endLine: 6 }],
      b: [{ file: 'made/b.md', heading: 'Another (Brute)', line: 1, endLine: 2 }, { file: 'made/b.md', heading: 'The Stoat (Runner)', line: 3, endLine: 5 }],
      c: [{ file: 'made/c.md', heading: 'The Vole (Runner)', line: 1, endLine: 2 }],
    },
    kit: {
      value: { file: 'made/KIT.md', order: ['MR1', 'MR2'], cards: { MR1: { fields: { Rest: { raw: 'It sits.' } } }, MR2: { fields: { Opens: { raw: 'It runs.' }, Recovery: { raw: 'It thumps down, spilling extra coins.' } } } } },
      provenance: { MR1: { fields: { Rest: 4 } }, MR2: { fields: { Opens: 11, Recovery: 12 } } },
    },
    settings: { 'hare.spill.coins': num(5), 'hare.spill.gems': num(2), 'hare.spill.other': num(1), 'hare.coins': num(1), 'stoat.dash.coins': num(5), 'stoat.dash.bones': num(5), 'stoat.dash.gems': num(5), 'stoat.dash.coins.more': num(5), 'stoat.skip.coins': num(5), 'vole.dig.coins': num(5), 'vole.thump.gems': num(3) },
    files: {
      'made/a.md': ['# Land a', '- What it spills: not of this card', '## The Hare (Runner)', '', '- Moves: it runs', '- What it spills: Dash recovery uses the same spill.', '## Next'],
      'made/b.md': ['## Another (Brute)', '', '## The Stoat (Runner)', '- What it spills: Coins fly. The stronger form\'s Dash spills more (`stoat.dash.coins` = 5). The rest is plain.', '- Moves: it runs'],
      'made/c.md': ['## The Vole (Runner)', '- What it spills, and when: The dig spray and the stronger form\'s cart thump each drop coins (`vole.dig.coins` = 5, `vole.thump.gems` = 3).'],
    },
  });
  const read = (change = () => {}) => { const m = made(); change(m); return readRunnerStrongerSpill({ path: WHERE, text: m.where }, m.lands, m.bossCards, m.bossProv, m.kit, m.settings, (f) => m.files[f]); };
  const says = (change, message) => assert.throws(() => read(change), (e) => { assert.ok(e instanceof RunnerStrongerSpillError, e.stack); assert.equal(e.message, message); return true; }, message);
  const got = read();
  assert.deepEqual(got.value, {
    card: 'MR2', field: 'Recovery', order: ['a', 'b', 'c'],
    byLand: {
      // only the pattern's names that have a part before a spill's word
      a: { same: true, attack: 'Dash', settings: { coins: 'hare.spill.coins', gems: 'hare.spill.gems' } },
      b: { same: false, event: 'dash', settings: { coins: 'stoat.dash.coins' } },
      c: { same: false, event: 'thump', settings: { gems: 'vole.thump.gems' } },
    },
  });
  assert.deepEqual(got.counts, { lands: 3, named: 2, same: 1 });
  assert.deepEqual(got.provenance.kit, { file: 'made/KIT.md', line: 12, card: 'MR2', field: 'Recovery', words: 'spilling extra coins' });
  assert.deepEqual(got.provenance.where, { file: WHERE, lines: { kit: 2, label: 3, named: 4, each: 5, same: 6 } });
  assert.deepEqual(got.provenance.byLand, {
    a: { file: 'made/a.md', line: 6, heading: 'The Hare (Runner)', sentence: 'Dash recovery uses the same spill.', how: 'the sentence ends "recovery uses the same spill": the settings of the kit health spill, the pattern\'s names that end in a spill\'s word on the Runner\'s first part; "Dash" stands beside MR2 in a row of the Runner\'s tables' },
    b: { file: 'made/b.md', line: 4, heading: 'The Stoat (Runner)', sentence: 'The stronger form\'s Dash spills more (`stoat.dash.coins` = 5).', how: 'the one name in code marks in the round brackets after "the stronger form\'s"' },
    c: { file: 'made/c.md', line: 2, heading: 'The Vole (Runner)', sentence: 'The dig spray and the stronger form\'s cart thump each drop coins (`vole.dig.coins` = 5, `vole.thump.gems` = 3).', how: 'the name at place 2 of 2 in the round brackets, as the subject with "the stronger form\'s" stands at place 2 of the subjects joined by and that "each" spill' },
  });
  // the where file: a row of four cells, and each of the three cells alone left empty
  const badRow = (cells) => (m) => { m.where = whereOf().replace('label\tspills\tmade', cells.join('\t')); };
  for (const cells of [['label', 'spills', 'made', 'more'], ['', 'spills', 'made'], ['label', '', 'made'], ['label', 'spills', '']]) says(badRow(cells), `${WHERE}:3: a row needs what, words, why`);
  // a setting that is no number, either way
  says((m) => { m.settings['hare.spill.gems'] = { kind: 'number', value: '2' }; }, `${VIEW}: made/a.md line 6: the setting hare.spill.gems is no number`);
  says((m) => { m.settings['hare.spill.gems'] = { kind: 'list', value: 2 }; }, `${VIEW}: made/a.md line 6: the setting hare.spill.gems is no number`);
  says((m) => { delete m.settings['hare.spill.gems']; }, `${VIEW}: made/a.md line 6: the plan holds no setting hare.spill.gems`);
  says((m) => { m.lands.value.byLand.b.boss = 'The Weasel'; }, `${VIEW}: land b: the land card holds no boss "The Weasel"`);
  // the attack beside the kit card's code: a row with the attack and another code, a row with the code and another attack, are not it
  says((m) => { m.bossCards.a[0].tables[0].rows.shift(); }, `${VIEW}: made/a.md line 6: no row of the Runner's tables holds "Dash" beside the kit card MR2 (0 do)`);
  says((m) => { m.bossCards.a[0].tables[1].rows.push({ Attack: { raw: 'Dash' }, Code: { raw: 'MR2' } }); }, `${VIEW}: made/a.md line 6: no row of the Runner's tables holds "Dash" beside the kit card MR2 (2 do)`);
  // the brackets
  const stoat = (text) => (m) => { m.files['made/b.md'][3] = `- What it spills: ${text}`; };
  const noBrackets = `${VIEW}: made/b.md line 4: the sentence gives no setting in code marks in round brackets after "the stronger form's"`;
  says(stoat("The stronger form's Dash spills more."), noBrackets);
  says(stoat("The stronger form's Dash spills more (`stoat.dash.coins` = 5 and no end"), noBrackets);
  says(stoat("The stronger form's Dash spills more (`stoat.dash.coins`)."), noBrackets);
  says(stoat("The stronger form's Dash spills more (`stoat.dash.coins` = 5, `stoat.dash.gems` = 5)."), `${VIEW}: made/b.md line 4: the sentence names 2 settings in its brackets and no word orders them ("each")`);
  // a name that is a number of the settings and no spill of the Runner's own events: each of the three reasons alone
  const noSpill = (name) => `${VIEW}: made/b.md line 4: ${name} is no spill of the Runner's own events (views.runnerLands, b)`;
  for (const name of ['stoat.dash.coins.more', 'stoat.dash.bones', 'stoat.dash.gems', 'stoat.skip.coins', 'vole.dig.coins']) says(stoat(`The stronger form's Dash spills more (\`${name}\` = 5).`), noSpill(name));
});
