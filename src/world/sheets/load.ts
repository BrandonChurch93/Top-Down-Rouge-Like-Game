// The loader: a pack's JSON and its sheets into textures, a frame a texture by its name.
// PixiJS is asked for only here and only inside `loadPack`, when a page with a document calls it: the
// tests and the bots import src/world/ and load no picture and no drawing code (kit/05-ARCHITECTURE.md).
import type { Texture } from 'pixi.js';
import type { PackJson } from './pack';
import packsJson from './packs.json';

export interface LoadedPack {
  readonly json: PackJson;
  /** The frames' textures by name (`<part>/<frame>`). */
  readonly textures: ReadonlyMap<string, Texture>;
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

/**
 * Load `<base><pack>/pack.json` and every sheet it names. A sheet is one texture source, filtered linear,
 * with no mipmaps (PACK.md, The texture: the pack is cut for the sharpest window and the camera never shows a
 * frame under about two thirds of its pixels). A frame is a sub-rect of its sheet with the pack's anchor as
 * its `defaultAnchor`; no trim and no turn is set (the frame as packed is "the whole frame" of the seam).
 * `mipmaps` is for the measure of PACK.md (mipmaps on against off); the game loads without.
 */
export async function loadPack(pack: string, base: string = ASSETS, mipmaps = false): Promise<LoadedPack> {
  if (!canLoad()) throw new Error('loadPack needs a page: under Node no picture is loaded.');
  const dir = `${base}${pack}/`;
  const answer = await fetch(`${dir}pack.json`);
  if (!answer.ok) throw new Error(`The pack ${dir}pack.json did not load (${answer.status}). Run: npm run art`);
  // A site that answers its own page for a path it does not hold gives no JSON: the same fault, said the same way.
  const json = (await answer.json().catch(() => { throw new Error(`The pack ${dir}pack.json did not load (no pack lies there). Run: npm run art`); })) as PackJson;
  const { Assets, Rectangle, Texture: Tex } = await import('pixi.js');
  const urls = json.sheets.map((s) => `${dir}${s.file}`);
  // PixiJS keeps the first `data` it was given for a name: the measure's load with mipmaps goes under a name of its own.
  const names = urls.map((src) => (mipmaps ? `${src}#mipmaps` : src));
  const sheets = await Promise.all(urls.map((src, i) => Assets.load<Texture>({ alias: names[i]!, src, data: { scaleMode: 'linear', autoGenerateMipmaps: mipmaps } })));
  const textures = new Map<string, Texture>();
  for (const [name, f] of Object.entries(json.frames)) {
    const sheet = sheets[f.sheet];
    if (!sheet) throw new Error(`The pack ${pack} names sheet ${f.sheet} for the frame ${name} and holds ${sheets.length}.`);
    textures.set(name, new Tex({ source: sheet.source, frame: new Rectangle(f.x, f.y, f.w, f.h), defaultAnchor: { x: f.ax, y: f.ay }, label: name }));
  }
  let released = false;
  return {
    json,
    textures,
    release() {
      if (released) return;
      released = true;
      for (const t of textures.values()) t.destroy(false);
      textures.clear();
      for (const name of names) void Assets.unload(name);
    },
  };
}
