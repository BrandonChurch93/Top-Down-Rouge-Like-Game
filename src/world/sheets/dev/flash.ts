// THE MEASURE OF A FLASH MADE BY THE RENDERER (the lead's order of Dec 4, 2026, 9:21 AM MT; the manager's
// BUILD-55 point 8a): no code of the game. Laid over the level page (level.ts), it changes what the scene drew
// between the scene's draw and the render: every picture that is a packed `flash-<key>` frame is given the
// KEY's own frame, drawn by a batcher of this page whose shader keeps the key's alpha and whitens its colour
// (`outColor = vec4(outColor.a)`, then the engine's own `* vColor`: the tint and the alpha the painter asked
// stay). So the hit's white shape, the tint under `reduced` and the elite's rim rings are all made from the
// key, and the pack could hold no flash frame.
// TWO WAYS are measured. Way 1, a batcher of its own (`white`): each whitened picture ends the batch before it
// and the one after it, so a struck body costs two draw calls more. Way 2, one word more in the engine's own
// batch shader: the whitened picture says 2 where a picture says 0 or 1 for "round to whole pixels" (the game
// rounds none), and the shader whitens where the word is 2; nothing ends a batch.
// What it reaches into: PixiJS 8.23.0 gives a Sprite no public word for its batcher; the page sets
// `batcherName` on the sprite's own batchable (`_gpuData`), an inner name of the engine. Read by name here
// alone; a build of the game would need the scene's own way (see the report).
// The page reads no clock: the driver times its calls from outside (pipeline/art/flash-measure.mjs).
import { Container, DefaultBatcher, ExtensionType, Graphics, Shader, Sprite, compileHighShaderGlProgram, colorBitGl, extensions, generateTextureBatchBitGl, getBatchSamplersUniformGroup, roundPixelsBitGl } from 'pixi.js';
import type { Texture, WebGLRenderer } from 'pixi.js';
import type { WorldItem, WorldPainter, WorldSink } from '../../../contracts/world';
import { FLAG, frame, lookFor, register } from '../../index';

const NAME = 'white';
/** The engine's batch shader with one line more: the picture's colour is its alpha (a white shape, premultiplied). */
const whiteBit = { name: 'white-shape-bit', fragment: { main: /* glsl */ 'outColor = vec4(outColor.a);' } };
let shader: Shader | null = null;
// the engine types a batcher's name as the one word 'default': the class is taken by its shape alone
const Base = DefaultBatcher as unknown as new (options: { maxTextures: number }) => { name: string; shader: Shader };
class WhiteBatcher extends Base {
  static extension = { type: [ExtensionType.Batcher], name: NAME };
  constructor(options: { maxTextures: number }) {
    super(options);
    this.name = NAME;
    const max = options.maxTextures;
    shader ??= new Shader({
      glProgram: compileHighShaderGlProgram({ name: 'batch-white', bits: [colorBitGl, generateTextureBatchBitGl(max), whiteBit, roundPixelsBitGl] }),
      resources: { batchSamplers: getBatchSamplersUniformGroup(max) },
    });
    this.shader = shader;
  }
}
extensions.add(WhiteBatcher);

/** Way 2: the engine's batch shader with a word more, read from the vertex's `round` number (2: whiten). */
const WORD = 2;
const wordBit = {
  name: 'white-word-bit',
  vertex: { header: 'out float vWhite;', main: 'vWhite = step(1.5, aTextureIdAndRound.x);' },
  fragment: { header: 'in float vWhite;', main: 'if (vWhite > 0.5) outColor = vec4(outColor.a);' },
};
let wordShader: Shader | null = null;
type Batchers = Record<string, Record<string, { shader: Shader } | undefined> | undefined>;
const kept = new Map<object, Shader>();
/** Every default batcher the renderer holds draws with the shader of way 2 (`on`), or with its own again. */
function wordShaders(r: WebGLRenderer, on: boolean): void {
  const sets = (r.renderPipes.batch as unknown as { _batchersByInstructionSet: Batchers })._batchersByInstructionSet;
  for (const set of Object.values(sets)) {
    const b = set?.default;
    if (!b) continue;
    if (on) {
      if (!kept.has(b)) kept.set(b, b.shader);
      wordShader ??= new Shader({
        glProgram: compileHighShaderGlProgram({ name: 'batch-word', bits: [colorBitGl, generateTextureBatchBitGl(r.limits.maxBatchableTextures), wordBit, roundPixelsBitGl] }),
        resources: { batchSamplers: getBatchSamplersUniformGroup(r.limits.maxBatchableTextures) },
      });
      b.shader = wordShader;
    } else if (kept.has(b)) b.shader = kept.get(b)!;
  }
}

type Inner = { batcherName: string; roundPixels: number };
const inner = (s: Sprite, r: WebGLRenderer): Inner | undefined => (s as unknown as { _gpuData: Record<number, Inner | undefined> })._gpuData[r.uid];

/** The packed flash frames' textures and the key each is of (the driver hands the names of the pack). */
const keyOf = new Map<Texture, Texture>();
/** 0: the packed frame, as the game draws today; 1: a batcher of its own; 2: a word more in the engine's batch shader. */
let made = 0, forced = false;
let whitened: Sprite[] = [];
let renderer: WebGLRenderer | null = null;
const last = { flashSprites: 0, swapped: 0, flagged: 0, bodies: 0, flashed: 0, none: [] as string[] };
/** While a picture is counted (`show`), not while it is timed (`draw`): which watched body was laid a flash picture over its key. */
let probing = false;

function walk(c: Container, out: Sprite[]): void {
  for (const child of c.children) {
    if (!child.visible) continue;
    if (child instanceof Sprite) out.push(child);
    else walk(child, out);
  }
}

function between(top: Container, r: WebGLRenderer): void {
  renderer = r;
  // the sprites whitened at the picture before are the default batcher's again (the scene's pool hands them on)
  for (const s of whitened) { const g = inner(s, r); if (g) { g.batcherName = 'default'; g.roundPixels = 0; } }
  wordShaders(r, made === WORD);
  const changed = whitened.length > 0;
  whitened = [];
  const all: Sprite[] = [];
  walk(top, all);
  const flashes = all.filter((s) => keyOf.has(s.texture));
  last.flashSprites = flashes.length;
  last.swapped = 0;
  if (made !== 0) {
    for (const s of flashes) {
      s.texture = keyOf.get(s.texture)!;
      // a sprite never rendered has no batchable yet: one render makes it, and the picture is drawn again
      let g = inner(s, r);
      if (!g) { r.render(top); g = inner(s, r); }
      if (!g) continue;
      if (made === WORD) g.roundPixels = WORD; else g.batcherName = NAME;
      whitened.push(s);
      last.swapped++;
    }
  }
  if (changed || whitened.length > 0) for (const s of [...whitened, ...all.slice(0, 1)]) { const group = s.parentRenderGroup; if (group) group.structureDidChange = true; }
}

/** Every body of the looks watched is handed on as struck at this tick: a whole pack struck on one tick. */
function striking(painter: WorldPainter): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    last.bodies++;
    if ((item.flags & FLAG.flash) !== 0) last.flagged++;
    let to = sink, laid: string[] | null = null;
    if (probing) {
      const names: string[] = [];
      laid = names;
      to = new Proxy(sink, {
        get(target, prop) {
          if (prop === 'picture') return (name: string, ...rest: unknown[]) => { names.push(name); (target.picture as (...a: unknown[]) => void)(name, ...rest); };
          const v = Reflect.get(target, prop) as unknown;
          return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
        },
      });
    }
    if (!forced) painter(item, to);
    else {
      const struck = Object.create(item) as WorldItem & { flags: number; hitAt: number | undefined };
      struck.flags = item.flags | FLAG.flash;
      struck.hitAt = sink.now;
      painter(struck, to);
    }
    if (laid) {
      // the hit's flash is the last picture laid for a body (an elite's ring of flash frames lies under its key)
      if (/\/flash-/.test(laid[laid.length - 1] ?? '')) last.flashed++;
      else { const why = `${item.look}:${item.form} (${laid.length ? (laid[laid.length - 1] ?? '').split('/').pop() : 'nothing laid'})`; if (!last.none.includes(why)) last.none.push(why); }
    }
  };
}

/** gl.drawElements and gl.drawArrays counted from now on (the page's own count of draw calls). */
let calls = 0, counting = false;
function countCalls(): void {
  if (counting || !renderer) return;
  counting = true;
  const gl = renderer.gl as WebGL2RenderingContext;
  for (const fn of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'] as const) {
    const was = gl[fn].bind(gl) as (...a: unknown[]) => void;
    (gl as unknown as Record<string, unknown>)[fn] = (...a: unknown[]) => { calls++; was(...a); };
  }
}

const sheetsFlash = {
  /** The pack's frame names: each `flash-<key>` is paired with `<key>`. How many pairs stand. */
  pair(names: readonly string[]): number {
    keyOf.clear();
    for (const n of names) {
      const at = n.indexOf('/flash-');
      if (at < 0) continue;
      const f = frame(n), k = frame(`${n.slice(0, at)}/${n.slice(at + '/flash-'.length)}`);
      if (f && k) keyOf.set(f, k);
    }
    window.sheetsLevel.between = between;
    return keyOf.size;
  },
  /** Stand before the painters of these (look, form) lines; which stood. */
  watch(lines: readonly (readonly [string, string])[]): string[] {
    const got: string[] = [];
    for (const [look, form] of lines) {
      const p = lookFor('enemy', look, form);
      if (!p) continue;
      register('enemy', look, form, striking(p));
      got.push(`${look}:${form}`);
    }
    return got;
  },
  /** `m`: 0 the packed frame, as the game draws today; 1 and 2 the flash from the key by the renderer, way 1 and way 2. `f`: every watched body struck. */
  mode(m: number, f: boolean): void { made = m; forced = f; },
  /** One picture; what was counted for it. */
  show(alpha: number): { flashSprites: number; swapped: number; flagged: number; bodies: number; flashed: number; none: string[]; calls: number; parts: number; pictures: number } {
    const c = window.sheetsLevel.show(alpha);
    countCalls();
    calls = 0;
    last.flagged = 0; last.bodies = 0; last.flashed = 0; last.none = [];
    probing = true;
    const d = window.sheetsLevel.show(alpha);
    probing = false;
    return { ...last, none: [...last.none], calls, parts: d.parts, pictures: c.pictures };
  },
  /** `n` pictures of the tick, one after the other (the driver times the call). */
  draw(n: number, alpha: number): number {
    for (let i = 0; i < n; i++) window.sheetsLevel.show(alpha);
    return n;
  },
  png(alpha: number): string { window.sheetsLevel.show(alpha); return window.sheetsLevel.png(alpha); },
  /**
   * One frame alone on the canvas, over a ground of `bg`: the packed flash frame by the engine's own batcher,
   * then the key by the white batcher, at the same place, size, mirror, tint and alpha; the pixels of the canvas
   * read back both times. How many pixels differ, the most a channel differs by, and how many pixels the shape
   * changed at all (so that two empty pictures are not called equal).
   */
  equal(flashName: string, keyName: string, x: number, y: number, scale: number, mirror: boolean, tint: number, alpha: number, bg: number): { w: number; h: number; differ: number; most: number; differ2: number; most2: number; drawn: number } | null {
    const r = renderer, f = frame(flashName), k = frame(keyName);
    if (!r || !f || !k) return null;
    const gl = r.gl as WebGL2RenderingContext;
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const shot = (tex: Texture, way: number): Uint8Array => {
      const box = new Container();
      box.addChild(new Graphics().rect(0, 0, w, h).fill(bg));
      const s = new Sprite(tex);
      s.anchor.set(0.5, 1);
      s.position.set(x, y);
      s.scale.set(mirror ? -scale : scale, scale);
      s.tint = tint; s.alpha = alpha;
      box.addChild(s);
      if (way !== 0) {
        r.render(box);
        const g = inner(s, r);
        if (g) { if (way === WORD) g.roundPixels = WORD; else g.batcherName = NAME; }
        const group = s.parentRenderGroup;
        if (group) group.structureDidChange = true;
        if (way === WORD) { r.render(box); wordShaders(r, true); }
      }
      r.render(box);
      gl.finish();
      const px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      wordShaders(r, false);
      box.destroy({ children: true });
      return px;
    };
    const a = shot(f, 0), b = shot(k, 1), c = shot(k, WORD);
    const R = (bg >> 16) & 255, G = (bg >> 8) & 255, B = bg & 255;
    const against = (o: Uint8Array): [number, number] => {
      let differ = 0, most = 0;
      for (let i = 0; i < a.length; i += 4) {
        const d = Math.max(Math.abs(a[i]! - o[i]!), Math.abs(a[i + 1]! - o[i + 1]!), Math.abs(a[i + 2]! - o[i + 2]!), Math.abs(a[i + 3]! - o[i + 3]!));
        if (d > 0) { differ++; if (d > most) most = d; }
      }
      return [differ, most];
    };
    let drawn = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i] !== R || a[i + 1] !== G || a[i + 2] !== B) drawn++;
    const [differ, most] = against(b), [differ2, most2] = against(c);
    return { w, h, differ, most, differ2, most2, drawn };
  },
};
declare global { interface Window { sheetsFlash: typeof sheetsFlash } }
window.sheetsFlash = sheetsFlash;
