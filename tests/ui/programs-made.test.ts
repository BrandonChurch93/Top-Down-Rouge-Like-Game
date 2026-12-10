// NO WAIT INSIDE A RIDE, the card's programs, BY DISCOVERY (the lead's order of Dec 5, 2026, 12:51 AM MT: "a
// test that fails when any program is made after a ride's first step over the stored ride ... it names the
// program by its text's length or its word so the next one is found without a probe"). The count itself is
// taken on the built page with the browser's own card (node tests/ui/programs-page-check.mjs: `npm test` has
// neither a built page nor a browser). What is held here is every part of that command that needs no page:
// the recorder it lays before the page's first script, the judge of what the recorder kept, the words that name
// a program, the small copy of a window the ride is drawn in. The texts, steps and sizes of this file are made
// up (no number and no word of the game). The limit of every test is the least of a test that reads a carried
// file (tests/ui/fit/limit-files.ts), none stands on vitest's own.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { layoutWindow, referenceSize, TOUCH_FAMILIES } from '../../src/ui/window-rule';
import { levels } from '../../src/data/index';
import { packOf } from '../../src/world/index';
import { ASSETS } from '../../src/world/sheets/load';
import { groupsOf, levelAfter } from '../../src/world/sheets/levels';
import type { PackJson } from '../../src/world/sheets/pack';
import { READS_FILES_MS } from './fit/patience';
import * as guard from './programs-made.mjs';
import { BYTES, DOT_BYTES, EMPTY, FILE, FIRST_STEP, KEEP, MEGABYTE, TAIL_LETTERS, WORDS, judge, lineOf, lineOfAsk, lineOfSend, lineOfShowing, megabytes, newWords, recorder, TEST, ASK, STORE, FRAME, lineOfFirst, lineOfAsks, judgeFirsts, said, lineOfSaid, SAID_LETTERS, driverNote, softwareCard, AROUND, middle, aroundOf, timesByScreen, timeAt, lineOfTimes, lineOfTimeAt, leastOf, smallOf, SMALL_SIDE, sortOf, tailOf, wordsOf, wordsShown, type Asked, type First, type Made, type Seen, type Sent } from './programs-made.mjs';

/** A stand-in of the card: its three calls answer what they were given, and count. */
function card(): { scope: Record<string, unknown>; gl: Record<string, (...a: unknown[]) => unknown>; calls: string[] } {
  const calls: string[] = [];
  class Context {
    shaderSource(_shader: object, text: string): string { calls.push('source'); return text; }
    attachShader(_program: object, _shader: object): string { calls.push('attach'); return 'attached'; }
    linkProgram(_program: object): string { calls.push('link'); return 'linked'; }
  }
  const scope: Record<string, unknown> = { WebGL2RenderingContext: Context };
  recorder(scope, KEEP);
  return { scope, gl: new Context() as unknown as Record<string, (...a: unknown[]) => unknown>, calls };
}

/** One program made on the stand-in from its two texts. */
function make(gl: Record<string, (...a: unknown[]) => unknown>, texts: readonly string[], links = 1): object {
  const program = {};
  for (const text of texts) {
    const shader = {};
    gl.shaderSource(shader, text);
    gl.attachShader(program, shader);
  }
  for (let n = 0; n < links; n += 1) gl.linkProgram(program);
  return program;
}

const made = (step: number, texts: string[], over: Partial<Made> = {}): Made => ({ step, ended: false, screen: 'a', texts, links: 1, ...over });

describe('the recorder of the programs the card is asked for', () => {
  it('keeps a program at its link: the texts of its parts in their order, the step and the screen told last', () => {
    const { scope, gl } = card();
    const seen = scope[KEEP] as Seen;
    make(gl, ['void one() {}', 'void two() { }']);
    seen.step = 7;
    seen.screen = 'b';
    make(gl, ['x', 'yy']);
    expect(seen.list).toEqual([
      { step: 0, ended: false, screen: null, texts: ['void one() {}', 'void two() { }'], links: 1 },
      { step: 7, ended: false, screen: 'b', texts: ['x', 'yy'], links: 1 },
    ]);
  });

  it('a program linked twice is one program, kept at its first link, with both links counted', () => {
    const { scope, gl } = card();
    const seen = scope[KEEP] as Seen;
    const program = make(gl, ['x', 'yy']);
    seen.step = 3;
    gl.linkProgram(program);
    expect(seen.list).toEqual([{ step: 0, ended: false, screen: null, texts: ['x', 'yy'], links: 2 }]);
  });

  it('the card still gets every call and the page every answer', () => {
    const { gl, calls } = card();
    const shader = {};
    expect(gl.shaderSource(shader, 'x')).toBe('x');
    expect(gl.attachShader({}, shader)).toBe('attached');
    expect(gl.linkProgram({})).toBe('linked');
    expect(calls).toEqual(['source', 'attach', 'link']);
  });

  it('a program made after the ride is told ended is kept as made after it', () => {
    const { scope, gl } = card();
    const seen = scope[KEEP] as Seen;
    seen.step = 9;
    seen.ended = true;
    make(gl, ['x']);
    expect(seen.list[0].ended).toBe(true);
  });

  it('a page with no card of the kind is left as it is, and keeps an empty list', () => {
    const scope: Record<string, unknown> = {};
    recorder(scope, KEEP);
    expect((scope[KEEP] as Seen).list).toEqual([]);
  });

  it('is laid into a page as its own text: it reads nothing outside itself', () => {
    const scope: Record<string, unknown> = { WebGL2RenderingContext: class { linkProgram(): void {} shaderSource(): void {} attachShader(): void {} } };
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    new Function('scope', 'keep', `(${String(recorder)})(scope, keep);`)(scope, KEEP);
    expect((scope[KEEP] as Seen).list).toEqual([]);
  });
});

describe('the judge of what the recorder kept', () => {
  it('a program made before the ride\'s first step is before the ride, and no fault', () => {
    const j = judge([made(0, ['x'])]);
    expect(j.before.length).toBe(1);
    expect(j.inside).toEqual([]);
  });

  it('a program made at the first step or after it is inside the ride: a fault', () => {
    const j = judge([made(0, ['x']), made(FIRST_STEP, ['y']), made(FIRST_STEP + 5, ['z'])]);
    expect(j.inside.map((p) => p.texts)).toEqual([['y'], ['z']]);
  });

  it('a program made after the ride\'s end is told apart and is no fault of the ride', () => {
    const j = judge([made(0, ['x']), made(40, ['y'], { ended: true })]);
    expect(j.inside).toEqual([]);
    expect(j.after.length).toBe(1);
  });

  it('a list with no program before the ride proves nothing, and is said so', () => {
    expect(judge([]).blind).toBe(true);
    expect(judge([made(3, ['x'])]).blind).toBe(true);
    expect(judge([made(0, ['x'])]).blind).toBe(false);
  });
});

describe('the words that name a program', () => {
  it('the words of a text are its names, each once, in their order', () => {
    expect(wordsOf(['in float vA; void main() { vA; }', 'uniform vec4 uB;'])).toEqual(['in', 'float', 'vA', 'void', 'main', 'uniform', 'vec4', 'uB']);
  });

  it('the words new with a program are those no program made before it holds', () => {
    const list = [made(0, ['uniform vec4 uA;', 'out vec4 c;']), made(4, ['uniform vec4 uA; in float vNew;', 'out vec4 c; uniform float uMore;'])];
    expect(newWords(list, 1)).toEqual(['in', 'float', 'vNew', 'uMore']);
    expect(newWords(list, 0)).toEqual(wordsOf(list[0].texts));
  });

  it('the line of a program tells its step, its screen, the length of each text and its new words', () => {
    const list = [made(0, ['uniform vec4 uA;']), made(12, ['uniform vec4 uA; vNew', 'abc'], { screen: 'b', links: 2 })];
    const line = lineOf(list, 1);
    for (const part of ['12', 'b', String(list[1].texts[0].length), String(list[1].texts[1].length), 'vNew']) expect(line).toContain(part);
  });

  it('the line ends on the end of the program\'s last text, its spaces squeezed: what it does is read there', () => {
    const list = [made(0, ['uniform vec4 uA;']), made(12, ['uniform vec4 uA;', 'uniform vec4 uA;\n  void  main() {\n uA  =  uA * uA;\n}\n'])];
    expect(lineOf(list, 1).endsWith(tailOf(list[1].texts[1]))).toBe(true);
    expect(tailOf(list[1].texts[1])).toBe('uniform vec4 uA; void main() { uA = uA * uA; }');
    const long = 'a '.repeat(TAIL_LETTERS);
    expect(tailOf(long).length).toBe(TAIL_LETTERS);
    expect(long.replace(/\s+/g, ' ').trim().endsWith(tailOf(long))).toBe(true);
  });

  it('a program with no word of its own is told by its lengths alone, and says so', () => {
    const list = [made(0, ['uniform vec4 uA;']), made(12, ['uniform  vec4   uA;'])];
    expect(newWords(list, 1)).toEqual([]);
    expect(lineOf(list, 1)).toContain(String(list[1].texts[0].length));
    expect(lineOf(list, 1)).not.toBe(lineOf([list[0], made(12, ['uniform vec4 uA; vNew'])], 1));
  });
});

describe('the small copy of a window', () => {
  it('keeps the window\'s shape and has the asked side as its longer one', () => {
    expect(smallOf({ width: 2000, height: 1000 }, 200)).toEqual({ width: 200, height: 100 });
    expect(smallOf({ width: 1000, height: 2000 }, 200)).toEqual({ width: 100, height: 200 });
  });

  it('is a whole number of pixels each way and never larger than the window', () => {
    expect(smallOf({ width: 1001, height: 2003 }, 250)).toEqual({ width: 125, height: 250 });
    expect(smallOf({ width: 300, height: 200 }, 900)).toEqual({ width: 300, height: 200 });
  });

  // FOUND Dec 5, 2026, 11:43 AM MT on the built page: `--window=ipad` rode nothing ("its small copy of 240 by 180 is
  // of the family sideways_phone"): the rule gives the iPad's family only from a scale up (LR515, `ipad_from`).
  // THE LEAD'S ORDER of Dec 5, 2026, 2:04 PM MT: "the small copy of each window is of the family of that window.
  // The rule of the game is NOT touched and no family is forced from outside if the game has no such door for a
  // player; my pick is a small copy sized by the rule itself (the smallest size the rule names an iPad, read from
  // the rule by name, no number typed in the check)". So the copy is told at ONE PIXEL A POINT, as a player's
  // window is, and is the smallest of the window's shape that the rule itself names the window's family. (The
  // cure of 11:58 AM MT told the copy 0.2344 px a point, the window's points kept: a figure no player's device has.)
  const shapeOf = (win: { width: number; height: number }): number => Math.max(win.width, win.height) / Math.min(win.width, win.height);
  const WIN = { width: 2000, height: 1500 };
  const SIDE = 200;
  /** A made-up rule: the window's own family from a longer side of `from` pixels up. */
  const from = (least: number) => (copy: { width: number; height: number }): boolean => Math.max(copy.width, copy.height) >= least;

  it('where the rule names the window\'s family at the asked side, the copy is of the asked side', async () => {
    expect(await leastOf(WIN, SIDE, from(1))).toEqual(smallOf(WIN, SIDE));
    expect(await leastOf(WIN, SIDE, from(SIDE))).toEqual(smallOf(WIN, SIDE));
  });

  it('where it does not, the copy is the smallest of the window\'s shape that the rule names: one pixel less on its longer side is not named', async () => {
    for (const least of [SIDE + 1, 333, 1024, 1999, 2000]) {
      const got = await leastOf(WIN, SIDE, from(least));
      expect(got, String(least)).toEqual(smallOf(WIN, least));
      expect(from(least)(smallOf(WIN, least - 1)), String(least)).toBe(false);
    }
  });

  it('the rule may answer later (it is the page\'s): a promise is waited for', async () => {
    expect(await leastOf(WIN, SIDE, async (copy) => from(700)(copy))).toEqual(smallOf(WIN, 700));
  });

  it('is never larger than the window, and is none where the rule does not name the window itself', async () => {
    expect(await leastOf(WIN, SIDE, from(2000))).toEqual(WIN);
    expect(await leastOf(WIN, SIDE, from(2001))).toBeNull();
    expect(await leastOf({ width: 150, height: 100 }, SIDE, from(1))).toEqual({ width: 150, height: 100 });
  });

  it('the rule is asked a handful of times, not once a pixel', async () => {
    let times = 0;
    await leastOf(WIN, SIDE, (copy) => { times += 1; return from(1500)(copy); });
    expect(times).toBeLessThanOrEqual(2 + Math.ceil(Math.log2(Math.max(WIN.width, WIN.height))));
  });

  it('BY THE GAME\'S OWN RULE at one pixel a point: every touch family\'s copy is of its family; a phone\'s is of the asked side; the iPad\'s is the smallest the rule names an iPad', async () => {
    const none = { top: 0, right: 0, bottom: 0, left: 0 };
    const familyOf = (copy: { width: number; height: number }): string => layoutWindow({ name: null, ...copy, deviceScale: 1, touch: true, insets: none }).family;
    let larger = 0;
    for (const family of TOUCH_FAMILIES) {
      const ref = referenceSize(family);
      const win = { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt };
      const copy = await leastOf(win, SMALL_SIDE, (c) => familyOf(c) === family);
      expect(copy, family).not.toBeNull();
      expect(familyOf(copy!), family).toBe(family);
      expect(shapeOf(copy!), family).toBeCloseTo(shapeOf(win), 1);
      const long = Math.max(copy!.width, copy!.height);
      if (long > SMALL_SIDE) {
        larger += 1;
        // The smallest: one pixel less on the longer side is another family's.
        expect(familyOf(smallOf(win, long - 1)), family).not.toBe(family);
        expect(familyOf(smallOf(win, SMALL_SIDE)), family).not.toBe(family);
      } else expect(copy, family).toEqual(smallOf(win, SMALL_SIDE));
    }
    // The fault found: at the asked side a family's copy is another family's (the iPad's, by the rule's own word).
    expect(larger).toBeGreaterThan(0);
  });
});

// REV 2 (the lead's ruling of Dec 5, 2026, 1:47 AM MT, point (4)): "the guard is not red on textures as such;
// ADD the one clause ...: no texture from a picture file is sent after the ride's first step ..., and the
// words' bytes of each hand told and not judged". And the files asked of the net (measured on the page at
// 1:53 AM MT: a ride's screen asks its layout of the net at its first showing).

/** A stand-in of a page whose card takes textures: the kinds of picture a page has, each a class of its own. */
function sender(): { scope: Record<string, unknown>; gl: Record<string, (...a: unknown[]) => unknown>; seen: Seen; kinds: Record<string, new (w: number, h: number) => object> } {
  class Picture { constructor(public width: number, public height: number) {} }
  class HTMLCanvasElement extends Picture {}
  class OffscreenCanvas extends Picture {}
  class ImageBitmap extends Picture {}
  class HTMLImageElement extends Picture {}
  class Context {
    texImage2D(...a: unknown[]): number { return a.length; }
    texSubImage2D(...a: unknown[]): number { return a.length; }
    compressedTexImage2D(...a: unknown[]): number { return a.length; }
    linkProgram(): void {}
    shaderSource(): void {}
    attachShader(): void {}
  }
  const scope: Record<string, unknown> = { WebGL2RenderingContext: Context, HTMLCanvasElement, OffscreenCanvas, ImageBitmap, HTMLImageElement };
  recorder(scope, KEEP);
  return { scope, gl: new Context() as unknown as Record<string, (...a: unknown[]) => unknown>, seen: scope[KEEP] as Seen, kinds: { HTMLCanvasElement, OffscreenCanvas, ImageBitmap, HTMLImageElement } };
}

const sent = (step: number, kind: string, over: Partial<Sent> = {}): Sent => ({ step, ended: false, screen: 'a', showing: 0, kind, from: 'X', width: 2, height: 3, bytes: 2 * 3 * DOT_BYTES, level: 0, ...over });
const asked = (step: number, name: string, over: Partial<Asked> = {}): Asked => ({ step, ended: false, screen: 'a', name, how: 'script', bytes: 5, ...over });

describe('the recorder of the textures the card is sent', () => {
  it('a texture sent from a decoded picture or an image of the page is a picture file\'s, kept with its size, its step and its screen', () => {
    const { gl, seen, kinds } = sender();
    seen.step = 4;
    seen.screen = 'b';
    gl.texImage2D(0, 0, 0, 0, 0, new kinds.ImageBitmap(8, 4));
    gl.texSubImage2D(0, 1, 0, 0, 0, 0, new kinds.HTMLImageElement(2, 2));
    expect(seen.sends).toEqual([
      { step: 4, ended: false, screen: 'b', showing: 0, kind: FILE, from: 'ImageBitmap', width: 8, height: 4, bytes: 8 * 4 * DOT_BYTES, level: 0 },
      { step: 4, ended: false, screen: 'b', showing: 0, kind: FILE, from: 'HTMLImageElement', width: 2, height: 2, bytes: 2 * 2 * DOT_BYTES, level: 1 },
    ]);
  });

  it('a texture sent from a canvas of either kind is words', () => {
    const { gl, seen, kinds } = sender();
    gl.texImage2D(0, 0, 0, 0, 0, new kinds.HTMLCanvasElement(5, 2));
    gl.texSubImage2D(0, 0, 0, 0, 0, 0, new kinds.OffscreenCanvas(3, 3));
    expect(seen.sends.map((s) => [s.kind, s.from, s.bytes])).toEqual([[WORDS, 'HTMLCanvasElement', 5 * 2 * DOT_BYTES], [WORDS, 'OffscreenCanvas', 3 * 3 * DOT_BYTES]]);
  });

  it('a texture sent from bytes, or from nothing, is neither, and its size is the call\'s', () => {
    const { gl, seen } = sender();
    gl.texImage2D(0, 0, 0, 6, 5, 0, 0, 0, new Uint8Array(1));
    gl.texImage2D(0, 0, 0, 7, 2, 0, 0, 0, null);
    gl.texSubImage2D(0, 0, 0, 0, 4, 3, 0, 0, new Uint8Array(1));
    expect(seen.sends.map((s) => [s.kind, s.width, s.height])).toEqual([[BYTES, 6, 5], [EMPTY, 7, 2], [BYTES, 4, 3]]);
  });

  it('a packed texture is a picture file\'s, and its bytes are the bytes sent', () => {
    const { gl, seen } = sender();
    gl.compressedTexImage2D(0, 0, 0, 16, 8, 0, new Uint8Array(40));
    expect(seen.sends.map((s) => [s.kind, s.width, s.height, s.bytes])).toEqual([[FILE, 16, 8, 40]]);
  });

  it('the card still gets every texture and the page every answer', () => {
    const { gl, kinds } = sender();
    expect(gl.texImage2D(0, 0, 0, 0, 0, new kinds.ImageBitmap(1, 1))).toBe(6);
    expect(gl.texSubImage2D(0, 0, 0, 0, 1, 1, 0, 0, null)).toBe(9);
    expect(gl.compressedTexImage2D(0, 0, 0, 1, 1, 0, new Uint8Array(1))).toBe(7);
  });

  it('a send carries the showing the rider told last: a screen shown again is another showing', () => {
    const { gl, seen, kinds } = sender();
    gl.texImage2D(0, 0, 0, 0, 0, new kinds.HTMLCanvasElement(1, 1));
    seen.showing = 3;
    gl.texImage2D(0, 0, 0, 0, 0, new kinds.HTMLCanvasElement(1, 1));
    expect(seen.sends.map((s) => s.showing)).toEqual([0, 3]);
  });

  it('the names of the kinds are the judge\'s own, though the recorder is laid as its own text', () => {
    const scope: Record<string, unknown> = { WebGL2RenderingContext: class { texImage2D(): void {} }, HTMLCanvasElement: class { width = 1; height = 1; } };
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    new Function('scope', 'keep', `(${String(recorder)})(scope, keep);`)(scope, KEEP);
    const gl = new (scope.WebGL2RenderingContext as new () => Record<string, (...a: unknown[]) => unknown>)();
    gl.texImage2D(0, 0, 0, 0, 0, new (scope.HTMLCanvasElement as new () => object)());
    gl.texImage2D(0, 0, 0, 0, 0, { width: 1, height: 1 });
    gl.texImage2D(0, 0, 0, 1, 1, 0, 0, 0, new Uint8Array(1));
    gl.texImage2D(0, 0, 0, 1, 1, 0, 0, 0, null);
    expect((scope[KEEP] as Seen).sends.map((s) => s.kind)).toEqual([WORDS, FILE, BYTES, EMPTY]);
  });
});

describe('the recorder of the files the page asks of the net', () => {
  /** A stand-in of the page's own list of what it asked for. */
  function net(): { scope: Record<string, unknown>; seen: Seen; rows: { name: string; initiatorType: string; decodedBodySize: number }[]; room: number[] } {
    const rows: { name: string; initiatorType: string; decodedBodySize: number }[] = [];
    const room: number[] = [];
    const scope: Record<string, unknown> = { performance: { getEntriesByType: (type: string) => (type === 'resource' ? [...rows] : []), setResourceTimingBufferSize: (n: number) => { room.push(n); } } };
    recorder(scope, KEEP);
    return { scope, seen: scope[KEEP] as Seen, rows, room };
  }

  it('a look keeps every file asked since the look before, each once, with the step and the screen told last', () => {
    const { seen, rows } = net();
    rows.push({ name: 'http://h/a.js', initiatorType: 'script', decodedBodySize: 9 });
    seen.look();
    seen.step = 6;
    seen.screen = 'b';
    rows.push({ name: 'http://h/b.webp', initiatorType: 'fetch', decodedBodySize: 70 });
    seen.look();
    seen.look();
    expect(seen.asks).toEqual([
      { step: 0, ended: false, screen: null, name: 'http://h/a.js', how: 'script', bytes: 9 },
      { step: 6, ended: false, screen: 'b', name: 'http://h/b.webp', how: 'fetch', bytes: 70 },
    ]);
  });

  it('asks the page for room to keep every file: more than a page of the game asks for', () => {
    const { room, rows } = net();
    expect(room.length).toBe(1);
    expect(room[0]).toBeGreaterThan(rows.length);
    expect(Number.isInteger(room[0])).toBe(true);
  });

  it('a page that keeps no such list is left as it is: a look keeps nothing and throws nothing', () => {
    const scope: Record<string, unknown> = {};
    recorder(scope, KEEP);
    const seen = scope[KEEP] as Seen;
    seen.look();
    expect(seen.asks).toEqual([]);
  });
});

describe('the judge of the textures and of the files', () => {
  it('sorts what was kept as the programs are sorted: before the ride\'s first step, inside the ride, after its end', () => {
    const rows = [sent(0, FILE), sent(FIRST_STEP, FILE), sent(FIRST_STEP + 8, FILE, { ended: true })];
    const sorted = sortOf(rows);
    expect([sorted.before, sorted.inside, sorted.after]).toEqual([[rows[0]], [rows[1]], [rows[2]]]);
  });

  it('the line of a texture sent tells its step, its screen, what it was sent from, its size and its bytes', () => {
    const line = lineOfSend(sent(31, FILE, { screen: 'b', from: 'ImageBitmap', width: 640, height: 320, bytes: 640 * 320 * DOT_BYTES }));
    for (const part of ['31', 'b', 'ImageBitmap', '640', '320', megabytes(640 * 320 * DOT_BYTES)]) expect(line).toContain(part);
  });

  it('the line of a file asked tells its step, its screen, its name without the page\'s address, how it was asked and its bytes', () => {
    const line = lineOfAsk(asked(77, 'http://127.0.0.1:4000/assets/one-two.js', { screen: 'b', how: 'script', bytes: 1234 }));
    for (const part of ['77', 'b', 'assets/one-two.js', 'script', '1234']) expect(line).toContain(part);
    expect(line).not.toContain('127.0.0.1');
  });

  it('megabytes are told to two places', () => {
    expect(megabytes(MEGABYTE)).toBe('1.00 MB');
    expect(megabytes(MEGABYTE + MEGABYTE / 2)).toBe('1.50 MB');
  });
});

describe('the words of each showing, told and not judged', () => {
  it('the words sent inside the ride are told a showing a row: its screen, its first and last step, its sends and its bytes', () => {
    const rows = [
      sent(FIRST_STEP, WORDS, { screen: 'a', showing: 1, bytes: 10 }),
      sent(FIRST_STEP + 2, WORDS, { screen: 'a', showing: 1, bytes: 5 }),
      sent(FIRST_STEP + 3, WORDS, { screen: 'b', showing: 2, bytes: 7 }),
      sent(FIRST_STEP + 9, WORDS, { screen: 'a', showing: 3, bytes: 1 }),
    ];
    expect(wordsShown(rows)).toEqual([
      { screen: 'a', showing: 1, from: FIRST_STEP, to: FIRST_STEP + 2, sends: 2, bytes: 15 },
      { screen: 'b', showing: 2, from: FIRST_STEP + 3, to: FIRST_STEP + 3, sends: 1, bytes: 7 },
      { screen: 'a', showing: 3, from: FIRST_STEP + 9, to: FIRST_STEP + 9, sends: 1, bytes: 1 },
    ]);
  });

  it('only words count: a picture file, bytes and an empty texture are none', () => {
    expect(wordsShown([sent(FIRST_STEP, FILE), sent(FIRST_STEP, BYTES), sent(FIRST_STEP, EMPTY)])).toEqual([]);
  });

  it('words sent before the ride\'s first step or after its end are of no showing of the ride', () => {
    expect(wordsShown([sent(0, WORDS), sent(FIRST_STEP + 4, WORDS, { ended: true })])).toEqual([]);
  });

  it('the line of a showing tells its screen, its steps, its sends and its bytes', () => {
    const line = lineOfShowing({ screen: 'b', showing: 2, from: 419, to: 433, sends: 46, bytes: 3 * MEGABYTE });
    for (const part of ['b', '419', '433', '46', megabytes(3 * MEGABYTE)]) expect(line).toContain(part);
  });
});

// The lead's order of Dec 5, 2026, 2:18 AM MT: "on the page 0 console warnings at the first drawing, a line of
// your programs-page-check" (the prober's find: the library warned of a child added to a Sprite by the warm-up).
describe('what the page\'s console said', () => {
  it('a warning and an error are faults; a plain line of the console is none', () => {
    const rows = [{ type: 'log', text: 'a', when: 'before' }, { type: 'warning', text: 'b', when: 'before' }, { type: 'error', text: 'c', when: 'inside' }, { type: 'info', text: 'd', when: 'inside' }];
    expect(said(rows).map((row) => row.text)).toEqual(['b', 'c']);
  });

  it('the line of a fault tells its kind, when it was said and the start of its text, its spaces squeezed', () => {
    const line = lineOfSaid({ type: 'warning', text: 'One  thing\n is  said', when: 'before' });
    for (const part of ['warning', 'before', 'One thing is said']) expect(line).toContain(part);
    const long = lineOfSaid({ type: 'warning', text: 'x'.repeat(SAID_LETTERS * 2), when: 'before' });
    expect(long).toContain('x'.repeat(SAID_LETTERS));
    expect(long).not.toContain('x'.repeat(SAID_LETTERS + 1));
  });
});

describe('a line said under a head of the console', () => {
  it('the line of a fault said under a head tells the head before its text (the library says what it warns of in the head)', () => {
    const line = lineOfSaid({ type: 'warning', text: 'at a (b.js:1:2)', when: 'before', under: 'A  Warning: of this' });
    expect(line.indexOf('A Warning: of this')).toBeGreaterThan(-1);
    expect(line.indexOf('A Warning: of this')).toBeLessThan(line.indexOf('at a (b.js:1:2)'));
  });
});

// The lead's mail of Dec 5, 2026, 2:43 AM MT: "If any of your figures is to be told Brandon as MEASURED, it needs
// a line of a test that holds it: say which clause of your guard could hold the first hit's picture against
// its neighbours", and "say whether your guard's page can be run once with the browser's real card". The
// guard TELLS the time of the driven pictures (a time on a card is told, not judged).
describe('the time of the ride\'s pictures, told', () => {
  /** Pictures of one screen, one a step from the first step given, of the times given. */
  const pictures = (screen: string, from: number, times: readonly number[]): { step: number; ms: number; screen: string }[] => times.map((ms, n) => ({ step: from + n, ms, screen }));

  it('the middle of a list is its median: the middle one of an odd count, the mean of the two middle ones of an even count, 0 of none', () => {
    expect(middle([9, 1, 5])).toBe(5);
    expect(middle([1, 9, 5, 3])).toBe(4);
    expect(middle([])).toBe(0);
  });

  it('the pictures around one are as many before it and after it as the name says, and never the picture itself', () => {
    const rows = pictures('a', 1, Array.from({ length: AROUND * 4 }, (_, n) => n));
    const at = AROUND * 2;
    expect(aroundOf(rows, at)).toEqual([...rows.slice(at - AROUND, at), ...rows.slice(at + 1, at + 1 + AROUND)].map((row) => row.ms));
  });

  it('at the ride\'s first picture the pictures around it are those after it alone', () => {
    const rows = pictures('a', 1, Array.from({ length: AROUND * 2 }, (_, n) => n));
    expect(aroundOf(rows, 0)).toEqual(rows.slice(1, 1 + AROUND).map((row) => row.ms));
  });

  it('each screen is told once, in the order of its first picture, with the count of its pictures and their median', () => {
    const rows = [...pictures('a', 1, [3, 1, 2]), ...pictures('b', 4, [7, 9]), ...pictures('a', 6, [5, 4])];
    const told = timesByScreen(rows);
    expect(told.map((row) => [row.screen, row.pictures, row.median])).toEqual([['a', 5, 3], ['b', 2, 8]]);
  });

  it('a screen\'s longest picture is told with its step and with the median of the pictures around it, of whatever screen', () => {
    const rows = [...pictures('a', 1, [1, 1, 1, 1, 1, 50, 2, 2, 2, 2, 2]), ...pictures('b', 12, [4])];
    const a = timesByScreen(rows)[0]!;
    expect([a.longest.ms, a.longest.step]).toEqual([50, 6]);
    expect(a.around).toBe(middle([1, 1, 1, 1, 1, 2, 2, 2, 2, 2]));
  });

  it('the picture of a step is found with the median of those around it; a step no picture was drawn at gives nothing', () => {
    const rows = pictures('a', 10, [1, 1, 1, 1, 1, 50, 3, 3, 3, 3, 3]);
    expect(timeAt(rows, 15)).toEqual({ step: 15, ms: 50, screen: 'a', around: 2 });
    expect(timeAt(rows, 99)).toBeNull();
  });

  it('the line of a screen tells its name, its count, its median, its longest picture with its step, and the median around that', () => {
    const line = lineOfTimes({ screen: 'named', pictures: 41, median: 13, longest: { ms: 57, step: 133 }, around: 17 });
    for (const part of ['named', '41', '13 ms', '57 ms', 'step 133', '17 ms']) expect(line).toContain(part);
  });

  it('the line of a step\'s picture tells its ms against the median of the pictures around it', () => {
    const line = lineOfTimeAt({ step: 133, ms: 57, screen: 'named', around: 17 });
    for (const part of ['step 133', '57 ms', '17 ms']) expect(line).toContain(part);
  });
});

describe('the card\'s own notes and its name', () => {
  // MEASURED Dec 5, 2026 on the build machine with --gpu: the browser's driver says on the page's console
  // "[.WebGL-0x...]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels",
  // a note of the driver on how fast it is, said because the driven drive waits for each picture's end.
  const note = { type: 'warning', text: '[.WebGL-0x16fc042cd600]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels', when: 'before' };

  it('a note of the card\'s driver on its speed is no fault of the page: it is told apart', () => {
    expect(driverNote(note)).toBe(true);
    expect(said([note])).toEqual([]);
  });

  it('an error the card\'s driver says of a call of the page is a fault still', () => {
    const fault = { type: 'warning', text: '[.WebGL-0x16fc042cd600]GL_INVALID_OPERATION: glDrawElements: no buffer', when: 'inside' };
    expect(driverNote(fault)).toBe(false);
    expect(said([fault])).toEqual([fault]);
  });

  it('a card\'s name that names a software card is known for one, whatever was asked for', () => {
    expect(softwareCard('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)')).toBe(true);
    expect(softwareCard('Mesa llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
    expect(softwareCard('ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)')).toBe(false);
    expect(softwareCard(null)).toBe(false);
  });
});

// THE FETCH AHEAD (the lead's ruling of Dec 10, 2026, 9:53 AM MT, on the seven sheets floor reader 10 met inside
// the first level's ride under the judged net: "no fault, it is the fetch ahead ordered Dec 5 ... the files of
// the next levels groups (levelAfter) are allowed inside a ride; your file, yours to write, failing first on a
// file that is of neither level"). The door asks the net, inside a level, for the sheets of the groups the next
// level shows and this one does not (src/world/index.ts, `ahead`; src/world/sheets/load.ts, `fetchAhead`: asked
// and left to the browser's store, nothing decoded, nothing for the card). Those files are told; every other
// file asked inside the ride is the fault it was. The packs, sheets and groups below are made up.
describe('the files fetched ahead of the next level, inside a ride', () => {
  const sheets = [{ file: 'p9-0.webp' }, { file: 'p9-1.webp', group: 'one' }, { file: 'p9-2.webp', group: 'two' }, { file: 'p9-3.webp', group: 'two' }, { file: 'p9-4.webp', group: 'three' }];
  const at = (path: string): string => `http://127.0.0.1:4000/${path}`;
  const dir = `${guard.ASSETS_DIR}/p9/`;

  it('the files allowed are the sheets of the groups the next level shows and this one does not, under the pack\'s folder', () => {
    expect(guard.aheadFiles('p9', sheets, ['one'], ['one', 'two'])).toEqual([`${dir}p9-2.webp`, `${dir}p9-3.webp`]);
  });

  it('a sheet of no group (the pack\'s base) is never one of them', () => {
    expect(guard.aheadFiles('p9', sheets, [], ['one', 'two', 'three'])).not.toContain(`${dir}p9-0.webp`);
  });

  it('a level with no level after it (null), or a pack with no groups (null), allows none', () => {
    expect(guard.aheadFiles('p9', sheets, ['one'], null)).toEqual([]);
    expect(guard.aheadFiles('p9', sheets, null, null)).toEqual([]);
  });

  it('a level that loads its pack whole (its own groups null) leaves nothing to fetch ahead: none', () => {
    expect(guard.aheadFiles('p9', sheets, null, ['one', 'two'])).toEqual([]);
  });

  it('a file of the next level\'s groups asked inside the ride is fetched ahead: told, no fault', () => {
    const row = asked(FIRST_STEP + 3, at(`${dir}p9-2.webp`));
    expect(guard.aheadOf([row], guard.aheadFiles('p9', sheets, ['one'], ['two']))).toEqual({ ahead: [row], faults: [] });
  });

  it('a file that is of neither level asked inside the ride is a fault: another group\'s sheet, another pack\'s, a layout', () => {
    const rows = [asked(FIRST_STEP + 3, at(`${dir}p9-4.webp`)), asked(FIRST_STEP + 4, at(`${guard.ASSETS_DIR}/q1/p9-2.webp`)), asked(FIRST_STEP + 5, at('layouts/one.json'))];
    expect(guard.aheadOf(rows, guard.aheadFiles('p9', sheets, ['one'], ['two']))).toEqual({ ahead: [], faults: rows });
  });

  it('a file of the ride\'s own level asked inside the ride is a fault still, where the next level shows its group too', () => {
    const row = asked(FIRST_STEP + 3, at(`${dir}p9-1.webp`));
    expect(guard.aheadOf([row], guard.aheadFiles('p9', sheets, ['one'], ['one', 'two']))).toEqual({ ahead: [], faults: [row] });
  });

  it('the pack\'s base asked inside the ride is a fault still', () => {
    const row = asked(FIRST_STEP + 3, at(`${dir}p9-0.webp`));
    expect(guard.aheadOf([row], guard.aheadFiles('p9', sheets, [], ['one', 'two', 'three']))).toEqual({ ahead: [], faults: [row] });
  });

  it('a file is known by its whole path under the page\'s address: the same name in another folder is no file fetched ahead', () => {
    const row = asked(FIRST_STEP + 3, at(`other/${dir}p9-2.webp`));
    expect(guard.aheadOf([row], guard.aheadFiles('p9', sheets, [], ['two'])).faults).toEqual([row]);
  });

  it('the pack\'s folder of a level is the one the world\'s door names, for every level of the data', () => {
    const all = levels.flatMap((land) => land.levels.map((l) => `${land.code}.${l.level}`));
    expect(all.length).toBeGreaterThan(0);
    for (const level of all) expect(guard.packOfLevel(level)).toBe(packOf(level));
  });

  it('the folder of the packs is the world\'s own', () => {
    expect(`./${guard.ASSETS_DIR}/`).toBe(ASSETS);
  });

  it('by the data and the first land\'s pack: every level with a level after it allows sheets of the pack that carry a group, and none of its own groups', () => {
    const code = levels[0].code as string;
    const pack = guard.packOfLevel(code);
    const json = JSON.parse(readFileSync(resolve(process.cwd(), 'public', guard.ASSETS_DIR, pack, 'pack.json'), 'utf8')) as PackJson;
    let some = 0;
    for (const l of levels[0].levels) {
      const level = `${code}.${l.level}`;
      const next = levelAfter(level);
      const own = groupsOf(json, level);
      const allowed = guard.aheadFiles(pack, json.sheets, own, next === null ? null : groupsOf(json, next));
      if (next === null) { expect(allowed).toEqual([]); continue; }
      some += allowed.length;
      for (const path of allowed) {
        const sheet = json.sheets.find((s) => `${guard.ASSETS_DIR}/${pack}/${s.file}` === path);
        expect(sheet?.group, path).toBeDefined();
        expect(own ?? [], path).not.toContain(sheet?.group);
      }
    }
    expect(some).toBeGreaterThan(0);
  });
});

// THE FIRST TELLING MARK OF A PAGE (the lead's order of Dec 10, 2026, 9:50 AM MT: "widen your guard with a clause for
// a first drawing"; floor reader 10's reading of 11:33 AM MT, on the software card: the long picture of the first
// ride's step 5770 links no program, so the guard of the programs is blind to it; it is the first picture in which
// the scene turns on the stencil's test, and in it the card builds its stores of depth and stencil and a frame; paid
// once a page, whatever the mark's form). The recorder keeps what the card does for the first time: a test turned
// on, a store built, a frame made. The stand-in below is made up; its names are the card's own.
describe('the firsts of the card: a test turned on, a store built, a frame made', () => {
  const ONE_TEST = 11;
  const OTHER_TEST = 12;
  const NO_NAME = 99;
  const FORM = 21;
  function firstCard(): { seen: Seen; context: () => Record<string, (...a: unknown[]) => unknown> } {
    class Context {
      STENCIL_TEST = ONE_TEST;
      BLEND = OTHER_TEST;
      DEPTH24_STENCIL8 = FORM;
      enable(cap: number): string { return `on ${cap}`; }
      renderbufferStorage(...a: unknown[]): number { return a.length; }
      renderbufferStorageMultisample(...a: unknown[]): number { return a.length; }
      createFramebuffer(): string { return 'a frame'; }
    }
    const scope: Record<string, unknown> = { WebGL2RenderingContext: Context };
    recorder(scope, KEEP);
    return { seen: scope[KEEP] as Seen, context: () => new Context() as unknown as Record<string, (...a: unknown[]) => unknown> };
  }

  it('keeps a test of the card at its first turning on: its name as the card names it, the step and the screen told last', () => {
    const { seen, context } = firstCard();
    const gl = context();
    gl.enable(OTHER_TEST);
    seen.step = 7;
    seen.screen = 'b';
    gl.enable(ONE_TEST);
    expect(seen.firsts).toEqual([
      { step: 0, ended: false, screen: null, kind: TEST, what: 'BLEND' },
      { step: 7, ended: false, screen: 'b', kind: TEST, what: 'STENCIL_TEST' },
    ]);
  });

  it('a test turned on again is no first: kept once', () => {
    const { seen, context } = firstCard();
    const gl = context();
    gl.enable(ONE_TEST);
    seen.step = 7;
    gl.enable(ONE_TEST);
    expect(seen.firsts.map((row) => row.step)).toEqual([0]);
  });

  it('another context of the page turns its tests on for the first time itself', () => {
    const { seen, context } = firstCard();
    context().enable(ONE_TEST);
    seen.step = 7;
    context().enable(ONE_TEST);
    expect(seen.firsts.map((row) => row.step)).toEqual([0, 7]);
  });

  it('a test the card has no name for is kept by its number', () => {
    const { seen, context } = firstCard();
    context().enable(NO_NAME);
    expect(seen.firsts.map((row) => row.what)).toEqual([String(NO_NAME)]);
  });

  it('keeps every store built: its form as the card names it and its size, a store built anew again', () => {
    const { seen, context } = firstCard();
    const gl = context();
    gl.renderbufferStorage(0, FORM, 6, 5);
    seen.step = 7;
    gl.renderbufferStorage(0, FORM, 8, 4);
    expect(seen.firsts).toEqual([
      { step: 0, ended: false, screen: null, kind: STORE, what: 'DEPTH24_STENCIL8, 6 by 5' },
      { step: 7, ended: false, screen: null, kind: STORE, what: 'DEPTH24_STENCIL8, 8 by 4' },
    ]);
  });

  it('keeps a store built of many samples the same', () => {
    const { seen, context } = firstCard();
    context().renderbufferStorageMultisample(0, 4, FORM, 6, 5);
    expect(seen.firsts).toEqual([{ step: 0, ended: false, screen: null, kind: STORE, what: 'DEPTH24_STENCIL8, 6 by 5' }]);
  });

  it('keeps every frame made', () => {
    const { seen, context } = firstCard();
    const gl = context();
    gl.createFramebuffer();
    seen.step = 7;
    gl.createFramebuffer();
    expect(seen.firsts.map((row) => [row.step, row.kind])).toEqual([[0, FRAME], [7, FRAME]]);
  });

  it('the card still gets every call and the page every answer', () => {
    const { context } = firstCard();
    const gl = context();
    expect(gl.enable(ONE_TEST)).toBe(`on ${ONE_TEST}`);
    expect(gl.renderbufferStorage(0, FORM, 6, 5)).toBe(4);
    expect(gl.renderbufferStorageMultisample(0, 4, FORM, 6, 5)).toBe(5);
    expect(gl.createFramebuffer()).toBe('a frame');
  });

  it('a first at the ride\'s first step or after it is inside the ride; before it, the page\'s start and the load; after the end, told', () => {
    const row = (step: number, ended = false): First => ({ step, ended, screen: 'a', kind: TEST, what: 'STENCIL_TEST' });
    const rows = [row(0), row(FIRST_STEP), row(FIRST_STEP + 5), row(FIRST_STEP + 6, true)];
    expect(sortOf(rows)).toEqual({ before: [rows[0]], inside: [rows[1], rows[2]], after: [rows[3]] });
  });

  // THE CLAUSE (my pick by rule 24, measured on the page Dec 10, 2026, the first ride to its step 6000, the wide
  // window's small copy, the software card: each of the two long pictures, 205 ms at step 1 and 255 ms at step 5770
  // against 10 and 15.5 ms round them, holds a test turned on for the first time; the frames made and stores built
  // beside them come at every first showing of a screen and as the hud's bars grow, in pictures of 13 to 58 ms
  // against 10 to 19): a test first turned on inside the ride is the fault; a store built or a frame made is told.
  it('inside the ride a test first turned on is a fault; a store built and a frame made are told as built', () => {
    const row = (step: number, kind: string, ended = false): First => ({ step, ended, screen: 'a', kind, what: '' });
    const rows = [row(0, TEST), row(0, FRAME), row(FIRST_STEP, TEST), row(FIRST_STEP, STORE), row(FIRST_STEP + 5, FRAME), row(FIRST_STEP + 6, TEST, true)];
    expect(judgeFirsts(rows)).toEqual({ before: [rows[0], rows[1]], faults: [rows[2]], built: [rows[3], rows[4]], after: [rows[5]], blind: false });
  });

  it('no first kept before the ride: the recorder saw nothing of the card, and the list proves nothing', () => {
    expect(judgeFirsts([]).blind).toBe(true);
    expect(judgeFirsts([{ step: FIRST_STEP, ended: false, screen: 'a', kind: TEST, what: '' }]).blind).toBe(true);
  });

  it('a first is told by its step, its screen and what the card did', () => {
    const at = { step: 7, ended: false, screen: 'b' };
    expect(lineOfFirst({ ...at, kind: TEST, what: 'STENCIL_TEST' })).toBe('step 7, screen b: the card\'s test STENCIL_TEST turned on for the first time');
    expect(lineOfFirst({ ...at, kind: STORE, what: 'DEPTH24_STENCIL8, 6 by 5' })).toBe('step 7, screen b: a store of the card built (DEPTH24_STENCIL8, 6 by 5)');
    expect(lineOfFirst({ ...at, kind: FRAME, what: '' })).toBe('step 7, screen b: a frame of the card made');
  });
});

// THE WIDENING OF THE FIRSTS (G3's row lent to floor reader 10 with his yes, Dec 10, 2026, 1:12 PM MT: "a second kind
// of first beside TEST: a QUESTION OF THE CARD FIRST ASKED, the first call in its context of a call that sets how
// the card tests or writes ... with arguments not asked before ... A clause that judges a cause, not a time").
// WHY (floor reader 10's reading of 1:10 PM MT, the software card, the stored ride la1-5-all-seed-0 in the wide
// window's and the upright phone's small copies): the stencil's test is turned on at the ride's first step, and the
// long picture of its step 7400 (447 and 411 ms against 37 and 33) turns no test on: it is the first picture in
// which the scene writes the dim's bit, and the card is asked there, for the first time, to keep one bit of the
// stencil apart, to pass every dot and to put the bit in its place. A clause that keeps the turning on of a test
// alone passes that picture by.
// The stand-in below is made up, its numbers too; its names are the card's own.
describe('the firsts of the card: a question of the card first asked', () => {
  const STENCIL = 11;
  const DEPTH = 12;
  const EVERY_DOT = 31;
  const SAME = 32;
  const LEAVE = 41;
  const PUT = 42;
  const NEARER = 51;
  const FACE = 61;
  const NO_NAME = 99;
  /** The step, inside a ride, of the first telling mark of a made-up page. */
  const MARK = FIRST_STEP + 6;
  /** Every bit of the stencil, and the one bit the dim keeps: made up, as wide as a stencil of eight bits. */
  const ALL_BITS = 255;
  const ONE_BIT = 128;
  function askingCard(): { seen: Seen; gl: Record<string, (...a: unknown[]) => unknown>; context: () => Record<string, (...a: unknown[]) => unknown> } {
    class Context {
      STENCIL_TEST = STENCIL;
      DEPTH_TEST = DEPTH;
      ALWAYS = EVERY_DOT;
      EQUAL = SAME;
      KEEP = LEAVE;
      REPLACE = PUT;
      LESS = NEARER;
      FRONT = FACE;
      enable(cap: number): string { return `on ${cap}`; }
      stencilFunc(...a: unknown[]): number { return a.length; }
      stencilFuncSeparate(...a: unknown[]): number { return a.length; }
      stencilOp(...a: unknown[]): number { return a.length; }
      stencilOpSeparate(...a: unknown[]): number { return a.length; }
      stencilMask(...a: unknown[]): number { return a.length; }
      stencilMaskSeparate(...a: unknown[]): number { return a.length; }
      clearStencil(...a: unknown[]): number { return a.length; }
      depthFunc(...a: unknown[]): number { return a.length; }
      depthRange(...a: unknown[]): number { return a.length; }
      blendFunc(...a: unknown[]): number { return a.length; }
    }
    const scope: Record<string, unknown> = { WebGL2RenderingContext: Context };
    recorder(scope, KEEP);
    const context = (): Record<string, (...a: unknown[]) => unknown> => new Context() as unknown as Record<string, (...a: unknown[]) => unknown>;
    return { seen: scope[KEEP] as Seen, gl: context(), context };
  }
  /** A mask of a screen, as a page draws one from its start: the test on, dots that are the same pass, nothing is put. */
  const mask = (gl: Record<string, (...a: unknown[]) => unknown>): void => {
    gl.enable(STENCIL);
    gl.stencilMask(ALL_BITS);
    gl.stencilFunc(SAME, 0, ALL_BITS);
    gl.stencilOp(LEAVE, LEAVE, LEAVE);
  };
  /** The dim's bit written: one bit kept apart, every dot passes, the bit is put. */
  const dimBit = (gl: Record<string, (...a: unknown[]) => unknown>): void => {
    gl.enable(STENCIL);
    gl.stencilMask(ONE_BIT);
    gl.stencilFunc(EVERY_DOT, ONE_BIT, ONE_BIT);
    gl.stencilOp(PUT, PUT, PUT);
  };
  const stepsOf = (rows: readonly First[]): number[] => [...new Set(rows.map((row) => row.step))];

  it('the test on since before the ride, the dim\'s bit first asked inside it: a fault at the step of that picture, though no test is turned on there', () => {
    const { seen, gl } = askingCard();
    mask(gl);
    seen.step = MARK;
    seen.screen = 'a';
    mask(gl);
    dimBit(gl);
    expect(stepsOf(judgeFirsts(seen.firsts).faults)).toEqual([MARK]);
  }, READS_FILES_MS);

  it('a test first turned on inside the ride is a fault still: at the ride\'s first step, and at the step of the first telling mark', () => {
    const { seen, gl } = askingCard();
    seen.step = FIRST_STEP;
    seen.screen = 'a';
    mask(gl);
    seen.step = MARK;
    gl.enable(DEPTH);
    gl.depthFunc(NEARER);
    dimBit(gl);
    expect(stepsOf(judgeFirsts(seen.firsts).faults)).toEqual([FIRST_STEP, MARK]);
  }, READS_FILES_MS);

  it('keeps a question at its first asking: the call and its arguments, the card\'s words by their names and the page\'s numbers as numbers, the step and the screen told last', () => {
    const { seen, gl } = askingCard();
    gl.stencilFunc(SAME, 0, ALL_BITS);
    seen.step = MARK;
    seen.screen = 'b';
    gl.stencilOp(PUT, LEAVE, PUT);
    gl.stencilMask(ONE_BIT);
    gl.depthFunc(NEARER);
    expect(seen.firsts).toEqual([
      { step: 0, ended: false, screen: null, kind: ASK, what: `stencilFunc(EQUAL, 0, ${ALL_BITS})` },
      { step: MARK, ended: false, screen: 'b', kind: ASK, what: 'stencilOp(REPLACE, KEEP, REPLACE)' },
      { step: MARK, ended: false, screen: 'b', kind: ASK, what: `stencilMask(${ONE_BIT})` },
      { step: MARK, ended: false, screen: 'b', kind: ASK, what: 'depthFunc(LESS)' },
    ]);
  }, READS_FILES_MS);

  it('a question asked again with the same arguments is no first; with other arguments it is one', () => {
    const { seen, gl } = askingCard();
    gl.stencilFunc(SAME, 0, ALL_BITS);
    seen.step = MARK;
    gl.stencilFunc(SAME, 0, ALL_BITS);
    gl.stencilFunc(SAME, 1, ALL_BITS);
    gl.stencilFunc(SAME, 1, ALL_BITS);
    expect(seen.firsts.map((row) => [row.step, row.what])).toEqual([[0, `stencilFunc(EQUAL, 0, ${ALL_BITS})`], [MARK, `stencilFunc(EQUAL, 1, ${ALL_BITS})`]]);
  }, READS_FILES_MS);

  it('another context of the page asks its questions for the first time itself', () => {
    const { seen, context } = askingCard();
    context().stencilMask(ONE_BIT);
    seen.step = MARK;
    context().stencilMask(ONE_BIT);
    expect(seen.firsts.map((row) => row.step)).toEqual([0, MARK]);
  }, READS_FILES_MS);

  it('a number of the page\'s that is also the number of a word of the card stays a number; a word the card has no name for is kept by its number', () => {
    const { seen, gl } = askingCard();
    gl.stencilFunc(SAME, EVERY_DOT, SAME);
    gl.stencilMask(LEAVE);
    gl.depthFunc(NO_NAME);
    expect(seen.firsts.map((row) => row.what)).toEqual([`stencilFunc(EQUAL, ${EVERY_DOT}, ${SAME})`, `stencilMask(${LEAVE})`, `depthFunc(${NO_NAME})`]);
  }, READS_FILES_MS);

  it('the forms that name a face, and the clearing value of the stencil, are questions too: the face and the words by their names', () => {
    const { seen, gl } = askingCard();
    gl.stencilFuncSeparate(FACE, EVERY_DOT, ONE_BIT, ONE_BIT);
    gl.stencilOpSeparate(FACE, LEAVE, LEAVE, PUT);
    gl.stencilMaskSeparate(FACE, ONE_BIT);
    gl.clearStencil(0);
    expect(seen.firsts.map((row) => [row.kind, row.what])).toEqual([
      [ASK, `stencilFuncSeparate(FRONT, ALWAYS, ${ONE_BIT}, ${ONE_BIT})`],
      [ASK, 'stencilOpSeparate(FRONT, KEEP, KEEP, REPLACE)'],
      [ASK, `stencilMaskSeparate(FRONT, ${ONE_BIT})`],
      [ASK, 'clearStencil(0)'],
    ]);
  }, READS_FILES_MS);

  // LEFT OUT BY THE DATA (floor reader 10's table of 1:20 PM MT, 8 rides-and-windows on the software card): the
  // range of the depth is first asked with a new depth of the gate in pictures that are not long, and the way of
  // blending at the ninth step of every ride, never in a long picture. Neither is a question the recorder keeps.
  it('a call that sets the range of the depth or the way of blending is no question: nothing is kept', () => {
    const { seen, gl } = askingCard();
    gl.depthRange(0, 1);
    gl.blendFunc(1, 1);
    expect(seen.firsts).toEqual([]);
  }, READS_FILES_MS);

  it('the card still gets every question and the page every answer', () => {
    const { gl } = askingCard();
    expect([gl.stencilFunc(SAME, 0, ALL_BITS), gl.stencilFuncSeparate(FACE, SAME, 0, ALL_BITS), gl.stencilOp(LEAVE, LEAVE, PUT), gl.stencilOpSeparate(FACE, LEAVE, LEAVE, PUT)]).toEqual([3, 4, 3, 4]);
    expect([gl.stencilMask(ONE_BIT), gl.stencilMaskSeparate(FACE, ONE_BIT), gl.clearStencil(0), gl.depthFunc(NEARER), gl.depthRange(0, 1)]).toEqual([1, 2, 1, 1, 2]);
  }, READS_FILES_MS);

  it('a page whose card has none of these calls is left as it is', () => {
    class Bare { enable(cap: number): string { return `on ${cap}`; } }
    const scope: Record<string, unknown> = { WebGL2RenderingContext: Bare };
    recorder(scope, KEEP);
    const questions = ['stencilFunc', 'stencilFuncSeparate', 'stencilOp', 'stencilOpSeparate', 'stencilMask', 'stencilMaskSeparate', 'clearStencil', 'depthFunc'];
    expect(questions.filter((call) => call in Bare.prototype)).toEqual([]);
  }, READS_FILES_MS);

  it('inside the ride a question first asked is a fault as a test first turned on is; before the ride\'s first step it is none, after its end it is told', () => {
    const row = (step: number, kind: string, ended = false): First => ({ step, ended, screen: 'a', kind, what: '' });
    const rows = [row(0, ASK), row(0, TEST), row(FIRST_STEP, ASK), row(FIRST_STEP, STORE), row(MARK, TEST), row(MARK, ASK), row(MARK, FRAME), row(MARK + 1, ASK, true)];
    expect(judgeFirsts(rows)).toEqual({ before: [rows[0], rows[1]], faults: [rows[2], rows[4], rows[5]], built: [rows[3], rows[6]], after: [rows[7]], blind: false });
  }, READS_FILES_MS);

  it('a question is told by its step, its screen and what the card was asked; the questions of one picture in one line, counted', () => {
    const at = { step: MARK, ended: false, screen: 'b', kind: ASK };
    expect(lineOfFirst({ ...at, what: 'depthFunc(LESS)' })).toBe(`step ${MARK}, screen b: the card asked depthFunc(LESS) for the first time`);
    expect(lineOfAsks([{ ...at, what: 'depthFunc(LESS)' }])).toBe(`step ${MARK}, screen b: 1 question of the card asked for the first time: depthFunc(LESS)`);
    expect(lineOfAsks([{ ...at, what: `stencilMask(${ONE_BIT})` }, { ...at, what: 'depthFunc(LESS)' }])).toBe(`step ${MARK}, screen b: 2 questions of the card asked for the first time: stencilMask(${ONE_BIT}); depthFunc(LESS)`);
  }, READS_FILES_MS);
});
