// The painter draws no more of a word or a mark than the part the composer names for it (src/ui/compose.ts,
// `Item.clip`; src/ui/paint.ts, `Cut`): lore grown past a pane's foot, a chip's word past its row. An item
// with no `clip` is drawn as before. The boxes of this file are made up (no number of the game); the carried
// files are read as they stand.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { iconShapes, iconStrokes } from '../../src/ui/icon-strokes';
import { NO_KIT } from '../../src/ui/kit-register';
import { nameOf, words } from '../../src/ui/words';
import { patience } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';


const BOX: Rect = { x: 100, y: 60, width: 900, height: 500 };
const PART: Rect = { x: 100, y: 60, width: 900, height: 200 };
const SIDE: Rect = { x: 400, y: 60, width: 600, height: 500 };
const INK = { color: 0, alpha: 1 };
const shape = (kind: 'rect' | 'ellipse' | 'ring', clip?: Rect): Item => ({ kind, rect: BOX, fill: kind === 'ring' ? null : INK, stroke: kind === 'ring' ? INK : null, strokeW: 1, radius: 0, alpha: 1, ...(clip === undefined ? {} : { clip }) });
const word = (text: string, clip?: Rect): Item => ({ kind: 'text', rect: BOX, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1, ...(clip === undefined ? {} : { clip }) });
const screen = (items: Item[]): Composed => ({ items, controls: [], scrolls: [] });

describe('the painter and a part in sight (Item.clip)', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  let pixi: Pixi;
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;
  let kit: Kit;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    kit = { register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [] };
    // Node has no canvas to measure a word on: the word is made and laid unmeasured (a word with an icon beside it
    // is asked its size: it is told its room's); its mask is what is read here.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  const windowOf = (cut: InstanceType<Paint['Cut']>): Rect => {
    const b = cut.window.bounds;
    return { x: b.minX, y: b.minY, width: b.maxX - b.minX, height: b.maxY - b.minY };
  };

  it('draws a word, an ellipse and a ring that carry a clip each alone under a mask of that part, in the items\' order; the rest as before', () => {
    const painter = new Painter(kit);
    const items = [shape('rect'), shape('ellipse'), word('whole'), word('cut', PART), shape('ellipse'), shape('ellipse', SIDE), shape('ring', PART), shape('ring'), word('chip', SIDE)];
    painter.show(screen(items), null, null);
    const kids = painter.root.children;
    // The two shapes at the head share one Graphics, as do the two round a cut one where nothing stands between.
    expect(kids.map((kid) => kid.constructor)).toEqual([pixi.Graphics, pixi.Text, paint.Cut, pixi.Graphics, paint.Cut, paint.Cut, pixi.Graphics, paint.Cut]);
    const cuts = kids.filter((kid): kid is InstanceType<Paint['Cut']> => kid instanceof paint.Cut);
    const carried = items.filter((item) => item.clip !== undefined);
    expect(cuts.length).toBe(carried.length);
    cuts.forEach((cut, i) => {
      const item = carried[i]!;
      expect(cut.clip).toEqual(item.clip);
      expect(windowOf(cut)).toEqual(item.clip);
      expect(cut.mask).toBe(cut.window);
      // The item drawn whole, then its window: nothing else stands in the holder.
      expect(cut.children.length).toBe(2);
      expect(cut.children[1]).toBe(cut.window);
      expect(cut.children[0]!.constructor).toBe(item.kind === 'text' ? pixi.Text : pixi.Graphics);
      if (item.kind === 'text') expect(cut.children[0]!.label).toBe(item.text);
    });
    // No item without a clip is under a mask.
    expect(kids.filter((kid) => !(kid instanceof paint.Cut)).every((kid) => kid.mask === null || kid.mask === undefined)).toBe(true);
    painter.destroy();
  });

  it('lets a holder and its window go when the screen changes; its word leaves it as any word leaves the screen, unmasked', () => {
    const painter = new Painter(kit);
    painter.show(screen([word('cut', PART)]), null, null);
    const first = painter.root.children[0] as InstanceType<Paint['Cut']>;
    const text = first.children[0]!;
    painter.show(screen([word('other')]), null, null);
    expect(first.destroyed).toBe(true);
    expect(first.window.destroyed).toBe(true);
    expect(text.parent).toBeNull();
    expect(text.mask ?? null).toBeNull();
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Text]);
    // The same screen shown again is not drawn again: the holder stands.
    painter.show(screen([word('cut', PART)]), null, null);
    const again = painter.root.children[0]!;
    painter.show(screen([word('cut', PART)]), null, null);
    expect(painter.root.children[0]).toBe(again);
    // A clip that moves is another screen.
    painter.show(screen([word('cut', SIDE)]), null, null);
    expect((painter.root.children[0] as InstanceType<Paint['Cut']>).clip).toEqual(SIDE);
    painter.destroy();
  });

  it('in every carried file with a window that cuts: each word or mark that carries a clip is drawn under a mask of it, and no other', () => {
    let files = 0;
    let masked = 0;
    let stoodFor = 0;
    const kinds: Record<string, number> = {};
    for (const folder of screenFolders()) for (const { name, file } of layoutsOf(folder)) {
      if (!everyElement(file).some(({ el }) => el.clip !== undefined && el.clip !== false)) continue;
      const family = file.shape as Family;
      const ref = referenceSize(family);
      const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
      const made = compose(file as LayoutFile, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
      // An icon drawn by strokes or by filled shapes (src/ui/icon-strokes.ts) stands for its stand-in ring, the item after its box: one mark, one mask.
      const stood = (at: number): boolean => {
        const [box, ring] = [made.items[at - 1], made.items[at]!];
        if (box === undefined || box.kind !== 'rect' || ring.kind !== 'ring' || ring.stroke === null) return false;
        const part = (box as { piece?: { part: string } }).piece?.part;
        return part !== undefined && (iconStrokes(part, box.rect) !== null || iconShapes(part, box.rect) !== null) && (['x', 'y', 'width', 'height'] as const).every((side) => box.rect[side] === ring.rect[side]);
      };
      const carried = made.items.filter((item, at) => item.clip !== undefined && !stood(at));
      stoodFor += made.items.filter((item, at) => item.clip !== undefined && stood(at)).length;
      if (carried.length === 0) continue;
      files += 1;
      const painter = new Painter(kit);
      painter.show(made, null, null);
      // A row that fades at its window's sides keeps its things in one holder (`Faded`): read in the holder's place.
      const cuts = paint.laidOf(painter.root).filter((kid): kid is InstanceType<Paint['Cut']> => kid instanceof paint.Cut);
      expect(cuts.map((cut) => cut.clip), `${folder}/${name}`).toEqual(carried.map((item) => item.clip));
      expect(cuts.map(windowOf), `${folder}/${name}`).toEqual(carried.map((item) => item.clip));
      for (const item of carried) kinds[item.kind] = (kinds[item.kind] ?? 0) + 1;
      masked += cuts.length;
      painter.destroy();
    }
    expect(files).toBeGreaterThan(0);
    console.log(`paint-clip: ${files} carried files hold an item with a clip; ${masked} drawn under a mask (${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join(', ')}); ${stoodFor} stand-in rings left out for an icon drawn by strokes`);
  }, patience('paintClipMask'));
});
