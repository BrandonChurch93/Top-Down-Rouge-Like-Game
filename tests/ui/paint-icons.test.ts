// The icons the slicing record draws by strokes in the label's colour (the lead's mail of Dec 3, 2026, 9:21 AM MT,
// point 3; src/ui/icon-strokes.ts): icon.arrow and icon.plus are drawn from their glyphs in src/data/ui/icons.json,
// read by name. The made-up glyphs and boxes of this file are no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import icons from '../../src/data/ui/icons.json';
import type { Item } from '../../src/ui/compose';
import { GLYPH_BOX, glyphOf, iconStrokes, STROKED_ICONS, strokesOf } from '../../src/ui/icon-strokes';
import { NO_KIT, readRegister, type KitRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { patience } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';


const GLYPHS: Record<string, string> = icons.glyphs;
const near = (a: number, b: number): void => expect(Math.abs(a - b)).toBeLessThan(1e-9);
const BOXES: Rect[] = [{ x: 100, y: 60, width: 48, height: 48 }, { x: 3.5, y: 7.25, width: 17.3, height: 17.3 }, { x: 0, y: 0, width: 90, height: 30 }, { x: 10, y: 20, width: 30, height: 90 }];

describe('a glyph read as strokes', () => {
  it('reads moves and straight lines, absolute and relative, and the pairs after a move as lines', () => {
    expect(strokesOf("<path d='M1 2 3 4l1 1H9V0h-2v3' fill='none' stroke-width='2'/>")).toEqual([{ width: 2, points: [[1, 2], [3, 4], [4, 5], [9, 5], [9, 0], [7, 0], [7, 3]] }]);
    expect(strokesOf("<path d='m1 2 3 4M5.5 5.5l13 13M18.5 5.5l-13 13' fill='none' stroke-width='1.5'/>")).toEqual([
      { width: 1.5, points: [[1, 2], [4, 6]] }, { width: 1.5, points: [[5.5, 5.5], [18.5, 18.5]] }, { width: 1.5, points: [[18.5, 5.5], [5.5, 18.5]] },
    ]);
    expect(strokesOf("<path d='M0,0L4,0' fill='none' stroke-width='1'/><path d=\"M0 1.5.5 2\" fill=\"none\" stroke-width=\"3\"/>")).toEqual([{ width: 1, points: [[0, 0], [4, 0]] }, { width: 3, points: [[0, 1.5], [0.5, 2]] }]);
  });

  it('gives null for a glyph that is not strokes of straight lines: a filled shape, a circle, a curve, a closed path, a path with no line width, a move alone, words it cannot read', () => {
    for (const glyph of [
      "<path d='M0 0L4 0' stroke='none'/>",
      "<path d='M0 0L4 0' stroke-width='2'/>",
      "<path d='M0 0L4 0' fill='none'/>",
      "<path d='M0 0L4 0' fill='none' stroke-width='0'/>",
      "<circle cx='12' cy='12' r='9' fill='none' stroke-width='2'/>",
      "<path d='M0 0L4 0' fill='none' stroke-width='2'/><circle cx='12' cy='7' r='1.6' stroke='none'/>",
      "<path d='M8 10V8a4 4 0 0 1 8 0v2' fill='none' stroke-width='2'/>",
      "<path d='M0 0C1 1 2 2 3 3' fill='none' stroke-width='2'/>",
      "<path d='M12 3 22 20H2Z' fill='none' stroke-width='2'/>",
      "<path d='M0 0' fill='none' stroke-width='2'/>",
      "<path d='L4 0' fill='none' stroke-width='2'/>",
      "<path d='4 0 M1 1 2 2' fill='none' stroke-width='2'/>",
      "<path d='M0 0L4' fill='none' stroke-width='2'/>",
      "<path d='M0 0L' fill='none' stroke-width='2'/>",
      "<path d='M0 0L4 0' fill='none' stroke-width='2'/> and words",
      '',
    ]) expect(strokesOf(glyph), glyph).toBeNull();
  });
});

describe('the icons drawn by strokes (icon.arrow, icon.plus)', () => {
  it('each has a glyph in the data that is strokes, every point of it inside the glyph\'s box with half its line', () => {
    expect(STROKED_ICONS.length).toBeGreaterThan(0);
    for (const part of STROKED_ICONS) {
      const glyph = glyphOf(part);
      expect(glyph, part).toBeDefined();
      const strokes = strokesOf(glyph!);
      expect(strokes, part).not.toBeNull();
      // One stroke a move of the glyph's paths, its width the path's own.
      expect(strokes!.length).toBe([...glyph!.matchAll(/[Mm]/g)].length);
      const widths = [...glyph!.matchAll(/stroke-width='([^']*)'/g)].map((m) => Number(m[1]));
      for (const stroke of strokes!) {
        expect(widths).toContain(stroke.width);
        for (const [x, y] of stroke.points) for (const v of [x, y]) {
          expect(v - stroke.width / 2).toBeGreaterThanOrEqual(0);
          expect(v + stroke.width / 2).toBeLessThanOrEqual(GLYPH_BOX);
        }
      }
      console.log(`icons by strokes: ${part}: ${strokes!.length} strokes of ${strokes!.map((s) => s.points.length).join(' and ')} points`);
    }
  });

  it('a name is read through the data\'s aliases; a part that is no icon, or has no glyph, has none', () => {
    const aliases = Object.entries(icons.aliases);
    // An alias leads to a glyph: over aliases that lead to none the line below holds none equal to none.
    expect(aliases.filter(([, to]) => Object.hasOwn(GLYPHS, to)).length).toBeGreaterThan(0);
    for (const [alias, to] of aliases) expect(glyphOf(`icon.${alias}`)).toBe(GLYPHS[to]);
    for (const name of Object.keys(GLYPHS)) expect(glyphOf(`icon.${name}`)).toBeDefined();
    expect(glyphOf('icon.made_up')).toBeUndefined();
    expect(glyphOf('icon.toString')).toBeUndefined();
    expect(glyphOf(Object.keys(GLYPHS)[0]!)).toBeUndefined();
  });

  it('lies as large as the icon\'s box holds, centred, its lines at the same scale; no other icon is drawn by strokes, and none in a box of no size', () => {
    for (const part of STROKED_ICONS) {
      const own = strokesOf(glyphOf(part)!)!;
      for (const box of BOXES) {
        const scale = Math.min(box.width, box.height) / GLYPH_BOX;
        const laid = iconStrokes(part, box)!;
        expect(laid.length).toBe(own.length);
        laid.forEach((stroke, s) => {
          near(stroke.width, own[s]!.width * scale);
          stroke.points.forEach(([x, y], p) => {
            // The glyph's middle lies on the box's middle.
            near(x - (box.x + box.width / 2), (own[s]!.points[p]![0] - GLYPH_BOX / 2) * scale);
            near(y - (box.y + box.height / 2), (own[s]!.points[p]![1] - GLYPH_BOX / 2) * scale);
            expect(x).toBeGreaterThanOrEqual(box.x);
            expect(x).toBeLessThanOrEqual(box.x + box.width);
            expect(y).toBeGreaterThanOrEqual(box.y);
            expect(y).toBeLessThanOrEqual(box.y + box.height);
          });
        });
      }
      for (const none of [{ x: 0, y: 0, width: 0, height: 10 }, { x: 0, y: 0, width: 10, height: 0 }]) expect(iconStrokes(part, none), JSON.stringify(none)).toBeNull();
    }
    for (const name of Object.keys(GLYPHS)) if (!STROKED_ICONS.includes(`icon.${name}`)) expect(iconStrokes(`icon.${name}`, BOXES[0]!), name).toBeNull();
  });

  it('in the carried layouts: how many elements name each, alone (drawn now) and beside words (the composer tells no box for it: the painter lays it with its word)', () => {
    const count = new Map(STROKED_ICONS.map((part) => [part, { alone: 0, beside: 0, files: new Set<string>() }]));
    for (const screen of screenFolders()) {
      for (const { name, file } of layoutsOf(screen)) {
        for (const { el } of everyElement(file)) {
          const mine = el.icon !== undefined ? count.get(el.icon) : undefined;
          if (mine === undefined) continue;
          if (el.text_key === undefined && el.text === undefined) mine.alone += 1; else mine.beside += 1;
          mine.files.add(`${screen}/${name}`);
        }
      }
    }
    for (const [part, n] of count) console.log(`icons by strokes: ${part}: ${n.alone} alone, ${n.beside} beside words, in ${n.files.size} files`);
    expect([...count.values()].reduce((sum, n) => sum + n.alone + n.beside, 0)).toBeGreaterThan(0);
  }, patience('paintIconsNamed'));
});

describe('the painter draws an icon by strokes', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Drawn = { action: string; data: { style: { color: number; alpha: number; width: number; cap: string; join: string }; path: { instructions: { action: string; data: number[] }[] } } };
  let pixi: Pixi;
  let paint: Paint;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
  });

  const INK = { color: 0x123456, alpha: 0.8 };
  const ALPHA = 0.5;
  const BOX = BOXES[0]!;
  // What compose.ts lays for an icon alone: its box (no face), then the stand-in ring on the same box in the plate's ink.
  const box = (part: string, rect: Rect = BOX): Item => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: ALPHA, piece: { part, pt: 1 } });
  const ring = (rect: Rect = BOX): Item => ({ kind: 'ring', rect, fill: null, stroke: INK, strokeW: 2, radius: 0, alpha: ALPHA });
  const kitOf = (register: KitRegister): Kit => ({ register, texture: () => pixi.Texture.WHITE, face: () => paint.STAND_IN_FACE, stamp: () => 1, ready: Promise.resolve(), faults: () => [] });
  const drawnOf = (g: unknown): Drawn[] => (g as { context: { instructions: Drawn[] } }).context.instructions;
  const shown = (register: KitRegister, items: Item[]) => {
    const painter = new paint.ScreenPainter(kitOf(register));
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };

  it('in the ink of the stand-in ring on its box, the ring left out: one stroke a run of the glyph, round at its ends and joins', () => {
    for (const part of STROKED_ICONS) {
      const painter = shown(NO_KIT, [box(part), ring()]);
      expect(painter.root.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Graphics, part]]);
      const strokes = iconStrokes(part, BOX)!;
      const drawn = drawnOf(painter.root.children[0]);
      expect(drawn.map((d) => [d.action, d.data.style.color, d.data.style.alpha, d.data.style.width, d.data.style.cap, d.data.style.join])).toEqual(strokes.map((s) => ['stroke', INK.color, INK.alpha * ALPHA, s.width, 'round', 'round']));
      drawn.forEach((d, s) => {
        const path = d.data.path.instructions.filter((i) => i.action === 'lineTo' || i.action === 'moveTo');
        const points = strokes[s]!.points;
        expect(path.slice(-points.length).map((i) => [i.action, ...i.data])).toEqual(points.map(([x, y], at) => [at === 0 ? 'moveTo' : 'lineTo', x, y]));
      });
      painter.destroy();
    }
  });

  it('in the colour the composer tells on the icon\'s box (`ink`), with a ring after it or none; the ring\'s own colour is not read then', () => {
    const TOLD = { color: 0x654321, alpha: 0.6 };
    for (const part of STROKED_ICONS) {
      for (const items of [[{ ...box(part), ink: TOLD }], [{ ...box(part), ink: TOLD }, ring()], [{ ...box(part), ink: TOLD }, ring(BOXES[1]!)]] as Item[][]) {
        const painter = shown(NO_KIT, items);
        // A ring on another box is no stand-in of this icon: it is drawn after it.
        const other = items.length > 1 && items[1]!.rect !== BOX;
        expect(painter.root.children.length).toBe(other ? 2 : 1);
        expect([painter.root.children[0]!.constructor, painter.root.children[0]!.label]).toEqual([pixi.Graphics, part]);
        const strokes = iconStrokes(part, BOX)!;
        expect(drawnOf(painter.root.children[0]).map((d) => [d.action, d.data.style.color, d.data.style.alpha, d.data.style.width])).toEqual(strokes.map((s) => ['stroke', TOLD.color, TOLD.alpha * ALPHA, s.width]));
        painter.destroy();
      }
    }
  });

  it('any other icon keeps its stand-in ring; an icon by strokes with no colour told and no ring on its box draws nothing', () => {
    const other = shown(NO_KIT, [box('icon.made_up'), ring()]);
    expect(other.root.children.length).toBe(1);
    expect(other.root.children[0]!.label).not.toBe('icon.made_up');
    expect(drawnOf(other.root.children[0]).map((d) => d.action)).toEqual(['stroke']);
    other.destroy();
    const part = STROKED_ICONS[0]!;
    for (const items of [[box(part)], [box(part), ring(BOXES[1]!)], [box(part), { ...ring(), stroke: null }], [box(part), box('icon.made_up')]] as Item[][]) {
      const painter = shown(NO_KIT, items);
      expect(painter.root.children.map((kid) => kid.label)).not.toContain(part);
      painter.destroy();
    }
  });

  it('a picture of the same name in the register comes first', () => {
    const part = STROKED_ICONS[0]!;
    const { register } = readRegister({ version: 1, fonts: {}, parts: { [part]: { file: 'kit/made_up.icon.webp', size: [64, 64], kind: 'piece' } } });
    const painter = shown(register, [box(part)]);
    expect(painter.root.children.map((kid) => [kid.constructor, kid.label])).toEqual([[pixi.Sprite, part]]);
    painter.destroy();
  });
});
