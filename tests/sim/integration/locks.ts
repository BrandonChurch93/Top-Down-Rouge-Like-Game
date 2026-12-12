// The bed's count of the locks of its own rides (the keeper's row O190: "Rule 8's second and third measures
// of addendum 007 are the boss's and the bed's"; kit/addenda/007-a-ring-and-the-solids.md, rule 9: "The
// measures owed to the manager, one line each when they exist, whichever way they speak: ... the locks that
// find no spot free of pockets, counted by field shape; on the walled fields, the locks counted by the
// cases of rule 5"). The boss's half is tests/sim/boss/ring-locks-rides.test.ts: land 1, a ride to one
// lock with the fights before it not fought. This is the bed's half: every lock a WHOLE ride of the bed
// meets, each fight fought, on whatever level the bed rides. (The fourth measure, the gap at a lock between
// the ring as drawn and the locked wall, is ring.ts's.)
//
// A pure reading of the state after each call of the loop. It writes nothing of the state and draws no
// number of the run: no ride's hash moves by it. It prints one line, and only for a ride that met a lock.
//
// Where the words come from, none typed here:
//  - a pocket (rule 2): "A prop makes a pocket when the ring's wall would cross it, or when it stands
//    inside the ring with its edge nearer the wall than `way_out_clear_L`". A prop is a solid of the three
//    classes of BALANCE-feel.md l.316 to l.318 (the contract's PROP_CLASSES); a map's wall, a pillar, a gate
//    and a barrier are none;
//  - the cases of rule 5, on a walled field: "Kept next: the ring lies whole inside the map's walls,
//    measured at the outer edge of its band" and "Kept after those: the 2 L" (the ring's radius less
//    `boss_arena_slide_keep_inside_L` is the farthest its middle may lie from the knight). Three cases: both
//    kept; the 2 L yields; the walls yield;
//  - "Kept always: ... his whole body is inside the ring's wall at the lock": counted, whichever way it speaks;
//  - a lord's ring: "A lord's ring is not ruled here either" (rule 8). It is counted apart and not read;
//  - the field: the map shape of the level in the plan's words, the field's own mapShape;
//  - the solids near the knight: a READER handed in (the bed's is field.solidsNear, the reader the lock
//    itself has). With none handed in, nothing is read and nothing is printed.
// The sums are the bed's own, from the rule's words; not the boss's code and not the boss's test.
import { hypot } from '../../../src/core/math';
import { PROP_CLASSES, solidGap } from '../../../src/sim/contract/index';
import type { LevelId, SimData, Solid, State } from '../../../src/sim/contract/index';
import { mapShape } from '../../../src/sim/field/maps';
import { RING_BAND_L } from './ring';

/** The solids of the level whose shape comes within `reach` L of a place: the reader a lock is read with. */
export type NearReader = (state: State, at: { x: number; y: number }, reach: number) => readonly Solid[];

/** A ring: its middle and its wall's radius, in L. */
export interface Ring { x: number; y: number; r: number }

/** The width of the bed's arithmetic, in parts of an L: a count of the bed, no number of the game. */
const PARTS = 1_000_000;
export const LOCK_EPS_L = 1 / PARTS;

const PROPS: readonly string[] = PROP_CLASSES;

/**
 * The props of a list that make a pocket at a ring's wall (addendum 007, rule 2): the wall crosses it, or
 * it stands inside with its edge nearer the wall than `clear`. A prop that only touches the wall from
 * outside makes none; a prop on the very edge is forgiven by the arithmetic's width.
 */
export function pocketsAt(solids: readonly Solid[], ring: Ring, clear: number): number {
  let count = 0;
  for (const s of solids) {
    if (!PROPS.includes(s.class)) continue;
    // Its nearest edge is not inside the wall: it stands outside the ring.
    if (solidGap(s.shape, ring.x, ring.y) >= ring.r - LOCK_EPS_L) continue;
    // Its farthest edge from the ring's middle: past the wall (the wall crosses it), or within `clear` of it.
    const ends = s.shape.kind === 'circle'
      ? [{ x: s.shape.x, y: s.shape.y }]
      : [{ x: s.shape.x - s.shape.hx, y: s.shape.y - s.shape.hy }, { x: s.shape.x + s.shape.hx, y: s.shape.y + s.shape.hy }];
    const far = Math.max(...ends.map((e) => hypot(e.x - ring.x, e.y - ring.y) + s.shape.r));
    if (far <= ring.r - clear + LOCK_EPS_L) continue;
    count += 1;
  }
  return count;
}

/**
 * How far a place is from the ground a ring's middle may lie on with the ring whole inside the map's walls
 * at its band's outer edge (rule 5): the walls drawn in by the radius and the band. Nothing where it lies on
 * that ground, and nothing on a side with no wall.
 */
export function offRoom(bounds: NonNullable<State['field']['bounds']>, at: { x: number; y: number }, r: number): number {
  const along = (lo: number | null, hi: number | null, v: number): number => {
    const from = lo === null ? -Infinity : lo + r + RING_BAND_L;
    const to = hi === null ? Infinity : hi - r - RING_BAND_L;
    return v < from ? from - v : v > to ? v - to : 0;
  };
  return hypot(along(bounds.x0, bounds.x1, at.x), along(bounds.y0, bounds.y1, at.y));
}

/** The three cases of rule 5, in the rule's order of what yields. */
export type Rule5Case = 'both kept' | 'the 2 L yields' | 'the walls yield';

/** A lock as a ride of the bed met it. */
export interface LockRead {
  /** The level ridden, as the plan writes it, the seed, the level's map shape in the plan's words. */
  level: string;
  seed: number;
  field: string;
  /** The fight's place in the level's row, and the world's tick the lock was seen after. */
  fight: number;
  tick: number;
  knight: { x: number; y: number };
  ring: Ring;
  /** How far the ring's middle lies from the knight: nothing where the ring stayed round him. */
  slid: number;
  /** The props that make a pocket at the locked wall, and at the wall of a ring round the knight. */
  pockets: number;
  pocketsRound: number;
  /** Rule 5, kept always: the knight's whole body is inside the ring's wall. */
  inside: boolean;
  /** On a walled field, the case of rule 5; none on a field with no wall. */
  walled: boolean;
  case: Rule5Case | null;
}

export interface LockFacts {
  /** The states looked at: one after each call of the loop. */
  looks: number;
  /** The locks read, in the order seen. */
  read: LockRead[];
  /** The locks of a lord's ring: seen, and not read (rule 8). */
  lords: number;
  /** The locks seen with no reader of the solids handed in: not read. */
  unread: number;
  /** The bookkeeping: the fights whose lock is counted already, each by its place in the row. */
  seen: number[];
}

export function newLockFacts(): LockFacts {
  return { looks: 0, read: [], lords: 0, unread: 0, seen: [] };
}

/** Reads one lock: the knight, the ring, the solids near and the map's walls, by the rules' words. */
export function readLock(d: SimData, state: State, ring: Ring, fight: number, near: readonly Solid[]): LockRead {
  const clear = d.number('way_out_clear_L');
  const keep = d.number('boss_arena_slide_keep_inside_L');
  const body = d.number('rider_body_radius_L');
  const knight = { x: state.rider.pos.x, y: state.rider.pos.y };
  const slid = hypot(ring.x - knight.x, ring.y - knight.y);
  const bounds = state.field.bounds;
  const whole = bounds === undefined || offRoom(bounds, ring, ring.r) <= LOCK_EPS_L;
  const kept = ring.r - slid >= keep - LOCK_EPS_L;
  const { land, level } = state.meta.level;
  return {
    level: `LA${land}.${level}`, seed: state.meta.seed, field: mapShape(state), fight, tick: state.clock.tick, knight, ring, slid,
    pockets: pocketsAt(near, ring, clear),
    pocketsRound: pocketsAt(near, { x: knight.x, y: knight.y, r: ring.r }, clear),
    inside: ring.r - slid >= body - LOCK_EPS_L,
    walled: bounds !== undefined,
    case: bounds === undefined ? null : !whole ? 'the walls yield' : kept ? 'both kept' : 'the 2 L yields',
  };
}

/**
 * After each call of the loop: the fight that stands, read once on the first state its ring is locked in.
 * A lord's lock is counted and not read. With no reader of the solids the lock is counted as unread.
 */
export function noteLocks(facts: LockFacts, d: SimData, state: State, near: NearReader | null): void {
  facts.looks += 1;
  const fight = state.boss;
  if (fight === null || fight.ring === undefined || fight.ring === null || fight.ring.locked !== true) return;
  if (facts.seen.includes(fight.fight)) return;
  facts.seen.push(fight.fight);
  const { land, level } = state.meta.level;
  const id: LevelId = `LA${land}.${level}`;
  if (d.level(id).fights[fight.fight]?.row.lord === true) {
    facts.lords += 1;
    return;
  }
  if (near === null) {
    facts.unread += 1;
    return;
  }
  const ring = { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r };
  // The solids a ring in the slide's reach can touch: all that come within the ring's breadth of the knight.
  facts.read.push(readLock(d, state, ring, fight.fight, near(state, state.rider.pos, ring.r + ring.r)));
}

/** One line for a ride that met a lock; none for a ride that met none. */
export function lockLines(f: LockFacts): string[] {
  if (f.read.length + f.lords + f.unread === 0) return [];
  const count = (of: readonly LockRead[], is: (l: LockRead) => boolean): number => of.filter(is).length;
  const fields = [...new Set(f.read.map((l) => l.field))];
  const by = fields.map((field) => {
    const of = f.read.filter((l) => l.field === field);
    const walled = of.some((l) => l.walled);
    const cases = walled
      ? `; by rule 5's cases: the walls and the 2 L both kept ${count(of, (l) => l.case === 'both kept')}, the 2 L yields ${count(of, (l) => l.case === 'the 2 L yields')}, the walls yield ${count(of, (l) => l.case === 'the walls yield')}`
      : '';
    return `${field}: ${of.length} locks, ${count(of, (l) => l.slid > LOCK_EPS_L)} slid, a prop makes a pocket at the locked wall in ${count(of, (l) => l.pockets > 0)} (rule 4: no spot free; ${count(of, (l) => l.pockets > 0 && l.case === 'the walls yield')} of them where the walls yield), `
      + `a prop makes a pocket round the knight in ${count(of, (l) => l.pocketsRound > 0)}, the knight's whole body inside the wall in ${count(of, (l) => l.inside)}${cases}`;
  }).join(' | ');
  return [`  the locks (addendum 007, rule 9, the bed's half): ${f.read.length === 0 ? 'none read' : by}; a lord's locks, not read ${f.lords}; not read for want of a reader ${f.unread}`];
}
