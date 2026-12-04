// How high a big painted body is ever drawn above its ground point: ONE number a body, the same for every pose,
// for the scene to lift a health bar above (the lead's order, Dec 3, 2026, 2:35 PM MT: a raised cleaver, club or
// falchion stands above the class's drawn length of game-plan/BALANCE-feel.md l.233 to l.242, and the bar lay on
// it). In L above the item's place, the ground point the painter hangs every key on.
//
// The frames' own reach is read pixel by pixel from the part by src/world/bodies/big/tops.mjs and kept in
// tops.json: `topL` up, `sideL` to the farther side, over every frame (keys, outline pairs, flash shapes, rims).
// PICK (the lead's word of 2:45 PM MT: "the number holds the code's stretch and lean too"): the painter draws a
// key up to the plan's squash limit taller and leans it about the feet up to the plan's tilt limit
// (`enemy_squash_height_share`, `enemy_facing_tilt_deg`: game-plan/ENEMIES-animation.md, section 3, read by
// codeMotionOfBig). A pixel `up` above the feet and `out` to a side, stretched by s and leaned by a, stands
// up * s * cos(a) + out * sin(a) high, which is never more than topL * (1 + squash) + sideL * sin(tilt). That
// bound is the number: no pose of the painter, at any tick, draws a pixel above it.
import topsJson from './tops.json';
import { codeMotionOfBig } from './plan';
import type { PartName } from './plan';

/** What tops.json keeps of a part: the reach of its frames as painted, in pixels of the part and in L. */
export interface PartReach {
  readonly look: string;
  readonly form: string;
  readonly frames: number;
  readonly topPx: number;
  readonly topFrame: string;
  readonly sidePx: number;
  readonly sideFrame: string;
  readonly topL: number;
  readonly sideL: number;
  readonly framesSha256: string;
}
export function partReach(part: PartName): PartReach {
  return topsJson.parts[part];
}

/** The highest a frame reaching `topL` up and `sideL` to a side is drawn, stretched and leaned within the limits. */
export function drawnTopL(topL: number, sideL: number, squashShare: number, tiltRad: number): number {
  return topL * (1 + squashShare) + sideL * Math.sin(tiltRad);
}

/** The one number of a part: its highest drawn top over every frame and every pose, in L above its ground point. */
export function partTopL(part: PartName): number {
  const reach = partReach(part), m = codeMotionOfBig();
  return drawnTopL(reach.topL, reach.sideL, m.squashShare, m.tiltRad);
}
