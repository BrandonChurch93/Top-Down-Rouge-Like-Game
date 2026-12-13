// WHAT THE PAGE HOLDS ON THE GRAPHICS CARD, BY KIND (row O1169: "which textures by kind" stood UNKNOWN).
// A MEASURE's tool, no clause of the game, and no figure of the game is typed here.
//
// The page's own count (TALLY_SCRIPT of src/app/doorways/picture-memory.mjs, read by the played check
// tests/doorways/picture-memory-check.mjs) tells BYTES and SIZES: what stands over the picture files it can only
// call "the textures the page makes itself". KIND_SCRIPT is a second count beside it, by the same rule of bytes,
// that also keeps for every texture and render buffer
//   WHAT IT WAS LAST FILLED FROM  a picture (the browser's decoded file), a canvas, numbers (a list of bytes the
//                                 code made), or nothing (laid out empty);
//   WHETHER THE PAGE DRAWS INTO IT (it was once hung on a frame buffer);
//   WHO MADE IT                   the names of the functions on the stack where the canvas was made, where the
//                                 empty texture was laid out, and where it was first hung on a frame buffer.
// It hangs its sum on the page's count as `kinds` (a getter), so every copy a check takes of
// `window.__pictureMemory` by spreading it carries the sum of that moment. It is added to a page AFTER
// TALLY_SCRIPT (`context.addInitScript(TALLY_SCRIPT)`, then `context.addInitScript(KIND_SCRIPT)`); where the
// page's count is not there it does nothing.
//
// The names are the library's own only in a build that keeps them (`vite build --minify false`); the fill and
// the drawing-into hold on any build. `kindOf` says so: it names a maker where it can read one, and the fill
// alone where it cannot.
//
// TRUE TO THE PAGE'S COUNT: `kinds.all` is the page's `liveBytes` at every moment, to the byte
// (tests/world/sheets/page-kinds.test.ts holds both scripts on the same made calls).

function kindCount() {
  const P = typeof WebGL2RenderingContext === 'undefined' ? null : WebGL2RenderingContext.prototype;
  if (!P || !window.__pictureMemory) return;
  const live = new Map(); // a texture or a render buffer to { w, h, parts, src, into, who, intoWho }
  const state = new WeakMap();
  const of = (gl) => { let s = state.get(gl); if (!s) { s = { unit: gl.TEXTURE0, bound: new Map(), buffer: null }; state.set(gl, s); } return s; };
  // The bytes of a pixel, as the page's count reckons them.
  const pixel = (gl, f) => {
    switch (f) {
      case gl.R8: case gl.LUMINANCE: case gl.ALPHA: case gl.STENCIL_INDEX8: case gl.RED: return 1;
      case gl.RG8: case gl.RG: case gl.LUMINANCE_ALPHA: case gl.DEPTH_COMPONENT16: case gl.RGB565: case gl.RGBA4: case gl.RGB5_A1: case gl.R16F: return 2;
      case gl.RGBA16F: case gl.RG32F: return 8;
      case gl.RGBA32F: return 16;
      default: return 4;
    }
  };
  // The stack is read deeper than the browser's own ten lines and its depth put back at once.
  const stackOf = () => { const lim = Error.stackTraceLimit; Error.stackTraceLimit = 48; const st = new Error().stack; Error.stackTraceLimit = lim; return st; };
  const OWN = /^(stackOf|kindCount|buffer)$|^(P\.|WebGL2RenderingContext\.|HTMLDocument\.createElement|Document\.createElement|Object\.apply|Proxy|Reflect)/; // the count's own lines on a stack
  const names = (stack) => String(stack).split('\n').slice(1).map((l) => (/^\s*at (?:async )?(?:new )?([^ (]+) \(/.exec(l) ?? [])[1] ?? '?').filter((n) => n !== '?' && !OWN.test(n)).slice(0, 40).join(' < ');
  const canvasWho = new WeakMap();
  if (typeof Document !== 'undefined') {
    const realCreate = Document.prototype.createElement;
    Document.prototype.createElement = function (...a) { const el = realCreate.apply(this, a); try { if (String(a[0]).toLowerCase() === 'canvas') canvasWho.set(el, names(stackOf())); } catch (e) { /* the count never breaks the page */ } return el; };
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    const Real = OffscreenCanvas;
    window.OffscreenCanvas = new Proxy(Real, { construct(t, a) { const c = new t(...a); try { canvasWho.set(c, names(stackOf())); } catch (e) { /* the count never breaks the page */ } return c; } });
  }
  const fillOf = (s) => {
    if (s === null || s === undefined) return 'nothing';
    if (ArrayBuffer.isView(s)) return 'numbers';
    const n = s.constructor?.name ?? typeof s;
    if (n === 'HTMLCanvasElement' || n === 'OffscreenCanvas') return 'canvas';
    if (n === 'ImageBitmap' || n === 'HTMLImageElement' || n === 'HTMLVideoElement' || n === 'VideoFrame' || n === 'ImageData') return 'picture';
    return 'other ' + n;
  };
  const one = (holder) => { let o = live.get(holder); if (!o) { o = { w: 0, h: 0, parts: new Map(), src: 'unfilled', into: false, who: '', intoWho: '' }; live.set(holder, o); } return o; };
  const wrap = (name, before) => {
    const real = P[name];
    if (typeof real !== 'function') return;
    P[name] = function (...a) { try { before(this, a); } catch (e) { /* the count never breaks the page */ } return real.apply(this, a); };
  };
  const face = (gl, target) => (target === gl.TEXTURE_2D || target === gl.TEXTURE_3D || target === gl.TEXTURE_2D_ARRAY ? target : gl.TEXTURE_CUBE_MAP);
  wrap('activeTexture', (gl, [unit]) => { of(gl).unit = unit; });
  wrap('bindTexture', (gl, [target, tex]) => { of(gl).bound.set(of(gl).unit + ':' + target, tex); });
  wrap('deleteTexture', (gl, [tex]) => { if (tex) live.delete(tex); });
  wrap('texImage2D', (gl, a) => {
    const [target, level, internal] = a;
    const tex = of(gl).bound.get(of(gl).unit + ':' + face(gl, target));
    if (!tex) return;
    let w; let h; let s;
    if (a.length >= 9) { w = a[3]; h = a[4]; s = a[8]; } else { s = a[5]; w = s?.videoWidth ?? s?.naturalWidth ?? s?.displayWidth ?? s?.width ?? 0; h = s?.videoHeight ?? s?.naturalHeight ?? s?.displayHeight ?? s?.height ?? 0; }
    const o = one(tex);
    if (level === 0 && target === gl.TEXTURE_2D) {
      o.w = w; o.h = h; o.src = fillOf(s);
      if (o.src === 'canvas') o.who = canvasWho.get(s) ?? '';
      else if (o.src === 'nothing' || o.src === 'numbers') o.who = names(stackOf());
      else o.who = '';
    }
    o.parts.set(target + ':' + level, w * h * pixel(gl, internal));
  });
  wrap('texStorage2D', (gl, [target, levels, internal, w, h]) => {
    const tex = of(gl).bound.get(of(gl).unit + ':' + target);
    if (!tex) return;
    const o = one(tex);
    if (target === gl.TEXTURE_2D) { o.w = w; o.h = h; o.src = 'nothing'; o.who = names(stackOf()); }
    let bytes = 0;
    for (let i = 0, x = w, y = h; i < levels; i++, x = Math.max(1, x >> 1), y = Math.max(1, y >> 1)) bytes += x * y * pixel(gl, internal);
    o.parts.set('storage', bytes * (target === gl.TEXTURE_CUBE_MAP ? 6 : 1));
  });
  wrap('texStorage3D', (gl, [target, levels, internal, w, h, d]) => {
    const tex = of(gl).bound.get(of(gl).unit + ':' + target);
    if (!tex) return;
    const o = one(tex); o.w = w; o.h = h; o.src = 'nothing'; o.who = names(stackOf());
    let bytes = 0;
    for (let i = 0, x = w, y = h; i < levels; i++, x = Math.max(1, x >> 1), y = Math.max(1, y >> 1)) bytes += x * y * d * pixel(gl, internal);
    o.parts.set('storage', bytes);
  });
  wrap('generateMipmap', (gl, [target]) => {
    const tex = of(gl).bound.get(of(gl).unit + ':' + target);
    const o = tex && live.get(tex);
    if (!o) return;
    let top = 0;
    for (const [k, b] of o.parts) if (k.endsWith(':0')) top += b;
    o.parts.set('mips', Math.ceil(top / 3));
  });
  wrap('framebufferTexture2D', (gl, a) => { const tex = a[3]; if (tex) { const o = one(tex); if (!o.into) { o.into = true; o.intoWho = names(stackOf()); } } });
  wrap('bindRenderbuffer', (gl, [, rb]) => { of(gl).buffer = rb; });
  wrap('deleteRenderbuffer', (gl, [rb]) => { if (rb) live.delete(rb); });
  const buffer = (gl, internal, w, h, samples) => {
    const rb = of(gl).buffer;
    if (!rb) return;
    const o = one(rb); o.w = w; o.h = h; o.src = 'render buffer'; o.who = names(stackOf());
    o.parts.set('storage', w * h * pixel(gl, internal) * Math.max(1, samples));
  };
  wrap('renderbufferStorage', (gl, [, internal, w, h]) => buffer(gl, internal, w, h, 1));
  wrap('renderbufferStorageMultisample', (gl, [, samples, internal, w, h]) => buffer(gl, internal, w, h, samples));
  const sum = () => {
    const by = {};
    let all = 0;
    for (const o of live.values()) {
      let bytes = 0; for (const b of o.parts.values()) bytes += b;
      all += bytes;
      const key = [o.src, o.into ? 'drawn into' : 'not drawn into', o.w + 'x' + o.h, o.parts.has('mips') ? 'mips' : 'no mips', o.who, o.intoWho].join(' | ');
      const k = by[key] ?? (by[key] = { count: 0, bytes: 0 });
      k.count += 1; k.bytes += bytes;
    }
    return { all, by };
  };
  Object.defineProperty(window.__pictureMemory, 'kinds', { enumerable: true, configurable: true, get: sum });
}

/** The second count, as a script a page runs before its own (see the head of this file). */
export const KIND_SCRIPT = `(${kindCount.toString()})();`;

/** The fields of a key of `kinds.by`, in their order. */
export const KEY_FIELDS = ['fill', 'into', 'size', 'mips', 'who', 'intoWho'];
const SEP = ' | ';
const INTO = 'drawn into';

// Who draws into a texture, by the library's names on the stack of its first hanging on a frame buffer, the
// nearest first. The library's pool hands a texture on to the next that asks for its size, so the name is of
// the first that drew into it, not of every one since.
const DRAWERS = [
  [/(^|[ .])_?BlurFilter(Pass)?\./, 'blur'],
  [/(^|[ .])ColorMatrixFilter\./, 'colour'],
  [/(^|[ .])AlphaMaskPipe\./, 'mask'],
  [/(^|[ .])FilterSystem\./, 'filter'],
];

/** The kinds `kindOf` knows, each with what it is in plain words. */
export const KINDS = {
  file: 'a picture file, as the browser decoded it',
  words: 'a wording: a canvas the library\'s text drew, laid on the card',
  canvas: 'a canvas laid on the card, its maker not read (a build that keeps no names, or a canvas no text made)',
  blur: 'a texture a blur draws into, pass by pass',
  colour: 'a texture a colour filter draws into',
  mask: 'a texture a soft mask is drawn into',
  filter: 'a texture a filtered thing is first drawn into, or one of a filter read by no nearer name',
  target: 'a texture the page draws into, of no filter and no mask by the names read',
  numbers: 'a texture filled from bytes the code made',
  stencil: 'a render buffer of a mask',
  buffer: 'a render buffer, its maker not read',
  empty: 'a texture laid out and never drawn into',
  other: 'none of these',
};

/**
 * The kind of one key of `kinds.by`: by its fill and whether it is drawn into, and by the names on its stacks
 * where the build kept them. A key that is no text of the six fields is a throw.
 */
export function kindOf(key) {
  if (typeof key !== 'string') throw new Error(`A key of the kinds is a text, not ${typeof key}.`);
  const parts = key.split(SEP);
  if (parts.length !== KEY_FIELDS.length) throw new Error(`A key of the kinds holds ${KEY_FIELDS.length} fields (${KEY_FIELDS.join(', ')}); this one holds ${parts.length}: ${key.slice(0, 120)}`);
  const [fill, into, , , who, intoWho] = parts;
  if (fill === 'picture') return 'file';
  if (fill === 'canvas') return /(^|[ .])CanvasText/.test(who) ? 'words' : 'canvas';
  if (fill === 'numbers') return 'numbers';
  if (fill === 'render buffer') return /Stencil/.test(who) ? 'stencil' : 'buffer';
  if (fill === 'nothing' || fill === 'unfilled') {
    if (into !== INTO) return 'empty';
    for (const [name, kind] of DRAWERS) if (name.test(intoWho)) return kind;
    return 'target';
  }
  return 'other';
}

/**
 * The sum of one moment by kind: `kinds` as the page gave it ({ all, by }). Gives `all` (every byte held),
 * `files` and `made` (what is of a picture file and what is not: { count, bytes }) and `by`, each kind to its
 * count and bytes. The parts are checked against `all`: a sum that does not close is a throw, not a table.
 */
export function kindsOf(kinds) {
  if (kinds === null || typeof kinds !== 'object' || !Number.isFinite(kinds.all) || kinds.by === null || typeof kinds.by !== 'object') throw new Error('The page gave no sum by kind (`kinds`: { all, by }): was KIND_SCRIPT added after the page\'s own count?');
  const by = {};
  const files = { count: 0, bytes: 0 };
  const made = { count: 0, bytes: 0 };
  for (const [key, one] of Object.entries(kinds.by)) {
    if (!Number.isFinite(one?.count) || !Number.isFinite(one?.bytes)) throw new Error(`A kind without its count and bytes: ${key.slice(0, 120)}`);
    const kind = kindOf(key);
    const k = by[kind] ?? (by[kind] = { count: 0, bytes: 0 });
    k.count += one.count; k.bytes += one.bytes;
    const side = kind === 'file' ? files : made;
    side.count += one.count; side.bytes += one.bytes;
  }
  if (files.bytes + made.bytes !== kinds.all) throw new Error(`The kinds sum to ${files.bytes + made.bytes} bytes where the page's sum says ${kinds.all}: the count is broken.`);
  return { all: kinds.all, files, made, by };
}

/** One line of a moment for a reader: the made bytes, then each kind that is no file, heaviest first. */
export function kindsLine(kinds) {
  const k = kindsOf(kinds);
  const rest = Object.entries(k.by).filter(([kind]) => kind !== 'file').sort((a, b) => b[1].bytes - a[1].bytes || (a[0] < b[0] ? -1 : 1));
  return `${k.made.bytes} bytes in ${k.made.count} of no picture file (${rest.map(([kind, one]) => `${kind} ${one.count}, ${one.bytes}`).join('; ') || 'none'}); ${k.files.bytes} bytes in ${k.files.count} picture files`;
}
