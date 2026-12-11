// THE IDLE TEXTURES OF THE POOL'S OTHER USERS (a filter's, a mask's) BETWEEN TWO TURNS OF THE HOLDING.
// The row "the idle filter textures spilled" of the mappers' list (new in its rev 278 by the lead's order,
// his pm227; the sheets builder's pick, the lead's sh37 to him: "Your pick of spilling the idle filter textures
// is a row for the app builder"). The keeper named it O2955 "if the build keeps my order": the id is his to
// confirm, so the row is named here by its words.
//
// WHAT STANDS (READ in src/ui/paint.ts): every idle texture of the library's pool is let go at a turn of the
// holding alone (`spillAll`); between two turns a new screen lets the WORDS' idle textures go once they weigh
// more than `IDLE_WORDS_BYTES` and keeps every other user's (`spillWords`: "Another user's idle texture (a
// filter's) stays"; `ScreenPainter.spill`). The menus are one holding: no turn comes while they are shown, so
// each glow and each soft mask shown leaves its textures in the pool until a ride begins.
//
// MEASURED (floor reader 8, Dec 10, 2026, 10:02 to 10:10 PM MT, on the built page of 82a27c9b, the join
// trial/t65-cures, software drawing; a fresh page, the Title, every moment of `window.game.moments()` shown and
// drawn once as the played check shows them, the Title again; counted by the page's own count and the sheets
// builder's count by kind, pipeline/art/dev/page-kinds.mjs of a7b79f16): the textures laid out empty and drawn
// into, held at the Title again over the fresh Title's 1,088 bytes: wide 44,580,864 bytes in 27; ipad
// 73,764,864 in 28; phoneUpright 74,817,536 in 26; phoneSideways 94,595,072 in 33. Three pictures into a ride
// (a turn) they are 708,612, 1,380,356, 737,284 and 606,212 bytes. The build keeps no names, so a filter's is
// not told from a mask's there; that they lie idle in the pool is read from their going at the turn.
//
// THE CURE IS THE APP BUILDER'S (his yes of 10:00 PM MT: "a measure and, if it stands, the failing test
// alone"). The floor reader wrote what the cure owes as it will stand, marked `it.fails` (his e01c902e); on this
// line, over the fifth round's tree, it stands plain: red first, then the cure (the lead's pr67 of Dec 10,
// 11:11 PM MT: the fifth is held by picture memory). tests/ui/paint-words.test.ts held the old doing as right in
// the clause "and no other user's": the cure moves that one; `spillWords` itself keeps the others' as before.
//
// PICK, with its undo: THE BOUND. The row asks that they be spilled and names no figure, and the plan gives the
// lettering and the filters no share of its line (game-plan/STORES.md l.175, "A written ledger of picture
// memory, with a danger line at about 300 MB"). Held here: idle textures of other users that weigh more than
// the painter's own cap for idle textures between two turns (`IDLE_WORDS_BYTES`, the one figure src/ui/paint.ts
// holds for it, read and not typed) are let go by the next new screen. A cure that gives the others a figure of
// their own turns the two sizes of `heavy` below to that figure; a cure that lets every one go at every new
// screen passes as it stands. UNDO: delete this file and its row of the kept list.
// The sizes of this file are made up; no number of the game.
import './fit/limit-files';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Item } from '../../src/ui/compose';
import { readRegister } from '../../src/ui/kit-register';
import type { Kit } from '../../src/ui/paint';
import type { Rect } from '../../src/ui/window-rule';

/** The limit of each test of this file: it loads the canvas library and the painter, and reads no carried file beyond them. */
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS, hookTimeout: FILE_MS });

const { register: NO_KIT } = readRegister({ version: 1, fonts: {}, parts: {} });
const BOX: Rect = { x: 10, y: 20, width: 64, height: 64 };
const INK = { color: 0x112233, alpha: 1 };
const word = (text: string): Item => ({ kind: 'text', rect: BOX, text, color: INK, sizePx: 20, weight: 700, align: 'left', valign: 'top', lines: 1, lineHeight: 1, alpha: 1 });
const screen = (...words: string[]): { items: Item[]; controls: never[]; scrolls: never[] } => ({ items: words.map(word), controls: [], scrolls: [] });
/** A colour's channels of a pixel, a byte each. */
const CHANNELS = 4;
/** A made-up small size of another user's texture, in pixels: far under any cap. */
const SMALL: [number, number] = [600, 80];

describe('the idle textures of the pool\'s other users (a filter\'s, a mask\'s) between two turns of the holding', () => {
  type Pixi = typeof import('pixi.js');
  type Paint = typeof import('../../src/ui/paint');
  type Tex = InstanceType<Pixi['Texture']>;
  let pixi: Pixi;
  let paint: Paint;
  let Painter: new (kit: Kit) => InstanceType<Paint['ScreenPainter']>;
  let turns = 0;
  const kitOf = (): Kit => ({ register: NO_KIT, texture: () => undefined, face: () => paint.STAND_IN_FACE, stamp: () => 0, ready: Promise.resolve(), faults: () => [], turn: () => turns });

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    paint = await import('../../src/ui/paint');
    // Node has no canvas to measure a word on: the word is made and laid unmeasured (as tests/ui/paint-words.test.ts makes it).
    Painter = class extends paint.ScreenPainter {
      protected override word(item: Item & { kind: 'text' }) {
        const made = new pixi.Text({ text: item.text });
        made.label = item.text;
        Object.defineProperties(made, { width: { value: item.rect.width }, height: { value: item.rect.height } });
        return made;
      }
    };
  });
  beforeEach(() => { pixi.TexturePool.clear(); turns = 0; });

  const bytesOf = (texture: Tex): number => texture.source.pixelWidth * texture.source.pixelHeight * CHANNELS;
  /** A texture as the library's pool gives one of a size. */
  const taken = ([width, height]: [number, number]): Tex => pixi.TexturePool.getOptimalTexture({ width, height, resolution: 1 });
  /** The library's own giving back of a word's texture when its word is destroyed (AbstractTextSystem.returnTexture; node has no renderer to call it). */
  const idleWord = (size: [number, number]): Tex => { const made = taken(size); pixi.AbstractTextSystem.prototype.returnTexture.call({ _retainCanvasContext: false }, made); return made; };
  /** A texture another user of the library's pool gave back, as a filter and a soft mask give theirs back (TexturePool.returnTexture). */
  const idleOther = (size: [number, number]): Tex => { const made = taken(size); pixi.TexturePool.returnTexture(made); return made; };
  /** A size heavier than the cap alone; `twice`, another such, of another size of the pool. */
  const heavy = (twice = false): [number, number] => { const side = Math.ceil(Math.sqrt(paint.IDLE_WORDS_BYTES / CHANNELS)) + 1; return [side * (twice ? 1 + 1 : 1), side]; };

  it('RED CONTROL, the textures made here: each of the two heavy ones weighs more than the cap alone, they are of two sizes of the pool, and the small one weighs less', () => {
    const [a, b, small] = [idleOther(heavy()), idleOther(heavy(true)), idleOther(SMALL)];
    expect(bytesOf(a)).toBeGreaterThan(paint.IDLE_WORDS_BYTES);
    expect(bytesOf(b)).toBeGreaterThan(paint.IDLE_WORDS_BYTES);
    expect(bytesOf(b)).not.toBe(bytesOf(a));
    expect(bytesOf(small)).toBeLessThan(paint.IDLE_WORDS_BYTES);
    // They lie idle: the pool gives the very texture again to the next that asks for its size.
    expect(taken(heavy())).toBe(a);
    expect([a.destroyed, b.destroyed, small.destroyed]).toEqual([false, false, false]);
  });

  it('RED CONTROL, the same showing: an idle WORD heavier than the cap is let go by the next new screen between two turns (so the showing below does spill)', () => {
    const painter = new Painter(kitOf());
    painter.show(screen('a'), null, null);
    const lettering = idleWord(heavy());
    painter.show(screen('b'), null, null);
    expect(lettering.destroyed).toBe(true);
    painter.destroy();
  });

  it('RED CONTROL, the turn: the first new screen after a turn of the holding lets the heavy idle textures of other users go', () => {
    const painter = new Painter(kitOf());
    painter.show(screen('a'), null, null);
    const [a, b] = [idleOther(heavy()), idleOther(heavy(true))];
    turns += 1;
    painter.show(screen('b'), null, null);
    expect([a.destroyed, b.destroyed]).toEqual([true, true]);
    painter.destroy();
  });

  it('the idle filter textures spilled: between two turns a new screen lets the idle textures of other users go once they weigh more than the cap', () => {
    const painter = new Painter(kitOf());
    painter.show(screen('a'), null, null);
    // Two glows' worth, each heavier than the cap alone, given back to the pool while no turn comes.
    const [a, b] = [idleOther(heavy()), idleOther(heavy(true))];
    painter.show(screen('b'), null, null);
    expect([a.destroyed, b.destroyed]).toEqual([true, true]);
    painter.destroy();
  });

  // WHAT THE CURE KEEPS (the app builder's, with the cure): the textures the latest picture was drawn through.
  /** The library's stamp of the picture a texture was last drawn through, as its texture system writes it at a binding. */
  const stampOf = (texture: Tex): number => (texture.source as unknown as { _gcLastUsed: number })._gcLastUsed;
  /** The library's own binding of a texture in a picture stamped `now` (GlTextureSystem.bindSource; node has no card: the texture counts as bound already, so nothing of the card is asked). */
  const drawnIn = (texture: Tex, now: number): Tex => { pixi.GlTextureSystem.prototype.bindSource.call({ _gl: null, _renderer: { gc: { now } }, _boundTextures: [texture.source] }, texture.source, 0); return texture; };
  /** Two made-up stamps of two pictures, the second later. */
  const [EARLIER, LATEST] = [1, 1 + 1];

  it('RED CONTROL, the library\'s own stamp: a texture never drawn through wears the mark of none, and a binding writes the picture\'s stamp on it', () => {
    const made = idleOther(SMALL);
    const never = stampOf(made);
    expect(never).toBeLessThan(0);
    expect(stampOf(drawnIn(made, LATEST))).toBe(LATEST);
  });

  it('the textures the latest picture was drawn through stay, however heavy; those of an earlier picture and those never drawn through go', () => {
    const painter = new Painter(kitOf());
    painter.show(screen('a'), null, null);
    const [old, never, now, small] = [drawnIn(idleOther(heavy()), EARLIER), idleOther(heavy(true)), drawnIn(idleOther([heavy()[0], heavy(true)[0]]), LATEST), drawnIn(idleOther(SMALL), EARLIER)];
    painter.show(screen('b'), null, null);
    expect([old.destroyed, never.destroyed, small.destroyed, now.destroyed]).toEqual([true, true, true, false]);
    // The pool gives the kept one again to the next picture that asks for its size.
    expect(taken([heavy()[0], heavy(true)[0]])).toBe(now);
    painter.destroy();
  });

  it('a screen that changes every picture keeps its own: with nothing but the latest picture\'s textures idle, no showing lets one go', () => {
    const painter = new Painter(kitOf());
    painter.show(screen('a'), null, null);
    const [a, b] = [drawnIn(idleOther(heavy()), LATEST), drawnIn(idleOther(heavy(true)), LATEST)];
    for (const text of ['b', 'c', 'd']) painter.show(screen(text), null, null);
    expect([a.destroyed, b.destroyed]).toEqual([false, false]);
    painter.destroy();
  });

  it('the same screen shown again lets none go, and under the cap a new screen lets none go', () => {
    const painter = new Painter(kitOf());
    painter.show(screen('a'), null, null);
    const heavyOne = idleOther(heavy());
    painter.show(screen('a'), null, null);
    expect(heavyOne.destroyed).toBe(false);
    pixi.TexturePool.clear();
    const light = idleOther(SMALL);
    painter.show(screen('b'), null, null);
    expect(light.destroyed).toBe(false);
    painter.destroy();
  });

  it('spillOthers: tells what it let go, and lets no word\'s texture go', () => {
    // The word is of another size of the pool than the two: the pool would give its texture to the next asking for its size.
    const [lettering, a, b] = [idleWord(SMALL), idleOther(heavy()), idleOther(heavy(true))];
    const all = bytesOf(a) + bytesOf(b);
    expect(paint.spillOthers(all)).toEqual({ textures: 0, bytes: 0 });
    expect(paint.spillOthers(all - 1)).toEqual({ textures: 1 + 1, bytes: all });
    expect([lettering.destroyed, a.destroyed, b.destroyed]).toEqual([false, true, true]);
  });
});
