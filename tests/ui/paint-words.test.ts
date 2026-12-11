// The words' pool (the lead's order of Dec 4, 2026, 12:57 PM MT, the packs' round: "THE WORDS' POOL: the
// textures the page makes itself (the lettering; MEASURED by the prober 52.9 MB in 188 textures on the iPad
// after every screen was shown, counted by no ledger until today) are counted, pooled and let go like
// pictures"). The canvas library keeps the texture of a word that is destroyed in a pool of its own
// (pixi.js TexturePool) and never lets it go; this file holds the count of them, the cap between two turns of
// the holding, and the letting go at a turn. The sizes of this file are made up; no number of the game.
import './fit/limit-files';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { readRegister, type Hold } from '../../src/ui/kit-register';
import type { Kit, KitIo } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

const [RUN, MENUS]: Hold[] = ['run', 'menus'];
const { register: NO_KIT } = readRegister({ version: 1, fonts: {}, parts: {} });
const BOX: Rect = { x: 10, y: 20, width: 64, height: 64 };
const INK = { color: 0x112233, alpha: 1 };
const word = (text: string): Item => ({ kind: 'text', rect: BOX, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1 });
const screen = (...words: string[]): { items: Item[]; controls: never[]; scrolls: never[] } => ({ items: words.map(word), controls: [], scrolls: [] });
/** The sizes of made-up words and of another user's texture, in pixels: no two of one size of the pool, so none is given for another. */
const [SMALL, WIDE, OTHER]: [number, number][] = [[100, 20], [300, 40], [600, 80]];
/** A colour's channels of a pixel, a byte each. */
const CHANNELS = 4;

describe('the textures of words: counted, capped between two turns, let go at a turn', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Tex = InstanceType<Pixi['Texture']>;
  let pixi: Pixi;
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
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
  beforeEach(() => { pixi.TexturePool.clear(); });

  const bytesOf = (texture: Tex): number => texture.source.pixelWidth * texture.source.pixelHeight * CHANNELS;
  /** A texture as the library makes one for a word of a size. */
  const taken = ([width, height]: [number, number]): Tex => pixi.TexturePool.getOptimalTexture({ width, height, resolution: 1 });
  /** The library's own giving back of a word's texture when its word is destroyed (AbstractTextSystem.returnTexture; node has no renderer to call it). */
  const givenBack = (texture: Tex): Tex => { pixi.AbstractTextSystem.prototype.returnTexture.call({ _retainCanvasContext: false }, texture); return texture; };
  /** A texture of a destroyed word, lying in the library's pool. */
  const idleWord = (size: [number, number] = SMALL): Tex => givenBack(taken(size));
  /** A texture another user of the library's pool gave back (a filter's). */
  const idleOther = (size: [number, number] = OTHER): Tex => { const made = taken(size); pixi.TexturePool.returnTexture(made); return made; };
  /** A size heavier than the cap alone; `twice`, another such, of another size of the pool. */
  const heavy = (twice = false): [number, number] => { const side = Math.ceil(Math.sqrt(paint.IDLE_WORDS_BYTES / CHANNELS)) + 1; return [side * (twice ? 1 + 1 : 1), side]; };

  it('the idle textures of words are counted, by their pixels; a texture of another user of the pool is none of them', () => {
    expect(paint.idleWords()).toEqual({ textures: 0, bytes: 0 });
    const [a, b] = [idleWord(SMALL), idleWord(WIDE)];
    idleOther();
    expect(bytesOf(a)).toBeGreaterThanOrEqual(SMALL[0] * SMALL[1] * CHANNELS);
    expect(paint.idleWords()).toEqual({ textures: 1 + 1, bytes: bytesOf(a) + bytesOf(b) });
    // RED CONTROL: a texture in use lies in no pool and is not counted idle.
    const used = taken(SMALL);
    expect(used).toBe(a);
    expect(paint.idleWords()).toEqual({ textures: 1, bytes: bytesOf(b) });
  });

  it('spillWords: more idle bytes than the most allowed and every idle word texture is let go, the others\' kept; at the most or under, none', () => {
    const [a, b] = [idleWord(SMALL), idleWord(WIDE)];
    const other = idleOther();
    const all = bytesOf(a) + bytesOf(b);
    expect(paint.spillWords(all)).toEqual({ textures: 0, bytes: 0 });
    expect([a.destroyed, b.destroyed, other.destroyed]).toEqual([false, false, false]);
    expect(paint.spillWords(all - 1)).toEqual({ textures: 1 + 1, bytes: all });
    expect([a.destroyed, b.destroyed, other.destroyed]).toEqual([true, true, false]);
    expect(paint.idleWords()).toEqual({ textures: 0, bytes: 0 });
    // The pool gives the other user's texture again, and a new one for a word.
    expect(taken(OTHER)).toBe(other);
    expect(taken(SMALL).destroyed).toBe(false);
  });

  it('the cap is a number of bytes of the painter\'s own, over nothing', () => {
    expect(Number.isInteger(paint.IDLE_WORDS_BYTES)).toBe(true);
    expect(paint.IDLE_WORDS_BYTES).toBeGreaterThan(0);
  });

  it('a turn of the holding lets go every idle texture of the pool, a word\'s and another\'s; the same word told again lets nothing go', async () => {
    const io: KitIo = { load: () => Promise.resolve(new pixi.Texture({ source: new pixi.TextureSource({ width: 8, height: 8 }) })), unload: () => Promise.resolve() };
    const kit = paint.kitOf(NO_KIT, io);
    await kit.ready;
    const [a, other] = [idleWord(), idleOther()];
    await kit.hold!(RUN);
    expect([a.destroyed, other.destroyed]).toEqual([true, true]);
    const [b, more] = [idleWord(), idleOther()];
    await kit.hold!(RUN);
    expect([b.destroyed, more.destroyed]).toEqual([false, false]);
    await kit.hold!(MENUS);
    expect([b.destroyed, more.destroyed]).toEqual([true, true]);
  });

  describe('the painter', () => {
    let turns = 0;
    const kitOf = (): Kit => ({ register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [], turn: () => turns });
    beforeEach(() => { turns = 0; });

    it('the first new screen after a turn lets go every idle texture (the words of the screen before the turn among them); the same screen drawn again lets none go', () => {
      const painter = new Painter(kitOf());
      painter.show(screen('a'), null, null);
      const [a, other] = [idleWord(), idleOther()];
      turns += 1;
      painter.show(screen('a'), null, null);
      expect([a.destroyed, other.destroyed]).toEqual([false, false]);
      painter.show(screen('b'), null, null);
      expect([a.destroyed, other.destroyed]).toEqual([true, true]);
      // The turn is spent: the next new screen keeps what lies idle under the cap.
      const [b, more] = [idleWord(), idleOther()];
      painter.show(screen('c'), null, null);
      expect([b.destroyed, more.destroyed]).toEqual([false, false]);
      painter.destroy();
    });

    // Another user's idle textures are weighed by themselves (tests/ui/paint-idle-others.test.ts): a light one stays here.
    it('between two turns a new screen lets the idle word textures go once they are heavier than the cap, and not another user\'s light one', () => {
      const painter = new Painter(kitOf());
      const [a, other] = [idleWord(), idleOther()];
      painter.show(screen('a'), null, null);
      expect([a.destroyed, other.destroyed]).toEqual([false, false]);
      const b = idleWord(heavy());
      expect(paint.idleWords().bytes).toBeGreaterThan(paint.IDLE_WORDS_BYTES);
      painter.show(screen('b'), null, null);
      expect([a.destroyed, b.destroyed, other.destroyed]).toEqual([true, true, false]);
      painter.destroy();
    });

    it('wordsHeld: the idle word textures and those of the words on a painter\'s stage, each texture once; a painter destroyed counts no more', () => {
      const painter = new Painter(kitOf());
      const idle = idleWord(WIDE);
      expect(paint.wordsHeld()).toEqual({ textures: 1, bytes: bytesOf(idle) });
      painter.show(screen('a', 'a', 'b'), null, null);
      const texts = painter.root.children.filter((kid): kid is InstanceType<Pixi['Text']> => kid instanceof pixi.Text);
      expect(texts.length).toBe(1 + 1 + 1);
      // The library draws two words of one text and style from one texture; each is noted on its word once it is drawn.
      const [shared, own] = [taken(SMALL), taken(SMALL)];
      const drawn = (text: InstanceType<Pixi['Text']>, texture: Tex): void => { (text._gpuData as Record<number, unknown>)[1] = { texture, destroy: () => undefined }; };
      drawn(texts[0]!, shared);
      drawn(texts[1]!, shared);
      drawn(texts[2]!, own);
      expect(paint.wordsHeld()).toEqual({ textures: 1 + 1 + 1, bytes: bytesOf(idle) + bytesOf(shared) + bytesOf(own) });
      painter.destroy();
      expect(paint.wordsHeld()).toEqual({ textures: 1, bytes: bytesOf(idle) });
    });

    it('a kit gives the count as its own (for the page and the picture ledger)', async () => {
      const kit = paint.kitOf(NO_KIT, null);
      await kit.ready;
      const idle = idleWord();
      expect(kit.words!()).toEqual({ textures: 1, bytes: bytesOf(idle) });
    });
  });
});
