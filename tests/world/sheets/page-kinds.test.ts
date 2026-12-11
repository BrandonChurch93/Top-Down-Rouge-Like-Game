// THE SECOND COUNT OF THE PAGE'S TEXTURES, BY KIND (pipeline/art/dev/page-kinds.mjs; row O1169), held with no
// browser: a made page (a graphics context whose calls do nothing, a document that makes canvases, the library's
// names as classes of the same names) runs the page's own count (TALLY_SCRIPT) and the second count
// (KIND_SCRIPT) on the same calls. What a real page holds by kind is a measure of the played page, written in
// work/reports/sheets_builder.md; this file holds the tool that measure rides on.
import { createContext, runInContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

import { CHANNELS, TALLY_SCRIPT } from '../../../src/app/doorways/picture-memory.mjs';
import { KEY_FIELDS, KINDS, KIND_SCRIPT, kindOf, kindsLine, kindsOf } from '../../../pipeline/art/dev/page-kinds.mjs';

type Sum = { all: number; by: Record<string, { count: number; bytes: number }> };
type Summed = { all: number; files: { count: number; bytes: number }; made: { count: number; bytes: number }; by: Record<string, { count: number; bytes: number }> };
type Told = { live: number; all: number; held: Record<string, number> };

// The made page. The context's words stand for the browser's; their values are any numbers that differ.
const PAGE = `
  const WORDS = ['TEXTURE0', 'TEXTURE_2D', 'TEXTURE_3D', 'TEXTURE_2D_ARRAY', 'TEXTURE_CUBE_MAP', 'RGBA', 'R8', 'RG8', 'RGBA16F', 'RGBA32F', 'STENCIL_INDEX8', 'DEPTH24_STENCIL8', 'FRAMEBUFFER', 'COLOR_ATTACHMENT0', 'RENDERBUFFER', 'UNSIGNED_BYTE'];
  class WebGL2RenderingContext {
    activeTexture() {} bindTexture() {} createTexture() { return {}; } deleteTexture() {} texImage2D() {} texStorage2D() {} texStorage3D() {} generateMipmap() {}
    framebufferTexture2D() {} bindRenderbuffer() {} createRenderbuffer() { return {}; } deleteRenderbuffer() {} renderbufferStorage() {} renderbufferStorageMultisample() {}
  }
  WORDS.forEach((word, i) => { WebGL2RenderingContext.prototype[word] = i + 1; });
  class HTMLCanvasElement { constructor() { this.width = 0; this.height = 0; } }
  class ImageBitmap { constructor(w, h) { this.width = w; this.height = h; } }
  class Document { createElement(tag) { return tag === 'canvas' ? new HTMLCanvasElement() : {}; } }
  globalThis.window = globalThis;
  globalThis.document = new Document();
  globalThis.FIRST_CREATE = Document.prototype.createElement;
  globalThis.WebGL2RenderingContext = WebGL2RenderingContext;
  globalThis.Document = Document;
  globalThis.ImageBitmap = ImageBitmap;
  globalThis.EARLY = document.createElement('canvas');
`;

// The library's names, as the stacks of a build that keeps them tell them; and a canvas of no such name.
const LIBRARY = `
  const gl = new WebGL2RenderingContext();
  class CanvasTextSystem { getTexture(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } }
  class FilterSystem { _setupFilterTextures(tex) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); } }
  class GlRenderTargetSystem { push(tex) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); } }
  class StencilMaskPipe { execute(rb, w, h) { gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.STENCIL_INDEX8, w, h); } }
  const text = new CanvasTextSystem(), filters = new FilterSystem(), targets = new GlRenderTargetSystem(), masks = new StencilMaskPipe();
  const plainCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const T = {};
  const bind = (name) => { T[name] = T[name] ?? gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T[name]); return T[name]; };
  const from = (name, source) => { bind(name); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); };
  const laid = (name, w, h, bytes = null, format = gl.RGBA) => { bind(name); gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, format, gl.UNSIGNED_BYTE, bytes); };
  const STEPS = {
    file: () => from('file', new ImageBitmap(64, 32)),
    fileMips: () => { bind('file'); gl.generateMipmap(gl.TEXTURE_2D); },
    words: () => from('words', text.getTexture(256, 64)),
    early: () => { EARLY.width = 16; EARLY.height = 16; from('early', EARLY); },
    plain: () => from('plain', plainCanvas(32, 8)),
    filter: () => { laid('filter', 128, 128); filters._setupFilterTextures(T.filter); },
    target: () => { laid('target', 512, 16); targets.push(T.target); },
    empty: () => laid('empty', 1, 1),
    numbers: () => laid('numbers', 4, 2, new Uint8Array(4 * 2 * ${CHANNELS.length})),
    grey: () => laid('grey', 8, 8, new Uint8Array(8 * 8), gl.R8),
    storage: () => { bind('storage'); gl.texStorage2D(gl.TEXTURE_2D, 3, gl.RGBA, 4, 4); },
    stencil: () => { T.stencil = gl.createRenderbuffer(); masks.execute(T.stencil, 64, 16); },
    samples: () => { T.samples = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, T.samples); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, gl.STENCIL_INDEX8, 8, 8); },
    poolAgain: () => from('filter', text.getTexture(128, 128)),
    dropWords: () => gl.deleteTexture(T.words),
    dropStencil: () => gl.deleteRenderbuffer(T.stencil),
    regrow: () => laid('target', 1024, 16),
  };
  globalThis.step = (name) => { STEPS[name](); const m = window.__pictureMemory; return JSON.stringify({ live: m.liveBytes, all: m.kinds ? m.kinds.all : -1, held: m.held }); };
  globalThis.kinds = () => JSON.stringify(window.__pictureMemory.kinds);
  globalThis.copy = () => { globalThis.COPY = { ...window.__pictureMemory }; };
  globalThis.copied = () => JSON.stringify(globalThis.COPY.kinds);
`;

const RIDE = ['file', 'fileMips', 'words', 'early', 'plain', 'filter', 'target', 'empty', 'numbers', 'grey', 'storage', 'stencil', 'samples'] as const;

function page({ tally = true, kinds = true } = {}) {
  const ctx = createContext({});
  runInContext(PAGE, ctx);
  if (tally) runInContext(TALLY_SCRIPT, ctx);
  if (kinds) runInContext(KIND_SCRIPT, ctx);
  runInContext(LIBRARY, ctx);
  return {
    step: (name: string) => JSON.parse(runInContext(`step(${JSON.stringify(name)})`, ctx) as string) as Told,
    kinds: () => JSON.parse(runInContext('kinds()', ctx) as string) as Sum,
    run: (code: string) => runInContext(code, ctx) as unknown,
  };
}

const px = (w: number, h: number) => w * h * CHANNELS.length;
const third = (bytes: number) => Math.ceil(bytes / 3);

describe('THE SECOND COUNT OF THE PAGE\'S TEXTURES, BY KIND (pipeline/art/dev/page-kinds.mjs)', () => {
  it('closes on the page\'s own count to the byte after every call of a made ride, a drop and a growth among them', () => {
    const p = page();
    const steps = [...RIDE, 'poolAgain', 'dropWords', 'dropStencil', 'regrow'];
    let moved = 0;
    let was = 0;
    for (const name of steps) {
      const told = p.step(name);
      expect(`${name} ${told.all}`).toBe(`${name} ${told.live}`);
      if (told.live !== was) moved++;
      was = told.live;
    }
    expect(moved).toBe(steps.length - 1); // every step but the pool's texture filled again in its own size moves the bytes held
    expect(was).toBeGreaterThan(0);
  });

  it('names each texture by what filled it, by whether the page draws into it and by who made it', () => {
    const p = page();
    for (const name of RIDE) p.step(name);
    const k = kindsOf(p.kinds()) as Summed;
    const file = px(64, 32);
    expect(k.by).toEqual({
      file: { count: 1, bytes: file + third(file) },
      words: { count: 1, bytes: px(256, 64) },
      canvas: { count: 2, bytes: px(16, 16) + px(32, 8) },
      filter: { count: 1, bytes: px(128, 128) },
      target: { count: 1, bytes: px(512, 16) },
      empty: { count: 2, bytes: px(1, 1) + px(4, 4) + px(2, 2) + px(1, 1) },
      numbers: { count: 2, bytes: px(4, 2) + 8 * 8 },
      stencil: { count: 1, bytes: 64 * 16 },
      buffer: { count: 1, bytes: 8 * 8 * 4 },
    });
    expect(k.files).toEqual({ count: 1, bytes: file + third(file) });
    expect(k.made.bytes).toBe(k.all - k.files.bytes);
    expect(k.made.count).toBe(RIDE.length - 2); // every step of the ride makes one but the file and its smaller copies
    const keys = Object.keys(p.kinds().by);
    expect(keys.find((key) => kindOf(key) === 'file')).toContain(' | mips | ');
    expect(keys.find((key) => kindOf(key) === 'words')).toContain('CanvasTextSystem.getTexture');
    expect(keys.find((key) => kindOf(key) === 'filter')).toContain('FilterSystem._setupFilterTextures');
    expect(keys.find((key) => kindOf(key) === 'target')).toContain('GlRenderTargetSystem.push');
    expect(keys.find((key) => kindOf(key) === 'stencil')).toContain('StencilMaskPipe.execute');
    for (const key of keys) expect(key.split(' | ')).toHaveLength(KEY_FIELDS.length);
  });

  it('follows a texture of the library\'s pool: a filter\'s texture filled with a wording is a wording the page once drew into, and a texture given back is gone', () => {
    const p = page();
    for (const name of RIDE) p.step(name);
    p.step('poolAgain');
    let k = kindsOf(p.kinds()) as Summed;
    expect(k.by.filter).toBeUndefined();
    expect(k.by.words).toEqual({ count: 2, bytes: px(256, 64) + px(128, 128) });
    expect(Object.keys(p.kinds().by).filter((key) => kindOf(key) === 'words' && key.includes(' | drawn into | '))).toHaveLength(1);
    p.step('dropWords');
    p.step('dropStencil');
    k = kindsOf(p.kinds()) as Summed;
    expect(k.by.words).toEqual({ count: 1, bytes: px(128, 128) });
    expect(k.by.stencil).toBeUndefined();
    p.step('regrow');
    expect((kindsOf(p.kinds()) as Summed).by.target).toEqual({ count: 1, bytes: px(1024, 16) });
  });

  it('rides on every copy a check takes of the page\'s count by spreading it, as the sum of that moment', () => {
    const p = page();
    p.step('file');
    p.run('copy()');
    p.step('words');
    const then = JSON.parse(p.run('copied()') as string) as Sum;
    expect(then.all).toBe(px(64, 32));
    expect(p.kinds().all).toBe(px(64, 32) + px(256, 64));
    expect(p.run('Object.keys(window.__pictureMemory).includes("kinds")')).toBe(true);
  });

  it('moves nothing of the page\'s own count, and leaves the browser\'s stack depth as it found it', () => {
    const both = page();
    const alone = page({ kinds: false });
    const depth = both.run('Error.stackTraceLimit');
    for (const name of [...RIDE, 'poolAgain', 'dropWords', 'dropStencil', 'regrow']) {
      const a = both.step(name);
      const b = alone.step(name);
      expect(`${name} ${a.live} ${JSON.stringify(a.held)}`).toBe(`${name} ${b.live} ${JSON.stringify(b.held)}`);
      expect(b.all).toBe(-1);
    }
    expect(both.run('Error.stackTraceLimit')).toBe(depth);
    for (const word of ['made', 'released', 'textures', 'buffers', 'peakBytes', 'largestSide']) expect(`${word} ${String(both.run(`window.__pictureMemory.${word}`))}`).toBe(`${word} ${String(alone.run(`window.__pictureMemory.${word}`))}`);
  });

  it('does nothing where the page\'s own count is not there: no word of the page is wrapped', () => {
    const p = page({ tally: false });
    expect(p.run('window.__pictureMemory')).toBeUndefined();
    expect(p.run('Document.prototype.createElement === FIRST_CREATE')).toBe(true);
    expect(page().run('Document.prototype.createElement === FIRST_CREATE')).toBe(false);
  });

  it('says the fill alone where no name is read: a canvas made before the count, a canvas of no text, a buffer of no mask, a texture drawn into by no filter', () => {
    expect(kindOf('canvas | not drawn into | 16x16 | no mips |  | ')).toBe('canvas');
    expect(kindOf('canvas | not drawn into | 16x16 | no mips | a < b.c | ')).toBe('canvas');
    expect(kindOf('canvas | drawn into | 16x16 | no mips | x < CanvasTextSystem.getTexture < y | FilterSystem._setupFilterTextures')).toBe('words');
    expect(kindOf('render buffer | not drawn into | 16x16 | no mips | a < b | ')).toBe('buffer');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | a < b')).toBe('target');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | a < FilterSystem.push')).toBe('filter');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | MyFilterSystem.push')).toBe('target');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | x < FilterSystem.applyFilter < _BlurFilterPass.apply < BlurFilter.apply < FilterSystem.pop')).toBe('blur');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | x < FilterSystem.applyFilter < ColorMatrixFilter.apply < FilterSystem.pop')).toBe('colour');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | x < GlRenderTargetSystem.push < AlphaMaskPipe.execute')).toBe('mask');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | x < FilterSystem.push < AlphaMaskPipe.execute')).toBe('mask');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | a | x < FilterSystem.push < FilterPipe.execute')).toBe('filter');
    expect(kindOf('nothing | drawn into | 16x16 | no mips | BlurFilter.apply | a < b')).toBe('target');
    expect(kindOf('nothing | not drawn into | 16x16 | no mips | FilterSystem.push | ')).toBe('empty');
    expect(kindOf('unfilled | drawn into | 0x0 | no mips |  | FilterSystem.push')).toBe('filter');
    expect(kindOf('picture | not drawn into | 16x16 | mips |  | ')).toBe('file');
    expect(kindOf('other Blob | not drawn into | 16x16 | no mips |  | ')).toBe('other');
    const given = new Set(['file', 'words', 'canvas', 'blur', 'colour', 'mask', 'filter', 'target', 'numbers', 'stencil', 'buffer', 'empty', 'other']);
    expect(new Set(Object.keys(KINDS))).toEqual(given);
    for (const word of Object.values(KINDS)) expect(word.length).toBeGreaterThan(0);
  });

  it('refuses by word a key that is no key, a page that gave no sum and a sum that does not close; and tells a moment in one line', () => {
    expect(() => kindOf('canvas | not drawn into')).toThrow(/holds 6 fields .* this one holds 2/);
    expect(() => kindOf(null as unknown as string)).toThrow(/is a text/);
    expect(() => kindsOf(undefined as unknown as Sum)).toThrow(/gave no sum by kind/);
    expect(() => kindsOf({ all: 1, by: null } as unknown as Sum)).toThrow(/gave no sum by kind/);
    expect(() => kindsOf({ all: 9, by: { 'numbers | not drawn into | 1x1 | no mips | a | ': { count: 1, bytes: 4 } } })).toThrow(/sum to 4 bytes where the page's sum says 9/);
    expect(() => kindsOf({ all: 4, by: { 'numbers | not drawn into | 1x1 | no mips | a | ': { count: 1 } } } as unknown as Sum)).toThrow(/without its count and bytes/);
    const p = page();
    for (const name of ['file', 'words', 'numbers', 'filter']) p.step(name);
    expect(kindsLine(p.kinds())).toBe(`${px(256, 64) + px(4, 2) + px(128, 128)} bytes in 3 of no picture file (filter 1, ${px(128, 128)}; words 1, ${px(256, 64)}; numbers 1, ${px(4, 2)}); ${px(64, 32)} bytes in 1 picture files`);
    expect(kindsLine({ all: 0, by: {} })).toBe('0 bytes in 0 of no picture file (none); 0 bytes in 0 picture files');
  });
});
