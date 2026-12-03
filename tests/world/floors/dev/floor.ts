// The dev page of the painted floor: the dev page of a level's scene (src/scenes/level/dev/dev.ts: the same
// canvas, the same real run, the same `window.sceneDev`), and on top of it `window.floorDev` names the
// floor's painter for its pack and enters or leaves the pack. It stands under tests/, not under src/: nothing of
// src/ outside the scene's folder may name the scene's dev page (tests/scenes/level/standins.test.ts), and
// nothing here is in the built site.
import '../../../../src/scenes/level/dev/dev';
import type { WorldPainter } from '../../../../src/contracts/world';
import { ANY, enter, entered, leave, register } from '../../../../src/world/index';
import { LANDS, paintFloors, paintGround } from '../../../../src/world/floors/index';
import { PACK, PART } from '../../../../src/world/floors/layout';

const BASE = `${PART}/base`;
/** The floor with the base's first layer alone: every picture of the base that is not whole (a further layer) is left out. */
const firstLayerAlone: WorldPainter = (item, sink) => paintGround(item, {
  ...sink,
  picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { if (frame !== BASE || alpha >= 1) sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add); },
});

const floorDev = {
  pack: PACK,
  /** The floor on: its pack loaded from `base` (a folder that `npm run art -- --out` wrote). True once it stands. */
  async on(base: string): Promise<boolean> {
    paintFloors();
    return enter(PACK, base);
  },
  /** The floor off: the scene's stand-in ground shows again. */
  off(): void {
    leave(PACK);
  },
  standing(): boolean {
    return entered(PACK);
  },
  /** For the measure of the base's cost (floor-time.mjs): 1 lays the base's first layer alone, 0 the floor as it is. Call it after on(). */
  layers(only: number): void {
    for (const land of LANDS) register('ground', land, ANY, only === 1 ? firstLayerAlone : paintGround);
  },
  /** `n` whole pictures of the scene, one after the other: how long each took, in milliseconds of the page's own clock (a measure, never a rule of the game). */
  time(n: number): number[] {
    const ms: number[] = [];
    for (let i = 0; i < n; i++) {
      const t0 = performance.now();
      window.sceneDev.show(0.5, 'none');
      ms.push(performance.now() - t0);
    }
    return ms;
  },
};

declare global {
  interface Window { floorDev: typeof floorDev }
}
window.floorDev = floorDev;
