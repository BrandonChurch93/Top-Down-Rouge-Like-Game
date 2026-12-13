// THE FISSURE'S CRACK AND ITS PALE HEAD (numbers.ts, FISSURE, PICK 81). ONE CHILD THAT CAN BE LEFT OUT:
// paint.ts asks it of a lane's tell that says the contract's word `fissure`, IN PLACE of way B's band, and
// where it says no (or where it is taken out) the lane wears the band as every lane does.
//
// THE PLAN: game-plan/ENEMIES-behaviours.md l.467 (Erupt, Burrower): "Tell: Fissure strip, 0.95 s. An
// outward-travelling bright fault runs along its long axis from the seam inside a fixed rectangular
// footprint"; game-plan/GAME-PLAN-settings.md l.134: "Art that stands for the danger itself (... a fissure's
// cracks ...) fills the painted footprint"; l.136: "a Fissure's crack and pale head ... Where the front is
// along its way is the same share of the painted footprint's length ... as the fixture's is of the card's;
// an angle is not changed. What the fixture keeps at a set distance from the shape's edge keeps that
// distance, in L, from the painted outline. A glyph's own size ... and every line weight are not scaled";
// l.137: "a Fissure's crack ... `Core stroke` at 0.82 strength. Every pale line is `Bright interior motion`
// at full strength, with the dark surround ... All of it lies inside the two edge lines. The order of
// painting is wash, fill, surround, pale lines, dark edge, pale edge"; the fixture
// (research/round6/tools/mark_paint.py, FX8-3).
//
// THE CRACK: the fixture's seven places joined by six straight stretches as wide as a pale line, laid
// through `core` (the core's colour at the stripe's strength). It does not move and it does not grow. Its
// two ends keep the fixture's distances from the painted outline's two ends, and never less than the two
// edge lines' breadth and half its own line; between them the places are spread as the fixture has them, across by the same ratio
// as along, or as far across as the two edge lines leave where that is less. At each bend the outer corner
// is filled flat by one triangle whose tip is the bend and whose two other corners are the two stretches'
// outer corners: the line is whole, and only the bend's inner corner wears the colour twice.
// THE HEAD: the fixture's slash, one pale stretch laid after a dark one that holds it with the surround's
// breadth on every side. Its run: from the fixture's first place on its card, `startL` from the CARD's first
// end (a Burrower's seam), to where its surround touches the far end's pale edge line, at release. It reads
// no clock: it stands at the tell's share alone, and with Reduce Motion at the data's step the tell has
// reached. It never throws.
import { FISSURE, chevronStep } from './numbers';
import { laneFrame, type Card, type Lay } from './shapes';

/** How a lane's tell wears the Fissure's form: `stepped`, Reduce Motion: the head stands at the data's step the tell has reached. */
export interface FissureAsk { readonly stepped: boolean }

/** How the word of an item's `mark` asks the Fissure's form, or null where it asks none (FISSURE.inGame false: no word asks it). */
export function fissureAsk(mark: string | undefined, reduce: boolean): FissureAsk | null {
  return FISSURE.inGame && mark === FISSURE.word ? { stepped: reduce } : null;
}

const FIRST = FISSURE.crack[0]!;
const LAST = FISSURE.crack[FISSURE.crack.length - 1]!;
// The crack's own length along the fixture's card, and the farthest it stands from the card's middle line.
const SPAN = LAST[0] - FIRST[0];
const MOST = Math.max(...FISSURE.crack.map(([, y]) => Math.abs(y)));
const [HEAD_FROM, HEAD_TO] = FISSURE.head;
const HEAD_LONG = Math.hypot(HEAD_TO[0] - HEAD_FROM[0], HEAD_TO[1] - HEAD_FROM[1]);
const HEAD_LEAN = Math.atan2(HEAD_TO[1] - HEAD_FROM[1], HEAD_TO[0] - HEAD_FROM[0]);
// The slash's own middle, about its place: along the strip and across it.
const HEAD_MID = [(HEAD_FROM[0] + HEAD_TO[0]) / 2, (HEAD_FROM[1] + HEAD_TO[1]) / 2] as const;

/**
 * A lane's Fissure at the share `p` of its tell (0 to 1): the crack through `core` (the core's colour at
 * the stripe's strength), then the head's surround through `dark` (the dark rim's colour at full strength)
 * and the head through `pale` (the bright colour at full strength). `outset`: how far the paint is grown
 * past the card; `lines`: the breadth of the two edge lines, in from the painted outline; `line`: the width
 * of a pale line; `surround`: the dark's breadth about the head.
 * False, and nothing laid, where the lane can hold no such form: no breadth, a number that is none, or a
 * head whose run, from its first place to where its surround touches the far end's pale edge line, is
 * shorter than the data's count of its own length.
 */
export function laneFissure(card: Extract<Card, { kind: 'lane' }>, p: number, core: Lay, dark: Lay, pale: Lay, outset: number, lines: number, line: number, surround: number, ask: FissureAsk): boolean {
  const { x, y, x2, y2, r } = card;
  if (!(r > 0) || !Number.isFinite(r) || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(x2) || !Number.isFinite(y2)) return false;
  if (!(outset >= 0) || !(lines >= 0) || !(line > 0) || !(surround >= 0) || !Number.isFinite(outset + lines + line + surround)) return false;
  const { len, turn, reach } = laneFrame(card);
  if (!Number.isFinite(len) || !Number.isFinite(turn) || !Number.isFinite(reach)) return false;
  const ux = Math.cos(turn);
  const uy = Math.sin(turn);
  // The painted footprint along the lane, from the card's first end: its first end and its length; and how
  // far from its middle line the paint inside its two edge lines reaches.
  const back = -(reach + outset);
  const long = len + (reach + outset) * 2;
  const room = r + outset - lines;
  if (!(long > 0) || !(room > 0)) return false;
  /** A place of the lane's own frame, `a` along it from the card's first end and `b` across it, in the picture. */
  const at = (a: number, b: number): [number, number] => [x + ux * a - uy * b, y + uy * a + ux * b];
  // The head's run, along the lane from the card's first end (its flat end, `reach` behind the lane's first
  // place): FROM the fixture's first place on its card, TO the farthest place at which each of the four
  // corners of its surround still lies inside the two edge lines at the far end (the painted outline is a
  // true offset: past the card's side a corner meets the round of its corner, not its flat end).
  const headAcross = HEAD_MID[1];
  const cl = Math.cos(HEAD_LEAN);
  const sl = Math.sin(HEAD_LEAN);
  const hl = HEAD_LONG / 2 + surround;
  const hw = line / 2 + surround;
  const inset = outset - lines;
  if (!(inset >= 0)) return false;
  const runFrom = -reach + FISSURE.startL + HEAD_MID[0];
  let runTo = Infinity;
  for (const [dl, dw] of [[hl, hw], [hl, -hw], [-hl, hw], [-hl, -hw]] as const) {
    const over = Math.abs(headAcross + sl * dl + cl * dw) - r;
    if (over > inset) return false;
    const far = len + reach + (over > 0 ? Math.sqrt(inset * inset - over * over) : inset);
    runTo = Math.min(runTo, far - (cl * dl - sl * dw));
  }
  if (!(runTo - runFrom >= FISSURE.leastRunHeads * HEAD_LONG)) return false;
  const headAt = (share: number): number => runFrom + (runTo - runFrom) * share;
  // The crack: its two ends as far from the painted ends as the fixture's are from the card's, and never
  // nearer than the two edge lines' breadth and half its own line (a stretch leans, and its flat end's
  // corner stands that much nearer the end than its place); across by the same ratio as along, or as far
  // as the two edge lines leave.
  const clear = lines + line / 2;
  const from = Math.max(FISSURE.endsL[0], clear);
  const to = Math.max(FISSURE.endsL[1], clear);
  const ratio = (long - from - to) / SPAN;
  if (!(ratio > 0)) return false;
  const across = Math.min(ratio, Math.max(0, room - line / 2) / MOST);
  const places = FISSURE.crack.map(([cx, cy]) => at(back + from + (cx - FIRST[0]) * ratio, cy * across));
  const ways: [number, number][] = [];
  for (let i = 0; i + 1 < places.length; i++) {
    const [ax, ay] = places[i]!;
    const [bx, by] = places[i + 1]!;
    const d = Math.hypot(bx - ax, by - ay);
    if (!(d > 0)) return false;
    ways.push([(bx - ax) / d, (by - ay) / d]);
  }
  for (let i = 0; i < ways.length; i++) {
    const [ax, ay] = places[i]!;
    const [bx, by] = places[i + 1]!;
    const [wx, wy] = ways[i]!;
    core('box', (ax + bx) / 2, (ay + by) / 2, Math.hypot(bx - ax, by - ay), line, Math.atan2(wy, wx));
    if (i + 1 === ways.length) break;
    // The bend at this stretch's far end: the outer corner, between the two stretches' flat ends, filled flat.
    const [nx, ny] = ways[i + 1]!;
    const turnTo = wx * ny - wy * nx;
    // No room across (row O2830): every place lies on the lane's middle line, so the crack is one straight
    // line and has no bend. Asked of `across` and not of the turn: on a lane askew the stretches' ways are
    // reckoned in the picture and differ by a rounding, which is no bend.
    if (turnTo === 0 || !(across > 0)) continue;
    const side = turnTo > 0 ? -1 : 1;
    // The two outer corners stand half a line from the bend, square to each stretch; the triangle's middle
    // line runs from between them to the bend.
    const ox = side * (-wy - ny) / 2;
    const oy = side * (wx + nx) / 2;
    const high = Math.hypot(ox, oy) * (line / 2);
    const base = Math.hypot(side * (-wy + ny), side * (wx - nx)) * (line / 2);
    if (!(high > 0) || !(base > 0)) continue;
    core('tri', bx + ox * (line / 4), by + oy * (line / 4), high, base, Math.atan2(-oy, -ox));
  }
  // The head, at the tell's share; with Reduce Motion at the data's step the tell has reached.
  const share = p > 0 ? (p < 1 ? p : 1) : 0;
  const [hx, hy] = at(headAt(ask.stepped ? chevronStep(share) : share), headAcross);
  dark('box', hx, hy, HEAD_LONG + surround * 2, line + surround * 2, turn + HEAD_LEAN);
  pale('box', hx, hy, HEAD_LONG, line, turn + HEAD_LEAN);
  return true;
}
