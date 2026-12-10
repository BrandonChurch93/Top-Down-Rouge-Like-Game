// A PICTURE LAID BY ITS SLICES STANDS ON WHOLE PIXELS (the second screens' helper's and the scaffold builder's
// ask of Dec 9, 2026, 7:20 and 7:34 PM MT: on the computer the lined well of Settings lost its top rim, its box
// beginning on a half pixel, while its sides, on whole pixels, kept theirs). A frame's rim is a line about one
// pixel thick as drawn; laid between two rows of the canvas it is shared out over both and reads as neither.
// So the painter lays every picture it draws by slices (a frame, a plate) with its box begun on a whole pixel
// and ended on one. The box is the element's own, before the picture's bleed.
// PICK (no line of the plan names a pixel): each of the four edges is rounded by itself, so every edge stands
// within half a pixel of its place and two boxes that touch still touch (src/ui/whole-px.ts tells the other
// reading and what each costs).
// The made-up parts, sizes and boxes of this file are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { lay, readRegister, type KitRegister, type Piece } from '../../src/ui/kit-register';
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

const FRAME = 'made.frame';
const PLATE = 'made.plate';
const BLED = 'made.bled';
const TURNED = 'made.turned';
const PIECE = 'made.piece';
const read = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [FRAME]: { file: 'kit/made.frame.webp', size: [100, 100], kind: 'frame', slice: { left: 18, top: 18, right: 18, bottom: 18 }, slice_pt: 6 },
    [PLATE]: { file: 'kit/made.plate.webp', size: [300, 40], kind: 'plate', caps: [30, 40] },
    [BLED]: { file: 'kit/made.bled.webp', size: [300, 40], kind: 'plate', caps: [30, 40], bleed: { left: 2, top: 1, right: 3, bottom: 4 } },
    [TURNED]: { file: 'kit/made.turned.webp', size: [40, 300], kind: 'plate', caps: [30, 40], turned: true },
    [PIECE]: { file: 'kit/made.piece.webp', size: [64, 64], kind: 'piece' },
  },
});
const MADE: KitRegister = read.register;
/** A box of whole pixels, and the same box moved and grown by parts of a pixel: every edge of it between two rows. */
const WHOLE: Rect = { x: 610, y: 234, width: 1042, height: 702 };
const BETWEEN: Rect[] = [
  { x: 610, y: 234.5, width: 1042, height: 701 },
  { x: 610.5, y: 234.5, width: 1041.5, height: 701.5 },
  { x: 610.25, y: 234.75, width: 1042.4, height: 700.6 },
  { x: 99.5, y: 60.5, width: 600.5, height: 20.5 },
];
const ALPHA = 1;
const item = (piece: Piece, rect: Rect): Item => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: ALPHA, piece });
const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
type Kid = { label: string; x: number; y: number; width: number; height: number; scale: { x: number; y: number }; rotation: number; children: Kid[]; constructor: unknown };
/** The picture the painter laid for a part in a box: the one thing it drew that bears the part's name. */
const drawn = (piece: Piece, rect: Rect): Kid => {
  const painter = new paint.ScreenPainter(kitOf(MADE));
  painter.show({ items: [item(piece, rect)], controls: [], scrolls: [] }, null, null);
  const found: Kid[] = [];
  const walk = (kid: Kid): void => { if (kid.label === piece.part) found.push(kid); for (const child of kid.children ?? []) walk(child); };
  walk(painter.root as unknown as Kid);
  expect(found.length).toBe(1);
  return found[0]!;
};
/** The box of whole pixels a box is laid on: each of its four edges rounded by itself. */
const wholeOf = (rect: Rect): Rect => {
  const [x, y] = [Math.round(rect.x), Math.round(rect.y)];
  return { x, y, width: Math.round(rect.x + rect.width) - x, height: Math.round(rect.y + rect.height) - y };
};
const isWhole = (rect: Rect): boolean => [rect.x, rect.y, rect.width, rect.height].every((v) => Number.isInteger(v));
type Slices = Extract<ReturnType<typeof lay>, { kind: 'slices' }>;
const slicesOf = (piece: Piece, rect: Rect): Slices => {
  const laid = lay(MADE, piece, rect);
  expect(laid.kind).toBe('slices');
  return laid as Slices;
};
/** Where the painter put a picture laid by slices: its corner and the scale of its corners. */
const placeOf = (kid: Kid): { x: number; y: number; scale: number } => ({ x: kid.x, y: kid.y, scale: kid.scale.x });
/** How wide and how high a picture laid by slices is drawn: its own size (in the picture's pixels) at the scale of its corners. */
const acrossOf = (kid: Kid): number => kid.width * kid.scale.x;
const highOf = (kid: Kid): number => kid.height * kid.scale.y;
const PIECES: Piece[] = [{ part: FRAME, pt: 1 }, { part: PLATE, pt: 1 }, { part: BLED, pt: 1 }];

describe('a picture laid by its slices', () => {
  it('the made register is read whole, and the boxes of this file are what they are said to be', () => {
    expect(read.faults).toEqual([]);
    expect(isWhole(WHOLE)).toBe(true);
    for (const box of BETWEEN) {
      expect(isWhole(box)).toBe(false);
      expect(isWhole(wholeOf(box))).toBe(true);
    }
  });

  it('on a box of whole pixels is laid as the register lays it on that box: nothing moves', () => {
    for (const piece of PIECES) {
      const laid = slicesOf(piece, WHOLE);
      const kid = drawn(piece, WHOLE);
      expect(kid.constructor).toBe(pixi.NineSliceSprite);
      expect(placeOf(kid)).toEqual({ x: laid.x, y: laid.y, scale: laid.scale });
      expect(acrossOf(kid)).toBeCloseTo(laid.width * laid.scale, 9);
      expect(highOf(kid)).toBeCloseTo(laid.height * laid.scale, 9);
    }
  });

  it('on a box between two pixels is laid as the register lays it on the box of whole pixels: each of its four edges rounded by itself', () => {
    for (const piece of PIECES) {
      for (const box of BETWEEN) {
        const laid = slicesOf(piece, wholeOf(box));
        const kid = drawn(piece, box);
        expect(placeOf(kid), `${piece.part} on ${JSON.stringify(box)}`).toEqual({ x: laid.x, y: laid.y, scale: laid.scale });
        expect(acrossOf(kid)).toBeCloseTo(laid.width * laid.scale, 9);
        expect(highOf(kid)).toBeCloseTo(laid.height * laid.scale, 9);
      }
    }
  });

  it('a frame and a plate with no bleed: the four edges of the picture as drawn are whole pixels', () => {
    for (const piece of [{ part: FRAME, pt: 1 }, { part: PLATE, pt: 1 }]) {
      for (const box of BETWEEN) {
        const kid = drawn(piece, box);
        for (const edge of [kid.x, kid.y, kid.x + acrossOf(kid), kid.y + highOf(kid)]) expect(Math.abs(edge - Math.round(edge)), `${piece.part} on ${JSON.stringify(box)}`).toBeLessThan(1e-9);
      }
    }
  });

  it('every edge of the picture as drawn stands within half a pixel of its box\'s', () => {
    const HALF = 0.5;
    for (const piece of [{ part: FRAME, pt: 1 }, { part: PLATE, pt: 1 }]) {
      for (const box of BETWEEN) {
        const kid = drawn(piece, box);
        const pairs: [number, number][] = [[kid.x, box.x], [kid.y, box.y], [kid.x + acrossOf(kid), box.x + box.width], [kid.y + highOf(kid), box.y + box.height]];
        for (const [is, was] of pairs) expect(Math.abs(is - was)).toBeLessThanOrEqual(HALF + 1e-9);
      }
    }
  });

  it('two boxes that touch still touch as drawn: no seam between them and neither over the other, side by side and one over the other', () => {
    const STEPS = 20;
    for (let i = 0; i <= STEPS; i += 1) {
      const first: Rect = { x: 100 + i / STEPS, y: 50 + (2 * i) / STEPS, width: 300.4, height: 80.6 };
      const beside: Rect = { x: first.x + first.width, y: first.y, width: 120.3, height: first.height };
      const under: Rect = { x: first.x, y: first.y + first.height, width: first.width, height: 40.7 };
      const [a, b, c] = [first, beside, under].map((box) => drawn({ part: FRAME, pt: 1 }, box)) as [Kid, Kid, Kid];
      expect(b.x).toBeCloseTo(a.x + acrossOf(a), 9);
      expect(c.y).toBeCloseTo(a.y + highOf(a), 9);
    }
  });

  it('a turned plate is laid on the box of whole pixels too, turned as before', () => {
    const piece: Piece = { part: TURNED, pt: 1 };
    for (const box of BETWEEN) {
      const before = drawn(piece, wholeOf(box));
      const kid = drawn(piece, box);
      expect({ x: kid.x, y: kid.y, scale: kid.scale.x, rotation: kid.rotation }).toEqual({ x: before.x, y: before.y, scale: before.scale.x, rotation: before.rotation });
    }
  });

  it('a picture laid whole (a piece) is laid where its box is, as before: its shape is its own and it has no rim to lose', () => {
    const piece: Piece = { part: PIECE, pt: 1 };
    for (const box of BETWEEN) {
      const laid = lay(MADE, piece, box);
      expect(laid.kind).toBe('whole');
      const kid = drawn(piece, box);
      expect(kid.constructor).toBe(pixi.Sprite);
      expect({ x: kid.x, y: kid.y }).toEqual({ x: (laid as { x: number }).x, y: (laid as { y: number }).y });
    }
  });
});

describe('the box of whole pixels', () => {
  it('a box on whole pixels is given back itself; one with a number that is none too', () => {
    expect(wholeBox(WHOLE)).toBe(WHOLE);
    for (const none of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      for (const key of ['x', 'y', 'width', 'height'] as const) {
        const box: Rect = { ...BETWEEN[0]!, [key]: none };
        expect(wholeBox(box)).toBe(box);
      }
    }
  });

  it('each of the four edges is rounded by itself, a half upward', () => {
    for (const box of BETWEEN) {
      expect(wholeBox(box)).toEqual(wholeOf(box));
      expect(isWhole(wholeBox(box))).toBe(true);
    }
    // A corner left of the canvas, above it: rounded as any other, and never the minus nought.
    const before = wholeBox({ x: -0.25, y: -0.5, width: 10.5, height: 10.25 });
    expect(Object.is(before.x, 0)).toBe(true);
    expect(Object.is(before.y, 0)).toBe(true);
    expect([before.width, before.height]).toEqual([Math.round(-0.25 + 10.5), Math.round(-0.5 + 10.25)]);
    expect(wholeBox({ x: -1.75, y: -2.5, width: 4, height: 4 })).toEqual(wholeOf({ x: -1.75, y: -2.5, width: 4, height: 4 }));
  });

  it('no box is laid on nothing: a box whose two edges round to one pixel\'s edge is one pixel', () => {
    const thin = wholeBox({ x: 3.1, y: 4.1, width: 0.25, height: 0.3 });
    expect(thin.width).toBe(thin.height);
    expect(thin.width).toBeGreaterThan(0);
    expect(Number.isInteger(thin.width)).toBe(true);
    expect(thin.width).toBeLessThan(wholeBox({ x: 3, y: 4, width: 1.6, height: 1.6 }).width);
  });
});
