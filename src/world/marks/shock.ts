// THE TICKS OF A SHOCKWAVE RING, WAY A (numbers.ts, SHOCK_TICKS, PICK 78). ONE CHILD THAT CAN BE LEFT OUT:
// paint.ts asks it of a ring's tell whose item carries the word, IN PLACE of the shockwave's growing fill, its
// head's arc and its glow, and where it says no (or where it is taken out) the mark wears what it wears
// without the word.
//
// THE PLAN (game-plan/ENEMIES-bosses.md l.280, card B3 Quake Stomp: "Short ticks run outward along the band";
// game-plan/ENEMIES-behaviours.md l.52: "The preview shows which way the damaging band will travel and when it
// will start. The fixed footprint includes the entire path and leaves any safe wedge unfilled";
// game-plan/GAME-PLAN-settings.md l.136, l.137).
//
// WHAT IT LAYS: pale arrowheads (the game's tick, the Dive's own: dive.ts), each in its round dark surround,
// IN THREES (PICK 82, MARKS 197): on three circles about the mark's middle, one behind another, the same ways
// from the middle on each, a step apart on a circle, each pointing outward; none where the card has no ground
// (a gap). The circles grow as one with the share of the run that is handed in: no circle comes in or goes
// out during the tell. A ring too short for three wears two, or one. The footprint, its wash and its two edge
// lines are not touched.
// It reads no clock and no item: the run's share is handed in (paint.ts, ticksOf). It never throws.
import { headSurround } from './dive';
import { SHOCK_TICKS } from './numbers';
import type { Card, Lay } from './shapes';

const TURN = Math.PI * 2;
const HALF = Math.PI / 2;
const RAD = Math.PI / 180;

/** The widths of a mark's paint that the form reads, in L (paint.ts, Widths). */
interface Lines { readonly dark: number; readonly pale: number; readonly surround: number }

/**
 * How a ring holds the ticks: `angles`, the way of each from the mark's middle; `rows`, how many circles of
 * them, one behind another, `gap` apart; `from` and `to`, the radius of the FIRST circle (the farthest out;
 * their middles stand on it) at the run's first step and at its last.
 */
export interface TicksRoom { readonly angles: readonly number[]; readonly from: number; readonly to: number; readonly rows: number; readonly gap: number }

/**
 * Whether a mark can wear the ticks, and how: a round mark, a ring with a gap or an arc of a ring (a wedge
 * with a hole, or wider than a half turn), on which the ticks have SHOCK_TICKS.leastRunHeads of their own
 * length to run between where they first stand whole and the rim. Null: it wears what it wears without the word
 * (also a card with a number that is none or without end: its place, its radius, its hole, a wedge's way or half angle).
 */
export function ticksRoom(card: Card, outsetL: number, w: Lines): TicksRoom | null {
  if (card.kind === 'lane') return null;
  if (card.kind === 'wedge' && !(card.hole > 0) && !(card.half > HALF)) return null;
  const long = SHOCK_TICKS.headLongL;
  const across = SHOCK_TICKS.headAcrossL;
  const step = SHOCK_TICKS.stepDeg * RAD;
  // A wedge's way and half angle are asked with the other numbers (MARKS 218: a way that was no number laid
  // every arrowhead at a place that is no number, and a half that was none wore a whole ring's ways).
  const ways = card.kind === 'wedge' ? card.dir + card.half : 0;
  if (!Number.isFinite(card.x + card.y + card.r + card.hole + outsetL + w.surround + ways) || !(w.dark > 0) || !(w.pale > 0) || !(w.surround >= 0) || !(step > 0) || !(long > 0) || !(across > 0)) return null;
  // The band's angle: a whole turn on a round mark and on a wedge whose gap is none.
  const span = card.kind === 'wedge' && card.half < Math.PI ? card.half * 2 : TURN;
  if (!(span > 0)) return null;
  const whole = span >= TURN;
  const count = Math.max(1, Math.floor(whole ? TURN / step + 1e-9 : span / step + 1e-9));
  // Between two ticks: the fixture's step, and on a whole ring the turn shared evenly.
  const between = whole ? TURN / count : step;
  // From the band's side to the first tick (the row centred), and half the room a tick has to each side of it.
  const margin = whole ? between / 2 : (span - (count - 1) * between) / 2;
  const lean = Math.min(margin, between / 2, HALF);
  const first = card.kind === 'wedge' && !whole ? card.dir - card.half + margin : -HALF;
  const angles: number[] = [];
  for (let k = 0; k < count; k++) angles.push(first + k * between);
  // The hole's pale line, its inner side (none where the hole is painted closed).
  const open = card.hole - outsetL;
  const lines = open > 0 ? open + w.dark + w.pale : 0;
  // The farthest place of a tick from the mark's middle is its point: at the run's end its surround touches the
  // CARD's own edge, the last ground the band hurts. The painted rim lies the outset beyond it, and on the Quake
  // (its band runs "out to the ring wall", ENEMIES-bosses.md l.280) under the ring's wall: a tick run to the
  // painted rim is hidden by the palisade before the tell ends (MARKS 194, the sheet's first stills).
  const to = card.r - w.surround - long / 2;
  // The nearest is the middle of its base: at the run's first step its surround stands on the hole's pale line,
  // or, farther out, where the two corners of its base with their surround stand inside its own share of the
  // band's angle: clear of its neighbours and of the band's two sides.
  const apart = lean < HALF ? long / 2 + (across / 2 + w.surround) / Math.sin(lean) : 0;
  const base = Math.max(lines + w.surround + long / 2, apart);
  // In threes, where the ring is long enough: the LAST circle stands at `base` at the run's first step, the
  // others a gap apart before it, and the first still has its run to the card's edge. Else two, else one.
  const gap = SHOCK_TICKS.rowGapL;
  let rows = gap > 0 && SHOCK_TICKS.rows >= 1 ? Math.floor(SHOCK_TICKS.rows) : 1;
  while (rows > 1 && !(to - (base + (rows - 1) * gap) >= long * SHOCK_TICKS.leastRunHeads)) rows--;
  const from = base + (rows - 1) * gap;
  if (!(to - from >= long * SHOCK_TICKS.leastRunHeads)) return null;
  return { angles, from, to, rows, gap };
}

/**
 * The ticks at the share `run` of their run (0: the last circle where its ticks first stand whole; 1: the
 * first at the card's edge): every surround through `dark`, then every arrowhead through `pale`.
 */
export function shockTicks(card: Card, run: number, room: TicksRoom, dark: Lay, pale: Lay, surround: number): void {
  if (card.kind === 'lane') return;
  const p = run > 0 ? (run < 1 ? run : 1) : 0;
  const r = room.from + (room.to - room.from) * p;
  const long = SHOCK_TICKS.headLongL;
  const across = SHOCK_TICKS.headAcrossL;
  const at: { x: number; y: number; a: number }[] = [];
  for (let row = 0; row < room.rows; row++) {
    const rr = r - row * room.gap;
    for (const a of room.angles) at.push({ x: card.x + Math.cos(a) * rr, y: card.y + Math.sin(a) * rr, a });
  }
  for (const k of at) headSurround(dark, k.x, k.y, k.a, long, across, surround);
  for (const k of at) pale('tri', k.x, k.y, long, across, k.a);
}
