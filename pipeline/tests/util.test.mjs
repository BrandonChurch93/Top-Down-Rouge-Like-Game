// The small helpers every reader stands on (pipeline/lib/util.mjs), each ridden alone. Found by a sweep of
// one-line changes (the lead's pb51, Dec 10, 2026): no test called them but through a reader, and the made data
// as it stands does not meet every side of them. The cases are made-up letters and figures: no word of the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cmp, deepEqual, gitBlobId, parseTsv, sha256, sortKeys, stableJson, withoutAddresses } from '../lib/util.mjs';

test('util: sortKeys copies with the keys of every object in code point order; a list keeps its order; what is no object stays itself', () => {
  const v = { b: 1, a: [{ d: null, c: 'x' }, 'b', 'a', ['z', 'y']], B: { 'a b': 0, _: false, a: '' }, 'a b': undefined };
  const out = sortKeys(v);
  assert.deepEqual(Object.keys(out), ['B', 'a', 'a b', 'b']);
  assert.deepEqual(Object.keys(out.B), ['_', 'a', 'a b']);
  assert.deepEqual(Object.keys(out.a[0]), ['c', 'd']);
  assert.ok(Array.isArray(out.a) && Array.isArray(out.a[3]));
  assert.deepEqual(out.a.slice(1), ['b', 'a', ['z', 'y']]);
  assert.deepEqual(out, v);
  assert.notEqual(out, v);
  assert.notEqual(out.a, v.a);
  for (const plain of [null, undefined, 0, 1, '', 'ba', true, false]) assert.equal(sortKeys(plain), plain);
  // keys already in order, and in the turned order, come out the same
  assert.deepEqual(Object.keys(sortKeys({ c: 1, b: 1, a: 1 })), ['a', 'b', 'c']);
  assert.deepEqual(Object.keys(sortKeys({ a: 1, b: 1, c: 1 })), ['a', 'b', 'c']);
});

test('util: stableJson is the same bytes whatever the order of the keys, two spaces deep, with one newline at its end', () => {
  const a = stableJson({ b: [2, { d: 1, c: 0 }], a: 'x' }), b = stableJson({ a: 'x', b: [2, { c: 0, d: 1 }] });
  assert.equal(a, b);
  assert.equal(a, '{\n  "a": "x",\n  "b": [\n    2,\n    {\n      "c": 0,\n      "d": 1\n    }\n  ]\n}\n');
  assert.equal(sha256(a), sha256(Buffer.from(b)));
  assert.notEqual(sha256(a), sha256(`${a}\n`));
});

test('util: deepEqual is of the values, not of the order of the keys; a list in another order is another list', () => {
  assert.ok(deepEqual({ a: 1, b: [1, { c: 2, d: 3 }] }, { b: [1, { d: 3, c: 2 }], a: 1 }));
  assert.ok(!deepEqual({ a: 1 }, { a: 2 }));
  assert.ok(!deepEqual({ a: [1, 2] }, { a: [2, 1] }));
  assert.ok(!deepEqual({ a: 1 }, { a: 1, b: 1 }));
  assert.ok(deepEqual([], []) && !deepEqual([], {}));
});

test('util: parseTsv gives the header and each row that is not empty with its own line; a line end of two marks is one', () => {
  assert.deepEqual(parseTsv('a\tb\nc\td\n\ne\n'), { header: ['a', 'b'], rows: [{ line: 2, cells: ['c', 'd'] }, { line: 4, cells: ['e'] }] });
  assert.deepEqual(parseTsv('a\tb\r\nc\t\r\n\r\n\te\r\n'), { header: ['a', 'b'], rows: [{ line: 2, cells: ['c', ''] }, { line: 4, cells: ['', 'e'] }] });
  // no newline at the end, a file of its header alone, an empty file
  assert.deepEqual(parseTsv('a\nb'), { header: ['a'], rows: [{ line: 2, cells: ['b'] }] });
  assert.deepEqual(parseTsv('a\tb\n'), { header: ['a', 'b'], rows: [] });
  assert.deepEqual(parseTsv(''), { header: [''], rows: [] });
});

test('util: cmp orders by code point: before, after and the same', () => {
  assert.equal(cmp('a', 'b'), -1);
  assert.equal(cmp('b', 'a'), 1);
  assert.equal(cmp('a', 'a'), 0);
  assert.equal(cmp('B', 'a'), -1);
  assert.equal(cmp(1, 2), -1);
  assert.equal(cmp(2, 2), 0);
  assert.deepEqual(['b', 'a', 'B', 'a', '_'].sort(cmp), ['B', '_', 'a', 'a', 'b']);
});

test('util: gitBlobId is the id git gives the same bytes', () => {
  // the id of the empty blob and of one line, as git itself writes them (git hash-object)
  assert.equal(gitBlobId(Buffer.from('')), 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
  assert.equal(gitBlobId(Buffer.from('a\n')), '78981922613b2afb6025042ff6bd878ac1994e85');
});

test('util: withoutAddresses copies a value with the address of every link dropped from its texts and its keys, each noted with its place; a list stays a list and what is no text stays itself', () => {
  const link = (words) => `[${words}](https://a.b/c)`;
  const found = [];
  const v = { plain: 'no link', list: [link('one'), 2, null, [link('two')]], [link('key')]: { 'a/b~c': `x ${link('three')} y`, n: 1, t: true, none: null } };
  const out = withoutAddresses(v, found);
  assert.deepEqual(out, { plain: 'no link', list: ['one', 2, null, ['two']], key: { 'a/b~c': 'x three y', n: 1, t: true, none: null } });
  assert.ok(Array.isArray(out.list) && Array.isArray(out.list[3]));
  assert.deepEqual(found, [
    { at: '/list/0', text: link('one') }, { at: '/list/3/0', text: link('two') },
    { at: '/(key)', text: link('key') }, { at: '/key/a~1b~0c', text: `x ${link('three')} y` },
  ]);
  for (const plain of [null, undefined, 0, 1, '', true, false]) { const none = []; assert.equal(withoutAddresses(plain, none), plain); assert.deepEqual(none, []); }
  // the first value is not changed
  assert.equal(v.list[0], link('one'));
});
