// A line by its two points (K3 of O1280; the lead's ruling of Dec 5, 2026, 4:22 AM MT: "(7) the line by its
// points WITH the turn"). The record: "`points`: for `line`: `[x1, y1, x2, y2]`; no `box`. `stroke_w` is its
// thickness, `dash` (`[on, off]`) makes it dashed, `cap` is `butt` or `round`" (research/round7/compose/
// SCHEMA.md l.76); its box is the two points' with half the thickness round them, but along a level or an
// upright line with flat ends, which "is as long as its points say" (compose.py l.1253 to l.1258). The
// carried files draw so the marks of the lands' rules and the pieces of the World Map's road; the composer read
// no `points`, so each line was laid as an empty box at its parent's corner.
// What is held here: a line is laid from its first point to its second in its parent's units, with its
// thickness, its ends' form and its dashes, in the record's box; every line of the carried files is laid so,
// and the painter strokes it from end to end, dash by dash.
// The count is the build's own (the lead: "let K2's and K3's tests hold the counts they cure"), not a number
// of the game; the made-up boxes and points are none either.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { parsePaint } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { NO_KIT } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';
import { composedOf, FAMILIES } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';

/** The test's own patience, not a number of the game: every carried file that holds a line is composed twice. */
const WALK_MS = RIDES_LOOP_MS;
/** The lines of the carried files (G2's count of Dec 5, 2026, held here by the lead's order). */
const LINES = 7692;
/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 1e-6;
type Point = { x: number; y: number };
/** A line as the file tells it (the fields of SCHEMA.md l.76 that src/ui/layouts.ts does not name yet). */
type Told = LayoutElement & { points?: number[]; dash?: number[]; cap?: string };
/** A line as the composer tells it. */
interface Laid { from: Point; to: Point; cap: string; dash?: readonly number[] }
const lineOf = (item: Item): Laid | undefined => (item as { line?: Laid }).line;
const isLine = (el: LayoutElement): el is Told => el.shape === 'line';
const near = (a: number, b: number): boolean => Math.abs(a - b) < NEAR;

/** A laid line is the told one, at some scale: its thickness gives the scale, and its length, its ends' form, its dashes and its colour agree. */
function agrees(item: Item, el: Told): boolean {
  const line = lineOf(item);
  if (line === undefined || item.kind !== 'rect') return false;
  const [x1, y1, x2, y2] = el.points as [number, number, number, number];
  const scale = item.strokeW / (el.stroke_w ?? 1);
  const dashes = el.dash === undefined ? line.dash === undefined : line.dash !== undefined && line.dash.length === el.dash.length && el.dash.every((d, i) => near(line.dash![i]!, d * scale));
  return near(line.to.x - line.from.x, (x2 - x1) * scale) && near(line.to.y - line.from.y, (y2 - y1) * scale) && line.cap === (el.cap ?? 'butt') && dashes
    && JSON.stringify(item.stroke) === JSON.stringify(parsePaint(el.stroke!)) && item.fill === null;
}

describe('the composer lays a line by its two points', () => {
  // A made-up ground with lines in it: the ground's own item gives the corner and the scale of its children.
  const GROUND = [200, 100, 400, 300];
  const ground = (lines: object[]): LayoutFile => ({ screen: 'made up', screen_id: 'made_up', shape: FAMILIES[0], text_scale: 1, elements: [{ name: 'made-up ground', box: GROUND, fill: '#000', children: lines.map((line, i) => ({ name: `line ${i}`, shape: 'line', stroke: '#fff', ...line })) }] }) as unknown as LayoutFile;
  const W = 6; // a made-up thickness
  const CASES: [string, { points: number[]; cap?: string; dash?: number[] }, [number, number]][] = [
    // what, the line, how far its box reaches past its points [along x, along y] in thicknesses
    ['a level line with flat ends is as long as its points say and as high as it is thick', { points: [20, 50, 120, 50] }, [0, 1 / 2]],
    ['an upright line with flat ends is as high as its points say and as wide as it is thick', { points: [70, 20, 70, 140] }, [1 / 2, 0]],
    ['a slanted line has half its thickness round its points', { points: [20, 30, 90, 80] }, [1 / 2, 1 / 2]],
    ['a level line with round ends has half its thickness round its points', { points: [20, 50, 120, 50], cap: 'round' }, [1 / 2, 1 / 2]],
    ['a dashed line tells its dash and its gap at the scale', { points: [120, 80, 20, 30], dash: [10, 4] }, [1 / 2, 1 / 2]],
  ];

  it.each(CASES)('%s', (_, told, [padX, padY]) => {
    const out = composedOf(ground([{ ...told, stroke_w: W }]));
    expect(out.items.length).toBe(2);
    const [base, item] = out.items as [Item, Item];
    const scale = base.rect.width / GROUND[2]!;
    const here = (x: number, y: number): Point => ({ x: base.rect.x + x * scale, y: base.rect.y + y * scale });
    const [x1, y1, x2, y2] = told.points as [number, number, number, number];
    const line = lineOf(item)!;
    expect(line).toBeDefined();
    expect([near(line.from.x, here(x1, y1).x), near(line.from.y, here(x1, y1).y), near(line.to.x, here(x2, y2).x), near(line.to.y, here(x2, y2).y)]).toEqual([true, true, true, true]);
    expect(line.cap).toBe(told.cap ?? 'butt');
    if (told.dash === undefined) expect('dash' in line).toBe(false);
    else expect(line.dash!.map((d, i) => near(d, told.dash![i]! * scale))).toEqual([true, true]);
    expect(item.kind === 'rect' && near(item.strokeW, W * scale) && item.fill === null && JSON.stringify(item.stroke) === JSON.stringify(parsePaint('#fff'))).toBe(true);
    // The record's box (compose.py l.1254 to l.1258).
    const corner = here(Math.min(x1, x2) - padX * W, Math.min(y1, y2) - padY * W);
    const want: Rect = { x: corner.x, y: corner.y, width: (Math.abs(x2 - x1) + 2 * padX * W) * scale, height: (Math.abs(y2 - y1) + 2 * padY * W) * scale };
    expect([near(item.rect.x, want.x), near(item.rect.y, want.y), near(item.rect.width, want.width), near(item.rect.height, want.height)]).toEqual([true, true, true, true]);
  });

  let met = 0;
  it.each(screenFolders())('%s: every line of every carried file is laid, in the files\' order; in the windows as they stand each laid line is one of the file\'s', (screen) => {
    const counts = { files: 0, lines: 0, 'laid with no window': 0, 'laid as the file stands': 0, astray: 0 };
    for (const { file, name } of layoutsOf(screen)) {
      const told = everyElement(file).map(({ el }) => el).filter(isLine);
      if (told.length === 0) continue;
      counts.files += 1;
      counts.lines += told.length;
      // With no window to cut them: one laid line for each told one, in order.
      const open = structuredClone(file.elements);
      for (const { el } of everyElement({ ...file, elements: open })) delete el.clip;
      const whole = composedOf(file, open).items.filter((item) => lineOf(item) !== undefined);
      expect(whole.length, name).toBe(told.length);
      whole.forEach((item, i) => { if (agrees(item, told[i]!)) counts['laid with no window'] += 1; else counts.astray += 1; });
      // As the file stands: the laid lines are told ones, in the files' order (a window cuts some away).
      let next = 0;
      for (const item of composedOf(file).items) {
        if (lineOf(item) === undefined) continue;
        while (next < told.length && !agrees(item, told[next]!)) next += 1;
        if (next === told.length) { counts.astray += 1; break; }
        next += 1;
        counts['laid as the file stands'] += 1;
      }
    }
    met += counts.lines;
    if (counts.lines > 0) console.log(`lines, ${screen}: ${tally(counts)}`);
    expect([counts['laid with no window'], counts.astray], tally(counts)).toEqual([counts.lines, 0]);
    if (counts.lines > 0) expect(counts['laid as the file stands']).toBeGreaterThan(0);
  }, WALK_MS);

  it('the walk met the lines counted', () => {
    expect(met).toBe(LINES);
  });

  // The record's box lies evenly round the two points: the middle of a line is the middle of its box, wherever
  // a list or a window that is moved has carried the box.
  let carried = 0;
  it.each(screenFolders())('%s: at rest and with every list and window at its end, each line lies in the middle of its own box', (screen) => {
    const counts = { 'files that move': 0, 'lines at rest': 0, 'lines moved': 0, 'astray at rest': 0, 'astray moved': 0 };
    const tell = (items: readonly Item[], all: 'lines at rest' | 'lines moved', lost: 'astray at rest' | 'astray moved'): void => {
      for (const item of items) {
        const line = lineOf(item);
        if (line === undefined) continue;
        counts[all] += 1;
        if (!near((line.from.x + line.to.x) / 2, item.rect.x + item.rect.width / 2) || !near((line.from.y + line.to.y) / 2, item.rect.y + item.rect.height / 2)) counts[lost] += 1;
      }
    };
    for (const { file, name } of layoutsOf(screen)) {
      if (!everyElement(file).some(({ el }) => isLine(el))) continue;
      const rest = composedOf(file);
      tell(rest.items, 'lines at rest', 'astray at rest');
      const lists = rest.scrolls.filter((sc) => sc.over > 0);
      if (lists.length === 0) continue;
      counts['files that move'] += 1;
      const end = composedOf(file, file.elements, { scroll: Object.fromEntries(lists.map((sc) => [sc.name, sc.over])) });
      expect(end.scrolls.some((sc) => sc.at > 0), name).toBe(true);
      tell(end.items, 'lines moved', 'astray moved');
    }
    carried += counts['lines moved'];
    if (counts['lines at rest'] > 0) console.log(`lines moved, ${screen}: ${tally(counts)}`);
    expect([counts['astray at rest'], counts['astray moved']], tally(counts)).toEqual([0, 0]);
  }, WALK_MS);

  it('the walk met lines that a moved window carried', () => {
    expect(carried).toBeGreaterThan(0);
  });
});

describe('the painter strokes a line from end to end', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
  });

  // A made-up line, three by four so that its length is whole.
  const FROM: Point = { x: 100, y: 60 };
  const TO: Point = { x: 130, y: 100 };
  const LENGTH = Math.hypot(TO.x - FROM.x, TO.y - FROM.y);
  const THICK = 4;
  const INK = { color: 0x123456, alpha: 0.5 };
  const BOX: Rect = { x: FROM.x - THICK / 2, y: FROM.y - THICK / 2, width: TO.x - FROM.x + THICK, height: TO.y - FROM.y + THICK };
  const line = (more: object = {}, of: object = {}): Item => ({ kind: 'rect', rect: BOX, fill: null, stroke: INK, strokeW: THICK, radius: 0, alpha: 0.5, line: { from: FROM, to: TO, cap: 'butt', ...of }, ...more }) as Item;
  const plain: Item = { kind: 'rect', rect: BOX, fill: INK, stroke: null, strokeW: 0, radius: 0, alpha: 1 };
  type Step = { action: string; data: number[] };
  type Drawn = { action: string; data: { style: { color: number; alpha: number; width: number; cap: string }; path: { instructions: Step[] } } };
  const drawnOf = (g: unknown): Drawn[] => (g as { context: { instructions: Drawn[] } }).context.instructions;
  const shown = (items: Item[]) => {
    const painter = new paint.ScreenPainter(kit);
    painter.show({ items, controls: [], scrolls: [] }, null, null);
    return painter;
  };
  /** The pieces of a stroke's path: each a move to a point and a line to another. */
  const pieces = (d: Drawn): [Point, Point][] => {
    const steps = d.data.path.instructions;
    expect(steps.map((s) => s.action)).toEqual(steps.map((_, i) => (i % 2 === 0 ? 'moveTo' : 'lineTo')));
    const out: [Point, Point][] = [];
    for (let i = 0; i < steps.length; i += 2) out.push([{ x: steps[i]!.data[0]!, y: steps[i]!.data[1]! }, { x: steps[i + 1]!.data[0]!, y: steps[i + 1]!.data[1]! }]);
    return out;
  };
  const same = (a: Point, b: Point): boolean => near(a.x, b.x) && near(a.y, b.y);

  it.each(['butt', 'round'])('a whole line with %s ends: one stroke from its first point to its second, as thick as told, in its colour at its strength; no box is drawn', (cap) => {
    const painter = shown([line({}, { cap })]);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics]);
    const drawn = drawnOf(painter.root.children[0]);
    expect(drawn.map((d) => d.action)).toEqual(['stroke']);
    const style = drawn[0]!.data.style;
    expect([style.color, style.width, style.cap]).toEqual([INK.color, THICK, cap]);
    expect(near(style.alpha, INK.alpha * 0.5)).toBe(true);
    const laid = pieces(drawn[0]!);
    expect(laid.length).toBe(1);
    expect([same(laid[0]![0], FROM), same(laid[0]![1], TO)]).toEqual([true, true]);
    painter.destroy();
  });

  it('a dashed line: dashes from its first point on, each as long as told with the gap told between, the last no further than its second point', () => {
    // A dash and a gap that do not fill the length evenly: the last dash is cut at the line's end.
    const [on, off] = [LENGTH / 4, LENGTH / 8];
    const painter = shown([line({}, { dash: [on, off] })]);
    const drawn = drawnOf(painter.root.children[0]);
    expect(drawn.map((d) => d.action)).toEqual(['stroke']);
    const laid = pieces(drawn[0]!);
    expect(laid.length).toBe(Math.ceil(LENGTH / (on + off)));
    const along = (p: Point): number => ((p.x - FROM.x) * (TO.x - FROM.x) + (p.y - FROM.y) * (TO.y - FROM.y)) / LENGTH;
    const off_line = (p: Point): number => ((p.x - FROM.x) * (TO.y - FROM.y) - (p.y - FROM.y) * (TO.x - FROM.x)) / LENGTH;
    laid.forEach(([a, b], i) => {
      expect([near(off_line(a), 0), near(off_line(b), 0)]).toEqual([true, true]);
      expect(near(along(a), i * (on + off))).toBe(true);
      expect(near(along(b), Math.min(LENGTH, i * (on + off) + on))).toBe(true);
    });
    painter.destroy();
  });

  it('lines and plain shapes that follow one another share one Graphics; a line that is cut or turned is drawn alone, cut after it is turned', () => {
    const together = shown([plain, line(), line({}, { cap: 'round' }), plain]);
    expect(together.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics]);
    expect(drawnOf(together.root.children[0]).map((d) => d.action)).toEqual(['fill', 'stroke', 'stroke', 'fill']);
    together.destroy();
    const QUARTER = 90; // degrees: a unit of the turn
    const alone = shown([plain, line({ turn: QUARTER, clip: BOX }), plain]);
    const kids = alone.root.children;
    expect(kids.map((kid) => kid.constructor)).toEqual([pixi.Graphics, paint.Cut, pixi.Graphics]);
    const cut = kids[1] as InstanceType<Paint['Cut']>;
    expect(cut.children.filter((kid) => kid !== cut.window).map((kid) => kid.label)).toEqual([`turn:${QUARTER}`]);
    alone.destroy();
  });
});
