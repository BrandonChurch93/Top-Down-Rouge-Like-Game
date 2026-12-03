// kit/REQUESTS.md R5: a part of a layout is drawn by its picture where the kit's register has one, and as the
// stand-in where it has none; a test holds both. The pictures of this file are made up (their sizes are no
// number of the game); the size of a pt in each of the four windows is read from src/data/ui/rules.json.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import type { Item } from '../../src/ui/compose';
import { addressOf, addressesOf, COMMITTED, COMMITTED_FAULTS, lay, NO_KIT, PACK, readRegister, REGISTER_FILE, rowOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const FRAME = 'made_up.frame';
const FRAME_ON = 'made_up.frame.on';
const PLATE = 'made_up.plate';
const PIECE = 'made_up.piece';
const GLOW = 'made_up.glow';
const NONE = 'made_up.none';
const ON = 'on';
const RAW = {
  version: 1,
  originals: { 'kit/made_up.png': 'sha' },
  fonts: { display: { family: 'Made Up', file: 'fonts/made-up.ttf', weights: '400 900' } },
  parts: {
    [FRAME]: { file: 'kit/made_up.frame.webp', size: [300, 200], kind: 'frame', slice: { left: 40, top: 50, right: 44, bottom: 52 }, slice_pt: 25, states: { [ON]: FRAME_ON }, from: 'kit/made_up.png' },
    [FRAME_ON]: { file: 'kit/made_up.frame.on.webp', size: [300, 200], kind: 'frame', slice: { left: 40, top: 50, right: 44, bottom: 52 }, slice_pt: 25 },
    [PLATE]: { file: 'kit/made_up.plate.webp', size: [400, 100], kind: 'plate', caps: [60, 70] },
    [PIECE]: { file: 'kit/made_up.piece.webp', size: [64, 32], kind: 'piece', made: 'code' },
    [GLOW]: { file: 'kit/made_up.glow.webp', size: [440, 140], kind: 'plate', caps: [60, 70], bleed: { left: 20, top: 20, right: 20, bottom: 20 } },
  },
};
const { register: MADE_UP, faults: MADE_UP_FAULTS } = readRegister(RAW);
const BOX: Rect = { x: 100, y: 60, width: 900, height: 500 };
const FAMILIES = Object.entries(rules.shapes).map(([family, shape]) => ({ family, pt: shape.scale }));
const piece = (part: string, pt: number, state?: string): Piece => (state === undefined ? { part, pt } : { part, state, pt });
const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-6);

describe('the register of the kit (R5)', () => {
  it('reads the made-up register whole, with its marks', () => {
    expect(MADE_UP_FAULTS).toEqual([]);
    expect(Object.keys(MADE_UP.parts).sort()).toEqual([FRAME, FRAME_ON, GLOW, PIECE, PLATE].sort());
    expect(MADE_UP.fonts.display?.file).toBe(RAW.fonts.display.file);
  });

  it('gives the register of no pack where there is no file, and that draws every part as its stand-in', () => {
    expect(readRegister(undefined)).toEqual({ register: NO_KIT, faults: [] });
    for (const { pt } of FAMILIES) expect(lay(NO_KIT, piece(FRAME, pt), BOX).kind).toBe('stand_in');
    expect(addressesOf(NO_KIT)).toEqual([]);
  });

  it('leaves out a row it cannot draw and says which', () => {
    const bad = {
      parts: {
        a: { file: 'https://elsewhere/a.webp', size: [1, 1], kind: 'piece' },
        b: { file: '/a.webp', size: [1, 1], kind: 'piece' },
        c: { file: '../a.webp', size: [1, 1], kind: 'piece' },
        d: { file: 'kit/a.webp', size: [1, 1], kind: 'frame' },
        e: { file: 'kit/a.webp', size: [1, 1], kind: 'plate' },
        f: { file: 'kit/a.webp', size: [1], kind: 'piece' },
        g: { file: 'kit/a.webp', size: [1, 1], kind: 'ramp' },
        h: { file: 'kit/a.webp', size: [4, 4], kind: 'piece', bleed: { left: 2, top: 0, right: 2, bottom: 0 } },
        ok: { file: 'kit/a.webp', size: [1, 1], kind: 'piece', states: { [ON]: 'gone' } },
      },
      fonts: { display: { family: 'x' } },
    };
    const { register, faults } = readRegister(bad);
    expect(Object.keys(register.parts)).toEqual(['ok']);
    expect(faults.length).toBe(Object.keys(bad.parts).length + 1);
    expect(register.fonts.display).toBeUndefined();
    // A state that names no part of the register draws the part itself.
    expect(rowOf(register, piece('ok', 1, ON))?.name).toBe('ok');
  });

  it('names every picture by an address of the site itself', () => {
    for (const address of addressesOf(MADE_UP)) {
      expect(address.startsWith(PACK)).toBe(true);
      expect(address).not.toMatch(/^[a-z]+:|^\/|\.\./);
    }
    expect(addressOf(RAW.parts[PIECE].file)).toBe(PACK + RAW.parts[PIECE].file);
  });
});

describe('how a part is laid in its box (R5), in the four windows', () => {
  it('has the four windows', () => {
    expect(FAMILIES.map((f) => f.family).sort()).toEqual(['computer', 'ipad', 'sideways_phone', 'upright_phone']);
  });

  for (const { family, pt } of FAMILIES) {
    it(`${family}: a part with a picture is drawn by it, a part with none is the stand-in`, () => {
      expect(lay(MADE_UP, piece(FRAME, pt), BOX).kind).toBe('slices');
      expect(lay(MADE_UP, piece(NONE, pt), BOX).kind).toBe('stand_in');
      expect(lay(MADE_UP, undefined, BOX).kind).toBe('stand_in');
    });

    it(`${family}: a frame's top slice is drawn slice_pt thick, its corners keep their shape and it fills its box`, () => {
      const laid = lay(MADE_UP, piece(FRAME, pt), BOX);
      if (laid.kind !== 'slices') throw new Error(laid.kind);
      const row = RAW.parts[FRAME];
      near(laid.cut.top * laid.scale, row.slice_pt * pt);
      near(laid.cut.left * laid.scale, (row.slice.left / row.slice.top) * row.slice_pt * pt);
      expect(laid.cut).toEqual(row.slice);
      near(laid.x, BOX.x);
      near(laid.y, BOX.y);
      near(laid.width * laid.scale, BOX.width);
      near(laid.height * laid.scale, BOX.height);
      expect(laid.address).toBe(addressOf(row.file));
    });

    it(`${family}: a frame in a box smaller than its corners draws them smaller, none over another`, () => {
      const row = RAW.parts[FRAME];
      const small: Rect = { x: 0, y: 0, width: row.slice_pt * pt, height: row.slice_pt * pt };
      const laid = lay(MADE_UP, piece(FRAME, pt), small);
      if (laid.kind !== 'slices') throw new Error(laid.kind);
      expect((laid.cut.left + laid.cut.right) * laid.scale).toBeLessThanOrEqual(small.width + 1e-6);
      expect((laid.cut.top + laid.cut.bottom) * laid.scale).toBeLessThanOrEqual(small.height + 1e-6);
      near(laid.width * laid.scale, small.width);
      near(laid.height * laid.scale, small.height);
    });

    it(`${family}: a state with a picture of its own is drawn by that one`, () => {
      const on = lay(MADE_UP, piece(FRAME, pt, ON), BOX);
      const other = lay(MADE_UP, piece(FRAME, pt, NONE), BOX);
      if (on.kind !== 'slices' || other.kind !== 'slices') throw new Error('stand-in');
      expect(on.part).toBe(FRAME_ON);
      expect(on.address).toBe(addressOf(RAW.parts[FRAME_ON].file));
      expect(other.part).toBe(FRAME);
    });
  }

  it('lays a plate so that its height fills the box and its caps keep their shape', () => {
    const row = RAW.parts[PLATE];
    const box: Rect = { x: 10, y: 20, width: row.size[0] * 3, height: row.size[1] / 2 };
    const laid = lay(MADE_UP, piece(PLATE, 1), box);
    if (laid.kind !== 'slices') throw new Error(laid.kind);
    near(laid.scale, box.height / row.size[1]);
    near(laid.height, row.size[1]);
    near(laid.width * laid.scale, box.width);
    expect(laid.cut).toEqual({ left: row.caps[0], top: 0, right: row.caps[1], bottom: 0 });
    // A box narrower than the two caps: the caps are drawn smaller, and the plate still fills the box.
    const narrow = lay(MADE_UP, piece(PLATE, 1), { ...box, width: (row.caps[0] + row.caps[1]) / 4 });
    if (narrow.kind !== 'slices') throw new Error(narrow.kind);
    near((narrow.cut.left + narrow.cut.right) * narrow.scale, (row.caps[0] + row.caps[1]) / 4);
    near(narrow.height * narrow.scale, box.height);
  });

  it('lays a piece whole to its box', () => {
    const laid = lay(MADE_UP, piece(PIECE, 1), BOX);
    expect(laid).toEqual({ kind: 'whole', part: PIECE, address: addressOf(RAW.parts[PIECE].file), x: BOX.x, y: BOX.y, width: BOX.width, height: BOX.height });
  });

  it('lays the bleed of a picture outside the box, and the rest of it on the box', () => {
    const row = RAW.parts[GLOW];
    const box: Rect = { x: 100, y: 100, width: 800, height: 50 };
    const laid = lay(MADE_UP, piece(GLOW, 1), box);
    if (laid.kind !== 'slices') throw new Error(laid.kind);
    near(laid.scale, box.height / (row.size[1] - row.bleed.top - row.bleed.bottom));
    near(laid.x, box.x - row.bleed.left * laid.scale);
    near(laid.y, box.y - row.bleed.top * laid.scale);
    near(laid.width * laid.scale, box.width + (row.bleed.left + row.bleed.right) * laid.scale);
    near(laid.height, row.size[1]);
    expect(laid.cut.left).toBe(row.caps[0] + row.bleed.left);
  });

  it('draws nothing painted in a box of no size', () => {
    expect(lay(MADE_UP, piece(FRAME, 1), { ...BOX, width: 0 }).kind).toBe('stand_in');
  });
});

describe('the register committed in the tree (R5)', () => {
  const root = resolve(__dirname, '../..');
  const onDisk = existsSync(resolve(root, REGISTER_FILE.slice(1)));

  it('is the register of no pack exactly when the tree has no register.json', () => {
    if (!onDisk) expect(COMMITTED).toEqual(NO_KIT);
    else expect(Object.keys(COMMITTED.parts).length + (COMMITTED.fonts.display === undefined ? 0 : 1)).toBeGreaterThan(0);
  });

  it('has no row that cannot be drawn', () => {
    expect(COMMITTED_FAULTS).toEqual([]);
  });

  it('names no file that is not committed beside it: the built site asks for nothing that is not there', () => {
    const files = [...Object.values(COMMITTED.parts).map((row) => row.file), ...(COMMITTED.fonts.display === undefined ? [] : [COMMITTED.fonts.display.file])];
    const missing = files.filter((file) => !existsSync(resolve(root, 'public', addressOf(file))));
    expect(missing).toEqual([]);
  });
});

describe('the painter (R5)', () => {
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

  const rect = (part: string | null, box: Rect, pt = 1): Item => {
    const item: Item = { kind: 'rect', rect: box, fill: { color: 0, alpha: 1 }, stroke: null, strokeW: 0, radius: 0, alpha: 0.5 };
    return part === null ? item : Object.assign(item, { piece: { part, pt } });
  };
  const kitWith = (register: KitRegister, loaded: () => boolean): Kit => ({
    register,
    texture: () => (loaded() ? pixi.Texture.WHITE : undefined),
    face: () => paint.STAND_IN_FACE,
    stamp: () => (loaded() ? 1 : 0),
  });

  it('draws a part by its picture where the register has one and as the stand-in where it has none, in the items\' order', () => {
    const painter = new paint.ScreenPainter(kitWith(MADE_UP, () => true));
    const items = [rect(null, BOX), rect(NONE, BOX), rect(FRAME, BOX), rect(NONE, BOX), rect(PIECE, BOX), rect(PLATE, BOX)];
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    const kids = painter.root.children;
    expect(kids.map((kid) => kid.constructor)).toEqual([pixi.Graphics, pixi.NineSliceSprite, pixi.Graphics, pixi.Sprite, pixi.NineSliceSprite]);
    expect(kids.map((kid) => kid.label).filter((label) => label.startsWith('made_up'))).toEqual([FRAME, PIECE, PLATE]);
    const frame = kids[1] as InstanceType<Pixi['NineSliceSprite']>;
    const laid = lay(MADE_UP, { part: FRAME, pt: 1 }, BOX);
    if (laid.kind !== 'slices') throw new Error(laid.kind);
    expect([frame.x, frame.y, frame.width, frame.height, frame.scale.x, frame.scale.y]).toEqual([laid.x, laid.y, laid.width, laid.height, laid.scale, laid.scale]);
    expect([frame.leftWidth, frame.topHeight, frame.rightWidth, frame.bottomHeight]).toEqual([laid.cut.left, laid.cut.top, laid.cut.right, laid.cut.bottom]);
    expect(frame.alpha).toBe(items[2]!.alpha);
    const whole = kids[3] as InstanceType<Pixi['Sprite']>;
    near(whole.width, BOX.width);
    near(whole.height, BOX.height);
    painter.destroy();
  });

  it('draws every part as its stand-in with the register of no pack: one Graphics, as before', () => {
    const painter = new paint.ScreenPainter(kitWith(NO_KIT, () => true));
    painter.show({ items: [rect(FRAME, BOX), rect(PIECE, BOX), rect(null, BOX)], controls: [], scrolls: [] }, null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics]);
    painter.destroy();
  });

  it('draws the stand-in until the picture has loaded, and the picture from then on', () => {
    let loaded = false;
    const painter = new paint.ScreenPainter(kitWith(MADE_UP, () => loaded));
    const composed = { items: [rect(FRAME, BOX)], controls: [], scrolls: [] };
    painter.show(composed, null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics]);
    loaded = true;
    painter.show(composed, null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.NineSliceSprite]);
    painter.destroy();
  });

  it('loads nothing for the register of no pack, and nothing outside a browser', () => {
    const kit = paint.kitOf(MADE_UP);
    expect(kit.face()).toBe(paint.STAND_IN_FACE);
    expect(kit.stamp()).toBe(0);
    expect(addressesOf(MADE_UP).every((address) => kit.texture(address) === undefined)).toBe(true);
  });
});
