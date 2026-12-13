// pipeline/lib/settingsuntested.mjs: the settings a file of the game names and no test names (row O1950).
// The files are made up here: this test reads no line of another owner, so no change of the game's code turns
// it red. The names are made up too; no name of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HOW } from '../lib/wordsunread.mjs';
import { settingsUntested, folderOf, WHOLE, BY_A_HOLE } from '../lib/settingsuntested.mjs';

const code = (path, text) => ({ path, text, kind: 'code' });
const carried = (path, text) => ({ path, text, kind: 'carried' });

test('settings untested: a setting the game names whole is asked, reached by a hole, or named by no test', () => {
  const names = ['a_asked_s', 'a_carried_asked', 'k_one_len_L', 'k_two_len_L', 'b_alone_px', 'c_comment_only', 'd_not_in_game', 'e_test_comment', 'f_longer', 'f_longer_still', 'g_one_tpl_s'];
  const game = [
    code('src/sim/part/one.ts', "const a = setting('a_asked_s'); const b = setting('b_alone_px'); // c_comment_only is said here and read nowhere\nconst k = setting('k_one_len_L') + setting('k_two_len_L');"),
    code('src/sim/part/two.ts', "const b2 = setting('b_alone_px'); const e = setting('e_test_comment'); const f = setting('f_longer_still');"),
    carried('src/ui/layouts/menu/a.json', '{"of": "a_carried_asked", "also": "b_alone_px"}'),
    code('src/top.ts', "const b3 = setting('b_alone_px');"),
    // a comment that names a setting is no file that names it; a template with a hole names none whole
    code('src/world/other/c.ts', "// b_alone_px is told in a comment here\nconst g = setting(`g_${which}_tpl_s`);"),
  ];
  const tests = [
    code('tests/sim/one.test.ts', "expect(setting('a_asked_s')).toBe(read('a_asked_s')); // e_test_comment is named in a comment alone\nfor (const id of ids) ask(`k_${id}_len_L`);"),
    carried('tests/fixtures/a.json', '{"name": "a_carried_asked"}'),
    code('bots/play.mjs', "const d = setting('d_not_in_game'); const f = 'f_longer';"),
  ];
  const r = settingsUntested(names, game, tests);
  // named whole in the game: not the one a comment alone names, not the one no file of the game names, not
  // a name that is only the start of a longer one, and not the one the game reaches by a template alone
  assert.deepEqual(r.inGame, ['a_asked_s', 'a_carried_asked', 'k_one_len_L', 'k_two_len_L', 'b_alone_px', 'e_test_comment', 'f_longer_still']);
  assert.equal(r.asked, 2);
  // a test's template with a hole reaches the two names it fits, and is told
  assert.deepEqual(r.byAHole.map((e) => e.name), ['k_one_len_L', 'k_two_len_L']);
  for (const e of r.byAHole) { assert.equal(e.how, HOW.template); assert.equal(e.where, 'tests/sim/one.test.ts'); assert.ok(e.by.includes('_len_L')); assert.deepEqual(e.folders, ['src/sim/part']); }
  // by no test: one a test names in a comment alone is not asked; a shorter name in a test asks no longer one
  assert.deepEqual(r.notAsked.map((e) => e.name), ['b_alone_px', 'e_test_comment', 'f_longer_still']);
  const alone = r.notAsked[0];
  // every file of the game that names it, and each folder once; a file that lies higher is its own folder
  assert.deepEqual(alone.files, ['src/sim/part/one.ts', 'src/sim/part/two.ts', 'src/top.ts', 'src/ui/layouts/menu/a.json']);
  assert.deepEqual(alone.folders, ['src/sim/part', 'src/top.ts', 'src/ui/layouts']);
  assert.equal(r.asked + r.byAHole.length + r.notAsked.length, r.inGame.length);
  // once a test names it whole it leaves the list
  const r2 = settingsUntested(names, game, [...tests, code('tests/ui/two.test.ts', "expect(setting('b_alone_px')).toBeGreaterThan(0);")]);
  assert.deepEqual(r2.notAsked.map((e) => e.name), ['e_test_comment', 'f_longer_still']);
  assert.equal(r2.asked, 3);
});

test('settings untested: the folder of a file, the ways, and a file of a kind that is neither', () => {
  assert.equal(folderOf('src/sim/weapons/deep/x.ts'), 'src/sim/weapons');
  assert.equal(folderOf('src/app/x.ts'), 'src/app/x.ts');
  assert.equal(folderOf('src/sim/weapons/x.ts', 2), 'src/sim');
  assert.deepEqual([...WHOLE], [HOW.code, HOW.carried]);
  assert.deepEqual([...BY_A_HOLE], [HOW.parts, HOW.template, HOW.pieces]);
  assert.throws(() => settingsUntested(['a_b'], [{ path: 'src/data/x.json', text: 'a_b', kind: 'data' }], []), /neither code nor carried/);
});

// The places a sweep of one-line changes found no test for (the lead's pb51, Dec 10, 2026).
test('settings untested: a file is listed for a name only where the name stands whole, and only a file of code that bears comments is read without them', () => {
  const names = ['f_longer', 'f_longer_still', 'h_told_px'];
  const game = [
    code('src/sim/part/one.ts', "const f = setting('f_longer'); const h = setting('h_told_px');"),
    code('src/sim/part/two.ts', "const g = setting('f_longer_still');"),
    // a carried file is read whole whatever its ending, and so is a file of code of an ending that bears no comment
    carried('src/ui/carried/table.js', 'row // h_told_px'),
    code('src/world/other/lit.glsl', 'x // h_told_px'),
    // a file of code that bears comments is read without them
    code('src/world/other/c.ts', '// h_told_px is told in a comment here'),
  ];
  const r = settingsUntested(names, game, []);
  const files = Object.fromEntries(r.notAsked.map((e) => [e.name, e.files]));
  assert.deepEqual(files.f_longer, ['src/sim/part/one.ts']);
  assert.deepEqual(files.f_longer_still, ['src/sim/part/two.ts']);
  assert.deepEqual(files.h_told_px, ['src/sim/part/one.ts', 'src/ui/carried/table.js', 'src/world/other/lit.glsl']);
});
