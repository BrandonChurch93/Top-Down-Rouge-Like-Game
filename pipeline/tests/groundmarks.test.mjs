// The list quality bar M9 is held against (pipeline/GROUND-MARKS.tsv): the committed file is what the attack
// cards make, one line a card, and its counts are the lines counted. No value of the game is typed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadData } from './helpers.mjs';
import { makeGroundMarks } from '../lib/groundmarks.mjs';

const cards = loadData('attack-cards.json'), prov = loadData('provenance/attack-cards.json');
const kept = fs.readFileSync(path.join(ROOT, 'pipeline/GROUND-MARKS.tsv'), 'utf8');

test('ground marks: the committed list is what the attack cards make, one line a card, each with its plan file and lines', () => {
  const made = makeGroundMarks(cards, prov, ['kit']);
  assert.equal(kept, made.text);
  const lines = kept.split('\n').filter(Boolean), header = lines[0].split('\t'), rows = lines.slice(1).map((l) => l.split('\t'));
  assert.equal(rows.length, cards.cards.length + cards.bosses.length);
  const col = (n) => header.indexOf(n);
  for (const r of rows) {
    assert.equal(r.length, header.length, r[col('card')]);
    assert.ok(fs.existsSync(path.join(ROOT, r[col('plan_file')])), r[col('plan_file')]);
    assert.ok(Number(r[col('card_line')]) > 0 && r[col('mark_lines')].length > 0, r[col('card')]);
  }
  assert.equal(new Set(rows.map((r) => `${r[col('kind')]}\t${r[col('set')]}\t${r[col('card')]}`)).size, rows.length);
  const count = (kind) => { const of = rows.filter((r) => r[col('kind')] === kind); return { cards: of.length, withMark: of.filter((r) => kind === 'boss' ? Number(r[col('attacks_with_mark')]) > 0 : r[col('mark')] !== 'none').length }; };
  for (const kind of ['enemy', 'kit', 'boss']) {
    const c = count(kind);
    assert.equal(made.counts[kind].cards, c.cards, kind);
    assert.equal(made.counts[kind].withMark, c.withMark, kind);
    assert.equal(made.counts[kind].withoutMark, c.cards - c.withMark, kind);
  }
  assert.equal(made.counts.enemy.withMark, cards.counts.enemy.withMark);
  assert.equal(made.counts.kit.withMark, cards.counts.kit.withMark);
  assert.equal(made.counts.boss.attacksWithMark, cards.counts.bosses.attacksWithMark);
  assert.equal(made.counts.boss.attacks, rows.filter((r) => r[col('kind')] === 'boss').reduce((n, r) => n + Number(r[col('attacks')]), 0));
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026). Every case is the
// made data with one thing moved; no name of the game is typed.
test('ground marks: a provenance that is not beside its card, a card that says it lays and names no term, a name on a card that is no kit card, a kit card with no name, and a boss none of whose attacks lays a mark', () => {
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const fails = (c, p, words) => assert.throws(() => makeGroundMarks(c, p, ['kit']), (e) => e.constructor === Error && words.test(e.message), String(words));
  const beside = /the provenance of .* is not beside it/;
  fails(cards, { ...prov, cards: [...prov.cards.slice(1), prov.cards[0]] }, beside);
  fails(cards, { ...prov, cards: prov.cards.slice(0, -1) }, beside);
  fails(cards, { ...prov, bosses: [...prov.bosses.slice(1), prov.bosses[0]] }, beside);
  fails(cards, { ...prov, bosses: prov.bosses.slice(0, -1) }, beside);
  const flipped = clone(cards); flipped.cards[0].groundMark.lays = !flipped.cards[0].groundMark.lays;
  fails(flipped, prov, /says it lays (true|false) and names \d+ terms/);

  const base = makeGroundMarks(cards, prov, ['kit']);
  const lines = (t) => t.split('\n').filter(Boolean).map((l) => l.split('\t'));
  const header = lines(base.text)[0], col = (n) => header.indexOf(n);
  // a name on an enemy card is no part of its line; a kit card with no name stands by its code alone
  const enemyAt = cards.cards.findIndex((c) => c.set !== 'kit'), kitAt = cards.cards.findIndex((c) => c.set === 'kit' && c.name);
  assert.ok(enemyAt >= 0 && kitAt >= 0);
  const named = clone(cards); named.cards[enemyAt].name = 'a made-up name'; delete named.cards[kitAt].name;
  const rows = lines(makeGroundMarks(named, prov, ['kit']).text).slice(1);
  assert.equal(rows[enemyAt][col('card')], cards.cards[enemyAt].card);
  assert.equal(rows[kitAt][col('card')], cards.cards[kitAt].card);
  assert.equal(lines(base.text).slice(1)[kitAt][col('card')], `${cards.cards[kitAt].card} ${cards.cards[kitAt].name}`);
  // a boss whose attacks lay no mark is counted without a mark
  const bare = clone(cards); for (const a of bare.bosses[0].attacks) { a.lays = false; a.marks = []; }
  const made = makeGroundMarks(bare, prov, ['kit']);
  assert.equal(made.counts.boss.withoutMark, base.counts.boss.withoutMark + 1);
  assert.equal(made.counts.boss.withMark, base.counts.boss.withMark - 1);
  assert.equal(lines(made.text).slice(1)[cards.cards.length][col('attacks_with_mark')], '0');
});
