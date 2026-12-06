// The dev page of THE FLASH MADE AT THE DRAW (the lead's order of Dec 4, 2026, 4:17 PM MT: "no texture
// memory of its own beyond the page's pool, no pixel differing from today's flash frame by more than 1 of
// 255 on the kinds drawn today, the draw calls and the time at the caps beside today's, on the built page").
// It is the dev page of a level's scene (dev.ts: the same canvas, the same `window.sceneDev`), and on top of
// it `window.flashDev`:
//  - every body's painter of the world is wrapped by the page (through the register of src/world/, nothing
//    of src/world/ is changed): the wrap can strike every body (the item's flash bit, as the scene sets it
//    for a body hit a moment ago), and can lay, in the painter's place, ONE frame of the pack's list on each
//    body, at sizes, mirrors, turns, colours and strengths of the page's own;
//  - the scene's sink can be patched so that a stored flash frame the painter lays (`<part>/flash-<key>`) is
//    made at the draw from the key's own frame (`sink.shapeOf('<part>/<key>', ...)`) where the key is a whole
//    key. This is what the bodies' painters will do themselves; until they do, the patch stands in for them
//    on this page alone. A flash frame of a part of a key (`flash-head-`, `flash-nohead-`) is NOT the shape of
//    the frame of its name (that one holds the outline too) and stays the pack's stored frame, counted;
//  - the graphics calls are counted (draw calls; textures made, filled, thrown away; programs; frame
//    buffers), and the picture is read back from the canvas and held against another, pixel by pixel.
// The page reads no clock: dev/flash-proof.mjs times the draws from outside. Nothing here is in the built
// site; the sizes, turns, colours and strengths below are the page's own, none a number of the game.
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { frameInfo, lookFor, register } from '../../../world/index';
import { FLAG } from '../kinds';
import type { PictureSink } from '../table';
import { PHASE_1_BODIES } from './demo-state';
import './dev';

const FLASH = '/flash-';
/** The two parts of a key whose stored flash frame is no shape of a frame of the pack (see above). */
const PART_LAYERS = ['head-', 'nohead-'] as const;

/** The key's frame a stored flash frame is the shape of, or null where it is none (or no flash frame). */
const keys = new Map<string, string | null>();
function keyOf(frame: string): string | null {
  let key = keys.get(frame);
  if (key !== undefined) return key;
  const at = frame.indexOf(FLASH);
  key = null;
  if (at >= 0) {
    const rest = frame.slice(at + FLASH.length);
    const name = `${frame.slice(0, at)}/${rest}`;
    const f = frameInfo(frame);
    const k = frameInfo(name);
    if (f && k && !PART_LAYERS.some((p) => rest.startsWith(p)) && f.w === k.w && f.h === k.h && f.wL === k.wL && f.hL === k.hL && f.ax === k.ax && f.ay === k.ay) key = name;
  }
  keys.set(frame, key);
  return key;
}

const mode = {
  /** Every body carries the flash bit. */
  strike: false,
  /** A stored flash frame of a whole key is made at the draw. */
  made: false,
  /** In the painter's place, one frame of `pairs` on each body: 'stored' the flash frame, 'made' the key's shape. */
  sheet: '' as '' | 'stored' | 'made',
  /** The first frame of `pairs` the sheet lays. */
  from: 0,
  /**
   * The sheet's frames each in a cell of its own, none over another: what ONE flash frame differs by. Without
   * it the sheet lays a frame on every body where the body stands, shapes over shapes (a harder thing than
   * the order's: what each layer differs by adds up where see-through shapes lie over each other).
   */
  apart: false,
  /** The scene's sink as the scene made it: the page's patch (which counts, and makes) is taken off. For the times of today. */
  bare: false,
};
const laid = { stored: 0, made: 0, keptPart: 0, bodies: 0, sheet: 0 };
let pairs: { flash: string; key: string }[] = [];

/** The ground the crowd stands on, in L: the least and the greatest place of a body the page has seen. */
const ground = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
/** The cells of the sheet laid apart: so many across the crowd's ground, as many down as keep a cell square. */
const CELLS_ACROSS = 12;
/** A frame laid apart fills this share of its cell at the most, by its diagonal, so that no turn takes it out. */
const CELL_FILL = 0.9;
/** The sizes of a frame laid apart, as shares of the largest that fits its cell. */
const FITS = [1, 0.5, 0.73, 0.31];
function cells(): { across: number; down: number; side: number } {
  const side = (ground.x1 - ground.x0) / CELLS_ACROSS;
  return { across: CELLS_ACROSS, down: Math.max(1, Math.floor((ground.y1 - ground.y0) / side)), side };
}

/** The sheet's variants, by the body's place in the list: the page's own. */
const SCALES = [1, 0.5, 1.37, 2.2];
const TURNS = [0, 0.3, -0.7];
const TINTS = [0xffffff, 0xffd24a, 0x2a1c10, 0x9fd8ff, 0xff3020];
const ALPHAS = [1, 0.5, 0.25, 0.8];
const ADD_EVERY = 7;

/** The scene's sinks the page met, each with its own `picture` and the page's. */
const sinks = new Map<object, { own: PictureSink['picture']; patch: PictureSink['picture']; bare: boolean }>();
function meet(sink: WorldSink): void {
  let m = sinks.get(sink);
  if (!m) sinks.set(sink, m = { own: (sink as PictureSink).picture, patch: patchOf(sink as PictureSink), bare: true });
  if (m.bare === mode.bare) return;
  m.bare = mode.bare;
  (sink as { picture: PictureSink['picture'] }).picture = mode.bare ? m.own : m.patch;
}
function patchOf(s: PictureSink): PictureSink['picture'] {
  const stored = s.picture;
  return (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => {
    const key = keyOf(frame);
    if (key !== null && mode.made && s.shapeOf) {
      laid.made++;
      s.shapeOf(key, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
      return;
    }
    if (key !== null) laid.stored++;
    else if (frame.includes(FLASH)) laid.keptPart++;
    stored(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
  };
}

function wrap(painter: WorldPainter): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    meet(sink);
    laid.bodies++;
    if (mode.sheet !== '') {
      if (pairs.length === 0) return;
      const grid = mode.apart ? cells() : null;
      if (grid && laid.sheet >= grid.across * grid.down) return;
      const n = laid.sheet++;
      const p = pairs[(mode.from + n) % pairs.length]!;
      const f = frameInfo(p.key)!;
      const k = grid ? (grid.side * CELL_FILL * FITS[n % FITS.length]!) / Math.hypot(f.wL, f.hL) : SCALES[n % SCALES.length]!;
      const sx = f.wL * k * (n % 2 === 0 ? 1 : -1);
      const sy = f.hL * k;
      const rot = TURNS[n % TURNS.length]!;
      const tint = TINTS[n % TINTS.length]!;
      const alpha = ALPHAS[n % ALPHAS.length]!;
      const add = n % ADD_EVERY === 0;
      const s = sink as PictureSink;
      // Apart: the frame's middle on the middle of its cell. Else where the body stands, by the frame's own anchor.
      const HALF = 0.5;
      const x = grid ? ground.x0 + ((n % grid.across) + HALF) * grid.side : item.x;
      const y = grid ? ground.y0 + (Math.floor(n / grid.across) + HALF) * grid.side : item.y;
      const ax = grid ? HALF : f.ax;
      const ay = grid ? HALF : f.ay;
      // Under the shape, the key's own picture, so that a batch holds pictures and shapes among each other.
      sink.picture(p.key, x, y, sx, sy, rot, 0xffffff, 1, ax, ay);
      if (mode.sheet === 'made' && s.shapeOf) s.shapeOf(p.key, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
      else sink.picture(p.flash, x, y, sx, sy, rot, tint, alpha, ax, ay, add);
      return;
    }
    if (item.x < ground.x0) ground.x0 = item.x;
    if (item.x > ground.x1) ground.x1 = item.x;
    if (item.y < ground.y0) ground.y0 = item.y;
    if (item.y > ground.y1) ground.y1 = item.y;
    if (!mode.strike) { painter(item, sink); return; }
    const it = item as { flags: number };
    const before = it.flags;
    it.flags = before | FLAG.flash;
    painter(item, sink);
    it.flags = before;
  };
}

const calls = { draws: 0, indices: 0, texturesMade: 0, texturesFilled: 0, texturesGone: 0, programs: 0, frameBuffers: 0 };
let hooked = false;
function gl(): WebGL2RenderingContext {
  const c = (document.getElementById('stage') as HTMLCanvasElement).getContext('webgl2');
  if (!c) throw new Error('The flash page found no WebGL 2 context on the stage');
  return c;
}
function hook(): void {
  if (hooked) return;
  hooked = true;
  const g = gl();
  const de = g.drawElements.bind(g);
  g.drawElements = (m, c, t, o) => { calls.draws++; calls.indices += c; de(m, c, t, o); };
  const da = g.drawArrays.bind(g);
  g.drawArrays = (m, f, c) => { calls.draws++; calls.indices += c; da(m, f, c); };
  const dei = g.drawElementsInstanced.bind(g);
  g.drawElementsInstanced = (m, c, t, o, n) => { calls.draws++; calls.indices += c * n; dei(m, c, t, o, n); };
  const dai = g.drawArraysInstanced.bind(g);
  g.drawArraysInstanced = (m, f, c, n) => { calls.draws++; calls.indices += c * n; dai(m, f, c, n); };
  const ct = g.createTexture.bind(g);
  g.createTexture = () => { calls.texturesMade++; return ct(); };
  const dt = g.deleteTexture.bind(g);
  g.deleteTexture = (t) => { calls.texturesGone++; dt(t); };
  for (const name of ['texImage2D', 'texSubImage2D', 'texStorage2D', 'compressedTexImage2D', 'compressedTexSubImage2D', 'texImage3D', 'texStorage3D'] as const) {
    const real = (g[name] as (...a: unknown[]) => void).bind(g);
    (g as unknown as Record<string, unknown>)[name] = (...a: unknown[]) => { calls.texturesFilled++; real(...a); };
  }
  const cp = g.createProgram.bind(g);
  g.createProgram = () => { calls.programs++; return cp(); };
  const cf = g.createFramebuffer.bind(g);
  g.createFramebuffer = () => { calls.frameBuffers++; return cf(); };
}

const held = new Map<string, Uint8Array>();
function zero(): void {
  laid.stored = 0; laid.made = 0; laid.keptPart = 0; laid.bodies = 0; laid.sheet = 0;
  calls.draws = 0; calls.indices = 0;
}

const flashDev = {
  /** The pairs among the frames named (the proof script reads the packs' lists): each stored flash frame of a whole key with the key's own frame, as the packs held have them. */
  pairs(names: readonly string[]): { flashFrames: number; pairs: number; parts: number; other: number; byPart: Record<string, number> } {
    pairs = [];
    let flashFrames = 0, parts = 0, other = 0;
    const byPart: Record<string, number> = {};
    for (const name of [...names].sort()) {
      const at = name.indexOf(FLASH);
      if (at < 0) continue;
      flashFrames++;
      const key = keyOf(name);
      if (key !== null) { pairs.push({ flash: name, key }); byPart[name.slice(0, at)] = (byPart[name.slice(0, at)] ?? 0) + 1; }
      else if (PART_LAYERS.some((p) => name.slice(at + FLASH.length).startsWith(p))) parts++;
      else other++;
    }
    return { flashFrames, pairs: pairs.length, parts, other, byPart };
  },
  /** Wrap the painter of every body of the dev scenes. Once. */
  wrap(): string[] {
    const done: string[] = [];
    for (const spec of PHASE_1_BODIES) {
      const painter = lookFor('enemy', spec.body, spec.form);
      if (!painter) { done.push(`NO PAINTER ${spec.body}/${spec.form}`); continue; }
      register('enemy', spec.body, spec.form, wrap(painter));
      done.push(`${spec.body}/${spec.form}`);
    }
    return done;
  },
  set(strike: boolean, made: boolean, sheet: '' | 'stored' | 'made' = '', from = 0, bare = false, apart = false): void {
    if (bare && made) throw new Error('The flash page cannot make a shape with its patch taken off');
    mode.strike = strike; mode.made = made; mode.sheet = sheet; mode.from = from; mode.bare = bare; mode.apart = apart;
  },
  /** The cells of a sheet laid apart, as the crowd's ground gives them (after a picture of the crowd). */
  cells(): { across: number; down: number; side: number } {
    return cells();
  },
  /** The canvas as it stands, as a PNG data address: asked in the call that drew it. */
  still(name: string, alpha: number): { url: string; facts: Record<string, number> } {
    const facts = flashDev.shot(name, alpha);
    return { url: (document.getElementById('stage') as HTMLCanvasElement).toDataURL('image/png'), facts };
  },
  /** One picture on the canvas in the mode set, read back and held by `name`; what was laid and what the card was asked. */
  shot(name: string, alpha: number): Record<string, number> {
    hook();
    // twice: the first warms the pool, the second is counted
    window.sceneDev.show(alpha, 'none');
    const before = { ...calls };
    zero();
    window.sceneDev.show(alpha, 'none');
    const g = gl();
    const w = g.drawingBufferWidth, h = g.drawingBufferHeight;
    const px = new Uint8Array(w * h * 4);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px);
    held.set(name, px);
    return { ...laid, draws: calls.draws, indices: calls.indices, w, h,
      texturesMade: calls.texturesMade, texturesFilled: calls.texturesFilled, texturesGone: calls.texturesGone, programs: calls.programs, frameBuffers: calls.frameBuffers,
      texturesMadeBefore: before.texturesMade };
  },
  /** Two held pictures against each other: the pixels that differ, the most a channel differs, and how many differ by more than 1. */
  compare(a: string, b: string): { pixels: number; differ: number; most: number; overOne: number } {
    const p = held.get(a), q = held.get(b);
    if (!p || !q || p.length !== q.length) throw new Error(`The flash page holds no two pictures of one size by the names ${a}, ${b}`);
    let differ = 0, most = 0, overOne = 0;
    for (let i = 0; i < p.length; i += 4) {
      const d = Math.max(Math.abs(p[i]! - q[i]!), Math.abs(p[i + 1]! - q[i + 1]!), Math.abs(p[i + 2]! - q[i + 2]!), Math.abs(p[i + 3]! - q[i + 3]!));
      if (d > 0) differ++;
      if (d > 1) overOne++;
      if (d > most) most = d;
    }
    return { pixels: p.length / 4, differ, most, overOne };
  },
  /**
   * One picture of the state in hand in a mode, drawn and put on the canvas, and what it laid: for the times
   * of a real ride (flash-ride.mjs), the same state drawn the stored way and the made way. `made` false and
   * `bare` true is the game as built.
   */
  picture(made: boolean, bare: boolean, alpha: number): { stored: number; made: number; keptPart: number; bodies: number; draws: number } {
    hook();
    flashDev.set(false, made, '', 0, bare);
    zero();
    window.sceneDev.show(alpha, 'none');
    return { stored: laid.stored, made: laid.made, keptPart: laid.keptPart, bodies: laid.bodies, draws: calls.draws };
  },
  /** The calls counted since the page began. */
  calls(): Record<string, number> {
    hook();
    return { ...calls };
  },
};

declare global {
  interface Window { flashDev: typeof flashDev }
}
window.flashDev = flashDev;
