// THE SKULL'S UNDER EDGE ON THE PLANTED STANDARD. The card of the Skull-Banner Warchief
// (game-plan/boss-cards/LA1-borderland-keep.md l.148): "the planted standard is a target with its own small bar
// under the skull". The scene lists that bar (src/scenes/level/standard-bar.ts) and lays it as every small bar,
// over the body's top, which on the standard is over the skull. The bar's place is the scene's; what the scene
// cannot know is where on the painted standard the skull ends. That is the painter's word, asked by the scene
// builder on Dec 12, 2026, 5:49 AM MT (row O121): `standardSkullUnderL` of src/world/bodies/big/standard.ts, the
// under edge of the skull above the foot of the pole, in L.
// The length is read from the planted keys by a maker (src/world/bodies/big/skull.mjs) into a made file
// (src/world/bodies/big/skull.json), as a top is (tops.mjs, tops.json). Held here: the word stands and is the
// file's; the file stands on the planted keys as they are now; its numbers agree with one another and with the
// part's anchor and size; in each key's own picture the row it names is light bone over the dark line under
// the jaw; a form's word is the lowest of its keys, over the ground and under that form's own top; and it grows
// with the item's size as the top does. Nothing here is a number of the game.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as big from '../../../../src/world/bodies/big/index';
import * as standard from '../../../../src/world/bodies/big/standard';
import { entryOf, markOf } from '../../../../src/world/bodies/big/tops.mjs';
import { wholePart } from '../../../../src/world/bodies/big/whole-part.mjs';
import { readPng } from '../png';

const ROOT = join(__dirname, '../../../..');
const PART = 'body-la1-warchief-standard';
const WORD = 'standardSkullUnderL';
const MAKER = 'src/world/bodies/big/skull.mjs';
const FILE = 'src/world/bodies/big/skull.json';
/** The clips of the planted standard, the plain form's and the stronger form's (standard.ts). */
const PLAIN = 'stand';
const STRONGER = 'dreadstand';
/** The last digit a length in L is written with in a made file of the bodies (tops.mjs, skull.mjs). */
const DIGIT = 1e-6;

interface Key { readonly row: number; readonly col: number; readonly underPx: number; readonly underL: number }
interface Form { readonly key: string; readonly underPx: number; readonly underL: number }
interface Skull { readonly part: string; readonly dark: number; readonly keys: Record<string, Key>; readonly plain: Form; readonly stronger: Form | null; readonly framesSha256: string }
type Word = (size?: number, strong?: boolean) => number;

const kept = (): Skull => {
  expect(existsSync(join(ROOT, FILE)), `${FILE} does not exist: the maker ${MAKER} writes it`).toBe(true);
  return JSON.parse(readFileSync(join(ROOT, FILE), 'utf8')) as Skull;
};
const word = (): Word => {
  const w = (standard as unknown as Record<string, unknown>)[WORD];
  expect(typeof w, `src/world/bodies/big/standard.ts exports no ${WORD}`).toBe('function');
  return w as Word;
};
const part = wholePart(PART, ROOT) as { anchor: readonly [number, number]; size: { px: number; L: number }; frames: readonly { name: string; file: string }[]; looks: readonly { look: string; form: string }[] };
const clipOf = (name: string): string => name.replace(/-\d+$/, '');
const planted = part.frames.filter((f) => clipOf(f.name) === PLAIN || clipOf(f.name) === STRONGER);
const lightness = (rgba: readonly number[]): number => Math.floor((rgba[0]! * 299 + rgba[1]! * 587 + rgba[2]! * 114) / 1000);

describe('the skull\'s under edge on the planted standard (O121)', () => {
  it('the word stands in standard.ts and in the big bodies\' index, one function', () => {
    const w = word();
    expect((big as unknown as Record<string, unknown>)[WORD], `src/world/bodies/big/index.ts does not hand on ${WORD}`).toBe(w);
  });

  it('the part holds planted keys of both forms, and the made file names each of them and no other', () => {
    expect(planted.filter((f) => clipOf(f.name) === PLAIN).length).toBeGreaterThan(0);
    expect(planted.filter((f) => clipOf(f.name) === STRONGER).length).toBeGreaterThan(0);
    const skull = kept();
    expect(skull.part).toBe(PART);
    expect(Object.keys(skull.keys).sort()).toEqual(planted.map((f) => f.name).sort());
  });

  it('the made file stands on the planted keys as they are now: the part\'s anchor, its size and each key\'s bytes', () => {
    const skull = kept();
    const entries = planted.map((f) => entryOf(part, f, createHash('sha256').update(readFileSync(join(ROOT, 'assets-src', PART, f.file))).digest('hex')));
    expect(skull.framesSha256, `${FILE} was made from other pictures: run node ${MAKER}`).toBe(markOf(part, entries));
  });

  it('the made file is what its maker reads from the pictures now, byte for byte', async () => {
    expect(existsSync(join(ROOT, MAKER)), `${MAKER} does not exist`).toBe(true);
    const maker = (await import(/* @vite-ignore */ pathToFileURL(join(ROOT, MAKER)).href)) as { read: (root?: string) => unknown; textOf: (skull: unknown) => string };
    expect(existsSync(join(ROOT, FILE)), `${FILE} does not exist: the maker ${MAKER} writes it`).toBe(true);
    expect(readFileSync(join(ROOT, FILE), 'utf8')).toBe(maker.textOf(maker.read(ROOT)));
  });

  it('each key\'s numbers agree: the row under the ground point\'s row, the pixels up to its lower edge, and L by the part\'s size', () => {
    const skull = kept();
    for (const f of planted) {
      const k = skull.keys[f.name]!;
      expect(k.row, f.name).toBeLessThan(part.anchor[1]);
      expect(k.underPx, f.name).toBe(part.anchor[1] - (k.row + 1));
      expect(Math.abs(k.underL - k.underPx * (part.size.L / part.size.px)), f.name).toBeLessThanOrEqual(DIGIT);
    }
  });

  it('in each key\'s own picture the row named is solid light bone, and the pixel under it is of the dark line', () => {
    const skull = kept();
    for (const f of planted) {
      const k = skull.keys[f.name]!;
      const picture = readPng(join(ROOT, 'assets-src', PART, f.file));
      const at = (x: number, y: number): number[] => Array.from(picture.rgba.subarray((y * picture.width + x) * 4, (y * picture.width + x) * 4 + 4));
      const bone = at(k.col, k.row), under = at(k.col, k.row + 1);
      expect(bone[3]!, `${f.name}: the pixel ${k.col}, ${k.row} is not solid`).toBeGreaterThan(0);
      expect(lightness(bone), `${f.name}: the pixel ${k.col}, ${k.row} is of the dark line`).toBeGreaterThan(skull.dark);
      expect(under[3]! === 0 || lightness(under) <= skull.dark, `${f.name}: the pixel under ${k.col}, ${k.row} is light: the jaw goes on below the row named`).toBe(true);
    }
  });

  it('a form\'s number is the lowest under edge of its keys', () => {
    const skull = kept();
    for (const [clip, form] of [[PLAIN, skull.plain], [STRONGER, skull.stronger]] as const) {
      expect(form, clip).not.toBeNull();
      const keys = planted.filter((f) => clipOf(f.name) === clip).map((f) => skull.keys[f.name]!);
      expect(form!.underPx, clip).toBe(Math.min(...keys.map((k) => k.underPx)));
      expect(skull.keys[form!.key]!.underPx, clip).toBe(form!.underPx);
      expect(skull.keys[form!.key]!.underL, clip).toBe(form!.underL);
    }
  });

  it('the word is the file\'s: the plain form\'s by itself, the stronger form\'s where it is asked; over the ground and under that form\'s own painted top', () => {
    const skull = kept(), w = word();
    expect(w()).toBe(skull.plain.underL);
    expect(w(undefined, false)).toBe(skull.plain.underL);
    expect(w(undefined, true)).toBe(skull.stronger!.underL);
    for (const [clip, strong] of [[PLAIN, false], [STRONGER, true]] as const) {
      const tops = planted.filter((f) => clipOf(f.name) === clip).map((f) => {
        const picture = readPng(join(ROOT, 'assets-src', PART, f.file));
        let top = picture.height;
        for (let y = 0; y < picture.height && top === picture.height; y += 1) for (let x = 0; x < picture.width; x += 1) if (picture.rgba[(y * picture.width + x) * 4 + 3] !== 0) { top = y; break; }
        return (part.anchor[1] - top) * (part.size.L / part.size.px);
      });
      expect(w(undefined, strong), clip).toBeGreaterThan(0);
      expect(w(undefined, strong), clip).toBeLessThan(Math.min(...tops));
    }
  });

  it('it grows with the item\'s size as the standard\'s top does, and a size of nothing is the size it was painted for', () => {
    const w = word();
    const look = part.looks[0]!;
    const top = big.bigTopL(look.look, look.form), radius = standard.standardBody(standard.STANDARD_PART).radiusL;
    expect(top).toBeDefined();
    expect(radius).toBeGreaterThan(0);
    for (const share of [1, 1.5, 2]) {
      const size = radius * share;
      expect(w(size)).toBeCloseTo(w() * share, 9);
      expect(w(size, true)).toBeCloseTo(w(undefined, true) * share, 9);
      expect(w(size) / w()).toBeCloseTo(big.bigTopL(look.look, look.form, size)! / top!, 9);
    }
    expect(w(0)).toBe(w());
    expect(w(-1)).toBe(w());
  });
});
