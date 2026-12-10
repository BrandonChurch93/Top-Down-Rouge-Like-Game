// THE SPARK'S CURES BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `spark`): the sheet of
// the Dead Fuse's neutral spark (the lead's ruling of Dec 6, 2026, 6:58 AM MT: it "reads as dominoes"; "a
// sheet first: the spark as built beside one or two cures ..., nothing wired").
//
// NOTHING OF THE GAME IS CHANGED: the game's painter (paint.ts, brokenMark, the form `spark`) lays the spark
// as built. This page's painter stands on the register's line of the neutral marks (the row `warning`, the
// look `neutral`) and, asked a cure by its name, lays a mark that carries the word `spark` ITSELF, in the
// cure's form, through the same sink; every other item goes to the game's painter as it came. A cure the lead takes is built into paint.ts red
// first; this file is then no more than the sheet's record.
// SINCE MARKS 59 (the lead's ruling of Dec 6, 2026, 9:58 AM MT: cure 2) the game's painter lays the cure
// `small` itself, each star turned by its place, and SPARK holds its shares: the look `built` of this page is
// then cure 2, `small` here is the same star on the one bearing of the sheet, and `pointed` rides on SPARK's
// new shares (a small star of darts, which no sheet showed). The sheet of MARKS 57 is made anew only from
// the source of 5f22a094.
//
// Both cures keep what the plan and the rulings ask of a neutral cue (numbers.ts, SPARK and CUE: the cue's
// two colours, the graphite outside and the off-white within; separate pieces, never closed, nothing at the
// centre, inside the footprint; growing in the tell from a third of their length). They change the PIECE:
//   pointed   each ray a dart: its foot where the bar's inner end is, as broad as the bar and a third, and
//             its point where the bar's outer end is: no ray has a square end, and every one points away
//             from the death point, the way the spark grows;
//   small     each ray a lozenge, pointed at both ends, on a star half as large, drawn in to the death point
//             (the plan's l.303: "a neutral broken spark at the death point"), so that the sparks of a heap
//             stand apart.
// The shares are the page's own, shares of paint and no number of the game. A cure's piece is not cut by a
// wall here (the game's is): the sheet shows open ground.
import type { WorldPainter, WorldSink } from '../../../contracts/world';
import { BRACKET, CUE, NEUTRAL, SPARK, paintNumbers } from '../numbers';
import { NEUTRAL_LOOK, widths } from '../paint';
import { lookFor, register } from '../../index';

/** The cures a sheet asks by name. */
export type SparkCure = 'pointed' | 'small';

/**
 * The cures' shares: `broad`, a dart's breadth at its foot and a lozenge's at its middle in the cue's line
 * widths (a piece no broader than the bar would keep no pale within its dark edge); `small`, the star's shares of the
 * footprint's radius in the cure `small` (SPARK's own in the cure `pointed`); `unit`, the half breadth of
 * the scene's unit lozenge (src/scenes/level/shapes.ts, `diamond`: 0.36 of its length each way).
 */
const CURE = { broad: 1.3, small: { from: 0.12, long: 0.42, short: 0.28 }, unit: 0.36 } as const;

let cure: SparkCure | null = null;
let built: WorldPainter | null = null;
let handed = 0;

/** A lozenge from `from` to `to` along the bearing `a` about x, y: the dark one, and the pale one a dark edge within it on every side. */
function lozenge(sink: WorldSink, x: number, y: number, a: number, from: number, to: number, half: number, dark: number): void {
  const q = (to - from) / 2;
  if (!(q > 0) || !(half > 0)) return;
  const mid = (from + to) / 2;
  const cx = x + Math.cos(a) * mid;
  const cy = y + Math.sin(a) * mid;
  const rot = a - Math.PI / 2;
  sink.add('diamond', cx, cy, half / CURE.unit, q * 2, rot, NEUTRAL.outer, 1);
  // The same lozenge drawn in by `dark` at right angles to each side.
  const h = Math.hypot(half, q);
  const p2 = half - (dark * h) / q;
  const q2 = q - (dark * h) / half;
  if (p2 > 0 && q2 > 0) sink.add('diamond', cx, cy, p2 / CURE.unit, q2 * 2, rot, NEUTRAL.inner, 1);
}

/** A dart from its foot at `from` to its point at `to` along the bearing `a` about x, y: the dark one, and the pale one a dark edge within it on every side. */
function dart(sink: WorldSink, x: number, y: number, a: number, from: number, to: number, half: number, dark: number): void {
  const long = to - from;
  if (!(long > 0) || !(half > 0)) return;
  const at = (d: number): [number, number] => [x + Math.cos(a) * d, y + Math.sin(a) * d];
  const [cx, cy] = at((from + to) / 2);
  sink.add('tri', cx, cy, long, half * 2, a, NEUTRAL.outer, 1);
  // The triangle within, `dark` from each side: the same triangle drawn in about the middle of its inner circle.
  const inner = (half * 2 * long) / (half * 2 + 2 * Math.hypot(long, half));
  const k = 1 - dark / inner;
  if (!(k > 0)) return;
  const [px, py] = at(from + dark + (long * k) / 2);
  sink.add('tri', px, py, long * k, half * 2 * k, a, NEUTRAL.inner, 1);
}

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  if (cure === null || it.line || it.look !== NEUTRAL_LOOK || it.mark !== 'spark' || !(it.size > 0)) {
    built(it, sink);
    return;
  }
  handed++;
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const w = widths(n, sink.pointL, false, sink.pixelL);
  const r = it.size;
  const s = cure === 'small' ? CURE.small : SPARK;
  const from = r * s.from;
  // The cue's line as the game's painter measures it (paint.ts, brokenMark: no wider than the floor between two strokes at their inner ends).
  const wide = Math.min(w.dark * CUE.widthInDarks, Math.min(r, (Math.PI * 2 * from) / SPARK.rays) * BRACKET.mostOfRoom);
  if (!(wide > 0)) return;
  const dark = Math.min(w.dark, wide / CUE.widthInDarks);
  const live = it.form === 'live';
  const run = live ? 1 : it.t > 0 ? Math.min(it.t, 1) : 0;
  for (let i = 0; i < SPARK.rays; i++) {
    const a = (CUE.firstDeg * Math.PI) / 180 + (Math.PI * 2 * i) / SPARK.rays;
    const to = from + (r * (i % 2 === 0 ? s.long : s.short) - from) * (SPARK.grown + (1 - SPARK.grown) * run);
    if (to - from > dark * 2) (cure === 'small' ? lozenge : dart)(sink, it.x, it.y, a, from, to, (wide * CURE.broad) / 2, dark);
  }
};

/** From now on lay every spark in the cure named (`null`: the game as built). To be called once the door was. */
export function sparkOver(to: SparkCure | null): void {
  if (to !== null && to !== 'pointed' && to !== 'small') throw new Error(`There is no cure of the spark named "${String(to)}": pointed, small`);
  cure = to;
  if (to === null) return;
  const stands = lookFor('warning', NEUTRAL_LOOK, 'tell');
  if (stands === null || stands === over) return;
  built = stands;
  register('warning', NEUTRAL_LOOK, 'tell', over);
  register('warning', NEUTRAL_LOOK, 'live', over);
}

/** How many sparks the page laid in a cure since it began. */
export const sparksHanded = (): number => handed;
