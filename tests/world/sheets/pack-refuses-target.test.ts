// THE TARGET buildPart IS HANDED (pipeline/art/pack.mjs, buildPart): the pixels for 1 L, a number above 0.
//
// THE FAULT (read on the counted pass of work/reports/sheets_builder.md, Dec 10, 2026, and said to the effects'
// painter that day at 5:49 PM MT): `sharpest()` answers an object that holds that number by the name `pxPerL`.
// Handed the object whole, buildPart said no word: the cut came out no number, every frame's picture was no
// number wide and of no byte, and only its sizes in L and its anchor were right, so a caller that read those
// alone saw nothing amiss and one that read a picture read nothing. Nine files of the effects' tests did so
// (cured on the effects painter's head bcd4149b, under this one by the lead's sh36).
//
// THE CURE these clauses hold: buildPart refuses, by a word that says what it was handed, every target that is
// no number above 0; a number builds as it did.
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { ROOT, buildAll, buildPart, readPart, sharpest } from '../../../pipeline/art/pack.mjs';
import { blank } from '../../../pipeline/art/lib/image.mjs';
import { encodePng } from '../../../pipeline/art/lib/png.mjs';

/** The time limit of every test of this file and of its making, now a hook's work (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 ms for a test that reads a pack). */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Picture = { width: number; height: number; data: Uint8Array };
type Packed = { key: string; img: Picture; wL: number; hL: number; ax: number; ay: number };
type Built = { frames: Packed[]; pxPerL: number };
type Read = { part: Record<string, unknown> | null; faults: string[] };

const CHANNELS = ['red', 'green', 'blue', 'alpha'];
/** The made root, made as `beforeAll` begins and not as the file is read (why: tiles-words.test.ts, WORK). */
let root = '';
afterAll(() => { if (root !== '') rmSync(root, { recursive: true, force: true }); });
const put = (file: string, data: string | Uint8Array): void => { mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, data); };

/**
 * What sharpest() answers: an object, the pixels for 1 L in it by the name pxPerL. Asked of the game's own tree
 * as the file is read, for the clauses' names hold it; the made root holds the game's two files byte for byte,
 * and the first clause holds that it answers the same.
 */
const ANSWER = sharpest(ROOT) as { pxPerL: number };

// the test's picture: W by H, painted whole
const W = 40;
const H = 30;
const painted = (): Uint8Array => {
  const img = blank(W, H) as Picture;
  for (let p = 0; p < W * H; p++) img.data.set([200, 100, 50, 255], p * CHANNELS.length);
  return encodePng(img) as Uint8Array;
};
let SRC = '';
const FOLDER = 'made-part';
let read: Read;
beforeAll(() => {
  root = realpathSync(mkdtempSync(join(tmpdir(), 'pack-refuses-target-')));
  put(join(root, 'config/showcase.json'), readFileSync(join(ROOT, 'config/showcase.json')));
  put(join(root, 'src/data/settings.json'), readFileSync(join(ROOT, 'src/data/settings.json')));
  SRC = join(root, 'assets-src');
  put(join(SRC, FOLDER, 'part.json'), JSON.stringify({ part: FOLDER, pack: 't', made: 'code', size: { px: ANSWER.pxPerL, L: 1, pick: 'the test\'s: one source pixel a packed pixel' }, alpha: 'asis', frames: [{ name: 'p', file: 'p.png' }] }));
  put(join(SRC, FOLDER, 'p.png'), painted());
  read = readPart(join(SRC, FOLDER), root) as Read;
});
const build = (target: unknown): Built => (buildPart as (part: unknown, target: unknown, root: string) => Built)(read.part, target, root);

/** Every target that is no number above 0, each with the words the refusal says of it. */
const NO_TARGET: [what: string, target: unknown, told: string][] = [
  ['the whole answer of sharpest()', ANSWER, 'an object'],
  ['nothing', undefined, 'nothing'],
  ['null', null, 'null'],
  ['a list of the number', [ANSWER.pxPerL], 'a list'],
  ['the number as text', String(ANSWER.pxPerL), `the text "${ANSWER.pxPerL}"`],
  ['a yes', true, 'a boolean'],
  ['no number', Number.NaN, 'the number NaN'],
  ['none', 0, 'the number 0'],
  ['less than none', -ANSWER.pxPerL, `the number ${-ANSWER.pxPerL}`],
  ['a number without end', Number.POSITIVE_INFINITY, 'the number Infinity'],
];

describe('the target buildPart is handed', () => {
  it('the made part reads whole, and what sharpest() answers is an object that holds a number above 0', () => {
    expect(read.faults).toEqual([]);
    expect(read.part).not.toBeNull();
    // the made root answers as the game's own tree does
    expect(sharpest(root)).toEqual(ANSWER);
    expect(typeof ANSWER).toBe('object');
    expect(Number.isFinite(ANSWER.pxPerL)).toBe(true);
    expect(ANSWER.pxPerL).toBeGreaterThan(0);
  });

  it('a number above 0 builds: every frame a picture of whole sides and of all its bytes', () => {
    const built = build(ANSWER.pxPerL);
    expect(built.pxPerL).toBe(ANSWER.pxPerL);
    expect(built.frames.map((f) => f.key)).toEqual([`${FOLDER}/p`]);
    for (const f of built.frames) {
      expect([f.img.width, f.img.height]).toEqual([W, H]);
      expect(f.img.data.length).toBe(W * H * CHANNELS.length);
    }
  });

  it('a number above 0 and under 1 is a number above 0 too: it builds at that number, every frame a picture of one pixel at least and of all its bytes', () => {
    // the test's own: half a pixel for 1 L, under every window's and above 0
    const UNDER_ONE = 0.5;
    const built = build(UNDER_ONE);
    expect(built.pxPerL).toBe(UNDER_ONE);
    expect(built.frames.map((f) => f.key)).toEqual([`${FOLDER}/p`]);
    for (const f of built.frames) {
      expect(f.img.width).toBeGreaterThanOrEqual(1);
      expect(f.img.height).toBeGreaterThanOrEqual(1);
      expect(f.img.data.length).toBe(f.img.width * f.img.height * CHANNELS.length);
    }
  });

  for (const [what, target, told] of NO_TARGET) {
    it(`${what} is refused by a word that says what was handed (${told})`, () => {
      let said = '';
      let built: Built | null = null;
      try { built = build(target); } catch (e) { said = (e as Error).message; }
      // nothing is built: the fault was a build that came back with pictures of no byte
      expect(built).toBeNull();
      expect(said).toContain('the pixels for 1 L, a number above 0');
      expect(said).toContain('pxPerL');
      expect(said.endsWith(`was handed ${told}`)).toBe(true);
    });
  }

  it('the pack\'s own road hands the number: the made folder builds with no fault, the same frame at the same size', () => {
    const r = buildAll({ src: SRC, format: 'png', root }) as { faults: string[]; packs: Map<string, { json: { frames: Record<string, { w: number; h: number }> } }> };
    expect(r.faults).toEqual([]);
    const frame = r.packs.get('t')!.json.frames[`${FOLDER}/p`]!;
    expect([frame.w, frame.h]).toEqual([W, H]);
  });
});
