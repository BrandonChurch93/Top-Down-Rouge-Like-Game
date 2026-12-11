// pipeline/lib/dataunread.mjs: what the typed modules of the data offer, and which of it a file of the game takes.
// The files are made up here: this test reads no line of another owner, so no change of the game's code turns it
// red. The names are made up too; no name of the game is typed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TAKEN, importsOf, offersOf, viewsReached, howTaken, secondDoors } from '../lib/dataunread.mjs';

const MODULE = `import viewsJson from './views.json';
import type { Other } from './other';
export interface Views { alpha: number; beta: { rows: number[] }; gamma: string; delta: string }
export const views = viewsJson as unknown as Views;
function rowOf(view: 'beta', n: number): number { return (views[view] as { rows: number[] }).rows[n]!; }
/** alpha, read */
export function alphaOf(): number { return views.alpha; }
export function betaAt(n: number): number { return rowOf('beta', n); }
export function betaTwice(n: number): number { return betaAt(n) * 2; }
export function gammaWord(): string { return views.gamma; }
export const deltaWord = /* @__PURE__ */ (() => views.delta)();
export type Word = string;
`;

test('data unread: the imports of a file that come from the data, by the place its path leads to; a name under another name, a type alone, a file of the data itself', () => {
  const text = `import { alphaOf, betaAt as at, type Word } from '../../data/index';
import type { Views } from '../../data/views';
import styles from '../../data/ui/styles.json';
import { near } from '../data-of-mine/index';
import { other } from './data';
`;
  assert.deepEqual(importsOf('src/sim/x/file.ts', text, 'src/data'), [
    { name: 'alphaOf', as: 'alphaOf', typeOnly: false, from: 'src/data/index' },
    { name: 'betaAt', as: 'at', typeOnly: false, from: 'src/data/index' },
    { name: 'Word', as: 'Word', typeOnly: true, from: 'src/data/index' },
    { name: 'Views', as: 'Views', typeOnly: true, from: 'src/data/views' },
    { name: 'default', as: 'styles', typeOnly: false, from: 'src/data/ui/styles.json' },
  ]);
  // a file of another folder whose own path ends in the word is not the data
  assert.deepEqual(importsOf('src/sim/file.ts', "import { a } from './data';", 'src/data'), []);
  assert.deepEqual(importsOf('src/file.ts', "import { a } from './data';", 'src/data'), [{ name: 'a', as: 'a', typeOnly: false, from: 'src/data' }]);
  // an import over lines, and one that takes everything under a name
  assert.deepEqual(importsOf('src/a.ts', "import {\n  one,\n  two,\n} from './data/index';\nimport * as D from './data/index';", 'src/data').map((i) => `${i.name}>${i.as}`), ['one>one', 'two>two', '*>D']);
});

test('data unread: what a module offers: each declaration at the start of a line, with its kind, whether it is exported, and its own lines', () => {
  const o = offersOf(MODULE);
  assert.deepEqual(o.map((d) => `${d.exported ? 'export ' : ''}${d.kind} ${d.name}`), [
    'export interface Views', 'export const views', 'function rowOf', 'export function alphaOf', 'export function betaAt', 'export function betaTwice',
    'export function gammaWord', 'export const deltaWord', 'export type Word',
  ]);
  assert.ok(o.find((d) => d.name === 'betaAt').body.includes("rowOf('beta', n)"));
  assert.ok(!o.find((d) => d.name === 'betaAt').body.includes('betaTwice'), 'a declaration ends where the next begins');
});

test('data unread: the views a declaration reaches: by the view named after the data\'s own name, by a quoted name handed on, and through a declaration it calls', () => {
  const r = viewsReached(offersOf(MODULE), ['alpha', 'beta', 'gamma', 'delta'], 'views');
  assert.deepEqual([...r.get('alphaOf')], ['alpha']);
  assert.deepEqual([...r.get('betaAt')], ['beta']);
  assert.deepEqual([...r.get('betaTwice')], ['beta'], 'through betaAt and rowOf');
  assert.deepEqual([...r.get('deltaWord')], ['delta']);
  assert.deepEqual([...r.get('Views')], [], 'a type names no value of a view');
  // the whole of the views is no reading of one of them
  assert.deepEqual([...r.get('views')], []);
});

test('data unread: each export and each view gets the first way it is taken: by a file of the game, through another export the game takes, by a file outside the game alone, by none', () => {
  const modules = [{ path: 'src/data/views.ts', text: MODULE }];
  const game = [
    { path: 'src/sim/a.ts', text: "import { betaTwice } from '../data/index';\n// import { gammaWord } from '../data/index';\nexport const x = betaTwice(1);" },
    { path: 'src/ui/b.ts', text: "import { views as v } from '../data/index';\nimport type { Word } from '../data/index';\nexport const y = v.gamma;" },
  ];
  const outside = [{ path: 'tests/data/c.test.ts', text: "import { alphaOf, views } from '../../src/data/index';\nexpect(alphaOf()).toBe(views.alpha);" }];
  const r = howTaken({ modules, game, outside, views: ['alpha', 'beta', 'gamma', 'delta'], dataDir: 'src/data', viewsName: 'views' });
  const how = (name) => r.exports[name].how;
  assert.equal(how('betaTwice'), TAKEN.game);
  assert.deepEqual(r.exports.betaTwice.game, ['src/sim/a.ts']);
  assert.equal(how('betaAt'), TAKEN.through);
  assert.deepEqual(r.exports.betaAt.through, ['betaTwice']);
  assert.equal(how('alphaOf'), TAKEN.outside);
  assert.deepEqual(r.exports.alphaOf.outside, ['tests/data/c.test.ts']);
  assert.equal(how('gammaWord'), TAKEN.none, 'an import in a comment takes nothing');
  assert.equal(how('deltaWord'), TAKEN.none);
  assert.equal(how('views'), TAKEN.game);
  assert.equal(how('Word'), TAKEN.game);
  assert.equal(r.exports.Word.typeOnly, true);
  assert.equal(r.exports.rowOf, undefined, 'what a module does not export is no offer');
  // the views: beta through the export the game takes, gamma whole by the name the file gives the views,
  // alpha by a test alone, delta by none
  assert.equal(r.views.beta.how, TAKEN.game);
  assert.deepEqual(r.views.beta.by, ['betaTwice']);
  assert.equal(r.views.gamma.how, TAKEN.game);
  assert.deepEqual(r.views.gamma.whole, ['src/ui/b.ts']);
  assert.equal(r.views.alpha.how, TAKEN.outside);
  assert.equal(r.views.delta.how, TAKEN.none);
  assert.deepEqual(r.views.delta.offers, ['deltaWord'], 'the exports that would give it');
  // a file that takes the views whole and names none of them after it is told: the list cannot see what it reads
  const loose = howTaken({ modules, game: [{ path: 'src/z.ts', text: "import { views } from './data/index';\nexport const all = Object.keys(views);" }], outside: [], views: ['alpha'], dataDir: 'src/data', viewsName: 'views' });
  assert.deepEqual(loose.wholeViews, ['src/z.ts']);
});

test('data unread: the hand readings of the offers are rows of their own kinds, read and checked by the reader of the other two lists', async () => {
  const { OFFER_KINDS, STANDS, checkReadings, readReadings } = await import('../lib/readings.mjs');
  assert.ok(Array.isArray(OFFER_KINDS) && OFFER_KINDS.length > 0);
  const onALine = OFFER_KINDS.find((k) => k.onALine).kind, bare = OFFER_KINDS.find((k) => !k.onALine).kind;
  const tsv = ['offer\tkind\tfile\tline\twords\tby\tnote',
    `views.alpha\t${onALine}\tsrc/sim/a.ts\t2\tthe words of the line\tsomebody (MEASURED)\ta note`,
    `gammaWord\t${bare}\t-\t-\t-\tsomebody (STATED)\t`].join('\n');
  const rows = readReadings(tsv, 'x.tsv', { first: 'offer', kinds: OFFER_KINDS });
  assert.deepEqual(rows.map((r) => r.setting), ['views.alpha', 'gammaWord']);
  const checked = checkReadings(rows, { names: ['views.alpha'], read: () => 'one\nhere are the words of the line\n', what: 'offer' });
  assert.equal(checked[0].stands, STANDS.yes);
  assert.equal(checked[1].stands, STANDS.noSetting);
  assert.match(checked[1].why, /the data holds no offer gammaWord/);
  assert.throws(() => readReadings(tsv.replace('offer\t', 'setting\t'), 'x.tsv', { first: 'offer', kinds: OFFER_KINDS }), /the heading reads/);
});

test('data unread: three dots spread a value and are no dot of a part; the name of a part in a type is no reader; a word of a sentence and a part of another thing are not the views handed on', () => {
  const module = `export interface Views { alpha: number[]; shared: number }
export const views = {} as Views;
export function alphaList(): number[] { return [...views.alpha]; }
export function shared(): number { return views.shared; }
`;
  const decls = offersOf(module);
  assert.deepEqual([...viewsReached(decls, ['alpha', 'shared'], 'views').get('alphaList')], ['alpha']);
  const game = [{ path: 'src/a.ts', text: "import { views } from './data/index';\nconst said = `the views hold no card`;\nconst o = { views: new Map() }; type T = { views?: number };\nexport const n = views.alpha.length;" }];
  const r = howTaken({ modules: [{ path: 'src/data/views.ts', text: module }], game, outside: [], views: ['alpha', 'shared'], dataDir: 'src/data', viewsName: 'views' });
  // `shared` the function is named by the type Views as a part alone, and the game takes Views through views
  assert.equal(r.exports.shared.how, TAKEN.none);
  assert.equal(r.exports.Views.how, TAKEN.through);
  assert.equal(r.views.alpha.how, TAKEN.game);
  assert.equal(r.views.shared.how, TAKEN.none);
  assert.deepEqual(r.wholeViews, []);
});

test('data unread: a file of the game that hands the data on by "export ... from" or asks for it while it runs is told, since the reader follows neither', () => {
  const module = 'export const alpha = 1;\n';
  const game = [
    { path: 'src/a.ts', text: "export { alpha } from './data/index';" },
    { path: 'src/b.ts', text: "export * from './data/views';" },
    { path: 'src/c.ts', text: "const m = await import('./data/index');" },
    { path: 'src/d.ts', text: "// export { alpha } from './data/index';\nexport { other } from './elsewhere';\nimport { alpha } from './data/index';" },
  ];
  const r = howTaken({ modules: [{ path: 'src/data/index.ts', text: module }], game, outside: [], views: [], dataDir: 'src/data', viewsName: 'views' });
  assert.deepEqual(r.otherDoors, ['src/a.ts', 'src/b.ts', 'src/c.ts']);
});

test('data unread: a second door is an export the game does not take to a view the game takes otherwise; its row says by which export and in which file the view is taken', () => {
  const modules = [{ path: 'src/data/views.ts', text: MODULE }];
  const game = [
    { path: 'src/sim/a.ts', text: "import { betaTwice } from '../data/index';\nexport const x = betaTwice(1);" },
    { path: 'src/ui/b.ts', text: "import { views as v } from '../data/index';\nexport const y = v.gamma + v.alpha;" },
  ];
  const outside = [{ path: 'tests/data/c.test.ts', text: "import { alphaOf, gammaWord } from '../../src/data/index';\nexpect(alphaOf()).toBe(1);\nexpect(gammaWord()).toBe('');" }];
  const r = howTaken({ modules, game, outside, views: ['alpha', 'beta', 'gamma', 'delta'], dataDir: 'src/data', viewsName: 'views' });
  // alphaOf and gammaWord: a test alone takes them, and the game reads their views by the name after the views;
  // deltaWord is the one door of a view no file takes, so it is no second door; betaAt is taken through betaTwice
  assert.deepEqual(secondDoors(r, ['alphaOf', 'betaAt', 'betaTwice', 'gammaWord', 'deltaWord']), [
    { name: 'alphaOf', view: 'alpha', by: [], whole: ['src/ui/b.ts'], outside: ['tests/data/c.test.ts'] },
    { name: 'gammaWord', view: 'gamma', by: [], whole: ['src/ui/b.ts'], outside: ['tests/data/c.test.ts'] },
  ]);
  // a view the game takes by another export names that export
  const byExport = howTaken({ modules, game: [game[0]], outside: [{ path: 'tests/data/d.test.ts', text: "import { betaAt } from '../../src/data/index';\nexpect(betaAt(0)).toBe(0);" }], views: ['beta'], dataDir: 'src/data', viewsName: 'views' });
  assert.deepEqual(secondDoors(byExport, ['betaAt', 'betaTwice']), [], 'an export the game takes through another is no second door');
  const more = { path: 'src/data/more.ts', text: "import { views } from './views';\nexport function betaFirst(): number { return views.beta.rows[0]!; }\n" };
  const two = howTaken({ modules: [...modules, more], game: [game[0]], outside: [], views: ['beta'], dataDir: 'src/data', viewsName: 'views' });
  assert.deepEqual(secondDoors(two, ['betaAt', 'betaFirst', 'betaTwice']), [{ name: 'betaFirst', view: 'beta', by: ['betaTwice'], whole: [], outside: [] }]);
  // an export of no view is no door at all
  assert.deepEqual(secondDoors(r, ['views']), []);
});

test('data unread: a path that does not begin with a dot is no path to the data, and an import ends the lines of the declaration before it', () => {
  // a package of the name `data` beside the file would lead to the data's folder if the reader joined it
  assert.deepEqual(importsOf('src/x.ts', "import { a } from 'data/index';", 'src/data'), []);
  assert.deepEqual(offersOf("export const first = 1;\nimport { late } from './late';\nconst second = late;\n"), [
    { name: 'first', kind: 'const', exported: true, body: 'export const first = 1;\n' },
    { name: 'second', kind: 'const', exported: false, body: 'const second = late;\n\n' },
  ]);
});

test('data unread: on made files the whole of what is said: each export, each view, the files of the data taken whole, the files that take everything, the views handed on, the other doors', () => {
  const M = 'src/data/views.ts';
  const module = `import viewsJson from './views.json';
export interface Views { alpha: number; beta: number; gamma: number; delta: number }
export const views = viewsJson as unknown as Views;
function mid(): number { return far(); }
export function far(): number { return views.beta; }
export function near(): number { return mid(); }
export function alphaOf(): number { return views.alpha; }
export function both(): number { return views.alpha + views.delta; }
export function gammaOf(): number { return views.gamma; }
export function betaToo(): number { return views.beta; }
export type Word = string;
export type Mixed = string;
export type Twice = string;
export type Lone = string;
`;
  const game = [
    // an export under a name of its own, with a part named after it and handed on: it is not the views
    { path: 'src/a.ts', text: "import { near, gammaOf as q } from './data/index';\nimport type { Mixed } from './data/index';\nimport styles from './data/ui/styles.json';\nimport * as D from './data/index';\nimport * as E from './data/more';\nexport const x = near() + q.delta + call(q) + D.x + E.y + styles.z;" },
    { path: 'src/b.ts', text: "import { views as v, alphaOf } from './data/index';\nimport type { Word } from './data/index';\nimport { Mixed } from './data/index';\nexport const y = v.gamma + alphaOf();" },
    { path: 'src/c.ts', text: "import { views } from './data/index';\nimport styles from './data/ui/styles.json';\nimport type { Twice } from './data/index';\nimport { Twice as T2 } from './data/index';\nexport const all = Object.keys(views);" },
    // a file that takes nothing of the data
    { path: 'src/d.ts', text: "import { z } from './elsewhere';\nexport const w = z;" },
    // a door to a package, and a file of two doors of which the second leads to the data
    { path: 'src/e.ts', text: "export { x } from 'data/index';\nexport * from 'made-package';" },
    { path: 'src/f.ts', text: "export { other } from './elsewhere';\nexport { near } from './data/index';" },
    // the views taken as a type alone and named before a semicolon: no value is handed on
    { path: 'src/g.ts', text: "import type { views } from './data/index';\nexport type All = typeof views;" },
  ];
  const outside = [{ path: 'tests/x.test.ts', text: "import { both } from '../src/data/index';\nexpect(both()).toBe(0);" }];
  const r = howTaken({ modules: [{ path: M, text: module }], game, outside, views: ['alpha', 'beta', 'gamma', 'delta'], dataDir: 'src/data', viewsName: 'views' });
  const e = (kind, how, more = {}) => ({ kind, module: M, how, game: [], through: [], typeOnly: false, outside: [], ...more });
  assert.deepEqual(r.exports, {
    // every reader of a view names the views, and the views name their type: the type is taken through them all
    Views: e('interface', TAKEN.through, { through: ['views', 'near', 'alphaOf', 'gammaOf'] }),
    views: e('const', TAKEN.game, { game: ['src/b.ts', 'src/c.ts', 'src/g.ts'] }),
    // two steps off: near names mid, mid names far
    far: e('function', TAKEN.through, { through: ['near'] }),
    near: e('function', TAKEN.game, { game: ['src/a.ts'] }),
    alphaOf: e('function', TAKEN.game, { game: ['src/b.ts'] }),
    both: e('function', TAKEN.outside, { outside: ['tests/x.test.ts'] }),
    gammaOf: e('function', TAKEN.game, { game: ['src/a.ts'] }),
    betaToo: e('function', TAKEN.none),
    // a type alone: only where every file that takes it, and every import of it there, is of the type alone
    Word: e('type', TAKEN.game, { game: ['src/b.ts'], typeOnly: true }),
    Mixed: e('type', TAKEN.game, { game: ['src/a.ts', 'src/b.ts'] }),
    Twice: e('type', TAKEN.game, { game: ['src/c.ts'] }),
    Lone: e('type', TAKEN.none),
  });
  assert.deepEqual(r.views, {
    alpha: { how: TAKEN.game, whole: [], by: ['alphaOf'], offers: ['alphaOf', 'both'], outside: ['tests/x.test.ts'] },
    beta: { how: TAKEN.game, whole: [], by: ['near'], offers: ['far', 'near', 'betaToo'], outside: [] },
    gamma: { how: TAKEN.game, whole: ['src/b.ts'], by: ['gammaOf'], offers: ['gammaOf'], outside: [] },
    delta: { how: TAKEN.outside, whole: [], by: [], offers: ['both'], outside: ['tests/x.test.ts'] },
  });
  assert.deepEqual(r.files, { 'src/data/ui/styles.json': ['src/a.ts', 'src/c.ts'] });
  assert.deepEqual(r.everything, ['src/a.ts'], 'once, though it takes two modules whole');
  assert.deepEqual(r.wholeViews, ['src/c.ts']);
  assert.deepEqual(r.otherDoors, ['src/f.ts']);
  // `both` gives two views and the game takes one of them alone: no second door; `betaToo` is one
  assert.deepEqual(secondDoors(r, ['far', 'near', 'alphaOf', 'both', 'gammaOf', 'betaToo']), [{ name: 'betaToo', view: 'beta', by: ['near'], whole: [], outside: [] }]);
});
