// kit/REQUESTS.md R5: a part of a layout is drawn by its picture where the kit's register has one, and as the
// stand-in where it has none; a test holds both. The pictures of this file are made up (their sizes are no
// number of the game); the size of a pt in each of the four windows is read from src/data/ui/rules.json.
import './fit/limit-files';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import type { Item } from '../../src/ui/compose';
import styles from '../../src/data/ui/styles.json';
import { addressOf, addressesOf, COMMITTED, COMMITTED_FAULTS, floorOf, floorTiles, frameIn, lay, NO_KIT, PACK, readRegister, REGISTER_FILE, rowOf, shadowSteps, wellOf, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const FRAME = 'made_up.frame';
const FRAME_ON = 'made_up.frame.on';
const PLATE = 'made_up.plate';
const PIECE = 'made_up.piece';
const GLOW = 'made_up.glow';
const NONE = 'made_up.none';
const FLOOR = 'made_up.floor';
const FLOORED = 'made_up.floored';
const FLAT = 'made_up.flat';
const OWN = 'made_up.own';
const FIXED = 'made_up.fixed';
const TRACK = 'made_up.track';
const WELL = 'made_up.well';
const ON = 'on';
const RAW = {
  version: 1,
  originals: { 'kit/made_up.png': 'sha' },
  fonts: { display: { family: 'Made Up', file: 'fonts/made-up.ttf', weights: '400 900', features: styles.features } },
  parts: {
    [FRAME]: { file: 'kit/made_up.frame.webp', size: [300, 200], kind: 'frame', slice: { left: 40, top: 50, right: 44, bottom: 52 }, slice_pt: 25, states: { [ON]: FRAME_ON }, from: 'kit/made_up.png' },
    [FRAME_ON]: { file: 'kit/made_up.frame.on.webp', size: [300, 200], kind: 'frame', slice: { left: 40, top: 50, right: 44, bottom: 52 }, slice_pt: 25 },
    [PLATE]: { file: 'kit/made_up.plate.webp', size: [400, 100], kind: 'plate', caps: [60, 70] },
    [PIECE]: { file: 'kit/made_up.piece.webp', size: [64, 32], kind: 'piece', made: 'code' },
    [FLOOR]: { file: 'kit/made_up.floor.webp', size: [600, 400], kind: 'piece', px_per_pt: 2 },
    [FLOORED]: { file: 'kit/made_up.floored.webp', size: [300, 200], kind: 'frame', slice: { left: 40, top: 50, right: 44, bottom: 52 }, slice_pt: 25, floor: FLOOR, floor_inset_pt: 10, inner_shadow_pt: 30 },
    [FLAT]: { file: 'kit/made_up.flat.webp', size: [300, 200], kind: 'frame', slice: { left: 40, top: 50, right: 44, bottom: 52 }, slice_pt: 25, floor_fill: '#102030', floor_inset_pt: 10, inner_shadow_pt: 30 },
    [OWN]: { file: 'kit/made_up.own.webp', size: [300, 200], kind: 'frame', slice: { left: 40, top: 50, right: 44, bottom: 52 }, slice_pt: 25, floor_fill: '#102030', floor_inset_pt: 10, middle: 'own' },
    [FIXED]: { file: 'kit/made_up.fixed.webp', size: [200, 200], kind: 'piece', fixed: true },
    [TRACK]: { file: 'kit/made_up.track.webp', size: [400, 100], kind: 'plate', caps: [60, 70], well: [20, 10, 30, 15] },
    [WELL]: { file: 'kit/made_up.well.webp', size: [200, 100], kind: 'piece', fixed: true, well: [8, 6, 10, 12] },
    [GLOW]: { file: 'kit/made_up.glow.webp', size: [440, 140], kind: 'plate', caps: [60, 70], bleed: { left: 20, top: 20, right: 20, bottom: 20 } },
  },
};
const { register: MADE_UP, faults: MADE_UP_FAULTS } = readRegister(RAW);
const BOX: Rect = { x: 100, y: 60, width: 900, height: 500 };
const FAMILIES = Object.entries(rules.shapes).map(([family, shape]) => ({ family, pt: shape.scale }));
const piece = (part: string, pt: number, state?: string): Piece => (state === undefined ? { part, pt } : { part, state, pt });
const FLOOR_SIZE = RAW.parts[FLOOR].size as [number, number];
const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-6);

describe('the register of the kit (R5)', () => {
  it('reads the made-up register whole, with its marks', () => {
    expect(MADE_UP_FAULTS).toEqual([]);
    expect(Object.keys(MADE_UP.parts).sort()).toEqual(Object.keys(RAW.parts).sort());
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
    // A state that names no part of the register draws no picture: the stand-in face, not the part's own picture (another state's).
    expect(rowOf(register, piece('ok', 1, ON))).toBeNull();
    expect(lay(register, piece('ok', 1, ON), { x: 0, y: 0, width: 1, height: 1 })).toEqual({ kind: 'stand_in' });
    expect(rowOf(register, piece('ok', 1))?.name).toBe('ok');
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
      if (on.kind !== 'slices') throw new Error('stand-in');
      expect(on.part).toBe(FRAME_ON);
      expect(on.address).toBe(addressOf(RAW.parts[FRAME_ON].file));
    });

    it(`${family}: a state of the styles with no picture of its own is drawn by the part's own picture; any other state by the stand-in face, never by another state's picture`, () => {
      // The lead's ruling of Dec 3, 2026, 1:31 PM MT (rowOf's stand-in face). The states of the styles are read by name.
      const styled = Object.entries(styles.states).filter(([name, row]) => !name.startsWith('_') && typeof row === 'object').map(([name]) => name);
      expect(styled.length).toBeGreaterThan(0);
      expect(styled).not.toContain(NONE);
      expect(styled).not.toContain(ON);
      for (const state of styled) {
        const own = lay(MADE_UP, piece(FRAME, pt, state), BOX);
        expect(own.kind === 'slices' ? own.part : own.kind, state).toBe(FRAME);
        expect(rowOf(MADE_UP, piece(FRAME, pt, state))?.name, state).toBe(FRAME);
      }
      expect(lay(MADE_UP, piece(FRAME, pt, NONE), BOX)).toEqual({ kind: 'stand_in' });
      expect(rowOf(MADE_UP, piece(FRAME, pt, NONE))).toBeNull();
      // RED CONTROL: with no state asked the same part is drawn by its own picture.
      const plain = lay(MADE_UP, piece(FRAME, pt), BOX);
      expect(plain.kind === 'slices' ? plain.part : plain.kind).toBe(FRAME);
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

  it('lays a piece whole at its own shape, as large as its box holds and centred: never stretched', () => {
    for (const part of [PIECE, FIXED] as const) {
      const [w, h] = RAW.parts[part].size;
      for (const box of [BOX, { ...BOX, width: BOX.height / 4 }, { x: 0, y: 0, width: w, height: h }]) {
        const laid = lay(MADE_UP, piece(part, 1), box);
        if (laid.kind !== 'whole') throw new Error(laid.kind);
        near(laid.width / laid.height, w / h);
        expect(laid.width).toBeLessThanOrEqual(box.width + 1e-6);
        expect(laid.height).toBeLessThanOrEqual(box.height + 1e-6);
        expect(Math.min(box.width - laid.width, box.height - laid.height)).toBeLessThan(1e-6);
        near(laid.x + laid.width / 2, box.x + box.width / 2);
        near(laid.y + laid.height / 2, box.y + box.height / 2);
      }
    }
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

describe('what lies behind a frame (R5: tile or crop, never stretch), in the four windows', () => {
  const tileOf = (pt: number): number => pt / RAW.parts[FLOOR].px_per_pt;
  const area = (r: Rect): number => r.width * r.height;

  for (const { family, pt } of FAMILIES) {
    it(`${family}: the floor lies floor_inset_pt in from the frame's edge, with the soft edge inner_shadow_pt wide`, () => {
      const row = RAW.parts[FLOORED];
      const floor = floorOf(MADE_UP, piece(FLOORED, pt), BOX);
      if (floor === null) throw new Error('no floor');
      expect(floor.part).toBe(FLOOR);
      expect(floor.address).toBe(addressOf(RAW.parts[FLOOR].file));
      near(floor.rect.x, BOX.x + row.floor_inset_pt * pt);
      near(floor.rect.y, BOX.y + row.floor_inset_pt * pt);
      near(floor.rect.width, BOX.width - row.floor_inset_pt * pt * 2);
      near(floor.rect.height, BOX.height - row.floor_inset_pt * pt * 2);
      near(floor.shadow, row.inner_shadow_pt * pt);
    });

    it(`${family}: the floor's picture is cut, mirrored and repeated to its box at its own scale, and no part of it is stretched`, () => {
      const [sw, sh] = RAW.parts[FLOOR].size;
      const tile = tileOf(pt);
      for (const box of [BOX, { x: 37, y: 911, width: (sw * tile) / 3, height: (sh * tile) / 2 }, { x: 5, y: 5, width: sw * tile * 2.5, height: sh * tile * 3.25 }]) {
        const tiles = floorTiles(FLOOR_SIZE, tile, box);
        expect(tiles.length).toBeGreaterThan(0);
        near(tiles.reduce((sum, t) => sum + area(t.rect), 0), area(box));
        for (const t of tiles) {
          near(t.source.width * tile, t.rect.width);
          near(t.source.height * tile, t.rect.height);
          expect(t.source.x).toBeGreaterThanOrEqual(-1e-6);
          expect(t.source.y).toBeGreaterThanOrEqual(-1e-6);
          expect(t.source.x + t.source.width).toBeLessThanOrEqual(sw + 1e-6);
          expect(t.source.y + t.source.height).toBeLessThanOrEqual(sh + 1e-6);
          expect(t.rect.x).toBeGreaterThanOrEqual(box.x - 1e-6);
          expect(t.rect.x + t.rect.width).toBeLessThanOrEqual(box.x + box.width + 1e-6);
          expect(t.rect.y).toBeGreaterThanOrEqual(box.y - 1e-6);
          expect(t.rect.y + t.rect.height).toBeLessThanOrEqual(box.y + box.height + 1e-6);
        }
        // A box no larger than the floor takes one crop; a larger one meets its neighbour at the same edge of the picture (a mirror, no seam).
        const across = tiles.filter((t) => t.rect.y === tiles[0]!.rect.y);
        if (box.width <= sw * tile && box.height <= sh * tile) expect(tiles).toHaveLength(1);
        for (let i = 1; i < across.length; i += 1) {
          const before = across[i - 1]!;
          const after = across[i]!;
          expect(after.flipX).toBe(!before.flipX);
          near(before.flipX ? before.source.x : before.source.x + before.source.width, after.flipX ? after.source.x + after.source.width : after.source.x);
        }
      }
    });

    it(`${family}: a frame's band is the element's own slice_pt in the layout's unit where compose tells them, and its floor and soft edge go with it`, () => {
      const row = RAW.parts[FLOORED];
      const unit = pt / 2;
      const own = row.slice_pt * 1.5;
      const told: Piece = { part: FLOORED, pt, unit, slice_pt: own };
      const laid = lay(MADE_UP, told, BOX);
      if (laid.kind !== 'slices') throw new Error(laid.kind);
      near(laid.cut.top * laid.scale, own * unit);
      const byUnit = lay(MADE_UP, { part: FLOORED, pt, unit }, BOX);
      if (byUnit.kind !== 'slices') throw new Error(byUnit.kind);
      near(byUnit.cut.top * byUnit.scale, row.slice_pt * unit);
      const floor = floorOf(MADE_UP, told, BOX);
      if (floor === null) throw new Error('no floor');
      near(floor.rect.x - BOX.x, row.floor_inset_pt * unit * 1.5);
      near(floor.shadow, row.inner_shadow_pt * unit * 1.5);
      // The floor's own scale is the pt's, whatever the band.
      near(floor.tiles[0]!.rect.width / floor.tiles[0]!.source.width, tileOf(pt));
    });
  }

  it('lays a flat fill where the frame names one and no floor; nothing behind a hollow frame, a frame that paints its own middle, a part that is no frame', () => {
    const flat = floorOf(MADE_UP, piece(FLAT, 1), BOX);
    expect(flat).toMatchObject({ part: null, address: null, fill: RAW.parts[FLAT].floor_fill, tiles: [] });
    expect(floorOf(MADE_UP, { part: FLOORED, pt: 1, floor: false }, BOX)).toBeNull();
    expect(floorOf(MADE_UP, { part: FLAT, pt: 1, floor: false }, BOX)).toBeNull();
    expect(floorOf(MADE_UP, piece(OWN, 1), BOX)).toBeNull();
    expect(floorOf(MADE_UP, piece(FRAME, 1), BOX)).toBeNull();
    expect(floorOf(MADE_UP, piece(PLATE, 1), BOX)).toBeNull();
    expect(floorOf(MADE_UP, piece(PIECE, 1), BOX)).toBeNull();
    expect(floorOf(MADE_UP, piece(NONE, 1), BOX)).toBeNull();
    expect(floorOf(MADE_UP, undefined, BOX)).toBeNull();
    // The element's own floor wins over the part's; a floor the register does not hold is no floor.
    expect(floorOf(MADE_UP, { part: FLAT, pt: 1, floor: FLOOR }, BOX)?.part).toBe(FLOOR);
    expect(floorOf(MADE_UP, { part: FLOORED, pt: 1, floor: NONE }, BOX)).toBeNull();
  });

  it('draws a frame in a box too small for its corners with its floor and soft edge smaller by the same share', () => {
    const row = RAW.parts[FLOORED];
    const box: Rect = { ...BOX, width: (row.slice.left + row.slice.right) / 4, height: 400 };
    const laid = lay(MADE_UP, piece(FLOORED, 1), box);
    const floor = floorOf(MADE_UP, piece(FLOORED, 1), box);
    if (laid.kind !== 'slices' || floor === null) throw new Error('not laid');
    const share = (laid.scale * row.slice.top) / row.slice_pt;
    expect(share).toBeLessThan(1);
    near(floor.rect.x - box.x, row.floor_inset_pt * share);
    near(floor.shadow, row.inner_shadow_pt * share);
  });

  it('lays a floor used as a part of its own as crops of its box', () => {
    const laid = lay(MADE_UP, piece(FLOOR, 1), BOX);
    if (laid.kind !== 'tiles') throw new Error(laid.kind);
    expect(laid.tiles).toEqual(floorTiles(FLOOR_SIZE, tileOf(1), BOX));
  });

  it('the soft edge is darkest at the box\'s edge, at most half the shadow there, and fades inward to nothing', () => {
    const steps = shadowSteps(RAW.parts[FLOORED].inner_shadow_pt, 12);
    expect(steps).toHaveLength(12);
    expect(steps[0]!.from).toBe(0);
    expect(steps[0]!.share).toBeLessThanOrEqual(0.5);
    for (let i = 1; i < steps.length; i += 1) {
      expect(steps[i]!.from).toBe(steps[i - 1]!.to);
      expect(steps[i]!.share).toBeLessThan(steps[i - 1]!.share);
    }
    expect(steps[steps.length - 1]!.share).toBeLessThan(0.05);
    expect(shadowSteps(0, 12)).toEqual([]);
  });

  it('reads the face\'s features as the styles word them', () => {
    expect(MADE_UP.fonts.display?.features).toBe(styles.features);
    expect(readRegister({ ...RAW, fonts: { display: { family: 'Made Up', file: 'fonts/made-up.ttf', weights: '400 900' } } }).register.fonts.display?.features).toBeUndefined();
  });
});

describe('a frame\'s band and corner as a layout draws it (LR481: what a frame holds starts at its band)', () => {
  const frame = RAW.parts[FLOORED];
  const withBand = (band_pt: unknown, more: Record<string, unknown> = {}): KitRegister => readRegister({ ...RAW, parts: { [FRAME]: { ...RAW.parts[FRAME], band_pt, ...more } } }).register;

  it('reads the floor\'s inset for the band where the row names no band, at the part\'s corner or at the element\'s own', () => {
    expect(frameIn(MADE_UP, FLOORED)).toEqual({ corner: frame.slice_pt, band: frame.floor_inset_pt });
    const asked = frame.slice_pt / 2;
    expect(frameIn(MADE_UP, FLOORED, asked)).toEqual({ corner: asked, band: frame.floor_inset_pt / 2 });
  });

  it('reads the row\'s own band where the register names it, the widest where it names one a side, before the floor\'s inset', () => {
    const band = frame.floor_inset_pt + 1;
    expect(frameIn(withBand(band), FRAME)).toEqual({ corner: RAW.parts[FRAME].slice_pt, band });
    expect(frameIn(withBand(band, { floor_inset_pt: frame.floor_inset_pt }), FRAME)?.band).toBe(band);
    expect(frameIn(withBand([band - 1, band, band - 2, band - 1]), FRAME)?.band).toBe(band);
    expect(frameIn(withBand(band), FRAME, RAW.parts[FRAME].slice_pt * 2)).toEqual({ corner: RAW.parts[FRAME].slice_pt * 2, band: band * 2 });
    // A band that is no length is not read: the floor's inset then, or nothing.
    for (const bad of [-1, 'wide', null, [], ['wide'], Number.NaN]) {
      expect(frameIn(withBand(bad), FRAME), String(bad)).toBeNull();
      expect(frameIn(withBand(bad, { floor_inset_pt: frame.floor_inset_pt }), FRAME)?.band, String(bad)).toBe(frame.floor_inset_pt);
    }
  });

  it('gives nothing for a frame with neither, a part that is no frame, a part the register does not hold, the register of no pack', () => {
    expect(frameIn(MADE_UP, FRAME)).toBeNull();
    expect(frameIn(MADE_UP, PLATE)).toBeNull();
    expect(frameIn(MADE_UP, PIECE)).toBeNull();
    expect(frameIn(MADE_UP, NONE)).toBeNull();
    expect(frameIn(NO_KIT, FLOORED)).toBeNull();
  });

  it('the committed register names no band of a frame yet: each frame with a floor\'s inset is read by that inset (the PICK of frameIn)', () => {
    const frames = Object.entries(COMMITTED.parts).filter(([, row]) => row.kind === 'frame');
    const named = frames.filter(([, row]) => row.band_pt !== undefined).map(([name]) => name);
    console.log(`frames of the committed register: ${frames.length}; with a band of their own: ${named.length}${named.length > 0 ? ` (${named.join(', ')})` : ''}; read by the floor's inset: ${frames.filter(([name, row]) => row.band_pt === undefined && frameIn(COMMITTED, name) !== null).length}`);
    for (const [name, row] of frames) if (row.band_pt === undefined && row.floor_inset_pt !== undefined && row.slice_pt !== undefined) expect(frameIn(COMMITTED, name), name).toEqual({ corner: row.slice_pt, band: row.floor_inset_pt });
  });
});

describe('the room inside a part\'s rims (the register\'s well; SCHEMA.md l.545), in the four windows', () => {
  const TRACK_SIZE = RAW.parts[TRACK].size as [number, number];
  const TRACK_WELL = RAW.parts[TRACK].well as [number, number, number, number];
  const WELL_SIZE = RAW.parts[WELL].size as [number, number];
  const WELL_WELL = RAW.parts[WELL].well as [number, number, number, number];

  it('a bar\'s fill lies in its track\'s groove: the picture\'s px in from each side, at the scale the track is drawn at', () => {
    for (const { pt } of FAMILIES) {
      const box: Rect = { x: BOX.x, y: BOX.y, width: BOX.width, height: TRACK_SIZE[1] * pt };
      const s = box.height / TRACK_SIZE[1];
      const [left, top, right, bottom] = TRACK_WELL;
      const inner = wellOf(MADE_UP, piece(TRACK, pt), box);
      near(inner.x, box.x + left * s);
      near(inner.y, box.y + top * s);
      near(inner.x + inner.width, box.x + box.width - right * s);
      near(inner.y + inner.height, box.y + box.height - bottom * s);
    }
  });

  it('a piece laid whole gives the room inside its rims where it stands in its box', () => {
    for (const { pt } of FAMILIES) {
      const laid = lay(MADE_UP, piece(WELL, pt), BOX);
      if (laid.kind !== 'whole') throw new Error('the made-up well is laid whole');
      const s = laid.width / WELL_SIZE[0];
      const [left, top, right, bottom] = WELL_WELL;
      const inner = wellOf(MADE_UP, piece(WELL, pt), BOX);
      near(inner.x, laid.x + left * s);
      near(inner.y, laid.y + top * s);
      near(inner.width, laid.width - (left + right) * s);
      near(inner.height, laid.height - (top + bottom) * s);
    }
  });

  it('gives the rect as given where the part has no well, is no part of the register, or the tree has no pack', () => {
    for (const { pt } of FAMILIES) {
      expect(wellOf(MADE_UP, piece(PLATE, pt), BOX)).toEqual(BOX);
      expect(wellOf(MADE_UP, piece(NONE, pt), BOX)).toEqual(BOX);
      expect(wellOf(NO_KIT, piece(TRACK, pt), BOX)).toEqual(BOX);
      expect(wellOf(MADE_UP, undefined, BOX)).toEqual(BOX);
    }
  });
});

describe('the register committed in the tree (R5)', () => {
  const root = resolve(__dirname, '../..');
  const onDisk = existsSync(resolve(root, REGISTER_FILE));

  it('is the register of no pack exactly when the tree has no register.json', () => {
    if (!onDisk) expect(COMMITTED).toEqual(NO_KIT);
    else expect(Object.keys(COMMITTED.parts).length + (COMMITTED.fonts.display === undefined ? 0 : 1)).toBeGreaterThan(0);
  });

  it('has no row that cannot be drawn', () => {
    expect(COMMITTED_FAULTS).toEqual([]);
  });

  it('is named by no path from the root of a host: the built script carries the names, and the host check reads such a string as a file the site loads', () => {
    expect(REGISTER_FILE.startsWith('/')).toBe(false);
    const source = readFileSync(resolve(root, 'src/ui/kit-register.ts'), 'utf8');
    // A quoted string that starts at the root and ends as a file's name does.
    expect([...source.matchAll(/(["'`])(\/[^"'`\s]+\.[a-z0-9]+)\1/gi)].map((m) => m[2])).toEqual([]);
    // The register is read where a pack is in the tree: the relative pattern finds the same file.
    if (onDisk) expect(COMMITTED).toEqual(readRegister(JSON.parse(readFileSync(resolve(root, REGISTER_FILE), 'utf8'))).register);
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
  const kitWith = (register: KitRegister, loaded: () => boolean, picture: () => InstanceType<Pixi['Texture']> = () => pixi.Texture.WHITE): Kit => ({
    register,
    texture: () => (loaded() ? picture() : undefined),
    face: () => paint.STAND_IN_FACE,
    stamp: () => (loaded() ? 1 : 0),
    ready: Promise.resolve(),
    faults: () => [],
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
    const piecePut = lay(MADE_UP, { part: PIECE, pt: 1 }, BOX);
    if (piecePut.kind !== 'whole') throw new Error(piecePut.kind);
    near(whole.width, piecePut.width);
    near(whole.height, piecePut.height);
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

  it('draws a frame\'s floor first, the soft edge on it, the frame last; a mirror tile is turned; nothing behind a frame until its floor has loaded', () => {
    const [sw, sh] = RAW.parts[FLOOR].size;
    const big = new pixi.Texture({ source: new pixi.TextureSource({ width: sw, height: sh }) });
    const painter = new paint.ScreenPainter(kitWith(MADE_UP, () => true, () => big));
    const box: Rect = { x: 10, y: 10, width: sw, height: sh / 4 };
    painter.show({ items: [rect(FLOORED, box)], controls: [], scrolls: [] }, null, null);
    const floor = floorOf(MADE_UP, { part: FLOORED, pt: 1 }, box);
    if (floor === null) throw new Error('no floor');
    expect(floor.tiles.length).toBeGreaterThan(1);
    const kids = painter.root.children;
    expect(kids.map((kid) => kid.label)).toEqual([...floor.tiles.map(() => FLOOR), 'floor.edge', FLOORED]);
    expect(kids.map((kid) => kid.constructor)).toEqual([...floor.tiles.map(() => pixi.Sprite), pixi.Graphics, pixi.NineSliceSprite]);
    floor.tiles.forEach((tile, i) => {
      const sprite = kids[i] as InstanceType<Pixi['Sprite']>;
      near(Math.abs(sprite.scale.x), tile.rect.width / tile.source.width);
      near(Math.abs(sprite.scale.y), tile.rect.height / tile.source.height);
      expect(sprite.scale.x < 0).toBe(tile.flipX);
      expect(sprite.scale.y < 0).toBe(tile.flipY);
      near(sprite.x, tile.rect.x + tile.rect.width / 2);
      near(sprite.y, tile.rect.y + tile.rect.height / 2);
      expect([sprite.texture.frame.x, sprite.texture.frame.y, sprite.texture.frame.width, sprite.texture.frame.height].map((n) => Math.round(n * 1e6))).toEqual([tile.source.x, tile.source.y, tile.source.width, tile.source.height].map((n) => Math.round(n * 1e6)));
    });
    painter.destroy();
    // The frame has loaded and its floor has not: the frame alone.
    const half = new paint.ScreenPainter({ ...kitWith(MADE_UP, () => true), texture: (address) => (address === addressOf(RAW.parts[FLOOR].file) ? undefined : pixi.Texture.WHITE) });
    half.show({ items: [rect(FLOORED, box)], controls: [], scrolls: [] }, null, null);
    expect(half.root.children.map((kid) => kid.label)).toEqual([FLOORED]);
    // A flat fill: the fill and the edge are one Graphics under the frame.
    half.show({ items: [rect(FLAT, box)], controls: [], scrolls: [] }, null, null);
    expect(half.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics, pixi.NineSliceSprite]);
    half.destroy();
  });

  it('keeps each round tool distinct and preserves opacity until its own glyph arrives', () => {
    const names = ['reroll', 'hold', 'banish', 'skip'];
    const icons = names.map(name => 'icon.tool.' + name);
    const plain = names.map(name => 'icon.' + name);
    const known = new Set(plain.map(name => addressOf(COMMITTED.parts[name]!.file)));
    let ready = false;
    const kit: Kit = { ...kitWith(COMMITTED, () => ready),
      texture: address => ready || known.has(address) ? pixi.Texture.WHITE : undefined,
      ask: () => { throw Error('Unexpected request'); } };
    const painter = new paint.ScreenPainter(kit);
    const page = { items: icons.map(icon => rect(icon, BOX)), controls: [], scrolls: [] };
    expect(paint.asksOf(kit, page).some(address => known.has(address))).toBe(false);
    painter.show(page, null, null);
    expect(painter.root.children.map(child => child.label)).toEqual(plain);
    expect(painter.root.children.every(child => child.alpha === 0.5)).toBe(true);
    ready = true;
    painter.show(page, null, null);
    expect(painter.root.children.map(child => child.label)).toEqual(icons);
    painter.destroy();
  });

  it('backs the Level Up ribbon and tool figures with contrasting resident tags as a group', () => {
    const plates = ['ribbon.card', 'badge.count', 'badge.count.wide'];
    const tags = ['pill.pale', 'pill.dark.plain', 'pill.dark.plain'];
    const textures = new Map([...new Set([...plates, ...tags])].map(name => {
      const row = COMMITTED.parts[name]!;
      const [width, height] = row.size;
      return [addressOf(row.file), new pixi.Texture({ source: new pixi.TextureSource({ width, height }) })] as const;
    }));
    const resident = new Set(tags.map(name => addressOf(COMMITTED.parts[name]!.file)));
    let ready = false;
    let repaint!: () => void;
    const kit: Kit = { ...kitWith(COMMITTED, () => ready),
      watch: redraw => { repaint = redraw; return () => {}; },
      texture: address => ready || resident.has(address) ? textures.get(address) : undefined,
      ask: () => { throw Error('Unexpected request'); } };
    const painter = new paint.ScreenPainter(kit);
    const items = plates.map((part, i) => rect(part, { x: 0, y: 0, height: 20, width: i === 1 ? 20 : 72 }));
    const page = { items, controls: [], scrolls: [] };
    expect(paint.asksOf(kit, page).some(address => resident.has(address))).toBe(false);
    painter.show(page, null, null);
    expect(painter.root.children.map(child => child.label)).toEqual(tags);
    expect(painter.root.children.every(child => child.alpha === 0.5)).toBe(true);
    painter.show(page, null, null, [], true);
    ready = true;
    repaint();
    expect(painter.root.children.map(child => child.label)).toEqual(tags);
    painter.show(page, null, null);
    expect(painter.root.children.map(child => child.label)).toEqual(plates);
    painter.destroy();
    for (const texture of textures.values()) texture.destroy(true);
  });

  it('keeps the Level Up card and reading rail pale until parchment arrives', () => {
    const names = ['floor.parchment', 'pill.pale', 'card.frame.default'];
    const textures = new Map(names.map(name => {
      const row = COMMITTED.parts[name]!;
      const [width, height] = row.size;
      return [addressOf(row.file), new pixi.Texture({ source: new pixi.TextureSource({ width, height }) })] as const;
    }));
    const paper = addressOf(COMMITTED.parts['floor.parchment']!.file);
    const tag = addressOf(COMMITTED.parts['pill.pale']!.file);
    const frame = addressOf(COMMITTED.parts['card.frame.default']!.file);
    const pending = new Set([paper, frame]);
    let stamp = 0;
    const kit: Kit = { ...kitWith(COMMITTED, () => true), stamp: () => stamp,
      texture: address => pending.has(address) ? undefined : textures.get(address),
      ask: () => { throw Error('Unexpected request'); } };
    const painter = new paint.ScreenPainter(kit);
    const page = { items: [rect('card.frame.default', BOX), rect('floor.parchment', BOX)], controls: [], scrolls: [] };
    expect(paint.asksOf(kit, page)).not.toContain(tag);
    painter.show(page, null, null);
    const labels = () => painter.root.children.map(child => child.label);
    expect(labels()).toEqual(['pill.pale', 'floor.edge', 'pill.pale']);
    pending.delete(frame);
    stamp++;
    painter.show(page, null, null);
    expect(labels()).toEqual(['pill.pale', 'floor.edge', 'card.frame.default', 'pill.pale']);
    pending.delete(paper);
    pending.add(frame);
    stamp++;
    painter.show(page, null, null);
    expect(labels().filter((name, i, all) => name !== all[i - 1]))
      .toEqual(['floor.parchment', 'floor.edge', 'floor.parchment']);
    pending.delete(frame);
    stamp++;
    painter.show(page, null, null);
    // The full-size floor can use more than one mirrored tile per box.
    expect(labels().filter((name, i, all) => name !== all[i - 1]))
      .toEqual(['floor.parchment', 'floor.edge', 'card.frame.default', 'floor.parchment']);
    painter.destroy();
    for (const texture of textures.values()) texture.destroy(true);
  });

  it('loads nothing for the register of no pack, and nothing outside a browser', async () => {
    const kit = paint.kitOf(MADE_UP);
    await kit.ready;
    expect(kit.faults()).toEqual([]);
    expect(kit.face()).toBe(paint.STAND_IN_FACE);
    expect(kit.stamp()).toBe(0);
    expect(addressesOf(MADE_UP).every((address) => kit.texture(address) === undefined)).toBe(true);
  });
});
