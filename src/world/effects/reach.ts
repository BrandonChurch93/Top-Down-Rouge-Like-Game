// A TRIAL FOR ONE SHEET, NOTHING OF IT RULED AND NOTHING OF IT IN A HANDED SHA (the lead's order of Dec 6, 2026,
// 9:28 AM MT: "WHERE THE KNIGHT'S OWN WEAPONS STRIKE ... ONE SHEET before any build, with today beside each:
// (1) Greatsword, the rules' own wedge as a faint fill under the cut while it is live ... (2) Lance, the lane's
// after-light held as long as the thrust was live ... nothing drawn before the blow; (3) Hatchets, the picture
// laid on the hit's far end, and the trail kept inside the hit or thinned"). Laid into the working tree and taken
// out again by assets-src/fx-greatsword/reach_code.py; the build is the tree without it.
//
// Every number here is a share (of an alpha, of a radius, of a kept time) or a colour: no length, angle or time
// of the game. The wedge's radius, its middle and its half angle are the item's own (the rules' sector).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';

/** The switches of the trial; the dev page sets them for a still (dev.ts, `reach`). As they stand here: the whole trial. */
export const REACH_TRIAL: { great: boolean; twin: boolean; strong: boolean; lance: boolean; hatchets: 'today' | 'inside' | 'thin' } = {
  /** The Greatsword's wedge is filled. */
  great: true,
  /** The fill is laid by a twin of the sector that a page lists on the ground (dev.ts), not by the cut's own item, which the scene lists over the bodies. */
  twin: false,
  /** The fill at the stronger of its two picks (`alphaStrong`), the sheet's second strength. */
  strong: false,
  /** The Lance's after-light holds for the time the scene keeps its lane. */
  lance: true,
  /** The hatchet lies on the far end of its capsule; its trail: `inside` the tongue alone, `thin` the sparks weaker and shorter lived. `today`: the build. */
  hatchets: 'inside',
};

/** THE PICKS of the trial, each one line. */
export const REACH = {
  /** The fill's colour: the cut's own pale steel, no red in it (the order: "no red, no rim of an enemy's mark"). */
  colour: 0xe4ecf6,
  /** The fill's opacity where its layers lie over each other: faint. */
  alpha: 0.16,
  /** The sheet's second strength: twice the faint one. */
  alphaStrong: 0.32,
  /** The fill is laid this many times, each a little smaller, so that it has no rim: its edge comes up over `softR` of the radius a layer and `softRad` radians a layer, INSIDE the rules' wedge. */
  layers: 3,
  softR: 0.04,
  softRad: 0.035,
  /** The Lance's after-light is whole up to this share of the kept time, then goes out to its end. */
  heldTo: 0.67,
  /** `thin`: a shed spark's strength and its life, as shares of the build's. */
  thinAlpha: 0.5,
  thinLife: 0.5,
} as const;

/**
 * The rules' own wedge of a Greatsword's cut as a faint fill: the item's sector (x, y, size, angle, arc), whole
 * from its first live tick, going out with the cut's light (`left`: weapons.ts, lightLeft).
 */
export function greatswordReach(left: (item: WorldItem, sink: WorldSink) => number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(item.arc > 0)) return;
    const a = (REACH_TRIAL.strong ? REACH.alphaStrong : REACH.alpha) * left(item, sink);
    if (!(a > 0)) return;
    const each = 1 - Math.pow(1 - (a > 1 ? 1 : a), 1 / REACH.layers);
    const round = item.arc >= Math.PI;
    for (let i = 0; i < REACH.layers; i++) {
      const r = item.size * (1 - REACH.softR * i);
      const half = round ? Math.PI : Math.max(0, item.arc - REACH.softRad * i);
      sink.add('sector', item.x, item.y, r, r, item.angle, REACH.colour, each, half, 0);
    }
  };
}

/** How much of a kept Lance's after-light stands: whole to `heldTo` of the time the scene keeps the lane (`keptUntil` less `endAt`), then out. 1 while it is listed by the rules. */
export function heldLeft(item: WorldItem, sink: Pick<WorldSink, 'now'>): number {
  if (item.endAt === undefined) return 1;
  const kept = (item.keptUntil ?? item.endAt) - item.endAt;
  if (!(kept > 0)) return 0;
  const spent = ((sink.now ?? item.endAt) - item.endAt) / kept;
  if (spent <= REACH.heldTo) return 1;
  return spent >= 1 ? 0 : (1 - spent) / (1 - REACH.heldTo);
}
