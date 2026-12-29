// THE ROOTS UNDER THE HORSE AT THE SEAM (the keeper's row O3450; src/contracts/world.ts, WorldItem.roots;
// card game-plan/boss-cards/LA2-blackwood-weald.md l.33: "a visible root follows them", "the second root
// ... loops across the first"). The row is the marks' painter's: on the warning of the seam's look
// (src/sim/boss/breaker-la2.ts, SEAM_KIND), from the first tick its state says 'crossed', the places the
// knight has ridden: one list while the first crossing is ridden, two from the return.
//
// THE SCENE KEEPS THE PLACES ITSELF (the contract: "the rules hold no track of him"). What of the fight is
// read, by name: the grounds the contract's own groundsOf hands, and of a ground its `id`, `kind`, `since`
// and `state`. No rule reads what the scene keeps, and the scene writes nothing of the state.
//
// THE KEEPING, tick by tick (tell): at the first tick a seam is seen in a state of SEAM_STATES a record is
// begun at the knight's place of that tick; a place more is kept when he stands a step (the body's radius,
// `rider_body_radius_L`) or more from the place kept last. At the first tick the state says the return
// the first root is closed with his place of that tick and the second begins there. The record ends with
// the ground: gone at the first tick the fight says it no more, and begun anew for a ground of another
// `since` under the same id. A scene that takes a run up has no record and begins as at a first tick.
//
// THE LISTING, picture by picture (rootsOf): the growing root is the kept places and, last, the knight's
// place as this picture draws him.
//
// PICKS (each the easiest to undo):
//  - a place kept at this very tick is left out of a picture that lies before the tick (alpha under 1):
//    the horse is not drawn on it yet, and the root would run ahead of him and come back. The first place
//    of a root stands from its tick: the contract says the root "the rider's places since" that tick. To
//    undo: the one line of `between` in rootsOf;
//  - a scene that takes the run up after the return says a first root of the one place it begins at and
//    the second from there: it never saw the crossing, and the contract asks two lists after the return.
//    A painter lays nothing for a list of fewer than two. To undo: begin `second` alone in tell;
//  - the lists handed are the scene's own and are written again at the next picture and the next tick, as
//    every list of an item is: a reader reads them and never keeps them. To undo: copy them in rootsOf;
//  - a seam that says 'crossed' again after its return begins anew (no card says it; the states stand "in
//    their order", SEAM_STATES). To undo: the one clause in tell.
import { SEAM_KIND, SEAM_STATES } from '../../sim/boss/breaker-la2';
import { groundsOf } from '../../sim/contract/index';
import type { BossFight, FightGround } from '../../sim/contract/index';

/** The look that carries roots: the seam's alone. */
export const SEAM_LOOK: string = SEAM_KIND;
const CROSSED: string = SEAM_STATES[0];
const RETURNED: string = SEAM_STATES[1];

/** A place of a root, in L of the world. */
export interface RootPlace { x: number; y: number }

/** What the scene keeps of one seam. */
interface Kept {
  /** The ground's own `since`: a ground of another `since` under the same id is another seam. */
  since: number;
  /** Whether the fight said the seam at the tick told last. */
  said: boolean;
  /** The first root's kept places, oldest first. */
  first: RootPlace[];
  /** The second root's kept places; null until the return. */
  second: RootPlace[] | null;
  previous: RootPlace;
  crossing?: RootPlace;
  /** The tick the newest place of the growing root was kept at. */
  keptAt: number;
  /** The growing root as it is handed, and its last place: written again at every picture. */
  grown: RootPlace[];
  tip: RootPlace;
  /** The roots as they are handed. */
  out: RootPlace[][];
}

/** The scene's memory of the knight's places at the seams of a fight (model.ts: tick, fightGround). */
export class SeamRoots {
  private readonly kept = new Map<number, Kept>();

  /** `step`: how far from the place kept last the knight must stand for a place more, in L. */
  constructor(private readonly step: number) {}

  reset(): void {
    this.kept.clear();
  }

  /** Told after the rules of tick `now`, and again when a held world tells the same tick: the knight's place of the tick. */
  tell(fight: BossFight | null, x: number, y: number, now: number): void {
    if (fight === null) {
      if (this.kept.size > 0) this.kept.clear();
      return;
    }
    for (const k of this.kept.values()) k.said = false;
    for (const g of groundsOf(fight)) {
      if (g.kind !== SEAM_KIND || (g.state !== CROSSED && g.state !== RETURNED)) continue;
      let k = this.kept.get(g.id);
      if (k === undefined || k.since !== g.since || (k.second !== null && g.state === CROSSED)) {
        k = { since: g.since, said: true, first: [{ x, y }], second: null, previous: { x, y }, keptAt: now, grown: [], tip: { x, y }, out: [] };
        this.kept.set(g.id, k);
      }
      k.said = true;
      // The horse may ride along the axis before leaving it. A chord
      // between radius-spaced samples cuts that corner and moves the braid.
      const s = g.shape;
      if (!k.second && s.kind === 'capsule' && g.side) {
        const a = k.previous, dx = s.x1 - s.x0, dy = s.y1 - s.y0;
        const before = g.side * (dx * (a.y - s.y0) - dy * (a.x - s.x0));
        const after = g.side * (dx * (y - s.y0) - dy * (x - s.x0));
        if (before <= 0 && after > 0) {
          const t = -before / (after - before);
          const cx = a.x + t * (x - a.x), cy = a.y + t * (y - a.y);
          const along = (cx - s.x0) * dx + (cy - s.y0) * dy;
          if (along >= 0 && along <= dx * dx + dy * dy) k.crossing = { x: cx, y: cy };
        }
        a.x = x;
        a.y = y;
      }
      if (g.state === RETURNED && k.second === null) {
        // The return: the first root is closed with the knight's place of this tick; the second begins there.
        const last = k.first[k.first.length - 1]!;
        if (last.x !== x || last.y !== y) k.first.push({ x, y });
        k.second = [{ x, y }];
        k.keptAt = now;
        continue;
      }
      const grows = k.second ?? k.first;
      const last = grows[grows.length - 1]!;
      if (Math.hypot(x - last.x, y - last.y) >= this.step) {
        grows.push({ x, y });
        k.keptAt = now;
      }
    }
    for (const [id, k] of this.kept) if (!k.said) this.kept.delete(id);
  }

  returnOf(g: FightGround): RootPlace | undefined {
    const k = this.kept.get(g.id);
    return g.state === RETURNED && k?.since === g.since ? k?.crossing : undefined;
  }

  /**
   * The roots of a ground on a picture (WorldItem.roots), or undefined: no seam, no crossing yet, or a seam
   * the scene was not told of. `x`, `y`: the knight's place as this picture draws him; `between`: the picture
   * lies before the tick `now` (alpha under 1).
   */
  rootsOf(g: FightGround, x: number, y: number, between: boolean, now: number): readonly (readonly RootPlace[])[] | undefined {
    if (g.kind !== SEAM_KIND) return undefined;
    const k = this.kept.get(g.id);
    if (k === undefined || k.since !== g.since) return undefined;
    const grows = k.second ?? k.first;
    let n = grows.length;
    if (between && k.keptAt === now && n > 1) n -= 1;
    const grown = k.grown;
    grown.length = 0;
    for (let i = 0; i < n; i++) grown.push(grows[i]!);
    const last = grows[n - 1]!;
    if (last.x !== x || last.y !== y) {
      k.tip.x = x;
      k.tip.y = y;
      grown.push(k.tip);
    }
    k.out.length = 0;
    if (k.second !== null) k.out.push(k.first);
    k.out.push(grown);
    return k.out;
  }
}
