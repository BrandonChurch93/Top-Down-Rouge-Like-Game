// The dev page of the painted floor: the dev page of a level's scene (src/scenes/level/dev/dev.ts: the same
// canvas, the same real run, the same `window.sceneDev`), and on top of it `window.floorDev` names the
// floor's painter for its pack and enters or leaves the pack. It stands under tests/, not under src/: nothing of
// src/ outside the scene's folder may name the scene's dev page (tests/scenes/level/standins.test.ts), and
// nothing here is in the built site.
import '../../../../src/scenes/level/dev/dev';
import type { WorldPainter } from '../../../../src/contracts/world';
import { ANY, SHARED, enter, entered, leave, register, unregister } from '../../../../src/world/index';
import { installBodies } from '../../../../src/world/bodies/index';
import { LANDS, paintFloors, paintGround } from '../../../../src/world/floors/index';
import { PACK, PART } from '../../../../src/world/floors/layout';

const BASE = `${PART}/base`;
/** The floor with its base alone: every picture that is not the base (the wear, the paving, the stones, the flowers) is left out. */
const baseAlone: WorldPainter = (item, sink) => paintGround(item, {
  ...sink,
  picture: (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add) => { if (frame === BASE) sink.picture(frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add); },
});

const floorDev = {
  pack: PACK,
  /**
   * The floor on: its pack loaded from `base` (a folder that `npm run art -- --out` wrote), and before it the
   * pack every land shares, as the game's `install` loads it (it holds the soft shadow frame the things and
   * the solids stand on). The bodies' painters are named as `install` names them (read, never changed here):
   * without them the pack lays a painted body's bare key, with no outline pair and no contact shadow, and the
   * outline measure would read a body the game never shows. True once the floor's pack stands.
   */
  async on(base: string): Promise<boolean> {
    paintFloors();
    installBodies();
    await enter(SHARED, base);
    return enter(PACK, base);
  },
  /** The floor off: the scene's stand-in ground shows again. */
  off(): void {
    leave(PACK);
  },
  standing(): boolean {
    return entered(PACK);
  },
  /** For the measure of the floor's cost (floor-time.mjs): 1 lays the base alone (no wear, no decal), 0 the floor as it is. Call it after on(). */
  layers(only: number): void {
    for (const land of LANDS) register('ground', land, ANY, only === 1 ? baseAlone : paintGround);
  },
  /**
   * For the outline measure (outline_measure.py): with the pack standing, false takes the ground's painter alone
   * out of the register, so that the scene's stand-in ground shows under the painted bodies and things; true
   * names it again. Call it after on().
   */
  ground(painted: boolean): void {
    for (const land of LANDS) { if (painted) register('ground', land, ANY, paintGround); else unregister('ground', land, ANY); }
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
