// The single pictures of the items (pipeline/art/items.mjs), held where their RECIPE, an ORIGINAL or the FOLDER
// is not what the script needs: every such case must end in a word that names the fault, by the item's id or
// the file's name, and never in a file cut wrong or a check that says all is well. tests/world/sheets/items.test.ts
// holds the game's own recipe, which is whole; here the recipe, its one original and the folder are made by the
// test in a scratch root, small enough that each answer is worked out by hand beside it.
// No number of the game is typed: the sizes, the quality and the long side are of the test's own recipe.
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ITEMS, buildItems, checkItems, isolate, readRecipe, webpSize, writeItems } from '../../../pipeline/art/items.mjs';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp, encodeWebp, encodeWebpAlpha, encodeWebpLossy } from '../../../pipeline/art/lib/webp.mjs';
import { ASKED, HOLD_FIELD } from '../../../src/app/doorways/picture-memory.mjs';

/** The limit of a clause that writes WebP files: python3 is started for each. A limit of the machine's time. */
const SLOW_MS = 120_000;

/** The test's own folder, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let WORK = '';
beforeAll(() => { WORK = mkdtempSync(join(tmpdir(), 'dusk-knight-items-words-')); });
afterAll(() => { if (WORK !== '') rmSync(WORK, { recursive: true, force: true }); });
const sha = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');

type Picture = { width: number; height: number; data: Uint8Array };
/**
 * The test's one original, 60 by 30 on a clear ground: a square of 10 by 10 at (5, 5) and a block of 20 by 24
 * at (35, 3), far enough apart that the rule never joins them.
 */
const original = (): Buffer => {
  const img = blank(60, 30) as Picture;
  const fill = (x0: number, y0: number, w: number, h: number, c: number[]): void => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) img.data.set(c, (y * img.width + x) * 4);
  };
  fill(5, 5, 10, 10, [200, 40, 40, 255]);
  fill(35, 3, 20, 24, [40, 40, 200, 255]);
  return encodePng(img) as Buffer;
};
const PNG = original();
const FILE = 'original/made.png';
const REL = `${ITEMS.part}/${FILE}`;

type Item = { id: unknown; original?: unknown; from?: unknown; sha256?: unknown; box?: unknown; join?: unknown; status?: unknown };
const item = (id: string, box: number[] | null, more: Partial<Item> = {}): Item => ({ id, original: FILE, from: 'made by this test', sha256: sha(PNG), box, ...(box ? { join: 1 } : {}), status: 'made by a test', ...more });
/** The long side of the test's recipe: the square's box is as long, the block's box and the whole picture longer. */
const LONG = 16;
const LEFT = item('left', [2, 2, 16, 16]);
const RIGHT = item('right', [32, 1, 26, 28]);
const WHOLE = item('whole', null);
const recipeOf = (items: unknown, more: Record<string, unknown> = {}): Record<string, unknown> => ({ part: 'items', status: 'made by a test', alpha_over: 8, max: { px: LONG }, quality: { webp: 60, method: 4 }, items, ...more });
const GOOD = recipeOf([RIGHT, WHOLE, LEFT]);

let made = 0;
/** A scratch root: the recipe as given (a text is written as it is; undefined writes none) and the original (null lays none). */
const rootOf = (recipe: unknown, png: Uint8Array | null = PNG): string => {
  const root = join(WORK, `root-${made += 1}`);
  mkdirSync(join(root, ITEMS.part, 'original'), { recursive: true });
  if (recipe !== undefined) writeFileSync(join(root, ITEMS.recipe), typeof recipe === 'string' ? recipe : JSON.stringify(recipe));
  if (png !== null) writeFileSync(join(root, ITEMS.part, FILE), png);
  return root;
};
const word = (t: string): string => `${ITEMS.recipe}: ${t}`;

describe('the items\' recipe held to its form: a word for each thing it lacks', () => {
  it('finds no fault in the test\'s own whole recipe', () => {
    const { recipe, faults } = readRecipe(rootOf(GOOD)) as { recipe: object | null; faults: string[] };
    expect(faults).toEqual([]);
    expect(recipe).toEqual(GOOD);
  });

  it('says so where the recipe is not there or cannot be read, and hands back none', () => {
    for (const text of [undefined, '{ "items": [', '']) {
      const got = readRecipe(rootOf(text)) as { recipe: object | null; faults: string[] };
      expect(got.recipe).toBeNull();
      expect(got.faults.length).toBe(1);
      expect(got.faults[0]).toMatch(new RegExp(`^${ITEMS.recipe.replaceAll('.', '\\.')}: \\S`));
    }
  });

  it.each([
    ['no items', { items: undefined }, '`items` names no item'],
    ['an empty list of items', { items: [] }, '`items` names no item'],
    ['items that are no list', { items: { left: LEFT } }, '`items` names no item'],
    ['no long side', { max: undefined }, '`max.px` is no whole number of px'],
    ['a long side of nothing', { max: { px: 0 } }, '`max.px` is no whole number of px'],
    ['a long side of a part of a px', { max: { px: 15.5 } }, '`max.px` is no whole number of px'],
    ['a long side as a word', { max: { px: '16' } }, '`max.px` is no whole number of px'],
    ['no quality', { quality: undefined }, '`quality.webp` is no whole number'],
    ['a quality of a part', { quality: { webp: 60.5, method: 4 } }, '`quality.webp` is no whole number'],
    ['no method', { quality: { webp: 60 } }, '`quality.method` is no whole number'],
    ['no alpha', { alpha_over: undefined }, '`alpha_over` is no whole number'],
    ['an alpha as a word', { alpha_over: '8' }, '`alpha_over` is no whole number'],
    ['no status', { status: undefined }, '`status` says nothing'],
    ['an empty status', { status: '' }, '`status` says nothing'],
    ['a status that is no word', { status: 7 }, '`status` says nothing'],
  ] as [string, Record<string, unknown>, string][])('%s', (_, change, said) => {
    const root = rootOf(recipeOf([LEFT], change));
    expect((readRecipe(root) as { faults: string[] }).faults).toContain(word(said));
    // and nothing is made of a recipe with a fault
    const built = buildItems(root) as { faults: string[]; json: object | null; files: Map<string, Buffer> };
    expect(built.json).toBeNull();
    expect(built.files.size).toBe(0);
    expect(built.faults).toContain(word(said));
  });

  it.each([
    ['an id with a capital', item('Left', null), 'an item\'s id is not small letters, digits and _ ("Left")'],
    ['an id with a space', item('le ft', null), 'an item\'s id is not small letters, digits and _ ("le ft")'],
    ['an id with a way out of the folder', item('../left', null), 'an item\'s id is not small letters, digits and _ ("../left")'],
    ['an empty id', item('', null), 'an item\'s id is not small letters, digits and _ ("")'],
    ['an id that is a number', { ...item('x', null), id: 7 }, 'an item\'s id is not small letters, digits and _ (7)'],
    ['no id', { ...item('x', null), id: undefined }, 'an item\'s id is not small letters, digits and _ (undefined)'],
    ['an original outside original/', item('left', null, { original: 'made.png' }), 'left: `original` is no file under original/'],
    ['no original', item('left', null, { original: undefined }), 'left: `original` is no file under original/'],
    ['no picture it came from', item('left', null, { from: '' }), 'left: `from` names no picture'],
    ['a picture it came from that is no word', item('left', null, { from: 7 }), 'left: `from` names no picture'],
    ['a sum too short', item('left', null, { sha256: sha(PNG).slice(1) }), 'left: `sha256` is no sum'],
    ['a sum one sign too long', item('left', null, { sha256: `${sha(PNG)}0` }), 'left: `sha256` is no sum'],
    ['a sum that is no word but a list of one', item('left', null, { sha256: [sha(PNG)] }), 'left: `sha256` is no sum'],
    ['a sum in capitals', item('left', null, { sha256: sha(PNG).toUpperCase() }), 'left: `sha256` is no sum'],
    ['no sum', item('left', null, { sha256: undefined }), 'left: `sha256` is no sum'],
    ['a box of three', item('left', [2, 2, 16]), 'left: `box` is neither null nor [x, y, w, h] in whole px'],
    ['a box that begins left of the picture', item('left', [-1, 2, 16, 16]), 'left: `box` is neither null nor [x, y, w, h] in whole px'],
    ['a box of parts of a px', item('left', [2, 2, 16.5, 16]), 'left: `box` is neither null nor [x, y, w, h] in whole px'],
    ['a box as a word', item('left', null, { box: 'all', join: 1 }), 'left: `box` is neither null nor [x, y, w, h] in whole px'],
    ['no box named at all', item('left', null, { box: undefined, join: 1 }), 'left: `box` is neither null nor [x, y, w, h] in whole px'],
    ['a box with no join', item('left', [2, 2, 16, 16], { join: undefined }), 'left: a box asks a `join` in whole px'],
    ['a box with a join of a part', item('left', [2, 2, 16, 16], { join: 1.5 }), 'left: a box asks a `join` in whole px'],
    ['no status', item('left', null, { status: undefined }), 'left: `status` says nothing'],
    ['a status that is no word', item('left', null, { status: 7 }), 'left: `status` says nothing'],
  ] as [string, Item, string][])('an item with %s', (_, bad, said) => {
    const { faults } = readRecipe(rootOf(recipeOf([bad, WHOLE]))) as { faults: string[] };
    expect(faults).toEqual([word(said)]);
  });

  it('says every fault of an item and of every item, an id that stands twice once, and of an item with no id nothing more', () => {
    const { faults } = readRecipe(rootOf(recipeOf([
      item('left', [2, 2, 16], { from: '', status: '' }),
      WHOLE,
      item('whole', null),
      { id: 'No', original: 7 },
    ]))) as { faults: string[] };
    expect(faults).toEqual([
      word('left: `from` names no picture'),
      word('left: `box` is neither null nor [x, y, w, h] in whole px'),
      word('left: `status` says nothing'),
      word('whole stands twice'),
      word('an item\'s id is not small letters, digits and _ ("No")'),
    ]);
  });

  it('asks no join of an item that is its whole original', () => {
    expect((readRecipe(rootOf(recipeOf([WHOLE]))) as { faults: string[] }).faults).toEqual([]);
    expect((readRecipe(rootOf(recipeOf([item('whole', null, { join: 'none' })]))) as { faults: string[] }).faults).toEqual([]);
  });

  // THE CURE'S CLAUSES (red before it): a recipe or an item that is no { } at all ended in the machine's own
  // word and its place in the script ("Cannot read properties of null"), not in a word of the recipe.
  it.each([['nothing', 'null'], ['a number', '7'], ['a word', '"items"'], ['a list', '[]']])('says a word, and throws none, where the recipe is %s', (_, text) => {
    const root = rootOf(text);
    let got: { recipe: object | null; faults: string[] } | null = null;
    expect(() => { got = readRecipe(root) as { recipe: object | null; faults: string[] }; }).not.toThrow();
    expect(got!.recipe).toBeNull();
    expect(got!.faults).toEqual([word('holds no recipe (a { } with its `items`)')]);
    expect((buildItems(root) as { faults: string[]; json: object | null }).json).toBeNull();
    expect((checkItems({ root, out: join(root, ITEMS.out) }) as { faults: string[] }).faults).toEqual(got!.faults);
  });

  it.each([['nothing', null, 'null'], ['a word', 'left', '"left"'], ['a number', 7, '7']] as [string, unknown, string][])('says a word, and throws none, where an item is %s', (_, bad, typed) => {
    const root = rootOf(recipeOf([bad, WHOLE]));
    let faults: string[] = [];
    expect(() => { faults = (readRecipe(root) as { faults: string[] }).faults; }).not.toThrow();
    expect(faults).toEqual([word(`an item is no { } of its own (${typed})`)]);
  });

  it.each([['a number', 5], ['a word', 'left']] as [string, unknown][])('says a word, and throws none, where the items are %s', (_, items) => {
    const root = rootOf(recipeOf(items));
    let faults: string[] = [];
    expect(() => { faults = (readRecipe(root) as { faults: string[] }).faults; }).not.toThrow();
    expect(faults).toEqual([word('`items` names no item')]);
  });

});

describe('the rule that cuts one item out of a picture of many: a piece is kept whole or not at all', () => {
  type Cut = { img: Picture; cleared: number; kept: number; pieces: number };
  const cut = (img: Picture, box: number[], grow: number, over: number): Cut => isolate(img, box, grow, over) as Cut;
  /** 12 by 6 on a clear ground: A, 2 by 2 at (1, 1), and B, 2 by 2 at (5, 1); two clear px lie between them. */
  const two = (): Picture => {
    const img = blank(12, 6) as Picture;
    for (const [x0, y0] of [[1, 1], [5, 1]]) for (let y = y0!; y < y0! + 2; y++) for (let x = x0!; x < x0! + 2; x++) img.data.set([90, 90, 90, 255], (y * 12 + x) * 4);
    return img;
  };
  const alphaAt = (img: Picture, x: number, y: number): number => img.data[(y * img.width + x) * 4 + 3]!;
  const painted = (img: Picture): number => { let n = 0; for (let i = 3; i < img.data.length; i += 4) if (img.data[i]! > 0) n += 1; return n; };
  const OVER = 8;

  it('keeps the piece the box holds whole, makes all else clear, and leaves the picture it was given as it was', () => {
    const img = two();
    const before = Uint8Array.from(img.data);
    const got = cut(img, [0, 0, 4, 4], 0, OVER);
    expect([got.kept, got.pieces, got.cleared]).toEqual([2 * 2, 1, 0]);
    expect([got.img.width, got.img.height]).toEqual([12, 6]);
    expect([alphaAt(got.img, 1, 1), alphaAt(got.img, 2, 2)]).toEqual([255, 255]);
    expect([alphaAt(got.img, 5, 1), alphaAt(got.img, 6, 2)]).toEqual([0, 0]);
    expect(painted(got.img)).toBe(2 * 2);
    expect(img.data).toEqual(before);
  });

  it('keeps both where the box holds both, and counts the pieces by the join', () => {
    expect((({ kept, pieces, cleared }) => [kept, pieces, cleared])(cut(two(), [0, 0, 8, 4], 0, OVER))).toEqual([2 * 2 * 2, 2, 0]);
    // grown by one px each, A and B meet between them: one piece
    expect((({ kept, pieces, cleared }) => [kept, pieces, cleared])(cut(two(), [0, 0, 8, 4], 1, OVER))).toEqual([2 * 2 * 2, 1, 0]);
  });

  it('keeps nothing of a piece the join ties to paint outside the box, and says how much of it lay inside', () => {
    const got = cut(two(), [0, 0, 4, 4], 1, OVER);
    expect([got.kept, got.pieces, got.cleared]).toEqual([0, 0, 2 * 2]);
    expect(painted(got.img)).toBe(0);
  });

  it.each([
    ['is the piece\'s own', [1, 1, 2, 2], 2 * 2, 0],
    ['ends one px before the piece\'s right side', [1, 1, 1, 2], 0, 2],
    ['begins one px after the piece\'s left side', [2, 1, 2, 2], 0, 2],
    ['ends one px over the piece\'s foot', [1, 1, 2, 1], 0, 2],
    ['begins one px under the piece\'s head', [1, 2, 2, 2], 0, 2],
  ] as [string, number[], number, number][])('a box that %s', (_, box, kept, cleared) => {
    const got = cut(two(), box, 0, OVER);
    expect([got.kept, got.cleared]).toEqual([kept, cleared]);
    expect(painted(got.img)).toBe(kept);
  });

  it('counts as paint only what is over the recipe\'s line: a px on the line ties no piece to the outside, a px over it does', () => {
    const on = two(); on.data.set([90, 90, 90, OVER], (1 * 12 + 3) * 4);
    const gotOn = cut(on, [0, 0, 3, 4], 0, OVER);
    expect([gotOn.kept, gotOn.pieces, gotOn.cleared]).toEqual([2 * 2, 1, 0]);
    // the px on the line is of no piece: made clear with all else
    expect(alphaAt(gotOn.img, 3, 1)).toBe(0);
    const over = two(); over.data.set([90, 90, 90, OVER + 1], (1 * 12 + 3) * 4);
    const gotOver = cut(over, [0, 0, 3, 4], 0, OVER);
    expect([gotOver.kept, gotOver.pieces, gotOver.cleared]).toEqual([0, 0, 2 * 2]);
  });

  /** Single px of paint on a clear ground, each a piece of its own until a join ties it to another. */
  const dots = (w: number, h: number, at: number[][]): Picture => {
    const img = blank(w, h) as Picture;
    for (const [x, y] of at) img.data.set([90, 90, 90, 255], (y! * w + x!) * 4);
    return img;
  };
  const said = (got: Cut): number[] => [got.kept, got.pieces, got.cleared];
  const [W, H] = [12, 8];
  const ALL = [0, 0, W, H];
  /** The same picture turned half round: what was the left side's is the right side's, what was above is under. */
  const turned = (at: number[][]): number[][] => at.map(([x, y]) => [W - 1 - x!, H - 1 - y!]);

  it('grows the paint up and down as it does to the sides: two px of one column, two clear px between them, are one piece at a join of one px', () => {
    const column = [[1, 1], [1, 4]];
    expect(said(cut(dots(W, H, column), ALL, 0, OVER))).toEqual([2, 2, 0]);
    expect(said(cut(dots(W, H, column), ALL, 1, OVER))).toEqual([2, 1, 0]);
  });

  it('parts the paint by its sides, whichever way a piece runs: back to the left under its first px, and up again at its far end', () => {
    // a hook: down from its first px, then to the left
    expect(said(cut(dots(W, H, [[2, 0], [2, 1], [1, 1]]), ALL, 0, OVER))).toEqual([3, 1, 0]);
    // a cup: down, along, and up again to a px that lies before the cup's floor in the picture's order
    expect(said(cut(dots(W, H, [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0]]), ALL, 0, OVER))).toEqual([5, 1, 0]);
  });

  it('holds the last px of a row and the first px of the next for no neighbours, in the parting', () => {
    // one px at the end of a row, one at the start of the next: two pieces
    const pair = [[W - 1, 1], [0, 2]];
    expect(said(cut(dots(W, H, pair), ALL, 0, OVER))).toEqual([2, 2, 0]);
    // a piece down the first column, reached from above, and a px at the end of the row over its foot
    const beside = [[0, 0], [0, 1], [0, 2], [W - 1, 1]];
    expect(said(cut(dots(W, H, beside), ALL, 0, OVER))).toEqual([4, 2, 0]);
    expect(said(cut(dots(W, H, turned(pair)), ALL, 0, OVER))).toEqual([2, 2, 0]);
    expect(said(cut(dots(W, H, turned(beside)), ALL, 0, OVER))).toEqual([4, 2, 0]);
  });

  it('holds them for no neighbours in the join either: paint at a row\'s end grows nothing at the start of the next, so it ties no two pieces there', () => {
    // P at the end of a row; R and Q near the start of rows under it, a corner apart once each is grown by two
    // px, so that no side joins them. A px grown from P across the picture's edge would lie between the two and
    // tie them.
    const three = [[W - 1, 1], [3, 2], [0, 5]];
    expect(said(cut(dots(W, H, three), ALL, 2, OVER))).toEqual([3, 3, 0]);
    // the box that holds Q alone keeps Q: nothing ties it to R outside
    expect(said(cut(dots(W, H, three), [0, 4, 3, 3], 2, OVER))).toEqual([1, 1, 0]);
    expect(said(cut(dots(W, H, turned(three)), ALL, 2, OVER))).toEqual([3, 3, 0]);
    expect(said(cut(dots(W, H, turned(three)), [W - 3, 1, 3, 3], 2, OVER))).toEqual([1, 1, 0]);
  });

  it('measures a piece by its paint, not by the join grown round it: the box that is the piece\'s own keeps it at a join of one px', () => {
    const one = dots(W, H, [[1, 1], [2, 1], [1, 2], [2, 2]]);
    expect(said(cut(one, [1, 1, 2, 2], 1, OVER))).toEqual([2 * 2, 1, 0]);
  });
});

type Sheet = { file: string; width: number; height: number; bytes: number; sha256: string } & Record<string, unknown>;
type Json = { packer: string; status: string; maxPx: number; sources: Record<string, string>; originals: Record<string, string>; sheets: Sheet[]; frames: Record<string, { sheet: number; from: string[] }>; memoryBytes: number };
type Built = { faults: string[]; json: Json | null; files: Map<string, Buffer>; facts: { id: string; file: string; width: number; height: number; bytes: number; cut: [number, number]; scaled: boolean; cleared: number; pieces: number }[] };
const build = (root: string): Built => buildItems(root) as Built;

describe('the items cut: a word where an original or a box is not what the recipe says', () => {
  it('cuts the test\'s three: by their ids in order whatever the recipe\'s, each a file of its id, the long side held, never scaled up', () => {
    const built = build(rootOf(GOOD));
    expect(built.faults).toEqual([]);
    expect(built.facts.map((f) => [f.id, f.file, f.cut, f.scaled, f.width, f.height, f.pieces, f.cleared])).toEqual([
      // the square's box is as long as the long side: as cut
      ['left', 'left.webp', [16, 16], false, 16, 16, 1, 0],
      // 26 by 28: the longer side to the long side, the other by the same share (26 * 16 / 28 is 14.86)
      ['right', 'right.webp', [26, 28], true, 15, LONG, 1, 0],
      // the whole original, 60 by 30: half the long side high
      ['whole', 'whole.webp', [60, 30], true, LONG, 8, 0, 0],
    ]);
    const json = built.json!;
    expect(json.packer).toBe(ITEMS.packer);
    expect(json.status).toBe('made by a test');
    expect(json.originals).toEqual({ [REL]: sha(PNG) });
    expect(json.sheets.map((s) => s.file)).toEqual(['left.webp', 'right.webp', 'whole.webp']);
    expect(json.memoryBytes).toBe((16 * 16 + 15 * LONG + LONG * 8) * 4);
    // what the pack's printed line reads (pipeline/art/pack.mjs): the recipe's long side, and of each fact the bytes of its file
    expect(json.maxPx).toBe(LONG);
    expect(built.facts.map((f) => f.bytes)).toEqual(built.facts.map((f) => built.files.get(f.file)!.length));
    for (const [i, s] of json.sheets.entries()) {
      const bytes = built.files.get(s.file)!;
      expect([s.bytes, s.sha256, s[HOLD_FIELD]]).toEqual([bytes.length, sha(bytes), ASKED]);
      expect(webpSize(bytes, s.file)).toEqual([s.width, s.height]);
      expect(json.frames[`${s.file.replace('.webp', '')}/whole`]).toEqual({ sheet: i, from: [REL] });
    }
    // the square alone on its file: the block's paint is nowhere on it
    const left = decodeWebp(built.files.get('left.webp')!) as Picture;
    let red = 0, other = 0;
    for (let i = 0; i < left.data.length; i += 4) { if (left.data[i + 3]! > 0) { if (left.data[i]! > left.data[i + 2]!) red += 1; else other += 1; } }
    expect([red, other]).toEqual([10 * 10, 0]);
  }, SLOW_MS);

  it('says an original that is not there once, by the first item that asks for it, and cuts none of it', () => {
    const built = build(rootOf(GOOD, null));
    expect(built.faults).toEqual([`${REL} is not there (left)`]);
    expect(built.files.size).toBe(0);
  });

  it('says an original that is no PNG once, by the reader\'s word with the file\'s name', () => {
    const notPng = Buffer.from('this is no picture');
    const built = build(rootOf(recipeOf([item('left', [2, 2, 16, 16], { sha256: sha(notPng) }), item('whole', null, { sha256: sha(notPng) })]), notPng));
    expect(built.faults).toEqual([`${REL} is not a PNG file`]);
    expect(built.files.size).toBe(0);
  });

  it('says of every item whose original is not the picture the recipe names that an original is never changed', () => {
    const other = Buffer.concat([PNG, Buffer.from([0])]);
    const built = build(rootOf(GOOD, other));
    expect(built.faults).toEqual(['left', 'right', 'whole'].map((id) => `${REL} is not the picture the recipe names for ${id} (sha256 differs): an original is never changed`));
    expect(built.files.size).toBe(0);
  });

  it.each([
    ['reaches over the right side', [50, 2, 16, 16]],
    ['reaches under the foot', [2, 20, 16, 16]],
    ['begins beside the picture', [60, 2, 4, 4]],
    ['is nothing wide', [2, 2, 0, 16]],
    ['is nothing high', [2, 2, 16, 0]],
    // the edge itself: the same boxes as the clause below takes, one px longer
    ['ends one px past the right side', [32, 1, 29, 29]],
    ['ends one px under the foot', [32, 1, 28, 30]],
  ] as [string, number[]][])('says a box that %s, with the picture\'s size, and cuts the other items all the same', (_, box) => {
    const built = build(rootOf(recipeOf([item('left', box), WHOLE])));
    expect(built.faults).toEqual([`left: the box ${JSON.stringify(box)} lies outside ${REL} (60 by 30)`]);
    expect([...built.files.keys()]).toEqual(['whole.webp']);
  }, SLOW_MS);

  it('takes a box that ends on the picture\'s last px', () => {
    const built = build(rootOf(recipeOf([item('right', [32, 1, 28, 29])])));
    expect(built.faults).toEqual([]);
    expect(built.facts[0]!.cut).toEqual([28, 29]);
  }, SLOW_MS);

  it('keeps the piece a box holds whole and clears the part of another the box cuts through, and says how much', () => {
    // the box holds the square whole and of the block the columns 35 to 41 in the rows 3 to 17: 7 by 15 px made clear
    const built = build(rootOf(recipeOf([item('left', [2, 2, 40, 16])])));
    expect(built.faults).toEqual([]);
    // 40 by 16 to the long side: 16 * 16 / 40 is 6.4
    expect(built.facts.map((f) => [f.id, f.cut, f.scaled, f.width, f.height, f.pieces, f.cleared])).toEqual([['left', [40, 16], true, LONG, 6, 1, 7 * 15]]);
    const left = decodeWebp(built.files.get('left.webp')!) as Picture;
    let red = 0, other = 0;
    for (let i = 0; i < left.data.length; i += 4) { if (left.data[i + 3]! > 0) { if (left.data[i]! > left.data[i + 2]!) red += 1; else other += 1; } }
    expect(red).toBeGreaterThan(0);
    expect(other).toBe(0);
  }, SLOW_MS);

  it('says a box that cuts through its paint, or holds none: the rule keeps no piece in part', () => {
    const through = [2, 2, 8, 8];
    const empty = [18, 2, 10, 10];
    const built = build(rootOf(recipeOf([item('left', through), item('right', empty), WHOLE])));
    expect(built.faults).toEqual([
      `left: the rule keeps no paint in the box ${JSON.stringify(through)} of ${REL} (its paint is joined to paint outside the box)`,
      `right: the rule keeps no paint in the box ${JSON.stringify(empty)} of ${REL} (its paint is joined to paint outside the box)`,
    ]);
    expect([...built.files.keys()]).toEqual(['whole.webp']);
  }, SLOW_MS);

  it('scales a cut that is one px over the long side, and rounds the shorter side to the nearer px, up as well as down', () => {
    // 17 by 16 holds the square whole: one px over the long side, so scaled; 16 * 16 / 17 is 15.06
    // 28 by 17 holds the square whole: 17 * 16 / 28 is 9.71, and the nearer px is the one above
    const built = build(rootOf(recipeOf([item('left', [2, 2, LONG + 1, LONG]), item('right', [2, 2, 28, 17])])));
    expect(built.faults).toEqual([]);
    expect(built.facts.map((f) => [f.id, f.cut, f.scaled, f.width, f.height])).toEqual([
      ['left', [LONG + 1, LONG], true, LONG, 15],
      ['right', [28, 17], true, LONG, 10],
    ]);
  }, SLOW_MS);

  it('grows the paint by the item\'s own join: a join that reaches the block ties the square to paint outside its box', () => {
    // 20 clear px lie between the square (to x 14) and the block (from x 35): grown by 9 px each they stay 2 px apart,
    // grown by 10 they meet by a side, and the piece they make has paint outside the box
    const box = [2, 2, 16, 16];
    const built = build(rootOf(recipeOf([item('left', box, { join: 9 }), item('right', box, { join: 10 })])));
    expect(built.faults).toEqual([`right: the rule keeps no paint in the box ${JSON.stringify(box)} of ${REL} (its paint is joined to paint outside the box)`]);
    expect([...built.files.keys()]).toEqual(['left.webp']);
  }, SLOW_MS);

  it('reads as paint only what is over the recipe\'s alpha: a faint line at that alpha ties nothing, and with one alpha less in the recipe it ties the icon to its neighbour', () => {
    const over = GOOD.alpha_over as number;
    // 40 by 12: an icon of 6 by 6 at (2, 3), a neighbour of 8 by 8 at (30, 2), and from the one to the other in
    // the row 5 a line of the recipe's alpha
    const img = blank(40, 12) as Picture;
    const fill = (x0: number, y0: number, w: number, h: number, c: number[]): void => {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) img.data.set(c, (y * img.width + x) * 4);
    };
    fill(2, 3, 6, 6, [200, 40, 40, 255]);
    fill(8, 5, 22, 1, [200, 40, 40, over]);
    fill(30, 2, 8, 8, [40, 40, 200, 255]);
    const png = encodePng(img) as Buffer;
    const box = [0, 0, 12, 12];
    const cutAt = (alpha_over: number): Built => build(rootOf(recipeOf([item('left', box, { sha256: sha(png) })], { alpha_over }), png));
    const at = cutAt(over);
    expect(at.faults).toEqual([]);
    expect(at.facts.map((f) => [f.id, f.cut, f.scaled, f.pieces, f.cleared])).toEqual([['left', [12, 12], false, 1, 0]]);
    expect(cutAt(over - 1).faults).toEqual([`left: the rule keeps no paint in the box ${JSON.stringify(box)} of ${REL} (its paint is joined to paint outside the box)`]);
  }, SLOW_MS);

  it('writes a file by the recipe\'s own quality and method: with another of either the bytes are others', () => {
    // a picture of many colours, whole (no box), as long as a long side of this clause's own and so never scaled:
    // its file is the writer's own of these very px, at the quality and the method the recipe names
    // (assets-src/items/RECIPE.md l.25; the writer is pipeline/art/lib/webp.mjs l.93, `encodeWebpAlpha`).
    // PICK: a picture of 24 by 16 px under a long side of 24, this clause's own and no figure of the game.
    // MEASURED Dec 13, 2026, 7:48 AM MT, by the pack's own writer on these very px: at 24 by 16 the file one
    // quality under the test's is another file; at 16 by 16 (the test's long side), at 32 by 32 and at 48 by 48 it
    // is the SAME file, and a script that wrote one quality under would pass unseen. Undo: the test's long side
    // again, and the quality asked far under or not at all.
    const [wide, high] = [24, 16];
    const img = blank(wide, high) as Picture;
    for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) img.data.set([(x * 53 + y * 17) % 256, (x * 11 + y * 71) % 256, (x * y * 7) % 256, 255 - ((x * y) % 100)], (y * wide + x) * 4);
    const png = encodePng(img) as Buffer;
    const { webp, method } = GOOD.quality as { webp: number; method: number };
    const sums = ([[webp, method], [webp - 1, method], [webp, 0]] as [number, number][]).map(([q, m]) => {
      const built = build(rootOf(recipeOf([item('whole', null, { sha256: sha(png) })], { max: { px: wide }, quality: { webp: q, method: m } }), png));
      expect(built.faults).toEqual([]);
      const made = sha(built.files.get('whole.webp')!);
      expect(made, `quality ${q}, method ${m}`).toBe(sha(encodeWebpAlpha(img, q, m) as Buffer));
      return made;
    });
    // the three are three: a file written at another quality, or by another method, is another file. Should the
    // writer one day not tell them apart on this picture, this line says so and the clause is never blind
    expect(new Set(sums).size).toBe(sums.length);
  }, SLOW_MS);
});

describe('the check of the items\' folder: a word for each thing that is not as the script wrote it', () => {
  const where = ITEMS.out;
  /** A root with the test's three written by the script itself; `change` is done to the folder's pack.json after. */
  const written = (change?: (json: Json) => void): { root: string; out: string; json: Json } => {
    const root = rootOf(GOOD);
    const out = join(root, ITEMS.out);
    const built = build(root);
    expect(built.faults).toEqual([]);
    writeItems(out, built);
    const json = JSON.parse(readFileSync(join(out, ITEMS.json), 'utf8')) as Json;
    if (change) { change(json); writeFileSync(join(out, ITEMS.json), JSON.stringify(json)); }
    return { root, out, json };
  };
  const check = (root: string, out: string): { faults: string[]; files: number; bytes: number } => checkItems({ root, out }) as { faults: string[]; files: number; bytes: number };

  it('finds the folder the script wrote whole, and counts its files and their bytes', () => {
    const { root, out, json } = written();
    expect(check(root, out)).toEqual({ faults: [], files: 3, bytes: json.sheets.reduce((n, s) => n + s.bytes, 0) });
  }, SLOW_MS);

  it('says a folder with no pack.json, or one that cannot be read, and counts nothing', () => {
    const root = rootOf(GOOD);
    const out = join(root, ITEMS.out);
    const said = { faults: [`${where}/${ITEMS.json} is not there or cannot be read; run npm run art`], files: 0, bytes: 0 };
    expect(check(root, out)).toEqual(said);
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, ITEMS.json), '{ "packer": ');
    expect(check(root, out)).toEqual(said);
  });

  it.each([
    ['a pack.json of another packer', (j: Json) => { j.packer = 'pack'; }, [`${where}/${ITEMS.json} was not made by ${ITEMS.packer}; run npm run art`]],
    ['a pack.json of another status', (j: Json) => { j.status = 'approved'; }, [`${where}/${ITEMS.json} does not say the recipe's status (made by a test); run npm run art`]],
    ['a pack.json that names no sum of the recipe', (j: Json) => { j.sources = {}; }, [`${where}: the recipe has changed since the files were made; run npm run art`]],
    ['a pack.json that holds another sum of the original', (j: Json) => { j.originals[REL] = sha('other'); }, [`${where}: the original ${REL} is not the one pack.json holds; run npm run art`]],
    ['a pack.json that names an original the recipe names no more', (j: Json) => { j.originals[`${ITEMS.part}/original/gone.png`] = sha('gone'); }, [`${where}: pack.json names the original ${ITEMS.part}/original/gone.png, which the recipe names no more; run npm run art`]],
    ['a pack.json that traces an item to no original', (j: Json) => { delete j.frames['left/whole']; }, [`${where}: left is in the recipe and pack.json does not trace left.webp to its original; run npm run art`]],
    ['a pack.json that traces an item to another original', (j: Json) => { j.frames['left/whole']!.from = [`${ITEMS.part}/original/other.png`]; }, [`${where}: left is in the recipe and pack.json does not trace left.webp to its original; run npm run art`]],
    ['a pack.json that traces an item to another item\'s file', (j: Json) => { j.frames['left/whole']!.sheet = 1; }, [`${where}: left is in the recipe and pack.json does not trace left.webp to its original; run npm run art`]],
    ['a pack.json that says another size of a file', (j: Json) => { j.sheets[0]!.width += 1; }, [`${where}/left.webp is 16 by 16; pack.json says 17 by 16`]],
    ['a pack.json that says another height of a file', (j: Json) => { j.sheets[0]!.height += 1; }, [`${where}/left.webp is 16 by 16; pack.json says 16 by 17`]],
    ['a row without the word a picture is held by', (j: Json) => { delete j.sheets[1]![HOLD_FIELD]; }, [`${where}/right.webp: its row carries ${HOLD_FIELD} null, not "${ASKED}"; run npm run art`]],
  ] as [string, (j: Json) => void, string[]][])('says %s', (_, change, said) => {
    const { root, out } = written(change);
    expect(check(root, out).faults).toEqual(said);
  }, SLOW_MS);

  it('says a file that is not there, a file too many in the list, and a list that is no list', () => {
    const gone = written();
    rmSync(join(gone.out, 'right.webp'));
    const got = check(gone.root, gone.out);
    expect(got.faults).toEqual([`${where}/right.webp is not there`]);
    expect(got.files).toBe(2);

    const more = written((j) => { j.sheets.push({ ...j.sheets[0]!, file: 'extra.webp' }); });
    expect(check(more.root, more.out).faults).toEqual([
      `${where}: pack.json names 4 files, the recipe 3 items; run npm run art`,
      `${where}/extra.webp is not there`,
    ]);

    const none = written((j) => { (j as { sheets: unknown }).sheets = { left: 1 }; });
    const faults = check(none.root, none.out).faults;
    expect(faults).toContain(`${where}: pack.json names 0 files, the recipe 3 items; run npm run art`);
    for (const id of ['left', 'right', 'whole']) {
      expect(faults).toContain(`${where}: ${id} is in the recipe and pack.json does not trace ${id}.webp to its original; run npm run art`);
      expect(faults).toContain(`${where}/${id}.webp is not named by pack.json (the folder is written by the script alone)`);
    }
  }, SLOW_MS);

  it('says a file that is no WebP by its name, beside its sum', () => {
    const { root, out } = written();
    writeFileSync(join(out, 'whole.webp'), 'this is no picture, and it is longer than thirty letters');
    expect(check(root, out).faults).toEqual([`${where}/whole.webp is not the file pack.json names (sha256 differs)`, `${where}/whole.webp is not a WebP file`]);
  }, SLOW_MS);

  it('says an original that is gone: that it is not there, and that it is not the one pack.json holds', () => {
    const { root, out } = written();
    rmSync(join(root, ITEMS.part, FILE));
    expect(check(root, out).faults).toEqual([`${REL} is not there`, `${where}: the original ${REL} is not the one pack.json holds; run npm run art`]);
  }, SLOW_MS);

  it('says an original that was changed after: that an original is never changed, and that it is not the one pack.json holds', () => {
    const { root, out } = written();
    writeFileSync(join(root, ITEMS.part, FILE), Buffer.concat([PNG, Buffer.from([0])]));
    expect(check(root, out).faults).toEqual([
      `${REL} is not the picture the recipe names (sha256 differs): an original is never changed`,
      `${where}: the original ${REL} is not the one pack.json holds; run npm run art`,
    ]);
  }, SLOW_MS);

  it('says a file longer than the recipe\'s long side, when the recipe\'s side is made shorter after', () => {
    const { root, out } = written();
    writeFileSync(join(root, ITEMS.recipe), JSON.stringify(recipeOf([RIGHT, WHOLE, LEFT], { max: { px: 15 } })));
    expect(check(root, out).faults).toEqual([
      `${where}: the recipe has changed since the files were made; run npm run art`,
      `${where}/left.webp is 16 by 16, over the recipe's 15 px`,
      `${where}/right.webp is 15 by 16, over the recipe's 15 px`,
      `${where}/whole.webp is 16 by 8, over the recipe's 15 px`,
    ]);
  }, SLOW_MS);

  // THE CURE'S CLAUSE (red before it): with the files made and the recipe broken after, the check went on into
  // the broken recipe and ended in the machine's own word ("recipe.items is not iterable"), its faults unsaid.
  it('says the recipe\'s own faults, and throws none, where the recipe is broken after the files were made', () => {
    for (const recipe of [recipeOf(undefined), recipeOf({ left: LEFT }), recipeOf([LEFT], { max: undefined }), {}, 'null']) {
      const { root, out } = written();
      writeFileSync(join(root, ITEMS.recipe), typeof recipe === 'string' ? recipe : JSON.stringify(recipe));
      let read: string[] = [];
      expect(() => { read = (readRecipe(root) as { faults: string[] }).faults; }, JSON.stringify(recipe)).not.toThrow();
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
    writeItems(out, build(root));
    expect(check(root, out).faults).toEqual([]);
  }, SLOW_MS);
});

describe('a WebP file\'s size by its own header, for each kind the writers make', () => {
  const picture = (w: number, h: number): Picture => {
    const img = blank(w, h) as Picture;
    for (let i = 0; i < w * h; i++) img.data.set([(i * 53) % 256, (i * 29) % 256, (i * 11) % 256, 255 - (i % 200)], i * 4);
    return img;
  };
  const kindOf = (bytes: Buffer): string => bytes.toString('latin1', 12, 16);

  // a size of one byte and a size of more than one byte a side
  it.each([[37, 21], [300, 7], [5, 600]])('reads %i by %i of the lossless, the lossy with alpha and the lossy opaque file', (w, h) => {
    const img = picture(w, h);
    const lossless = encodeWebp(img) as Buffer;
    const alpha = encodeWebpAlpha(img, 60, 4) as Buffer;
    const opaque = encodeWebpLossy(img, 60) as Buffer;
    expect([kindOf(lossless), kindOf(alpha), kindOf(opaque)]).toEqual(['VP8L', 'VP8X', 'VP8 ']);
    for (const bytes of [lossless, alpha, opaque]) expect(webpSize(bytes, 'made.webp')).toEqual([w, h]);
    // the opaque kind keeps two bits of a scale over each side's fourteen: they are no part of the size
    const wide = Buffer.from(opaque); wide[27] = wide[27]! | 0xc0;
    const high = Buffer.from(opaque); high[29] = high[29]! | 0xc0;
    expect(webpSize(wide, 'made.webp')).toEqual([w, h]);
    expect(webpSize(high, 'made.webp')).toEqual([w, h]);
  }, SLOW_MS);

  it('refuses a file that is too short, that is no RIFF, that is no WebP, by its name', () => {
    const good = encodeWebp(picture(8, 8)) as Buffer;
    expect(good.length).toBeGreaterThanOrEqual(30);
    const riff = Buffer.from(good); riff.write('RIFX', 0, 'latin1');
    const wave = Buffer.from(good); wave.write('WAVE', 8, 'latin1');
    for (const bytes of [good.subarray(0, 29), riff, wave, Buffer.alloc(0)]) expect(() => webpSize(bytes, 'made.webp')).toThrow(new Error('made.webp is not a WebP file'));
  }, SLOW_MS);

  it('refuses a WebP of a kind it does not read, naming the kind', () => {
    const other = Buffer.from(encodeWebp(picture(8, 8)) as Buffer);
    other.write('ANIM', 12, 'latin1');
    expect(() => webpSize(other, 'made.webp')).toThrow(new Error('made.webp: a WebP of a kind this check does not read (ANIM)'));
  }, SLOW_MS);
});
