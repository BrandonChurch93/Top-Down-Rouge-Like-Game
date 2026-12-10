// A ring of imports through an eager list, found without a build (tools/lib/import-rings.mjs).
//
// The case (Dec 10, 2026, the giants' painter's report, work/reports/giants_painter.md): "`npm run build`
// exit 0, then the built site's page with no word of the address (a player's page) and the capture page of
// the game both stop at their start with \"Cannot read properties of undefined (reading 'BODIES')\"". The
// cause, in his words: "src/world/index.ts reads ./bodies/big/index before ./bodies/index ... my painter.ts
// read `bigDeathSpray` from src/world/effects/index.ts, which reads the bodies' list; so the list was read
// while big/index was still open, and its glob of this folder's index held nothing yet. The tests and the
// dev pages read the files in another order and show nothing."
// The lead's row (mail tb174, Dec 10, 2026, 9:50 AM MT): "a test that walks the imports and finds a ring
// through eager lists (his own first one is tests/world/bodies/big/ring.test.ts on b2c81cf3)".
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { diskTree, entriesOf, faultWords, fileOf, filesOfGlob, memoryTree, pageWalk, readLinesOf, readsOf, withBefore } from '../../tools/lib/import-rings.mjs';
import { at } from '../../tools/lib.mjs';

/** The time limit of every test of this file, in milliseconds: the last clauses read every file of code the page reads. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ENTRY = 'src/app/main.ts';
const DOOR = 'src/world/index.ts';
const LIST = 'src/world/bodies/index.ts';
const BIG = 'src/world/bodies/big/index.ts';
const PAINTER = 'src/world/bodies/big/painter.ts';
const EFFECTS = 'src/world/effects/index.ts';

/** The giants' shape: the door reads big/index before the list, and big's painter reaches the list by the effects. */
const giants = (door: string[], painter: string) => ({
  'index.html': '<html><body><canvas id="stage"></canvas><script type="module" src="/src/app/main.ts"></script></body></html>',
  [ENTRY]: "import { install } from '../world/index';\ninstall();\n",
  [DOOR]: ["export const ANY = 'any';", ...door, 'export function install() { installBig(); installBodies(); }', ''].join('\n'),
  [BIG]: "import { ANY } from '../../index';\nimport { paint } from './painter';\nexport const BODIES = [paint];\nexport const installBig = () => ANY;\n",
  [PAINTER]: painter,
  [EFFECTS]: "import { BODIES } from '../bodies/index';\nexport const bigDeathSpray = () => BODIES.length;\n",
  'src/world/effects/big.ts': 'export const bigDeathSpray = () => 0;\n',
  [LIST]: "const BIG = import.meta.glob<{ BODIES?: readonly unknown[] }>('./big/index.ts', { eager: true });\nexport const BODIES = Object.values(BIG).flatMap((m) => m.BODIES ?? []);\nexport const installBodies = () => BODIES;\n",
});
const BIG_FIRST = ["import { installBig } from './bodies/big/index';", "import { installBodies } from './bodies/index';"];
const LIST_FIRST = [BIG_FIRST[1], BIG_FIRST[0]];
const BY_THE_EFFECTS = "import { bigDeathSpray } from '../../effects/index';\nexport const paint = () => bigDeathSpray();\n";
const BY_ITS_OWN_FILE = "import { bigDeathSpray } from '../../effects/big';\nexport const paint = () => bigDeathSpray();\n";
const walkOf = (files: Record<string, string>) => pageWalk(memoryTree(files), entriesOf(files['index.html']));

describe('a file\'s reads, in the order the page runs them', () => {
  it('names an import, a bare import and an `export ... from` as they stand, a read at play after them, and an eager list before them all', () => {
    const text = [
      "import { a } from './a';",
      "import './b';",
      "export * from './c';",
      "export { d } from './d';",
      "const later = () => import('./e');",
      "const found = import.meta.glob<unknown>(['./list/*.ts', '!./list/no.ts'], { eager: true });",
      "const lazy = import.meta.glob('./lazy/*.json', { import: 'default' });",
      'export const here = [a, later, found, lazy];',
    ].join('\n');
    expect(readsOf('src/x.ts', text).map((r) => [r.kind, r.spec ?? r.patterns, r.eager])).toEqual([
      ['list', ['./list/*.ts', '!./list/no.ts'], true],
      ['read', './a', false],
      ['read', './b', false],
      ['read', './c', false],
      ['read', './d', false],
      ['list', ['./lazy/*.json'], false],
      ['later', './e', false],
    ]);
  });

  it('marks a read of types alone, and no read that names a value or nothing: tsconfig.json keeps those in the page', () => {
    expect(JSON.parse(readFileSync(at('tsconfig.json'), 'utf8')).compilerOptions.verbatimModuleSyntax).toBe(true);
    const text = [
      "import type { A } from './a';",
      "export type { B } from './b';",
      "import { type C } from './c';",
      "import { type D, d } from './d';",
      "export type * from './e';",
      'export const here: A | C | D = d;',
    ].join('\n');
    expect(readsOf('src/x.ts', text).map((r) => [r.spec, r.typeOnly])).toEqual([['./a', true], ['./b', true], ['./c', false], ['./d', false], ['./e', true]]);
    expect(readLinesOf('src/x.ts', text)).toEqual(['read ./c', 'read ./d']);
  });

  it('reads no import out of a comment, a string or a type', () => {
    const text = [
      "// import { a } from './a';",
      "/* export * from './b'; */",
      "const words = \"import { c } from './c'\";",
      "let later: typeof import('./d') | null = null;",
      'export const here = [words, later];',
    ].join('\n');
    expect(readsOf('src/x.ts', text)).toEqual([]);
  });

  it('says a file that is not read as code, and a glob whose patterns are not plain words', () => {
    expect(() => readsOf('src/x.ts', 'import { from ;')).toThrow(/src\/x\.ts was not read as code/);
    expect(() => readsOf('src/x.ts', 'const p = "./a/*.ts"; export const f = import.meta.glob(p, { eager: true });')).toThrow(/patterns are not plain words/);
  });
});

describe('the file a read names, and the files of a list', () => {
  const tree = memoryTree({
    'src/a.ts': '', 'src/b/index.ts': '', 'src/c.mjs': '', 'src/d.json': '{}', 'src/e.ts': '', 'src/e/index.ts': '',
    'src/list/one.ts': '', 'src/list/two.ts': '', 'src/list/no.ts': '', 'src/list/deep/three.ts': '', 'src/list/words.json': '{}',
    'public/assets/pack.json': '{}',
  });

  it('finds a file by its name, by its name with an ending, and a folder by its index; a package is outside; a name of nothing is none', () => {
    expect(fileOf(tree, 'src/x.ts', './a')).toEqual({ file: 'src/a.ts', outside: false });
    expect(fileOf(tree, 'src/x.ts', './b')).toEqual({ file: 'src/b/index.ts', outside: false });
    expect(fileOf(tree, 'src/x.ts', './c.mjs')).toEqual({ file: 'src/c.mjs', outside: false });
    expect(fileOf(tree, 'src/x.ts', './d.json')).toEqual({ file: 'src/d.json', outside: false });
    expect(fileOf(tree, 'src/x.ts', './e')).toEqual({ file: 'src/e.ts', outside: false });
    expect(fileOf(tree, 'src/b/index.ts', '../a')).toEqual({ file: 'src/a.ts', outside: false });
    expect(fileOf(tree, 'src/x.ts', '/src/a.ts')).toEqual({ file: 'src/a.ts', outside: false });
    expect(fileOf(tree, 'src/x.ts', '../public/assets/pack.json?url')).toEqual({ file: 'public/assets/pack.json', outside: false });
    expect(fileOf(tree, 'src/x.ts', 'pixi.js')).toEqual({ file: null, outside: true });
    expect(fileOf(tree, 'src/x.ts', 'virtual:showcase-config')).toEqual({ file: null, outside: true });
    expect(fileOf(tree, 'src/x.ts', './nothing')).toEqual({ file: null, outside: false });
    expect(fileOf(tree, 'src/x.ts', '../../outside')).toEqual({ file: null, outside: false });
  });

  it('gathers a list\'s files in order: a star is one name, two stars any folders, `!` takes out, and the file itself is never of its own list', () => {
    expect(filesOfGlob(tree, 'src/x.ts', ['./list/*.ts'])).toEqual(['src/list/no.ts', 'src/list/one.ts', 'src/list/two.ts']);
    expect(filesOfGlob(tree, 'src/x.ts', ['./list/*.ts', '!./list/no.ts'])).toEqual(['src/list/one.ts', 'src/list/two.ts']);
    expect(filesOfGlob(tree, 'src/x.ts', ['./list/**/*.ts'])).toEqual(['src/list/deep/three.ts', 'src/list/no.ts', 'src/list/one.ts', 'src/list/two.ts']);
    expect(filesOfGlob(tree, 'src/x.ts', ['./list/*.json', '../public/assets/pack.json'])).toEqual(['public/assets/pack.json', 'src/list/words.json']);
    expect(filesOfGlob(tree, 'src/list/one.ts', ['./*.ts'])).toEqual(['src/list/no.ts', 'src/list/two.ts']);
    expect(filesOfGlob(tree, 'src/x.ts', ['/src/b/*.ts'])).toEqual(['src/b/index.ts']);
    expect(filesOfGlob(tree, 'src/x.ts', ['./none/*.ts'])).toEqual([]);
    expect(() => filesOfGlob(tree, 'src/x.ts', ['./list/{one,two}.ts'])).toThrow(/a set in it/);
    expect(() => filesOfGlob(tree, 'src/x.ts', ['list/*.ts'])).toThrow(/not named beside the file/);
  });
});

describe('a ring through an eager list', () => {
  it('finds the giants\' fault with its road: the door reads big/index before the list, and a file of big/ reaches the list by another road', () => {
    const walk = walkOf(giants(BIG_FIRST, BY_THE_EFFECTS));
    expect(walk.faults).toEqual([{ list: LIST, patterns: ['./big/index.ts'], file: BIG, road: [BIG, PAINTER, EFFECTS, LIST] }]);
    expect(faultWords(walk.faults[0])).toBe(
      `${LIST} gathers ./big/index.ts and is read while ${BIG} is still open: in the built page the list holds nothing of that file. The road: ${BIG} -> ${PAINTER} -> ${EFFECTS} -> ${LIST}`);
    // The list's code ends before the file it gathers: what the built page met.
    expect(walk.order.indexOf(LIST)).toBeLessThan(walk.order.indexOf(BIG));
    expect(walk.lost).toEqual([]);
  });

  it('finds nothing on his cure: the painter reads a file that does not reach the list, though the door still reads big/index first', () => {
    const walk = walkOf(giants(BIG_FIRST, BY_ITS_OWN_FILE));
    expect(walk.faults).toEqual([]);
    expect(walk.lists).toEqual([{ list: LIST, patterns: ['./big/index.ts'], files: [BIG] }]);
    expect(walk.order.indexOf(BIG)).toBeLessThan(walk.order.indexOf(LIST));
  });

  it('finds nothing where the same ring is entered at the list: the list waits for its file, which is the order the tests and the dev pages met', () => {
    const walk = walkOf(giants(LIST_FIRST, BY_THE_EFFECTS));
    expect(walk.faults).toEqual([]);
    expect(walk.order.indexOf(BIG)).toBeLessThan(walk.order.indexOf(LIST));
  });

  it('finds nothing where the road is of types alone', () => {
    const files = giants(BIG_FIRST, BY_THE_EFFECTS);
    files[EFFECTS] = "import type { BODIES } from '../bodies/index';\nexport const bigDeathSpray = (): typeof BODIES | null => null;\n";
    expect(walkOf(files).faults).toEqual([]);
  });

  it('finds nothing where the list is read at play: everything before it is closed by then', () => {
    const files = giants(BIG_FIRST, BY_THE_EFFECTS);
    files[EFFECTS] = "export const bigDeathSpray = async () => (await import('../bodies/index')).BODIES.length;\n";
    const walk = walkOf(files);
    expect(walk.faults).toEqual([]);
    expect(walk.order.indexOf(BIG)).toBeLessThan(walk.order.indexOf(LIST));
  });

  it('finds a list of many files at the one file that was open, walks its other files, and says a read that names no file', () => {
    const walk = pageWalk(memoryTree({
      'src/main.ts': "import './list/one';\nimport './list/two';\nimport './gone';\nconst name = './x';\nexport const later = () => import(name);\n",
      'src/list/one.ts': "import '../all';\nexport const one = 1;\n",
      'src/list/two.ts': "import '../all';\nexport const two = 2;\n",
      'src/all.ts': "export const ALL = import.meta.glob('./list/*.ts', { eager: true });\n",
    }), ['src/main.ts']);
    expect(walk.faults).toEqual([{ list: 'src/all.ts', patterns: ['./list/*.ts'], file: 'src/list/one.ts', road: ['src/list/one.ts', 'src/all.ts'] }]);
    expect(walk.lost).toEqual([{ file: 'src/main.ts', words: "import './gone';" }, { file: 'src/main.ts', words: 'import(name)' }]);
    expect(walk.order).toEqual(['src/list/two.ts', 'src/all.ts', 'src/list/one.ts', 'src/main.ts']);
  });
});

describe('the page of this tree', () => {
  const tree = diskTree(at('.'));
  const entries = entriesOf(readFileSync(at('index.html'), 'utf8'));
  const held = new Map();
  const walk = pageWalk(tree, entries, held);

  it('is walked from the file index.html names, through every file of code the page reads, and no read is lost', () => {
    expect(entries).toEqual([ENTRY]);
    expect(walk.lost).toEqual([]);
    expect(walk.order).toContain(ENTRY);
    expect(walk.order).toContain(DOOR);
    expect(new Set(walk.order).size).toBe(walk.order.length);
    for (const file of walk.order) expect(tree.isFile(file), file).toBe(true);
  });

  it('holds eager lists of code, the bodies\' list of big/index.ts among them', () => {
    expect(walk.lists.length).toBeGreaterThan(0);
    expect(walk.lists.filter((l) => l.list === LIST).map((l) => l.files)).toEqual([[BIG]]);
    for (const l of walk.lists) for (const f of l.files) expect(walk.order, `${l.list}: ${f}`).toContain(f);
  });

  it('reads no eager list while a file of it is still open', () => {
    expect(walk.faults.map(faultWords)).toEqual([]);
  });

  it('would find such a ring at every one of its lists: a read of the list laid at the top of its first file, and that file read first by the page, is found', () => {
    for (const l of walk.lists) {
      const file = l.files[0];
      const back = (from: string, to: string) => {
        const up = from.split('/').slice(0, -1).map(() => '..').join('/');
        return `${up}/${to}`;
      };
      const trial = pageWalk(withBefore(tree, { [entries[0]]: `import '${back(entries[0], file)}';\n`, [file]: `import '${back(file, l.list)}';\n` }), entries, held);
      expect(trial.faults.filter((f) => f.list === l.list && f.file === file).map((f) => f.road), `${l.list} <- ${file}`).toEqual([[file, l.list]]);
    }
  });
});
