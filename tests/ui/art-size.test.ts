// No picture is drawn larger than its file (the lead's ruling of Dec 6, 2026, 2:17 AM MT: "a rule of the
// drawing, for every picture and not this one: a picture is never drawn larger than its file; where a carried
// layout's box is larger than the file, the picture is drawn at its file's size in the middle of its box ...
// whoever owns the draw of the burst's items ... builds the cap red first: a test that lays a box larger than
// its file and reads the drawn size"). Held here: the one rule (src/ui/art-size.ts `artSize`) by itself, and
// the painter's drawing by it (src/ui/paint.ts `art`): a box larger than its file is laid and the drawn
// picture's size is read. A box smaller than its file is as before: the file whole in the box, its shape kept
// (research/round7/compose/SCHEMA.md l.95, `contain`). The boxes and the files' sizes here are made up, in
// their own units; no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { itemAddress, ITEM_IDS } from '../../src/ui/item-art';
import { readRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

type Size = { width: number; height: number };
/** A made-up box, and made-up files told by their share of it: smaller, larger, of another shape. */
const BOX: Rect = { x: 30, y: 50, width: 240, height: 160 };
const SMALLER: readonly (readonly [string, Size])[] = [
  ['of the box\'s own shape', { width: BOX.width / 2, height: BOX.height / 2 }],
  ['taller than the box\'s shape', { width: BOX.width / 4, height: BOX.height / 2 }],
  ['wider than the box\'s shape', { width: BOX.width / 2, height: BOX.height / 8 }],
  ['a little smaller on both sides', { width: BOX.width - 1, height: BOX.height - 1 }],
];
const LARGER: readonly (readonly [string, Size])[] = [
  ['of the box\'s own shape', { width: BOX.width * 2, height: BOX.height * 2 }],
  ['wider than the box alone', { width: BOX.width * 2, height: BOX.height / 2 }],
  ['taller than the box alone', { width: BOX.width / 2, height: BOX.height * 4 }],
];
const NEAR = 6;

describe('the size a picture is drawn at in its box (artSize)', () => {
  let artSize: (box: Size, file: Size) => Size;
  beforeAll(async () => { ({ artSize } = await import('../../src/ui/art-size')); });

  for (const [what, file] of SMALLER) {
    it(`a file ${what}, smaller than its box: drawn at the file's own size, not made larger`, () => {
      const drawn = artSize(BOX, file);
      expect(drawn.width).toBeCloseTo(file.width, NEAR);
      expect(drawn.height).toBeCloseTo(file.height, NEAR);
    });
  }

  for (const [what, file] of LARGER) {
    it(`a file ${what}: whole in the box, its shape kept, and one side fills the box`, () => {
      const drawn = artSize(BOX, file);
      expect(drawn.width).toBeLessThanOrEqual(BOX.width + 10 ** -NEAR);
      expect(drawn.height).toBeLessThanOrEqual(BOX.height + 10 ** -NEAR);
      expect(drawn.width / drawn.height).toBeCloseTo(file.width / file.height, NEAR);
      expect(Math.max(drawn.width / BOX.width, drawn.height / BOX.height)).toBeCloseTo(1, NEAR);
    });
  }

  it('a file of the box\'s own size is drawn at it; no drawn side is ever longer than the file\'s or the box\'s', () => {
    expect(artSize(BOX, BOX)).toEqual({ width: BOX.width, height: BOX.height });
    for (const [, file] of [...SMALLER, ...LARGER]) {
      const drawn = artSize(BOX, file);
      expect(drawn.width).toBeLessThanOrEqual(Math.min(file.width, BOX.width) + 10 ** -NEAR);
      expect(drawn.height).toBeLessThanOrEqual(Math.min(file.height, BOX.height) + 10 ** -NEAR);
    }
  });

  it('a file or a box with no size draws nothing, and nothing that is no number', () => {
    const none = { width: 0, height: 0 };
    expect(artSize(BOX, none)).toEqual(none);
    expect(artSize(none, BOX)).toEqual(none);
    expect(artSize({ width: BOX.width, height: 0 }, BOX)).toEqual(none);
    expect(artSize(BOX, { width: 0, height: BOX.height })).toEqual(none);
  });
});

describe('the painter draws a picture by that size', () => {
  let pixi: typeof import('pixi.js');
  let paint: typeof import('../../src/ui/paint');
  type Pixi = typeof import('pixi.js');
  const { register: NO_KIT } = readRegister({ version: 1, fonts: {}, parts: {} });
  const ADDRESS = itemAddress([...ITEM_IDS].sort()[0]!);

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const item: Item = { kind: 'rect', rect: BOX, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 1, art: { address: ADDRESS, fit: 'contain', darken: 0 } };
  /** The picture the painter draws of a file of this size in the box. */
  const drawnOf = (file: Size): { drawn: InstanceType<Pixi['Sprite']>; done: () => void } => {
    const texture = new pixi.Texture({ source: new pixi.TextureSource({ width: file.width, height: file.height }) });
    const kit: Kit = { register: NO_KIT, texture: (address) => (address === ADDRESS ? texture : undefined), face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] };
    const painter = new paint.ScreenPainter(kit);
    painter.show({ items: [item], controls: [], scrolls: [] }, null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Sprite]);
    return { drawn: painter.root.children[0] as InstanceType<Pixi['Sprite']>, done: () => { painter.destroy(); } };
  };
  const inTheMiddle = (drawn: { x: number; y: number; width: number; height: number }): void => {
    expect(drawn.x + drawn.width / 2).toBeCloseTo(BOX.x + BOX.width / 2, NEAR);
    expect(drawn.y + drawn.height / 2).toBeCloseTo(BOX.y + BOX.height / 2, NEAR);
  };

  for (const [what, file] of SMALLER) {
    it(`a box larger than its file (${what}): the picture at its file's size, in the middle of its box`, () => {
      const { drawn, done } = drawnOf(file);
      expect(drawn.width).toBeCloseTo(file.width, NEAR);
      expect(drawn.height).toBeCloseTo(file.height, NEAR);
      inTheMiddle(drawn);
      done();
    });
  }

  for (const [what, file] of LARGER) {
    it(`RED CONTROL: a box smaller than its file (${what}) is filled on one side as before, the picture whole and in the middle`, () => {
      const { drawn, done } = drawnOf(file);
      const scale = Math.min(BOX.width / file.width, BOX.height / file.height);
      expect(scale).toBeLessThan(1);
      expect(drawn.width).toBeCloseTo(file.width * scale, NEAR);
      expect(drawn.height).toBeCloseTo(file.height * scale, NEAR);
      inTheMiddle(drawn);
      done();
    });
  }
});
