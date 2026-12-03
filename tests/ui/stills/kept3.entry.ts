// The page of tests/ui/stills/kept3.mjs: the committed kit in a browser with its own loader (src/ui/paint.ts
// `keptIo`: the bytes of the pictures a ride lets go are kept). Three rides are begun and ended; each time the
// menus come back the clock and the browser's own list of fetched files are read. Not a part of the site.
import { Application, Assets, Sprite, type Texture } from 'pixi.js';
import { addressesOf, COMMITTED, heldIn } from '../../../src/ui/kit-register';
import { committedKit } from '../../../src/ui/paint';

const RIDES = 3;
const fetchedNow = (): number => performance.getEntriesByType('resource').length;

async function run(): Promise<Record<string, unknown>> {
  const kit = committedKit();
  const boot = performance.now();
  await kit.ready;
  const all = addressesOf(COMMITTED);
  const goes = all.filter((address) => !heldIn(COMMITTED, 'run').includes(address));
  const out: Record<string, unknown> = { pictures: all.length, let_go_in_a_ride: goes.length, boot_ms: Math.round(performance.now() - boot), fetched_at_boot: fetchedNow(), faults_at_boot: kit.faults().length };
  const rides: Record<string, number>[] = [];
  for (let ride = 0; ride < RIDES; ride += 1) {
    const before = fetchedNow();
    let from = performance.now();
    await kit.hold!('run');
    const letGo = performance.now() - from;
    const heldInRide = goes.filter((address) => kit.texture(address) !== undefined).length;
    from = performance.now();
    await kit.hold!('menus');
    const back = performance.now() - from;
    rides.push({ let_go_ms: Math.round(letGo), menus_back_ms: Math.round(back), held_of_the_let_go_in_ride: heldInRide, held_after: goes.filter((address) => kit.texture(address) !== undefined).length, fetched_in_this_ride: fetchedNow() - before });
  }
  out.rides = rides;
  out.faults_at_end = kit.faults().length;
  return out;
}

/** Asked by the tool once the rides are counted: it fetches each let-go file again, by the canvas's own loader. */
async function compare(): Promise<Record<string, unknown>> {
  const kit = committedKit();
  const goes = addressesOf(COMMITTED).filter((address) => !heldIn(COMMITTED, 'run').includes(address));
  const out: Record<string, unknown> = {};
  // The pictures made again of the kept bytes beside the canvas's own loader's, pixel for pixel, on a WebGL canvas.
  const app = new Application();
  await app.init({ width: 8, height: 8, preference: 'webgl', antialias: false });
  const pixelsOf = (texture: Texture): Uint8ClampedArray => { const sprite = new Sprite(texture); const got = app.renderer.extract.pixels({ target: sprite, resolution: 1 }).pixels; sprite.destroy(); return got; };
  let same = 0;
  let pixels = 0;
  const differ: string[] = [];
  for (const address of goes) {
    const mine = pixelsOf(kit.texture(address)!);
    const own = pixelsOf(await Assets.load<Texture>(address));
    pixels += mine.length / 4;
    if (mine.length === own.length && mine.every((value, i) => value === own[i])) same += 1; else differ.push(address);
    await Assets.unload(address);
  }
  out.same_pixels_as_the_canvas_loader = same;
  out.pixels_compared = pixels;
  out.differ = differ;
  return out;
}

Object.assign(window, { result: run(), compare });
