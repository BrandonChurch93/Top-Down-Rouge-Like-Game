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
