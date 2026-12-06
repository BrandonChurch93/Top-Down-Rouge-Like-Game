// R71 (the scene's form of Dec 3, 2026, 11:38 AM MT; the lead's order of 12:03 PM MT): the families of a
// hazard's printed footprint, and the one rule of the neutral ones. The words and the plan's lines stand at
// NEUTRAL_MARK_KINDS of types.ts. Pure functions: they read a hazard and write nothing.
import { PI, TAU, atan2, hypot, sin } from '../../core/math';
import { DANGER_MARK_KINDS, NEUTRAL_MARK_KINDS } from './types';
import type { BossFight, DangerMarkKind, Hazard, HazardMark, HazardMarkKind, NeutralMarkKind } from './types';

const DANGER: readonly string[] = DANGER_MARK_KINDS;
const NEUTRAL: readonly string[] = NEUTRAL_MARK_KINDS;

/** True for a footprint family of a danger mark (DANGER_MARK_KINDS). 'none' is neither this nor neutral. */
export function isDangerMarkKind(kind: HazardMarkKind): kind is DangerMarkKind {
  return DANGER.includes(kind);
}

/** True for a footprint family of a mark that hurts nobody (NEUTRAL_MARK_KINDS). */
export function isNeutralMarkKind(kind: HazardMarkKind): kind is NeutralMarkKind {
  return NEUTRAL.includes(kind);
}

/**
 * The rule of R71 as a function: true when the hazard breaks it, that is when its mark names a neutral
 * family and the hazard has no effect, so that it could hurt under a mark that says it cannot. A hazard with
 * no mark, with 'none' or with a danger family never strays, with an effect or without one.
 */
export function neutralMarkStrays(hazard: Hazard): boolean {
  return hazard.mark !== undefined && isNeutralMarkKind(hazard.mark.kind) && hazard.effect === undefined;
}

/** T52: the word of a lane in whose tell teeth stand (types.ts, DANGER_MARK_KINDS). */
const TEETH: HazardMarkKind = 'teeth';

/**
 * T52, the bounds of the word 'teeth' as a function: what a hazard breaks of the sentence at
 * DANGER_MARK_KINDS (types.ts), one line for each; empty when it breaks none. Asked of a hazard whose mark
 * says 'teeth' alone; every other hazard breaks nothing. `fight` is the state's (state.boss).
 *  - the mark's shape is a lane: a box or a capsule;
 *  - the hazard is the boss module's, and the fight that stands is a lord's (BossFight.phases written): no
 *    maker but a lord's writes the word yet (the lead's row of Dec 6, 2026, 5:23 AM MT).
 * The phase is not asked: the word stays on the mark through the strike, and what a painter makes of it
 * there is the painter's (the strike wears none). The bed asks this of every hazard of every ride.
 */
export function teethStrays(hazard: Hazard, fight: BossFight | null): string[] {
  const mark = hazard.mark;
  if (mark === undefined || mark.kind !== TEETH) return [];
  const faults: string[] = [];
  if (mark.shape.kind !== 'box' && mark.shape.kind !== 'capsule') faults.push(`the mark says ${TEETH} and its shape is a ${mark.shape.kind}, no lane`);
  if (hazard.owner !== 'boss') faults.push(`the mark says ${TEETH} and the hazard is the module ${hazard.owner}'s: no maker but a lord's writes the word`);
  else if (fight === null || fight.phases === undefined) faults.push(`the mark says ${TEETH} and ${fight === null ? 'no fight stands' : `the fight of the card ${fight.card} has no phases`}: no maker but a lord's writes the word`);
  return faults;
}

/** The point that parts a mark's word from the word of its family ('sweep.against', 'patch.cross'). */
const FAMILY_POINT = '.';

/**
 * T52: the family of a mark's word, the word before its first point: 'patch' for 'patch.cross', 'sweep' for
 * 'sweep.against', and the word itself where it has no point. A reader that asks whether a mark is of a
 * family (a patch, a sweep) asks this and compares no pointed word by name, so that a word a later round
 * lays in a family is read by it from the first tick. Every pointed word of the lists has its family in
 * the same list (held by tests/sim/contract/mark-patch-cross.test.ts).
 */
export function markFamilyOf(kind: string): string {
  const at = kind.indexOf(FAMILY_POINT);
  return at < 0 ? kind : kind.slice(0, at);
}

/** The word of a swept fan whose blade crosses with the state's growing angle, and of one that crosses against it. */
const SWEEP_WITH = 'sweep' satisfies DangerMarkKind;
const SWEEP_AGAINST = 'sweep.against' satisfies DangerMarkKind;

/**
 * T52: the word a maker prints on a swept fan (DANGER_MARK_KINDS of types.ts, 'sweep' and 'sweep.against'),
 * by the turn his blade holds: 1 with the state's growing angle, -1 against it. The one place a turn becomes
 * a word; a maker keeps no copy of the two.
 */
export function sweepWordOf(turn: 1 | -1): 'sweep' | 'sweep.against' {
  return turn === 1 ? SWEEP_WITH : SWEEP_AGAINST;
}

/**
 * The turn a mark's word says: 1 for 'sweep', -1 for 'sweep.against', 0 for every other word and for a word
 * of no list. The one place a word becomes a turn; it undoes sweepWordOf.
 */
export function sweepTurnOf(kind: string): 1 | -1 | 0 {
  return kind === SWEEP_WITH ? 1 : kind === SWEEP_AGAINST ? -1 : 0;
}

/** The keys a part of a swept fan shares with the whole fan: its point and its two edges. */
const FAN_KEYS = ['x', 'y', 'rInner', 'rOuter'] as const;
/**
 * The hair of an angle of a swept fan: a part's side may stand this far past the whole fan's side and is on
 * it all the same (the sums of a maker's middle and half angle are not exact). Not a number of the game.
 */
const FAN_HAIR = 1024 * Number.EPSILON;

/**
 * T52, the rule of a swept fan as a function: what a hazard breaks of the sentences at DANGER_MARK_KINDS
 * (types.ts) and at WorldItem.part (src/contracts/world.ts), one line for each; empty when it breaks none.
 * Asked of a hazard whose mark says 'sweep' or 'sweep.against' alone; every other hazard breaks nothing.
 *  - the mark's shape is the WHOLE fan: a sector, in the tell and in the strike;
 *  - on a LIVE tick the shape that hurts is a sector too (the scene copies its `dir` and `halfAngle` into
 *    WorldItem.part), from the whole fan's point between its two edges (`x`, `y`, `rInner`, `rOuter` as the
 *    mark's), of a half angle over nought, and it lies inside the whole fan: neither of its sides stands
 *    past a side of the fan, the angles read round the circle.
 * In the tell the shape is not asked. Which side the part grows from is its maker's and is not ruled here:
 * the word says the way the TELL's edge crosses. The bed asks this of every hazard of every ride.
 */
export function sweepStrays(hazard: Hazard): string[] {
  const mark = hazard.mark;
  if (mark === undefined || sweepTurnOf(mark.kind) === 0) return [];
  const whole = mark.shape;
  if (whole.kind !== 'sector') return [`the mark says ${mark.kind} and its shape is a ${whole.kind}, not the whole fan`];
  if (hazard.phase !== 'live') return [];
  const part = hazard.shape;
  if (part.kind !== 'sector') return [`the mark says ${mark.kind} and the live shape is a ${part.kind}, not a part of the fan`];
  const faults: string[] = [];
  for (const key of FAN_KEYS) if (part[key] !== whole[key]) faults.push(`the live part's ${key} is ${part[key]}, the whole fan's ${whole[key]}`);
  if (!(part.halfAngle > 0)) faults.push(`the live part's half angle is ${part.halfAngle}`);
  else {
    const off = part.dir - whole.dir;
    const round = off - TAU * Math.round(off / TAU);
    if (Math.abs(round) + part.halfAngle > whole.halfAngle + FAN_HAIR) faults.push(`the live part (middle ${part.dir}, half angle ${part.halfAngle}) reaches past the whole fan (middle ${whole.dir}, half angle ${whole.halfAngle})`);
  }
  return faults;
}

/** What the front of a mark that is kept whole is: a band of it, a head that turns across it, a beam that turns across it. */
export type MarkFront = 'band' | 'head' | 'beam';
/** The form a kept mark's whole shape has: a fan's, a ring's. */
type WholeForm = 'sector' | 'ring';
/** T53: the five words of a mark kept whole (DANGER_MARK_KINDS of types.ts), each with its whole's form and what its front is. */
const FRONTS: ReadonlyArray<{ readonly word: DangerMarkKind; readonly whole: WholeForm; readonly front: MarkFront }> = [
  { word: 'sweep.beam', whole: 'sector', front: 'beam' },
  { word: 'sweep.head', whole: 'sector', front: 'head' },
  { word: 'sweep.against.head', whole: 'sector', front: 'head' },
  { word: 'cone.front', whole: 'sector', front: 'band' },
  { word: 'ring.front', whole: 'ring', front: 'band' },
];

/**
 * T53: what the front of a mark's word is: 'beam' for 'sweep.beam', 'head' for 'sweep.head' and
 * 'sweep.against.head', 'band' for 'cone.front' and 'ring.front'; null for every other word and for a word
 * of no list. The one place a word becomes a front: a reader (the scene, which hands the front on in
 * WorldItem.part; a painter) asks this and compares no pointed word by name.
 */
export function markFrontOf(kind: string): MarkFront | null {
  for (const row of FRONTS) if (row.word === kind) return row.front;
  return null;
}

/**
 * The hair of a beam's bearing: its middle line may stand this far past a side of the fan and is on it all
 * the same (the far end is a maker's sine and cosine times a length, and the bearing is read back from it).
 * Not a number of the game.
 */
const BEAM_HAIR = Math.sqrt(Number.EPSILON);
/** The two sides of a beam's middle line: its breadth is the two halves. Not a number of the game. */
const BEAM_SIDES = ['left', 'right'].length;

/**
 * T53, the lead's principle of Dec 6, 2026, 11:54 AM MT ("what the tell prints covers every place the live
 * beam hurts"): how far past its shape the PRINT of a mark reaches, in L. Half of mark.wide for a mark that
 * says 'sweep.beam': the beam's middle line turns from one side of the plan's cone to the other
 * (game-plan/ENEMIES-lords.md l.385 to l.388: "lay the beam's start 40 degrees left ... and end 40 degrees
 * right", an "80-degree Cone", a beam "0.75 L wide"), so at each side, and about the fan's point, half of
 * the beam hurts outside the cone (l.31: "Every card marks its exact reachable danger"). Nought for every
 * other mark: its shape is its print.
 * PICK (the lead's mail of 11:54 AM MT names two forms and asks which, "mark.shape stays the wider cone, or
 * mark.shape is the plan's cone ... and the painter widens the printed fan by half of mark.wide a side"):
 * the SECOND. mark.shape stays the plan's cone, exactly as its card states it, and the print is widened;
 * no fan from one point holds a beam of a breadth at that point, so the first form would move the fan's
 * point off the beam's (l.28) and print far more than hurts. To undo: this function answers nought and
 * inBeamPrint asks the cone alone.
 */
export function markPadOf(mark: HazardMark): number {
  if (markFrontOf(mark.kind) !== 'beam' || mark.wide === undefined || !(mark.wide > 0)) return 0;
  return mark.wide / BEAM_SIDES;
}

/**
 * T53, the same principle as a function: whether a place lies in what the tell of a beam's mark prints.
 * The print is every place no farther than markPadOf from the fan taken from its point to its rim (the
 * fan's two sides moved out by half the breadth, and round about its point) and no farther from the
 * fan's point than its `rOuter` (the rim is not moved out: the beam's far round end reaches no farther,
 * frontStrays). False for a mark of every other word and for one whose shape is no fan. Every place a live
 * beam that frontStrays lets stand can hurt lies in it (tests/sim/contract/mark-fronts.test.ts); the
 * picture's seam says the same of the item (src/contracts/world.ts, WorldItem.part, `sweep.beam`).
 */
export function inBeamPrint(mark: HazardMark, x: number, y: number): boolean {
  const fan = mark.shape;
  if (markFrontOf(mark.kind) !== 'beam' || fan.kind !== 'sector') return false;
  const dx = x - fan.x;
  const dy = y - fan.y;
  const far = hypot(dx, dy);
  if (far > fan.rOuter * (1 + BEAM_HAIR)) return false;
  if (!(far > 0)) return true;
  const off = atan2(dy, dx) - fan.dir;
  // How far the place's bearing stands past the nearer side of the fan; inside the fan when not past it.
  const past = Math.abs(off - TAU * Math.round(off / TAU)) - fan.halfAngle;
  if (past <= 0) return true;
  // Its distance from that side: the foot of the plumb line on the side, or the fan's point where the place lies behind it.
  const gap = past < PI / BEAM_SIDES ? far * sin(past) : far;
  return gap <= markPadOf(mark) * (1 + BEAM_HAIR);
}

/** Whether a sector's middle and half angle lie between the two sides of a whole fan, the angles read round the circle. */
function pastSide(dir: number, halfAngle: number, whole: { dir: number; halfAngle: number }, hair: number): boolean {
  const off = dir - whole.dir;
  const round = off - TAU * Math.round(off / TAU);
  return Math.abs(round) + halfAngle > whole.halfAngle + hair;
}

/**
 * T53, the rule of a mark that is kept whole while a front hurts inside it, as a function: what a hazard
 * breaks of the sentences at DANGER_MARK_KINDS (types.ts, T53), at HazardMark.wide and at WorldItem.part
 * (src/contracts/world.ts), one line for each; empty when it breaks none. Asked of a hazard whose mark says
 * one of the five words (markFrontOf not null); every other hazard breaks nothing but this: a mark of
 * another word that carries a breadth (`wide`).
 *  - the mark's shape is the WHOLE of its family, in the tell and in the strike: a sector, and a ring for
 *    'ring.front';
 *  - a beam's mark carries its breadth (`wide`, over nought), and no other mark carries one; a beam's fan
 *    begins at its point (`rInner` nought), as the beam does (see inBeamPrint);
 *  - a beam's fan can hold its beam, in the tell as in the strike: of a half angle over nought and under a
 *    quarter turn (the fan narrower than a half turn), and its `rOuter` over the mark's `wide` (the beam
 *    longer than it is broad). It is the guard of the marks' painter (src/world/marks/sweep.ts, beamIn;
 *    his MARKS 68, the lead's row of Dec 6, 2026, 12:49 PM MT): where it says no he paints the cone as
 *    without the word, and the paint would not cover the print (inBeamPrint). So no mark may say the
 *    word there, and inBeamPrint is asked only of a mark this function lets stand;
 *  - on a LIVE tick the shape that hurts is the front, and the scene copies it into WorldItem.part:
 *    a band: of the mark's form about its `x`, `y`, `rInner` under `rOuter` and both inside the mark's; a
 *    fan's too of a half angle over nought between the fan's two sides;
 *    a head: a sector with the mark's `x`, `y`, `rInner`, `rOuter`, of a half angle over nought between the
 *    fan's two sides;
 *    a beam: the rules' lane from the fan's point, a capsule drawn in at both ends by half the mark's
 *    `wide` (the lords' geometry.ts, lane; the lead's rule of Dec 3, 2026, 5:27 PM MT): `x0`, `y0` half
 *    the breadth from the fan's point on the beam's own middle line, so that the round end begins AT the
 *    point and hurts nothing behind it; of a length over nought; `x1`, `y1` no farther from the point
 *    than the fan's `rOuter` less half the breadth, so that the far round end reaches no farther than
 *    the rim; its middle line between the fan's two sides; and twice its `r` the mark's `wide`.
 * In the tell the shape is not asked. The bed asks this of every hazard of every ride.
 */
export function frontStrays(hazard: Hazard): string[] {
  const mark = hazard.mark;
  if (mark === undefined) return [];
  const row = FRONTS.find((r) => r.word === mark.kind);
  if (row === undefined) return mark.wide === undefined ? [] : [`the mark says ${mark.kind} and carries a breadth (wide ${mark.wide}), which is a beam's alone`];
  const whole = mark.shape;
  if (whole.kind !== row.whole) return [`the mark says ${mark.kind} and its shape is a ${whole.kind}, not the whole ${row.whole}`];
  const faults: string[] = [];
  if (row.front === 'beam') {
    if (!(mark.wide !== undefined && mark.wide > 0)) faults.push(`the mark says ${mark.kind} and its breadth (wide) is ${mark.wide}`);
    if (whole.kind === 'sector' && whole.rInner !== 0) faults.push(`the mark says ${mark.kind} and its fan begins ${whole.rInner} from its point: the beam begins at the point, and its first stretch would hurt unprinted`);
    // The fan can hold its beam (the marks' painter's guard, src/world/marks/sweep.ts, beamIn): narrower than a half turn, and longer than the beam is broad.
    if (whole.kind === 'sector' && !(whole.halfAngle > 0 && whole.halfAngle < PI / BEAM_SIDES)) faults.push(`the mark says ${mark.kind} and its fan's half angle is ${whole.halfAngle}: a beam's fan is of an angle over nought and narrower than a half turn, or its paint is the cone without the word`);
    if (whole.kind === 'sector' && mark.wide !== undefined && mark.wide > 0 && !(whole.rOuter > mark.wide)) faults.push(`the mark says ${mark.kind} and its fan reaches ${whole.rOuter} for a beam ${mark.wide} broad: a beam is longer than it is broad, or its paint is the cone without the word`);
  } else if (mark.wide !== undefined) faults.push(`the mark says ${mark.kind} and carries a breadth (wide ${mark.wide}), which is a beam's alone`);
  if (hazard.phase !== 'live') return faults;
  const front = hazard.shape;
  if (row.front === 'beam') {
    if (front.kind !== 'capsule' || whole.kind !== 'sector') return [...faults, `the mark says ${mark.kind} and the live shape is a ${front.kind}, not a beam (a capsule)`];
    // Half the breadth the mark says: how far the lane's two ends are drawn in (the capsule's own r where the mark says none, a fault named above).
    const half = mark.wide !== undefined && mark.wide > 0 ? mark.wide / BEAM_SIDES : front.r;
    const sx = front.x0 - whole.x;
    const sy = front.y0 - whole.y;
    const start = hypot(sx, sy);
    const begins = Math.abs(start - half) <= half * BEAM_HAIR;
    if (!begins) faults.push(`the live beam begins ${start} from the fan's point (${whole.x}, ${whole.y}), not half its breadth (${half}): its round end reaches behind the point or stands off it`);
    const dx = front.x1 - front.x0;
    const dy = front.y1 - front.y0;
    const long = hypot(dx, dy);
    if (!(long > 0)) faults.push('the live beam has no length');
    else {
      if (begins && (Math.abs(sx * dy - sy * dx) > start * long * BEAM_HAIR || sx * dx + sy * dy <= 0)) faults.push(`the live beam's middle line passes the fan's point (${whole.x}, ${whole.y}) by`);
      const far = hypot(front.x1 - whole.x, front.y1 - whole.y) + half;
      if (far > whole.rOuter * (1 + BEAM_HAIR)) faults.push(`the live beam reaches ${far} from the fan's point, past the fan's rim (${whole.rOuter})`);
      if (pastSide(atan2(dy, dx), 0, whole, BEAM_HAIR)) faults.push(`the live beam's middle line (${atan2(dy, dx)}) leaves the whole fan (middle ${whole.dir}, half angle ${whole.halfAngle})`);
    }
    if (mark.wide !== undefined && front.r + front.r !== mark.wide) faults.push(`the live beam is ${front.r + front.r} broad, the mark says ${mark.wide}`);
    return faults;
  }
  if ((front.kind !== 'sector' && front.kind !== 'ring') || front.kind !== whole.kind) return [...faults, `the mark says ${mark.kind} and the live shape is a ${front.kind}, not a part of the whole ${row.whole}`];
  if (whole.kind !== 'sector' && whole.kind !== 'ring') return faults;
  for (const key of ['x', 'y'] as const) if (front[key] !== whole[key]) faults.push(`the live front's ${key} is ${front[key]}, the whole mark's ${whole[key]}`);
  if (row.front === 'head') {
    for (const key of ['rInner', 'rOuter'] as const) if (front[key] !== whole[key]) faults.push(`the live head's ${key} is ${front[key]}, the whole fan's ${whole[key]}`);
  } else {
    const hair = FAN_HAIR * whole.rOuter;
    if (!(front.rInner < front.rOuter)) faults.push(`the live front has no depth (rInner ${front.rInner}, rOuter ${front.rOuter})`);
    else if (front.rInner < whole.rInner - hair || front.rOuter > whole.rOuter + hair) faults.push(`the live front (rInner ${front.rInner}, rOuter ${front.rOuter}) reaches past the whole mark (rInner ${whole.rInner}, rOuter ${whole.rOuter})`);
  }
  if (front.kind === 'sector' && whole.kind === 'sector') {
    if (!(front.halfAngle > 0)) faults.push(`the live front's half angle is ${front.halfAngle}`);
    else if (pastSide(front.dir, front.halfAngle, whole, FAN_HAIR)) faults.push(`the live front (middle ${front.dir}, half angle ${front.halfAngle}) reaches past the whole fan (middle ${whole.dir}, half angle ${whole.halfAngle})`);
  }
  return faults;
}
