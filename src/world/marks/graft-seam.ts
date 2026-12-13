// THE SEAM OF CROSSED GRAFT (Q6; the keeper's row O1835; game-plan/boss-cards/LA2-blackwood-weald.md l.32:
// "A dashed seam `sentinel.graft.seam_L` = 1.6 L long has hoof ticks on both sides"; "Lock the seam on clear
// floor ...; light the nearer side's ticks first"; l.33: "No damage, solid wall or slow. At the first
// crossing through the seam, thin pale roots follow under the horse and the far ticks turn into return
// arrows"; numbers.ts, GRAFT_SEAM, PICKS 204 to 206). All of it is code. A WORKING PICTURE (the GUARD of Dec
// 9, 2026: Land 2's look is judged after the look sample): no look is called finished.
//
// It reaches the painter as an item of the row `warning` whose look is the ground's word (src/contracts/
// world.ts, "On a warning whose `look` is the kind of a fight's neutral ground"; src/sim/boss/breaker-la2.ts,
// seamGround): `x`, `y` and `x2`, `y2` the seam's two ends, `value` the side the rider stood on at the lock
// (1 or -1 by the ends' order, 0 where none is told), `state` the word of a crossing ridden (absent: none
// yet). One item a seam; the scene lists it for exactly as long as the fight says it.
//
// WHAT IS LAID, in the neutral cue's two colours and no other (numbers.ts, NEUTRAL: the graphite, and the
// off-white a dark edge within it), each part whole:
//   - THE SEAM: dashes of the cue's line from end to end, a whole dash at each end;
//   - THE HOOF TICKS: beside each dash's middle a short stroke at right angles on each side, clear of the
//     seam's line. The nearer side's are lit (the off-white within); the far side's stand in the graphite
//     alone until the crossing (PICK 205);
//   - CROSSED: in the place of each far tick a return arrow, a head that points at the seam;
//   - RETURNED: the arrows are answered: ticks stand on both sides again, all lit (PICK 206).
// IT READS NO CLOCK (LEAD-RULINGS.md LR161: "Neutral effects have no countdown to damage"): the same parts
// at every tick, so Reduce Motion changes nothing of it. It reads no chance and keeps no memory.
// NOT DONE HERE: the roots (l.32 "the shoots are drawn as roots"; l.33 "thin pale roots follow under the
// horse", "the second root ... loops across the first", "the two tips meet end to end"): the item says no
// place of the horse and no shoot; asked of the scene's builder. No cut at a wall: the scene says none on a
// ground (model.ts, fightGrounds, NOT DONE), and the seam is locked "on clear floor" (l.32).
// It never throws: an item with no two ends or of no length lays nothing; a word of state it does not know
// is painted as the first state; a side that is none told lights both sides and lays no arrow.
import type { WorldItem, WorldSink } from '../../contracts/world';
import { CUE, GRAFT_SEAM, NEUTRAL, paintNumbers } from './numbers';
import { widths } from './paint';

/** No measure of the game: a count that lies on a whole number to this share is that number. */
const HAIR = 1e-9;

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** The row `warning`, the look `seam`. */
export function graftSeam(it: WorldItem, sink: WorldSink): void {
  const { x, y, x2, y2 } = it;
  if (!finite(x) || !finite(y) || !finite(x2) || !finite(y2)) return;
  const len = Math.hypot(x2 - x, y2 - y);
  if (!(len > 0) || !Number.isFinite(len)) return;
  // The cue's line, as an entry mark wears it: so many dark edges broad, the off-white one dark edge within.
  const dark = widths(paintNumbers(sink.highlightAttacks, sink.markPalette), sink.pointL, false, sink.pixelL).dark;
  const wide = dark * CUE.widthInDarks;
  if (!(dark > 0) || !Number.isFinite(wide)) return;
  const g = GRAFT_SEAM;
  const ux = (x2 - x) / len;
  const uy = (y2 - y) / len;
  const way = Math.atan2(uy, ux);
  // The dashes: as many whole ones as the seam holds with the gap between them, the first at the first end
  // and the last at the last; a seam shorter than one dash is one dash of its own length.
  const n = Math.max(1, Math.floor((len + g.gapL) / (g.dashL + g.gapL) + HAIR));
  const dash = n > 1 ? g.dashL : Math.min(len, g.dashL);
  const step = n > 1 ? (len - dash) / (n - 1) : 0;
  const first = n > 1 ? dash / 2 : len / 2;
  // The sides: the nearer is the item's, where one is told.
  const told = it.value === 1 || it.value === -1;
  const crossed = told && it.state === g.crossed;
  const allLit = !told || it.state === g.returned;
  // A tick's (and an arrow's) middle, off the seam's line: its near end stands clear of the line's side.
  const off = wide / 2 + g.tickClearL + g.tickLongL / 2;
  const graphite: (() => void)[] = [];
  const pale: (() => void)[] = [];
  const box = (cx: number, cy: number, long: number, broad: number, rot: number): void => {
    graphite.push(() => sink.add('box', cx, cy, long, broad, rot, NEUTRAL.outer, 1));
    if (long - dark * 2 > 0 && broad - dark * 2 > 0) pale.push(() => sink.add('box', cx, cy, long - dark * 2, broad - dark * 2, rot, NEUTRAL.inner, 1));
  };
  for (let i = 0; i < n; i++) {
    const m = first + i * step;
    const mx = x + ux * m;
    const my = y + uy * m;
    box(mx, my, dash, wide, way);
    for (const side of [1, -1]) {
      // The side 1 of the rules (src/sim/contract/types.ts, FightGround.side) lies to the left of the ends' order.
      const nx = -uy * side;
      const ny = ux * side;
      const cx = mx + nx * off;
      const cy = my + ny * off;
      const out = Math.atan2(ny, nx);
      if (crossed && side === -it.value) {
        // The return arrow: a head from the tick's far end to its near end, its point at the seam.
        const high = g.tickLongL;
        const half = g.arrowWideL / 2;
        graphite.push(() => sink.add('tri', cx, cy, high, half * 2, out + Math.PI, NEUTRAL.outer, 1));
        // The same head drawn in by the dark edge at right angles to each of its three sides: the share of
        // it about the middle of the circle that touches them (paint.ts, cueFang).
        const k = 1 - (dark * (half + Math.hypot(half, high))) / (half * high);
        if (k > 0) {
          const base = off + high / 2 - dark;
          const at = base - (k * high) / 2;
          pale.push(() => sink.add('tri', mx + nx * at, my + ny * at, k * high, k * half * 2, out + Math.PI, NEUTRAL.inner, 1));
        }
        continue;
      }
      if (allLit || side === it.value) box(cx, cy, g.tickLongL, wide, out);
      else graphite.push(() => sink.add('box', cx, cy, g.tickLongL, wide, out, NEUTRAL.outer, 1));
    }
  }
  // Every graphite part first, then every off-white: no dark edge lies over a pale line.
  for (const lay of graphite) lay();
  for (const lay of pale) lay();
}
