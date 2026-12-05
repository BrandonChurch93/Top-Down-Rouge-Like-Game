// The loader: a pack's JSON and its sheets into textures, a frame a texture by its name.
// PixiJS is asked for only here and only inside `loadPack`, when a page with a document calls it: the
// tests and the bots import src/world/ and load no picture and no drawing code (kit/05-ARCHITECTURE.md).
import type { Texture } from 'pixi.js';
import { overSide } from './pack';
import type { PackJson } from './pack';
import packsJson from './packs.json';

export interface LoadedPack {
  readonly json: PackJson;
  /** The frames' textures by name (`<part>/<frame>`). */
  readonly textures: ReadonlyMap<string, Texture>;
  /** The sheets themselves, in the pack's order: what goes to the card (the door's `sheets`). Empty once released. */
  readonly sheets: readonly Texture[];
  /** Milliseconds are not measured here (no clock in src/): pipeline/art/measure.mjs times a load from outside. */
  release(): void;
}

/** Where the packs lie beside the page: public/assets/ of the repo, assets/ of the built site (Vite's base is './'). */
export const ASSETS = './assets/';

/**
 * The packs that lie in public/assets/, as `npm run art` listed them (packs.json beside this file; the check
 * holds the list to the folder). The app's door asks for a pack of this list alone: a land with no pack costs
 * no request, and no page logs a file that is not there.
 */
export const PACKS: readonly string[] = packsJson.packs;

/** True where a page can load pictures: a document and a fetch. False under Node (tests, bots). */
export function canLoad(): boolean {
  return typeof document !== 'undefined' && typeof fetch === 'function';
}

/** The device's largest picture, once asked: a number, null where it could not be asked, undefined before the asking. */
let side: number | null | undefined;

/**
 * The largest side of a picture this device draws, in pixels: WebGL's MAX_TEXTURE_SIZE, asked once, of a
 * WebGL 2 context of its own on a canvas that is never shown, and that context is let go at once. The plan
 * cuts a sheet to 4096 px a side at most (game-plan/STORES.md l.175) and names WebGL 2 as the base (l.174);
 * WebGL 2 itself promises 2048 and no more, so the device is asked and not trusted. Null where the page gives
 * no such context (and under Node): then no pack is refused here, and the game's own stage says what is wrong.
 */
export function deviceSide(): number | null {
  if (side !== undefined) return side;
  side = null;
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') return side;
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) {
      const most: unknown = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (typeof most === 'number' && most > 0) side = most;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    side = null;
  }
  return side;
}

/**
 * A test's and a dev page's: hold the device to a largest side (the proof that a pack over it is refused on a
 * machine that draws more). `null`: the device is asked again at the next load. No part of the game calls it.
 */
export function holdSide(px: number | null): void {
  side = px === null ? undefined : px;
}

/**
 * What PixiJS is told of a sheet's edges by the word `repeat` of pack.json: `true` repeats along both axes
 * (a tile that joins itself), `'x'` or `'y'` along that one and holds the other at its edge (a run that
 * repeats along its length and is held at its long sides). No word, `false`, or a word this loader does not
 * know: nothing is said, and the sheet is loaded as before.
 */
export function addressOf(repeat: unknown): { addressMode: 'repeat' } | { addressModeU: 'repeat' | 'clamp-to-edge'; addressModeV: 'repeat' | 'clamp-to-edge' } | Record<string, never> {
  if (repeat === true) return { addressMode: 'repeat' };
  if (repeat === 'x') return { addressModeU: 'repeat', addressModeV: 'clamp-to-edge' };
  if (repeat === 'y') return { addressModeU: 'clamp-to-edge', addressModeV: 'repeat' };
  return {};
}

/**
 * Load `<base><pack>/pack.json` and every sheet it names. A sheet is one texture source, filtered linear,
 * with no mipmaps (PACK.md, The texture: the pack is cut for the sharpest window and the camera never shows a
 * frame under about two thirds of its pixels). A frame is a sub-rect of its sheet with the pack's anchor as
 * its `defaultAnchor`; no trim and no turn is set (the frame as packed is "the whole frame" of the seam).
 * `mipmaps` is for the measure of PACK.md (mipmaps on against off); the game loads without.
 * A sheet that pack.json names `repeat` (one tile that joins itself, PACK.md, A part's folder) is given the
 * address mode `repeat`, so that a drawer may lay it as one repeating picture; a sheet named `repeat` "x" or
 * "y" repeats along that axis alone (addressOf); every other sheet is loaded as before.
 * A pack with a sheet over the device's largest picture (deviceSide) is refused by name before a sheet is
 * asked for: a texture over that side is not drawn, or is drawn black, and says nothing; the door keeps the
 * fault and the scene its stand-ins.
 */
export async function loadPack(pack: string, base: string = ASSETS, mipmaps = false): Promise<LoadedPack> {
  if (!canLoad()) throw new Error('loadPack needs a page: under Node no picture is loaded.');
  const dir = `${base}${pack}/`;
  const answer = await fetch(`${dir}pack.json`);
  if (!answer.ok) throw new Error(`The pack ${dir}pack.json did not load (${answer.status}). Run: npm run art`);
  // A site that answers its own page for a path it does not hold gives no JSON: the same fault, said the same way.
  const json = (await answer.json().catch(() => { throw new Error(`The pack ${dir}pack.json did not load (no pack lies there). Run: npm run art`); })) as PackJson;
  const most = deviceSide();
  const over = most === null ? null : overSide(json, most);
  if (over) throw new Error(`The pack ${pack} was not loaded: its sheet ${over.file} is ${over.width} by ${over.height} px, and this device draws no picture over ${most} px a side (WebGL MAX_TEXTURE_SIZE).`);
  const { Assets, Rectangle, Texture: Tex } = await import('pixi.js');
  const urls = json.sheets.map((s) => `${dir}${s.file}`);
  // PixiJS keeps the first `data` it was given for a name: the measure's load with mipmaps goes under a name of its own.
  const names = urls.map((src) => (mipmaps ? `${src}#mipmaps` : src));
  const sheets = await Promise.all(urls.map((src, i) => Assets.load<Texture>({ alias: names[i]!, src, data: { scaleMode: 'linear', autoGenerateMipmaps: mipmaps, ...addressOf(json.sheets[i]!.repeat) } })));
  // A sheet is never let go while its pack stands: the engine lets the card's copy of a picture go when nothing
  // drew it for a minute of the machine's clock and sends it anew at its next use, a picture seconds long in
  // mid play (PACK.md, The lay). A picture of an image answers true whatever `data` asks, so the word is set here,
  // on the source itself; release() below lets the sheet go with its pack.
  for (const s of sheets) s.source.autoGarbageCollect = false;
  const textures = new Map<string, Texture>();
  for (const [name, f] of Object.entries(json.frames)) {
    const sheet = sheets[f.sheet];
    if (!sheet) throw new Error(`The pack ${pack} names sheet ${f.sheet} for the frame ${name} and holds ${sheets.length}.`);
    textures.set(name, new Tex({ source: sheet.source, frame: new Rectangle(f.x, f.y, f.w, f.h), defaultAnchor: { x: f.ax, y: f.ay }, label: name }));
  }
  let released = false;
  const whole = [...sheets];
  return {
    json,
    textures,
    sheets: whole,
    release() {
      if (released) return;
      released = true;
      whole.length = 0;
      for (const t of textures.values()) t.destroy(false);
      textures.clear();
      for (const name of names) void Assets.unload(name);
    },
  };
}
