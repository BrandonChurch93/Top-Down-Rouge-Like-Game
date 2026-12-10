// pipeline/lib/nocomment.mjs and the two readers of pipeline/lib/wordsunread.mjs: a comment is no reader.
// A name of the plan that stands only in a comment of the game's code is read by no line of it, so the lists
// (node pipeline/settings-unread.mjs, node pipeline/words-unread.mjs) read the code without its comments and tell
// each such name. The files are made up here: this test reads no line of another owner, and no name and no
// word of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { withoutComments } from '../lib/nocomment.mjs';
import { HOW, howNamed, howRead } from '../lib/wordsunread.mjs';

const code = (path, text) => ({ path, text, kind: 'code' });
const carried = (path, text) => ({ path, text, kind: 'carried' });
const data = (path, text) => ({ path, text, kind: 'data' });
const bare = (text) => withoutComments(text).text;

test('no comment: a comment of a line and a comment between its marks become spaces, and every line keeps its number and its length', () => {
  const text = "const a = 1; // made_name here\n/* made_name\n   again */ const b = 2;\n";
  const r = withoutComments(text);
  assert.equal(r.told, true);
  assert.equal(r.text.length, text.length);
  assert.equal(r.text.split('\n').length, text.split('\n').length);
  assert.equal(r.text.includes('made_name'), false);
  assert.equal(r.text.split('\n')[0], 'const a = 1;' + ' '.repeat(18));
  assert.equal(r.text.split('\n')[2].trim(), 'const b = 2;');
});

test('no comment: two strokes inside quotes, inside a template and inside a pattern of letters are no comment', () => {
  assert.equal(bare("const u = 'http://made.up/made_name';"), "const u = 'http://made.up/made_name';");
  assert.equal(bare('const u = "a // made_name";'), 'const u = "a // made_name";');
  assert.equal(bare('const u = `a // ${x} // made_name`;'), 'const u = `a // ${x} // made_name`;');
  assert.equal(bare("const p = /a\\/\\/b/.test(s) && read('made_name');"), "const p = /a\\/\\/b/.test(s) && read('made_name');");
  assert.equal(bare("const p = /['\"`{]/.test(s); // made_name"), "const p = /['\"`{]/.test(s);" + ' '.repeat(13));
  assert.equal(bare("const p = s.split(/[/]/); read('made_name'); // other_name"), "const p = s.split(/[/]/); read('made_name');" + ' '.repeat(14));
  assert.equal(bare('const half = a / 2; // made_name / 2'), 'const half = a / 2;' + ' '.repeat(17));
  // a mark behind a value divides: the stroke after it opens no pattern of letters
  assert.equal(bare("const d = side! / 2 - near! / 2; read('made_name'); // other_name"), "const d = side! / 2 - near! / 2; read('made_name');" + ' '.repeat(14));
  assert.equal(bare("const d = n++ / 2 + m-- / 2; read('made_name'); // other_name"), "const d = n++ / 2 + m-- / 2; read('made_name');" + ' '.repeat(14));
  assert.equal(bare("if (!/a'b/.test(s)) read('made_name'); // other_name"), "if (!/a'b/.test(s)) read('made_name');" + ' '.repeat(14));
  assert.equal(bare("#!/usr/bin/env node\nread('made_name');"), ' '.repeat(19) + "\nread('made_name');");
});

test('no comment: a comment inside a hole of a template goes, the letters of the template stay, and a quote in a comment opens nothing', () => {
  assert.equal(bare('const k = `up_${ kind /* made_name */ }_s`;'), 'const k = `up_${ kind' + ' '.repeat(17) + '}_s`;');
  assert.equal(bare("// it's the plan's made_name\nread('other_name');"), ' '.repeat(28) + "\nread('other_name');");
  assert.equal(bare('const o = { a: `x${ { b: 1 }.b }y` }; // made_name'), 'const o = { a: `x${ { b: 1 }.b }y` };' + ' '.repeat(13));
});

test('no comment: a file whose marks do not close is told, and is then read whole', () => {
  const r = withoutComments('const k = `open ${ never closed; // made_name');
  assert.equal(r.told, false);
  assert.equal(r.text, 'const k = `open ${ never closed; // made_name');
});

test('settings unread: a name only a comment of the code names is not named by the code; it takes its next way and the comment is told', () => {
  const names = ['made_said', 'made_said_and_viewed', 'made_read', 'card.field', 'up_kind_s'];
  const files = [
    code('src/x.ts', "// a finger rests for `made_said`; the view holds made_said_and_viewed; card.field and up_${kind}_s\nconst v = settings.made_read; /* made_said */\n"),
    code('src/told-not.ts', 'const k = `never closed ${ made_said'),
    data('src/data/views.json', '{"made_said_and_viewed": 1}'),
  ];
  const r = howNamed(names, [files[0], files[2]]);
  assert.equal(r.made_said.how, HOW.none);
  assert.deepEqual(r.made_said.comment, ['src/x.ts']);
  assert.equal(r.made_said_and_viewed.how, HOW.data);
  assert.deepEqual(r.made_said_and_viewed.comment, ['src/x.ts']);
  assert.equal(r.made_read.how, HOW.code);
  assert.equal(r.made_read.comment, undefined, 'a name the code reads has no comment to tell');
  assert.equal(r['card.field'].how, HOW.none, 'the two parts of a name in a comment are no reading by parts');
  assert.equal(r.up_kind_s.how, HOW.none, 'a template in a comment is no template of the code');
  // a file whose comments cannot be told is read whole: the name stays named by the code, the careful side
  assert.equal(howNamed(['made_said'], files).made_said.how, HOW.code);
});

test('words unread: a key only a comment of the code names is not named by the code; a pattern in a comment is none', () => {
  const keys = ['a.b.said', 'a.b.laid', 'a.c.one.name', 'a.b.read'];
  const files = [
    code('src/x.ts', "// shows a.b.said and a.b.laid by `a.c.${id}.name`\nwords('a.b.read');\n"),
    carried('src/ui/layout.json', '{"key": "a.b.laid"}'),
  ];
  const r = howRead(keys, files);
  assert.equal(r['a.b.said'].how, HOW.none);
  assert.deepEqual(r['a.b.said'].comment, ['src/x.ts']);
  assert.equal(r['a.b.laid'].how, HOW.carried);
  assert.deepEqual(r['a.b.laid'].comment, ['src/x.ts']);
  assert.equal(r['a.c.one.name'].how, HOW.none);
  assert.equal(r['a.c.one.name'].comment, undefined, 'a pattern in a comment names no key whole');
  assert.equal(r['a.b.read'].how, HOW.code);
});
