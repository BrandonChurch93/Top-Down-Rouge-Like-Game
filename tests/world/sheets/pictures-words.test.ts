// The menus' pictures (pipeline/art/pictures.mjs), held where their RECIPE, a PICTURE, an ORIGINAL or the FOLDER
// is not what the script needs: every such case must end in a word that names the fault, by the picture's id or
// the file's name, and never in a file written wrong or a check that says all is well.
// tests/world/sheets/pictures.test.ts holds the game's own recipe, which is whole; here the recipe, its two
// pictures, their originals and the folder are made by the test in a scratch root, small enough that each
// answer is worked out by hand beside it.
// No number of the game is typed: the sizes and the quality are of the test's own recipe.
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { webpSize } from '../../../pipeline/art/items.mjs';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp } from '../../../pipeline/art/lib/webp.mjs';
import { PICTURES, buildPictures, checkPictures, readRecipe, writePictures } from '../../../pipeline/art/pictures.mjs';
import { HOLD_FIELD, MENUS } from '../../../src/app/doorways/picture-memory.mjs';

/** The limit of a clause that writes WebP files: python3 is started for each. A limit of the machine's time. */
const SLOW_MS = 120_000;

/** The test's own folder, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let WORK = '';
beforeAll(() => { WORK = mkdtempSync(join(tmpdir(), 'dusk-knight-pictures-words-')); });
afterAll(() => { if (WORK !== '') rmSync(WORK, { recursive: true, force: true }); });
const sha = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');

type Picture = { width: number; height: number; data: Uint8Array };
/** The test's opaque picture, 20 by 12, every px opaque. */
const opaque = (): Picture => {
  const img = blank(20, 12) as Picture;
  for (let i = 0; i < 20 * 12; i++) img.data.set([(i * 7) % 256, 90, 200 - (i % 100), 255], i * 4);
  return img;
};
/** The test's picture on a clear ground, 9 by 7: an opaque square of 3 by 3 at (2, 2) and one px one step under opaque at (6, 5). */
const clear = (): Picture => {
  const img = blank(9, 7) as Picture;
  for (let y = 2; y < 5; y++) for (let x = 2; x < 5; x++) img.data.set([200, 40, 40, 255], (y * 9 + x) * 4);
  img.data.set([40, 200, 40, 254], (5 * 9 + 6) * 4);
  return img;
};
/** The px of the clear picture that are not opaque: all but the square's. */
const NOT_OPAQUE = 9 * 7 - 3 * 3;
const OPAQUE_PNG = encodePng(opaque()) as Buffer;
const CLEAR_PNG = encodePng(clear()) as Buffer;
const OPAQUE_AT = `${PICTURES.part}/made/opaque.png`;
const CLEAR_AT = `${PICTURES.part}/made/clear.png`;
/** The originals the test's pictures are traced to: any bytes; the first is named by both pictures. */
const FIRST = 'references/made/first.txt';
const SECOND = 'references/made/second.txt';
const ORIGINALS: Record<string, string> = { [FIRST]: 'the first original', [SECOND]: 'the second original' };
const QUALITY = 70;

type Entry = { id: unknown; name?: unknown; picture?: unknown; sha256?: unknown; from?: unknown; lossless?: unknown; quality?: unknown; status?: unknown };
const CLEAR: Entry = { id: 'clear', name: 'picture.clear', picture: CLEAR_AT, sha256: sha(CLEAR_PNG), from: [FIRST], lossless: true, status: 'made by a test' };
const OPAQUE: Entry = { id: 'opaque', name: 'picture.opaque', picture: OPAQUE_AT, sha256: sha(OPAQUE_PNG), from: [SECOND, FIRST], lossless: false, quality: QUALITY, status: 'made by a test' };
const with_ = (entry: Entry, more: Partial<Entry>): Entry => ({ ...entry, ...more });
const recipeOf = (pictures: unknown, more: Record<string, unknown> = {}): Record<string, unknown> => ({ part: 'pictures', pictures, ...more });
const GOOD = recipeOf([OPAQUE, CLEAR]);

let made = 0;
/** A scratch root: the recipe as given (a text is written as it is; undefined writes none), the two pictures and the two originals. */
const rootOf = (recipe: unknown): string => {
  const root = join(WORK, `root-${made += 1}`);
  const lay = (path: string, bytes: Uint8Array | string): void => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), bytes); };
  mkdirSync(join(root, PICTURES.part), { recursive: true });
  if (recipe !== undefined) lay(PICTURES.recipe, typeof recipe === 'string' ? recipe : JSON.stringify(recipe));
  lay(OPAQUE_AT, OPAQUE_PNG);
  lay(CLEAR_AT, CLEAR_PNG);
  for (const [path, text] of Object.entries(ORIGINALS)) lay(path, text);
  return root;
};
const word = (t: string): string => `${PICTURES.recipe}: ${t}`;
const faultsOf = (root: string): string[] => (readRecipe(root) as { faults: string[] }).faults;

describe('the pictures\' recipe held to its form: a word for each thing it lacks', () => {
  it('finds no fault in the test\'s own whole recipe', () => {
    const { recipe, faults } = readRecipe(rootOf(GOOD)) as { recipe: object | null; faults: string[] };
    expect(faults).toEqual([]);
    expect(recipe).toEqual(GOOD);
  });

  it('says so where the recipe is not there or cannot be read, and hands back none', () => {
    for (const text of [undefined, '{ "pictures": [', '']) {
      const got = readRecipe(rootOf(text)) as { recipe: object | null; faults: string[] };
      expect(got.recipe).toBeNull();
      expect(got.faults.length).toBe(1);
      expect(got.faults[0]).toMatch(new RegExp(`^${PICTURES.recipe.replaceAll('.', '\\.')}: \\S`));
    }
  });

  it.each([
    ['no pictures', undefined],
    ['an empty list of pictures', []],
    ['pictures that are no list', { clear: CLEAR }],
  ] as [string, unknown][])('%s: said, and nothing is made of it', (_, pictures) => {
    const root = rootOf(recipeOf(pictures));
    expect(faultsOf(root)).toEqual([word('`pictures` names no picture')]);
    const built = buildPictures(root) as { faults: string[]; json: object | null; files: Map<string, Buffer> };
    expect(built.json).toBeNull();
    expect(built.files.size).toBe(0);
    expect(built.faults).toEqual([word('`pictures` names no picture')]);
  });

  it.each([
    ['an id with a capital', with_(CLEAR, { id: 'Clear' }), 'a picture\'s id is not small letters, digits and _ ("Clear")'],
    ['an id with a space', with_(CLEAR, { id: 'cl ear' }), 'a picture\'s id is not small letters, digits and _ ("cl ear")'],
    ['an id with a way out of the folder', with_(CLEAR, { id: '../clear' }), 'a picture\'s id is not small letters, digits and _ ("../clear")'],
    ['an empty id', with_(CLEAR, { id: '' }), 'a picture\'s id is not small letters, digits and _ ("")'],
    ['an id that is a number', with_(CLEAR, { id: 7 }), 'a picture\'s id is not small letters, digits and _ (7)'],
    ['no id', with_(CLEAR, { id: undefined }), 'a picture\'s id is not small letters, digits and _ (undefined)'],
    ['no name', with_(CLEAR, { name: undefined }), 'clear: `name` says nothing'],
    ['an empty name', with_(CLEAR, { name: '' }), 'clear: `name` says nothing'],
    ['a name that is a number', with_(CLEAR, { name: 7 }), 'clear: `name` says nothing'],
    ['the name of another picture', with_(CLEAR, { name: 'picture.opaque' }), 'clear: the name picture.opaque stands twice'],
    ['no picture', with_(CLEAR, { picture: undefined }), 'clear: `picture` names no PNG'],
    ['a picture that is no PNG by its name', with_(CLEAR, { picture: `${PICTURES.part}/made/clear.jpg` }), 'clear: `picture` names no PNG'],
    ['a sum too short', with_(CLEAR, { sha256: sha(CLEAR_PNG).slice(1) }), 'clear: `sha256` is no sum'],
    ['a sum in capitals', with_(CLEAR, { sha256: sha(CLEAR_PNG).toUpperCase() }), 'clear: `sha256` is no sum'],
    ['no sum', with_(CLEAR, { sha256: undefined }), 'clear: `sha256` is no sum'],
    ['no original', with_(CLEAR, { from: undefined }), 'clear: `from` names no original'],
    ['an empty list of originals', with_(CLEAR, { from: [] }), 'clear: `from` names no original'],
    ['its original as a word, not a list', with_(CLEAR, { from: FIRST }), 'clear: `from` names no original'],
    ['an original with no name', with_(CLEAR, { from: [FIRST, ''] }), 'clear: `from` names no original'],
    ['an original that is a number', with_(CLEAR, { from: [FIRST, 7] }), 'clear: `from` names no original'],
    ['no word of how it is written', with_(CLEAR, { lossless: undefined }), 'clear: `lossless` is neither true nor false'],
    ['that word as a word', with_(CLEAR, { lossless: 'true' }), 'clear: `lossless` is neither true nor false'],
    ['a lossy file and no quality', with_(CLEAR, { lossless: false }), 'clear: a lossy file asks a `quality` from 1 to 100'],
    ['a lossy file and a quality of nothing', with_(CLEAR, { lossless: false, quality: 0 }), 'clear: a lossy file asks a `quality` from 1 to 100'],
    ['a lossy file and a quality over the whole', with_(CLEAR, { lossless: false, quality: 101 }), 'clear: a lossy file asks a `quality` from 1 to 100'],
    ['a lossy file and a quality of a part', with_(CLEAR, { lossless: false, quality: 70.5 }), 'clear: a lossy file asks a `quality` from 1 to 100'],
    ['a lossy file and a quality as a word', with_(CLEAR, { lossless: false, quality: '70' }), 'clear: a lossy file asks a `quality` from 1 to 100'],
    ['no status', with_(CLEAR, { status: undefined }), 'clear: `status` says nothing'],
    ['an empty status', with_(CLEAR, { status: '' }), 'clear: `status` says nothing'],
  ] as [string, Entry, string][])('a picture with %s', (_, bad, said) => {
    expect(faultsOf(rootOf(recipeOf([OPAQUE, bad])))).toEqual([word(said)]);
  });

  it('takes a lossy file of the least and of the whole quality, and asks no quality of a lossless one', () => {
    for (const quality of [1, 100]) expect(faultsOf(rootOf(recipeOf([with_(OPAQUE, { quality })])))).toEqual([]);
    expect(faultsOf(rootOf(recipeOf([with_(CLEAR, { quality: 'none' })])))).toEqual([]);
  });

  it('says every fault of a picture and of every picture, an id that stands twice once, and of a picture with no id nothing more', () => {
    expect(faultsOf(rootOf(recipeOf([
      with_(CLEAR, { from: [], status: '', lossless: 1 }),
      OPAQUE,
      with_(OPAQUE, { name: 'picture.other' }),
      { id: 'No', picture: 7 },
    ])))).toEqual([
      word('clear: `from` names no original'),
      word('clear: `lossless` is neither true nor false'),
      word('clear: `status` says nothing'),
      word('opaque stands twice'),
      word('a picture\'s id is not small letters, digits and _ ("No")'),
    ]);
  });

  // THE CURE'S CLAUSES (red before it): a recipe or a picture that is no { } at all ended in the machine's own
  // word and its place in the script ("Cannot read properties of null"), not in a word of the recipe.
  it.each([['nothing', 'null'], ['a number', '7'], ['a word', '"pictures"'], ['a list', '[]']])('says a word, and throws none, where the recipe is %s', (_, text) => {
    const root = rootOf(text);
    let got: { recipe: object | null; faults: string[] } | null = null;
    expect(() => { got = readRecipe(root) as { recipe: object | null; faults: string[] }; }).not.toThrow();
    expect(got!.recipe).toBeNull();
    expect(got!.faults).toEqual([word('holds no recipe (a { } with its `pictures`)')]);
    expect((buildPictures(root) as { json: object | null }).json).toBeNull();
    expect((checkPictures({ root, out: join(root, PICTURES.out) }) as { faults: string[] }).faults).toEqual(got!.faults);
  });

  it.each([['nothing', null, 'null'], ['a word', 'clear', '"clear"'], ['a number', 7, '7']] as [string, unknown, string][])('says a word, and throws none, where a picture is %s', (_, bad, typed) => {
    const root = rootOf(recipeOf([bad, OPAQUE]));
    let faults: string[] = [];
    expect(() => { faults = faultsOf(root); }).not.toThrow();
    expect(faults).toEqual([word(`a picture is no { } of its own (${typed})`)]);
  });

  it.each([['a number', 5], ['a word', 'clear']] as [string, unknown][])('says a word, and throws none, where the pictures are %s', (_, pictures) => {
    const root = rootOf(recipeOf(pictures));
    let faults: string[] = [];
    expect(() => { faults = faultsOf(root); }).not.toThrow();
    expect(faults).toEqual([word('`pictures` names no picture')]);
  });
});

type Sheet = { file: string; width: number; height: number; bytes: number; sha256: string } & Record<string, unknown>;
type Json = { packer: string; sources: Record<string, string>; pictures: Record<string, string>; originals: Record<string, string>; sheets: Sheet[]; frames: Record<string, { sheet: number; from: string[] }>; memoryBytes: number };
type Built = { faults: string[]; json: Json | null; files: Map<string, Buffer>; facts: { id: string; name: string; file: string; width: number; height: number; bytes: number; lossless: boolean }[] };
const build = (root: string): Built => buildPictures(root) as Built;
const kindOf = (bytes: Buffer): string => bytes.toString('latin1', 12, 16);

describe('the pictures written: a word where a picture or an original is not what the recipe says', () => {
  it('writes the test\'s two: by their ids in order whatever the recipe\'s, each whole at its own size, the one every px as it is, the other lossy', () => {
    const built = build(rootOf(GOOD));
    expect(built.faults).toEqual([]);
    expect(built.facts.map((f) => [f.id, f.name, f.file, f.width, f.height, f.lossless])).toEqual([
      ['clear', 'picture.clear', 'clear.webp', 9, 7, true],
      ['opaque', 'picture.opaque', 'opaque.webp', 20, 12, false],
    ]);
    // each fact's bytes are its file's: the pack's own line of the menus' pictures adds them up (pipeline/art/pack.mjs)
    expect(built.facts.map((f) => f.bytes)).toEqual(built.facts.map((f) => built.files.get(f.file)!.length));
    const json = built.json!;
    expect(json.packer).toBe(PICTURES.packer);
    expect(json.pictures).toEqual({ [CLEAR_AT]: sha(CLEAR_PNG), [OPAQUE_AT]: sha(OPAQUE_PNG) });
    expect(json.originals).toEqual({ [FIRST]: sha(ORIGINALS[FIRST]!), [SECOND]: sha(ORIGINALS[SECOND]!) });
    expect(json.frames).toEqual({ 'clear/whole': { sheet: 0, from: [FIRST] }, 'opaque/whole': { sheet: 1, from: [SECOND, FIRST] } });
    expect(json.memoryBytes).toBe((9 * 7 + 20 * 12) * 4);
    const rows = json.sheets.map((s) => { const bytes = built.files.get(s.file)!; expect([s.bytes, s.sha256]).toEqual([bytes.length, sha(bytes)]); expect(webpSize(bytes, s.file)).toEqual([s.width, s.height]); return [s.file, s[PICTURES.nameField], s.width, s.height, s[HOLD_FIELD], s.lossy, kindOf(bytes)]; });
    expect(rows).toEqual([
      ['clear.webp', 'picture.clear', 9, 7, MENUS, undefined, 'VP8L'],
      ['opaque.webp', 'picture.opaque', 20, 12, MENUS, QUALITY, 'VP8 '],
    ]);
    // every px as it is: the clear ground, the square and the px one step under opaque
    expect((decodeWebp(built.files.get('clear.webp')!) as Picture).data).toEqual(clear().data);
  }, SLOW_MS);

  it('says a picture that is not there by its id, and writes the other all the same', () => {
    const root = rootOf(GOOD);
    rmSync(join(root, CLEAR_AT));
    const built = build(root);
    expect(built.faults).toEqual([`${CLEAR_AT} is not there (clear)`]);
    expect([...built.files.keys()]).toEqual(['opaque.webp']);
  }, SLOW_MS);

  it('says a picture that is not the one the recipe names: the new sum is to be said in the recipe', () => {
    const root = rootOf(GOOD);
    writeFileSync(join(root, CLEAR_AT), OPAQUE_PNG);
    const built = build(root);
    expect(built.faults).toEqual([`${CLEAR_AT} is not the picture the recipe names for clear (sha256 differs): say the new sum in the recipe when the picture is made anew`]);
    expect([...built.files.keys()]).toEqual(['opaque.webp']);
  }, SLOW_MS);

  it('says every original that is not there, by the picture that names it, and writes no picture that lacks one', () => {
    const root = rootOf(GOOD);
    rmSync(join(root, FIRST));
    const built = build(root);
    expect(built.faults).toEqual([`${FIRST} is not there (clear, \`from\`)`, `${FIRST} is not there (opaque, \`from\`)`]);
    expect(built.files.size).toBe(0);
    const one = rootOf(GOOD);
    rmSync(join(one, SECOND));
    const other = build(one);
    expect(other.faults).toEqual([`${SECOND} is not there (opaque, \`from\`)`]);
    expect([...other.files.keys()]).toEqual(['clear.webp']);
  }, SLOW_MS);

  it('says a picture that is no PNG by the reader\'s word with the file\'s name', () => {
    const notPng = Buffer.from('this is no picture');
    const root = rootOf(recipeOf([with_(CLEAR, { sha256: sha(notPng) })]));
    writeFileSync(join(root, CLEAR_AT), notPng);
    const built = build(root);
    expect(built.faults).toEqual([`${CLEAR_AT} is not a PNG file`]);
    expect(built.files.size).toBe(0);
  });

  it('refuses a lossy file of a picture with a clear ground, counting every px that is not opaque, the one a step under too', () => {
    const built = build(rootOf(recipeOf([with_(CLEAR, { lossless: false, quality: QUALITY })])));
    expect(built.faults).toEqual([`clear: ${NOT_OPAQUE} px of ${CLEAR_AT} are not opaque; a lossy file is for an opaque picture alone (\`lossless\`: true keeps a clear ground)`]);
    expect(built.files.size).toBe(0);
  });

  it('writes an opaque picture lossless where the recipe says so, with no word of a quality on its row', () => {
    const built = build(rootOf(recipeOf([with_(OPAQUE, { lossless: true, quality: undefined })])));
    expect(built.faults).toEqual([]);
    expect('lossy' in built.json!.sheets[0]!).toBe(false);
    expect((decodeWebp(built.files.get('opaque.webp')!) as Picture).data).toEqual(opaque().data);
  }, SLOW_MS);
});

describe('the check of the pictures\' folder: a word for each thing that is not as the script wrote it', () => {
  const where = PICTURES.out;
  /** A root with the test's two written by the script itself; `change` is done to the folder's pack.json after. */
  const written = (change?: (json: Json) => void): { root: string; out: string; json: Json } => {
    const root = rootOf(GOOD);
    const out = join(root, PICTURES.out);
    const built = build(root);
    expect(built.faults).toEqual([]);
    writePictures(out, built);
    const json = JSON.parse(readFileSync(join(out, PICTURES.json), 'utf8')) as Json;
    if (change) { change(json); writeFileSync(join(out, PICTURES.json), JSON.stringify(json)); }
    return { root, out, json };
  };
  const check = (root: string, out: string): { faults: string[]; files: number; bytes: number } => checkPictures({ root, out }) as { faults: string[]; files: number; bytes: number };
  const trace = (id: string): string => `${where}: ${id} is in the recipe and pack.json does not trace ${id}.webp to its originals; run npm run art`;

  it('finds the folder the script wrote whole, and counts its files and their bytes', () => {
    const { root, out, json } = written();
    expect(check(root, out)).toEqual({ faults: [], files: 2, bytes: json.sheets.reduce((n, s) => n + s.bytes, 0) });
  }, SLOW_MS);

  it('says a folder with no pack.json, or one that cannot be read, and counts nothing', () => {
    const root = rootOf(GOOD);
    const out = join(root, PICTURES.out);
    const said = { faults: [`${where}/${PICTURES.json} is not there or cannot be read; run npm run art`], files: 0, bytes: 0 };
    expect(check(root, out)).toEqual(said);
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, PICTURES.json), '{ "packer": ');
    expect(check(root, out)).toEqual(said);
  });

  it.each([
    ['a pack.json of another packer', (j: Json) => { j.packer = 'pack'; }, [`${where}/${PICTURES.json} was not made by ${PICTURES.packer}; run npm run art`]],
    ['a pack.json that names no sum of the recipe', (j: Json) => { j.sources = {}; }, [`${where}: the recipe has changed since the files were made; run npm run art`]],
    ['a pack.json that holds another sum of a picture', (j: Json) => { j.pictures[CLEAR_AT] = sha('other'); }, [`${where}: the picture ${CLEAR_AT} is not the one pack.json holds; run npm run art`]],
    ['a pack.json that holds another sum of an original one picture names', (j: Json) => { j.originals[SECOND] = sha('other'); }, [`${where}: the original ${SECOND} is not the one pack.json holds (an original is never changed); run npm run art`]],
    ['a pack.json that names an original the recipe names no more', (j: Json) => { j.originals['references/made/gone.txt'] = sha('gone'); }, [`${where}: pack.json names the original references/made/gone.txt, which the recipe names no more; run npm run art`]],
    ['a pack.json that traces a picture to nothing', (j: Json) => { delete j.frames['clear/whole']; }, [trace('clear')]],
    ['a pack.json that traces a picture to other originals', (j: Json) => { j.frames['clear/whole']!.from = [SECOND]; }, [trace('clear')]],
    ['a pack.json that traces a picture to its originals in another order', (j: Json) => { j.frames['opaque/whole']!.from = [FIRST, SECOND]; }, [trace('opaque')]],
    ['a pack.json that traces a picture to another picture\'s file', (j: Json) => { j.frames['clear/whole']!.sheet = 1; }, [trace('clear')]],
    ['a pack.json that traces a picture to a row that is not there', (j: Json) => { j.frames['clear/whole']!.sheet = 2; }, [trace('clear')]],
    ['a row under another name', (j: Json) => { j.sheets[0]![PICTURES.nameField] = 'picture.other'; }, [`${where}/clear.webp: its row carries the name "picture.other", the recipe picture.clear; run npm run art`]],
    ['a row under no name', (j: Json) => { delete j.sheets[0]![PICTURES.nameField]; }, [`${where}/clear.webp: its row carries the name null, the recipe picture.clear; run npm run art`]],
    ['a pack.json that says another width of a file', (j: Json) => { j.sheets[0]!.width += 1; }, [`${where}/clear.webp is 9 by 7; pack.json says 10 by 7`]],
    ['a pack.json that says another height of a file', (j: Json) => { j.sheets[1]!.height += 1; }, [`${where}/opaque.webp is 20 by 12; pack.json says 20 by 13`]],
    ['a row without the word a picture is held by', (j: Json) => { delete j.sheets[1]![HOLD_FIELD]; }, [`${where}/opaque.webp: its row carries ${HOLD_FIELD} null, not "${MENUS}"; run npm run art`]],
  ] as [string, (j: Json) => void, string[]][])('says %s', (_, change, said) => {
    const { root, out } = written(change);
    expect(check(root, out).faults).toEqual(said);
  }, SLOW_MS);

  it('says a file that is not there, a file too many in the list, and a list that is no list', () => {
    const gone = written();
    rmSync(join(gone.out, 'opaque.webp'));
    const got = check(gone.root, gone.out);
    expect(got.faults).toEqual([`${where}/opaque.webp is not there`]);
    expect([got.files, got.bytes]).toEqual([1, gone.json.sheets[0]!.bytes]);

    const more = written((j) => { j.sheets.push({ ...j.sheets[0]!, file: 'extra.webp' }); });
    expect(check(more.root, more.out).faults).toEqual([
      `${where}: pack.json names 3 files, the recipe 2 pictures; run npm run art`,
      `${where}/extra.webp is not there`,
    ]);

    const none = written((j) => { (j as { sheets: unknown }).sheets = { clear: 1 }; });
    // the check walks the recipe in the recipe's own order
    expect(check(none.root, none.out).faults).toEqual([
      trace('opaque'),
      trace('clear'),
      `${where}: pack.json names 0 files, the recipe 2 pictures; run npm run art`,
      `${where}/clear.webp is not named by pack.json (the folder is written by the script alone)`,
      `${where}/opaque.webp is not named by pack.json (the folder is written by the script alone)`,
    ]);
  }, SLOW_MS);

  it('says a file that was changed, and one that is no WebP by its name beside its sum', () => {
    const { root, out, json } = written();
    writeFileSync(join(out, 'clear.webp'), readFileSync(join(out, 'opaque.webp')));
    writeFileSync(join(out, 'opaque.webp'), 'this is no picture, and it is longer than thirty letters');
    expect(json.sheets.map((s) => s.file)).toEqual(['clear.webp', 'opaque.webp']);
    expect(check(root, out).faults).toEqual([
      `${where}/clear.webp is not the file pack.json names (sha256 differs)`,
      `${where}/clear.webp is 20 by 12; pack.json says 9 by 7`,
      `${where}/opaque.webp is not the file pack.json names (sha256 differs)`,
      `${where}/opaque.webp is not a WebP file`,
    ]);
  }, SLOW_MS);

  it('says a picture that is gone: that it is not there, and that it is not the one pack.json holds', () => {
    const { root, out } = written();
    rmSync(join(root, CLEAR_AT));
    expect(check(root, out).faults).toEqual([`${CLEAR_AT} is not there`, `${where}: the picture ${CLEAR_AT} is not the one pack.json holds; run npm run art`]);
  }, SLOW_MS);

  it('says a picture that was made anew since: the new sum is to be said in the recipe', () => {
    const { root, out } = written();
    writeFileSync(join(root, CLEAR_AT), OPAQUE_PNG);
    expect(check(root, out).faults).toEqual([
      `${CLEAR_AT} is not the picture the recipe names (sha256 differs): it was made anew since the pack; say the new sum in the recipe and run npm run art`,
      `${where}: the picture ${CLEAR_AT} is not the one pack.json holds; run npm run art`,
    ]);
  }, SLOW_MS);

  it('says an original that is gone, and one that was changed', () => {
    const gone = written();
    rmSync(join(gone.root, SECOND));
    expect(check(gone.root, gone.out).faults).toEqual([`${SECOND} is not there`]);
    const changed = written();
    writeFileSync(join(changed.root, SECOND), 'another original');
    expect(check(changed.root, changed.out).faults).toEqual([`${where}: the original ${SECOND} is not the one pack.json holds (an original is never changed); run npm run art`]);
  }, SLOW_MS);

  it('says the recipe changed where a picture was taken out of it after, and what the folder holds too many', () => {
    const { root, out } = written();
    writeFileSync(join(root, PICTURES.recipe), JSON.stringify(recipeOf([CLEAR])));
    expect(check(root, out).faults).toEqual([
      `${where}: the recipe has changed since the files were made; run npm run art`,
      `${where}: pack.json names the original ${SECOND}, which the recipe names no more; run npm run art`,
      `${where}: pack.json names 2 files, the recipe 1 pictures; run npm run art`,
    ]);
  }, SLOW_MS);

  // THE CURE'S CLAUSE (red before it): with the files made and the recipe broken after, the check went on into
  // the broken recipe and ended in the machine's own word ("recipe.pictures is not iterable"), its faults unsaid.
  it('says the recipe\'s own faults, and throws none, where the recipe is broken after the files were made', () => {
    for (const recipe of [recipeOf(undefined), recipeOf({ clear: CLEAR }), recipeOf([with_(CLEAR, { from: undefined }), OPAQUE]), recipeOf([with_(CLEAR, { from: 7 }), OPAQUE]), {}, 'null']) {
      const { root, out } = written();
      writeFileSync(join(root, PICTURES.recipe), typeof recipe === 'string' ? recipe : JSON.stringify(recipe));
      let read: string[] = [];
      expect(() => { read = faultsOf(root); }, JSON.stringify(recipe)).not.toThrow();
      expect(read.length, JSON.stringify(recipe)).toBeGreaterThan(0);
      let got: { faults: string[]; files: number; bytes: number } | null = null;
      expect(() => { got = check(root, out); }, JSON.stringify(recipe)).not.toThrow();
      expect(got, JSON.stringify(recipe)).toEqual({ faults: read, files: 0, bytes: 0 });
    }
  }, SLOW_MS);

  it('writes the folder anew: a file of before that the script does not write is gone', () => {
    const { root, out } = written();
    mkdirSync(dirname(join(out, 'old', 'stray.webp')), { recursive: true });
    writeFileSync(join(out, 'old', 'stray.webp'), 'x');
    expect(check(root, out).faults).toEqual([`${where}/old is not named by pack.json (the folder is written by the script alone)`]);
    writePictures(out, build(root));
    expect(check(root, out).faults).toEqual([]);
  }, SLOW_MS);
});
