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
});
