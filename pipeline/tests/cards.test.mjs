// The cards of the enemies, the elites and the lords: every labelled bullet of the three plan files is in the
// data once, as the plan's own text on the plan's own line; a measure is a number that stands in that text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { measuresIn, behavioursOf } from '../lib/cards.mjs';
import { dropAddresses } from '../lib/util.mjs';

const data = loadData('enemy-cards.json');
const prov = loadData('provenance/enemy-cards.json');
const first = loadData('first-run.json');
const rosters = loadData('rosters.json');
const settings = loadData('settings.json');
const manifest = loadData('MANIFEST.json');
const lines = new Map();
const planLines = (file) => { if (!lines.has(file)) lines.set(file, fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').map(dropAddresses)); return lines.get(file); };

test('every labelled bullet of the enemies, elites and lords files is one field of one card, the plan\'s text on the plan\'s line', () => {
  assert.equal(data.cards.length, prov.cards.length);
  const seen = new Map();
  let fields = 0;
  data.cards.forEach((card, i) => {
    const p = prov.cards[i];
    assert.equal(card.file, p.file);
    assert.equal(planLines(p.file)[p.line - 1].replace(/^#+ /, '').trim(), card.heading, `${p.file}:${p.line}`);
    for (const [label, f] of Object.entries(card.fields)) {
      const n = p.fields[label];
      assert.equal(planLines(p.file)[n - 1], `- **${label}**: ${f.raw}`, `${p.file}:${n}`);
      assert.ok(!seen.has(`${p.file}:${n}`), `${p.file}:${n} stands twice`);
      seen.set(`${p.file}:${n}`, true);
      for (const m of f.measures) assert.ok(f.raw.includes(String(m.value)) || f.raw.includes(m.value.toFixed(1)) || f.raw.includes(m.value.toFixed(2)), `${p.file}:${n} holds no ${m.value}`);
      for (const s of f.settings) { assert.ok(Object.hasOwn(settings, s)); assert.ok(f.raw.includes(`\`${s}\``)); }
      fields++;
    }
  });
  let bullets = 0;
  for (const file of new Set(data.cards.map((c) => c.file))) bullets += planLines(file).filter((l) => /^- \*\*[^*]+\*\*: /.test(l)).length;
  const twice = loadData('provenance/not-parsed.json').filter((x) => x.what === 'enemy cards').length;
  assert.equal(fields + twice, bullets, 'a labelled bullet of the plan is not in the data');
  assert.equal(manifest.counts.enemyCards.fields, fields);
  assert.equal(manifest.counts.enemyCards.cards, data.cards.length);
});

test('a measure is a number with its unit; a ruling number or a body code is not one', () => {
  assert.deepEqual(measuresIn('a 9.5 s wait, 3 L wide, a 40-degree fan, 20 degrees more, 2x size, 15%'), [
    { value: 9.5, unit: 's' }, { value: 3, unit: 'L' }, { value: 40, unit: 'degree' }, { value: 20, unit: 'degree' }, { value: 2, unit: 'x' }, { value: 15, unit: '%' },
  ]);
  assert.deepEqual(measuresIn('as XX123 (4) says, from YY6 on, 3 / 3 / 3 and 1,200 marks'), []);
});

test('the cards of a behaviour are the cards under its heading; the first run holds the cards of its bodies', () => {
  const named = new Set(rosters.lands.flatMap((l) => l.bodies.flatMap((b) => behavioursOf(b.fields.Behaviour?.raw))));
  for (const [beh, list] of Object.entries(data.byBehaviour)) {
    assert.ok(named.has(beh), `${beh} is no behaviour of the rosters`);
    assert.ok(list.length > 0);
    for (const n of list) { assert.equal(data.cards[n].file, data.byBehaviourFile); assert.ok(data.cards[n].section.includes(beh)); }
  }
  assert.equal(manifest.counts.enemyCards.behaviours, Object.keys(data.byBehaviour).length);
  const le = first.levelEnemies;
  let joined = 0;
  for (const b of le.bodies) for (const beh of behavioursOf(b.fields.Behaviour.raw)) {
    if (!data.byBehaviour[beh]) { assert.ok(!Object.hasOwn(le.cardsOfBehaviour, beh)); continue; }
    assert.deepEqual(le.cardsOfBehaviour[beh], data.byBehaviour[beh].map((n) => data.cards[n]));
  }
  for (const list of Object.values(le.cardsOfBehaviour)) joined += list.length;
  for (const [name, list] of Object.entries(le.cardsOfBody)) {
    assert.ok(le.bodies.some((b) => b.name === name));
    for (const c of list) assert.ok(c.section.some((x) => x.includes(name)), `${c.heading} is not under ${name}`);
    joined += list.length;
  }
  assert.equal(manifest.counts.firstRun.enemyCards, joined);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026): the tests above read
// the made data, and none called the reader, so a card that ends a line late, a label read twice or a behaviour
// with no card was held only where the plan as it stands happens to meet it. A made-up plan of two files, read
// by the reader itself. No word of the game is typed here.
test('the reader on a made-up plan: a card is the bullets from below its heading to above the next; a label twice is said once; a behaviour holds the cards under its heading in the first file alone', async () => {
  const { readEnemyCards } = await import('../lib/cards.mjs');
  const { parseMd } = await import('../lib/md.mjs');
  const text = [
    '# top', // 1
    '## group', // 2
    '### beh one', // 3
    '- **A**: under the behaviour itself, 1 s', // 4
    '#### card one', // 5
    '- **A**: it reads `s_one`, `s_none` and `s_one`, 2 s', // 6
    '- **B**: 3 L wide', // 7
    '- **A**: again', // 8
    'words that are no bullet', // 9
    '#### card two', // 10
    '- **A**: last of its card', // 11
    '### beh two', // 12
    '#### card three', // 13
    '- **A**: of a behaviour no body names', // 14
    '### beh empty', // 15
    '## other group', // 16
    '#### card four', // 17
    '- **A**: under no behaviour', // 18
    '- **C**: the last line of its file, 5%', // 19
  ].join('\n');
  const dir = 'plan', names = ['one.md', 'none.md', 'two.md'];
  const byPath = new Map([[`${dir}/one.md`, parseMd(text)], [`${dir}/two.md`, parseMd(text)]]);
  const lands = [{ bodies: [{ fields: { Behaviour: { raw: 'beh one + beh empty (a note)' } } }, { fields: {} }] }, { bodies: [{ fields: { Behaviour: { raw: 'beh four' } } }] }];
  const r = readEnemyCards(byPath, dir, names, { s_one: {} }, lands);
  const f = (raw, measures = [], settings = []) => ({ raw, measures, settings });
  const cardsOf = (file) => [
    { file, heading: 'beh one', section: ['top', 'group'], fields: { A: f('under the behaviour itself, 1 s', [{ value: 1, unit: 's' }]) } },
    { file, heading: 'card one', section: ['top', 'group', 'beh one'], fields: { A: f('it reads `s_one`, `s_none` and `s_one`, 2 s', [{ value: 2, unit: 's' }], ['s_one']), B: f('3 L wide', [{ value: 3, unit: 'L' }]) } },
    { file, heading: 'card two', section: ['top', 'group', 'beh one'], fields: { A: f('last of its card') } },
    { file, heading: 'card three', section: ['top', 'group', 'beh two'], fields: { A: f('of a behaviour no body names') } },
    { file, heading: 'card four', section: ['top', 'other group'], fields: { A: f('under no behaviour'), C: f('the last line of its file, 5%', [{ value: 5, unit: '%' }]) } },
  ];
  const provOf = (file) => [
    { file, line: 3, fields: { A: 4 } }, { file, line: 5, fields: { A: 6, B: 7 } }, { file, line: 10, fields: { A: 11 } },
    { file, line: 13, fields: { A: 14 } }, { file, line: 17, fields: { A: 18, C: 19 } },
  ];
  assert.deepEqual(r.values, { cards: [...cardsOf(`${dir}/one.md`), ...cardsOf(`${dir}/two.md`)], byBehaviour: { 'beh one': [1, 2] }, byBehaviourFile: `${dir}/one.md` });
  assert.deepEqual(r.provenance, { cards: [...provOf(`${dir}/one.md`), ...provOf(`${dir}/two.md`)] });
  assert.deepEqual(r.counts, { files: 2, cards: 10, fields: 14, measures: 8, settingsNamed: 2, behaviours: 1 });
  const twice = (file) => ({ what: 'enemy cards', name: 'card one: A', file, line: 8, raw: 'again', why: r.notParsed[0].why });
  assert.deepEqual(r.notParsed, [twice(`${dir}/one.md`), { what: 'enemy cards', name: 'none.md', file: `${dir}/none.md`, line: 0, why: r.notParsed[1].why }, twice(`${dir}/two.md`)]);
  assert.notEqual(r.notParsed[0].why, r.notParsed[1].why);
});

test('the made data: every behaviour a body of the rosters names that the first file gives cards under holds them, in the plan\'s order', () => {
  const named = new Set(rosters.lands.flatMap((l) => l.bodies.flatMap((b) => behavioursOf(b.fields.Behaviour?.raw))));
  // read here again from the plan's own lines: the third-level heading a card stands under
  const under = {};
  data.cards.forEach((card, i) => {
    if (card.file !== data.byBehaviourFile) return;
    const p = prov.cards[i], all = planLines(p.file);
    if (/^#{1,3} /.test(all[p.line - 1])) return; // a card that is the behaviour's own heading stands under none
    let at = p.line - 2;
    while (at >= 0 && !/^#{1,3} /.test(all[at])) at--;
    if (at < 0 || !all[at].startsWith('### ')) return;
    const beh = all[at].slice(4).trim();
    if (named.has(beh)) (under[beh] ??= []).push(i);
  });
  assert.ok(Object.keys(under).length > 0);
  assert.deepEqual(data.byBehaviour, under);
});
