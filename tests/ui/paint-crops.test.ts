// A PICTURE THE REGISTER LAYS BY ITS CROPS IS DRAWN BY THEM (kit/REQUESTS.md R210, the painter's half; the
// lead's sa34 (5) of Dec 9, 2026: "a frame drawn by pieces in paint.ts in the place of the NineSliceSprite ...
// lay hands the painter the pieces (at, length, mirrored) and the four source boxes; no row takes a word until
// the kit names it, so no screen moves by the build alone").
// The two words of a row (src/ui/kit-register.ts, the third screens helper's half): `repeat`, a frame whose
// runs are laid in repeated lengths, each the whole painted run, mirrored end for end where it says; `strips`,
// a picture whose file is the PACK of the strips of its band, a side strip lying a quarter turned in it.
// `framePieces` tells the crops of both: where each lies in the file and where it stands on the canvas. The
// painter draws each crop over its place and nothing else of the picture: never the nine slices of a frame
// with `repeat` (its run would be stretched), never a pack as if it were the whole picture.
// PICK (no line of the plan names a pixel; the third screens helper's finding of 11:40 PM MT): the crops are
// laid inside the picture's box by their shares as `framePieces` tells them, none rounded by itself, so the
// crops of one picture share their edges and no seam opens where two meet. The box of a frame is the box of
// whole pixels as before (src/ui/whole-px.ts); a piece laid whole stands on its box as it came, as before.
// The made-up parts, sizes and boxes of this file are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { framePieces, lay, readRegister, REPEATS, stripBoxes, type FramePiece, type KitRegister, type Piece, type Sides } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { wholeBox } from '../../src/ui/whole-px';
import type { Rect } from '../../src/ui/window-rule';

type Pixi = typeof import('pixi.js');
type Paint = typeof import('../../src/ui/paint');
let pixi: Pixi;
let paint: Paint;

beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  pixi = await import('pixi.js');
  paint = await import('../../src/ui/paint');
});

const [MIRRORED, TILED] = REPEATS;
/** A made picture, wider than high; slices and strips of four thicknesses each, so that no two are taken for each other. */
const SIZE: [number, number] = [200, 120];
const SLICE: Sides = { left: 30, top: 20, right: 40, bottom: 10 };
const REACH: Sides = { left: 12, top: 8, right: 14, bottom: 10 };
const frame = (more: Record<string, unknown>): Record<string, unknown> => ({ file: 'kit/made.frame.png', size: SIZE, kind: 'frame', slice: SLICE, slice_pt: SLICE.top, ...more });
const whole = (more: Record<string, unknown>): Record<string, unknown> => ({ file: 'kit/made.png', size: SIZE, kind: 'piece', ...more });
/** The rows with a word: each is drawn by its crops. */
const WORDED: Record<string, Record<string, unknown>> = {
  'made.frame.mirror': frame({ repeat: MIRRORED }),
  'made.frame.tile': frame({ repeat: TILED }),
  'made.frame.strips': frame({ strips: SLICE }),
  'made.frame.thin.strips': frame({ strips: REACH }),
  'made.frame.mirror.strips': frame({ strips: REACH, repeat: MIRRORED }),
  'made.page.strips': whole({ strips: REACH }),
};
/** The same rows with no word: each is drawn as before. */
const PLAIN: Record<string, Record<string, unknown>> = { 'made.frame.plain': frame({}), 'made.page.plain': whole({}) };
/** Each row with a file of its own, by its name: a file is a pack for every row that names it or for none. */
const apart = (rows: Record<string, Record<string, unknown>>): Record<string, Record<string, unknown>> =>
  Object.fromEntries(Object.entries(rows).map(([name, row]) => [name, { ...row, file: `kit/${name}.png` }]));
const read = readRegister({ version: 1, fonts: {}, parts: apart({ ...WORDED, ...PLAIN }) });
const MADE: KitRegister = read.register;
/** Boxes larger than the picture and smaller, on whole pixels and between them. */
const BOXES: Rect[] = [
  { x: 610, y: 234, width: 1042, height: 702 },
  { x: 610.5, y: 234.5, width: 1041.5, height: 701.5 },
  { x: 99.25, y: 60.75, width: 330.4, height: 150.6 },
  { x: 12, y: 8, width: 150, height: 90 },
];
const ALPHA = 0.5;
/** How near two places are that are one: far under a pixel. */
const HAIR = 1e-6;
const item = (piece: Piece, rect: Rect): Item => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: ALPHA, piece });
const pieceOf = (part: string): Piece => ({ part, pt: 1 });
/** The size of a part's file: the pack's where the row is written as strips, else the row's own. */
const fileSize = (part: string): [number, number] => {
  const row = MADE.parts[part]!;
  return row.strips === undefined ? [row.size![0]!, row.size![1]!] : stripBoxes(row.size as [number, number], row.strips).pack;
};
type Tex = { frame: Rect; orig: { width: number; height: number }; rotate: number; source: unknown };
/** A picture of each file's size, made once a file: the kit hands the same one every time, as the game's does. */
const files = new Map<string, Tex>();
const textureOf = (address: string): Tex => {
  let texture = files.get(address);
  if (texture === undefined) {
    const part = Object.keys(MADE.parts).find((name) => lay(MADE, pieceOf(name), BOXES[0]!).kind !== 'stand_in' && (lay(MADE, pieceOf(name), BOXES[0]!) as { address: string }).address === address)!;
    const [width, height] = fileSize(part);
    texture = new pixi.Texture({ source: new pixi.TextureSource({ width, height }) }) as unknown as Tex;
    files.set(address, texture);
  }
  return texture;
};
const kitOf = (register: KitRegister): Kit => ({ register, texture: (address: string) => textureOf(address) as never, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
type Kid = { label: string; x: number; y: number; alpha: number; scale: { x: number; y: number }; children: Kid[]; constructor: unknown; texture?: Tex; getBounds(): { x: number; y: number; width: number; height: number } };
/** The picture the painter laid for a part in a box: the one thing it drew that bears the part's name. */
const drawn = (part: string, rect: Rect): Kid => {
  const painter = new paint.ScreenPainter(kitOf(MADE));
  painter.show({ items: [item(pieceOf(part), rect)], controls: [], scrolls: [] }, null, null);
  const found: Kid[] = [];
  const walk = (kid: Kid): void => { if (kid.label === part) found.push(kid); for (const child of kid.children ?? []) walk(child); };
  walk(painter.root as unknown as Kid);
  expect(found.length, part).toBe(1);
  return found[0]!;
};
/** The crops the register tells of a part in a box, as the painter asks them: a frame on its box of whole pixels, a piece on its box as it came. */
const told = (part: string, rect: Rect): FramePiece[] => {
  const first = lay(MADE, pieceOf(part), rect);
  const laid = first.kind === 'slices' ? lay(MADE, pieceOf(part), wholeBox(rect)) : first;
  if (laid.kind !== 'slices' && laid.kind !== 'whole') throw new Error(`${part} is laid as ${laid.kind}`);
  const [width, height] = fileSize(part);
  return framePieces(laid, [width, height]);
};
const boxOf = (kid: Kid): Rect => { const b = kid.getBounds(); return { x: b.x, y: b.y, width: b.width, height: b.height }; };
const near = (a: Rect, b: Rect): boolean => [a.x - b.x, a.y - b.y, a.width - b.width, a.height - b.height].every((d) => Math.abs(d) < HAIR);
/** Pixi's word for a crop that lies in its file a quarter turned with the clock. */
const LYING = 2;

describe('a picture the register lays by its crops (R210: `repeat`, `strips`)', () => {
  it('the made register is read whole; every row with a word has crops in every box, more than one, and a row with none has none', () => {
    expect(read.faults).toEqual([]);
    for (const part of Object.keys(WORDED)) for (const box of BOXES) expect(told(part, box).length, part).toBeGreaterThan(1);
    for (const part of Object.keys(PLAIN)) for (const box of BOXES) expect(told(part, box)).toEqual([]);
    // Among the crops: one mirrored across, one mirrored down, one that lies turned in its pack.
    const all = Object.keys(WORDED).flatMap((part) => BOXES.flatMap((box) => told(part, box)));
    expect(all.some((crop) => crop.flipX)).toBe(true);
    expect(all.some((crop) => crop.flipY)).toBe(true);
    expect(all.some((crop) => crop.turned === true)).toBe(true);
  });

  it('is drawn by its crops, one sprite a crop in their order, each over its place: no nine slices and no picture laid whole', () => {
    for (const part of Object.keys(WORDED)) {
      for (const box of BOXES) {
        const crops = told(part, box);
        const kid = drawn(part, box);
        const where = `${part} on ${JSON.stringify(box)}`;
        expect(kid.constructor, where).toBe(pixi.Container);
        expect(kid.children.length, where).toBe(crops.length);
        kid.children.forEach((child, i) => {
          expect(child.constructor, where).toBe(pixi.Sprite);
          expect(near(boxOf(child), crops[i]!.rect), `${where}, crop ${i}: ${JSON.stringify(boxOf(child))} for ${JSON.stringify(crops[i]!.rect)}`).toBe(true);
        });
      }
    }
  });

  it('each sprite reads its crop of the file and no more: the box told, a crop that lies turned read upright, never the file whole', () => {
    for (const part of Object.keys(WORDED)) {
      const box = BOXES[0]!;
      const crops = told(part, box);
      const file = textureOf((lay(MADE, pieceOf(part), box) as { address: string }).address);
      const kids = drawn(part, box).children;
      expect(kids.length, part).toBe(crops.length);
      kids.forEach((child, i) => {
        const crop = crops[i]!;
        const texture = child.texture!;
        expect(texture.source).toBe(file.source);
        expect(texture).not.toBe(file);
        expect({ x: texture.frame.x, y: texture.frame.y, width: texture.frame.width, height: texture.frame.height }, `${part}, crop ${i}`).toEqual({ x: file.frame.x + crop.source.x, y: file.frame.y + crop.source.y, width: crop.source.width, height: crop.source.height });
        const lying = crop.turned === true;
        expect(texture.rotate === LYING, `${part}, crop ${i}`).toBe(lying);
        expect([texture.orig.width, texture.orig.height], `${part}, crop ${i}`).toEqual(lying ? [crop.source.height, crop.source.width] : [crop.source.width, crop.source.height]);
      });
    }
  });

  it('a crop is mirrored where the register says so and nowhere else', () => {
    for (const part of Object.keys(WORDED)) {
      for (const box of BOXES) {
        const crops = told(part, box);
        const kids = drawn(part, box).children;
        expect(kids.length, part).toBe(crops.length);
        kids.forEach((child, i) => {
          expect(child.scale.x < 0, `${part}, crop ${i}`).toBe(crops[i]!.flipX);
          expect(child.scale.y < 0, `${part}, crop ${i}`).toBe(crops[i]!.flipY);
        });
      }
    }
  });

  it('a frame stands on the box of whole pixels with its crops as with its slices: its outer edges are whole pixels, and two crops that meet share their edge', () => {
    for (const part of Object.keys(WORDED).filter((name) => MADE.parts[name]!.kind === 'frame')) {
      for (const box of BOXES) {
        const kids = drawn(part, box).children.map(boxOf);
        const to = wholeBox(box);
        const edges = { left: Math.min(...kids.map((k) => k.x)), top: Math.min(...kids.map((k) => k.y)), right: Math.max(...kids.map((k) => k.x + k.width)), bottom: Math.max(...kids.map((k) => k.y + k.height)) };
        expect(Math.abs(edges.left - to.x) + Math.abs(edges.top - to.y) + Math.abs(edges.right - to.x - to.width) + Math.abs(edges.bottom - to.y - to.height), `${part} on ${JSON.stringify(box)}`).toBeLessThan(HAIR);
        // No crop lies over another: what they cover, taken one by one, is no more than their box.
        const covered = kids.reduce((sum, k) => sum + k.width * k.height, 0);
        expect(covered).toBeLessThanOrEqual(to.width * to.height + HAIR);
        for (let a = 0; a < kids.length; a += 1) for (let b = a + 1; b < kids.length; b += 1) {
          const [p, q] = [kids[a]!, kids[b]!];
          const over = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x);
          const down = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y);
          expect(over > HAIR && down > HAIR, `${part} on ${JSON.stringify(box)}: crops ${a} and ${b} lie over each other`).toBe(false);
        }
      }
    }
  });

  it('the picture keeps the item\'s strength and its part\'s name, and a crop of a file is made once: a second painting reads the same crops', () => {
    for (const part of Object.keys(WORDED)) {
      const box = BOXES[1]!;
      const [first, again] = [drawn(part, box), drawn(part, box)];
      expect(first.alpha).toBe(ALPHA);
      expect(first.children.length).toBeGreaterThan(0);
      first.children.forEach((child, i) => expect(again.children[i]!.texture, `${part}, crop ${i}`).toBe(child.texture));
    }
  });

  it('a row with no word is drawn as before: a frame by its nine slices, a piece whole', () => {
    for (const box of BOXES) {
      expect(drawn('made.frame.plain', box).constructor).toBe(pixi.NineSliceSprite);
      const piece = drawn('made.page.plain', box);
      expect(piece.constructor).toBe(pixi.Sprite);
      expect(piece.children.length).toBe(0);
    }
  });
});
