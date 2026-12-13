// The levels' reader (pipeline/lib/levels.mjs) on a made-up plan of four lands: an order by rows and an order by
// columns, the land's bodies and cards, the short names of the giants, the land's lord and its attacks, and what the
// reader says of every row it does not take. No value of the game is typed here: every land, body, time and name
// below is made up for the test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMd } from '../lib/md.mjs';
import { readLevels } from '../lib/levels.mjs';

const BOSSES = 'made/ENEMIES-bosses.md', LORDS = 'made/ENEMIES-lords.md', CARDS = 'made/boss-cards/MI-mire.md';
const bosses = [
  '# Made bosses', '',
  '## 4.1 The bodies of Mire (land 1)', '', '| Role | Body |', '|---|---|', '| Brute | Bog Thing |', '| Runner | Reed Thing |', '',
  '## Order for Mire (land 1)', '', '| Level | Time | Body | Role |', '|---|---|---|---|',
  '| 1 | 1:30 | Bog Thing | Brute |', '| 1 | 2:00 | Reed Thing | Other |', '| 2 | soon | Mud Thing | Runner, stronger form |', '| 2 | 3:00 | Silt Thing | Giant Heavy |', '| 2 | 4:00 | No Thing | Giant Light |', '| 3 | 5:00 | The lord | Lord |', '| 03 | 5:00 | x | Brute |', '| 1.5 | 5:00 | x | Brute |', '| many | 5:00 | x | Brute |', '',
  '## Order for Fen (land 2)', '', 'Words.', '', '| Level | First boss | Second boss | Note |', '|---|---|---|---|',
  '| 1 | 1:05 Giant S | | 2:00 |', '| 2 | 2:10 Giant C+ | at noon | plain |', '| 3 | 3:00 Fen lord | 3:30 Nobody | |', '',
  "Giant S, Giant F and Giant C are the land's Giant Swarmer, Giant Flyer and its third giant (Charger, or Heavy where it has none).",
  "Giant S, Giant F and Giant C are the land's Giant Other, Giant Flyer and its third giant (Other, or Other where it has none).",
  '## Order for Moor (land 3)', '', 'No table here.', '',
  '## Order for Heath (land 4)', '', '| Level | Time | Body | Role |', '|---|---|---|---|', '| 1 | 0:45 | Ling Thing | Giant Heavy |', '',
].join('\n');
const lords = [
  '# Made lords', '',
  '## Mire: The Mire Lord', '', 'of `made_a`', '', '### MA1. The Slap', '', 'words', '', '#### Deeper', '', '### Notes', '', '### MA2. The Wave',
  '## Fen: First', '', '## Fen: Second', '', '## Heath: The Heath Lord', '',
].join('\n');
const cards = [
  '# Made cards', '',
  '## Bog Thing (Brute)', '', 'of `made_b`', '', '## Reed Thing (Runner)', '', '## Silt Thing (giant of the Heavy, LR2)', '', '### Unrelated (Other)', '', '## No bracket', '',
].join('\n');
const read = (b = bosses, l = lords, c = cards, roster = [{ number: 1, code: 'MI' }, { number: 9, code: 'ZZ' }]) => readLevels(new Map([[BOSSES, parseMd(b)], [LORDS, parseMd(l)], [CARDS, parseMd(c)]]), 'made', roster, { made_a: {}, made_b: {} });
const lineOf = (text, l) => { const i = text.split('\n').indexOf(l); assert.ok(i >= 0, l); return i + 1; };
const note = (name, line, why, raw, file = BOSSES) => ({ what: 'levels', name, file, line, ...(raw === undefined ? {} : { raw }), why });
const NO_CARD = 'no one card of the land for this fight', NO_ROLES = 'no table with the header Role under a heading "4.n ... (land n)"';

test('levels: on a made order by rows a fight takes the card of its body, then of its role, then of its giant; a level that is no whole number and a time that is no clock are said', () => {
  const out = read(), [mire] = out.values.lands, at = (l) => lineOf(bosses, l);
  assert.deepEqual(out.values.lands.map((l) => [l.number, l.name, l.code]), [[1, 'Mire', 'MI'], [2, 'Fen', undefined], [4, 'Heath', undefined]]);
  assert.deepEqual(mire.bosses, [{ Role: { raw: 'Brute' }, Body: { raw: 'Bog Thing' } }, { Role: { raw: 'Runner' }, Body: { raw: 'Reed Thing' } }]);
  assert.deepEqual(mire.levels.map((l) => [l.level, l.fights.length]), [[1, 2], [2, 3], [3, 1]]);
  const [[byRole, byBody], [stronger, giant, noGiant], [lord]] = mire.levels.map((l) => l.fights);
  assert.deepEqual(byRole, { raw: '1:30 | Bog Thing | Brute', at_s: 90, body: 'Bog Thing', who: 'Brute', strongerForm: false, role: 'Brute', card: 0, cardName: 'Bog Thing' });
  // the body names a card though the role is none of the land's
  assert.deepEqual(byBody, { raw: '2:00 | Reed Thing | Other', at_s: 120, body: 'Reed Thing', who: 'Other', strongerForm: false, card: 1, cardName: 'Reed Thing' });
  // the body names no card: the role's card, the stronger form read off the role
  assert.deepEqual(stronger, { raw: 'soon | Mud Thing | Runner, stronger form', at_s: null, body: 'Mud Thing', who: 'Runner, stronger form', strongerForm: true, role: 'Runner', card: 1, cardName: 'Reed Thing' });
  assert.deepEqual(giant, { raw: '3:00 | Silt Thing | Giant Heavy', at_s: 180, body: 'Silt Thing', who: 'Giant Heavy', strongerForm: false, giantOf: ['Heavy'], card: 2, cardName: 'Silt Thing' });
  assert.deepEqual(noGiant, { raw: '4:00 | No Thing | Giant Light', at_s: 240, body: 'No Thing', who: 'Giant Light', strongerForm: false, giantOf: ['Light'] });
  assert.deepEqual(lord, { raw: '5:00 | The lord | Lord', at_s: 300, body: 'The lord', who: 'Lord', strongerForm: false, lord: true });
  assert.deepEqual(out.provenance.lands[0].levels, [{ level: 1, lines: [at('| 1 | 1:30 | Bog Thing | Brute |'), at('| 1 | 2:00 | Reed Thing | Other |')] }, { level: 2, lines: [at('| 2 | soon | Mud Thing | Runner, stronger form |'), at('| 2 | 3:00 | Silt Thing | Giant Heavy |'), at('| 2 | 4:00 | No Thing | Giant Light |')] }, { level: 3, lines: [at('| 3 | 5:00 | The lord | Lord |')] }]);
  assert.deepEqual(out.provenance.lands[0].roles, { headerLine: at('| Role | Body |'), rowLines: [at('| Brute | Bog Thing |'), at('| Runner | Reed Thing |')] });
  assert.deepEqual(out.cards.values, { MI: [{ name: 'Bog Thing', role: 'Brute', settings: ['made_b'], tables: [] }, { name: 'Reed Thing', role: 'Runner', settings: [], tables: [] }, { name: 'Silt Thing', giantOf: 'Heavy', settings: [], tables: [] }] });
  assert.deepEqual(out.notParsed.filter((n) => n.name.startsWith('land 1')), [
    note('land 1 level 2: clock time', at('| 2 | soon | Mud Thing | Runner, stronger form |'), 'not "<m:ss>"', 'soon'),
    note('land 1 level 2: No Thing', at('| 2 | 4:00 | No Thing | Giant Light |'), NO_CARD, '4:00 | No Thing | Giant Light'),
    note('land 1: level', at('| 03 | 5:00 | x | Brute |'), 'the level is not a whole number', '03'),
    note('land 1: level', at('| 1.5 | 5:00 | x | Brute |'), 'the level is not a whole number', '1.5'),
    note('land 1: level', at('| many | 5:00 | x | Brute |'), 'the level is not a whole number', 'many'),
  ]);
  assert.deepEqual(out.counts, { lands: 3, levels: 7, fights: 11, fightsWithACard: 4, lordFights: 2, lords: 2, bossBodies: 2, cards: 3, tables: 0, rows: 0, cells: 0, cellsWithAValue: 0, sections: 0 });
});

test('levels: on a made order by columns the first sentence of the giants\' short names stands, though it be the section\'s last line; a cell that is no time and name is said', () => {
  const out = read(), fen = out.values.lands[1], at = (l) => lineOf(bosses, l);
  const first = bosses.split('\n').findIndex((l) => l.includes("the land's Giant Swarmer")) + 1;
  assert.equal(out.provenance.lands[1].giantNames, first);
  assert.deepEqual(fen.levels, [
    { level: 1, fights: [{ slot: 'First boss', raw: '1:05 Giant S', at_s: 65, who: 'Giant S', strongerForm: false, giantOf: ['Swarmer'] }], columns: { Note: { raw: '2:00', kind: 'clock', unit: 's', value: 120 } } },
    { level: 2, fights: [{ slot: 'First boss', raw: '2:10 Giant C+', at_s: 130, who: 'Giant C', strongerForm: true, giantOf: ['Charger', 'Heavy'] }], columns: { Note: { raw: 'plain' } } },
    { level: 3, fights: [{ slot: 'First boss', raw: '3:00 Fen lord', at_s: 180, who: 'Fen lord', strongerForm: false, lord: true }, { slot: 'Second boss', raw: '3:30 Nobody', at_s: 210, who: 'Nobody', strongerForm: false }], columns: { Note: { raw: '' } } },
  ]);
  assert.deepEqual(out.notParsed.filter((n) => n.name.startsWith('land 2')), [
    note('land 2: the table of roles', at('## Order for Fen (land 2)'), NO_ROLES),
    note('land 2 level 1, First boss: Giant S', at('| 1 | 1:05 Giant S | | 2:00 |'), NO_CARD, '1:05 Giant S'),
    note('land 2 level 2, First boss: Giant C', at('| 2 | 2:10 Giant C+ | at noon | plain |'), NO_CARD, '2:10 Giant C+'),
    note('land 2 level 2, Second boss', at('| 2 | 2:10 Giant C+ | at noon | plain |'), 'not "<m:ss> <who>"', 'at noon'),
    note('land 2 level 3, Second boss: Nobody', at('| 3 | 3:00 Fen lord | 3:30 Nobody | |'), NO_CARD, '3:30 Nobody'),
    note('land 2: the lord', 1, '2 headings "Fen: <lord>"', undefined, LORDS),
  ]);
  // the one sentence left is the last line of its section, the next heading on the line after
  const lines = bosses.split('\n'), one = lines.filter((l, i) => i + 1 !== first).join('\n');
  const last = read(one), second = one.split('\n').findIndex((l) => l.includes("the land's Giant Other")) + 1;
  assert.equal(one.split('\n')[second], '## Order for Moor (land 3)');
  assert.equal(last.provenance.lands[1].giantNames, second);
  assert.deepEqual(last.values.lands[1].levels[0].fights[0].giantOf, ['Other']);
});

test('levels: on a made plan a land with no order is said and left out; a lord is the one heading of the land, its attacks the coded headings of the third level down to its last line', () => {
  const out = read(), at = (l) => lineOf(bosses, l), [mire, fen, heath] = out.values.lands;
  assert.deepEqual(out.notParsed.filter((n) => /^land [34]/.test(n.name)), [
    note('land 3: the table of roles', at('## Order for Moor (land 3)'), NO_ROLES),
    note('land 3: the order', at('## Order for Moor (land 3)'), 'no table with the header Level'),
    note('land 4: the table of roles', at('## Order for Heath (land 4)'), NO_ROLES),
    note('land 4 level 1: Ling Thing', at('| 1 | 0:45 | Ling Thing | Giant Heavy |'), NO_CARD, '0:45 | Ling Thing | Giant Heavy'),
  ]);
  assert.equal(out.provenance.lands.length, 3);
  assert.deepEqual(mire.lord, { name: 'The Mire Lord', attacks: [{ code: 'MA1', heading: 'The Slap' }, { code: 'MA2', heading: 'The Wave' }], settings: ['made_a'], tables: [] });
  const l = (t) => lineOf(lords, t);
  assert.deepEqual(out.provenance.lands[0].lord, { file: LORDS, line: l('## Mire: The Mire Lord'), endLine: l('## Fen: First') - 1, attackLines: [l('### MA1. The Slap'), l('### MA2. The Wave')], tables: [] });
  assert.equal(l('### MA2. The Wave'), l('## Fen: First') - 1);
  assert.equal('lord' in fen, false);
  assert.deepEqual(heath.lord, { name: 'The Heath Lord', attacks: [], settings: [], tables: [] });
  assert.deepEqual(heath.levels, [{ level: 1, fights: [{ raw: '0:45 | Ling Thing | Giant Heavy', at_s: 45, body: 'Ling Thing', who: 'Giant Heavy', strongerForm: false, giantOf: ['Heavy'] }] }]);
});
