// The menus' pictures (pipeline/art/pictures.mjs): A PICTURE WITH A CLEAR GROUND WRITTEN AS THE ITEMS ARE, a
// lossy file whose alpha is kept whole, asked by a row that names the writer's `method` beside its `quality`
// (the lead's wsb224 of Dec 12, 2026, 7:39 PM MT, of the Bestiary's pictures: "As the items are written.";
// pipeline/art/lib/webp.mjs, `encodeWebpAlpha`: "For a single picture a screen places").
// Held here in a scratch root, with the test's own small picture: the row is written so and says so, every
// alpha of the file is the one given, a row without the word keeps its old answer, and the word on a row it
// does not belong to is a fault named by the picture's id.
// No number of the game is typed: the sizes, the quality and the method are of the test's own recipe.
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';
import { decodeWebp, encodeWebp, encodeWebpAlpha, encodeWebpLossy } from '../../../pipeline/art/lib/webp.mjs';
import { PICTURES, buildPictures, readRecipe } from '../../../pipeline/art/pictures.mjs';
import { HOLD_FIELD, MENUS } from '../../../src/app/doorways/picture-memory.mjs';

/** The limit of a clause that writes WebP files: python3 is started for each. A limit of the machine's time. */
const SLOW_MS = 120_000;

/** The test's own folder, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let WORK = '';
beforeAll(() => { WORK = mkdtempSync(join(tmpdir(), 'dusk-knight-pictures-clear-')); });
afterAll(() => { if (WORK !== '') rmSync(WORK, { recursive: true, force: true }); });
const sha = (bytes: Uint8Array | string): string => createHash('sha256').update(bytes).digest('hex');

type Picture = { width: number; height: number; data: Uint8Array };
const W = 24, H = 16;
/** The test's picture on a clear ground: an opaque block in its middle, a column of half clear px beside it. */
const clear = (): Picture => {
  const img = blank(W, H) as Picture;
  for (let y = 4; y < 12; y++) for (let x = 6; x < 16; x++) img.data.set([180, 60 + x, 40 + y, 255], (y * W + x) * 4);
  for (let y = 4; y < 12; y++) img.data.set([180, 80, 60, 128], (y * W + 16) * 4);
  return img;
};
/** The test's opaque picture for the opaque writer's quality: every px opaque, its colour moving with x and y. */
const grained = (): Picture => {
  const img = blank(W, H) as Picture;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) img.data.set([(x * 37 + y * 11) % 256, (x * 5 + y * 29) % 256, (x * y * 3) % 256, 255], (y * W + x) * 4);
  return img;
};
const PNG = encodePng(clear()) as Buffer;
const AT = `${PICTURES.part}/made/clear.png`;
const ORIGINAL = 'references/made/first.txt';
const QUALITY = 70;
const METHOD = 4;
/** One step over the writer's highest method (pipeline/art/lib/webp.mjs: "the writer's method (0 to 6"). */
const NO_METHOD = 7;
/** Another quality and another method of the test's own, to tell that the row's two words reach the writer. */
const OTHER_QUALITY = QUALITY - 1;
const OTHER_METHOD = 0;
const ROW = { id: 'clear', name: 'picture.clear', picture: AT, sha256: sha(PNG), from: [ORIGINAL], lossless: false, quality: QUALITY, method: METHOD, status: 'made by a test' };

let made = 0;
const rootOf = (row: Record<string, unknown>, png: Buffer = PNG): string => {
  const root = join(WORK, `root-${made += 1}`);
  const lay = (path: string, bytes: Uint8Array | string): void => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), bytes); };
  lay(PICTURES.recipe, JSON.stringify({ part: 'pictures', pictures: [row] }));
  lay(AT, png);
  lay(ORIGINAL, 'the first original');
  return root;
};
type Built = { faults: string[]; json: { sheets: Record<string, unknown>[]; memoryBytes: number } | null; files: Map<string, Buffer> };
const faultsOf = (root: string): string[] => (readRecipe(root) as { faults: string[] }).faults;
const METHOD_WORD = `${PICTURES.recipe}: clear: \`method\` is the writer's, a whole number from 0 to ${NO_METHOD - 1}, of a lossy file with a clear ground alone`;

describe('a picture with a clear ground, written lossy with its alpha kept whole', () => {
  it('a lossy row that names the method is written, and every alpha of its file is the one given', () => {
    const built = buildPictures(rootOf(ROW)) as Built;
    expect(built.faults).toEqual([]);
    const file = built.files.get('clear.webp')!;
    const back = decodeWebp(file) as Picture;
    expect([back.width, back.height]).toEqual([W, H]);
    const given = clear();
    const alphaOf = (img: Picture): number[] => Array.from({ length: W * H }, (_, i) => img.data[i * 4 + 3]);
    expect(alphaOf(back)).toEqual(alphaOf(given));
    // lossy: the file is not the lossless one, and the row says how it was written and that the menus hold it
    const row = built.json!.sheets[0];
    expect(row).toMatchObject({ file: 'clear.webp', name: 'picture.clear', width: W, height: H, bytes: file.length, lossy: QUALITY, method: METHOD, [HOLD_FIELD]: MENUS });
    expect(built.json!.memoryBytes).toBe(W * H * 4);
  }, SLOW_MS);

  it('the file is the writer\'s own of the row\'s quality and method, and of no other: not the lossless one, not the opaque one', () => {
    // FOUND by reading the script against this file (Dec 12, 2026, 8:50 PM MT): the clause above held the alpha
    // and the row's words, and would have passed a file written lossless, or at another quality or method.
    const bytesOf = (row: Record<string, unknown>): string => sha((buildPictures(rootOf(row)) as Built).files.get('clear.webp')!);
    const asked = sha(encodeWebpAlpha(clear(), QUALITY, METHOD) as Buffer);
    const quality = sha(encodeWebpAlpha(clear(), OTHER_QUALITY, METHOD) as Buffer);
    const method = sha(encodeWebpAlpha(clear(), QUALITY, OTHER_METHOD) as Buffer);
    // the red control: on the test's picture each of the two words, and the writer chosen, tells in the bytes
    expect(new Set([asked, quality, method, sha(encodeWebp(clear()) as Buffer), sha(encodeWebpLossy(clear(), QUALITY) as Buffer)]).size).toBe(5);
    expect(bytesOf(ROW)).toBe(asked);
    expect(bytesOf({ ...ROW, quality: OTHER_QUALITY })).toBe(quality);
    expect(bytesOf({ ...ROW, method: OTHER_METHOD })).toBe(method);
  }, SLOW_MS);

  it('an opaque picture asked lossy with no method is written as before, and its row carries no method', () => {
    const opaque = clear();
    for (let i = 0; i < W * H; i++) opaque.data[i * 4 + 3] = 255;
    const png = encodePng(opaque) as Buffer;
    const { method: _left, ...row } = ROW;
    const built = buildPictures(rootOf({ ...row, sha256: sha(png) }, png)) as Built;
    expect(built.faults).toEqual([]);
    expect(sha(built.files.get('clear.webp')!)).toBe(sha(encodeWebpLossy(opaque, QUALITY) as Buffer));
    expect(built.json!.sheets[0]).toMatchObject({ file: 'clear.webp', lossy: QUALITY });
    expect(Object.hasOwn(built.json!.sheets[0], 'method')).toBe(false);
  }, SLOW_MS);

  it('an opaque lossy file is the opaque writer\'s at the row\'s quality, and at no other: not one under, not the lossless one', () => {
    // FOUND by the sweep of the teeth (Dec 13, 2026, 9:22 AM MT; row O3704): the clause above holds the file to the
    // opaque writer's at the row's quality on a picture where one quality under writes the same bytes, and had no
    // control beside it as the clear kind has; the script turned to one quality under read all passed.
    const png = encodePng(grained()) as Buffer;
    const { method: _left, ...row } = ROW;
    const bytesOf = (quality: number): string => sha((buildPictures(rootOf({ ...row, quality, sha256: sha(png) }, png)) as Built).files.get('clear.webp')!);
    const asked = sha(encodeWebpLossy(grained(), QUALITY) as Buffer);
    const under = sha(encodeWebpLossy(grained(), OTHER_QUALITY) as Buffer);
    // the red control: on this picture the row's quality, and the writer chosen, tell in the bytes
    expect(new Set([asked, under, sha(encodeWebp(grained()) as Buffer)]).size).toBe(3);
    expect(bytesOf(QUALITY)).toBe(asked);
    expect(bytesOf(OTHER_QUALITY)).toBe(under);
  }, SLOW_MS);

  it('the same row without the method keeps its old answer: a lossy file is for an opaque picture alone', () => {
    const { method: _left, ...row } = ROW;
    const built = buildPictures(rootOf(row)) as Built;
    const notOpaque = W * H - 8 * 10;
    expect(built.faults).toEqual([`clear: ${notOpaque} px of ${AT} are not opaque; a lossy file is for an opaque picture alone (\`lossless\`: true keeps a clear ground)`]);
    expect(built.files.size).toBe(0);
  });

  it('the method on a lossless row, a method over the writer\'s and one that is no whole number are faults', () => {
    expect(faultsOf(rootOf({ ...ROW, lossless: true, quality: undefined }))).toEqual([METHOD_WORD]);
    expect(faultsOf(rootOf({ ...ROW, method: NO_METHOD }))).toEqual([METHOD_WORD]);
    expect(faultsOf(rootOf({ ...ROW, method: -1 }))).toEqual([METHOD_WORD]);
    expect(faultsOf(rootOf({ ...ROW, method: 1.5 }))).toEqual([METHOD_WORD]);
    expect(faultsOf(rootOf({ ...ROW, method: 0 }))).toEqual([]);
    expect(faultsOf(rootOf({ ...ROW, method: NO_METHOD - 1 }))).toEqual([]);
  });
});
