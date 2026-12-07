// THE PAINTER MOVES WHAT IT LAID, BY A DEPTH'S NAME (src/ui/paint.ts `ScreenPainter.move`, `Moved`; the lead's
// order of Dec 6, 2026, 10:49 PM MT for the treasure show: "src/ui/paint.ts, yours by its history: a seam that
// lays a drawers children among the painters own"; the look's drawer, src/ui/chest-show-look.ts `ChestShowMove`:
// "everything of the depth `depth` is scaled by `sx`, `sy` about the point `about` of the window, then moved by
// `dx`, `dy`, and drawn at `alpha` of its own light. A depth with no move stands as laid").
// The boxes, the names and the moves of this file are made up: no number of the game.
import './fit/limit-files';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Composed, Depth, Item } from '../../src/ui/compose';
import type { Kit, Move } from '../../src/ui/paint';
import { NO_KIT } from '../../src/ui/kit-register';
import type { Rect } from '../../src/ui/window-rule';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const INK = { color: 0, alpha: 1 };
const box = (x: number, y: number, width: number, height: number): Rect => ({ x, y, width, height });
const shape = (rect: Rect): Item => ({ kind: 'rect', rect, fill: INK, stroke: null, strokeW: 0, radius: 0, alpha: 1 });
const word = (text: string, rect: Rect): Item => ({ kind: 'text', rect, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1 });

// A screen of the test's own: a ground, a piece of two things (a plate and its word), a thing over it.
const GROUND = box(0, 0, 800, 600);
const PLATE = box(300, 200, 200, 100);
const OVER = box(700, 500, 50, 50);
const ITEMS: Item[] = [shape(GROUND), shape(PLATE), word('piece', PLATE), shape(OVER)];
const PIECE = 'made.up.piece';
const MARK = 'made.up.mark';
const INSIDE = 'made.up.inside';
const depth = (name: string, from: number, to: number, rect: Rect = PLATE): Depth => ({ name, at: from, from, to, rect });
/** The piece is the items 1 and 2; the mark stands straight after it and holds nothing. */
const DEPTHS: Depth[] = [depth(PIECE, 1, 3), depth(MARK, 3, 3)];
const screen = (depths: Depth[] | null = DEPTHS, items: Item[] = ITEMS): Composed => ({ items, controls: [], scrolls: [], ...(depths === null ? {} : { depths }) });
const MOVE: Move = { depth: PIECE, about: { x: 400, y: 300 }, sx: 1.5, sy: 0.5, dx: 30, dy: -40, alpha: 0.25 };
const OTHER: Move = { depth: PIECE, about: { x: 310, y: 210 }, sx: 0.8, sy: 1.25, dx: -5, dy: 12, alpha: 0.75 };

describe('the painter moves what it laid of a depth (ScreenPainter.move)', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Holder = InstanceType<Paint['Moved']>;
  let pixi: Pixi;
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none (as tests/ui/paint-clip.test.ts).
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
    // Node has no canvas to measure a word on: the word is made and laid unmeasured.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  const holders = (painter: InstanceType<Paint['ScreenPainter']>): Holder[] => painter.root.children.filter((child): child is Holder => child instanceof paint.Moved);
  /** Where a point of the picture stands once its holder is drawn. */
  const through = (holder: Holder, at: { x: number; y: number }): { x: number; y: number } => {
    holder.updateLocalTransform();
    const to = holder.localTransform.apply(at);
    return { x: to.x, y: to.y };
  };
  /** Where the move's own words put the point: scaled about `about`, then moved. */
  const said = (move: Move, at: { x: number; y: number }): { x: number; y: number } => ({ x: move.about.x + (at.x - move.about.x) * move.sx + move.dx, y: move.about.y + (at.y - move.about.y) * move.sy + move.dy });
  const CORNERS = [{ x: PLATE.x, y: PLATE.y }, { x: PLATE.x + PLATE.width, y: PLATE.y + PLATE.height }, { x: 0, y: 0 }];
  const close = (a: { x: number; y: number }, b: { x: number; y: number }): void => {
    expect(a.x).toBeCloseTo(b.x);
    expect(a.y).toBeCloseTo(b.y);
  };

  it('KEPT: with no move told, a screen that names depths is laid as before, with no holder', () => {
    const painter = new Painter(kit);
    painter.show(screen(), null, null);
    expect(holders(painter)).toEqual([]);
    // The ground and the plate, shapes that follow one another, share one drawing; then the word; then the thing over.
    expect(painter.root.children.map((child) => child.constructor.name)).toEqual(['Graphics', 'Text', 'Graphics']);
  });

  it('a depth moved stands in one holder in the place of its items, and the holder is scaled about the point, moved and lit as the move says', () => {
    const painter = new Painter(kit);
    painter.move([MOVE]);
    painter.show(screen(), null, null);
    const [holder, ...more] = holders(painter);
    expect(more).toEqual([]);
    expect(holder!.depth).toBe(PIECE);
    // In the items' order: the ground, the piece's holder, the thing over; the holder holds the plate and its word, nothing else.
    expect(painter.root.children.map((child) => child.constructor.name)).toEqual(['Graphics', 'Moved', 'Graphics']);
    expect(holder!.children.map((child) => child.constructor.name)).toEqual(['Graphics', 'Text']);
    expect((holder!.children[1] as InstanceType<Pixi['Text']>).text).toBe('piece');
    for (const at of CORNERS) close(through(holder!, at), said(MOVE, at));
    expect(holder!.alpha).toBe(MOVE.alpha);
  });

  it('a new move of the same screen lays nothing anew: the same holder and the same things in it, set as the new move says; with none it stands as laid', () => {
    const painter = new Painter(kit);
    painter.move([MOVE]);
    painter.show(screen(), null, null);
    const holder = holders(painter)[0]!;
    const held = [...holder.children];
    painter.move([OTHER]);
    painter.show(screen(), null, null);
    expect(holders(painter)).toEqual([holder]);
    expect(holder.children).toEqual(held);
    for (const at of CORNERS) close(through(holder, at), said(OTHER, at));
    expect(holder.alpha).toBe(OTHER.alpha);
    // No move named for it: as laid, each point where the composer put it, at its whole light.
    painter.move([]);
    painter.show(screen(), null, null);
    expect(holders(painter)).toEqual([holder]);
    for (const at of CORNERS) close(through(holder, at), at);
    expect(holder.alpha).toBe(1);
  });

  it('a guest seated straight after the moved depth stands on the root over its holder, and one seated inside it stands between two holders of that depth', () => {
    const painter = new Painter(kit);
    const guest = new pixi.Container();
    painter.guest(MARK, guest);
    painter.move([MOVE]);
    painter.show(screen(), null, null);
    expect(painter.root.children.map((child) => (child === guest ? 'guest' : child.constructor.name))).toEqual(['Graphics', 'Moved', 'guest', 'Graphics']);
    // A guest named at the word inside the piece: the plate under it, the word over it, both moved alike.
    const inside = new pixi.Container();
    painter.guest(INSIDE, inside);
    painter.show(screen([...DEPTHS, depth(INSIDE, 2, 2)]), null, null);
    expect(painter.root.children.map((child) => (child === guest ? 'guest' : child === inside ? 'inside' : child.constructor.name))).toEqual(['Graphics', 'Moved', 'inside', 'Moved', 'guest', 'Graphics']);
    const [under, over, ...more] = holders(painter);
    expect(more).toEqual([]);
    expect(under!.children.map((child) => child.constructor.name)).toEqual(['Graphics']);
    expect(over!.children.map((child) => child.constructor.name)).toEqual(['Text']);
    for (const holder of [under!, over!]) {
      for (const at of CORNERS) close(through(holder, at), said(MOVE, at));
      expect(holder.alpha).toBe(MOVE.alpha);
    }
    // The guests are their owner's: a screen that names neither depth holds neither, and neither is let go.
    painter.show(screen(null), null, null);
    expect(painter.root.children).not.toContain(guest);
    expect(painter.root.children).not.toContain(inside);
    expect(guest.destroyed).toBe(false);
    expect(inside.destroyed).toBe(false);
  });

  it('a screen that does not name the depth holds no holder, the word that stood in one is kept for the next screen, and the move of a depth no screen names moves nothing', () => {
    const painter = new Painter(kit);
    painter.move([MOVE, { ...MOVE, depth: 'made.up.nowhere' }]);
    painter.show(screen(), null, null);
    const before = holders(painter)[0]!;
    const text = before.children[1] as InstanceType<Pixi['Text']>;
    painter.show(screen(null), null, null);
    expect(holders(painter)).toEqual([]);
    expect(before.destroyed).toBe(true);
    // The word went the way of a word laid on the root: to the painter's own store, and from there as the store
    // goes (this test's painter makes each word anew and takes none back, so the store lets its words go at the
    // end of the showing; the real painter takes them back by their label). It is not let go with its holder
    // in any other way than a word of the root is.
    const plain = new Painter(kit);
    plain.show(screen(), null, null);
    const onRoot = plain.root.children.find((child) => child instanceof pixi.Text)!;
    plain.show(screen(null), null, null);
    expect(text.destroyed).toBe(onRoot.destroyed);
    expect(painter.root.children.map((child) => child.constructor.name)).toEqual(['Graphics', 'Text', 'Graphics']);
  });

  it('what a painter has laid is told with a holder\'s things in the holder\'s place (laidOf)', () => {
    const painter = new Painter(kit);
    painter.show(screen(), null, null);
    const plain = paint.laidOf(painter.root).map((child) => child.constructor.name);
    painter.move([MOVE]);
    painter.show(screen(), null, null);
    // The ground and the plate no longer share one drawing: the plate's is the holder's own.
    expect(paint.laidOf(painter.root).map((child) => child.constructor.name)).toEqual(['Graphics', 'Graphics', 'Text', 'Graphics']);
    expect(plain).toEqual(['Graphics', 'Text', 'Graphics']);
  });
});
