// THE LANE'S WAY A: TRAVELLING CHEVRONS (FX6-2, FX6-4; numbers.ts, CHEVRON, PICK 59, 61, 62 and 63; the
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
// THE TWO LOOKS, one shape: two straight arms that meet at a point on the lane's middle line, the point
// ahead along the lane's way; a pale line in its dark surround, round at the point and at the arms' ends
// (the fixture's line is laid with a round joint, research/round6/tools/mark_paint.py l.233:
// joint="curve"). No fill between the arms and no arrowhead.
//   OPEN: the fixture's two (mark_paint.py l.253 to l.255, l.284, l.285): a line as broad as the rim's pale
//     line, the arms the fixture's own size, the second a set gap behind the first. One unit is the two.
//   FILLED: the same line grown broad (the approved FX6-2 and FX6-4): the chevron a named share of the
//     painted breadth from the outside of one arm's end to the outside of the other's, its line a named share
//     of that. One unit is one chevron; a lane wears two (l.131), the train's step apart.
// The lane's wash and its two edges are the lane's own and are not laid here. No band is laid under the
// chevrons (the footprint is fixed: they alone say how far the tell has run), but what the caller lays by
// `before` (the sheet's faint swept wash).
// THE TRAIN: the lead unit travels as a lane's does, and behind it a unit stands again at every step
// (CHEVRON.stepOf of the painted breadth) for as long as it stands whole inside the two edge lines at the
// attacker's end: more come in there as the tell runs, and at release they cover the lane.
// It reads no clock: where they stand is the tell's share alone. It never throws.
import { CHEVRON } from './numbers';
import { laneFrame, type Card, type Lay } from './shapes';

/** The widths of a mark's paint that the chevrons read, in L (paint.ts, Widths). */
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }

/** How a lane's chevrons are asked. `train`: a crossing's train, else a lane's two. `filled`: the broad look, else the fixture's thin two. */
export interface ChevronAsk { readonly train: boolean; readonly filled: boolean }

/** A lane's two, in the look the lever names (numbers.ts, CHEVRON.filled). */
export const THE_TWO: ChevronAsk = { train: false, filled: CHEVRON.filled };

/**
 * Lay a lane's chevrons at the share `p` of its tell (0 at its first frame, 1 at release): every dark
 * part first, then every pale one. `outsetL`: how far the paint is grown beyond the card (the plan's
 * outset). `before`: called once, before the first part, when it is known that the chevrons are laid.
 * False, and nothing laid nor called, where the lane cannot hold them whole inside its two edge lines: the
 * caller lays way B's band then.
 */
export function laneChevrons(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, outsetL: number, w: Lines, ask: ChevronAsk = THE_TWO, before?: () => void): boolean {
  if (!(card.r >= 0)) return false;
  const painted = card.r + outsetL;
  // Half the pale line's breadth: the rim's pale line, or the filled look's share of the chevron's breadth.
  const half = ask.filled ? CHEVRON.fillLineOf * CHEVRON.fillBroadOf * painted : w.pale / 2;
  // The middle of a chevron's line comes no nearer the painted outline than keeps its surround clear of the
  // pale edge.
  const clear = w.dark + w.pale + w.surround + half;
  const room = outsetL - clear;
  // An arm's end lies so far aside of the middle line. Open: the fixture's arm, and no nearer the card's
  // edge than the fixture keeps it. Filled: the chevron's outside at the named share of the painted breadth.
  const arm = ask.filled ? Math.min(CHEVRON.fillBroadOf * painted - half, painted - clear) : Math.min(CHEVRON.armL, painted - Math.max(CHEVRON.clearL, clear));
  // The open two are held in the outset's own room; a broad line may stand inside the card's own ends.
  if (!(arm > 0) || !(ask.filled || room > 0)) return false;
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
  // From one unit to the next of a train, and from one to the other of a lane's filled two.
  const step = CHEVRON.stepOf * painted * 2;
  // A unit: how many chevrons, and how far the last one's point stands behind the first's.
  const each = ask.filled ? 1 : CHEVRON.count;
  const tail = CHEVRON.gapL * (each - 1);
  // A lane's own: so many units, all whole inside the lines at the tell's first frame.
  const own = ask.train || !ask.filled ? 1 : CHEVRON.count;
  const from = back + long + tail + step * (own - 1);
  if (!(far >= from) || !Number.isFinite(from) || !Number.isFinite(far) || !Number.isFinite(step)) return false;
  const point = from + (far - from) * (p > 0 ? (p < 1 ? p : 1) : 0);
  // A train: a unit again at every step behind the lead one, each whole inside the lines at the attacker's
  // end (where the lead one stood at the tell's first frame), and never more than the named most.
  let units = own;
  if (ask.train && step > 0) units = Math.max(1, Math.min(CHEVRON.trainMost, 1 + Math.floor((point - from) / step + CHEVRON.hair)));
  before?.();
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
