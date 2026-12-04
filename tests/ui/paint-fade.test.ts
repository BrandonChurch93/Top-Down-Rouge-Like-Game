// The painter lays the fade of a row that scrolls sideways (src/ui/compose.ts, `Item.fade`; src/ui/paint.ts,
// `Faded`, `fadeBands`; research/round7/compose/SCHEMA.md l.627: "Drawn as a mask on the window's children: the
// row is clear at the window's edge and whole at that width inward, in a straight ramp. Nothing is laid over the
// ground"; the lead's BUILD-33, point 11 (d): the Bestiary's land row is cut under the fade, not hard). One mask a
// window; the things under it are drawn as they are without it. The boxes of this file are made up (no number of
// the game); the carried files are read as they stand.
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Fade, type Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { NO_KIT } from '../../src/ui/kit-register';
import { nameOf, words } from '../../src/ui/words';
import { patience } from './fit/patience';
import { everyElement, layoutsOf, screenFolders } from './fit/walk';

const BOX: Rect = { x: 100, y: 60, width: 900, height: 50 };
const OVER: Rect = { x: 300, y: 40, width: 80, height: 90 };
const PART: Rect = { x: 800, y: 60, width: 200, height: 50 };
const ROW: Fade = { rect: BOX, left: 30, right: 120 };
const OTHER: Fade = { rect: { ...BOX, y: 400 }, left: 0, right: 60 };
const INK = { color: 0, alpha: 1 };
const shape = (rect: Rect, more: Partial<Item> = {}): Item => ({ kind: 'rect', rect, fill: INK, stroke: null, strokeW: 1, radius: 0, alpha: 1, ...more }) as Item;
const word = (text: string, more: Partial<Item> = {}): Item => ({ kind: 'text', rect: BOX, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1, ...more }) as Item;
const screen = (items: Item[]): Composed => ({ items, controls: [], scrolls: [] });
const sum = (list: readonly number[]): number => list.reduce((a, b) => a + b, 0);

describe('the painter and a row that fades at its window\'s sides (Item.fade)', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Held = InstanceType<Paint['Faded']>;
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
    // Node has no canvas to measure a word on: the word is made and laid unmeasured; its holder is what is read here.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  /** Where a piece of a mask lies: a ramp by its place and size, the whole middle by what was drawn of it. */
  const placeOf = (piece: unknown): Rect => {
    if (piece instanceof pixi.Sprite) return { x: piece.x, y: piece.y, width: piece.width, height: piece.height };
    const b = (piece as InstanceType<Pixi['Graphics']>).bounds;
    return { x: b.minX, y: b.minY, width: b.maxX - b.minX, height: b.maxY - b.minY };
  };
  const holders = (painter: InstanceType<Paint['ScreenPainter']>): Held[] => painter.root.children.filter((kid): kid is Held => kid instanceof paint.Faded);

  it('the bands of a mask: the ramp at the left, the whole middle, the ramp at the right, as wide together as the window; no band at a side with no fade; two fades wider than the window meet', () => {
    const three = paint.fadeBands(ROW, BOX.y, BOX.height);
    expect(three.map((band) => [band.from, band.to])).toEqual([[0, 1], [1, 1], [1, 0]]);
    expect(three.map((band) => band.rect.width)).toEqual([ROW.left, BOX.width - ROW.left - ROW.right, ROW.right]);
    expect(three.map((band) => band.rect.x)).toEqual([BOX.x, BOX.x + ROW.left, BOX.x + BOX.width - ROW.right]);
    for (const band of three) expect([band.rect.y, band.rect.height]).toEqual([BOX.y, BOX.height]);
    const two = paint.fadeBands(OTHER, BOX.y, BOX.height);
    expect(two.map((band) => [band.from, band.to])).toEqual([[1, 1], [1, 0]]);
    expect(sum(two.map((band) => band.rect.width))).toBe(BOX.width);
    expect(paint.fadeBands({ rect: BOX, left: 0, right: 0 }, BOX.y, BOX.height).map((band) => [band.from, band.to, band.rect.width])).toEqual([[1, 1, BOX.width]]);
    const met = paint.fadeBands({ rect: BOX, left: BOX.width, right: BOX.width }, BOX.y, BOX.height);
    expect(met.map((band) => [band.from, band.to])).toEqual([[0, 1], [1, 0]]);
    expect(met.map((band) => band.rect.width)).toEqual([BOX.width / met.length, BOX.width / met.length]);
  });

  it('the things that follow one another with one window\'s fade lie in one holder under one mask, drawn as they are without it; a thing with no fade and another window\'s row stand outside it', () => {
    const items = [shape(BOX), shape(BOX, { fade: ROW }), word('one', { fade: ROW }), shape(OVER, { fade: ROW }), word('cut', { fade: ROW, clip: PART }), shape(BOX), word('after'), word('other', { fade: OTHER })];
    const painter = new Painter(kit);
    painter.show(screen(items), null, null);
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics, paint.Faded, pixi.Graphics, pixi.Text, paint.Faded]);
    const [row, other] = holders(painter);
    expect(row!.fade).toBe(ROW);
    expect(other!.fade).toBe(OTHER);
    // The row's things in their order, a cut one in its own holder, then the mask.
    expect(row!.children.map((kid) => kid.constructor)).toEqual([pixi.Graphics, pixi.Text, pixi.Graphics, paint.Cut, pixi.Container]);
    expect(row!.children[row!.children.length - 1]).toBe(row!.ramp);
    expect((row!.children[3] as InstanceType<Paint['Cut']>).clip).toEqual(PART);
    // The mask is laid by its light, asked by name, and is no part of what is drawn or measured.
    expect(row!.by).toBeInstanceOf(pixi.AlphaMask);
    expect(row!.by.mask).toBe(row!.ramp);
    expect((row as unknown as { effects: unknown[] }).effects).toEqual([row!.by]);
    expect(row!.mask ?? null).toBeNull();
    expect(row!.ramp.includeInBuild).toBe(false);
    expect(row!.ramp.measurable).toBe(false);
    // Its bands are the window's, as high as the things held and the window, and the window's height more over and under.
    const top = Math.min(BOX.y, OVER.y);
    const bottom = Math.max(BOX.y + BOX.height, OVER.y + OVER.height);
    expect(row!.bands).toEqual(paint.fadeBands(ROW, top - BOX.height, bottom - top + BOX.height + BOX.height));
    // One piece a band, on the band's box: a ramp's picture where the band's two edges differ, a plain shape where they do not.
    expect(row!.ramp.children.map((piece) => piece.constructor)).toEqual(row!.bands.map((band) => (band.from !== band.to ? pixi.Sprite : pixi.Graphics)));
    expect(row!.ramp.children.map(placeOf)).toEqual(row!.bands.map((band) => band.rect));
    // The two ramps are the two halves of one picture, the rising and the falling, each a dot wide from a dot's middle to the next's.
    const [rise, , fall] = row!.ramp.children as unknown as [InstanceType<Pixi['Sprite']>, unknown, InstanceType<Pixi['Sprite']>];
    expect(rise.texture.source).toBe(fall.texture.source);
    expect(rise.texture).not.toBe(fall.texture);
    expect([rise.texture.frame.width, fall.texture.frame.width]).toEqual([1, 1]);
    expect(fall.texture.frame.x - rise.texture.frame.x).toBe(1);
    expect(rise.texture.source.scaleMode).toBe('linear');
    // What is laid, read in the holders' place, is what is laid of the same things with no fade.
    const plain = new Painter(kit);
    plain.show(screen(items.map((item) => ({ ...item, fade: undefined }) as Item)), null, null);
    expect(holders(plain)).toEqual([]);
    const kinds = paint.laidOf(painter.root).map((kid) => [kid.constructor, kid instanceof pixi.Text ? kid.label : '']);
    // With no fade the shapes that follow one another share one Graphics across the row's edge; with it the row's are its own.
    expect(kinds.filter(([kind]) => kind !== pixi.Graphics)).toEqual(plain.root.children.map((kid) => [kid.constructor, kid instanceof pixi.Text ? kid.label : '']).filter(([kind]) => kind !== pixi.Graphics));
    painter.destroy();
    plain.destroy();
  });

  it('lets the holder and its mask go when the screen changes; its words, cut or not, leave it as any word leaves the screen', () => {
    const painter = new Painter(kit);
    painter.show(screen([word('one', { fade: ROW }), word('cut', { fade: ROW, clip: PART })]), null, null);
    const [row] = holders(painter);
    const one = row!.children[0]!;
    const cut = row!.children[1] as InstanceType<Paint['Cut']>;
    const inner = cut.children[0]!;
    painter.show(screen([word('else')]), null, null);
    expect(row!.destroyed).toBe(true);
    expect(row!.ramp.destroyed).toBe(true);
    expect(cut.destroyed).toBe(true);
    for (const text of [one, inner]) {
      expect(text.parent).toBeNull();
      expect(text.mask ?? null).toBeNull();
    }
    expect(painter.root.children.map((kid) => kid.constructor)).toEqual([pixi.Text]);
    // The same row shown again is not drawn again; a fade that moves is another screen.
    painter.show(screen([word('one', { fade: ROW })]), null, null);
    const again = painter.root.children[0]!;
    painter.show(screen([word('one', { fade: ROW })]), null, null);
    expect(painter.root.children[0]).toBe(again);
    painter.show(screen([word('one', { fade: OTHER })]), null, null);
    expect(holders(painter).map((held) => held.fade)).toEqual([OTHER]);
    painter.destroy();
  });

  it('in every carried file whose window names a fade: one holder a window, holding each thing the composer told the fade on and no other, its mask the window\'s bands', () => {
    let files = 0;
    let masks = 0;
    let things = 0;
    let cutThings = 0;
    const screens = new Map<string, number>();
    for (const folder of screenFolders()) for (const { name, file } of layoutsOf(folder)) {
      if (!everyElement(file).some(({ el }) => Array.isArray((el as { fade?: unknown }).fade))) continue;
      const family = file.shape as Family;
      const ref = referenceSize(family);
      const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
      const made = compose(file as LayoutFile, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
      // A word is laid in its own Text, named by its words here; the layers of its treatment are other Texts beside it.
      const texts = new Set(made.items.map((item) => (item.kind === 'text' ? item.text : null)));
      const wordsIn = (kids: readonly unknown[]): string[] => kids.filter((kid) => kid instanceof pixi.Text && texts.has(kid.label)).map((kid) => (kid as { label: string }).label).sort();
      const told = new Map<Fade, Item[]>();
      for (const item of made.items) if (item.fade !== undefined) told.set(item.fade, [...(told.get(item.fade) ?? []), item]);
      if (told.size === 0) continue;
      files += 1;
      screens.set(folder, (screens.get(folder) ?? 0) + 1);
      const painter = new Painter(kit);
      painter.show(made, null, null);
      const held = holders(painter);
      // One holder a window: the things of a window follow one another in what was composed.
      expect(held.map((row) => row.fade), `${folder}/${name}`).toEqual([...told.keys()]);
      for (const row of held) {
        const mine = told.get(row.fade)!;
        expect(row.bands, `${folder}/${name}`).toEqual(paint.fadeBands(row.fade, row.bands[0]!.rect.y, row.bands[0]!.rect.height));
        expect(sum(row.bands.map((band) => band.rect.width)), `${folder}/${name}`).toBeCloseTo(row.fade.rect.width);
        // The mask is as high as its things and its window at the least.
        const top = Math.min(row.fade.rect.y, ...mine.map((item) => item.rect.y));
        const bottom = Math.max(row.fade.rect.y + row.fade.rect.height, ...mine.map((item) => item.rect.y + item.rect.height));
        expect(row.bands[0]!.rect.y, `${folder}/${name}`).toBeLessThanOrEqual(top);
        expect(row.bands[0]!.rect.y + row.bands[0]!.rect.height, `${folder}/${name}`).toBeGreaterThanOrEqual(bottom);
        // Each cut thing of the row is under its own cut inside the holder, and each word of the row is in it.
        const cuts = row.children.filter((kid): kid is InstanceType<Paint['Cut']> => kid instanceof paint.Cut);
        expect(wordsIn([...row.children, ...cuts.flatMap((cut) => cut.children)]), `${folder}/${name}`).toEqual(mine.filter((item) => item.kind === 'text').map((item) => (item.kind === 'text' ? item.text : '')).sort());
        things += mine.length;
        cutThings += cuts.length;
      }
      // No thing with no fade is in a holder: the words outside are the words told no fade.
      const outside = wordsIn(painter.root.children.flatMap((kid) => (kid instanceof paint.Cut ? kid.children : [kid])));
      expect(outside, `${folder}/${name}`).toEqual(made.items.filter((item) => item.kind === 'text' && item.fade === undefined).map((item) => (item.kind === 'text' ? item.text : '')).sort());
      masks += held.length;
      painter.destroy();
    }
    expect(files).toBeGreaterThan(0);
    console.log(`paint-fade: ${files} carried files tell a fade (${[...screens].map(([folder, n]) => `${folder} ${n}`).join(', ')}); ${masks} masks laid, one a window, over ${things} things, ${cutThings} of them cut by the window too`);
  }, patience('paintFadeEveryFile'));
});
