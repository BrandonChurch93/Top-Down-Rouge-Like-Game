// A piece of one drawn thing (the lead's ruling of Dec 6, 2026, 12:29 PM MT, asked by the second boss roles'
// builder with the scene builder): the word `Hazard.pieceOf` of types.ts, its ONE reading and its guard, so
// that the scene, a painter and a maker's test put the same hazards together in the same order.
//
// Pure functions: they read the list and write nothing; no rule reads the machine, and no rule reads the word.
import { hypot } from '../../core/math';
import { wholeOf } from './shapes';
import type { AnyShape, Hazard, HazardShape } from './types';

/** The two ends of a piece's middle line: the first, where the thing comes on to it, and the last. */
export interface PieceEnds { x0: number; y0: number; x1: number; y1: number }

/** How near two ends that meet at a joint lie, as a share of the pieces' own measure: a rounding, never a length a player sees. */
const JOINT_HAIR = Math.sqrt(Number.EPSILON);
/** The phase in which the pieces join (Hazard.pieceOf: from the tick a piece is live its maker may write its shape anew). */
const TOLD: Hazard['phase'] = 'tell';

/**
 * The drawn thing a hazard is a piece of, named by the id of its first piece: what the hazard says
 * (`pieceOf`), and its own id where it says none: a hazard that says none is a thing of one piece, and a
 * first piece that says none reads as one that says its own id.
 */
export function thingOf(hazard: Hazard): number {
  return hazard.pieceOf ?? hazard.id;
}

/**
 * The pieces of one drawn thing among a list's hazards (state.hazards), in the list's order: first piece
 * first, the order laid (addHazard keeps the list in id order). `thing` is thingOf of any piece. The first
 * piece is not among them once it is over and taken out; the rest are the thing still.
 */
export function piecesOf(hazards: readonly Hazard[], thing: number): Hazard[] {
  return hazards.filter((hazard) => thingOf(hazard) === thing);
}

/**
 * The two ends of the middle line of a shape that has two: a capsule's `x0`, `y0` and `x1`, `y1`; a box's
 * middle less and plus its half length (`hx`, `hy`). Null for a circle, a sector and a ring, which have none.
 * The ends are the middle line's: a capsule's round ends reach half its breadth (`r`) past them.
 * Of a shape with a hole (contract 3C, HoledShape): the ends of the WHOLE shape, the hole filled (wholeOf).
 * PICK (game-plan/boss-cards/LA7-gloaming-glade.md l.53, the plan's one hole, a strip cut out of a band:
 * the plan words no drawn thing of pieces that has a hole): a piece's middle line is its whole shape's, and
 * the hole moves no end and no joint. To undo: this one `wholeOf`, and the one in toldShape.
 */
export function pieceEndsOf(shape: HazardShape): PieceEnds | null {
  const whole = wholeOf(shape);
  if (whole.kind === 'capsule') return { x0: whole.x0, y0: whole.y0, x1: whole.x1, y1: whole.y1 };
  if (whole.kind === 'box') return { x0: whole.x - whole.hx, y0: whole.y - whole.hy, x1: whole.x + whole.hx, y1: whole.y + whole.hy };
  return null;
}

/** What a piece prints in its tell: its mark's shape where it carries a mark (H7), else its own shape, the whole of it where it has a hole. */
function toldShape(hazard: Hazard): AnyShape {
  return hazard.mark?.shape ?? wholeOf(hazard.shape);
}

/**
 * The middle line of a thing as its pieces say it: x then y of the first end of the first piece, then of
 * the last end of every piece (each joint once), as the shapes of the pieces handed in stand (piecesOf, in
 * their tell: pieceStrays holds that they join then). Null where there are fewer than two pieces or one of
 * them has no two ends. The raw list: a reader that wants the tips of round ends moves the two outer
 * places out by half the breadth itself (the scene does, src/contracts/world.ts, WorldItem.boltPath).
 */
export function piecePathOf(pieces: readonly Hazard[]): number[] | null {
  const ends = pieces.map((hazard) => pieceEndsOf(toldShape(hazard)));
  const first = ends[0];
  if (first === undefined || first === null || ends.length === [first].length) return null;
  const path = [first.x0, first.y0];
  for (const e of ends) {
    if (e === null) return null;
    path.push(e.x1, e.y1);
  }
  return path;
}

/** The measure of a piece for the hair of a joint: its middle line's length and its half breadth. */
function measureOf(shape: AnyShape, ends: PieceEnds): number {
  return hypot(ends.x1 - ends.x0, ends.y1 - ends.y0) + (shape.kind === 'capsule' ? shape.r : shape.kind === 'box' ? shape.w : 0);
}

/**
 * What a list's hazards break of the sentence at Hazard.pieceOf, one line for each; empty when they break
 * none, and for a list in which no hazard says the word. The bed asks it of the hazards of every ride.
 *  - the word is an id: a whole number, nought or more;
 *  - the first piece is laid first: no piece names a hazard laid after it (an id above its own);
 *  - a thing has one first piece: the hazard a piece names, where it is in the list, says no other thing
 *    (it says none, or its own id);
 *  - the pieces of one thing stand in the list in the order laid (rising ids): first piece first;
 *  - the joints meet in the tell: of two pieces of one thing that were laid one right after the other
 *    (their ids follow), that both have two ends (pieceEndsOf of what each prints: a capsule, a box) and
 *    that are both in their tell, the first end of the later lies on the last end of the earlier, to a
 *    rounding (a hair of the longer piece's length and half breadth).
 * Not asked: that the first piece is still in the list. It may be over before the rest (see piecesOf).
 * Not asked of the joints: a piece that is live (its maker may write its shape anew each tick, the part
 * flown), a piece of another shape, and two pieces with another laid between them (a middle piece over
 * and out before the rest leaves two that do not meet).
 */
/** The id takeId hands out right after an id (state.ts: the ids of one kind rise by one). */
function takenNext(id: number): number {
  return id + [id].length;
}

export function pieceStrays(hazards: readonly Hazard[]): string[] {
  const faults: string[] = [];
  const byId = new Map<number, Hazard>();
  for (const hazard of hazards) byId.set(hazard.id, hazard);
  /** For each thing, its piece last met in the list. */
  const met = new Map<number, Hazard>();
  for (const hazard of hazards) {
    const said = hazard.pieceOf;
    if (said !== undefined) {
      if (!(Number.isInteger(said) && said >= 0)) {
        faults.push(`hazard ${hazard.id} (${hazard.attack}) says it is a piece of ${String(said)}, which is no id`);
        continue;
      }
      if (said > hazard.id) faults.push(`hazard ${hazard.id} (${hazard.attack}) says its first piece is hazard ${said}, laid after it: the first piece is laid first`);
      const first = byId.get(said);
      if (first !== undefined && first !== hazard && thingOf(first) !== first.id) faults.push(`hazard ${hazard.id} (${hazard.attack}) says its first piece is hazard ${first.id}, which says it is a piece of ${String(first.pieceOf)}: a thing has one first piece`);
    }
    const thing = thingOf(hazard);
    const before = met.get(thing);
    if (before !== undefined && before.id > hazard.id) faults.push(`hazard ${hazard.id} (${hazard.attack}) stands in the list after hazard ${before.id} of the same thing (${thing}), which was laid after it: first piece first`);
    if (before !== undefined && takenNext(before.id) === hazard.id && before.phase === TOLD && hazard.phase === TOLD) {
      const a = pieceEndsOf(toldShape(before));
      const b = pieceEndsOf(toldShape(hazard));
      if (a !== null && b !== null) {
        const gap = hypot(b.x0 - a.x1, b.y0 - a.y1);
        const hair = JOINT_HAIR * Math.max(measureOf(toldShape(before), a), measureOf(toldShape(hazard), b));
        if (!(gap <= hair)) faults.push(`hazard ${hazard.id} (${hazard.attack}) begins ${gap} from the last end of hazard ${before.id}, the piece before it of the same thing (${thing}): in their tell the joints meet`);
      }
    }
    met.set(thing, hazard);
  }
  return faults;
}
