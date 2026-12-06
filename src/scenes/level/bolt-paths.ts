// The line of a bolt the rules lay as several pieces, as the scene keeps it (the lead's rulings of Dec 6,
// 2026, 12:29 PM MT, point 3, and 1:00 PM MT, point 5; src/contracts/world.ts, WorldItem.boltPath: "The
// scene keeps it from the tell (the first piece may be over and out of the state before the rest) and moves
// its two outer places out by the half breadth along the outer pieces' own ways, to the mouth and to the
// tip").
// The rules hold the pieces, each a hazard of its own that names the first (src/sim/contract/types.ts,
// Hazard.pieceOf), and their joints meet only while they are told: from the tick a piece is live its maker
// writes its shape anew, and a piece the bolt is past is gone. So the whole line can be read on the ticks of
// the tell alone, and the scene keeps it for the flight.
// The ONE reading of the word is the contract's (src/sim/contract/pieces.ts: thingOf, piecesOf, piecePathOf);
// nothing of a hazard's bag is read here.
// Everything here moves in ticks of the rules: the same run gives the same list at any picture rate.
import { piecePathOf, piecesOf, thingOf } from '../../sim/contract/index';
import type { Hazard, State } from '../../sim/contract/index';
import { isShot } from './footprint';

/** What the scene holds of one bolt of several pieces. */
export interface BoltPath {
  /**
   * Its middle line, x then y in L: the bow's mouth, each joint once, the far tip. The scene's own array,
   * the same one for as long as the thing stands.
   */
  readonly path: number[];
  /** The mouth as a place: the list's first. */
  readonly mouth: { x: number; y: number };
  /** The ids of its pieces, first piece first, as they stood when the line was read. */
  readonly ids: number[];
  /** The last tick a piece of it was in the state. */
  seenAt: number;
}

/** Where the x and the y of a place stand in the list, and how many numbers a place is. */
const X = 0;
const Y = 1;
const PLACE = 2;

/** Half the breadth of what a piece prints: a capsule's round end reaches so far past its middle line's end; a box ends square, on it. */
function roundEnd(h: Hazard): number {
  const s = h.mark?.shape ?? h.shape;
  return s.kind === 'capsule' ? s.r : 0;
}

/**
 * The raw list (piecePathOf: the pieces' own ends) with its two outer places moved out to the mouth and to
 * the tip, each by its piece's round end along that piece's own way.
 */
function tipsOut(path: number[], first: Hazard, last: Hazard): void {
  const n = path.length;
  const a = roundEnd(first);
  const ax = path[X]! - path[PLACE + X]!;
  const ay = path[Y]! - path[PLACE + Y]!;
  const al = Math.hypot(ax, ay);
  if (a > 0 && al > 0) {
    path[X] = path[X]! + (ax / al) * a;
    path[Y] = path[Y]! + (ay / al) * a;
  }
  const b = roundEnd(last);
  const bx = path[n - PLACE + X]! - path[n - PLACE - PLACE + X]!;
  const by = path[n - PLACE + Y]! - path[n - PLACE - PLACE + Y]!;
  const bl = Math.hypot(bx, by);
  if (b > 0 && bl > 0) {
    path[n - PLACE + X] = path[n - PLACE + X]! + (bx / bl) * b;
    path[n - PLACE + Y] = path[n - PLACE + Y]! + (by / bl) * b;
  }
}

/**
 * The scene's memory of the bolts of several pieces.
 * PICK (src/contracts/world.ts, WorldItem.boltPath: "The same whole list on every picture of the thing's
 * tell and of its flight"; src/sim/contract/types.ts, Hazard.pieceOf, asks the joints to meet "while both
 * are in their tell" and says no more of when the line is whole): the line is read on every tick at which
 * all the pieces of the thing that stand in the state are in their tell and are no fewer than the scene
 * has read before, into the same array; from the first tick a piece is live it is read no more. So a tell
 * that moves is followed, and a locked one says one list from its first tick to its last. A bolt the
 * scene first sees in flight (a state shown by hand) has no line: its shot is listed without one. To
 * undo: this file alone.
 */
export class BoltPaths {
  private readonly paths = new Map<number, BoltPath>();
  private readonly things: number[] = [];

  reset(): void {
    this.paths.clear();
    this.things.length = 0;
  }

  /** After each tick of the rules. */
  tick(state: State): void {
    const now = state.clock.tick;
    const things = this.things;
    things.length = 0;
    // The things of several pieces: those a piece that is not their first names.
    for (const h of state.hazards) {
      if (h.pieceOf === undefined || h.phase === 'spent') continue;
      const thing = thingOf(h);
      if (thing !== h.id && !things.includes(thing)) things.push(thing);
    }
    for (const thing of things) {
      const pieces = piecesOf(state.hazards, thing).filter((h) => h.phase !== 'spent');
      const kept = this.paths.get(thing);
      if (kept !== undefined) kept.seenAt = now;
      if (pieces.some((h) => h.phase !== 'tell') || (kept !== undefined && pieces.length < kept.ids.length)) continue;
      const raw = piecePathOf(pieces);
      if (raw === null) continue;
      tipsOut(raw, pieces[0]!, pieces[pieces.length - 1]!);
      const into = kept ?? { path: [], mouth: { x: 0, y: 0 }, ids: [], seenAt: now };
      into.path.length = raw.length;
      for (let i = 0; i < raw.length; i++) into.path[i] = raw[i]!;
      into.mouth.x = raw[X]!;
      into.mouth.y = raw[Y]!;
      into.ids.length = pieces.length;
      for (let i = 0; i < pieces.length; i++) into.ids[i] = pieces[i]!.id;
      if (kept === undefined) this.paths.set(thing, into);
    }
    if (this.paths.size > 0) for (const [thing, p] of this.paths) if (p.seenAt !== now) this.paths.delete(thing);
  }

  /** True where the scene keeps no line at all: nothing is asked of a hazard then. */
  get none(): boolean {
    return this.paths.size === 0;
  }

  /** The line of the thing, or undefined where the scene never saw it told. */
  of(thing: number): BoltPath | undefined {
    return this.paths.get(thing);
  }

  /**
   * The length of the line from the mouth to a place (x, y) on the piece `id`: the line's pieces before
   * it and the way from its own first place to there. The way flown where the maker writes none.
   * Undefined for a piece the line does not hold.
   */
  flownTo(p: BoltPath, id: number, x: number, y: number): number | undefined {
    const k = p.ids.indexOf(id);
    if (k < 0) return undefined;
    let length = 0;
    for (let i = 0; i < k; i++) length += Math.hypot(p.path[(i + 1) * PLACE + X]! - p.path[i * PLACE + X]!, p.path[(i + 1) * PLACE + Y]! - p.path[i * PLACE + Y]!);
    return length + Math.hypot(x - p.path[k * PLACE + X]!, y - p.path[k * PLACE + Y]!);
  }
}

/** The length of the part of its line a live piece is laid over on this tick: the place it was to the place it is. */
export function stepOf(h: Hazard): number {
  const s = h.shape;
  return s.kind === 'capsule' ? Math.hypot(s.x1 - s.x0, s.y1 - s.y0) : 0;
}

/**
 * True where a hazard after the one at `at` in the rules' list names it as its first piece: a first piece
 * that says no word itself is known for one by that (Hazard.pieceOf: "the first piece may say its own id
 * or say none, and reads the same"; the list keeps the order laid, so a piece stands after its first).
 */
export function namedAfter(hazards: readonly Hazard[], at: number): boolean {
  const id = hazards[at]!.id;
  for (let k = at + 1; k < hazards.length; k++) {
    const h = hazards[k]!;
    if (h.pieceOf === id && h.phase !== 'spent') return true;
  }
  return false;
}

/** True where a piece of the same thing stands before the one at `at` in the rules' list and is a missile in flight too: the thing's one shot is listed at that one. */
export function flownBefore(hazards: readonly Hazard[], at: number): boolean {
  const thing = thingOf(hazards[at]!);
  for (let k = 0; k < at; k++) {
    const h = hazards[k]!;
    if (h.phase !== 'spent' && thingOf(h) === thing && isShot(h)) return true;
  }
  return false;
}
