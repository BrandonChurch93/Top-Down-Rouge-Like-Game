// An icon the register draws in one ink (RULINGS-G2 P2C-147 (i); compose.py l.148: "an icon's ink given one
// colour by code, its shape (alpha) kept; a STAND-IN until it is painted"): the row says `ink: true` and gives
// `ink_colour`; the painter lays the row's picture and gives every pixel of it that colour, its alpha kept.
// The made-up names, sizes, boxes and colours of this file are no number and no word of the game.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { COMMITTED, inkMatrix, lay, readRegister, wellShape, type KitRegister, type Piece } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

/** The time a walk of every carried file may take, in ms: a test's patience, not a number of the game. */
const WALK_MS = 60_000;

const BASE = 'made.icon';
const INKED = 'made.icon.inked';
const PLATE = 'made.plate.inked';
const UNSAID = 'made.icon.unsaid';
const NO_COLOUR = 'made.icon.no_colour';
const BAD_COLOUR = 'made.icon.bad_colour';
const BAD_WORD = 'made.icon.bad_word';
const INK = '#3366cc';
const read = readRegister({
  version: 1,
  fonts: {},
  parts: {
    [BASE]: { file: 'kit/made.icon.png', size: [40, 20], kind: 'piece' },
    [INKED]: { file: 'kit/made.icon.png', size: [40, 20], kind: 'piece', copy_of: BASE, ink: true, ink_colour: INK },
    [PLATE]: { file: 'kit/made.plate.png', size: [300, 40], kind: 'plate', caps: [30, 40], well: [9, 9, 29, 11], well_mask: 'kit/made.plate.well.png', ink: true, ink_colour: INK },
    [UNSAID]: { file: 'kit/made.icon.png', size: [40, 20], kind: 'piece', ink: false, ink_colour: INK },
    [NO_COLOUR]: { file: 'kit/made.icon.png', size: [40, 20], kind: 'piece', ink: true },
    [BAD_COLOUR]: { file: 'kit/made.icon.png', size: [40, 20], kind: 'piece', ink: true, ink_colour: 'blue' },
    [BAD_WORD]: { file: 'kit/made.icon.png', size: [40, 20], kind: 'piece', ink: 'yes', ink_colour: INK },
  },
});
const MADE: KitRegister = read.register;
const BOX: Rect = { x: 100, y: 60, width: 80, height: 80 };
const piece = (part: string): Piece => ({ part, pt: 1 });
const inkOf = (part: string, register = MADE): string | undefined => {
  const laid = lay(register, piece(part), BOX);
  return laid.kind === 'whole' || laid.kind === 'slices' ? laid.ink : undefined;
};

describe('a part the register draws in one ink', () => {
  it('is laid as its picture is laid, with the row\'s colour told; a row that does not say ink tells none', () => {
    expect(inkOf(INKED)).toBe(INK);
    expect(inkOf(PLATE)).toBe(INK);
    expect(inkOf(BASE)).toBeUndefined();
    expect(inkOf(UNSAID)).toBeUndefined();
    const { ink: _ink, ...inked } = lay(MADE, piece(INKED), BOX) as { ink?: string };
    expect(inked).toEqual({ ...lay(MADE, piece(BASE), BOX), part: INKED });
  });

  it('a row that says ink and gives no colour of the form #RRGGBB, or says it by a word that is no yes or no, is no row: no colour is made up', () => {
    for (const name of [NO_COLOUR, BAD_COLOUR, BAD_WORD]) {
      expect(MADE.parts[name], name).toBeUndefined();
      expect(read.faults.some((fault) => fault.startsWith(`${name} `)), name).toBe(true);
      expect(lay(MADE, piece(name), BOX).kind).toBe('stand_in');
    }
    expect(read.faults.length).toBe(3);
  });

  it('the matrix gives red, green and blue the ink\'s own, whatever the picture\'s, and keeps the picture\'s alpha', () => {
    const m = inkMatrix(INK);
    const ROWS = 4, COLS = 5, MOST = 255;
    expect(m.length).toBe(ROWS * COLS);
    const on = (rgba: number[]): number[] => Array.from({ length: ROWS }, (_, r) => rgba.reduce((sum, c, i) => sum + c * m[r * COLS + i]!, 0) + m[r * COLS + COLS - 1]!);
    const want = [1, 3, 5].map((at) => Number.parseInt(INK.slice(at, at + 2), 16) / MOST);
    for (const rgba of [[0, 0, 0, 1], [1, 1, 1, 1], [0.9, 0.2, 0.4, 0.5], [0.3, 0.3, 0.3, 0]]) {
      expect(on(rgba)).toEqual([...want, rgba[3]]);
    }
  });

  it('the shape of an inked track\'s well is laid in its own colours, not in the ink', () => {
    const shape = wellShape(MADE, piece(PLATE), { x: 0, y: 0, width: 600, height: 20 });
    expect(shape).not.toBeNull();
    expect((shape as { ink?: string }).ink).toBeUndefined();
  });

  it('the committed register: its rows in an ink each give a colour, and how many drawn parts of the carried files ask one', () => {
    const inked = Object.entries(COMMITTED.parts).filter(([, row]) => row.ink === true).map(([name]) => name).sort();
    for (const name of inked) expect(inkOf(name, COMMITTED), name).toMatch(/^#[0-9a-fA-F]{6}$/);
    const asks = new Map<string, number>();
    const screens = new Map<string, Set<string>>();
    for (const screen of screenFolders()) for (const { file } of layoutsOf(screen)) {
      for (const { el } of everyElement(file)) {
        for (const name of [el.part, (el as { icon?: unknown }).icon]) {
          if (typeof name !== 'string' || !inked.includes(name)) continue;
          asks.set(name, (asks.get(name) ?? 0) + 1);
          screens.set(name, (screens.get(name) ?? new Set<string>()).add(screen));
        }
      }
    }
    console.log(`ink: the committed register holds ${inked.length} rows in one ink: ${inked.map((name) => `${name} ${COMMITTED.parts[name]!.ink_colour}, asked ${asks.get(name) ?? 0} times in ${screens.get(name)?.size ?? 0} screens`).join('; ') || 'none'}`);
    expect(inked.length).toBeGreaterThanOrEqual(0);
  }, WALK_MS);
});

describe('the painter draws a part in its ink', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none, and no canvas.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    pixi.DOMAdapter.set({ ...pixi.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) } as unknown as Parameters<typeof pixi.DOMAdapter.set>[0]);
  });

  const kit = (): Kit => ({ register: MADE, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: [] }) as unknown as Kit;
  const icon = (part: string): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, piece: piece(part) });
  type Kid = { constructor: unknown; label: string; filters: unknown; children: Kid[] };
  const drawn = (part: string): { painter: { destroy(): void }; kids: Kid[] } => {
    const painter = new paint.ScreenPainter(kit());
    painter.show({ items: [icon(part)], controls: [], scrolls: [] }, null, null);
    return { painter, kids: (painter.root as unknown as Kid).children };
  };
  const filtersOf = (kid: Kid): unknown[] => (Array.isArray(kid.filters) ? kid.filters : kid.filters === null || kid.filters === undefined ? [] : [kid.filters]);

  it('the picture of a row in an ink carries one colour matrix, the ink\'s; the picture it is a copy of carries none', () => {
    const inked = drawn(INKED);
    expect(inked.kids.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, INKED]]);
    const filters = filtersOf(inked.kids[0]!);
    expect(filters.length).toBe(1);
    expect(filters[0]).toBeInstanceOf(pixi.ColorMatrixFilter);
    expect(Array.from((filters[0] as { matrix: ArrayLike<number> }).matrix)).toEqual(inkMatrix(INK));
    inked.painter.destroy();

    const base = drawn(BASE);
    expect(base.kids.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, BASE]]);
    expect(filtersOf(base.kids[0]!).length).toBe(0);
    base.painter.destroy();
  });

  it('a plate in an ink is its slices with the same matrix', () => {
    const plate = drawn(PLATE);
    expect(plate.kids.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.NineSliceSprite, PLATE]]);
    expect(Array.from((filtersOf(plate.kids[0]!)[0] as { matrix: ArrayLike<number> }).matrix)).toEqual(inkMatrix(INK));
    plate.painter.destroy();
  });
});
