// THE MENUS' SIDE, PLAYED (game-plan/STORES.md section 4; the lead's rulings of Dec 10, 2026, 2:39 PM and 2:48 PM
// MT): the judge of the menus' side is THE BOUND, by window: the most the page held with every moment of every
// screen shown, plus the bytes of every row of the menus of which the showing never made a picture. "Made a
// picture of" is read as ruled: the file was asked of the site AND a texture of its own picture was laid on the
// card; a fetch alone does not pass. This file holds the telling of that on made counts and a made page
// (tests/doorways/menus-shown.mjs; the played check, tests/doorways/picture-memory-check.mjs, uses it on the
// real one). A row is told by its OWN FILE alone: no row passes by a texture of its size.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { FREEING_DOOR, FREEING_SCRIPT, LAID_DOOR, LAID_SCRIPT, LIBRARY_DOOR, NOT_ASKED, NOT_LAID, freeingStopped, menusMade, mostHeld, sameReading } from './menus-shown.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT).
const OWN_MS = 60_000;

// Made rows: sizes and bytes of no picture of the game.
const row = (file: string, _size: string, bytes: number) => ({ file, bytes });

describe('which rows of the menus the showing made a picture of (menusMade)', () => {
  it('RED FIRST: a row never asked of the site is never made, and a row fetched alone is never made: a fetch does not pass', () => {
    const rows = [row('kit/shown.png', '30x20', 2400), row('kit/fetched.png', '31x20', 2480), row('art/unasked.webp', '32x20', 2560)];
    const told = menusMade({ rows, asked: ['kit/shown.png', 'kit/fetched.png'], laid: { 'kit/shown.png': 1 } });
    expect(told.made).toEqual(['kit/shown.png']);
    expect(told.never).toEqual([{ file: 'art/unasked.webp', bytes: 2560, why: NOT_ASKED }, { file: 'kit/fetched.png', bytes: 2480, why: NOT_LAID }]);
  }, OWN_MS);

  it('a picture laid by its own file passes however often: pictures let go between two moments and laid again are made', () => {
    const rows = [row('kit/a.png', '30x20', 2400), row('kit/b.png', '30x20', 2400), row('kit/c.png', '30x20', 2400)];
    const told = menusMade({ rows, asked: rows.map((r) => r.file), laid: { 'kit/a.png': 2, 'kit/b.png': 1, 'kit/c.png': 1 } });
    expect(told.made).toEqual(['kit/a.png', 'kit/b.png', 'kit/c.png']);
    expect(told.never).toEqual([]);
  }, OWN_MS);

  it('a laid texture with no asking is no picture of the file: asked AND laid, both', () => {
    const told = menusMade({ rows: [row('kit/a.png', '30x20', 2400)], asked: [], laid: { 'kit/a.png': 1 } });
    expect(told.made).toEqual([]);
    expect(told.never).toEqual([{ file: 'kit/a.png', bytes: 2400, why: NOT_ASKED }]);
  }, OWN_MS);

  it('RED FIRST (MEASURED Dec 10, 2026, 3:37 PM MT, the wide window: a file asked and never laid passed by four textures of its size that the page had made itself): no row passes by a texture of its size: by its own file, or never', () => {
    const rows = [row('icon/asked.png', '40x40', 6400), row('kit/k.png', '40x40', 6400)];
    const told = menusMade({ rows, asked: ['icon/asked.png', 'kit/k.png'], laid: { 'kit/k.png': 1, 'made/by-the-page': 4 } });
    expect(told.made).toEqual(['kit/k.png']);
    expect(told.never).toEqual([{ file: 'icon/asked.png', bytes: 6400, why: NOT_LAID }]);
  }, OWN_MS);

  it('a telling without its counts is a throw: a page that was not read is not a page that made every picture', () => {
    const rows = [row('kit/a.png', '30x20', 2400)];
    expect(() => menusMade({ rows, asked: ['kit/a.png'], laid: null as never })).toThrow(/laid/);
    expect(() => menusMade({ rows, asked: null as never, laid: {} })).toThrow(/asked/);
    expect(() => menusMade({ rows: [{ file: 'kit/a.png', bytes: Number.NaN }], asked: [], laid: {} })).toThrow(/bytes/);
  }, OWN_MS);
});

describe('the most held through the showing (mostHeld)', () => {
  it('the most is the page\'s own peak when the last moment was drawn, and its moment the one at which the peak last rose', () => {
    const counts = [{ at: 'one/a', peakBytes: 50, liveBytes: 50 }, { at: 'two/a', peakBytes: 90, liveBytes: 60 }, { at: 'three/a', peakBytes: 90, liveBytes: 90 }, { at: 'four/a', peakBytes: 90, liveBytes: 20 }];
    expect(mostHeld(counts)).toEqual({ held: 90, at: 'two/a', moments: 4 });
    // A peak between two readings is the page's all the same: the peak is read, not the count after a moment.
    expect(mostHeld([{ at: 'one/a', peakBytes: 70, liveBytes: 10 }])).toEqual({ held: 70, at: 'one/a', moments: 1 });
    expect(() => mostHeld([])).toThrow(/no moment/);
    expect(() => mostHeld([{ at: 'one/a', peakBytes: Number.NaN, liveBytes: 1 }])).toThrow(/peakBytes/);
  }, OWN_MS);
});

describe('the page tells which file\'s picture a texture is laid from (LAID_SCRIPT)', () => {
  // A made page: the browser's calls the script wraps, on made things. No file is fetched and no card is asked.
  class Card { texImage2D(): void {} texSubImage2D(): void {} }
  class Answer { url: string; constructor(url: string) { this.url = url; } async blob(): Promise<object> { return {}; } }
  const page = () => {
    const window: Record<string, unknown> = { location: { href: 'http://made.test/' } };
    window.fetch = async (address: string) => new Answer(new URL(address, 'http://made.test/').href);
    window.createImageBitmap = async () => ({ width: 3, height: 2 });
    runInNewContext(LAID_SCRIPT, { window, WebGL2RenderingContext: Card, Response: Answer, URL, decodeURIComponent });
    const w = window as unknown as { fetch(address: string): Promise<Answer>; createImageBitmap(bytes: object): Promise<object> } & Record<string, Record<string, number>>;
    const card = new Card() as unknown as { texImage2D(...a: unknown[]): void; texSubImage2D(...a: unknown[]): void };
    return { w, card, laid: () => ({ ...w[LAID_DOOR] }) };
  };

  it('RED FIRST: a file fetched, a bitmap made of its bytes and that bitmap laid on the card is told by its path; a file fetched alone is not told', async () => {
    const { w, card, laid } = page();
    const bytes = await (await w.fetch('/assets/ui/kit/a%20b.png')).blob();
    await (await w.fetch('/assets/ui/kit/fetched.png')).blob();
    expect(laid(), 'fetched, nothing laid yet').toEqual({});
    const bitmap = await w.createImageBitmap(bytes);
    expect(laid(), 'a bitmap made is no texture yet').toEqual({});
    card.texImage2D(0, 0, 0, 0, 0, bitmap);
    expect(laid()).toEqual({ 'assets/ui/kit/a b.png': 1 });
    // The kept bytes make the picture again with no asking (the kit's loader): the same file, laid again.
    card.texImage2D(0, 0, 0, 3, 2, 0, 0, 0, await w.createImageBitmap(bytes));
    card.texSubImage2D(0, 0, 0, 0, 0, 0, await w.createImageBitmap(bytes));
    expect(laid()).toEqual({ 'assets/ui/kit/a b.png': 3 });
    // A texture of no file (bytes the page made itself) is told of no file.
    card.texImage2D(0, 0, 0, 3, 2, 0, 0, 0, new Uint8Array(24));
    card.texImage2D(0, 0, 0, 0, 0, await w.createImageBitmap({}));
    expect(laid()).toEqual({ 'assets/ui/kit/a b.png': 3 });
    // A picture element laid as it is names its own file (its address): told by that.
    card.texImage2D(0, 0, 0, 0, 0, { currentSrc: 'http://made.test/assets/art/by%20tag.webp', src: 'http://made.test/assets/art/by%20tag.webp', naturalWidth: 3 });
    card.texImage2D(0, 0, 0, 0, 0, { src: '', width: 3 });
    expect(laid()).toEqual({ 'assets/ui/kit/a b.png': 3, 'assets/art/by tag.webp': 1 });
  }, OWN_MS);
});

describe('the page tells a picture a worker fetched for it by its file too (LAID_SCRIPT, the canvas library\'s own loader)', () => {
  // A made worker: it hears what is posted and answers when the test says. The library posts an address with an id, and the worker answers the bitmap under the same id.
  class Hand {
    heard: ((e: { data: unknown }) => void)[] = [];
    addEventListener(_kind: string, fn: (e: { data: unknown }) => void): void { this.heard.push(fn); }
    postMessage(): void {}
    answer(data: unknown): void { for (const fn of this.heard) fn.call(this, { data }); }
  }
  class Card { texImage2D(): void {} texSubImage2D(): void {} }
  it('RED FIRST: an address posted to a worker under an id, and a bitmap answered under that id and laid on the card, is told by the path; an answer under no id asked is told of no file', () => {
    const window: Record<string, unknown> = { location: { href: 'http://made.test/play/' } };
    runInNewContext(LAID_SCRIPT, { window, WebGL2RenderingContext: Card, Worker: Hand, URL, decodeURIComponent });
    // The page makes its workers by the window's own name, after the script ran.
    type Made = Hand & { postMessage(m: unknown): void };
    const make = () => new (window.Worker as new () => Made)();
    const hand = make();
    const card = new Card() as unknown as { texImage2D(...a: unknown[]): void };
    const [bitmap, stray, late, other] = [{ width: 3, height: 2 }, { width: 3, height: 2 }, { width: 3, height: 2 }, { width: 3, height: 2 }];
    expect(hand).toBeInstanceOf(Hand);
    // THE PAGE'S OWN LISTENER, added after the worker was made, lays the bitmap in the very turn it hears the answer: the telling has heard it before.
    hand.addEventListener('message', (e) => { const d = e.data as { data: object; uuid: number }; if (d.uuid === 9) card.texImage2D(0, 0, 0, 0, 0, d.data); });
    hand.postMessage({ data: ['http://made.test/assets/art/far.webp', { alphaMode: 'made' }], uuid: 7, id: 'made' });
    hand.postMessage({ data: ['../assets/art/near.webp'], uuid: 8, id: 'made' });
    hand.answer({ data: stray, uuid: 99, id: 'made' });
    hand.answer({ data: bitmap, uuid: 7, id: 'made' });
    card.texImage2D(0, 0, 0, 0, 0, stray);
    expect({ ...(window[LAID_DOOR] as object) }).toEqual({});
    card.texImage2D(0, 0, 0, 0, 0, bitmap);
    expect({ ...(window[LAID_DOOR] as object) }, 'the file answered and laid; the one asked and never answered is not told').toEqual({ 'assets/art/far.webp': 1 });
    hand.postMessage({ data: ['/assets/art/last.webp'], uuid: 9, id: 'made' });
    hand.answer({ data: late, uuid: 9, id: 'made' });
    expect({ ...(window[LAID_DOOR] as object) }, 'laid by the page\'s listener in the turn of the answer').toEqual({ 'assets/art/far.webp': 1, 'assets/art/last.webp': 1 });
    // An answer is its own worker's: the same id on another worker names no file of this one's asking.
    const second = make();
    hand.postMessage({ data: ['/assets/art/mine.webp'], uuid: 3, id: 'made' });
    second.postMessage({ data: [{ no: 'address' }], uuid: 3, id: 'made' });
    second.answer({ data: other, uuid: 3, id: 'made' });
    card.texImage2D(0, 0, 0, 0, 0, other);
    expect(Object.keys(window[LAID_DOOR] as object)).not.toContain('assets/art/mine.webp');
  }, OWN_MS);
});

// THE ROW IS THE SAME ON EVERY MACHINE (the lead's ruling of Dec 10, 2026, 5:43 PM MT; MEASURED 5:09 to 5:54 PM:
// the canvas library looks every half minute and frees a picture not drawn for a minute, so the most held
// through a showing of a minute and a half turned with the machine's speed). The check reads the row on a page
// where the library frees nothing during the showing: the library's own switch, turned off through the showing
// and given back after it, on the renderer the library hands to its own door for tools.
describe('the library\'s freeing is stopped through the showing by the library\'s own switch (FREEING_SCRIPT)', () => {
  // A made library: a renderer with the switch and the look, as the library's own carries them; no card is asked.
  const renderer = (on = true) => { const r = { looks: 0, gc: { enabled: on, run(): void { r.looks += 1; } } }; return r; };
  type Told = { renderers: number; off: number };
  const page = (before?: (...a: unknown[]) => void) => {
    const window: Record<string, unknown> = {};
    const world: Record<string, unknown> = { window };
    if (before) world[LIBRARY_DOOR] = before;
    world.globalThis = world;
    runInNewContext(FREEING_SCRIPT, world);
    const made = (r: unknown) => (world[LIBRARY_DOOR] as (r: unknown, version: string) => void)(r, 'made');
    return { made, freeing: window[FREEING_DOOR] as { stop(): Told; go(): Told; told(): Told } };
  };

  it('RED FIRST: a renderer the library hands to its door is stopped by its own switch, and given back as it was with one look of the library\'s own', () => {
    const { made, freeing } = page();
    const r = renderer();
    made(r);
    expect(freeing.told()).toEqual({ renderers: 1, off: 0 });
    expect(freeing.stop()).toEqual({ renderers: 1, off: 1 });
    expect(r.gc.enabled).toBe(false);
    expect(r.looks, 'no look is run while it is stopped').toBe(0);
    expect(freeing.go()).toEqual({ renderers: 1, off: 0 });
    expect(r.gc.enabled).toBe(true);
    expect(r.looks, 'what the library would have freed by now it frees now, by its own look, once').toBe(1);
  }, OWN_MS);

  it('a switch that was off before stays off after, with no look; every renderer the library made is stopped', () => {
    const { made, freeing } = page();
    const on = renderer();
    const off = renderer(false);
    made(on); made(off);
    expect(freeing.stop()).toEqual({ renderers: 2, off: 2 });
    expect(freeing.go()).toEqual({ renderers: 2, off: 1 });
    expect([on.gc.enabled, off.gc.enabled]).toEqual([true, false]);
    expect([on.looks, off.looks]).toEqual([1, 0]);
  }, OWN_MS);

  it('a door another script holds is still called, and a thing with no switch is no renderer of the count', () => {
    const heard: unknown[] = [];
    const { made, freeing } = page((...a: unknown[]) => { heard.push(a); });
    const r = renderer();
    made(r); made({}); made(null);
    expect(heard).toEqual([[r, 'made'], [{}, 'made'], [null, 'made']]);
    expect(freeing.stop()).toEqual({ renderers: 1, off: 1 });
  }, OWN_MS);

  it('go without a stop before it changes nothing and runs no look', () => {
    const { made, freeing } = page();
    const r = renderer();
    made(r);
    expect(freeing.go()).toEqual({ renderers: 1, off: 0 });
    expect(r.looks).toBe(0);
  }, OWN_MS);
});

describe('the showing was read with the library\'s freeing stopped, or it is not read (freeingStopped)', () => {
  it('RED FIRST: stopped at the showing\'s beginning and still stopped at its end, on every renderer: the row is read', () => {
    expect(freeingStopped({ stopped: { renderers: 1, off: 1 }, ended: { renderers: 1, off: 1 } })).toEqual({ ok: true, why: '' });
  }, OWN_MS);

  it('the red controls: no telling; no renderer at the door; one not stopped; one turned on meanwhile; one made meanwhile', () => {
    expect(freeingStopped({ stopped: null, ended: null })).toMatchObject({ ok: false, why: expect.stringContaining(FREEING_DOOR) });
    expect(freeingStopped({ stopped: { renderers: 0, off: 0 }, ended: { renderers: 0, off: 0 } })).toMatchObject({ ok: false, why: expect.stringContaining(LIBRARY_DOOR) });
    expect(freeingStopped({ stopped: { renderers: 2, off: 1 }, ended: { renderers: 2, off: 1 } }).ok).toBe(false);
    expect(freeingStopped({ stopped: { renderers: 1, off: 1 }, ended: { renderers: 1, off: 0 } }).ok).toBe(false);
    expect(freeingStopped({ stopped: { renderers: 1, off: 1 }, ended: { renderers: 2, off: 1 } }).ok).toBe(false);
    expect(freeingStopped({ stopped: { renderers: 1, off: 1 }, ended: null }).ok).toBe(false);
  }, OWN_MS);
});

describe('two readings of the row are the same to the byte, or they are apart (sameReading)', () => {
  it('RED FIRST: the same bytes at the same moment are the same; a byte more, a byte less or another moment is apart, and no tenth forgives it', () => {
    expect(sameReading({ held: 5000, at: 'one/a' }, { held: 5000, at: 'one/a' })).toEqual({ same: true, apart: 0 });
    expect(sameReading({ held: 5001, at: 'one/a' }, { held: 5000, at: 'one/a' })).toEqual({ same: false, apart: 1 });
    expect(sameReading({ held: 4999, at: 'one/a' }, { held: 5000, at: 'one/a' })).toEqual({ same: false, apart: -1 });
    expect(sameReading({ held: 5000, at: 'one/b' }, { held: 5000, at: 'one/a' })).toEqual({ same: false, apart: 0 });
  }, OWN_MS);

  it('a reading that is none is a throw: no row is the same as nothing', () => {
    expect(() => sameReading({ held: Number.NaN, at: 'one/a' }, { held: 1, at: 'one/a' })).toThrow(/held/);
    expect(() => sameReading({ held: 1, at: 'one/a' }, undefined as never)).toThrow(/row/);
  }, OWN_MS);
});

describe('the played check reads the menus\' row with the library\'s freeing stopped', () => {
  const text = readFileSync(resolve(__dirname, 'picture-memory-check.mjs'), 'utf8');
  it('RED FIRST: it lays the script on the window\'s pages, stops the freeing before the showing and gives it back after, and judges that it stayed stopped', () => {
    expect(text).toMatch(/import \{[^}]*\bFREEING_SCRIPT\b[^}]*\} from '\.\/menus-shown\.mjs'/);
    expect(text).toMatch(/addInitScript\(FREEING_SCRIPT\)/);
    const stop = text.indexOf('.stop()');
    const shown = text.indexOf('shown = await show(true');
    const go = text.indexOf('.go()');
    expect(stop, 'stopped').toBeGreaterThan(0);
    expect(shown, 'before every moment is shown').toBeGreaterThan(stop);
    expect(go, 'and given back after it').toBeGreaterThan(shown);
    expect(text).toMatch(/\bfreeingStopped\(/);
  }, OWN_MS);

  it('RED FIRST: a machine made slower (--slow) rests in that showing too, and its reading is held to the row to the byte', () => {
    expect(text).toMatch(/\bsameReading\(/);
    expect(text, 'the showing rests under --slow').toMatch(/await show\(false, slowMs\)/);
    expect(text).toMatch(/await show\(true, slowMs\)/);
  }, OWN_MS);

  it('the check names no door of the library by its letters: the names are the module\'s', () => {
    expect(text.includes(LIBRARY_DOOR)).toBe(false);
    expect(text.includes(FREEING_DOOR)).toBe(false);
  }, OWN_MS);
});
