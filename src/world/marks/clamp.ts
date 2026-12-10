// THE CLAMP BOX'S TWO CLOSING SEAMS (numbers.ts, CLAMP, PICK 83). ONE CHILD THAT CAN BE LEFT OUT: paint.ts
// asks it of a lane's tell that says the contract's word `clamp`, IN PLACE of way B's band, and where it says
// no (or where it is taken out) the lane wears the band as every lane does.
//
// THE PLAN: game-plan/ENEMIES-behaviours.md l.319 ("Clamp box ... with two bright longitudinal seams closing
// inward across the fixed rectangle"), l.330 ("full fixed footprint with two longitudinal seams pinching
// toward the middle"), l.54; game-plan/GAME-PLAN-settings.md l.136 ("a Clamp's two seams closing on the
// centreline ... What the fixture keeps at a set distance from the shape's edge keeps that distance, in L,
// from the painted outline ... every line weight [is] not scaled"), l.137 ("Every pale line is `Bright
// interior motion` at full strength, with the dark surround ... All of it lies inside the two edge lines. The
// order of painting is wash, fill, surround, pale lines, dark edge, pale edge"); the fixture
// (research/round6/tools/mark_paint.py, FX8-2).
//
// WHAT IT LAYS: two dark stretches, then two pale ones, each pale one a pale line wide, along the box's
// length, in its dark one with the surround's breadth on every side; one to each side of the box's middle
// line, as far from it the one as the other. THEIR RUN: from `sideL` inside the painted side (no nearer than
// the surround on the side's pale edge line) to edge on edge on the middle line at release. THEIR LENGTH:
// each end `endsL` from the painted end (its surround clear of the end's pale edge line), and beside the
// round of a painted corner as long as the corner leaves the surround inside the two edge lines.
// It reads no clock: the seams stand at the tell's share alone, and with Reduce Motion at the data's step
// the tell has reached. It never throws.
import { CLAMP, chevronStep } from './numbers';
import { laneFrame, type Card, type Lay } from './shapes';

/** How a lane's tell wears the Clamp's form: `stepped`, Reduce Motion: the seams stand at the data's step the tell has reached. */
export interface ClampAsk { readonly stepped: boolean }

/** How the word of an item's `mark` asks the Clamp's form, or null where it asks none (CLAMP.inGame false: no word asks it). */
export function clampAsk(mark: string | undefined, reduce: boolean): ClampAsk | null {
  return CLAMP.inGame && mark === CLAMP.word ? { stepped: reduce } : null;
}

/**
 * A lane's Clamp at the share `p` of its tell (0 to 1): the two seams' surrounds through `dark` (the dark
 * rim's colour at full strength), then the two seams through `pale` (the bright colour at full strength).
 * `outset`: how far the paint is grown past the card; `lines`: the breadth of the two edge lines, in from
 * the painted outline; `line`: the width of a pale line; `surround`: the dark's breadth about a seam.
 * False, and nothing laid, where the lane can hold no such form: ends that are not square, no breadth, a
 * number that is none, no run, or a seam shorter than the data's least where it first stands.
 */
export function laneClamp(card: Extract<Card, { kind: 'lane' }>, p: number, dark: Lay, pale: Lay, outset: number, lines: number, line: number, surround: number, ask: ClampAsk): boolean {
  const { x, y, x2, y2, r } = card;
  if (!card.square) return false;
  if (!(r > 0) || !Number.isFinite(r) || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(x2) || !Number.isFinite(y2)) return false;
  if (!(outset >= 0) || !(lines >= 0) || !(line > 0) || !(surround >= 0) || !Number.isFinite(outset + lines + line + surround)) return false;
  const { len, turn, reach } = laneFrame(card);
  if (!Number.isFinite(len) || !Number.isFinite(turn) || !Number.isFinite(reach)) return false;
  // Half the card's length from flat end to flat end; how far the paint inside its two edge lines reaches
  // past the card (the round of a painted corner, inside the lines, has that radius); half a seam's breadth
  // with its surround.
  const half = len / 2 + reach;
  const inset = outset - lines;
  const thick = line / 2 + surround;
  if (!(half > 0) || !(inset >= 0)) return false;
  // Where a seam's middle stands, from the box's middle line: first the fixture's distance inside the
  // painted side, and no nearer it than its surround on the pale edge line; last half a line (the two pale
  // stretches edge to edge).
  const first = Math.min(r + outset - CLAMP.sideL, r + inset - thick);
  const last = line / 2;
  if (!(first - last >= line)) return false;
  // Half a seam's length at `b` from the middle line: the fixture's distance from the painted end, its
  // surround clear of the end's pale edge line; and where its surround's outer side lies beyond the card's
  // own side, no farther than the round of the painted corner leaves that side's two corners inside.
  const flat = half + outset - Math.max(CLAMP.endsL, lines + surround);
  const longAt = (b: number): number => {
    const over = b + thick - r;
    if (!(over > 0)) return flat;
    return Math.min(flat, half - surround + Math.sqrt(Math.max(0, inset * inset - over * over)));
  };
  if (!(longAt(first) * 2 >= CLAMP.leastLongL)) return false;
  const share = p > 0 ? (p < 1 ? p : 1) : 0;
  const run = ask.stepped && share < 1 ? chevronStep(share) : share;
  const b = first + (last - first) * run;
  const long = longAt(b);
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  // The box's middle: half its length along from the card's first place.
  const mx = x + ux * (len / 2);
  const my = y + uy * (len / 2);
  const seams: [number, number][] = [[mx - uy * b, my + ux * b], [mx + uy * b, my - ux * b]];
  for (const [sx, sy] of seams) dark('box', sx, sy, (long + surround) * 2, thick * 2, turn);
  for (const [sx, sy] of seams) pale('box', sx, sy, long * 2, line, turn);
  return true;
}
