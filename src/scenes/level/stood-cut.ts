// NO LINE WHERE A RAISED SOLID STANDS (the lead's ruling of Dec 5, 2026, 7:43 AM MT: "the flip rides T48 ONLY
// TOGETHER WITH its cure, no line where a raised solid stands, red first, in the same hand-in"; the fault of
// the flip's own stills, said in its hand-in: the pale line of a danger mark ran over a ruin block and a
// pillar's foot). The line of a mark is listed after every body and after every solid that stands lower
// down than the bodies (kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 5; model.ts, the PICK at the
// line's block), so it was laid over the picture of a solid that stands on the mark, where the mark itself
// lies under that picture.
//
// THE CURE, on the scene's side alone: the view notes what every standing solid lays at full strength in
// this picture (as it notes a body's pictures for `sink.laidBox`, laid-box.ts), and lays a mark's line
// through a sink that lays every shape less those. The cut is the marks' part's own (src/world/marks/
// hole.ts: cutSink, lessOf, allOf), the one a hole, a wall and the maker's box cut the same line by, so a
// painter's line and the stand-in's are cut alike and no word of the contract is asked. A solid laid after
// the line (the part of one the knight is behind, laid after him) lies over it of itself.
//
// PICKS (the ruling names the fault and no measure), each the reading easiest to undo:
//  - WHAT STANDS: what an item of the kind `solid` lays at full strength, where its class stands (kinds.ts,
//    STANDING_SOLIDS, and the raised solid, BARRIER) and it is neither being cleared nor gone. A part laid
//    fainter lets the mark under it show, and the line stays over it: the contact shadow under a solid
//    (src/world/floors/things.ts, shadowOf), and the part over the foot of a solid that gives way to the
//    mark (the lead's ruling of Dec 4, 2026, 12:17 PM MT, BUILD-57, point 9 (a): "NO PART OF A DANGER MARK
//    IS HIDDEN BY A PROP"; the line is a part of the mark, and where the solid has given way the mark is
//    seen through it). The foot is never thinned (the same ruling, (1)), so no line lies on a foot. A light
//    laid over what is there (`add`) covers nothing and is not noted. To undo: `picture` and `shape` here.
//  - A PICTURE'S BOX: the stretch the frame holds of the picture (a trimmed frame's `trim`), turned as the
//    picture is turned; not the picture's own outline, which the scene cannot know. A line that crosses a
//    bare corner of that box is cut there too: a gap of the line beside the solid, never a line over it.
//  - A PICTURE WHOSE FRAME SAYS ITS TOPS (the keeper's row O1620: the line "ends short of the stone, in the
//    air"; src/contracts/world.ts, FrameStand.top): the box is taken strip by strip, each from where its
//    paint that hides begins down to the frame's foot (`standing`). A strip that holds none takes nothing.
//    One step for each run of strips of the SAME share and no slack between unlike ones: the cut is never
//    more than the contract calls standing, and never less. What stays as it was: a bare corner under the
//    paint, at the frame's foot (the contract says tops alone). To undo: view.ts, `lineTops`.
//  - A SHAPE (a stand-in's solid is shapes alone): a `box` as it is; a round one (`disc`, `discBig`, `half`)
//    as the whole round with ROUND_SIDES straight sides laid about it, so the cut is never inside the round
//    and at most the round's radius over cos(pi / ROUND_SIDES) from its middle. A half round is taken whole:
//    the stand-in lays one at each end of a band of its own width, where the other half lies in the band.
//    Any other shape of a solid is not noted.
// No number of the game: the three measures of the cut are the marks' part's own words (numbers.ts, STRIP;
// paint.ts, widths), as its painter sums them for the same line, and ROUND_SIDES is a measure of drawing.
import type { WorldSink } from '../../contracts/world';
import type { SolidClass } from '../../sim/contract/index';
import { BARRIER, STANDING_SOLIDS } from './kinds';
import type { DrawItem } from './kinds';
import { LINE_SHARE } from './standin-style';
import { isBarrierFoot, isStoneFoot } from './wall-foot';
import { allOf, cutSink, lessOf, sidesOf } from '../../world/marks/hole';
import type { Cutter, Hole } from '../../world/marks/hole';
import { STRIP, paintNumbers } from '../../world/marks/numbers';
import { widths } from '../../world/marks/paint';

/** The numbers a row holds: the middle, the way of its length, half its length, half its width (hole.ts, Hole), and whether it is round. */
const ROW = 7;
/** The numbers a step of a row holds (`standing`): its middle, half its length, half its width; its way is its row's. */
const STEP = 4;
/** How many straight sides are laid about a round shape. A measure of drawing, no number of the game. */
export const ROUND_SIDES = 16;

/**
 * Whether what an item lays is noted: a solid of a class that stands (kinds.ts, STANDING_SOLIDS: listed among
 * the bodies by its ground anchor) or a raised solid (BARRIER, which stands as they do), that is neither
 * being cleared by a lord's ring (it sinks and fades) nor gone (a raised solid's end lies flat).
 */
export function standsWhole(it: DrawItem): boolean {
  if (it.kind !== 'solid' || it.clearedAt !== undefined || it.brokenAt !== undefined) return false;
  // A raised solid's foot lies flat under the marks (wall-foot.ts, BARRIER_FOOT_FORM): it is no standing thing.
  if (isBarrierFoot(it)) return false;
  // A standing stone's foot too (wall-foot.ts, STONE_FOOT_FORM): the stone above it is the standing thing.
  if (isStoneFoot(it)) return false;
  return it.look === BARRIER || STANDING_SOLIDS.includes(it.look as SolidClass);
}

/** The stand-in's two rings that are a line of their own width (shapes.ts: from 1 less the share to 1), as a ring by its inner share, which the cut reads. */
const RINGS: Readonly<Record<string, number>> = { edge: 1 - LINE_SHARE.edge, edgeThin: 1 - LINE_SHARE.edgeThin };

/** What a standing solid laid, as the cut reads it: a box (hole.ts, Hole), or the round inside that box. */
export interface Stood extends Hole { readonly round: boolean }

/** The lines about a thing that stood, each `nx * x + ny * y` at most `c` inside it (hole.ts, lessOf). */
export function stoodSides(h: Stood): readonly [number, number, number][] {
  if (!h.round) return sidesOf(h);
  const out: [number, number, number][] = [];
  for (let k = 0; k < ROUND_SIDES; k++) {
    const turn = (k * 2 * Math.PI) / ROUND_SIDES;
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    // The way out of the round at this turn, in the ground's frame, and how far from the middle its line lies.
    const nx = h.ux * c - h.uy * s;
    const ny = h.uy * c + h.ux * s;
    out.push([nx, ny, nx * h.x + ny * h.y + Math.hypot(h.half * c, h.wide * s)]);
  }
  return out;
}

export class StoodPictures {
  /** The rows of this picture, ROW numbers each. */
  private readonly at: number[] = [];
  private count = 0;
  /** The first row of the item in hand: a part that lies inside an earlier one of the same item is not kept twice. */
  private first = 0;
  /**
   * The steps of the rows that are taken strip by strip (`standing`), STEP numbers each, and for every row
   * where its steps end in that list: a row with none of its own ends where the row before it ends, and is
   * taken whole.
   */
  private readonly steps: number[] = [];
  private stepCount = 0;
  private readonly stepEnd: number[] = [];
  /** The rows the kept sink was made for, and the measures it was made with: the same again is the same sink. */
  private readonly madeFor: number[] = [];
  private madeCount = -1;
  private readonly madeSteps: number[] = [];
  private readonly madeStepEnd: number[] = [];
  private madeOn: WorldSink | null = null;
  private madeTol = 0;
  private madeLap = 0;
  private made: WorldSink | null = null;

  /** A new picture: no solid has laid. */
  reset(): void {
    this.count = 0;
    this.first = 0;
    this.stepCount = 0;
  }

  /** A new item begins to lay. */
  begin(): void {
    this.first = this.count;
  }

  /** How many things of standing solids this picture holds so far. */
  get rows(): number {
    return this.count;
  }

  /**
   * A picture a standing solid laid: its four corners are the rectangle from (lx0, ly0) to (lx1, ly1) about
   * (x, y), in L, turned by `rot` about (x, y); `alpha` its strength. The two corners may be said either way
   * round (a mirrored picture runs the other way). A picture fainter than whole, or one with no width or no
   * height, is not kept.
   */
  picture(x: number, y: number, lx0: number, ly0: number, lx1: number, ly1: number, rot: number, alpha: number): void {
    if (!(alpha >= 1)) return;
    const ux = Math.cos(rot);
    const uy = Math.sin(rot);
    const mx = (lx0 + lx1) / 2;
    const my = (ly0 + ly1) / 2;
    this.keep(x + mx * ux - my * uy, y + mx * uy + my * ux, ux, uy, Math.abs(lx1 - lx0) / 2, Math.abs(ly1 - ly0) / 2, false);
  }

  /**
   * A picture a standing solid laid whose frame says where its paint begins, strip by strip
   * (FrameStand.top): `top` holds a share for each of its equal strips across the frame as packed, left to
   * right, counted down from the frame's top; 1 and more: the strip holds none.
   * All in the pixels of the whole picture, from its top left, before any turn or mirror: the frame as
   * packed is the stretch from (fu0, fv0) to (fu1, fv1), and what was laid of it (the whole of it, or a
   * piece) the stretch from (u0, v0) to (u1, v1). (px, py) is the anchor, and one pixel is `kx` L across and
   * `ky` L down (negative where the picture is mirrored); (x, y), `rot`, `alpha` as `picture` takes them.
   * Kept: the box about all its steps as one row, and each step, a run of strips of the same share from
   * that share down to the foot of what was laid. One step that is the whole of what was laid is a row as
   * `picture` keeps it. Nothing where no strip of what was laid holds paint.
   */
  standing(x: number, y: number, rot: number, alpha: number, kx: number, ky: number, px: number, py: number, fu0: number, fv0: number, fu1: number, fv1: number, u0: number, v0: number, u1: number, v1: number, top: readonly number[]): void {
    if (!(alpha >= 1)) return;
    const strips = top.length;
    const wide = (fu1 - fu0) / strips;
    const high = fv1 - fv0;
    if (!(strips > 0) || !(wide > 0) || !(high > 0)) return;
    const ux = Math.cos(rot);
    const uy = Math.sin(rot);
    const steps = this.steps;
    const from = this.stepCount;
    // The box about the steps, in the picture's pixels.
    let left = 0;
    let right = 0;
    let over = 0;
    for (let i = 0; i < strips; ) {
      const share = top[i]!;
      let j = i + 1;
      while (j < strips && top[j] === share) j++;
      if (share < 1) {
        const a = Math.max(u0, fu0 + i * wide);
        const b = Math.min(u1, j === strips ? fu1 : fu0 + j * wide);
        const c = Math.max(v0, fv0 + share * high);
        if (b > a && v1 > c) {
          // The step about the picture's place, in L, turned with the picture.
          const mx = ((a + b) / 2 - px) * kx;
          const my = ((c + v1) / 2 - py) * ky;
          const k = this.stepCount * STEP;
          steps[k] = x + mx * ux - my * uy;
          steps[k + 1] = y + mx * uy + my * ux;
          steps[k + 2] = Math.abs((b - a) * kx) / 2;
          steps[k + 3] = Math.abs((v1 - c) * ky) / 2;
          if (this.stepCount === from) { left = a; over = c; } else if (c < over) over = c;
          right = b;
          this.stepCount++;
        }
      }
      i = j;
    }
    const made = this.stepCount - from;
    if (made === 0) return;
    // One step alone is its own box: a row with no steps of its own.
    if (made === 1) this.stepCount = from;
    const mx = ((left + right) / 2 - px) * kx;
    const my = ((over + v1) / 2 - py) * ky;
    const rows = this.count;
    this.keep(x + mx * ux - my * uy, y + mx * uy + my * ux, ux, uy, Math.abs((right - left) * kx) / 2, Math.abs((v1 - over) * ky) / 2, false);
    // Not kept (it lies inside a whole part of this item): its steps go with it.
    if (this.count === rows) this.stepCount = from;
    else this.stepEnd[rows] = this.stepCount;
  }

  /**
   * A shape a standing solid laid, as the sink's `add` takes it: a `box` is `sx` long and `sy` wide about
   * (x, y); a round one has the radii `sx` and `sy`. Fainter than whole, or another shape: not kept.
   */
  shape(name: string, x: number, y: number, sx: number, sy: number, rot: number, alpha: number): void {
    if (!(alpha >= 1)) return;
    const round = name === 'disc' || name === 'discBig' || name === 'half';
    if (!round && name !== 'box') return;
    const k = round ? 1 : 1 / 2;
    this.keep(x, y, Math.cos(rot), Math.sin(rot), Math.abs(sx) * k, Math.abs(sy) * k, round);
  }

  private keep(x: number, y: number, ux: number, uy: number, half: number, wide: number, round: boolean): void {
    if (!(half > 0) || !(wide > 0)) return;
    const at = this.at;
    // The same middle, the same way and no larger than a part of this item of the same form: it lies inside it.
    // A part taken strip by strip is not whole: nothing lies inside it.
    for (let row = this.first; row < this.count; row++) {
      const k = row * ROW;
      if (this.stepsFrom(row) !== this.stepEnd[row]) continue;
      if (at[k] === x && at[k + 1] === y && at[k + 2] === ux && at[k + 3] === uy && at[k + 4]! >= half && at[k + 5]! >= wide && (at[k + 6] === 1) === round) return;
    }
    const k = this.count * ROW;
    // No steps of its own, till `standing` says otherwise.
    this.stepEnd[this.count] = this.stepCount;
    at[k] = x;
    at[k + 1] = y;
    at[k + 2] = ux;
    at[k + 3] = uy;
    at[k + 4] = half;
    at[k + 5] = wide;
    at[k + 6] = round ? 1 : 0;
    this.count++;
  }

  /** Where a row's steps begin in the list of steps: where the row before it ends. */
  private stepsFrom(row: number): number {
    return row > 0 ? this.stepEnd[row - 1]! : 0;
  }

  /** How many steps a row is taken by: 0 where it is taken whole. */
  stepsOf(row: number): number {
    return this.stepEnd[row]! - this.stepsFrom(row);
  }

  /** A step of a row, as the cut reads it: a box the way of its row. */
  stepAt(row: number, step: number): Stood {
    const k = row * ROW;
    const s = (this.stepsFrom(row) + step) * STEP;
    const at = this.at;
    const steps = this.steps;
    return { x: steps[s]!, y: steps[s + 1]!, ux: at[k + 2]!, uy: at[k + 3]!, half: steps[s + 2]!, wide: steps[s + 3]!, round: false };
  }

  /** What a row holds, as the cut reads it. */
  stoodAt(row: number): Stood {
    const k = row * ROW;
    const at = this.at;
    return { x: at[k]!, y: at[k + 1]!, ux: at[k + 2]!, uy: at[k + 3]!, half: at[k + 4]!, wide: at[k + 5]!, round: at[k + 6] === 1 };
  }

  /**
   * The sink a mark's line is laid through: `sink` itself where no standing solid has laid, else one that
   * lays every shape less what was noted so far. The cut sink reads everything else through to `sink` at the
   * asking (hole.ts, cutSink), and is kept and handed again while the rows, the sink and the measures are the
   * same (the solids of a field stand still), so a picture that follows another makes nothing.
   * The stand-in's line of a round mark is a ring of a shape of its own (table.ts, markLine: `edgeThin`),
   * which the cut lays as it came; where such a ring comes near a thing that stood it is laid as the same
   * ring by its inner share (`annulus`), which the cut reads. A ring near none is laid as it came.
   */
  lineSink<S extends WorldSink>(sink: S): S {
    if (this.count === 0) return sink;
    const w = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, true, sink.pixelL);
    const tol = w.pale * STRIP.rimOff;
    const lap = sink.pixelL !== undefined && sink.pixelL > 0 ? sink.pixelL * STRIP.lap : 0;
    if (this.made && this.madeOn === sink && this.madeTol === tol && this.madeLap === lap && this.same()) return this.made as S;
    const cutters: Cutter[] = [];
    for (let row = 0; row < this.count; row++) {
      const whole = lessOf(stoodSides(this.stoodAt(row)));
      const n = this.stepsOf(row);
      if (n === 0) {
        cutters.push(whole);
        continue;
      }
      // Taken strip by strip: the box about the steps is asked first, so a shape clear of it is laid as it came.
      const each: Cutter[] = [];
      for (let step = 0; step < n; step++) each.push(lessOf(sidesOf(this.stepAt(row, step))));
      const all = allOf(each);
      cutters.push({
        meets: (p, least) => whole.meets(p, least) && all.meets(p, least),
        parts: (p, least) => (whole.meets(p, least) ? all.parts(p, least) : [p]),
      });
    }
    const less = cutSink(sink, allOf(cutters), tol, lap, lap * STRIP.lapMost);
    const out = Object.create(less) as { add: WorldSink['add'] };
    out.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => {
      const inner = RINGS[shape];
      if (inner !== undefined && this.near(x, y, Math.max(Math.abs(sx), Math.abs(sy)), inner)) less.add('annulus', x, y, sx, sy, rot, colour, alpha, inner);
      else less.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
    };
    this.made = out as unknown as WorldSink;
    this.madeOn = sink;
    this.madeTol = tol;
    this.madeLap = lap;
    this.madeCount = this.count;
    const n = this.count * ROW;
    for (let i = 0; i < n; i++) this.madeFor[i] = this.at[i]!;
    for (let row = 0; row < this.count; row++) this.madeStepEnd[row] = this.stepEnd[row]!;
    const m = this.stepCount * STEP;
    for (let i = 0; i < m; i++) this.madeSteps[i] = this.steps[i]!;
    return this.made as S;
  }

  /** Whether the line of a ring of the radius `r` about (x, y), from its inner share out, comes within reach of a thing the kept sink was made for. */
  private near(x: number, y: number, r: number, inner: number): boolean {
    const at = this.madeFor;
    for (let k = 0; k < this.madeCount * ROW; k += ROW) {
      const d = Math.hypot(at[k]! - x, at[k + 1]! - y);
      const reach = Math.hypot(at[k + 4]!, at[k + 5]!);
      // Neither clear outside the ring nor clear inside its line.
      if (d <= r + reach && d + reach >= r * inner) return true;
    }
    return false;
  }

  /** Whether the rows of this picture are the rows the kept sink was made for, number for number. */
  private same(): boolean {
    if (this.madeCount !== this.count) return false;
    const n = this.count * ROW;
    for (let i = 0; i < n; i++) if (this.madeFor[i] !== this.at[i]) return false;
    for (let row = 0; row < this.count; row++) if (this.madeStepEnd[row] !== this.stepEnd[row]) return false;
    const m = this.stepCount * STEP;
    for (let i = 0; i < m; i++) if (this.madeSteps[i] !== this.steps[i]) return false;
    return true;
  }
}
