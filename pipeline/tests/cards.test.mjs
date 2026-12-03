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
