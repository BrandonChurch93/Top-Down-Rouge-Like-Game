// The kit cards' reader (pipeline/lib/kitcards.mjs) on made-up cards: where a card opens and where its bullets
// end, what the label of a bullet gives, and what the reader says of every line it does not take. No value of the
// game is typed here: every card, label and number below is made up for the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMd } from '../lib/md.mjs';
import { readKitCards, nameEnemyCards } from '../lib/kitcards.mjs';

const FILE = 'made/CARDS.md';
const text = [
  '# Made bosses', '',
  '**Card MB1: The Slap** (the made boss). After words.', '',
  '- Warning, 1.5 s, a note, more: the boss lifts an arm of `made_a` and `made_none`', '- Strike: a slap 3 L wide for 2 s', '- Strike: again', '',
  '- Not: a bullet of the card', '',
  '**Card MB1: The Slap again** (the made boss)', '- Other: x', '',
  '**Card MB2 The Wave** (bad form)', '',
  '**Card MB3: Bare** (nobody)', '', 'Words, no bullet.', '',
  '**Card Mb4: Run** (somebody)', '- Go: far', 'Words right under.', '- Stay: not of the card',
  '**Card MB5: Last** (somebody)', '- End, 2 s: the last line of the file',
].join('\n');
const read = (t = text) => readKitCards(new Map([[FILE, parseMd(t)]]), 'made', 'CARDS.md', { made_a: {} });
const lineOf = (l) => { const i = text.split('\n').indexOf(l); assert.ok(i >= 0, l); return i + 1; };
const note = (name, line, why, raw) => ({ what: 'kit cards', name, file: FILE, line, ...(raw === undefined ? {} : { raw }), why });

test('kit cards: on made cards a card runs from its line over the bullets under it to the first empty line or line that is no bullet, or to the file\'s end', () => {
  const out = read();
  assert.deepEqual(out.values.order, ['MB1', 'Mb4', 'MB5']);
  assert.deepEqual(Object.keys(out.values.cards), ['MB1', 'Mb4', 'MB5']);
  assert.equal(out.values.file, FILE);
  // an empty line before the first bullet is passed over; the one after the bullets ends the card
  assert.deepEqual(out.values.cards.MB1, {
    code: 'MB1', name: 'The Slap', who: 'the made boss', fieldOrder: ['Warning', 'Strike'],
    fields: {
      Warning: { raw: 'the boss lifts an arm of `made_a` and `made_none`', measures: [], settings: ['made_a'], named: { duration_s: 1.5 }, unclear: [], duration_s: 1.5, note: 'a note, more' },
      Strike: { raw: 'a slap 3 L wide for 2 s', measures: [{ value: 3, unit: 'L' }, { value: 2, unit: 's' }], settings: [], named: { for_s: 2, time_s: 2, wide_L: 3 }, unclear: [] },
    },
    after: 'After words.',
  });
  // a line of words right under a bullet ends the card; the card whose bullet is the file's last line is whole
  assert.deepEqual(out.values.cards.Mb4, { code: 'Mb4', name: 'Run', who: 'somebody', fieldOrder: ['Go'], fields: { Go: { raw: 'far', measures: [], settings: [], named: {}, unclear: [] } } });
  assert.deepEqual(out.values.cards.MB5, { code: 'MB5', name: 'Last', who: 'somebody', fieldOrder: ['End'], fields: { End: { raw: 'the last line of the file', measures: [], settings: [], named: { duration_s: 2 }, unclear: [], duration_s: 2 } } });
  assert.equal(text.split('\n').pop(), '- End, 2 s: the last line of the file');
  assert.deepEqual(out.provenance, {
    MB1: { file: FILE, line: lineOf('**Card MB1: The Slap** (the made boss). After words.'), fields: { Warning: lineOf('- Warning, 1.5 s, a note, more: the boss lifts an arm of `made_a` and `made_none`'), Strike: lineOf('- Strike: a slap 3 L wide for 2 s') } },
    Mb4: { file: FILE, line: lineOf('**Card Mb4: Run** (somebody)'), fields: { Go: lineOf('- Go: far') } },
    MB5: { file: FILE, line: lineOf('**Card MB5: Last** (somebody)'), fields: { End: lineOf('- End, 2 s: the last line of the file') } },
  });
  assert.deepEqual(out.counts, { cards: 3, fields: 4, fieldsWithADuration: 2, named: 5, unclear: 0 });
});

test('kit cards: on made cards every line not taken is said with its own line: a label twice, a code twice, a card line of another form, a card with no bullet, a file not read', () => {
  assert.deepEqual(read().notParsed, [
    note('MB1: Strike', lineOf('- Strike: again'), 'the label stands twice on its card; the first stands', 'again'),
    note('MB1', lineOf('**Card MB1: The Slap again** (the made boss)'), 'the code stands twice; the first stands'),
    note('**Card MB2 The Wave** (bad form)', lineOf('**Card MB2 The Wave** (bad form)'), 'the line is not "**Card <code>: <name>** (<who>)"'),
    note('MB3', lineOf('**Card MB3: Bare** (nobody)'), 'no bullet stands under the card'),
  ]);
  assert.deepEqual(readKitCards(new Map(), 'made', 'CARDS.md', {}), {
    values: { file: FILE, order: [], cards: {} }, provenance: {}, counts: { cards: 0, fields: 0, fieldsWithADuration: 0, named: 0, unclear: 0 },
    notParsed: [note('CARDS.md', 0, 'the plan file is not read')],
  });
  // a file of words alone: nothing taken, nothing said
  assert.deepEqual(read('# Words\n\nNo card here.\n'), { values: { file: FILE, order: [], cards: {} }, provenance: {}, counts: { cards: 0, fields: 0, fieldsWithADuration: 0, named: 0, unclear: 0 }, notParsed: [] });
});

test('kit cards: on made enemy cards the first of two cards of one heading stands and the second is said; a card with no named measure is left out', () => {
  const cards = { cards: [{ heading: 'A', fields: { Hit: { raw: 'a slap 3 L wide' }, Words: { raw: 'no measure' } } }, { heading: 'B', fields: { Words: { raw: 'none' } } }, { heading: 'A', fields: { Hit: { raw: '4 L wide' } } }] };
  const prov = { cards: [{ file: 'made/a.md', line: 3, fields: { Hit: 4, Words: 5 } }, { file: 'made/a.md', line: 7, fields: { Words: 8 } }, { file: 'made/b.md', line: 9, fields: { Hit: 10 } }] };
  assert.deepEqual(nameEnemyCards(cards, prov), {
    values: { A: { Hit: { named: { wide_L: 3 }, unclear: [] } } },
    provenance: { A: { file: 'made/a.md', line: 3, fields: { Hit: 4 } } },
    counts: { cards: 1, fields: 1, named: 1, unclear: 0 },
    notParsed: [{ what: 'card measures', name: 'A', file: 'made/b.md', line: 9, why: 'the heading stands twice among the cards; the first stands' }],
  });
});
