// THE LANE'S WAY A: TRAVELLING CHEVRONS (FX6-2, FX6-4; numbers.ts, CHEVRON, PICK 59 and PICK 61; the mapper's
// row O1630, "a danger lane has no sign of its way"; the lead's order of Dec 5, 2026, 11:58 AM MT: "the
// lanes travelling chevrons as a SHEET FIRST (way A ...; no arrowhead, the plan has no line for one)"; his
// ruling of 12:43 PM MT: "the train on a crossing (l.115 moving chevrons cover the crossing; FX6-4 shows
// one, two, three), red first").
// ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a lane's tell whose item carries a word of it
// (CHEVRON.word: the two; CHEVRON.train: a crossing's train), and where it says no (or where it is taken
// out) the lane wears way B's band as before.
//
// THE PLAN (game-plan/ENEMIES-behaviours.md l.48: "Chevrons point along the attack path and reach the far
// rim at release"; l.131: "two chevrons slide down the line and stop at the far rim"; l.115: "moving
// chevrons cover the crossing"; GAME-PLAN-settings.md l.103: "Fixed footprint with moving Way A chevrons";
// l.136: "A glyph's own size (a chevron's arms ...) and every line weight are not scaled"; l.137: "Every
// pale line is Bright interior motion at full strength, with the dark surround ... All of it lies inside
// the two edge lines. The order of painting is wash, fill, surround, pale lines, dark edge, pale edge").
//
// THE LOOK: the fixture's two open chevrons (research/round6/tools/mark_paint.py l.253 to l.255, l.284,
// l.285), each two straight arms that meet at a point on the lane's middle line, the point ahead along the
// lane's way; a pale line as broad as the rim's pale line in its dark surround, round at the point and at
// the arms' ends (the fixture's line is laid with a round joint, l.233: joint="curve"). No fill between the
// arms and no arrowhead. The lane's wash and its two edges are the lane's own and are not laid here; no
// band is laid under them (the footprint is fixed: the chevrons alone say how far the tell has run).
// THE TRAIN: the lead two travel as a lane's two do, and behind them the two stand again at every step
// (CHEVRON.stepOf of the painted breadth) for as long as they stand whole inside the two edge lines at the
// attacker's end: more come in there as the tell runs, and at release they cover the lane.
// It reads no clock: where they stand is the tell's share alone. It never throws.
import { CHEVRON } from './numbers';
import { laneFrame, type Card, type Lay } from './shapes';

/** The widths of a mark's paint that the chevrons read, in L (paint.ts, Widths). */
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }

/** How a lane's chevrons are asked. `train`: a crossing's train; else the two alone. */
export interface ChevronAsk { readonly train: boolean }

/** A lane's two alone (l.131). */
export const THE_TWO: ChevronAsk = { train: false };

/**
 * Lay a lane's chevrons at the share `p` of its tell (0 at its first frame, 1 at release): every dark
 * part first, then every pale one. `outsetL`: how far the paint is grown beyond the card (the plan's
 * outset). False, and nothing laid, where the lane cannot hold the two whole inside its two edge lines: the
 * caller lays way B's band then.
 */
export function laneChevrons(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, outsetL: number, w: Lines, ask: ChevronAsk = THE_TWO): boolean {
  const half = w.pale / 2;
  // The middle of a chevron's line comes no nearer the painted outline than keeps its surround clear of the
  // pale edge; an arm's end no nearer than the fixture keeps it from the card's edge.
  const clear = w.dark + w.pale + w.surround + half;
  const room = outsetL - clear;
  const arm = Math.min(CHEVRON.armL, card.r + outsetL - Math.max(CHEVRON.clearL, clear));
  if (!(room > 0) || !(arm > 0) || !(card.r >= 0)) return false;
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
  const from = back + long + CHEVRON.gapL * (CHEVRON.count - 1);
  if (!(far >= from) || !Number.isFinite(from) || !Number.isFinite(far)) return false;
  const point = from + (far - from) * (p > 0 ? (p < 1 ? p : 1) : 0);
  // A train: the two again at every step behind the lead two, each whole inside the lines at the attacker's
  // end (where the lead two stood at the tell's first frame), and never more than the named most.
  const step = CHEVRON.stepOf * (card.r + outsetL) * 2;
  let twos = 1;
  if (ask.train && step > 0 && Number.isFinite(step)) twos = Math.max(1, Math.min(CHEVRON.trainMost, 1 + Math.floor((point - from) / step + CHEVRON.hair)));
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const at = (a: number, b: number): [number, number] => [card.x + ux * a - uy * b, card.y + uy * a + ux * b];
  const run = Math.hypot(long, arm);
  const lean = Math.atan2(arm, long);
  const lay = (to: Lay, thick: number): void => {
    for (let j = 0; j < twos; j++) {
      for (let k = 0; k < CHEVRON.count; k++) {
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
  lay(dark, w.pale + w.surround * 2);
  lay(pale, w.pale);
  return true;
}
