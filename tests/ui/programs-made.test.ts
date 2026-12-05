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
import { FIRST_STEP, KEEP, TAIL_LETTERS, judge, lineOf, newWords, recorder, smallOf, tailOf, wordsOf, type Made, type Seen } from './programs-made.mjs';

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
});
