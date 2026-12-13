// The makers of the boot list (pipeline/art/boot-list.mjs), held where the build hands them LESS THAN THEY NEED:
// a kit with no register, a register that names no face or a file that is not there, no row for the first
// screen, a bundle that names a file it does not hold, a page with no mark or no fill. The list is what the
// boot mark's fill is measured by on every first load, so each of these must stop the build with a word that
// names what is missing, and never type a list that is short or wrong. tests/page/boot-mark.test.ts holds the
// makers on a build that is whole; here every folder, bundle and page is made by the test, small enough that
// each answer is worked out by hand beside it. No number of the game is typed: the sizes are of the test's
// own files.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { beyondOf, bootList, entryOf, faceOf, FIRST, firstOf, listInto, LIST_WORD } from '../../pipeline/art/boot-list.mjs';
import { listOf } from '../../src/app/boot-mark';

/** The test's own folder, made as `beforeAll` begins and not as the file is read (why: tests/world/sheets/tiles-words.test.ts, WORK). */
let DIR = '';
beforeAll(() => { DIR = mkdtempSync(join(tmpdir(), 'dusk-knight-boot-words-')); });
afterAll(() => { if (DIR !== '') rmSync(DIR, { recursive: true, force: true }); });

/** The kit's folder under the page's and its register in it, as the makers read them (boot-list.mjs `KIT`, `REGISTER`). */
const KIT = 'assets/ui/';
const REGISTER = 'kit/register.json';

let made = 0;
/**
 * A public folder of this test: the kit's files by their addresses under the kit's folder, each with its text
 * (a file's bytes are its text's length); `register` is typed as the register where it is given.
 */
const folder = (files: Record<string, string>, register?: unknown): string => {
  const dir = join(DIR, `public-${made += 1}`);
  const all = register === undefined ? files : { ...files, [REGISTER]: typeof register === 'string' ? register : JSON.stringify(register) };
  for (const [file, text] of Object.entries(all)) {
    mkdirSync(dirname(join(dir, KIT, file)), { recursive: true });
    writeFileSync(join(dir, KIT, file), text);
  }
  mkdirSync(dir, { recursive: true });
  return dir;
};
const bytes = (n: number): string => 'b'.repeat(n);

describe('the face of the words: by the kit\'s register, or the build stops', () => {
  it('names the face by its address from the page\'s folder, with the bytes of the file', () => {
    const dir = folder({ 'fonts/face.ttf': bytes(77) }, { fonts: { display: { file: 'fonts/face.ttf' } } });
    expect(faceOf(dir)).toEqual({ [`${KIT}fonts/face.ttf`]: 77 });
  });

  it('stops where the kit has no register, naming where it looked', () => {
    const dir = folder({ 'fonts/face.ttf': bytes(77) });
    expect(() => faceOf(dir)).toThrow(new Error(`boot-list: the kit's register is not at ${join(dir, KIT, REGISTER)}`));
  });

  it.each([
    ['no fonts at all', { parts: {} }],
    ['fonts with no display face', { fonts: { body: { file: 'fonts/face.ttf' } } }],
    ['a display face with no file', { fonts: { display: {} } }],
    ['an empty name', { fonts: { display: { file: '' } } }],
    ['a name that is no text', { fonts: { display: { file: 7 } } }],
    ['a register that is nothing', null],
  ] as [string, unknown][])('stops where the register names no face: %s', (_, register) => {
    const dir = folder({ 'fonts/face.ttf': bytes(77) }, register);
    expect(() => faceOf(dir)).toThrow(new Error(`boot-list: ${join(dir, KIT, REGISTER)} names no face (fonts.display.file)`));
  });

  it('stops where the face the register names is not in the folder, naming the face', () => {
    const dir = folder({ 'fonts/other.ttf': bytes(77) }, { fonts: { display: { file: 'fonts/face.ttf' } } });
    expect(() => faceOf(dir)).toThrow(new Error(`boot-list: the face ${KIT}fonts/face.ttf of the kit's register is not in ${dir}`));
  });

  it('stops on a register that cannot be read as a list, and gives no face', () => {
    const dir = folder({ 'fonts/face.ttf': bytes(77) }, '{ "fonts": ');
    expect(() => faceOf(dir)).toThrow(SyntaxError);
    expect(() => beyondOf(dir)).toThrow(SyntaxError);
  });
});

describe('the bytes foreseen beyond the list: the first screen\'s pictures of the register, or the build stops', () => {
  const other = `not-${FIRST}`;

  it('stops where the kit has no register', () => {
    const dir = folder({});
    expect(() => beyondOf(dir)).toThrow(new Error(`boot-list: the kit's register is not at ${join(dir, KIT, REGISTER)}`));
  });

  it.each([
    ['no rows at all', {}],
    ['an empty list of rows', { parts: {} }],
    ['rows that other screens ask', { parts: { a: { file: 'kit/a.webp', asked_by: [other] } } }],
    ['a row of the first screen with no file', { parts: { a: { asked_by: [FIRST] } } }],
    ['a row that names the screen as a word and not in a list', { parts: { a: { file: 'kit/a.webp', asked_by: FIRST } } }],
    ['a row that is nothing', { parts: { a: null } }],
    ['a register that is nothing', null],
  ] as [string, unknown][])('stops where no row is asked by the first screen, since nothing can be foreseen: %s', (_, register) => {
    const dir = folder({ 'kit/a.webp': bytes(10) }, register);
    expect(() => beyondOf(dir)).toThrow(new Error(`boot-list: no row of ${join(dir, KIT, REGISTER)} is asked by the screen "${FIRST}"; the bytes beyond the list cannot be foreseen`));
  });

  it('stops where a picture a row names is not in the folder, naming the picture', () => {
    const dir = folder({ 'kit/a.webp': bytes(10) }, { parts: { a: { file: 'kit/a.webp', asked_by: [FIRST] }, b: { file: 'kit/b.webp', asked_by: [FIRST] } } });
    expect(() => beyondOf(dir)).toThrow(new Error(`boot-list: the picture ${KIT}kit/b.webp of the kit's register is not in ${dir}`));
  });

  it('where no row names a window: every picture of the first screen, each file once, and no other screen\'s', () => {
    const dir = folder({ 'kit/a.webp': bytes(10), 'kit/b.webp': bytes(200), 'kit/c.webp': bytes(3000) }, {
      parts: {
        one: { file: 'kit/a.webp', asked_by: [FIRST] },
        again: { file: 'kit/a.webp', asked_by: [other, FIRST] },
        two: { file: 'kit/b.webp', asked_by: [FIRST] },
        theirs: { file: 'kit/c.webp', asked_by: [other] },
      },
    });
    expect(beyondOf(dir)).toBe(10 + 200);
  });

  it('where rows name windows: the window whose rows weigh most; a row of no window counts in each, a row of two windows in both, a file once', () => {
    const files = { 'kit/all.webp': bytes(1), 'kit/wide.webp': bytes(20), 'kit/tall.webp': bytes(300), 'kit/both.webp': bytes(4000), 'kit/pad.webp': bytes(50000) };
    const rows = {
      all: { file: 'kit/all.webp', asked_by: [FIRST] },
      wide: { file: 'kit/wide.webp', asked_by: [FIRST], window: 'wide' },
      tall: { file: 'kit/tall.webp', asked_by: [FIRST], window: 'tall' },
      tallAgain: { file: 'kit/tall.webp', asked_by: [FIRST], window: ['tall'] },
      both: { file: 'kit/both.webp', asked_by: [FIRST], window: ['wide', 'tall'] },
    };
    // wide: 1 + 20 + 4000; tall: 1 + 300 + 4000
    expect(beyondOf(folder(files, { parts: rows }))).toBe(1 + 300 + 4000);
    // a third window with a picture heavier than all the others together
    expect(beyondOf(folder(files, { parts: { ...rows, pad: { file: 'kit/pad.webp', asked_by: [FIRST], window: 'pad' } } }))).toBe(1 + 50000);
    // a missing picture of a window that does not weigh most stops the build all the same
    const { 'kit/wide.webp': _gone, ...rest } = files;
    const dir = folder(rest, { parts: rows });
    expect(() => beyondOf(dir)).toThrow(new Error(`boot-list: the picture ${KIT}kit/wide.webp of the kit's register is not in ${dir}`));
  });
});

describe('the first files by the bundle\'s own graph', () => {
  type File = { type: 'chunk' | 'asset'; fileName: string; code?: string; source?: string | Uint8Array; imports?: string[]; dynamicImports?: string[] };
  const chunk = (fileName: string, size: number, imports: string[] = [], dynamicImports: string[] = []): File => ({ type: 'chunk', fileName, code: bytes(size), imports, dynamicImports });
  const first = (entry: File, bundle: Record<string, File>, bytesOf?: (file: File) => number): Record<string, number> => (firstOf as (...a: unknown[]) => Record<string, number>)(entry, bundle, bytesOf);

  it('stops where a file imports one the bundle does not hold, naming both; from the entry\'s lines, from a file under it, from what it asks for later', () => {
    const entry = chunk('entry.js', 40, ['a.js'], ['late.js']);
    const whole = { 'entry.js': entry, 'a.js': chunk('a.js', 5, ['b.js']), 'b.js': chunk('b.js', 6), 'late.js': chunk('late.js', 7, ['deep.js']), 'deep.js': chunk('deep.js', 8) };
    expect(first(entry, whole)).toEqual({ 'b.js': 6, 'a.js': 5, 'entry.js': 40, 'deep.js': 8, 'late.js': 7 });
    const without = (name: keyof typeof whole): Record<string, File> => Object.fromEntries(Object.entries(whole).filter(([k]) => k !== name));
    expect(() => first(entry, without('a.js'))).toThrow(new Error('boot-list: entry.js imports a.js, which is no file of the bundle'));
    expect(() => first(entry, without('b.js'))).toThrow(new Error('boot-list: a.js imports b.js, which is no file of the bundle'));
    expect(() => first(entry, without('late.js'))).toThrow(new Error('boot-list: entry.js imports late.js, which is no file of the bundle'));
    expect(() => first(entry, without('deep.js'))).toThrow(new Error('boot-list: late.js imports deep.js, which is no file of the bundle'));
  });

  it('keeps the order the browser runs them in: a file after the files it imports, the entry before what it asks for later, each once', () => {
    const entry = chunk('entry.js', 40, ['a.js', 'b.js'], ['late.js', 'a.js']);
    const bundle = { 'entry.js': entry, 'a.js': chunk('a.js', 5, ['b.js']), 'b.js': chunk('b.js', 6), 'late.js': chunk('late.js', 7, ['a.js', 'own.js']), 'own.js': chunk('own.js', 9) };
    expect(Object.entries(first(entry, bundle))).toEqual([['b.js', 6], ['a.js', 5], ['entry.js', 40], ['own.js', 9], ['late.js', 7]]);
  });

  it('ends on files that import each other in a ring, and on a file that imports the entry', () => {
    const entry = chunk('entry.js', 40, ['a.js']);
    const bundle = { 'entry.js': entry, 'a.js': chunk('a.js', 5, ['b.js']), 'b.js': chunk('b.js', 6, ['a.js', 'entry.js']) };
    expect(Object.entries(first(entry, bundle))).toEqual([['b.js', 6], ['a.js', 5], ['entry.js', 40]]);
  });

  it('weighs a made-up bundle by its own text in bytes, not in letters: a script, a sheet of styles as text, a file as raw bytes', () => {
    const entry: File = { type: 'chunk', fileName: 'entry.js', code: '\u00e9'.repeat(10), imports: ['style.css', 'raw.bin'], dynamicImports: [] };
    const bundle: Record<string, File> = {
      'entry.js': entry,
      // a file that is no script has no imports of its own
      'style.css': { type: 'asset', fileName: 'style.css', source: '\u00e9\u00e9\u00e9x' },
      'raw.bin': { type: 'asset', fileName: 'raw.bin', source: new Uint8Array(13) },
    };
    expect(first(entry, bundle)).toEqual({ 'style.css': 7, 'raw.bin': 13, 'entry.js': 20 });
  });

  it('weighs the entry by itself where the bundle does not hold it under its name, and every file by the weigher handed in', () => {
    const entry = chunk('entry.js', 40, ['a.js']);
    expect(first(entry, { 'a.js': chunk('a.js', 5) })).toEqual({ 'a.js': 5, 'entry.js': 40 });
    const asked: string[] = [];
    expect(first(entry, { 'entry.js': entry, 'a.js': chunk('a.js', 5) }, (file) => { asked.push(file.fileName); return file.fileName.length; })).toEqual({ 'a.js': 4, 'entry.js': 8 });
    expect(asked).toEqual(['a.js', 'entry.js']);
  });
});

describe('the list typed into the page\'s mark', () => {
  const page = (mark: string, before = '', inside = '<i></i>'): string => `<!doctype html><html><body>${before}${mark}${inside}</div><script type="module" src="./entry.js"></script></body></html>\n`;
  const MARK = `<div id="boot" ${LIST_WORD}="">`;
  const FILES = { 'entry.js': 40, 'a.js': 5 };
  const wordOf = (html: string): string | undefined => new RegExp(`<div id="boot"[^>]* ${LIST_WORD}='([^']*)'`).exec(html)?.[1];
  const read = (html: string): ReturnType<typeof listOf> => listOf(wordOf(html)!.replace(/&#39;/g, "'").replace(/&amp;/g, '&'));

  it('types the list of a whole page: the page\'s own bytes, the files, the bytes foreseen', () => {
    const made = listInto(page(MARK), FILES, 9);
    const list = read(made)!;
    expect(list.first).toEqual(FILES);
    expect(list.beyond).toBe(9);
    expect(list.page).toBe(Buffer.byteLength(made));
  });

  it.each([
    ['a page with no mark', page('<div id="other">')],
    ['a mark without the word', page('<div id="boot">')],
    ['a mark that carries a list already', page(`<div id="boot" ${LIST_WORD}='{"page":1}'>`)],
    ['a mark with the word twice', page(`<div id="boot" ${LIST_WORD}="" ${LIST_WORD}="">`)],
  ])('stops on %s', (_, html) => {
    expect(() => listInto(html, FILES, 9)).toThrow(new Error(`boot-list: the page holds no mark with the word ${LIST_WORD}="" once`));
  });

  it('stops on a list that names no file, and on bytes foreseen that are no bytes', () => {
    expect(() => listInto(page(MARK), {}, 9)).toThrow(new Error('boot-list: the list names no file'));
    for (const beyond of [Number.NaN, -1, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      expect(() => listInto(page(MARK), FILES, beyond), `${beyond}`).toThrow(new Error('boot-list: the bytes foreseen beyond the list are no bytes'));
    }
    // nothing foreseen is bytes
    expect(read(listInto(page(MARK), FILES, 0))!.beyond).toBe(0);
  });

  it('stops on a mark with no fill; a fill that stands before the mark is not the mark\'s and is left as it is', () => {
    expect(() => listInto(page(MARK, '', '<b></b>'), FILES, 9)).toThrow(new Error('boot-list: the mark holds no fill'));
    expect(() => listInto(page(MARK, '<i></i>', '<b></b>'), FILES, 9)).toThrow(new Error('boot-list: the mark holds no fill'));
    const made = listInto(page(MARK, '<p><i></i></p>'), FILES, 9);
    expect(made).toContain('<p><i></i></p><div id="boot"');
    expect(made.split('<i style="width:').length).toBe(2);
    expect(made.indexOf('<i style="width:')).toBeGreaterThan(made.indexOf('<div id="boot"'));
  });

  it('types a file\'s name with the two letters the mark\'s word cannot hold, and the page reads the same name back', () => {
    const names = { "it's & more.js": 12, 'entry.js': 40 };
    const made = listInto(page(MARK), names, 9);
    expect(wordOf(made)).not.toMatch(/'/);
    const list = read(made)!;
    expect(list.first).toEqual(names);
    expect(list.page).toBe(Buffer.byteLength(made));
  });
});

describe('the entry the list is made for, and the plugin\'s own step', () => {
  const html = (...srcs: string[]): string => `<html><body>${srcs.map((src) => `<script type="module" crossorigin src="${src}"></script>`).join('')}</body></html>`;
  const game = { fileName: 'assets/index.js' };
  const packs = { fileName: 'assets/packs.js' };

  it('takes the one entry of a build of one page without asking the page', () => {
    expect(entryOf('', [game])).toBe(game);
    expect(entryOf(html('./assets/other.js'), [packs])).toBe(packs);
  });

  it('of two takes the one a script of the page names: by its whole address or by its end after a folder, never by letters alone', () => {
    expect(entryOf(html('./assets/index.js'), [packs, game])).toBe(game);
    expect(entryOf(html('assets/index.js'), [game, packs])).toBe(game);
    expect(entryOf(html('/base/assets/packs.js', './assets/shared.js'), [game, packs])).toBe(packs);
    // a script whose name only ends in the entry's letters is another file
    expect(() => entryOf(html('./xassets/index.js'), [game, packs])).toThrow(new Error('boot-list: the build has 2 entries and index.html names 0 of them; the list is made for the one entry of index.html'));
  });

  it('stops where the page names both entries, or none', () => {
    expect(() => entryOf(html('./assets/index.js', './assets/packs.js'), [game, packs])).toThrow(new Error('boot-list: the build has 2 entries and index.html names 2 of them; the list is made for the one entry of index.html'));
    expect(() => entryOf(html(), [game, packs])).toThrow(new Error('boot-list: the build has 2 entries and index.html names 0 of them; the list is made for the one entry of index.html'));
  });

  it('the plugin stops where the build wrote no page into its folder, and writes none', () => {
    const out = join(DIR, 'no-page');
    mkdirSync(join(out, 'assets'), { recursive: true });
    writeFileSync(join(out, 'assets', 'index.js'), bytes(40));
    const bundle = { 'assets/index.js': { type: 'chunk', fileName: 'assets/index.js', code: bytes(40), imports: [], dynamicImports: [], isEntry: true } };
    const plugin = bootList() as unknown as { name: string; apply: string; configResolved(config: { publicDir: string }): void; writeBundle(options: { dir?: string }, bundle: object): void };
    expect([plugin.name, plugin.apply]).toEqual(['boot-list', 'build']);
    plugin.configResolved({ publicDir: folder({}) });
    expect(() => plugin.writeBundle({ dir: out }, bundle)).toThrow(new Error(`boot-list: the build wrote no index.html into ${out}`));
  });

  it('the plugin stops where the kit of the build has no register, and leaves the page as the build wrote it', () => {
    const out = join(DIR, 'no-kit');
    mkdirSync(join(out, 'assets'), { recursive: true });
    writeFileSync(join(out, 'assets', 'index.js'), bytes(40));
    const page = `<html><body><div id="boot" ${LIST_WORD}=""><i></i></div>${html('./assets/index.js')}</body></html>`;
    writeFileSync(join(out, 'index.html'), page);
    const bundle = { 'assets/index.js': { type: 'chunk', fileName: 'assets/index.js', code: bytes(40), imports: [], dynamicImports: [], isEntry: true } };
    const plugin = bootList() as unknown as { configResolved(config: { publicDir: string }): void; writeBundle(options: { dir?: string }, bundle: object): void };
    const empty = folder({});
    plugin.configResolved({ publicDir: empty });
    expect(() => plugin.writeBundle({ dir: out }, bundle)).toThrow(new Error(`boot-list: the kit's register is not at ${join(empty, KIT, REGISTER)}`));
    expect(listInto(page, { 'assets/index.js': 40 }, 0)).not.toBe(page);
    // the page on the disk is the one the build wrote
    expect(readFileSync(join(out, 'index.html'), 'utf8')).toBe(page);
  });
});
