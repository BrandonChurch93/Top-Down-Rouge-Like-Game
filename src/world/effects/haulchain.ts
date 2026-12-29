/**
 * THE CHAIN OF THE CENSER HAULED BACK (the Smoke-Chain Bearer's Snag the Chain, Land 8; the keeper's row O2857).
 * game-plan/boss-cards/LA8-dawnreach-terrace.md l.112: "after the Censer Bowl bursts at the lane's end, the chain
 * lies along the lane's middle, a thin dark line from his hand to the censer"; l.106 (the Mark): "the chain lies
 * along its middle as a thin dark line, not the danger colour"; l.115: "the chain never moves sideways"; l.106
 * (the recovery): "the chain taut across the floor".
 *
 * WHAT IT READS of the scene's item (this painter's pick of its words, asked of the scene builder Dec 10, 2026,
 * 5:22 PM MT; the scene lists it): x, y = the censer's ground point; x2, y2 = his ground point, the chain's root.
 * Nothing else: no size, no share, no age and no tick, so it lies where the two stand and never moves of itself.
 * It changes nothing. It needs no picture of a pack: it is paint by code, and lays in every land.
 *
 * THE LOOK (every line of CHAIN a PICK of this painter, a working look; no number of the game): one straight
 * thin line from his point to the censer's, whole from end to end, in the plan's own dark (the dark edge of a
 * body, `edge_dark_rgb`: never a colour of a danger palette), a few of the plan's dark edge broad (`edge_dark_L`,
 * by name). It is laid as a chain lies seen from above: a LINK lying flat (a small hollow ring, longer than
 * broad), then a link on its edge (a bare stretch of the line, hooked into the two holes beside it), turn about.
 * A first form, short solid boxes on an unbroken line, read as a dashed line or a seam (kit/FAULTS.md: one thing
 * reads as another) on the still of Dec 10, 2026, 5:28 PM MT, and was dropped for this one.
 * The links are COUNTED FROM THE CENSER, so that as the censer is hauled in each link keeps its place behind it
 * and the chain grows shorter at his hand: a chain dragged, not a line redrawn. It lies on the ground: the scene
 * lays it under the bodies, over the lane's mark.
 */
import type { WorldSink } from '../../contracts/world';
import { edgeAndShadow } from '../bodies/plan';

/** The scene's kind and look of the item (the kegs' kind, kegs.ts KEG_KIND; a look of its own). */
export const CHAIN_KIND = 'burst';
export const CHAIN_LOOK = 'keg_chain';

export const CHAIN = {
  /** PICK C1 ("a thin dark line"): the breadth of the line (a link on its edge), in the plan's dark edge lines. */
  line: 1.5,
  /** PICK C2 (it reads as a chain, not a crack in the floor): a flat link's breadth and length, in the same. */
  linkWide: 4, linkLong: 6,
  /** PICK C3: the hole of a flat link, as a share of the link (the scene's shape `annulus`, its inner share). */
  hole: 0.5,
  /** PICK C4: from one flat link's middle to the next, in the same: a link, then nearly as much of bare line. */
  linkEvery: 11,
  /** The most flat links laid (a bound of the work, not a look: more than a lane of the game holds). */
  most: 160,
} as const;

/** What the scene hands of the chain (src/contracts/world.ts, WorldItem). */
interface ChainItem { readonly x: number; readonly y: number; readonly x2: number; readonly y2: number; readonly snagWindow?: number | undefined;
  readonly flown?: number | undefined; readonly size?: number; readonly angle?: number }

// The packed shell is 25 pixels from pivot to rim. The lane tracks the
// leading edge, not the pivot. Keep the resting bowl at the wall until
// the returning front has passed through it, then pull it by its near rim.
export function censerCentre(item: ChainItem, returning: boolean) {
  const dx = item.x - item.x2, dy = item.y - item.y2;
  const distance = Math.hypot(dx, dy);
  const travel = returning ? item.flown ?? 0 : 0;
  const scale = Math.min((item.size ?? 0) / 36, .012);
  const radius = Math.min(25 * scale, (distance + travel) / 2);
  const inset = Math.max(-radius, radius - travel);
  const ux = distance ? dx / distance : -Math.cos(item.angle ?? 0);
  const uy = distance ? dy / distance : -Math.sin(item.angle ?? 0);
  return { x: item.x - inset * ux, y: item.y - inset * uy, scale };
}

/** The painter of the look `keg_chain`. */
export function haulChain(): (item: ChainItem, sink: WorldSink) => void {
  return (item, sink): void => {
    if (item.flown !== undefined && item.size !== undefined)
      item = { ...item, ...censerCentre(item, true) };
    const dx = item.x - item.x2, dy = item.y - item.y2;
    const long = Math.hypot(dx, dy);
    if (!(long > 0) || !Number.isFinite(long)) return;
    const e = edgeAndShadow();
    // the plan's dark edge, whole: what lies inside a body's rim and what lies outside it
    const edge = e.darkInsideL + e.darkOutsideL;
    const rot = Math.atan2(dy, dx), ux = dx / long, uy = dy / long;
    const broad = edge * CHAIN.line;
    const step = edge * CHAIN.linkEvery, half = (edge * CHAIN.linkLong) / 2, hook = half * CHAIN.hole;
    /** A stretch of the bare line between two distances from the censer. */
    const bar = (from: number, to: number): void => {
      if (to > from) sink.add('box', item.x - ux * ((from + to) / 2), item.y - uy * ((from + to) / 2), to - from, broad, rot, e.darkRgb, 1);
    };
    // from the censer toward his hand: a link keeps its place behind the censer as it is hauled
    let from = 0;
    for (let i = 0, d = step / 2; i < CHAIN.most && d + half <= long; i++, d += step) {
      // the bare line ends on the rim of the link's hole: the hole stays open
      bar(from, d - hook);
      // A few heavier bronze links distinguish the crossable refill
      // from the identical outgoing tether. Leave the centre hollow.
      if (item.snagWindow !== undefined && i % 4 === 1 && d + 2 * half <= long) {
        const x = item.x - ux * d, y = item.y - uy * d;
        sink.add('annulus', x, y, half * 2, edge * 4, rot, e.darkRgb, 1, .25);
        sink.add('annulus', x, y, half * 1.6, edge * 3.2, rot, 0xffd684, 1, .58);
      }
      sink.add('annulus', item.x - ux * d, item.y - uy * d, half, (edge * CHAIN.linkWide) / 2, rot, e.darkRgb, 1, CHAIN.hole);
      from = d + hook;
    }
    bar(from, long);
  };
}
