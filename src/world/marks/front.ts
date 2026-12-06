// THE LIVE FRONT OF A KEPT MARK (the contract's words `cone.front` and `ring.front`: src/sim/contract/types.ts,
// DANGER_MARK_KINDS: "a footprint that stays marked whole to its last live tick while the front that hurts
// travels inside it ... So a band that moves in or out, a wedge that crosses, and the whole footprint itself
// are fronts"; src/contracts/world.ts, WorldItem.part: on a LIVE item of `cone.front` its `angle`, `arc`,
// `inner` and `outer`, of `ring.front` its `inner` and `outer`, in L from the item's `x`, `y`).
// ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a live cone or ring whose word's front is a band
// (src/sim/contract/marks.ts, markFrontOf), and where it says no (or where it is taken out) the mark is laid
// whole as its family's, as before: a cone with its crescent at its stopping place, a ring filled.
//
// WHO WRITES THE WORDS (READ, src/sim/contract/types.ts l.1129 to l.1130): the lords' rules of the Baron, the
// Sovereign, the Monarch and the Queen. THE PART is the scene's to hand on (the scene's wiring is not under
// this file's first sha: a dev lay hands it by hand until the lead has looked at its sheet).
//
// THE LOOK, under the lead's bound of Dec 6, 2026, 10:16 AM MT on a mark kept whole ("THE PART THAT HURTS NOW
// is the strongest thing in the mark ... in the strike the live part wears the live look a lane has when it
// strikes (its fill and its pale line)"). The mark's own painter lays the whole footprint's wash and its two
// edges; this lays, after the wash and before the edges:
//   - THE CORE at its whole strength ONCE on every place of the front's own shape GROWN as every mark is
//     (game-plan/GAME-PLAN-settings.md l.132: "painted as the card's shape grown outward by
//     `mark_paint_outset_L` on every side, as a true offset with round corners"; l.133: a hit lands only with
//     the rider's pivot inside the painted edge; game-plan/ENEMIES-lords.md l.28: "Mark the world-space
//     footprint that the active area will traverse, painted grown outward ... on every side"). The front lies
//     inside the mark, so its growth lies inside the mark's own. PICK (no line says how the ground of a
//     travelling front is painted): as a live mark of the front's own shape is filled, by the mark's own
//     pieces (shapes.ts, fill): a hole and a safe wedge of it that the growth closes are painted closed.
//     A front drawn at the rules' own size would hurt a rider whose pivot stands outside it by the rider's
//     own hurt radius.
//   - THE PALE LINE of a live mark, inward from that grown outline (shapes.ts, stroke): where the front's
//     side is the mark's own the two lines are one.
//   - NO dark line (sweep.ts, THE BOUND: a live lane's dark edge lies outside its footprint, and here that
//     is the mark's own wash), and NOT the mark's own front of the tell (a cone's crescent, which a live
//     cone keeps at its stopping place): one front. PICK.
// What of the mark is shown SPENT behind the front (game-plan/ENEMIES-lords.md l.567, G1: "Spent ground
// disappears behind the edge") is NOT BUILT: the whole mark stands to its last live tick, as the contract
// says it.
// It makes no shape of its own beyond what a mark of the front's shape makes. It reads no clock. It never
// throws: a part that cannot be read, or that strays outside the mark, is no front.
import { fill, stroke, type Bands, type Card, type Lay } from './shapes';

/**
 * How near a side or a radius of a front is the mark's own (radians, L): a maker's sums are rounded, and a
 * front that stands so little past the mark is on it. Not a number of the game.
 */
const NEAR = 1e-3;
const TURN = Math.PI * 2;

/** A front as its item hands it: its two radii in L; its middle way and its half angle, or null each where none is handed. */
export interface FrontPart { readonly inner: number; readonly outer: number; readonly angle: number | null; readonly arc: number | null }

/** What an item hands as the front that hurts, or null where it hands none that can be read. */
export function frontPart(it: unknown): FrontPart | null {
  const part = (it as { part?: unknown } | null)?.part;
  if (typeof part !== 'object' || part === null) return null;
  const { inner, outer, angle, arc } = part as { inner?: unknown; outer?: unknown; angle?: unknown; arc?: unknown };
  if (typeof inner !== 'number' || typeof outer !== 'number' || !Number.isFinite(inner) || !Number.isFinite(outer)) return null;
  if (!(inner > -NEAR) || !(outer > inner)) return null;
  const turned = typeof angle === 'number' && typeof arc === 'number' && Number.isFinite(angle) && Number.isFinite(arc) && arc > 0;
  return { inner: inner > 0 ? inner : 0, outer, angle: turned ? angle : null, arc: turned ? arc : null };
}

/**
 * The front's own shape as a card of the mark's form about the mark's place, or null where the mark can hold
 * none: a lane; a front that reaches past the mark's rim, into its hole or past a side of it; a cone's front
 * with no angle. A ring with a gap (a wedge that says `ring`) whose front says no angle has the ring's own.
 * A radius or a side within a hair of the mark's is the mark's.
 */
export function frontCard(card: Card, part: FrontPart): Card | null {
  if (card.kind === 'lane') return null;
  const { x, y, r } = card;
  const hole = card.hole > 0 ? card.hole : 0;
  if (!(r > 0) || !Number.isFinite(x + y + r + hole)) return null;
  if (part.outer > r + NEAR || part.inner < hole - NEAR) return null;
  const outer = Math.min(part.outer, r);
  const inner = Math.max(part.inner, hole);
  if (!(outer > inner)) return null;
  if (card.kind === 'round') return { kind: 'round', x, y, r: outer, hole: inner };
  if (!(card.half > 0) || !Number.isFinite(card.dir + card.half)) return null;
  const ring = card.ring === true ? { ring: true } : {};
  if (part.angle === null || part.arc === null) return card.ring === true ? { kind: 'wedge', x, y, r: outer, hole: inner, dir: card.dir, half: card.half, ...ring } : null;
  let off = part.angle - card.dir;
  off -= Math.round(off / TURN) * TURN;
  if (Math.abs(off) + part.arc > card.half + NEAR) return null;
  // The whole angle of the mark: its own two sides, to the last place.
  const whole = Math.abs(off) <= NEAR && part.arc >= card.half - NEAR;
  return { kind: 'wedge', x, y, r: outer, hole: inner, dir: whole ? card.dir : part.angle, half: whole ? card.half : Math.min(part.arc, card.half), ...ring };
}

/**
 * THE STRIKE OF A KEPT MARK (the head of this file): the core once on the front's shape grown by `under`, and
 * over it the pale line of the breadth `line` inward from the outline grown by `edge` (the place a mark's own
 * pale edge runs at). `bands`: how a cone's pieces are laid through a sink that cuts them (paint.ts, cutBands).
 */
export function frontStrike(front: Card, core: Lay, pale: Lay, under: number, edge: number, line: number, bands: Bands | null): void {
  fill(core, front, under, bands);
  if (line > 0) stroke(pale, front, edge, line);
}
