// THE LANE'S WAY A: TRAVELLING CHEVRONS (FX6-2, FX6-4; numbers.ts, CHEVRON, PICK 59, 61 and 62; the
// mapper's row O1630, "a danger lane has no sign of its way"; the lead's order of Dec 5, 2026, 11:58 AM MT:
// "the lanes travelling chevrons as a SHEET FIRST (way A ...; no arrowhead, the plan has no line for
// one)"; his ruling of 12:43 PM MT: "the train on a crossing (l.115 moving chevrons cover the crossing;
// FX6-4 shows one, two, three), red first", and "the thin open pair as built, and filled pale chevrons in
// the dark surround at about half the painted breadth (a filled chevron is a pale line grown broad: l.137
// holds, all of it inside the two edge lines) ... Keep both behind the one lever until he has seen it").
// ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a lane's tell whose item carries a word of it
// (CHEVRON.word: a lane's two; CHEVRON.train: a crossing's train), and where it says no (or where it is
// taken out) the lane wears way B's band as before.
//
// THE PLAN (game-plan/ENEMIES-behaviours.md l.48: "Chevrons point along the attack path and reach the far
// rim at release"; l.131: "two chevrons slide down the line and stop at the far rim"; l.115: "moving
// chevrons cover the crossing"; GAME-PLAN-settings.md l.103: "Fixed footprint with moving Way A chevrons";
// l.136: "A glyph's own size (a chevron's arms ...) and every line weight are not scaled"; l.137: "Every
// pale line is Bright interior motion at full strength, with the dark surround ... All of it lies inside
// the two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale edge").
//
// THE TWO LOOKS:
//   OPEN: the fixture's two (research/round6/tools/mark_paint.py l.253 to l.255, l.284, l.285): two straight
//     arms that meet at a point on the lane's middle line, the point ahead along the lane's way; a pale line
//     as broad as the rim's pale line in its dark surround, round at the point and at the arms' ends (the
//     fixture's line is laid with a round joint, l.233: joint="curve"), the second a set gap behind the
//     first. One unit is the two. No fill between the arms and no arrowhead.
//   FILLED, SHARP AND NOTCHED (the approved FX6-2 and FX6-4; the lead's ruling of Dec 5, 2026, 3:13 PM MT:
//     "a pointed tip, a notched tail, the arms ends cut, the lighter edge inside the fill ... The dark
//     surround STAYS ... at the weight it has today. Round fat arms read as a toy beside the painted
//     bodies"; numbers.ts, PICK 62 as it stands now, and PICK 64): two straight arms of the fixture's lean
//     that meet in a point, notched behind it, their ends cut along the lane; the chevron a named share of
//     the painted breadth broad, an arm a named share of that across itself. Inside its outline, all round,
//     a pale line of the rim's own breadth at full strength; what that holds in is the pale colour at a
//     named strength, laid once; outside the outline, all round, the dark surround with sharp corners. No
//     part is round. One unit is one chevron; a lane wears two (l.131), a step apart, or on a short lane as
//     near as their surrounds let (PICK 65).
// The lane's wash and its two edges are the lane's own and are not laid here. No band is laid under the
// chevrons (the footprint is fixed: they alone say how far the tell has run; the faint swept wash of the
// second sheet is dropped, the lead's ruling of Dec 5, 2026, 3:13 PM MT).
// THE TRAIN: the lead unit travels as a lane's does, and behind it a unit stands again at every step
// (CHEVRON.stepOf of the painted breadth) for as long as it stands whole inside the two edge lines at the
// attacker's end: more come in there as the tell runs, and at release they cover the lane.
// It reads no clock: where they stand is the tell's share alone. It never throws.
import { right } from './hole';
import { CHEVRON, chevronStep } from './numbers';
import { laneFrame, type Card, type Lay } from './shapes';

/** The widths of a mark's paint that the chevrons read, in L (paint.ts, Widths). */
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }

/**
 * How a lane's chevrons are asked. `train`: a crossing's train, else a lane's two. `filled`: the broad look,
 * else the fixture's thin two. `groups`, of a filled train alone (the third sheet's ways, numbers.ts, PICK
 * 66): `threes`, groups of the named count with a gap as long as a group; `lead`, the lead group alone;
 * absent, a chevron at every step. `stepped`: Reduce Motion is on (GAME-PLAN-settings.md l.103): the chevrons
 * stand where they stand at the last of the data's steps the tell has reached (numbers.ts, chevronStep), so
 * none slides and a train's count steps with its lead point.
 */
export interface ChevronAsk { readonly train: boolean; readonly filled: boolean; readonly groups?: 'threes' | 'lead'; readonly stepped?: boolean }

/** A lane's two, in the look the lever names (numbers.ts, CHEVRON.filled). */
export const THE_TWO: ChevronAsk = { train: false, filled: CHEVRON.filled };

/**
 * Lay a lane's chevrons at the share `p` of its tell (0 at its first frame, 1 at release): every dark
 * part first, then every pale one. `outsetL`: how far the paint is grown beyond the card (the plan's
 * outset). False, and nothing laid, where the lane cannot hold them whole inside its two edge lines: the
 * caller lays way B's band then.
 */
export function laneChevrons(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, outsetL: number, w: Lines, ask: ChevronAsk = THE_TWO, fill: Lay = pale): boolean {
  if (!(card.r >= 0)) return false;
  const at = ask.stepped ? chevronStep(p) : p;
  return ask.filled ? sharp(card, at, dark, pale, fill, outsetL, w, ask) : open(card, at, dark, pale, outsetL, w, ask);
}

/** The fixture's thin open chevrons: a lane's two, or a train of twos. */
function open(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, outsetL: number, w: Lines, ask: ChevronAsk): boolean {
  const painted = card.r + outsetL;
  // Half the pale line's breadth: the rim's pale line.
  const half = w.pale / 2;
  // The middle of a chevron's line comes no nearer the painted outline than keeps its surround clear of the
  // pale edge.
  const clear = w.dark + w.pale + w.surround + half;
  const room = outsetL - clear;
  // An arm's end lies so far aside of the middle line: the fixture's arm, and no nearer the card's edge
  // than the fixture keeps it. The two are held in the outset's own room.
  const arm = Math.min(CHEVRON.armL, painted - Math.max(CHEVRON.clearL, clear));
  if (!(arm > 0) || !(room > 0)) return false;
  const { len, turn, reach } = laneFrame(card);
  const long = arm * (CHEVRON.back + CHEVRON.tip);
  // Along the lane from the card's first end: the least place of an arm's end, so far aside of the middle
  // line, and the most of a point on it. A square-ended lane is its rectangle grown as a true offset (its
  // corners round); a round-ended one its capsule.
  let back: number;
  let far: number;
  if (card.square) {
    const over = arm - card.r;
    back = -reach - (over > 0 ? Math.sqrt(Math.max(0, room * room - over * over)) : room);
    far = len + reach + room;
  } else {
    const big = card.r + room;
    back = -Math.sqrt(Math.max(0, big * big - arm * arm));
    far = len + big;
  }
  // From one unit to the next of a train.
  const step = CHEVRON.stepOf * painted * 2;
  // A unit: the two, and how far the second's point stands behind the first's.
  const each = CHEVRON.count;
  const tail = CHEVRON.gapL * (each - 1);
  const from = back + long + tail;
  if (!(far >= from) || !Number.isFinite(from) || !Number.isFinite(far) || !Number.isFinite(step)) return false;
  const point = from + (far - from) * (p > 0 ? (p < 1 ? p : 1) : 0);
  // A train: a unit again at every step behind the lead one, each whole inside the lines at the attacker's
  // end (where the lead one stood at the tell's first frame), and never more than the named most.
  let units = 1;
  if (ask.train && step > 0) units = Math.max(1, Math.min(CHEVRON.trainMost, 1 + Math.floor((point - from) / step + CHEVRON.hair)));
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const at = (a: number, b: number): [number, number] => [card.x + ux * a - uy * b, card.y + uy * a + ux * b];
  const run = Math.hypot(long, arm);
  const lean = Math.atan2(arm, long);
  const lay = (to: Lay, thick: number): void => {
    for (let j = 0; j < units; j++) {
      for (let k = 0; k < each; k++) {
        const tip = point - step * j - CHEVRON.gapL * k;
        for (const side of [-1, 1]) {
          // The arm from its end, `arm` aside of the middle line, to the point on it.
          const [mx, my] = at(tip - long / 2, (side * arm) / 2);
          to('box', mx, my, run, thick, turn - side * lean);
          const [ex, ey] = at(tip - long, side * arm);
          to('disc', ex, ey, thick / 2, thick / 2, 0);
        }
        const [px, py] = at(tip, 0);
        to('disc', px, py, thick / 2, thick / 2, 0);
      }
    }
  };
  lay(dark, half * 2 + w.surround * 2);
  lay(pale, half * 2);
  return true;
}

/** The fixture's lean: an arm's end lies `back + tip` arms behind the point for one arm aside of the middle line. */
const LEAN = Math.atan2(1, CHEVRON.back + CHEVRON.tip);
const SIN = Math.sin(LEAN);
const TAN = Math.tan(LEAN);

/** A place of a lane's own frame on the ground: `a` along the lane from the card's first end, `b` across it. */
type Place = (a: number, b: number) => [number, number];

/**
 * A slanted bar: the four-sided shape between the two lines across the lane at `b0` and `b1` whose side on
 * the first runs from `a0` to `a0 + t` along the lane and whose side on the second from `a1` to `a1 + t`.
 * Laid as one box and two triangles with a right corner (each two with two equal sides, hole.ts), which do
 * not lie over one another.
 */
function bar(lay: Lay, at: Place, turn: number, a0: number, b0: number, a1: number, b1: number, t: number): void {
  const da = a1 - a0;
  const db = b1 - b0;
  if (!(t > 0) || db === 0) return;
  const tri = (f: readonly [number, number], q: readonly [number, number], r: readonly [number, number]): void => {
    const [fx, fy] = at(f[0], f[1]);
    const [qx, qy] = at(q[0], q[1]);
    const [rx, ry] = at(r[0], r[1]);
    right(lay, fx, fy, qx, qy, rx, ry, 0);
  };
  if (t >= Math.abs(da)) {
    // Broad along the lane: a box with its sides along and across the lane, a triangle before it and one after.
    const lo = Math.max(a0, a1);
    const hi = Math.min(a0, a1) + t;
    if (hi > lo) {
      const [mx, my] = at((lo + hi) / 2, (b0 + b1) / 2);
      lay('box', mx, my, hi - lo, Math.abs(db), turn);
    }
    if (da === 0) return;
    // The side that lies behind at its far line, and the one that lies ahead at its near line.
    const [bn, bf] = da < 0 ? [b0, b1] : [b1, b0];
    tri([lo, bf], [lo, bn], [Math.min(a0, a1), bf]);
    tri([hi, bn], [hi, bf], [Math.max(a0, a1) + t, bn]);
    return;
  }
  // Long along its slant: a box along the slant between the feet of two corners on the far slanted sides.
  const run = Math.hypot(da, db);
  const ux = da / run;
  const uy = db / run;
  const k = (t * da) / run;
  // The corners: P0 and P1 on the first line, P3 and P2 on the second.
  const p0: [number, number] = [a0, b0];
  const p1: [number, number] = [a0 + t, b0];
  const p2: [number, number] = [a1 + t, b1];
  const p3: [number, number] = [a1, b1];
  const across = (t * Math.abs(db)) / run;
  const along = run - Math.abs(k);
  // The box's middle is the middle of the two corners that are not cut off.
  const [ca, cb] = k >= 0 ? [(p1[0] + p3[0]) / 2, (p1[1] + p3[1]) / 2] : [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2];
  if (along > 0 && across > 0) {
    const [mx, my] = at(ca, cb);
    lay('box', mx, my, along, across, turn + Math.atan2(uy, ux));
  }
  if (k >= 0) {
    tri([p0[0] + ux * k, p0[1] + uy * k], p0, p1);
    tri([p2[0] - ux * k, p2[1] - uy * k], p2, p3);
  } else {
    tri([p1[0] - ux * k, p1[1] - uy * k], p0, p1);
    tri([p3[0] + ux * k, p3[1] + uy * k], p2, p3);
  }
}

/** A whole chevron with its point at `x`: half its breadth `half`, an arm `thick` along the lane. Its two arms meet on the middle line and do not lie over one another. */
function whole(lay: Lay, at: Place, turn: number, x: number, half: number, thick: number): void {
  if (!(half > 0) || !(thick > 0)) return;
  for (const side of [-1, 1]) bar(lay, at, turn, x - thick, 0, x - thick - half / TAN, side * half, thick);
}

/**
 * A line of the breadth `line` inside the outline of the chevron with its point at `x`, all round, its
 * corners sharp: along the front of each arm, along its back and along its cut end. The pieces lie over one
 * another at the corners: for paint at full strength only. A chevron too small to hold the line is laid whole.
 */
function ring(lay: Lay, at: Place, turn: number, x: number, half: number, thick: number, line: number): void {
  const slant = line / SIN;
  if (!(half - line > 0) || !(thick - slant * 2 > 0)) {
    whole(lay, at, turn, x, half, thick);
    return;
  }
  const long = half / TAN;
  for (const side of [-1, 1]) {
    bar(lay, at, turn, x - slant, 0, x - slant - long, side * half, slant);
    bar(lay, at, turn, x - thick, 0, x - thick - long, side * half, slant);
    bar(lay, at, turn, x - long - thick + line / TAN, side * (half - line), x - long - thick, side * half, thick);
  }
}

/**
 * The filled chevrons, sharp and notched (the header; numbers.ts, CHEVRON): a lane's two or a train. Every
 * fill first, then every surround, then every pale line (GAME-PLAN-settings.md l.137).
 */
function sharp(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, fill: Lay, outsetL: number, w: Lines, ask: ChevronAsk): boolean {
  const painted = card.r + outsetL;
  // How far the inside of the two edge lines lies beyond the card.
  const g = outsetL - w.dark - w.pale;
  const s = w.surround;
  // Half the chevron's breadth: the named share of the painted breadth, and with its surround inside the lines.
  const half = Math.min(CHEVRON.fillBroadOf * painted, card.r + g - s);
  if (!(half > 0) || !(g >= 0)) return false;
  // An arm along the lane; the surround's point ahead of the pale one; the chevron with its surround.
  const thick = (CHEVRON.fillLineOf * half * 2) / SIN;
  const nose = s / SIN;
  const grown = half + s;
  const { len, turn, reach } = laneFrame(card);
  // The farthest place inside the lines at so far aside of the middle line, along the lane from the card's
  // first end: a square-ended lane is its rectangle grown as a true offset (its corners round); a
  // round-ended one its capsule. The least place is as far before the first end.
  const farAt = (b: number): number => {
    if (!card.square) return len + Math.sqrt(Math.max(0, (card.r + g) * (card.r + g) - b * b));
    const over = b - card.r;
    return len + reach + (over > 0 ? Math.sqrt(Math.max(0, g * g - over * over)) : g);
  };
  // Where the pale point may stand: its surround's point and the surround's two corners behind it inside the
  // far lines; the surround's two hindmost corners inside the lines at the attacker's end.
  const far = Math.min(farAt(0), farAt(grown) + grown / TAN) - nose;
  const back = len - farAt(grown) + grown / TAN + thick + nose;
  // From one unit to the next of a train, and from one to the other of a lane's two.
  const step = CHEVRON.stepOf * painted * 2;
  // A lane's own: so many, all whole inside the lines at the tell's first frame. They stand a step apart
  // where the lead one then still travels the named count of steps; on a lane too short for that, as near
  // as their surrounds let: the second's surround's front on the back of the first's (PICK 65).
  const own = ask.train ? 1 : CHEVRON.count;
  const gap = ask.train || far - back - step >= CHEVRON.runOf * step ? step : thick + nose * 2;
  const from = back + gap * (own - 1);
  if (!(far >= from) || !Number.isFinite(from) || !Number.isFinite(far) || !Number.isFinite(step)) return false;
  const point = from + (far - from) * (p > 0 ? (p < 1 ? p : 1) : 0);
  // How far behind the lead one's point each chevron's stands. A lane's two: the gap. A train: one again at
  // every step behind the lead one, each whole inside the lines at the attacker's end (where the lead one
  // stood at the tell's first frame), and never more than the named most; in groups, so many a step apart
  // and then a gap as long as the group (from its lead point to its hindmost arm ends); or the lead group alone.
  const behind: number[] = [];
  if (!ask.train) for (let j = 0; j < own; j++) behind.push(gap * j);
  else if (!(step > 0)) behind.push(0);
  else {
    const room = point - from + CHEVRON.hair * step;
    const put = (off: number): boolean => off <= room && behind.length < CHEVRON.trainMost && behind.push(off) > 0;
    if (ask.groups === undefined) for (let j = 0; put(step * j); j++);
    else {
      const period = ((CHEVRON.groupOf - 1) * step + half / TAN + thick) * 2;
      const groups = ask.groups === 'lead' ? 1 : CHEVRON.trainMost;
      for (let m = 0, more = true; more && m < groups; m++) for (let k = 0; more && k < CHEVRON.groupOf; k++) more = put(period * m + step * k);
    }
  }
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const at: Place = (a, b) => [card.x + ux * a - uy * b, card.y + uy * a + ux * b];
  const edge = w.pale;
  // The body reaches under the inner part of its edge (the edge is laid after it at full strength): no bare seam between the two.
  const under = edge * CHEVRON.fillUnder;
  for (const off of behind) whole(fill, at, turn, point - off - under / SIN, half - under, thick - (under / SIN) * 2);
  for (const off of behind) ring(dark, at, turn, point - off + nose, grown, thick + nose * 2, s);
  for (const off of behind) ring(pale, at, turn, point - off, half, thick, edge);
  return true;
}

/**
 * TWO AT THE FRONT OF WAY B'S BAND (the lead's row of Dec 5, 2026, 8:05 PM MT, the Siege-Breaker Ogre's lane:
 * "The plan (game-plan/ENEMIES-bosses.md l.260) asks the lighter fill sweeping from his feet to the far end
 * in 1.1 s WITH two chevrons running along it; today it is way Bs band alone ... Show the band as built
 * beside the band with two chevrons at its front"). NOT WIRED: no word of the painter asks it and paint.ts
 * does not call it; the sheet's dev lay alone does (dev/breaker-hand.ts), until the lead rules by eye.
 *
 * `head`: where the band's head stands along the lane from the card's first end (paint.ts, laneFront: the
 * leading side of its pale line). The chevrons are the filled ones, sharp and notched (`sharp` above; no
 * thin open look of this child is built). The lead one's surround's point touches the back of the head's
 * line (its pale line and that line's surround), and never stands beyond where way A's lead one stands at
 * release; the second stands behind it as near as their surrounds let (numbers.ts, PICK 65), so the two
 * and the head's line read as one front. A chevron is laid only where it stands whole inside the two edge
 * lines at the attacker's end: the lead one comes in first, then the second. Every fill first, then every
 * surround, then every pale line (GAME-PLAN-settings.md l.137). It says how many it laid; it reads no clock
 * and never throws.
 */
export function bandChevrons(card: Extract<Card, { kind: 'lane' }>, head: number, dark: Lay, pale: Lay, outsetL: number, w: Lines, fill: Lay = pale): number {
  if (!(card.r >= 0) || Number.isNaN(head)) return 0;
  // The lengths of `sharp`, in its words: half the chevron's breadth, an arm along the lane, the surround's point.
  const painted = card.r + outsetL;
  const g = outsetL - w.dark - w.pale;
  const s = w.surround;
  const half = Math.min(CHEVRON.fillBroadOf * painted, card.r + g - s);
  if (!(half > 0) || !(g >= 0)) return 0;
  const thick = (CHEVRON.fillLineOf * half * 2) / SIN;
  const nose = s / SIN;
  const grown = half + s;
  const { len, turn, reach } = laneFrame(card);
  const farAt = (b: number): number => {
    if (!card.square) return len + Math.sqrt(Math.max(0, (card.r + g) * (card.r + g) - b * b));
    const over = b - card.r;
    return len + reach + (over > 0 ? Math.sqrt(Math.max(0, g * g - over * over)) : g);
  };
  const far = Math.min(farAt(0), farAt(grown) + grown / TAN) - nose;
  const back = len - farAt(grown) + grown / TAN + thick + nose;
  const gap = thick + nose * 2;
  if (!Number.isFinite(far) || !Number.isFinite(back) || !Number.isFinite(gap)) return 0;
  const point = Math.min(far, head - w.pale - s - nose);
  const behind: number[] = [];
  for (let j = 0; j < CHEVRON.count; j++) if (point - gap * j >= back - CHEVRON.hair * gap) behind.push(gap * j);
  if (behind.length === 0) return 0;
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const at: Place = (a, b) => [card.x + ux * a - uy * b, card.y + uy * a + ux * b];
  const edge = w.pale;
  const under = edge * CHEVRON.fillUnder;
  for (const off of behind) whole(fill, at, turn, point - off - under / SIN, half - under, thick - (under / SIN) * 2);
  for (const off of behind) ring(dark, at, turn, point - off + nose, grown, thick + nose * 2, s);
  for (const off of behind) ring(pale, at, turn, point - off, half, thick, edge);
  return behind.length;
}
