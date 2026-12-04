// The icons drawn as filled shapes in the label's colour (a stepper's two arrows; G's mail of Dec 3, 2026,
// 2:42 PM MT: the record's compose.py l.1320 to l.1329 asks `icon.step_left` and `icon.step_right`, no register
// holds them yet; src/ui/icon-strokes.ts `FILLED_ICONS`): each is drawn from its glyph in src/data/ui/icons.json,
// read by name. The made-up glyphs, boxes and colours of this file are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import icons from '../../src/data/ui/icons.json';
import type { Item } from '../../src/ui/compose';
import { FILLED_ICONS, GLYPH_BOX, glyphOf, iconShapes, iconStrokes, shapesOf, STROKED_ICONS, strokesOf } from '../../src/ui/icon-strokes';
import { NO_KIT, readRegister, type KitRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { patience } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

const GLYPHS: Record<string, string> = icons.glyphs;
const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-9);
const BOXES: Rect[] = [{ x: 100, y: 60, width: 48, height: 48 }, { x: 3.5, y: 7.25, width: 17.3, height: 17.3 }, { x: 0, y: 0, width: 90, height: 30 }, { x: 10, y: 20, width: 30, height: 90 }];

describe('a glyph read as filled shapes', () => {
  it('reads a path of moves and straight lines ended by its one close, absolute and relative; the close is not a corner', () => {
    expect(shapesOf("<path d='M16 4 7 12l9 8Z' stroke='none'/>")).toEqual([[[16, 4], [7, 12], [16, 20]]]);
    expect(shapesOf("<path d='m1 2 3 4H9V0z' stroke='none'/><path d=\"M0,0L4,0 4,4 0,4Z \" stroke=\"none\"/>")).toEqual([[[1, 2], [4, 6], [9, 6], [9, 0]], [[0, 0], [4, 0], [4, 4], [0, 4]]]);
  });

  it('gives null for a glyph that is not closed shapes of straight lines: a stroke, an open path, a curve, a circle, two runs in a path, two corners, a fill of its own, words it cannot read', () => {
    for (const glyph of [
      "<path d='M0 0L4 0 4 4Z' fill='none' stroke-width='2'/>",
      "<path d='M0 0L4 0 4 4Z'/>",
      "<path d='M0 0L4 0 4 4Z' stroke='none' fill='none'/>",
      "<path d='M0 0L4 0 4 4Z' stroke='none' fill='#fff'/>",
      "<path d='M0 0L4 0 4 4Z' stroke='none' stroke-width='2'/>",
      "<path d='M0 0L4 0 4 4' stroke='none'/>",
      "<path d='M0 0L4 0Z' stroke='none'/>",
      "<path d='M0 0L4 0 4 4ZM8 8L9 8 9 9Z' stroke='none'/>",
      "<path d='M0 0L4 0 4 4M8 8L9 8 9 9Z' stroke='none'/>",
      "<path d='M0 0C1 1 2 2 3 3Z' stroke='none'/>",
      "<path d='Z' stroke='none'/>",
      "<path stroke='none'/>",
      "<circle cx='12' cy='7' r='1.6' stroke='none'/>",
      "<path d='M0 0L4 0 4 4Z' stroke='none'/><circle cx='12' cy='7' r='1.6' stroke='none'/>",
      "<path d='M0 0L4 0 4 4Z' stroke='none'/> and words",
      '',
    ]) expect(shapesOf(glyph), glyph).toBeNull();
  });
});

describe('the icons drawn as filled shapes (a stepper\'s two arrows)', () => {
  it('each has a glyph in the data that is closed shapes and no strokes, every corner inside the glyph\'s box; none is an icon by strokes', () => {
    expect(FILLED_ICONS.length).toBeGreaterThan(0);
    for (const part of FILLED_ICONS) {
      expect(STROKED_ICONS).not.toContain(part);
      const glyph = glyphOf(part);
      expect(glyph, part).toBeDefined();
      expect(strokesOf(glyph!), part).toBeNull();
      const shapes = shapesOf(glyph!);
      expect(shapes, part).not.toBeNull();
      expect(shapes!.length).toBe([...glyph!.matchAll(/[Zz]/g)].length);
      for (const points of shapes!) for (const [x, y] of points) for (const v of [x, y]) {
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(GLYPH_BOX);
      }
      console.log(`icons as shapes: ${part}: ${shapes!.length} shape of ${shapes!.map((s) => s.length).join(' and ')} corners, x ${Math.min(...shapes!.flat().map(([x]) => x))} to ${Math.max(...shapes!.flat().map(([x]) => x))} of ${GLYPH_BOX}`);
    }
  });

  it('lies as large as the icon\'s box holds, centred; no other icon is drawn as shapes, and none in a box of no size', () => {
    for (const part of FILLED_ICONS) {
      const own = shapesOf(glyphOf(part)!)!;
      for (const box of BOXES) {
        const scale = Math.min(box.width, box.height) / GLYPH_BOX;
        const laid = iconShapes(part, box)!;
        expect(laid.length).toBe(own.length);
        laid.forEach((points, s) => {
          expect(points.length).toBe(own[s]!.length);
          points.forEach(([x, y], p) => {
            // The glyph's middle lies on the box's middle.
            near(x - (box.x + box.width / 2), (own[s]![p]![0] - GLYPH_BOX / 2) * scale);
            near(y - (box.y + box.height / 2), (own[s]![p]![1] - GLYPH_BOX / 2) * scale);
            expect(x).toBeGreaterThanOrEqual(box.x);
            expect(x).toBeLessThanOrEqual(box.x + box.width);
            expect(y).toBeGreaterThanOrEqual(box.y);
            expect(y).toBeLessThanOrEqual(box.y + box.height);
          });
        });
      }
      expect(iconShapes(part, { x: 0, y: 0, width: 0, height: 10 })).toBeNull();
      expect(iconShapes(part, { x: 0, y: 0, width: 10, height: 0 })).toBeNull();
      expect(iconStrokes(part, BOXES[0]!)).toBeNull();
    }
    for (const name of Object.keys(GLYPHS)) if (!FILLED_ICONS.includes(`icon.${name}`)) expect(iconShapes(`icon.${name}`, BOXES[0]!), name).toBeNull();
    expect(iconShapes('icon.made_up', BOXES[0]!)).toBeNull();
  });

  it('the composed lists hold steppers: the files that ask the two arrows are counted', () => {
    let steppers = 0;
    const files = new Set<string>();
    const named = new Map(FILLED_ICONS.map((part) => [part, 0]));
    for (const screen of screenFolders()) {
      for (const { name, file } of layoutsOf(screen)) {
        for (const { el } of everyElement(file)) {
          if (el.role === 'stepper') { steppers += 1; files.add(`${screen}/${name}`); }
          if (el.icon !== undefined && named.has(el.icon)) named.set(el.icon, named.get(el.icon)! + 1);
        }
      }
    }
    console.log(`icons as shapes: ${steppers} steppers in ${files.size} files of ${new Set([...files].map((f) => f.split('/')[0])).size} screens; named as an element's own icon: ${[...named].map(([part, n]) => `${part} ${n}`).join(', ')}`);
    expect(steppers).toBeGreaterThan(0);
  }, patience('paintFilledNamed'));
});

describe('the painter draws an icon as filled shapes', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Drawn = { action: string; data: { style: { color: number; alpha: number }; path: { instructions: { action: string; data: unknown[] }[] } } };
  let pixi: Pixi;
  let paint: Paint;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const INK = { color: 0x123456, alpha: 0.8 };
  const TOLD = { color: 0x654321, alpha: 0.6 };
  const ALPHA = 0.5;
  const BOX = BOXES[0]!;
  // What compose.ts lays for an icon alone: its box (no face), then the stand-in ring on the same box in the plate's ink.
  const box = (part: string, rect: Rect = BOX): Item & { kind: 'rect' } => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: ALPHA, piece: { part, pt: 1 } });
  const ring = (rect: Rect = BOX): Item => ({ kind: 'ring', rect, fill: null, stroke: INK, strokeW: 2, radius: 0, alpha: ALPHA });
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const drawnOf = (g: unknown): Drawn[] => (g as { context: { instructions: Drawn[] } }).context.instructions;
  const shown = (register: KitRegister, items: Item[]) => {
    const painter = new paint.ScreenPainter(kitOf(register));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  /** The corners of every closed shape a Graphics filled, in order. */
  const cornersOf = (d: Drawn): number[][] => d.data.path.instructions.filter((i) => i.action === 'poly').map((i) => { expect(i.data[1]).toBe(true); return i.data[0] as number[]; });

  it('in the colour the composer tells on its box (`ink`), no ring asked; else in the ink of the stand-in ring on its box, the ring left out: one fill a shape, no line', () => {
    for (const part of FILLED_ICONS) {
      const shapes = iconShapes(part, BOX)!;
      for (const [items, ink, kids] of [
        [[{ ...box(part), ink: TOLD }], TOLD, 1],
        [[{ ...box(part), ink: TOLD }, ring()], TOLD, 1],
        [[{ ...box(part), ink: TOLD }, ring(BOXES[1]!)], TOLD, 2],
        [[box(part), ring()], INK, 1],
      ] as [Item[], { color: number; alpha: number }, number][]) {
        const painter = shown(NO_KIT, items);
        expect(painter.root.children.length).toBe(kids);
        expect([painter.root.children[0]!.constructor, painter.root.children[0]!.label]).toEqual([pixi.Graphics, part]);
        const drawn = drawnOf(painter.root.children[0]);
        expect(drawn.map((d) => [d.action, d.data.style.color, d.data.style.alpha])).toEqual(shapes.map(() => ['fill', ink.color, ink.alpha * ALPHA]));
        drawn.forEach((d, s) => expect(cornersOf(d)).toEqual([shapes[s]!.flat()]));
        painter.destroy();
      }
    }
  });

  it('with no colour told and no ring on its box it draws nothing; a picture of the same name in the register comes first', () => {
    const part = FILLED_ICONS[0]!;
    for (const items of [[box(part)], [box(part), ring(BOXES[1]!)], [box(part), { ...ring(), stroke: null }]] as Item[][]) {
      const painter = shown(NO_KIT, items);
      expect(painter.root.children.map((kid) => kid.label)).not.toContain(part);
      painter.destroy();
    }
    const { register } = readRegister({ version: 1, fonts: {}, parts: { [part]: { file: 'kit/made_up.icon.webp', size: [64, 64], kind: 'piece' } } });
    const painter = shown(register, [{ ...box(part), ink: TOLD }]);
    expect(painter.root.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, part]]);
    painter.destroy();
  });
});
