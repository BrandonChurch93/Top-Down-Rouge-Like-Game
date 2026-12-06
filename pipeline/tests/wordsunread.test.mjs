// pipeline/lib/wordsunread.mjs: which keys of the text no file of the game names, and how the others are named.
// The files are made up here: this test reads no line of another owner, so no change of the game's code turns it
// red. The keys are made up too; no key and no word of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOW, howNamed, howRead, patternsOf, readTree, standsAsName, standsWhole, templatesOf } from '../lib/wordsunread.mjs';

const code = (path, text) => ({ path, text, kind: 'code' });
const carried = (path, text) => ({ path, text, kind: 'carried' });
const data = (path, text) => ({ path, text, kind: 'data' });

test('words unread: a key stands whole only between ends that are no part of a key', () => {
  assert.equal(standsWhole("words('a.b.c')", 'a.b.c'), true);
  assert.equal(standsWhole("words('a.b.c_more')", 'a.b.c'), false, 'a longer last part is another key');
  assert.equal(standsWhole("words('a.b.c.d')", 'a.b.c'), false, 'a key that goes on is another key');
  assert.equal(standsWhole("words('x.a.b.c')", 'a.b.c'), false, 'a key that began earlier is another key');
  assert.equal(standsWhole('See a.b.c.', 'a.b.c'), true, 'a full stop at the end of a sentence ends the key');
  assert.equal(standsWhole('a.b.c_more and a.b.c', 'a.b.c'), true, 'a later whole standing counts');
});

test('words unread: the patterns of a file are its literals that end with a dot and its templates with a hole', () => {
  const p = patternsOf("const A = 'menu.choice.'; const k = `card.kind.${id}.name`; const z = `${a}.b`; const one = 'menu.';");
  assert.deepEqual(p, [{ start: 'menu.choice.', end: '' }, { start: 'card.kind.', end: '.name' }]);
  // a start of one part alone names too much to be a reading, unless an end stands with it
  assert.deepEqual(patternsOf('const k = `bestiary.${id}.lore`;'), [{ start: 'bestiary.', end: '.lore' }]);
  assert.deepEqual(patternsOf('const k = "run.result." + name;'), [{ start: 'run.result.', end: '' }]);
});

test('words unread: each key gets the first way it is named, in the order whole in code, whole in a carried file, by a pattern, through the data, not named', () => {
  const keys = ['a.b.whole', 'a.b.laid', 'a.c.one.name', 'a.d.viewed', 'a.e.nobody', 'a.b.both'];
  const files = [
    code('src/x.ts', "words('a.b.whole'); const k = `a.c.${id}.name`; words('a.b.both');"),
    carried('src/ui/layout.json', '{"key": "a.b.laid", "other": "a.b.both"}'),
    data('src/data/views.json', '{"line": "a.d.viewed"}'),
  ];
  const r = howRead(keys, files);
  assert.deepEqual(Object.fromEntries(keys.map((k) => [k, r[k].how])), {
    'a.b.whole': HOW.code, 'a.b.laid': HOW.carried, 'a.c.one.name': HOW.pattern, 'a.d.viewed': HOW.data, 'a.e.nobody': HOW.none, 'a.b.both': HOW.code,
  });
  assert.deepEqual(r['a.b.whole'].where, ['src/x.ts']);
  assert.deepEqual(r['a.c.one.name'].where, ['src/x.ts']);
  assert.equal(r['a.c.one.name'].by, 'a.c.<...>.name');
  assert.deepEqual(r['a.e.nobody'].where, []);
});

test('words unread: a pattern of a file of the data is a reading through the data, not by the game\'s code', () => {
  const r = howRead(['a.b.c.lore'], [data('src/data/views.ts', 'const k = `a.b.${id}.lore`;')]);
  assert.equal(r['a.b.c.lore'].how, HOW.data);
});

test('words unread: a file of a kind the reader does not know stops by name', () => {
  assert.throws(() => howRead(['a.b.c'], [{ path: 'src/x.ts', text: '', kind: 'other' }]), /src\/x\.ts: the kind "other" is none of code, carried, data/);
});

test('words unread: a key whose words of two words or more stand in a file of the data is carried on through the data', () => {
  const words = { 'a.b.lore': 'A long line of "words", told once.', 'a.b.short': 'Fire', 'a.b.gone': 'Words that stand nowhere.' };
  const files = [data('src/data/views.json', JSON.stringify({ entries: [{ lore: words['a.b.lore'], element: 'Fire' }] }))];
  const r = howRead(Object.keys(words), files, words);
  assert.equal(r['a.b.lore'].how, HOW.data);
  assert.equal(r['a.b.lore'].by, 'its words');
  assert.deepEqual(r['a.b.lore'].where, ['src/data/views.json']);
  assert.equal(r['a.b.short'].how, HOW.none, 'one word alone may stand anywhere: it proves nothing');
  assert.equal(r['a.b.gone'].how, HOW.none);
  // without the words the reader says none, as before
  assert.equal(howRead(['a.b.lore'], files)['a.b.lore'].how, HOW.none);
});

// The settings: a name of a setting is named as an identifier is (a dot may stand before it: `settings.name`), and
// a name of two parts (`card.field`) may be read by its parts.
test('settings unread: a name stands where no letter of a name touches it; a dot before or after does not hide it', () => {
  assert.equal(standsAsName('settings.some_value_s.value', 'some_value_s'), true);
  assert.equal(standsAsName("settingNumber('some_value_s')", 'some_value_s'), true);
  assert.equal(standsAsName('some_value_s_more', 'some_value_s'), false);
  assert.equal(standsAsName('a_some_value_s', 'some_value_s'), false);
  assert.equal(standsAsName("read('card.field_L')", 'card.field_L'), true);
  assert.equal(standsAsName('read(`some_${kind}`)', 'some_'), false, 'a hole after it: a piece of a longer name');
  assert.equal(standsAsName('read(`${kind}_some`)', '_some'), false, 'a hole before it');
});

test('settings unread: each name gets the first way it is named: code, carried, by its parts in one file of code, through the data, not named', () => {
  const names = ['plain_s', 'laid_px', 'card.field_L', 'card.other_L', 'viewed_s', 'nobody_s'];
  const files = [
    code('src/a.ts', "settingNumber('plain_s'); const c = cardOf('card'); c.field_L;"),
    code('src/b.ts', 'const other_L = 1;'),
    carried('src/ui/layout.json', '{"size": "laid_px"}'),
    data('src/data/first-run.json', '{"viewed_s": 1, "plain_s": 2}'),
  ];
  const r = howNamed(names, files);
  assert.deepEqual(Object.fromEntries(names.map((n) => [n, r[n].how])), {
    plain_s: HOW.code, laid_px: HOW.carried, 'card.field_L': HOW.parts, 'card.other_L': HOW.none, viewed_s: HOW.data, nobody_s: HOW.none,
  });
  assert.deepEqual(r['card.field_L'].where, ['src/a.ts']);
  assert.deepEqual(r['viewed_s'].where, ['src/data/first-run.json']);
});

test('the tree: a file gets its kind by its place and ending; a test, a named path, a file too large and a carried file no build reads are left', () => {
  const tree = {
    src: ['a.ts', 'a.test.ts', 'big.json', 'note.json', 'pic.png', { data: ['text.json', 'views.json', 'views.ts', { provenance: ['text.json'] }] }, { ui: ['layout.json'] }],
  };
  const at = (rel) => rel.split('/').reduce((d, part) => (Array.isArray(d) ? d.find((e) => typeof e === 'object' && Object.hasOwn(e, part))?.[part] : d[part]), tree);
  const texts = { 'src/note.json': '{"_note": "no build made today reads this file"}' };
  const io = {
    readdir: (rel) => at(rel).map((e) => (typeof e === 'string' ? { name: e, dir: false } : { name: Object.keys(e)[0], dir: true })),
    read: (rel) => texts[rel] ?? '',
    size: (rel) => (rel === 'src/big.json' ? 9_000_000 : 10),
  };
  const r = readTree(io, { notRead: ['src/data/text.json'], notReadUnder: ['src/data/provenance/'] });
  assert.deepEqual(r.files.map((f) => `${f.path} ${f.kind}`), ['src/a.ts code', 'src/data/views.json data', 'src/data/views.ts data', 'src/ui/layout.json carried']);
  assert.deepEqual(r.left, ['src/big.json (over 8000000 bytes)', 'src/note.json (its own note: no build reads it)']);
});

test('settings unread: the templates of a file are its backtick names with a hole, kept only with three letters or more around the holes and an underscore or a dot at a hole', () => {
  const text = "a(`up_${kind}`); b(`${name}_evolved`); c(`enemy_${size}_body_L`); d(`${a}_${b}`); e(`x_${n}`); f(`said ${n} times`); g(`card.${id}.name`); h(`snare${n}`); i(`${what}cloth`);";
  assert.deepEqual(templatesOf(text), [{ start: 'up_', end: '' }, { start: '', end: '_evolved' }, { start: 'enemy_', end: '_body_L' }, { start: 'card.', end: '.name' }]);
});

test('settings unread: a name no file holds is named by a template it fits, then by its pieces quoted in one file of code', () => {
  const files = [
    { path: 'src/s.ts', kind: 'code', text: "name(`up_${any}`);" },
    { path: 'src/t.ts', kind: 'code', text: "read(`up_${kind}`); read(`${name}_evolved`); read(`up_${kind}_most`);" },
    { path: 'src/bell.ts', kind: 'code', text: "export const bell = { key: 'bell', prefix: 'w' }; row(f, 'chain_range_L'); row(f, 'damage');" },
    { path: 'src/other.ts', kind: 'code', text: "const k = 'horn'; // and far away\n" },
    { path: 'src/far.ts', kind: 'code', text: "row(f, 'reach_L');" },
    { path: 'src/drum.ts', kind: 'code', text: "const drum = { key: 'drum' }; row(f, 'beat_s');" },
    { path: 'src/data/weapons.json', kind: 'data', text: '{"settings":["w_bell_damage","w_horn_reach_L","w_bell_damage_evolved","up_area","w_drum_beat_s"]}' },
  ];
  const r = howNamed(['up_area', 'w_bell_damage_evolved', 'w_bell_damage', 'w_bell_chain_range_L', 'w_horn_reach_L', 'w_drum_beat_s', 'up_'], files);
  assert.deepEqual(r['up_area'], { how: HOW.template, where: ['src/s.ts'], by: 'up_<...>' });
  assert.deepEqual(r['w_bell_damage_evolved'], { how: HOW.template, where: ['src/t.ts'], by: '<...>_evolved' });
  assert.deepEqual(howNamed(['up_area_most'], files)['up_area_most'], { how: HOW.template, where: ['src/t.ts'], by: 'up_<...>_most' }, 'of the templates a name fits, the one with the most letters');
  assert.deepEqual(r['w_bell_damage'], { how: HOW.pieces, where: ['src/bell.ts'], by: "'w', 'bell' and 'damage'" });
  assert.deepEqual(r['w_bell_chain_range_L'], { how: HOW.pieces, where: ['src/bell.ts'], by: "'w', 'bell' and 'chain_range_L'" });
  assert.equal(r['w_horn_reach_L'].how, HOW.data, 'the two pieces stand in two files: not by its pieces');
  assert.equal(r['w_drum_beat_s'].how, HOW.data, 'its key and its stat stand quoted in one file but its first piece does not: two common words are no reading');
  assert.equal(r['up_'].how, HOW.none, 'a template names only a name longer than its letters');
});

test('settings unread: a name only the record of the plan names is told apart from one a view of the game names', () => {
  const files = [
    { path: 'src/data/first-run.json', kind: 'data', text: '{"settings":["only_listed_s","viewed_s"]}' },
    { path: 'src/data/views.json', kind: 'data', text: '{"viewed_s": 1}' },
  ];
  const record = (p) => p === 'src/data/first-run.json';
  const r = howNamed(['only_listed_s', 'viewed_s'], files, { record });
  assert.deepEqual(r['only_listed_s'], { how: HOW.record, where: ['src/data/first-run.json'] });
  assert.deepEqual(r['viewed_s'], { how: HOW.data, where: ['src/data/views.json'] });
  assert.equal(howNamed(['only_listed_s'], files)['only_listed_s'].how, HOW.data, 'with no record named, every file of the data is a view');
});

test('the tree: other folders than src are read when named, with their tests when asked', () => {
  const tree = { src: ['a.ts'], tools: ['check.mjs', 'check.test.ts', 'note.md'], tests: [{ app: ['page.test.ts'] }] };
  const at = (rel) => rel.split('/').reduce((d, part) => (Array.isArray(d) ? d.find((e) => typeof e === 'object' && Object.hasOwn(e, part))?.[part] : d[part]), tree);
  const io = {
    readdir: (rel) => at(rel).map((e) => (typeof e === 'string' ? { name: e, dir: false } : { name: Object.keys(e)[0], dir: true })),
    read: () => '', size: () => 10,
  };
  assert.deepEqual(readTree(io, { roots: ['tools', 'tests'], tests: true }).files.map((f) => `${f.path} ${f.kind}`), ['tools/check.mjs code', 'tools/check.test.ts code', 'tests/app/page.test.ts code']);
  assert.deepEqual(readTree(io, { roots: ['tools', 'tests'] }).files.map((f) => f.path), ['tools/check.mjs']);
  assert.deepEqual(readTree(io).files.map((f) => f.path), ['src/a.ts']);
});
