// The reader of one value cell (pipeline/lib/value.mjs) on made-up cells: no value here is a value of the game.
// Each shape the reader's own heading lists is read to its kind and value; a cell of no shape is kept as text
// with the numbers found in it, and is never guessed at.
import test from 'node:test';
import assert from 'node:assert/strict';
import { leadingNumber, parseValue, readNumber, splitTop } from '../lib/value.mjs';

const reads = (raw, o) => assert.deepEqual(parseValue(raw), { raw: raw.trim(), ...o }, JSON.stringify(raw));
const text = (raw, numbers = []) => reads(raw, { kind: 'text', value: null, numbers, parsed: false });

test('value: a split at a separator leaves round brackets and code spans whole', () => {
  assert.deepEqual(splitTop('a, (b, c), `d, e`, f', ', '), ['a', '(b, c)', '`d, e`', 'f']);
  assert.deepEqual(splitTop('a, (b, (c, d), e), f', ', '), ['a', '(b, (c, d), e)', 'f']);
  // a bracket inside a code span opens and closes nothing
  assert.deepEqual(splitTop('`(`, a, `)`, b', ', '), ['`(`', 'a', '`)`', 'b']);
  assert.deepEqual(splitTop('(a `)` , b), c', ', '), ['(a `)` , b)', 'c']);
  // a closing bracket with none open closes nothing
  assert.deepEqual(splitTop('a), b, (c, d', ', '), ['a)', 'b', '(c, d']);
  assert.deepEqual(splitTop(' a / b/c / (d / e) ', ' / '), ['a', 'b/c', '(d / e)']);
  assert.deepEqual(splitTop('a,,b', ','), ['a', '', 'b']);
  assert.deepEqual(splitTop('', ', '), ['']);
});

test('value: a plain number, one with commas between groups of three, and nothing else is a number', () => {
  for (const [s, n] of [['12', 12], ['0.35', 0.35], ['-3', -3], ['+4.5', 4.5], ['250,000', 250000], ['-1,234,567.5', -1234567.5]]) assert.equal(readNumber(s), n, s);
  for (const s of ['', '1,00', '1 000', '1000,000', '1.', '.5', '1e3', '12 s', ' 12']) assert.equal(readNumber(s), null, s);
  for (const [s, n] of [['12 s', 12], ['(3, 4)', 3], ['( -2.5 x', -2.5], ['+7', 7], ['  8 to 9', 8]]) assert.equal(leadingNumber(s), n, s);
  for (const s of ['about 3', '', '.5', 'x1', '((1']) assert.equal(leadingNumber(s), null, s);
});

test('value: each shape is read to its kind and value', () => {
  reads('', { kind: 'empty', value: null, parsed: false });
  reads('   ', { kind: 'empty', value: null, parsed: false });
  reads('`game-plan/MADE.md`', { kind: 'pointer', value: null, pointsTo: 'game-plan/MADE.md', parsed: false });
  reads('`made-up_1/MADE.md`', { kind: 'pointer', value: null, pointsTo: 'made-up_1/MADE.md', parsed: false });
  reads(' 12 ', { kind: 'number', value: 12, parsed: true });
  reads('250,000', { kind: 'number', value: 250000, parsed: true });
  reads('17/4', { kind: 'number', value: 17 / 4, fraction: [17, 4], parsed: true });
  reads('0.50 s', { kind: 'number', value: 0.5, unitInValue: 's', parsed: true });
  reads('15%', { kind: 'number', value: 15, unitInValue: '%', parsed: true });
  reads('-20 made-up points', { kind: 'number', value: -20, unitInValue: 'made-up points', parsed: true });
  reads('1,500 made', { kind: 'number', value: 1500, unitInValue: 'made', parsed: true });
  reads('yes', { kind: 'boolean', value: true, parsed: true });
  reads('no', { kind: 'boolean', value: false, parsed: true });
  reads('made_up2', { kind: 'word', value: 'made_up2', parsed: true });
  reads('12 to 20', { kind: 'range', value: { from: 12, to: 20 }, parsed: true });
  reads('-1.5 to +2', { kind: 'range', value: { from: -1.5, to: 2 }, parsed: true });
  reads('#14a0F8', { kind: 'colour', value: '#14a0F8', parsed: true });
  // lists: with commas, in brackets (by ", " where the brackets hold one, else by ","), with slashes
  reads('1, 2.5, -3', { kind: 'list', of: 'number', shape: 'commas', value: [1, 2.5, -3], parsed: true });
  reads('1 s, 2 s', { kind: 'list', of: 'number', shape: 'commas', value: [1, 2], unitsInValue: ['s', 's'], parsed: true });
  reads('1, 2 s', { kind: 'list', of: 'number', shape: 'commas', value: [1, 2], unitsInValue: [null, 's'], parsed: true });
  reads('1 / 2 / 3', { kind: 'list', of: 'number', shape: 'slashes', value: [1, 2, 3], parsed: true });
  reads('(1, 2, 3)', { kind: 'list', of: 'number', shape: 'tuple', value: [1, 2, 3], parsed: true });
  reads('(1,2,3)', { kind: 'list', of: 'number', shape: 'tuple', value: [1, 2, 3], parsed: true });
  reads('(1,000, 2,000)', { kind: 'list', of: 'number', shape: 'tuple', value: [1000, 2000], parsed: true });
  reads('(no, no, yes)', { kind: 'list', of: 'boolean', shape: 'tuple', value: [false, false, true], parsed: true });
  reads('(made, up)', { kind: 'list', of: 'word', shape: 'tuple', value: ['made', 'up'], parsed: true });
  // maps: a number under each name, all with the percent sign or none with it
  reads('a: 80%, b_2: 17%, 3: 3%', { kind: 'map', value: { a: 80, b_2: 17, 3: 3 }, unitInValue: '%', parsed: true });
  reads('a: 1, b: -2.5', { kind: 'map', value: { a: 1, b: -2.5 }, parsed: true });
});

test('value: a cell of no shape is kept as the text it is, with the numbers found in it in their order', () => {
  text('about 3 or 4, and more (see 1,000) by -2.5', [3, 4, 1000, -2.5]);
  text('made up words');
  text('`made.txt`');
  text('`game-plan/MADE.md` and more');
  text('1/0', [1, 0]);
  text('1.5/2', [1.5, 2]);
  text('12 s 3', [12, 3]);
  text('12 to 20 s', [12, 20]);
  text('#14101', [14101]);
  text('#1410188', [1410188]);
  // a list of words or of yes and no outside brackets, a list of two kinds, a list with a part of no shape
  text('made, up');
  text('yes, no');
  text('made / up');
  text('1, yes', [1]);
  text('(1, yes)', [1]);
  text('(1, 2 (3))', [1, 2, 3]);
  text('1, 2 and 3', [1, 2, 3]);
  // a map with a part that is no pair, or with the percent sign on some of its parts alone
  text('a: 1, b', [1]);
  text('b, a: 1', [1]);
  text('a: 1%, b: 2', [1, 2]);
  text('a: made', []);
});
