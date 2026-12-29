// A SWEPT CONE'S EDGE (Castellan Vane's V1 Gate Sweep and V5 Banner Reversal; numbers.ts, SWEEP, PICK 75;
// the mapper's row O1474: "Castellan Vane's cones, lanes and rows are drawn as the generic mark").
// ONE CHILD THAT CAN BE LEFT OUT: paint.ts asks it of a cone whose item carries the word of it (SWEEP.word),
// and where it says no (or where it is taken out) the cone wears its crescent, or with a hole the fill from
// the hole outward, as before. WHO WRITES THE WORD (STATED, the lords builder's mail of Dec 6, 2026, 6:02 AM
// MT, agent/lords-held 62913c4e, in T52's list): the rules of V1 and V5; "W2 prints no mark", so on a cone
// with a hole a dev lay alone hands it by hand (dev/sweep-hand.ts) until the lead has looked at its sheet.
//
// THE PLAN (game-plan/ENEMIES-lords.md l.64, V1: "Tell: Cone, 1.25 s. A bright edge sweeps through the fill
// in the blade's direction"; l.108, V5: "A pale stripe sweeps in the opposite direction to V1"; l.113: "Stay
// out until the moving fill makes the reversal clear"; l.58: "the arc fill to show which side he sweeps";
// l.28: "A swept cone advances its leading edge across the arc"; GAME-PLAN-settings.md l.136: "an angle is
// not changed ... every line weight [is] not scaled"; l.137: "Every pale line is `Bright interior motion` at
// full strength, with the dark surround ... All of it lies inside the two edge lines. The order of painting
// is wash, fill, surround, pale lines, dark edge, pale edge").
//
// THE LEAD'S THREE CURES (Dec 6, 2026, 3:15 AM MT): "(a) the edge runs over the PAINTED fan, from its painted
// entering side to its painted far side: at 0 no fill, at the tell's end the whole painted fan filled, no
// pale band left at the far side. (b) the single pixels along the entering side's join: none. (c) the early
// fill is not fainter than today's fill at the same moment."
//
// THE EDGE'S WAY. The painted sides lie `under` outside the card's sides and beside them, so no one turn
// about the apex joins them. The edge SLIDES in from the painted entering side to the card's side, TURNS
// about the apex across the card's angle, and SLIDES out to the painted far side, at ONE speed measured at
// the card's reach: each slide takes the share `under` of the whole way `2 under + (the card's angle) r`
// (V1: about a fifteenth of the tell each). PICK (no line says how an edge crosses a strip beside the angle).
// While it slides it is the chord of the painted outline beside the side; while it turns it runs through the
// apex out to under the rim's pale line.
// THE EDGE'S INNER END (MARKS 175, Dec 8, 2026). THE FAULT: on a cone with no hole the line ended SQUARE IN THE
// OPEN, a free end of a pale line in its dark surround inside the fan, short of the rim: at the apex while it
// turned, and while it slid on the back line of the fan's middle. RULED (the lead, Dec 8, 2026, 4:11 PM MT, on
// his look at the held sheet of before beside after: "(a) YES: the edge is the whole chord of the painted fan
// and its inner end lies under the rims pale line at the round corner about the apex. (b) YES: on a cone
// wider than a quarter turn the line carried back ends at the other sides painted line."; it was the
// painter's pick, mailed 2:08 PM MT: no line of the plan says where the bright edge ends, and
// GAME-PLAN-settings.md l.137 has every pale line "inside the two edge lines"): the edge is the WHOLE CHORD of
// the painted fan along its line. Its inner end is carried
// back along the line to under the rim's pale line, as its far end lies: at the round corner about the apex;
// and on a fan wider than a quarter turn, where the line carried back leaves the fan beside a side (the first
// and the last part of the turn, and the slide beside it), at that side's painted line (`carried`, below).
// The line's place, its direction, its far end and the fill are not touched: the part carried back lies over
// the round apex and the strips as they stand, filled or not. A cone with a hole is not touched: its inner
// end lay under the hole's own pale line (MEASURED by the test at every tick, turning and sliding: MARKS 176).
// To undo: `carried` and its two calls in sweepFront.
//
// WHAT IT LAYS, in that order, after the cone's wash and before its two edges:
//   THE FILL (where asked): the core's colour at the core's whole strength, once on every place the edge
//     has crossed, none at the first frame:
//     - while the edge slides in, the part of the entering side's grown strip it has crossed (a `box`);
//     - once it is within the share `hideOf` of half its own breadth of the card's side, that strip whole,
//       its round corner and its half of the round apex (the wash's own three pieces of that side);
//     - while it turns, every whole slice of the card's angle behind it, each of TWO made shapes that never
//       change (a `sector` from the apex to the card's reach and a `sector` from there to under the rim),
//       and the part of the slice it stands in: the right triangle from the apex to the card's reach under
//       the edge (two `tri`s about the middle of its long side) and a `box` beyond it to under the rim,
//       whose short corner lies under the edge's own surround;
//     - while it slides out, the part of the far strip it has crossed, and once it is that near the painted
//       far side the far strip whole with its corner and its half of the apex.
//     NO PIECE ENDS ON THE MIDDLE OF ANOTHER'S SIDE (cure b; the cause of the bare pixels, STATED: the slice
//     of fd02c0e7 ran from the apex to under the rim along the entering side's box AND its corner, one line
//     with three ends): every piece is parted at the card's reach, so two that lie on one line share it end
//     for end, but under the rim's lines or the edge's surround, which are laid over it at full strength.
//   THE EDGE: one straight pale line of the rim's pale breadth in its dark surround.
// It makes no shape of its own for a frame: the made shapes of a whole tell are four (the corner, the half
// apex, a slice's two). It reads no clock: where the edge stands is the tell's share alone. It never throws.
//
// THE CONE WITH A HOLE (the Horned Warden's W2 Crooked Axe; the lead's ruling of Dec 6, 2026, 4:36 AM MT:
// "W2 Crooked Axe: SWEPT, a build of its own for the cone with the hole (the pocket under the haft stays
// unfilled)"; game-plan/ENEMIES-lords.md l.153: "Warn the outer 1.05 L to 2.5 L of a 100-degree sweep, with
// the unfilled pocket under the haft. A wedge moves left to right through the edge"). Where the hole stays
// open under the paint (shapes.ts, wedgeBuild: `band`) the same edge crosses the BAND between the hole and
// the reach, the same way and at the same one speed at the card's reach:
//   - the edge runs from under the hole's own pale line out to under the rim's; beside a side it is the chord
//     of the painted outline there, which ends on the hole with a round corner in the round apex's place;
//   - a side's grown strip runs from the hole to the reach, and whole it has its round corner at the reach and
//     its round corner on the hole (the wash's own three pieces of a band's side);
//   - a whole slice is THREE made shapes that never change, parted at the hole and at the reach (under the
//     hole's line to the hole, the hole to the reach, the reach to under the rim), so a strip's box and its
//     two corners share each of the slice's three sides end for end;
//   - the slice the edge stands in is, between the hole and the reach, a `box` as high as the edge stands at
//     the hole and on it the right triangle under the edge (two `tri`s about the middle of its long side);
//     inside the hole a `box` of that height, beyond the reach two, parted at that height: the three short
//     corners lie under the edge's own surround;
//   - NOTHING of it lies nearer the apex than the hole's painted edge: the pocket is never filled.
// The made shapes of a whole tell are four here too (the one corner, a slice's three).
//
// THE BEAM (the Winter Sovereign's F1 Boreal Sweep; the lead's ruling of Dec 6, 2026, 4:36 AM MT: "F1 Boreal
// Sweep: SWEPT, a stripe 0.75 L broad in the thin edge's place and NO fill behind it: only the beam hurts
// (l.389)"; game-plan/ENEMIES-lords.md l.387: "A 0.75 L bright preview stripe turns from the start edge to
// the stop edge inside the fan"; l.389: "A 0.75 L wide fixed-length beam sweeps the marked angle at steady
// pace; only the beam hurts"). Asked by the word of the beam after the sweep's (numbers.ts, SWEEP.asBeam)
// with the beam's breadth handed beside it (`part.wide`), on a cone with no hole narrower than a half turn:
//   - THE FAN is the plan's cone (the contract builder's mails of Dec 6, 2026, 11:58 AM and 12:03 PM MT;
//     src/sim/contract/marks.ts, inBeamPrint and markPadOf): the beam turns about the fan's own POINT, a
//     capsule whose middle line runs from half its breadth to the reach less half its breadth, from one side
//     of the fan to the other, the sides themselves included. So half of it hurts outside the cone at each
//     side and round about the point, and THE MARK IS THE PRINT (the lead's order of 11:59 AM MT: "the printed
//     fan is the plan s cone widened by half of part.wide a side and round about its point, the rim not moved
//     out"): its wash, its two edges and its pale line are laid on the print's grown outline from the tell's
//     first tick (shapes.ts, Card `pad`; paint.ts, printed), so what the tell prints covers every place the
//     live beam hurts. (Before this the fan was read as the rules' wider cone about the whole sweep, LORD 59,
//     and the foot lay up its middle.)
//   - THE TELL: one stripe in the thin edge's place, in the shape the rules' beam hurts in (its breadth,
//     from the foot to its length, round at both ends inside that length: src/sim/boss/lords/geometry.ts,
//     lane, READ; GAME-PLAN-settings.md l.154, the Bolt's track: "two ends are round, a half circle of the
//     track's width, and the surround follows round them"), `Bright interior motion` at full strength in the
//     front's dark surround (l.137; l.146 "Do not widen the hitbox": the card's breadth, not grown), each
//     laid once on every place (shapes.ts, fill). Its middle line turns about the foot from the card's entering
//     side's to its far side's at a steady pace (no slide: its middle line lies on the card's side at the
//     first frame and at the end, half of it outside the plan's cone and inside the print). NO fill is laid behind it;
//   - THE STRIKE: the whole fan's wash and rim (the mark's own painter) and the core at its whole strength
//     once on the beam's own shape where the rules hold it (`part.angle`, its middle line): only the beam hurts.
//     PICK (no line says what the live beam's ground wears): the strike's look of the thin edge's, on the
//     beam alone.
//
// THE BOUND OF THE LIVE PART (the lead's ruling of Dec 6, 2026, 10:16 AM MT on the swept cone as hand-set:
// "THE PART THAT HURTS NOW is the strongest thing in the mark ... in the strike the live part wears the live
// look a lane has when it strikes (its fill and its pale line), and its difference in light from the fan's
// wash is no less than a live lane's from its own tell"). A live lane wears the core once on its whole
// footprint over its wash, and its pale edge line along its outline (paint.ts, paintDanger). So in the
// strike the live part of a swept cone, the beam (F1) and the head's wedge (A6), wears beside its core:
//   - THE BEAM: a pale line of the rim's pale breadth inward from the beam's own outline, round its two
//     ends too, over the core (GAME-PLAN-settings.md l.146 "Do not widen the hitbox": inside the breadth the
//     rules' beam hurts in);
//   - THE HEAD'S WEDGE: that line inward from each of its two sides, from where the two fit side by side
//     (nearer the apex the wedge is narrower than two lines) to under the rim; its rim is the fan's own
//     pale edge, which stands.
// PICK (the ruling names the fill and the pale line): no dark line beside it; a live lane's dark edge lies
// outside its footprint, and here that is the fan's own wash. To undo: the two blocks named THE BOUND below.
// THE TWO FIGURES OF LIGHT are a sheet's, read from drawn pictures: UNKNOWN until the first built sheet.
// Static shapes alone (a box and two halves of a disc, for the surround, the stripe and the core each): no made shape at all.
import { SWEEP, chevronStep } from './numbers';
import { fill, stroke, type Card, type Lay } from './shapes';

/** The widths of a mark's paint that the edge reads, in L (paint.ts, Widths). */
interface Lines { readonly pale: number; readonly surround: number }

/**
 * How a cone's swept edge is asked. `turn`: 1, the edge crosses with the state's growing angle (clockwise
 * on the screen); -1, against it. `filled`: the fill behind the edge is laid. `beam`: the cone wears a
 * beam's stripe in the edge's place and no fill (the head of this file). `stepped`: Reduce Motion is on
 * (GAME-PLAN-settings.md l.103): the edge and its fill stand at the last of the data's steps the tell has
 * reached (numbers.ts, chevronStep). `head`: the strike lays the core on the head's wedge alone (numbers.ts,
 * SWEEP.asHead). `stripe`: the share of their strength a beam's stripe and its surround are laid at in the
 * tell: the share of the look the game wears (numbers.ts, SWEEP.stripeInGame), or of a look asked by name
 * for a sheet (SWEEP.stripeOf). `kept`: the strike keeps the tell's last fill on the whole fan and lays the
 * part crossed at full over it (numbers.ts, SWEEP.asKept): the look the game wears (SWEEP.strikeInGame), or
 * a look asked by name.
 */
export interface SweepAsk { readonly turn: 1 | -1; readonly filled: boolean; readonly stepped: boolean; readonly beam: boolean; readonly head: boolean; readonly stripe: number; readonly kept: boolean }

const HALF = Math.PI / 2;
const QUARTER = Math.PI / 4;
// A slice or a strip thinner than this is not laid (radians, L).
const NOTHING = 1e-9;

/**
 * What a word of an item's `mark` asks of the sweep, or null where it asks none: the word of the sweep
 * alone, or that word and, after a point each, the words of its way and of its look. A word with a part
 * this file does not know asks none: a cone so named wears its crescent.
 */
export function sweepAsk(mark: string | undefined, stepped: boolean): SweepAsk | null {
  if (typeof mark !== 'string') return null;
  const [first, ...rest] = mark.split('.');
  if (first !== SWEEP.word) return null;
  let turn: 1 | -1 = 1;
  let filled: boolean = SWEEP.filled;
  let beam = false;
  let head = false;
  let stripe: number = SWEEP.stripeOf[SWEEP.stripeInGame];
  let kept: boolean = SWEEP.strikeInGame === 'kept';
  for (const part of rest) {
    if (part === SWEEP.asAgainst) turn = -1;
    else if (part === SWEEP.asBeam) beam = true;
    else if (part === SWEEP.asHead) head = true;
    else if (part === SWEEP.asBare) filled = false;
    else if (part === SWEEP.asFilled) filled = true;
    else if (part === SWEEP.asSoft) stripe = SWEEP.stripeOf.soft;
    else if (part === SWEEP.asSofter) stripe = SWEEP.stripeOf.softer;
    else if (part === SWEEP.asFull) stripe = SWEEP.stripeOf.full;
    else if (part === SWEEP.asKept) kept = true;
    else if (part === SWEEP.asCrossed) kept = false;
    else return null;
  }
  return { turn, filled, stepped, beam, head, stripe, kept };
}

/** Where the edge stands: how far outside the entering side (`lam`), the angle crossed (`span`), how far outside the far side (`mu`). */
interface Stand { readonly lam: number; readonly span: number; readonly mu: number }

/** Where the edge stands at the share `p` of the tell: one speed at the card's reach (the head of this file). */
function standAt(r: number, half: number, under: number, p: number): Stand {
  const whole = 2 * half;
  const slide = under > NOTHING ? under / (2 * under + whole * r) : 0;
  if (p < slide) return { lam: under * (1 - p / slide), span: 0, mu: 0 };
  if (p > 1 - slide) return { lam: 0, span: whole, mu: Math.min(under, (under * (p - (1 - slide))) / slide) };
  return { lam: 0, span: slide < 0.5 ? (whole * (p - slide)) / (1 - 2 * slide) : whole, mu: 0 };
}

/** The frame of one side of a cone: `a` along the side from the apex, `b` across it, away from the card. */
interface Side { readonly line: number; readonly out: number; readonly ux: number; readonly uy: number; readonly nx: number; readonly ny: number }
function sideOf(line: number, out: number): Side {
  return { line, out, ux: Math.cos(line), uy: Math.sin(line), nx: Math.cos(out), ny: Math.sin(out) };
}

/**
 * The grown strip outside one side of the card, out to `to` of its breadth `under`; whole, with its round
 * corner and its half of the round apex (shapes.ts, fill: the wash's own three pieces of a side).
 */
function strip(core: Lay, x: number, y: number, r: number, hole: number, half: number, under: number, s: Side, from: number, to: number, whole: boolean, way: 1 | -1): void {
  if (!(to - from > NOTHING)) return;
  const mid = (from + to) / 2;
  const along = (hole + r) / 2;
  core('box', x + s.ux * along + s.nx * mid, y + s.uy * along + s.ny * mid, r - hole, to - from, s.line);
  if (!whole) return;
  core('sector', x + s.ux * r, y + s.uy * r, under, under, s.line + way * QUARTER, QUARTER, 0);
  if (hole > 0) {
    // A cone with a hole: the round corner where the side ends on the hole.
    core('sector', x + s.ux * hole, y + s.uy * hole, under, under, s.line + way * (Math.PI - QUARTER), QUARTER, 0);
    return;
  }
  const back = (HALF - half) / 2;
  if (back > NOTHING) core('sector', x, y, under, under, s.line + way * (HALF + back), back, 0);
}

/**
 * How far behind the apex a line leaves the painted fan of a cone with no hole: where it stands `under`
 * outside the card, under the middle of the rim's pale line (the head of this file, THE EDGE'S INNER END).
 * The line stands `off` outside one side and beside it (0: it runs through the apex) and makes the angle
 * `to` with the OTHER side, the one it nears behind the apex. Where that side lies no more than a quarter turn
 * from the line, or the line reaches the round corner about the apex first: at that corner. Else at the other
 * side's painted line, `under` outside it; and on a fan so near a half turn that the line runs beside that
 * side past its whole reach, at the round corner of its far end.
 */
function carried(r: number, under: number, off: number, to: number): number {
  const round = Math.sqrt(Math.max(0, under * under - off * off));
  const c = Math.cos(to);
  const s = Math.sin(to);
  if (!(c < 0) || round * -c <= off * s) return round;
  const beside = s > NOTHING ? (under + off * c) / s : Infinity;
  if (-beside * c - off * s <= r) return beside;
  return -r * c + Math.sqrt(Math.max(0, under * under - (off + r * s) * (off + r * s)));
}

/** The hole of a cone as the sweep reads it: the card's where it stays open under the paint (shapes.ts, wedgeBuild), else none. */
function holeOf(card: Extract<Card, { kind: 'wedge' }>, under: number): number {
  return card.hole - under > NOTHING && card.hole < card.r ? card.hole : 0;
}

/**
 * The fill of a swept cone from its entering side: the entering strip from `lam` outward (whole where `lam`
 * is 0), the card's angle to `span`, the far strip out to `mu`. `hide`: how near a side the edge must be for
 * that side's corner and half apex to be laid (they are laid whole). `each`: a slice's angle.
 */
function fillTo(core: Lay, card: Extract<Card, { kind: 'wedge' }>, under: number, turn: 1 | -1, st: Stand, hide: number, each: number, count: number): void {
  const { x, y, r, half, dir } = card;
  const hole = holeOf(card, under);
  const from = dir - turn * half;
  const enter = sideOf(from, from - turn * HALF);
  if (under > NOTHING) {
    if (st.lam <= hide) strip(core, x, y, r, hole, half, under, enter, 0, under, true, -turn as 1 | -1);
    else strip(core, x, y, r, hole, half, under, enter, st.lam, under, false, -turn as 1 | -1);
  }
  if (st.lam > 0) return;
  const most = r + under;
  const inner = r / most;
  const whole = Math.min(count, Math.floor(st.span / each + 1e-7));
  for (let i = 0; i < whole; i++) {
    const mid = from + turn * (i + 0.5) * each;
    if (hole > 0) {
      // Parted at the hole: a side's round corner on the hole shares the first of the three, its box the second.
      if (under > NOTHING) core('sector', x, y, hole, hole, mid, each / 2, (hole - under) / hole);
      core('sector', x, y, r, r, mid, each / 2, hole / r);
    } else core('sector', x, y, r, r, mid, each / 2, 0);
    if (under > NOTHING) core('sector', x, y, most, most, mid, each / 2, inner);
  }
  const rest = st.span - whole * each;
  if (whole < count && rest > 1e-7) {
    // The slice the edge stands in. Without a hole: the right triangle apex, the card's reach on the
    // slice's first side, and the place beside it under the edge, as two `tri`s about the middle of its
    // long side; and a `box` beyond the card's reach, as broad as the triangle's short side.
    // With a hole: between the hole and the reach a `box` as high as the edge stands at the hole (`low`)
    // and on it the right triangle under the edge; inside the hole a `box` of that height; beyond the reach
    // two, parted at that height. Every piece shares each of its sides with its neighbour end for end.
    const at = from + turn * whole * each;
    const s = sideOf(at, at + turn * HALF);
    const tan = Math.tan(rest);
    const low = hole * tan;
    const run = r - hole;
    const rise = run * tan;
    const put = (a: number, b: number, sx: number, sy: number, rot: number, shape: 'box' | 'tri'): void => core(shape, x + s.ux * a + s.nx * b, y + s.uy * a + s.ny * b, sx, sy, rot);
    if (hole > 0) {
      if (under > NOTHING) put(hole - under / 2, low / 2, under, low, at, 'box');
      put(hole + run / 2, low / 2, run, low, at, 'box');
    }
    put(hole + run / 2, low + rise / 4, rise / 2, run, s.out, 'tri');
    put(hole + run * 0.75, low + rise / 2, run / 2, rise, at + Math.PI, 'tri');
    if (under > NOTHING) {
      if (hole > 0) put(r + under / 2, low / 2, under, low, at, 'box');
      put(r + under / 2, low + rise / 2, under, rise, at, 'box');
    }
  }
  if (!(st.mu > 0) || !(under > NOTHING)) return;
  const end = dir + turn * half;
  const far = sideOf(end, end + turn * HALF);
  if (st.mu >= under - hide) strip(core, x, y, r, hole, half, under, far, 0, under, true, turn);
  else strip(core, x, y, r, hole, half, under, far, 0, st.mu, false, turn);
}

/** A slice's angle and how many make the card's: no wider than the look's, nor than the lines over its box's short and long corner hide. */
function slices(r: number, half: number, under: number, hide: number, cover: number): { each: number; count: number } {
  let most = SWEEP.sliceRad;
  if (under > NOTHING) most = Math.min(most, Math.atan(hide / under), Math.atan(Math.sqrt(2 * cover * (r + under)) / r));
  const count = Math.max(1, Math.ceil((2 * half) / (most > NOTHING ? most : SWEEP.sliceRad)));
  return { each: (2 * half) / count, count };
}

/**
 * The swept edge of a cone's tell at the share `p`, and its fill where asked, on a cone with no hole or with
 * one (the head of this file). `under`: how far outside the card what is translucent ends (under the middle
 * of the rim's pale line). Says whether it laid the edge:
 * false of a cone it cannot be laid on (no angle, no reach, a number that is none), which then wears its
 * crescent. `faded`: the edge's two layers at a strength under the whole, for the tell's last share.
 */
export function sweepFront(card: Extract<Card, { kind: 'wedge' }>, p: number, core: Lay, dark: Lay, pale: Lay, under: number, w: Lines, ask: SweepAsk, faded?: (strength: number) => { dark: Lay; pale: Lay }): boolean {
  const { x, y, r, half, dir } = card;
  if (!(half > 0) || !(half <= HALF) || !(r > 0) || !Number.isFinite(x + y + dir + r + under) || !(under >= 0)) return false;
  const share = ask.stepped ? chevronStep(p) : p > 0 ? (p < 1 ? p : 1) : 0;
  const st = standAt(r, half, under, share);
  const band = w.pale / 2 + w.surround;
  if (ask.filled) {
    const hide = SWEEP.hideOf * band;
    const { each, count } = slices(r, half, under, hide, SWEEP.hideOf * (w.pale / 2));
    fillTo(core, card, under, ask.turn, st, hide, each, count);
  }
  // The edge fades into the rim (numbers.ts, SWEEP.fadeOf): over the tell's last share its two parts lose
  // their strength evenly, and at the tell's end none is laid. Where no faded layer is handed: as built.
  let edgeDark = dark;
  let edgePale = pale;
  if (faded && SWEEP.fadeOf > 0) {
    const strength = (1 - share) / SWEEP.fadeOf;
    if (!(strength > NOTHING)) return true;
    if (strength < 1 - NOTHING) ({ dark: edgeDark, pale: edgePale } = faded(strength));
  }
  // The edge: beside a side, the chord of the painted outline there; turning, from under the rim's pale line
  // behind the apex (or from under the hole's own pale line) to under the rim (THE EDGE'S INNER END, the head
  // of this file).
  const hole = holeOf(card, under);
  let side: Side;
  let off = 0;
  let near = hole > 0 ? hole - under : -carried(r, under, 0, Math.max(st.span, 2 * half - st.span));
  let far = r + under;
  if (st.lam > 0 || st.mu > 0) {
    const way = st.lam > 0 ? -ask.turn : ask.turn;
    const line = dir + way * half;
    side = sideOf(line, line + way * HALF);
    off = st.lam > 0 ? st.lam : st.mu;
    const round = Math.sqrt(Math.max(0, under * under - off * off));
    near = hole > 0 ? hole - round : -carried(r, under, off, 2 * half);
    far = r + round;
  } else {
    const head = dir - ask.turn * half + ask.turn * st.span;
    side = sideOf(head, head + HALF);
  }
  const mx = x + side.ux * ((near + far) / 2) + side.nx * off;
  const my = y + side.uy * ((near + far) / 2) + side.ny * off;
  edgeDark('box', mx, my, far - near + w.surround * 2, w.pale + w.surround * 2, side.line);
  edgePale('box', mx, my, far - near, w.pale, side.line);
  return true;
}

/**
 * The part of a swept cone its blade has crossed, as its item carries it through the strike beside the
 * whole fan: the middle and the half angle of the live fan (asked of the contract as R-SWEEP-2).
 */
export interface SweepPart { readonly angle: number; readonly arc: number }

/** How near the part's first side must lie to the side the blade enters at (radians). */
const BEGINS = 1e-3;

/** What an item hands as the part crossed, or null where it hands none that can be read. */
export function sweepPart(it: unknown): SweepPart | null {
  const part = (it as { part?: unknown } | null)?.part;
  if (typeof part !== 'object' || part === null) return null;
  const { angle, arc } = part as { angle?: unknown; arc?: unknown };
  if (typeof angle !== 'number' || typeof arc !== 'number' || !Number.isFinite(angle) || !(arc > 0) || !Number.isFinite(arc)) return null;
  return { angle, arc };
}

/**
 * THE STRIKE OF A SWEPT CONE (the lead's row of Dec 6, 2026, 3:15 AM MT: "The strike of a swept cone keeps
 * the painted fan's outline to its end and fills the part crossed so far in the strike's look"). The item
 * is the WHOLE fan (so its wash and its two edges stand whole, laid by the mark's own painter); this lays
 * the fill of the part crossed, of the tell's own pieces: the entering side's grown strip whole, the card's
 * angle to the blade, and the far strip once the whole angle is crossed. PICK (no line says what a strike
 * that crosses wears inside): the core at its whole strength and no line (the blade itself is there), in the
 * place of the crescent a cone's strike wears. Says whether it laid it: false where the fill is not asked,
 * where the cone can hold none, or where the part does not begin at the side the blade enters at (the
 * strike is then laid as without the word).
 * THE LOOK THAT KEEPS THE TELL'S FILL (numbers.ts, SWEEP.asKept; the lead's order of Dec 6, 2026, 3:19 PM MT:
 * "the part swept takes the live colour at full, the rest stays at the strength of the last tick of the
 * tell, and the fill does NOT fall back at the tick the danger begins"): where it is asked and `full` is
 * handed (the core's colour at full strength), the core is laid first on the WHOLE painted fan, the tell's
 * last fill piece for piece, and `full` over it on the part crossed, the pieces the look of today lays
 * there. Each of the two once on every place; no made shape that the tell has not.
 */
export function sweepStrike(card: Extract<Card, { kind: 'wedge' }>, part: SweepPart, core: Lay, under: number, w: Lines, ask: SweepAsk, pale?: Lay, full?: Lay): boolean {
  const { x, y, r, half, dir } = card;
  if (!(half > 0) || !(half <= HALF) || !(r > 0) || !Number.isFinite(x + y + dir + r + under) || !(under >= 0)) return false;
  if (ask.head) {
    // THE HEAD (numbers.ts, SWEEP.asHead): the core once on the head's wedge alone, from the apex (or from
    // under the hole's own pale line) to under the rim; a wedge that reaches outside the card's angle is
    // not laid (the strike is then laid as without the word). One made shape for a strike: the wedge's angle
    // does not change.
    let off = part.angle - dir;
    off -= Math.round(off / (Math.PI * 2)) * Math.PI * 2;
    if (!(Math.abs(off) + part.arc <= half + BEGINS)) return false;
    const hole = holeOf(card, under);
    const most = r + under;
    core('sector', x, y, most, most, part.angle, part.arc, hole > 0 ? (hole - under) / most : 0);
    // THE BOUND (the head of this file): the pale line of a live lane on the wedge's two sides, inward from
    // each, over the core; its rim is the fan's own pale edge. From where the two lines fit side by side (or
    // from under the hole's line) to under the rim.
    const from = Math.max(hole > 0 ? hole - under : 0, w.pale / Math.tan(part.arc));
    if (pale && w.pale > 0 && most - from > NOTHING) {
      for (const side of [-1, 1]) {
        const e = part.angle + side * part.arc;
        const mid = (from + most) / 2;
        pale('box', x + Math.cos(e) * mid + Math.cos(e - side * HALF) * (w.pale / 2), y + Math.sin(e) * mid + Math.sin(e - side * HALF) * (w.pale / 2), most - from, w.pale, e);
      }
    }
    return true;
  }
  if (!ask.filled) return false;
  const whole = part.arc >= half - BEGINS;
  if (!whole) {
    // The part's first side, against the side the blade enters at.
    let off = part.angle - ask.turn * part.arc - (dir - ask.turn * half);
    off -= Math.round(off / (Math.PI * 2)) * Math.PI * 2;
    if (Math.abs(off) > BEGINS) return false;
  }
  const hide = SWEEP.hideOf * (w.pale / 2 + w.surround);
  const { each, count } = slices(r, half, under, hide, SWEEP.hideOf * (w.pale / 2));
  const crossed: Stand = { lam: 0, span: whole ? 2 * half : 2 * part.arc, mu: whole ? under : 0 };
  if (ask.kept) {
    // The rest: the tell's last fill, the whole painted fan; over it the part crossed, where a layer is
    // handed for it (none where the rest's own strength is already the part's: numbers.ts, sweepLiveOver).
    fillTo(core, card, under, ask.turn, { lam: 0, span: 2 * half, mu: under }, hide, each, count);
    if (full) fillTo(full, card, under, ask.turn, crossed, hide, each, count);
  } else fillTo(core, card, under, ask.turn, crossed, hide, each, count);
  return true;
}

/**
 * A beam as its item hands it beside the word (the head of this file): `wide`, its breadth in L; `angle`,
 * in the strike, its middle line as the rules hold it then (null where none is handed).
 */
export interface BeamPart { readonly wide: number; readonly angle: number | null }

/** What an item hands of its beam, or null where it hands no breadth that can be read. */
export function beamPart(it: unknown): BeamPart | null {
  const part = (it as { part?: unknown } | null)?.part;
  if (typeof part !== 'object' || part === null) return null;
  const { wide, angle } = part as { wide?: unknown; angle?: unknown };
  if (typeof wide !== 'number' || !(wide > 0) || !Number.isFinite(wide)) return null;
  return { wide, angle: typeof angle === 'number' && Number.isFinite(angle) ? angle : null };
}

/**
 * The foot a beam turns about and its length (the head of this file, THE FAN): the fan's own point and its
 * reach; null where the fan can hold none: one with a hole, one no narrower than a half turn, nor a beam
 * shorter than it is broad.
 */
function beamIn(card: Extract<Card, { kind: 'wedge' }>, wide: number): { fx: number; fy: number; long: number } | null {
  const { x, y, r, half, dir } = card;
  if (!(half > 0) || !(half < HALF) || !(r > 0) || card.hole > 0 || !(wide > 0) || !Number.isFinite(x + y + dir + r + wide)) return null;
  if (!(r > wide)) return null;
  return { fx: x, fy: y, long: r };
}

/** Whether a beam's middle line lies between the fan's two sides, the sides themselves included (BEGINS). */
function between(card: Extract<Card, { kind: 'wedge' }>, angle: number): boolean {
  if (!Number.isFinite(angle)) return false;
  let off = angle - card.dir;
  off -= Math.round(off / (Math.PI * 2)) * Math.PI * 2;
  return Math.abs(off) <= card.half + BEGINS;
}

/**
 * Whether a fan wears a beam as its item hands it: the fan can hold it and, in the strike, its middle line
 * is handed and lies between the fan's two sides. Where it does the mark is the PRINT (beamPad); where it
 * does not, the cone as without the word.
 */
export function beamHolds(card: Extract<Card, { kind: 'wedge' }>, beam: BeamPart, live: boolean): boolean {
  return beamIn(card, beam.wide) !== null && (!live || (beam.angle !== null && between(card, beam.angle)));
}

/** How far the print of a beam's fan reaches past the fan's two sides and round behind its point: half the beam's breadth (shapes.ts, Card, `pad`). */
export function beamPad(beam: BeamPart): number {
  return beam.wide / 2;
}

/** The beam at a middle line as a lane's card: the capsule whose round ends lie inside its length (geometry.ts, lane). */
function capsule(beam: { fx: number; fy: number; long: number }, line: number, wide: number): Extract<Card, { kind: 'lane' }> {
  const r = wide / 2;
  const ux = Math.cos(line);
  const uy = Math.sin(line);
  return { kind: 'lane', x: beam.fx + ux * r, y: beam.fy + uy * r, x2: beam.fx + ux * (beam.long - r), y2: beam.fy + uy * (beam.long - r), r };
}

/** Shared by the stripe and the ice on its advancing edge. */
export function beamBearing(card: Extract<Card, { kind: 'wedge' }>, p: number, ask: SweepAsk): number {
  const share = ask.stepped ? chevronStep(p) : p > 0 ? (p < 1 ? p : 1) : 0;
  return card.dir - ask.turn * card.half + ask.turn * 2 * card.half * share;
}

/**
 * The stripe of a beam's tell at the share `p` (the head of this file): its dark surround, then the stripe.
 * Says whether it laid it: false of a fan that can hold no such beam, which then wears its crescent.
 */
export function beamFront(card: Extract<Card, { kind: 'wedge' }>, p: number, dark: Lay, pale: Lay, w: Lines, ask: SweepAsk, wide: number): boolean {
  const beam = beamIn(card, wide);
  if (beam === null) return false;
  const stripe = capsule(beam, beamBearing(card, p, ask), wide);
  fill(dark, stripe, w.surround);
  fill(pale, stripe, 0);
  return true;
}

/**
 * The strike of a beam (the head of this file): the core once on the beam's box at its middle line `angle`,
 * and over it, where the pale layer and the lines' widths are handed, the pale line of a live lane.
 * Says whether it laid it: false where the fan can hold no such beam or the line lies outside the fan's two
 * sides (the strike is then laid as without the word).
 */
export function beamStrike(card: Extract<Card, { kind: 'wedge' }>, angle: number, core: Lay, wide: number, pale?: Lay, w?: Lines): boolean {
  const beam = beamIn(card, wide);
  if (beam === null || !between(card, angle)) return false;
  const live = capsule(beam, angle, wide);
  fill(core, live, 0);
  // THE BOUND (the head of this file): the pale line of a live lane inward from the beam's own outline, over the core.
  if (pale && w) stroke(pale, live, 0, Math.min(w.pale, wide / 2));
  return true;
}
