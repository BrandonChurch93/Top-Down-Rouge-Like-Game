// What is made ahead of a screen (O1894; the row of the hand's first picture, tests/doorways/hand-paint.mjs:
// "what a hand needs of such is made before the ride's clock begins (the land's first picture, which the plan's
// line leaves out)"). The painter lays a screen ahead of its showing, lets the page draw it once, and takes it
// off again; the words and the fading grounds it made then are kept between the showings that use them, counted
// with the words held, and let go on the caller's word. The words and sizes of this file are made up: no word
// and no number of the game.
import './fit/limit-files';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Item, Radial } from '../../src/ui/compose';
import { readRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const { register: NO_KIT } = readRegister({ version: 1, fonts: {}, parts: {} });
const BOX: Rect = { x: 10, y: 20, width: 64, height: 64 };
const INK = { color: 0x112233, alpha: 1 };
const word = (text: string): Item => ({ kind: 'text', rect: BOX, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1 });
const FADE: Radial = { centre: { x: BOX.x + BOX.width / 2, y: BOX.y + BOX.height / 2 }, radii: { x: BOX.width / 2, y: BOX.height / 2 }, stops: [{ at: 0, paint: INK }, { at: 1, paint: { color: INK.color, alpha: 0 } }] };
const ground = (rect: Rect = BOX): Item => ({ kind: 'rect', rect, fill: null, stroke: null, strokeW: 0, radius: 0, alpha: 1, glow: FADE });
const screen = (...items: (string | Item)[]): { items: Item[]; controls: never[]; scrolls: never[] } => ({ items: items.map((item) => (typeof item === 'string' ? word(item) : item)), controls: [], scrolls: [] });
/** The words of the made-up screens: one of the screen made ahead, one of a card laid on it at its showing, one of another screen. */
const [TITLE, CARD, HUD, TAG] = ['title', 'card', 'hud', 'tag'] as const;
/** A size of a made-up texture, in pixels. */
const SMALL: [number, number] = [100, 20];
/** A colour's channels of a pixel, a byte each. */
const CHANNELS = 4;
const nothing = (): void => undefined;

describe('what is made ahead of a screen: kept between its showings, counted, let go on word', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Word = InstanceType<Pixi['Text']>;
  type Tex = InstanceType<Pixi['Texture']>;
  type Painter = InstanceType<Paint['ScreenPainter']>;
  let pixi: Pixi;
  let paint: Paint;
  let Made: new (kit: Kit) => Painter;
  let heard: string[][] = [];

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // Node has no canvas to measure a word on: the word is taken where one lies idle under its label (the
    // painter's own taking, `idle`), else made, and laid unmeasured.
    Made = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = this.idle(item.text) ?? new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width, configurable: true }, height: { value: item.rect.height, configurable: true } });
        return made;
      }
    };
  });
  beforeEach(() => { pixi.TexturePool.clear(); heard = []; });

  const kitOf = (): Kit => ({ register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [], beat: (told) => { heard.push([...told]); } });
  const words = (painter: Painter): Word[] => painter.root.children.filter((kid): kid is Word => kid instanceof pixi.Text);
  const labels = (painter: Painter): string[] => words(painter).map((kid) => kid.label);
  const grounds = (painter: Painter): Tex[] => painter.root.children.filter((kid): kid is InstanceType<Pixi['Sprite']> => kid instanceof pixi.Sprite).map((kid) => kid.texture);
  const bytesOf = (texture: Tex): number => texture.source.pixelWidth * texture.source.pixelHeight * CHANNELS;
  /** The library's note of a word's texture on the word once it has drawn it (node has no renderer to draw one). */
  const drawn = (text: Word, texture: Tex): void => { (text._gpuData as Record<number, unknown>)[1] = { texture, destroy: () => undefined }; };

  it('the screen made ahead is laid, drawn once by the caller and taken off; what stood stands again, and the kit hears no showing of it', () => {
    const painter = new Made(kitOf());
    painter.show(screen(HUD), null, null);
    const told = heard.length;
    let draws = 0;
    let seen: string[] = [];
    painter.ahead(screen(TITLE, TAG), () => { draws += 1; seen = labels(painter); });
    expect(draws).toBe(1);
    expect(seen).toEqual([TITLE, TAG]);
    expect(labels(painter)).toEqual([HUD]);
    expect(heard.length).toBe(told);
    // A painter that showed nothing yet stands empty after it, and its first screen is laid as ever.
    const bare = new Made(kitOf());
    bare.ahead(screen(TITLE), nothing);
    expect(bare.root.children.length).toBe(0);
    bare.show(screen(HUD), null, null);
    expect(labels(bare)).toEqual([HUD]);
    painter.destroy();
    bare.destroy();
  });

  it('a word made ahead is the same word at every later showing of its screen; a word not made ahead is let go with its screen, as before', () => {
    const painter = new Made(kitOf());
    let made: Word[] = [];
    painter.ahead(screen(TITLE), () => { made = words(painter); });
    expect(made.length).toBe(1);
    painter.show(screen(HUD), null, null);
    expect(made[0]!.destroyed).toBe(false);
    painter.show(screen(TITLE, CARD), null, null);
    const [title, card] = words(painter);
    expect(title).toBe(made[0]);
    // The screen leaves: the word of the card is let go, the word made ahead is kept ...
    painter.show(screen(HUD), null, null);
    expect([title!.destroyed, card!.destroyed]).toEqual([false, true]);
    // ... and stands in the screen's second showing, and its third.
    painter.show(screen(TITLE, CARD), null, null);
    expect(words(painter)[0]).toBe(title);
    expect(words(painter)[1]).not.toBe(card);
    painter.show(null, null, null);
    painter.show(screen(TITLE), null, null);
    expect(words(painter)[0]).toBe(title);
    painter.destroy();
    // RED CONTROL: with nothing made ahead the word of a screen that left is another word at its next showing.
    const plain = new Made(kitOf());
    plain.show(screen(TITLE), null, null);
    const first = words(plain)[0]!;
    plain.show(screen(HUD), null, null);
    expect(first.destroyed).toBe(true);
    plain.show(screen(TITLE), null, null);
    expect(words(plain)[0]).not.toBe(first);
    plain.destroy();
  });

  it('no more words are kept than were made ahead: a second word of the same label laid at a showing is let go with it', () => {
    const painter = new Made(kitOf());
    painter.ahead(screen(TAG), nothing);
    painter.show(screen(TAG, TAG), null, null);
    const pair = words(painter);
    painter.show(screen(HUD), null, null);
    expect(pair.filter((kid) => kid.destroyed).length).toBe(1);
    painter.destroy();
  });

  it('the library lets no kept word go by itself; a word that is not kept it may', () => {
    const painter = new Made(kitOf());
    let made: Word[] = [];
    painter.ahead(screen(TITLE), () => { made = words(painter); });
    expect(made[0]!.autoGarbageCollect).toBe(false);
    painter.show(screen(TITLE, CARD), null, null);
    expect(words(painter).map((kid) => kid.autoGarbageCollect)).toEqual([false, true]);
    painter.destroy();
  });

  it('ahead with no screen lets what was made ahead go: at once where it lies idle, with its screen where it stands; so does a painter let go', () => {
    const painter = new Made(kitOf());
    let made: Word[] = [];
    painter.ahead(screen(TITLE, TAG), () => { made = words(painter); });
    painter.show(screen(TITLE), null, null);
    const [title, tag] = made;
    painter.ahead(null);
    // The tag lay idle: gone. The title stands in the screen shown: it stays until its screen leaves, the library's to let go again.
    expect([title!.destroyed, tag!.destroyed]).toEqual([false, true]);
    expect(labels(painter)).toEqual([TITLE]);
    expect(title!.autoGarbageCollect).toBe(true);
    painter.show(screen(HUD), null, null);
    expect(title!.destroyed).toBe(true);
    // A second making ahead lets the first go.
    let again: Word[] = [];
    painter.ahead(screen(TITLE), () => { again = words(painter); });
    let third: Word[] = [];
    painter.ahead(screen(TITLE), () => { third = words(painter); });
    expect(third[0]).not.toBe(again[0]);
    expect([again[0]!.destroyed, third[0]!.destroyed]).toEqual([true, false]);
    painter.destroy();
    expect(third[0]!.destroyed).toBe(true);
  });

  it('wordsHeld counts the texture of a word kept off the stage, once', () => {
    const painter = new Made(kitOf());
    const texture = pixi.TexturePool.getOptimalTexture({ width: SMALL[0], height: SMALL[1], resolution: 1 });
    painter.ahead(screen(TITLE), () => { drawn(words(painter)[0]!, texture); });
    expect(labels(painter)).toEqual([]);
    expect(paint.wordsHeld()).toEqual({ textures: 1, bytes: bytesOf(texture) });
    // On the stage it is counted as any word there, and not twice.
    painter.show(screen(TITLE), null, null);
    expect(paint.wordsHeld()).toEqual({ textures: 1, bytes: bytesOf(texture) });
    painter.ahead(null);
    painter.show(null, null, null);
    expect(paint.wordsHeld()).toEqual({ textures: 0, bytes: 0 });
    painter.destroy();
  });

  it('a ground that fades made ahead is the same picture at its screen\'s showings, and is let go with the rest', () => {
    const painter = new Made(kitOf());
    let made: Tex[] = [];
    painter.ahead(screen(ground()), () => { made = grounds(painter); });
    expect(made.length).toBe(1);
    painter.show(screen(HUD), null, null);
    expect(made[0]!.destroyed).toBe(false);
    painter.show(screen(ground(), CARD), null, null);
    expect(grounds(painter)[0]).toBe(made[0]);
    painter.show(screen(HUD), null, null);
    expect(made[0]!.destroyed).toBe(false);
    painter.ahead(null);
    expect(made[0]!.destroyed).toBe(true);
    painter.destroy();
    // RED CONTROL: with nothing made ahead the ground of a screen that left is let go with it.
    const plain = new Made(kitOf());
    plain.show(screen(ground()), null, null);
    const first = grounds(plain)[0]!;
    plain.show(screen(HUD), null, null);
    expect(first.destroyed).toBe(true);
    plain.destroy();
  });
});
