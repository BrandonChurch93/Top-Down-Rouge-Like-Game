// A MADE CARD AND A MADE CANVAS OF WORDS, for a test under Node that lets the library itself draw (rows O2141
// and O1540 of work/OWED.md: the programs a drawing asks the card for).
// THE CARD answers every question the library asks of a card and draws nothing. The three calls the recorder
// of the programs check reads (tests/ui/programs-made.mjs) stand on its class by name; it keeps the programs in
// the order of their first link, and, while `counts`, the corners it is given to draw by each.
// THE CANVAS OF WORDS answers what the library and the screens' painter ask of a page's 2D canvas to measure
// and lay a word (src/ui/paint.ts `word`: the library's `CanvasTextMetrics`), and draws nothing. Its measure
// is its own: a letter is a part of the size the font line names. It is no measure of the game's face (the
// faces' own widths are tests/ui/fit/measure.ts): a test that stands on where a word lies does not use it.
// No number of the game is here: the card's and the canvas's own numbers alone.

/** The made card's own numbers: what it answers of every limit, how fine it says it counts, and the first of the numbers it names its words by. */
const LIMIT = 16;
const PRECISION = 23;
export const FIRST_WORD = 1;

/**
 * The card's class: the three calls the recorder reads stand on it by name; every other question is answered
 * by `cardOf`. It keeps the programs in the order of their first link (the order of the recorder's list), the
 * program in use, and, while `counts`, the corners it is given to draw by each.
 */
export class Context {
  readonly linked: object[] = [];
  readonly corners = new Map<object, number>();
  counts = false;
  private used: object | null = null;
  shaderSource(_shader: object, _text: string): void { /* the card keeps no text: the recorder does */ }
  attachShader(_program: object, _shader: object): void { /* the card keeps no part: the recorder does */ }
  linkProgram(program: object): void { if (!this.linked.includes(program)) this.linked.push(program); }
  useProgram(program: object | null): void { this.used = program; }
  private given(count: number): void { if (this.counts && this.used !== null) this.corners.set(this.used, (this.corners.get(this.used) ?? 0) + count); }
  drawElements(_mode: number, count: number): void { this.given(count); }
  drawArrays(_mode: number, _first: number, count: number): void { this.given(count); }
  drawElementsInstanced(_mode: number, count: number): void { this.given(count); }
  drawArraysInstanced(_mode: number, _first: number, count: number): void { this.given(count); }
  /** All the corners given since `counts` was set, by every program. */
  get cornersGiven(): number { let sum = 0; for (const n of this.corners.values()) sum += n; return sum; }
}
/** The older card's class, which the library asks its adapter for to tell the two apart: nothing is one. */
export class Older {}

/** A made card: it answers every question the library asks of a card and draws nothing. */
export function cardOf(canvas: object, width: number, height: number): Context {
  const named = new Map<string, number>([['NO_ERROR', 0], ['NONE', 0], ['ZERO', 0]]);
  const word = (name: string): number => {
    let n = named.get(name);
    if (n === undefined) { n = FIRST_WORD + named.size; named.set(name, n); }
    return n;
  };
  // The counts the library asks of a linked program: the made card tells of none.
  const COUNTS = ['ACTIVE_UNIFORMS', 'ACTIVE_ATTRIBUTES', 'ACTIVE_UNIFORM_BLOCKS'];
  const answers: Record<string, (...a: unknown[]) => unknown> = {
    getParameter: () => LIMIT,
    getExtension: () => null,
    getSupportedExtensions: () => [],
    getContextAttributes: () => ({ alpha: true, antialias: false, depth: true, stencil: true, premultipliedAlpha: true }),
    getShaderPrecisionFormat: () => ({ precision: PRECISION, rangeMin: PRECISION, rangeMax: PRECISION }),
    getProgramParameter: (_program, name) => (COUNTS.some((count) => word(count) === name) ? 0 : true),
    getShaderParameter: () => true,
    getShaderInfoLog: () => '',
    getProgramInfoLog: () => '',
    getError: () => 0,
    isContextLost: () => false,
    checkFramebufferStatus: () => word('FRAMEBUFFER_COMPLETE'),
    getAttribLocation: () => 0,
    getUniformBlockIndex: () => 0,
    getUniformLocation: () => ({}),
  };
  const fixed: Record<string, unknown> = { canvas, drawingBufferWidth: width, drawingBufferHeight: height, then: undefined };
  return new Proxy(new Context(), {
    get(target, key, receiver) {
      if (typeof key !== 'string' || key in target) return Reflect.get(target, key, receiver) as unknown;
      if (key in fixed) return fixed[key];
      if (/^[A-Z][A-Z0-9_]*$/.test(key)) return word(key);
      if (answers[key]) return answers[key];
      if (key.startsWith('create')) return () => ({});
      return () => undefined;
    },
  });
}

/** The made canvas's own measure: a letter is one part in so many of the font line's size wide; a line rises so many parts of its size in `RISE_OF` and falls the rest. */
const LETTER_OF = 2;
const RISE = 3;
const RISE_OF = 4;
/** The bytes of a dot of the pixels a canvas is asked for. */
const DOT = 4;

/**
 * The pen of a made canvas of words: the page's 2D context as far as a word is measured by it. `font` and
 * `letterSpacing` are kept as set; `measureText` tells a line by its letters and the size its font line names.
 */
export class Pen {
  font = '';
  letterSpacing = '';
  constructor(readonly canvas: object) {}
  private size(): number {
    const told = /(\d+(?:\.\d+)?)px/.exec(this.font);
    return told === null ? 0 : Number(told[1]);
  }
  measureText(text: string): { width: number; actualBoundingBoxLeft: number; actualBoundingBoxRight: number; actualBoundingBoxAscent: number; actualBoundingBoxDescent: number; fontBoundingBoxAscent: number; fontBoundingBoxDescent: number } {
    const size = this.size();
    const width = ([...text].length * size) / LETTER_OF;
    const rise = (size * RISE) / RISE_OF;
    return { width, actualBoundingBoxLeft: 0, actualBoundingBoxRight: width, actualBoundingBoxAscent: rise, actualBoundingBoxDescent: size - rise, fontBoundingBoxAscent: rise, fontBoundingBoxDescent: size - rise };
  }
  getImageData(_x: number, _y: number, width: number, height: number): { data: Uint8ClampedArray; width: number; height: number } {
    return { data: new Uint8ClampedArray(Math.max(0, Math.ceil(width)) * Math.max(0, Math.ceil(height)) * DOT), width, height };
  }
}

/**
 * A made canvas: of words where asked for a '2d' context (a `Pen`: every call it has no answer of its own for
 * does nothing, and a thing it is asked to create is a thing that takes every call), of no card.
 */
export function wordsCanvas(width = FIRST_WORD, height = FIRST_WORD): object {
  const canvas: Record<string, unknown> = { width, height, style: {}, addEventListener: () => undefined, removeEventListener: () => undefined };
  const anything = (): object => new Proxy({}, { get: (_target, key) => (typeof key === 'string' && key !== 'then' ? () => undefined : undefined) });
  const pen = new Proxy(new Pen(canvas), {
    get(target, key, receiver) {
      if (typeof key !== 'string' || key in target) return Reflect.get(target, key, receiver) as unknown;
      if (key === 'then') return undefined;
      if (key.startsWith('create')) return anything;
      return () => undefined;
    },
  });
  canvas.getContext = (kind: string) => (kind === '2d' ? pen : null);
  return canvas;
}
