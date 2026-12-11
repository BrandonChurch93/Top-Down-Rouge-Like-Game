// THE MENUS' SIDE, PLAYED (game-plan/STORES.md section 4; the lead's rulings of Dec 10, 2026, 2:39 PM and 2:48 PM
// MT): the judge of the menus' side is THE BOUND, by window: the most the page held with every moment of every
// screen shown, plus the bytes of every row of the menus of which the showing never made a picture. "Made a
// picture of" is read as ruled: the file was asked of the site AND a texture of its own picture was laid on the
// card; a fetch alone does not pass. This file holds the telling of that on made counts and a made page
// (tests/doorways/menus-shown.mjs; the played check, tests/doorways/picture-memory-check.mjs, uses it on the
// real one). A row is told by its OWN FILE alone: no row passes by a texture of its size.
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { LAID_DOOR, LAID_SCRIPT, NOT_ASKED, NOT_LAID, menusMade, mostHeld } from './menus-shown.mjs';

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
