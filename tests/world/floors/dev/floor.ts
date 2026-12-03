// The dev page of the painted floor: the dev page of a level's scene (src/scenes/level/dev/dev.ts: the same
// canvas, the same real run, the same `window.sceneDev`), and on top of it `window.floorDev` names the
// floor's painter for its pack and enters or leaves the pack. It stands under tests/, not under src/: nothing of
// src/ outside the scene's folder may name the scene's dev page (tests/scenes/level/standins.test.ts), and
// nothing here is in the built site.
import '../../../../src/scenes/level/dev/dev';
import { enter, entered, leave } from '../../../../src/world/index';
import { paintFloors } from '../../../../src/world/floors/index';
import { PACK } from '../../../../src/world/floors/layout';

const floorDev = {
  pack: PACK,
  /** The floor on: its pack loaded from `base` (a folder that `npm run pack -- --out` wrote). True once it stands. */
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
};

declare global {
  interface Window { floorDev: typeof floorDev }
}
window.floorDev = floorDev;
