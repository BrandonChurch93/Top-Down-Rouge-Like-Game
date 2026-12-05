// THE LANE'S WAY A: TWO TRAVELLING CHEVRONS (FX6-2, FX6-4; numbers.ts, CHEVRON and PICK 59; the mapper's
// row O1630, "a danger lane has no sign of its way"; the lead's order of Dec 5, 2026, 11:58 AM MT: "the
// lanes travelling chevrons as a SHEET FIRST (way A ...; no arrowhead, the plan has no line for one)").
// ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a lane's tell whose item carries the word
// (CHEVRON.word), and where it says no (or where it is taken out) the lane wears way B's band as before.
//
// THE PLAN (game-plan/ENEMIES-behaviours.md l.48: "Chevrons point along the attack path and reach the far
// rim at release"; l.131: "two chevrons slide down the line and stop at the far rim"; GAME-PLAN-settings.md
// l.103: "Fixed footprint with moving Way A chevrons"; l.136: "A glyph's own size (a chevron's arms ...) and
// every line weight are not scaled"; l.137: "Every pale line is Bright interior motion at full strength,
// with the dark surround ... All of it lies inside the two edge lines. The order of painting is wash, fill,
// surround, pale lines, dark edge, pale edge").
//
// THE LOOK: the fixture's two open chevrons (research/round6/tools/mark_paint.py l.253 to l.255, l.284,
// l.285), each two straight arms that meet at a point on the lane's middle line, the point ahead along the
// lane's way; a pale line as broad as the rim's pale line in its dark surround, round at the point and at
// the arms' ends (the fixture's line is laid with a round joint, l.233: joint="curve"). No fill between the
// arms and no arrowhead. The lane's wash and its two edges are the lane's own and are not laid here; no
// band is laid under them (the footprint is fixed: the chevrons alone say how far the tell has run).
// It reads no clock: where the two stand is the tell's share alone. It never throws.
import { CHEVRON } from './numbers';
import { laneFrame, type Card, type Lay } from './shapes';

/** The widths of a mark's paint that the chevrons read, in L (paint.ts, Widths). */
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }

/**
 * Lay a lane's two chevrons at the share `p` of its tell (0 at its first frame, 1 at release): every dark
 * part first, then every pale one. `outsetL`: how far the paint is grown beyond the card (the plan's
 * outset). False, and nothing laid, where the lane cannot hold the two whole inside its two edge lines: the
 * caller lays way B's band then.
 */
export function laneChevrons(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, outsetL: number, w: Lines): boolean {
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
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  const at = (a: number, b: number): [number, number] => [card.x + ux * a - uy * b, card.y + uy * a + ux * b];
  const run = Math.hypot(long, arm);
  const lean = Math.atan2(arm, long);
  const lay = (to: Lay, thick: number): void => {
    for (let k = 0; k < CHEVRON.count; k++) {
      const tip = point - CHEVRON.gapL * k;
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
  };
  lay(dark, w.pale + w.surround * 2);
  lay(pale, w.pale);
  return true;
}
