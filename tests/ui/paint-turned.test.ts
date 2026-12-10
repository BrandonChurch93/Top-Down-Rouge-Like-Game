// A part the register marks `turned` (the lead's mail of Dec 3, 2026, 9:21 AM MT, R61; SCHEMA.md l.459: the
// picture is an upright strip, the scroll bar, read lying down, its top at the left) is laid turned
// (src/ui/kit-register.ts `lay`, the painter). The committed register marks none yet: the test stands on a made
// one. The made-up sizes, sides and boxes of this file are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, lay, readRegister, type KitPart, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import { wholeBox } from '../../src/ui/whole-px';
import type { Rect } from '../../src/ui/window-rule';

// The file stands upright: narrow and tall. As read it lies: long and low.
const UPRIGHT: [number, number] = [20, 200];
const LYING: [number, number] = [UPRIGHT[1], UPRIGHT[0]];
const SIDES = { left: 2, top: 1, right: 3, bottom: 4 };
const rowsOf = (size: [number, number], turned: boolean): Record<string, KitPart> => {
  const mark = turned ? { turned: true } : {};
  return {
    'made.plate': { file: 'kit/made.plate.webp', size, kind: 'plate', caps: [30, 40], bleed: SIDES, ...mark },
    'made.plain': { file: 'kit/made.plain.webp', size, kind: 'plate', caps: [30, 40], ...mark },
    'made.frame': { file: 'kit/made.frame.webp', size, kind: 'frame', slice: { left: 5, top: 6, right: 7, bottom: 8 }, slice_pt: 3, middle: 'own', ...mark },
    'made.piece': { file: 'kit/made.piece.webp', size, kind: 'piece', bleed: SIDES, ...mark },
  };
};
const made = (size: [number, number], turned: boolean): KitRegister => {
  const read = readRegister({ version: 1, fonts: {}, parts: rowsOf(size, turned) });
  expect(read.faults).toEqual([]);
  return read.register;
};
const TURNED = made(UPRIGHT, true);
const AS_READ = made(LYING, false);
const PARTS = Object.keys(rowsOf(UPRIGHT, true));
const BOXES: Rect[] = [{ x: 100, y: 60, width: 300, height: 10 }, { x: 3.5, y: 7.25, width: 40, height: 40 }, { x: 0, y: 0, width: 12, height: 90 }];
const PIECES = (part: string): Piece[] => [{ part, pt: 1 }, { part, pt: 2, unit: 3 }, { part, pt: 2, slice_pt: 5 }];

describe('a turned part is laid as its picture is read, lying down', () => {
  it('lies as the same picture painted lying would, and tells the painter it is turned; a part not marked is not', () => {
    for (const part of PARTS) for (const box of BOXES) for (const piece of PIECES(part)) {
      const lying = lay(AS_READ, piece, box);
      expect(lying.kind).not.toBe('stand_in');
      expect('turned' in lying).toBe(false);
      expect(lay(TURNED, piece, box)).toEqual({ ...lying, turned: true });
    }
  });

  it('a row turned by a word that is no yes or no is no row', () => {
    const read = readRegister({ version: 1, fonts: {}, parts: { 'made.piece': { file: 'kit/made.piece.webp', size: UPRIGHT, kind: 'piece', turned: 'yes' } } });
    expect(read.faults.length).toBe(1);
    expect(read.register.parts['made.piece']).toBeUndefined();
  });

  it('the committed register: how many parts it marks turned', () => {
    const turned = Object.entries(COMMITTED.parts).filter(([, row]) => row.turned === true).map(([name]) => name);
    console.log(`turned: the committed register marks ${turned.length} of its ${Object.keys(COMMITTED.parts).length} parts turned${turned.length > 0 ? `: ${turned.join(', ')}` : ''}`);
    for (const name of turned) expect(lay(COMMITTED, { part: name, pt: 1 }, BOXES[0]!).kind).not.toBe('stand_in');
  });
});

describe('the painter lays a turned part\'s file a quarter back', () => {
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

  const item = (piece: Piece, rect: Rect): Item => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece });
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  type Kid = { label: string; rotation: number; scale: { x: number; y: number }; width: number; height: number; leftWidth: number; topHeight: number; rightWidth: number; bottomHeight: number; texture: { width: number; height: number }; updateLocalTransform(): void; localTransform: { apply(p: { x: number; y: number }): { x: number; y: number } }; constructor: unknown };
  const shown = (register: KitRegister, piece: Piece, rect: Rect) => {
    const painter = new paint.ScreenPainter(kitOf(register));
    painter.show({ items: [item(piece, rect)], controls: [], scrolls: [] }, null, null);
    const kids = (painter.root as unknown as { children: Kid[] }).children;
    expect(kids.map((kid) => kid.label)).toEqual([piece.part]);
    return { painter, kid: kids[0]! };
  };
  const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-9);
  /** Where a corner of the file (its shares across and down) lies on the screen. */
  const cornerOf = (kid: Kid, across: number, down: number, size: { w: number; h: number }): { x: number; y: number } => {
    kid.updateLocalTransform();
    return kid.localTransform.apply({ x: across * size.w, y: down * size.h });
  };

  it('a plate or a frame: the file\'s top lies at the read picture\'s left, its right at the top; its sides are the read picture\'s, turned with it', () => {
    for (const part of PARTS.filter((name) => TURNED.parts[name]!.kind !== 'piece')) for (const box of BOXES) for (const piece of PIECES(part)) {
      // A picture laid by its slices is drawn on the box of whole pixels (src/ui/whole-px.ts; tests/ui/paint-whole-px.test.ts).
      const laid = lay(TURNED, piece, wholeBox(box));
      if (laid.kind !== 'slices') throw new Error('a plate or a frame is laid by its slices');
      const { painter, kid } = shown(TURNED, piece, box);
      expect(kid.constructor).toBe(pixi.NineSliceSprite);
      near(kid.rotation, -Math.PI / 2);
      // The file's own sides: its left is the read picture's foot, its top the left, its right the top, its foot the right.
      expect([kid.leftWidth, kid.topHeight, kid.rightWidth, kid.bottomHeight]).toEqual([laid.cut.bottom, laid.cut.left, laid.cut.top, laid.cut.right]);
      // The file in its own shape, before the turn: as wide as the read picture is high.
      const size = { w: laid.height, h: laid.width };
      const [left, top, right, foot] = [laid.x, laid.y, laid.x + laid.width * laid.scale, laid.y + laid.height * laid.scale];
      for (const [across, down, x, y] of [[0, 0, left, foot], [1, 0, left, top], [0, 1, right, foot], [1, 1, right, top]] as const) {
        const at = cornerOf(kid, across, down, size);
        near(at.x, x);
        near(at.y, y);
      }
      painter.destroy();
      // The same picture painted lying is laid with no turn, on the same box.
      const flat = shown(AS_READ, piece, box);
      expect(flat.kid.rotation).toBe(0);
      expect([flat.kid.leftWidth, flat.kid.topHeight, flat.kid.rightWidth, flat.kid.bottomHeight]).toEqual([laid.cut.left, laid.cut.top, laid.cut.right, laid.cut.bottom]);
      for (const [across, down, x, y] of [[0, 0, left, top], [1, 1, right, foot]] as const) {
        const at = cornerOf(flat.kid, across, down, { w: laid.width, h: laid.height });
        near(at.x, x);
        near(at.y, y);
      }
      flat.painter.destroy();
    }
  });

  it('a piece laid whole: the same turn, in the box the read picture takes', () => {
    for (const box of BOXES) {
      const piece: Piece = { part: 'made.piece', pt: 1 };
      const laid = lay(TURNED, piece, box);
      if (laid.kind !== 'whole') throw new Error('a piece is laid whole');
      const { painter, kid } = shown(TURNED, piece, box);
      expect(kid.constructor).toBe(pixi.Sprite);
      near(kid.rotation, -Math.PI / 2);
      const size = { w: kid.texture.width, h: kid.texture.height };
      const [left, top, right, foot] = [laid.x, laid.y, laid.x + laid.width, laid.y + laid.height];
      for (const [across, down, x, y] of [[0, 0, left, foot], [1, 0, left, top], [0, 1, right, foot], [1, 1, right, top]] as const) {
        const at = cornerOf(kid, across, down, size);
        near(at.x, x);
        near(at.y, y);
      }
      painter.destroy();
    }
  });
});
