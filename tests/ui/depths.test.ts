// A DEPTH OF A SCREEN AND A GUEST LAID AT IT (src/ui/layouts.ts `depth`, `at_depth`; src/ui/compose.ts `Depth`;
// src/ui/paint.ts `guest`). Built for the paint of the Level Up moment (kit/addenda/037, rule 17: the rays, the
// sparks, the ring, the sweep and the pips' pulse are the effects painter's, the laying the apps builder's):
// a drawer that is not the screen's fills Containers of its own, and the screen says where each stands.
//
// HELD HERE:
//  - an element a binder names a depth draws as it drew: the items are the same, one for one; the composed
//    screen says where the depth stands in them, which items the element itself made and its box;
//  - an element that draws nothing is a depth all the same (a mark between two neighbours);
//  - an element put off to a depth is drawn there, just over the depth's place, and nowhere else; what it
//    draws is what it drew; where no such depth follows it, it is drawn last;
//  - a screen with no depth says none (the composed screen holds no such list);
//  - the painter lays a guest at its depth, in the items' order, straight on its root; it never frees one;
//    a screen with no such depth shows no guest; a guest shown inside a word's letters stands in a holder
//    of its own with the word's shape as its mask.
// The file is the carried hand of Level Up, read as it stands; the painter's items are made up (no number of the game).
import './fit/limit-files';
import { beforeAll, describe, expect, it } from 'vitest';
import { compose, type Composed, type Depth, type Item } from '../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import type { Kit } from '../../src/ui/paint';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family, Rect } from '../../src/ui/window-rule';
import { NO_KIT } from '../../src/ui/kit-register';
import { nameOf, words } from '../../src/ui/words';
import { layoutFile } from '../app/helpers';

const FAMILY: Family = 'computer';
const TITLE = 'run.card.title';
const PIP = / pip \d+$|^pip \d+$/;
const hand = (): LayoutFile => layoutFile('level_up', 'hand_held_card', FAMILY);
const made = (file: LayoutFile): Composed => {
  const ref = referenceSize(FAMILY);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: false, insets: referenceInsets(FAMILY) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale });
};
const mark = (depth: string): LayoutElement => ({ name: `a mark, ${depth}`, depth });
const depthOf = (screen: Composed, name: string): Depth => {
  const found = (screen.depths ?? []).filter((d) => d.name === name);
  expect(found, `one depth named ${name}`).toHaveLength(1);
  return found[0]!;
};
/** The first card of the file that holds pips, and its pips. */
const cardPips = (file: LayoutFile): LayoutElement[] => {
  for (const el of file.elements) {
    const pips = (el.children ?? []).flatMap((kid) => (kid.children ?? []).filter((p) => PIP.test(p.name)));
    if (/^card /.test(el.name) && pips.length > 0) return pips;
  }
  throw new Error('The carried hand holds no card with pips');
};

describe('a depth of a screen (compose)', () => {
  it('a screen no binder named a depth in says none', () => {
    expect('depths' in made(hand())).toBe(false);
  });

  it('a mark draws nothing and is a depth; a named element draws as it drew and says its own items and its box', () => {
    const plain = made(hand());
    const file = hand();
    const at = file.elements.findIndex((el) => el.text_key === TITLE);
    expect(at, 'the words LEVEL UP lie among the screen\'s own elements').toBeGreaterThan(0);
    const word = file.elements[at]!;
    word.depth = 'words';
    file.elements.splice(at, 1, mark('under'), word, mark('over'));
    const screen = made(file);
    expect(screen.items).toEqual(plain.items);
    expect(screen.controls).toEqual(plain.controls);
    const under = depthOf(screen, 'under'), over = depthOf(screen, 'over'), own = depthOf(screen, 'words');
    expect(own.to).toBeGreaterThan(own.from);
    expect(own.at).toBe(own.from);
    const drawn = screen.items.slice(own.from, own.to);
    expect(drawn.some((item) => item.kind === 'text' && item.text === words(TITLE))).toBe(true);
    expect(own.rect.width).toBeGreaterThan(0);
    expect(own.rect.height).toBeGreaterThan(0);
    // The marks stand just under and just over it, and made nothing.
    expect([under.at, under.from, under.to]).toEqual([own.from, own.from, own.from]);
    expect([over.at, over.from, over.to]).toEqual([own.to, own.to, own.to]);
    // In the order met.
    expect(screen.depths!.map((d) => d.name)).toEqual(['under', 'words', 'over']);
  });

  it('an element put off to a depth is drawn there, as it drew, and nowhere else; the rest keeps its order', () => {
    // Named alone, where they lie: what each pip draws.
    const named = hand();
    const two = cardPips(named).slice(0, 2);
    expect(two).toHaveLength(2);
    for (const pip of two) pip.depth = 'pip';
    const inPlace = made(named);
    const own = (inPlace.depths ?? []).filter((d) => d.name === 'pip');
    expect(own).toHaveLength(2);
    const pipItems = own.flatMap((d) => inPlace.items.slice(d.from, d.to));
    expect(pipItems.length).toBeGreaterThanOrEqual(2);
    // Without them: the rest.
    const without = hand();
    for (const pip of cardPips(without).slice(0, 2)) pip.hidden = true;
    const rest = made(without).items;
    // Put off to a mark after the last card.
    const file = hand();
    for (const pip of cardPips(file).slice(0, 2)) { pip.depth = 'pip'; pip.at_depth = 'pips'; }
    const last = file.elements.map((el, i) => (/^card /.test(el.name) ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    file.elements.splice(last + 1, 0, mark('pips'));
    const screen = made(file);
    const place = depthOf(screen, 'pips');
    expect(screen.items.slice(place.at, place.at + pipItems.length)).toEqual(pipItems);
    expect([...screen.items.slice(0, place.at), ...screen.items.slice(place.at + pipItems.length)]).toEqual(rest);
    // The mark's own items begin after what was put off to it; each pip says its items there.
    expect([place.from, place.to]).toEqual([place.at + pipItems.length, place.at + pipItems.length]);
    const moved = (screen.depths ?? []).filter((d) => d.name === 'pip');
    expect(moved.map((d) => d.rect)).toEqual(own.map((d) => d.rect));
    expect(moved.map((d) => d.from)[0]).toBe(place.at);
    expect(moved.map((d) => d.to)[moved.length - 1]).toBe(place.at + pipItems.length);
  });

  it('with no such depth after it, what was put off is drawn last', () => {
    const named = hand();
    const first = cardPips(named)[0]!;
    first.depth = 'pip';
    const inPlace = made(named);
    const own = depthOf(inPlace, 'pip');
    const pipItems = inPlace.items.slice(own.from, own.to);
    const file = hand();
    const pip = cardPips(file)[0]!;
    pip.depth = 'pip';
    pip.at_depth = 'no such depth';
    const screen = made(file);
    expect(screen.items).toHaveLength(inPlace.items.length);
    expect(screen.items.slice(screen.items.length - pipItems.length)).toEqual(pipItems);
    expect(depthOf(screen, 'pip').to).toBe(screen.items.length);
  });
});

const BOX: Rect = { x: 100, y: 60, width: 900, height: 500 };
const INK = { color: 0, alpha: 1 };
const shape = (): Item => ({ kind: 'rect', rect: BOX, fill: INK, stroke: null, strokeW: 1, radius: 0, alpha: 1 });
const word = (text: string): Item => ({ kind: 'text', rect: BOX, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1 });
const depth = (name: string, at: number, from = at, to = at): Depth => ({ name, at, from, to, rect: BOX });
const screen = (items: Item[], depths?: Depth[]): Composed => ({ items, controls: [], scrolls: [], ...(depths === undefined ? {} : { depths }) });

describe('a guest at a depth (the painter)', () => {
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
    // A word of the test's own: node has no canvas to measure one on.
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });

  const ITEMS = (): Item[] => [shape(), shape(), word('a word'), shape()];

  it('lays a guest at its depth, in the items\' order, straight on its root', () => {
    const painter = new Painter(kit);
    const guest = new pixi.Container();
    painter.guest('here', guest);
    // Between two shapes that would share one drawing: they are two, the guest between them.
    painter.show(screen(ITEMS(), [depth('here', 1)]), null, null);
    expect(painter.root.children.map((kid) => (kid === guest ? 'guest' : kid.constructor.name))).toEqual(['Graphics', 'guest', 'Graphics', 'Text', 'Graphics']);
    expect(guest.parent).toBe(painter.root);
    // Under everything, and over everything.
    painter.show(screen(ITEMS(), [depth('here', 0)]), null, null);
    expect(painter.root.children.map((kid) => (kid === guest ? 'guest' : kid.constructor.name))).toEqual(['guest', 'Graphics', 'Text', 'Graphics']);
    painter.show(screen(ITEMS(), [depth('here', ITEMS().length)]), null, null);
    expect(painter.root.children.map((kid) => (kid === guest ? 'guest' : kid.constructor.name))).toEqual(['Graphics', 'Text', 'Graphics', 'guest']);
    painter.destroy();
    expect(guest.destroyed, 'who gave the guest keeps it').toBe(false);
  });

  it('never frees a guest: a screen with no such depth shows none, and the next with one shows it again', () => {
    const painter = new Painter(kit);
    const guest = new pixi.Container();
    const inner = new pixi.Container();
    guest.addChild(inner);
    painter.guest('here', guest);
    painter.show(screen(ITEMS(), [depth('here', 1)]), null, null);
    painter.show(screen(ITEMS()), null, null);
    expect(guest.parent).toBeNull();
    expect([guest.destroyed, inner.destroyed]).toEqual([false, false]);
    expect(painter.root.children.map((kid) => kid.constructor.name)).toEqual(['Graphics', 'Text', 'Graphics']);
    painter.show(screen(ITEMS(), [depth('there', 1)]), null, null);
    expect(guest.parent).toBeNull();
    painter.show(screen(ITEMS(), [depth('here', 3)]), null, null);
    expect(guest.parent).toBe(painter.root);
    expect(guest.children).toEqual([inner]);
    painter.show(null, null, null);
    expect(guest.parent).toBeNull();
    expect(guest.destroyed).toBe(false);
    painter.destroy();
  });

  it('a guest shown inside a word\'s letters stands in a holder of its own, masked by the word\'s shape; with no such word it is not shown', () => {
    const painter = new Painter(kit);
    const guest = new pixi.Container();
    painter.guest('over', guest, 'words');
    painter.show(screen(ITEMS(), [depth('words', 2, 2, 3), depth('over', 3)]), null, null);
    const holder = painter.root.children.find((kid) => kid instanceof paint.Guested) as InstanceType<Paint['Guested']> | undefined;
    expect(holder, 'a holder of the guest').toBeDefined();
    expect(painter.root.children.map((kid) => (kid === holder ? 'holder' : kid.constructor.name))).toEqual(['Graphics', 'Text', 'holder', 'Graphics']);
    expect(holder!.guest).toBe(guest);
    expect(holder!.children).toEqual([guest, holder!.shape]);
    expect(holder!.effects).toContain(holder!.by);
    expect(holder!.by.mask).toBe(holder!.shape);
    // The shape is the word's letters where the word stands.
    const laid = painter.root.children.find((kid) => kid instanceof pixi.Text) as InstanceType<Pixi['Text']>;
    expect(holder!.shape.text).toBe(laid.text);
    expect([holder!.shape.x, holder!.shape.y, holder!.shape.scale.x]).toEqual([laid.x, laid.y, laid.scale.x]);
    // No word of that depth: the guest is not shown, and is kept.
    painter.show(screen(ITEMS(), [depth('over', 3)]), null, null);
    expect(guest.parent).toBeNull();
    expect(guest.destroyed).toBe(false);
    expect(painter.root.children.some((kid) => kid instanceof paint.Guested)).toBe(false);
    painter.destroy();
  });
});
