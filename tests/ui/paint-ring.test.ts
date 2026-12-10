// The dark line of the focus ring (the lead's order of Dec 4, 2026, 7:40 PM MT: "the focus ring's dark line of 1
// ... as the kit's style has it, drawn by your painter in src/ui/paint.ts from the rectangle and width the app's
// game.ts gives"). The kit's own drawing of the ring (research/round7/compose/compose.py l.1399 to l.1408) has
// the gold from `offset` to `offset + gold_w` outside the control and the dark `dark_w` round the gold's outer
// edge. What is held here: the painter's two lines (`ringLines`) from a rectangle and a width, and that the
// painter draws both. The rectangles and widths of this file are made up (no number of the game); the style's
// colours and widths are read by name from src/data/ui/styles.json. The limit of every test is the least of a
// test that reads a carried file (tests/ui/fit/limit-files.ts), none stands on vitest's own.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import styles from '../../src/data/ui/styles.json';
import { parsePaint, type Composed, type Item } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const FOCUS: Rect = { x: 300, y: 200, width: 420, height: 96 };
/** The widths the page may give: the style's own, and the same in windows of other units (made up). */
const WIDTHS = [styles.focus_ring.gold_w, styles.focus_ring.gold_w * 2, styles.focus_ring.gold_w * 1.5, styles.focus_ring.gold_w * 0.75];
const GOLD = parsePaint(styles.focus_ring.gold)!.color;
const DARK = parsePaint(styles.focus_ring.dark)!.color;
const INK = { color: 0, alpha: 1 };
const NEAR = 6;
/** The edges of a line, as far outside the rectangle in focus: where its ink begins and where it ends. */
const edges = (line: { rect: Rect; width: number }, focus: Rect): { inner: number; outer: number } => ({ inner: focus.x - line.rect.x - line.width / 2, outer: focus.x - line.rect.x + line.width / 2 });
const plate = (rect: Rect): Item => ({ kind: 'rect', rect, fill: INK, stroke: null, strokeW: 0, radius: 0, alpha: 1 });
const screen = (items: Item[]): Composed => ({ items, controls: [], scrolls: [] });

describe('the two lines of the focus ring (ringLines)', () => {
  type Paint = typeof import('../../src/ui/paint');
  type Pixi = typeof import('pixi.js');
  let paint: Paint;
  let pixi: Pixi;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
  });

  it('keeps the gold line where the page had it: as wide as given, its middle that width outside the rectangle', () => {
    for (const width of WIDTHS) {
      const { gold } = paint.ringLines(FOCUS, width);
      expect(gold.width).toBe(width);
      expect(gold.rect).toEqual({ x: FOCUS.x - width, y: FOCUS.y - width, width: FOCUS.width + width * 2, height: FOCUS.height + width * 2 });
    }
  });

  it('turns the gold line\'s corner as the kit\'s ring does: its outer edge round by the style\'s radius, offset and gold_w, in the units of the width given', () => {
    for (const width of WIDTHS) {
      const { gold } = paint.ringLines(FOCUS, width);
      const unit = width / styles.focus_ring.gold_w;
      expect(gold.radius + gold.width / 2).toBeCloseTo((styles.focus_ring.radius + styles.focus_ring.offset + styles.focus_ring.gold_w) * unit, NEAR);
    }
  });

  it('draws the dark line as wide as the style has it beside the gold: dark_w where the gold is gold_w', () => {
    for (const width of WIDTHS) {
      const { dark } = paint.ringLines(FOCUS, width);
      expect(dark.width).toBeGreaterThan(0);
      expect(dark.width).toBeCloseTo((width * styles.focus_ring.dark_w) / styles.focus_ring.gold_w, NEAR);
    }
  });

  it('lays the dark line against the gold line\'s outer edge: no gap between them and no lap', () => {
    for (const width of WIDTHS) {
      const { gold, dark } = paint.ringLines(FOCUS, width);
      expect(edges(dark, FOCUS).inner).toBeCloseTo(edges(gold, FOCUS).outer, NEAR);
      expect(edges(dark, FOCUS).outer).toBeGreaterThan(edges(gold, FOCUS).outer);
    }
  });

  it('keeps the dark line the same distance from the rectangle on its four sides', () => {
    for (const width of WIDTHS) {
      const { dark } = paint.ringLines(FOCUS, width);
      const left = FOCUS.x - dark.rect.x;
      expect(left).toBeGreaterThan(0);
      expect(FOCUS.y - dark.rect.y).toBeCloseTo(left, NEAR);
      expect(dark.rect.x + dark.rect.width - (FOCUS.x + FOCUS.width)).toBeCloseTo(left, NEAR);
      expect(dark.rect.y + dark.rect.height - (FOCUS.y + FOCUS.height)).toBeCloseTo(left, NEAR);
    }
  });

  it('turns the dark line\'s corner round the gold line\'s own middle: as much wider a turn as it lies further out', () => {
    for (const width of WIDTHS) {
      const { gold, dark } = paint.ringLines(FOCUS, width);
      expect(dark.radius - gold.radius).toBeCloseTo(gold.rect.x - dark.rect.x, NEAR);
      expect(dark.radius).toBeGreaterThan(gold.radius);
    }
  });

  it('gives the dark line the style\'s dark, which is not its gold', () => {
    expect(paint.ringLines(FOCUS, styles.focus_ring.gold_w).dark.color).toBe(DARK);
    expect(DARK).not.toBe(GOLD);
  });

  // A ROUND CONTROL (the kit's own drawing, compose.py l.1399: `50%` where the element is a seal, an ellipse or a
  // ring): the page says so and each line of the ring is round. The square of this file is made up.
  const SQUARE: Rect = { x: FOCUS.x, y: FOCUS.y, width: FOCUS.height, height: FOCUS.height };
  it('turns each line by half its own side round a round control: a circle round a square one', () => {
    for (const width of WIDTHS) {
      const { gold, dark } = paint.ringLines(SQUARE, width, true);
      expect(gold.radius).toBeCloseTo(gold.rect.width / 2, NEAR);
      expect(dark.radius).toBeCloseTo(dark.rect.width / 2, NEAR);
    }
  });

  it('turns each line by half its shorter side round a round control that is not square', () => {
    const { gold, dark } = paint.ringLines(FOCUS, WIDTHS[0]!, true);
    expect(gold.radius).toBeCloseTo(Math.min(gold.rect.width, gold.rect.height) / 2, NEAR);
    expect(dark.radius).toBeCloseTo(Math.min(dark.rect.width, dark.rect.height) / 2, NEAR);
  });

  it('keeps a round ring\'s lines where the other ring\'s are on the four sides, as wide and of the same dark', () => {
    for (const width of WIDTHS) {
      const round = paint.ringLines(SQUARE, width, true);
      const other = paint.ringLines(SQUARE, width);
      expect(round.gold.rect).toEqual(other.gold.rect);
      expect(round.dark.rect).toEqual(other.dark.rect);
      expect(round.gold.width).toBe(other.gold.width);
      expect(round.dark.width).toBe(other.dark.width);
      expect(round.dark.color).toBe(other.dark.color);
      expect(round.gold.radius).toBeGreaterThan(other.gold.radius);
    }
  });

  it('is not round where the page does not say the control is', () => {
    expect(paint.ringLines(SQUARE, WIDTHS[0]!, false)).toEqual(paint.ringLines(SQUARE, WIDTHS[0]!));
  });

  const rootOf = (painter: InstanceType<Paint['ScreenPainter']>): InstanceType<Pixi['Container']> => (painter as unknown as { root: InstanceType<Pixi['Container']> }).root;
  /** How many drawings the painter makes of a screen, with a control in focus and a ring or without. */
  const drawings = (items: Item[], focus: Rect | null, ring: { color: number; width: number } | null): number => {
    const painter = new paint.ScreenPainter(kit);
    painter.show(screen(items), focus, ring);
    return rootOf(painter).children.length;
  };
  /** The lines the painter stroked in its last drawing: the ring's, which it adds after the screen's items. */
  const stroked = (painter: InstanceType<Paint['ScreenPainter']>): { color: number; width: number }[] => {
    const drawn = rootOf(painter).children.at(-1);
    if (!(drawn instanceof pixi.Graphics)) return [];
    return drawn.context.instructions.filter((i) => i.action === 'stroke').map((i) => { const style = (i.data as { style: { color: number; width: number } }).style; return { color: style.color, width: style.width }; });
  };

  it('is drawn by the painter in one drawing after the screen: the dark line first, the gold over it', () => {
    const painter = new paint.ScreenPainter(kit);
    const width = WIDTHS[1]!;
    painter.show(screen([plate(FOCUS)]), FOCUS, { color: GOLD, width });
    expect(rootOf(painter).children).toHaveLength(drawings([plate(FOCUS)], null, null) + 1);
    const lines = stroked(painter);
    expect(lines).toHaveLength(2);
    expect(lines[0]!.color).toBe(DARK);
    expect(lines[0]!.width).toBeCloseTo(paint.ringLines(FOCUS, width).dark.width, NEAR);
    expect(lines[1]).toEqual({ color: GOLD, width });
  });

  it('reaches as far out on the page as the dark line\'s outer edge', () => {
    const painter = new paint.ScreenPainter(kit);
    const width = WIDTHS[1]!;
    painter.show(screen([plate(FOCUS)]), FOCUS, { color: GOLD, width });
    const b = rootOf(painter).children.at(-1)!.getLocalBounds();
    const lines = paint.ringLines(FOCUS, width);
    const out = edges(lines.dark, FOCUS).outer;
    expect(out).toBeGreaterThan(edges(lines.gold, FOCUS).outer);
    expect(FOCUS.x - b.minX).toBeCloseTo(out, NEAR);
    expect(b.maxY - (FOCUS.y + FOCUS.height)).toBeCloseTo(out, NEAR);
  });

  /** The turn of each line the painter stroked in its last drawing, the dark's first. */
  const turns = (painter: InstanceType<Paint['ScreenPainter']>): number[] => {
    const drawn = rootOf(painter).children.at(-1);
    if (!(drawn instanceof pixi.Graphics)) return [];
    return drawn.context.instructions.filter((i) => i.action === 'stroke').map((i) => (i.data as unknown as { path: { instructions: { action: string; data: number[] }[] } }).path.instructions.find((step) => step.action === 'roundRect')!.data[4]!);
  };
  it('is stroked round by the painter where the page says the control in focus is round, and not where it does not', () => {
    const painter = new paint.ScreenPainter(kit);
    const width = WIDTHS[0]!;
    painter.show(screen([plate(SQUARE)]), SQUARE, { color: GOLD, width, round: true });
    const round = paint.ringLines(SQUARE, width, true);
    expect(turns(painter)).toHaveLength(2);
    expect(turns(painter)[0]).toBeCloseTo(round.dark.radius, NEAR);
    expect(turns(painter)[1]).toBeCloseTo(round.gold.radius, NEAR);
    painter.show(screen([plate(SQUARE)]), SQUARE, { color: GOLD, width });
    const other = paint.ringLines(SQUARE, width);
    expect(turns(painter)[0]).toBeCloseTo(other.dark.radius, NEAR);
    expect(turns(painter)[1]).toBeCloseTo(other.gold.radius, NEAR);
    expect(round.gold.radius).not.toBeCloseTo(other.gold.radius, NEAR);
  });

  // One painter, one screen, one control in focus: what the page says of the ring alone is another drawing
  // (the painter draws a screen again only when what it is given has changed).
  it('draws the ring again where the page gives another width round the same control', () => {
    const painter = new paint.ScreenPainter(kit);
    const shown = screen([plate(FOCUS)]);
    painter.show(shown, FOCUS, { color: GOLD, width: WIDTHS[0]! });
    painter.show(shown, FOCUS, { color: GOLD, width: WIDTHS[1]! });
    expect(stroked(painter)[1]).toEqual({ color: GOLD, width: WIDTHS[1]! });
  });

  it('takes the ring away where the page gives none any more round the same control, and draws it where the page gives one again', () => {
    const painter = new paint.ScreenPainter(kit);
    const shown = screen([plate(FOCUS)]);
    painter.show(shown, FOCUS, { color: GOLD, width: WIDTHS[0]! });
    painter.show(shown, FOCUS, null);
    expect(stroked(painter).filter((line) => line.color === GOLD)).toEqual([]);
    painter.show(shown, FOCUS, { color: GOLD, width: WIDTHS[0]! });
    expect(stroked(painter)[1]).toEqual({ color: GOLD, width: WIDTHS[0]! });
  });

  it('draws no line where the page gives no ring or no control in focus', () => {
    const bare = drawings([plate(FOCUS)], null, null);
    expect(drawings([plate(FOCUS)], null, { color: GOLD, width: WIDTHS[0]! })).toBe(bare);
    expect(drawings([plate(FOCUS)], FOCUS, null)).toBe(bare);
  });

  // A CONTROL WITH CUT CORNERS (the lead's ruling of Dec 4, 2026, 11:12 PM MT, fault 4 of the ring's sheet: the
  // octagon, YES; the kit's own drawing, compose.py l.1400 to l.1406, ruling 25 (d): "the focus ring of an element
  // with cut corners is cut with it: the same two lines at the same distances, each as thick along the cut as
  // along the sides"; "the line between the box grown by a_ and the box grown by b_", a box grown by a having its
  // corner cut the control's cut and a times two less the root of two). The page says the control's cut, in the
  // units of its rectangle (`ScreenPainter.show`, the ring's `cut`). The cuts of this file are made up.
  const CUTS = [FOCUS.height / 8, FOCUS.height / 4, FOCUS.height / 3];
  /** How much a corner's cut grows for each unit its box grows by, so the cut's line moves out as far as the sides do: two less the root of two (plane geometry, no number of the game). */
  const CUT_GROWS = 2 - Math.SQRT2;
  /** The control the page's rectangle is round: the ring's gold begins the style's offset outside it (src/app/focus-ring.ts, `ringAt`). */
  const insideBy = (width: number): number => (styles.focus_ring.offset * width) / styles.focus_ring.gold_w - width / 2;
  /** How far outside the control a line's middle runs along a side. */
  const outOf = (line: { rect: Rect }, width: number): number => FOCUS.x - line.rect.x + insideBy(width);
  /** How far from the page's corner the line of a corner's cut lies, square to it: a line through (x + cut, y) and (x, y + cut). */
  const cutAt = (line: { rect: Rect; cut?: number }): number => (line.rect.x + line.rect.y + line.cut!) / Math.SQRT2;

  it('carries no cut where the page says none', () => {
    const { gold, dark } = paint.ringLines(FOCUS, WIDTHS[0]!);
    expect(gold.cut).toBeUndefined();
    expect(dark.cut).toBeUndefined();
  });

  it('carries no cut where the page says a cut of nothing', () => {
    expect(paint.ringLines(FOCUS, WIDTHS[0]!, false, 0)).toEqual(paint.ringLines(FOCUS, WIDTHS[0]!));
  });

  it('cuts the gold line with the control: the control\'s cut and what the line\'s middle lies outside it, times two less the root of two', () => {
    for (const width of WIDTHS) for (const cut of CUTS) {
      const { gold } = paint.ringLines(FOCUS, width, false, cut);
      expect(gold.cut).toBeCloseTo(cut + outOf(gold, width) * CUT_GROWS, NEAR);
    }
  });

  it('cuts the dark line with the control by the same rule', () => {
    for (const width of WIDTHS) for (const cut of CUTS) {
      const { dark } = paint.ringLines(FOCUS, width, false, cut);
      expect(dark.cut).toBeCloseTo(cut + outOf(dark, width) * CUT_GROWS, NEAR);
    }
  });

  it('keeps the two lines as far apart along the cut as along the sides: no gap between them and no lap there', () => {
    for (const width of WIDTHS) for (const cut of CUTS) {
      const { gold, dark } = paint.ringLines(FOCUS, width, false, cut);
      expect(cutAt(gold) - cutAt(dark)).toBeCloseTo(gold.rect.x - dark.rect.x, NEAR);
    }
  });

  it('keeps a cut ring\'s lines where the other ring\'s are on the four sides, as wide and of the same dark', () => {
    for (const width of WIDTHS) {
      const cut = paint.ringLines(FOCUS, width, false, CUTS[0]!);
      const other = paint.ringLines(FOCUS, width);
      expect(cut.gold.rect).toEqual(other.gold.rect);
      expect(cut.dark.rect).toEqual(other.dark.rect);
      expect(cut.gold.width).toBe(other.gold.width);
      expect(cut.dark.width).toBe(other.dark.width);
      expect(cut.dark.color).toBe(other.dark.color);
    }
  });

  it('never cuts more than half the control\'s shorter side', () => {
    const width = WIDTHS[0]!;
    const most = paint.ringLines(FOCUS, width, false, FOCUS.height * 4);
    const half = (FOCUS.height - insideBy(width) * 2) / 2;
    expect(most.gold.cut).toBeCloseTo(half + outOf(most.gold, width) * CUT_GROWS, NEAR);
  });

  it('is cut and not round where the page says both (the kit draws the cut)', () => {
    const both = paint.ringLines(SQUARE, WIDTHS[0]!, true, CUTS[0]!);
    expect(both.gold.cut).toBeCloseTo(paint.ringLines(SQUARE, WIDTHS[0]!, false, CUTS[0]!).gold.cut!, NEAR);
  });

  it('gives the eight corners of a cut box in their order round it, the first right of the top left corner', () => {
    const box: Rect = { x: 10, y: 20, width: 100, height: 60 };
    const c = 8;
    expect(paint.octagonOf(box, c)).toEqual([box.x + c, box.y, box.x + box.width - c, box.y, box.x + box.width, box.y + c, box.x + box.width, box.y + box.height - c, box.x + box.width - c, box.y + box.height, box.x + c, box.y + box.height, box.x, box.y + box.height - c, box.x, box.y + c]);
  });

  /** The shapes the painter stroked in its last drawing, the dark's first: each shape's name and what it was given (the library's own move to a path's beginning is no shape). */
  const shapes = (painter: InstanceType<Paint['ScreenPainter']>): { action: string; data: unknown[] }[] => {
    const drawn = rootOf(painter).children.at(-1);
    if (!(drawn instanceof pixi.Graphics)) return [];
    return drawn.context.instructions.filter((i) => i.action === 'stroke').flatMap((i) => (i.data as unknown as { path: { instructions: { action: string; data: unknown[] }[] } }).path.instructions).filter((step) => step.action !== 'moveTo');
  };

  it('is stroked by the painter as two boxes of eight corners where the page says the control\'s cut', () => {
    const painter = new paint.ScreenPainter(kit);
    const width = WIDTHS[1]!;
    painter.show(screen([plate(FOCUS)]), FOCUS, { color: GOLD, width, cut: CUTS[1]! });
    const lines = paint.ringLines(FOCUS, width, false, CUTS[1]!);
    const drawn = shapes(painter);
    expect(drawn.map((shape) => shape.action)).toEqual(['poly', 'poly']);
    expect(drawn[0]!.data[0]).toEqual(paint.octagonOf(lines.dark.rect, lines.dark.cut!));
    expect(drawn[1]!.data[0]).toEqual(paint.octagonOf(lines.gold.rect, lines.gold.cut!));
  });

  it('closes each of the two cut boxes', () => {
    const painter = new paint.ScreenPainter(kit);
    painter.show(screen([plate(FOCUS)]), FOCUS, { color: GOLD, width: WIDTHS[1]!, cut: CUTS[1]! });
    expect(shapes(painter).map((shape) => shape.data[1])).toEqual([true, true]);
  });

  it('strokes the cut ring\'s lines as wide and in the colours of the other ring\'s: the dark first, the gold over it', () => {
    const painter = new paint.ScreenPainter(kit);
    const width = WIDTHS[1]!;
    painter.show(screen([plate(FOCUS)]), FOCUS, { color: GOLD, width, cut: CUTS[1]! });
    const lines = stroked(painter);
    expect(lines).toHaveLength(2);
    expect(lines[0]!.color).toBe(DARK);
    expect(lines[0]!.width).toBeCloseTo(paint.ringLines(FOCUS, width).dark.width, NEAR);
    expect(lines[1]).toEqual({ color: GOLD, width });
  });

  it('strokes rounded boxes, as before, where the page says no cut', () => {
    const painter = new paint.ScreenPainter(kit);
    painter.show(screen([plate(FOCUS)]), FOCUS, { color: GOLD, width: WIDTHS[1]! });
    expect(shapes(painter).map((shape) => shape.action)).toEqual(['roundRect', 'roundRect']);
  });

  it('draws the ring again where the page gives a cut round the same control', () => {
    const painter = new paint.ScreenPainter(kit);
    const shown = screen([plate(FOCUS)]);
    painter.show(shown, FOCUS, { color: GOLD, width: WIDTHS[0]! });
    painter.show(shown, FOCUS, { color: GOLD, width: WIDTHS[0]!, cut: CUTS[0]! });
    expect(shapes(painter).map((shape) => shape.action)).toEqual(['poly', 'poly']);
  });
});
