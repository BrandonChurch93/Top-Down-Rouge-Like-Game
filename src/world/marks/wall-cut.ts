// Where the paint of a mark stops at a wall (MARKS 22; kit/REQUESTS.md R95; src/contracts/world.ts,
// WorldItem.paintCut; game-plan/BALANCE-feel.md l.189: "Clipping at walls is done after growing"; the lead's
// ruling of Dec 4, 2026, 8:53 AM MT: "no edge line where the paint ends at a wall").
//
// The contract's rule: "a place is painted if it lies in the grown mark, inside `ring` where one is given, in
// a wedge (no farther from `x`, `y` than that wedge's `r`) where wedges are given, in no box's body (its
// capsule), and not in `hole` (its flat rectangle). Each part takes away; none adds ground."
// A mark is unit shapes and the seam has no mask, so each part of the word is a thing that cuts the mark's own
// shapes, as the hole of a holed mark does (hole.ts, Cutter):
//   - the ring wall's face: what lies outside its circle is taken;
//   - the walls' shadow: in a wedge that ends at a wall, what lies farther from the mark's middle than the
//     wedge's `r` is taken. A wedge at the whole length is cut by no wall and takes nothing;
//   - a wall: its true body is taken, the capsule with its round ends, and not the corners of its box.
// A straight cut is true, with no stair. A round one is laid with straight sides that lie off its circle by no
// more than the length the caller names (the holed mark's own: a share of the pale edge's width), and always
// to the side of MORE paint: a circle the paint lies inside is laid about it, a wall's round end is laid
// inside it. So the paint may reach that hair into a wall and never ends short of one: more than hurts, never
// less.
// No line is laid here. A line of the mark that reaches a wall ends there with the rest of its paint; nothing
// is drawn along a wall, along a wedge's end or along its sides.
// A part whose numbers are no numbers cuts nothing (the mark is then painted whole there, and a picture is
// never thrown away for it); a wall with no body cuts nothing.
import type { WorldItem } from '../../contracts/world';
import { area, lessOf, minus, side, type Cutter, type Poly } from './hole';

type PaintCut = NonNullable<WorldItem['paintCut']>;

const TURN = Math.PI * 2;

// A circle is laid with no fewer and no more straight sides than these, whatever the length it may lie off by.
const SIDES_LEAST = 16;
const SIDES_MOST = 1024;
// A round end of a wall is laid with no fewer and no more straight sides than these.
const END_LEAST = 3;
const END_MOST = 64;
// A wedge of the shadow wider than this is cut as wedges of equal width no wider than it: the two sides of a
// wedge are then never near one line.
const WEDGE_MOST = 3;
// A wedge's `r` is the whole length where it is short of it by no more than this share (the scene's sum and
// the painter's are the same two numbers, added once each).
const WHOLE = 1e-6;

/** A circle laid with straight sides about it: side `k` touches it at the way `k * step`; its corners lie `far` from its middle. */
interface Circle { readonly x: number; readonly y: number; readonly r: number; readonly n: number; readonly step: number; readonly far: number; readonly seen: Uint8Array }

function circleOf(x: number, y: number, r: number, tol: number): Circle {
  // A corner of the sides lies outside the circle by r / cos(step / 2) - r.
  const half = tol > 0 ? Math.acos(r / (r + tol)) : 0;
  const n = Math.min(SIDES_MOST, Math.max(SIDES_LEAST, half > 0 ? Math.ceil(Math.PI / half) : SIDES_MOST));
  return { x, y, r, n, step: TURN / n, far: r / Math.cos(Math.PI / n), seen: new Uint8Array(n) };
}

/** The sides of a circle that take something of a shape with no dent; none where the shape lies inside them all. */
function sidesBeyond(p: Poly, c: Circle): number[] {
  let found: number[] | null = null;
  for (let i = 0; i < p.length; i += 2) {
    const dx = p[i]! - c.x;
    const dy = p[i + 1]! - c.y;
    const d = Math.hypot(dx, dy);
    if (!(d > c.r)) continue;
    // A corner lies beyond the side at the way `a` where cos(a - its way) * d > r.
    const reach = Math.acos(c.r / d);
    const way = Math.atan2(dy, dx);
    const to = Math.floor((way + reach) / c.step);
    for (let k = Math.ceil((way - reach) / c.step); k <= to; k++) {
      const side = ((k % c.n) + c.n) % c.n;
      if (c.seen[side]) continue;
      c.seen[side] = 1;
      (found ??= []).push(side);
    }
  }
  if (!found) return NONE;
  for (const side of found) c.seen[side] = 0;
  return found;
}
const NONE: number[] = [];

/** Whether a side of a circle takes something of a shape with no dent. */
function beyond(p: Poly, c: Circle): boolean {
  for (let i = 0; i < p.length; i += 2) {
    const dx = p[i]! - c.x;
    const dy = p[i + 1]! - c.y;
    const d = Math.hypot(dx, dy);
    if (!(d > c.r)) continue;
    // Farther than the sides' corners: beyond one of them for sure.
    if (d > c.far) return true;
    const reach = Math.acos(c.r / d);
    const way = Math.atan2(dy, dx);
    if (Math.ceil((way - reach) / c.step) <= Math.floor((way + reach) / c.step)) return true;
  }
  return false;
}

/** Whether a shape with no dent lies clear of a circle's sides: its nearest place is farther from the middle than their corners. */
function clear(p: Poly, c: Circle): boolean {
  const n = p.length;
  let turn = 0;
  for (let i = 0; i < n; i += 2) {
    const ax = p[i]! - c.x;
    const ay = p[i + 1]! - c.y;
    const bx = p[(i + 2) % n]! - c.x;
    const by = p[(i + 3) % n]! - c.y;
    const vx = bx - ax;
    const vy = by - ay;
    const long = vx * vx + vy * vy;
    const t = long > 0 ? Math.min(1, Math.max(0, -(ax * vx + ay * vy) / long)) : 0;
    if (Math.hypot(ax + vx * t, ay + vy * t) < c.far) return false;
    // The middle lies inside the shape where it lies to one hand of every side.
    const cross = ax * by - ay * bx;
    if (cross !== 0) {
      const hand = cross > 0 ? 1 : -1;
      if (turn === 0) turn = hand;
      else if (turn !== hand) turn = 2;
    }
  }
  return turn === 2;
}

/** A shape with no dent, the part of it inside a circle's sides: the shape itself where none takes anything, null where nothing is left. */
function inside(p: Poly, c: Circle, least: number): Poly | null {
  if (!beyond(p, c)) return p;
  if (clear(p, c)) return null;
  const sides = sidesBeyond(p, c);
  let cur = p;
  for (const k of sides) {
    const nx = Math.cos(k * c.step);
    const ny = Math.sin(k * c.step);
    cur = side(cur, nx, ny, nx * c.x + ny * c.y + c.r, 1);
    if (cur.length < 6) return null;
  }
  return area(cur) > least ? cur : null;
}

/** The ring wall's face: the paint lies inside it. */
function ringOf(c: Circle): Cutter {
  return {
    meets: (p) => beyond(p, c),
    parts: (p, least) => {
      const kept = inside(p, c, least);
      return kept ? [kept] : [];
    },
  };
}

/** One wedge of the shadow that ends at a wall: its `r`, its two sides as lines the wedge lies inside, and its circle (null: nothing of it is painted). */
interface Short { readonly from: number; readonly to: number; readonly r: number; readonly sides: readonly [number, number, number][]; readonly circle: Circle | null }

// A piece of a ring's part laid with straight sides is no wider than this, whatever the length it may lie off by.
const PIECE_MOST = Math.PI / 2;
// A ring's part and the shadow have one middle where the two lie no farther apart than this share of the part's radius.
const ONE_MIDDLE = 1e-9;

/**
 * The walls' shadow about a mark's middle: in each wedge that ends at a wall, what lies farther than its `r`
 * is taken. `shorts` in their order round, each from its `from` to its `to`, which lie between `first` and
 * `first` and a whole turn.
 */
function shadowOf(x: number, y: number, first: number, shorts: readonly Short[]): Cutter {
  // The wedges a shape with no dent reaches: by the ways of its corners about the middle.
  const reached = (p: Poly): readonly Short[] => {
    let last = Number.NaN;
    let run = 0;
    let low = 0;
    let high = 0;
    let begin = Number.NaN;
    const n = p.length;
    for (let i = 0; i <= n; i += 2) {
      const dx = p[i % n]! - x;
      const dy = p[(i + 1) % n]! - y;
      // A corner on the middle itself says no way: the two sides that meet there run straight out of it.
      if (dx === 0 && dy === 0) continue;
      const way = Math.atan2(dy, dx);
      if (Number.isNaN(last)) {
        begin = way;
      } else {
        let turn = way - last;
        turn -= Math.round(turn / TURN) * TURN;
        run += turn;
        if (run < low) low = run;
        if (run > high) high = run;
      }
      last = way;
    }
    if (Number.isNaN(begin)) return NONE_SHORT;
    // Once round the middle: the middle lies inside the shape, and every wedge is reached.
    if (high - low >= Math.PI) return shorts;
    let a = begin + low - first;
    a -= Math.floor(a / TURN) * TURN;
    const b = a + (high - low);
    // They stand in their order round: none after the first that begins past the shape's last way, but for
    // those a shape across the first way reaches once more round.
    found.length = 0;
    for (const s of shorts) {
      const from = s.from - first;
      if (from >= b) break;
      if (s.to - first > a) found.push(s);
    }
    if (b > TURN) {
      for (const s of shorts) {
        const from = s.from - first + TURN;
        if (from >= b) break;
        if (s.to - first + TURN > a && !found.includes(s)) found.push(s);
      }
    }
    return found;
  };
  // The wedges last found (`reached`): read at once by the one who asked, and by no other meanwhile.
  const found: Short[] = [];
  // What of a shape lies in a wedge: null where nothing.
  const within = (p: Poly, s: Short, least: number): Poly | null => {
    let cur = p;
    for (const [nx, ny, c] of s.sides) {
      cur = side(cur, nx, ny, c, 1);
      if (cur.length < 6) return null;
    }
    return area(cur) > least ? cur : null;
  };
  const takes = (p: Poly, s: Short, least: number): boolean => {
    // A shape whose corners all lie no farther than the wedge's `r` lies inside its circle whole.
    if (s.circle && farthest(p) <= s.r * s.r) return false;
    const in_ = within(p, s, least);
    if (!in_) return false;
    return s.circle ? beyond(in_, s.circle) : true;
  };
  // The square of how far a shape's farthest corner lies from the middle.
  const farthest = (p: Poly): number => {
    let most = 0;
    for (let i = 0; i < p.length; i += 2) {
      const dx = p[i]! - x;
      const dy = p[i + 1]! - y;
      const d = dx * dx + dy * dy;
      if (d > most) most = d;
    }
    return most;
  };
  // The least `r` of them all: a shape no farther than it from the middle is met by none.
  let least_ = Infinity;
  for (const s of shorts) if (s.r < least_) least_ = s.r;
  // The widest piece whose straight side lies no farther than `tol` inside the circle of the radius `r` (`within` true) or outside it.
  const widest = (r: number, tol: number, within: boolean): number => {
    if (!(tol > 0) || !(r > 0)) return PIECE_MOST;
    return Math.min(PIECE_MOST, 2 * Math.acos(within ? Math.max(0, 1 - tol / r) : r / (r + tol)));
  };
  return {
    meets: (p, least) => {
      if (farthest(p) <= least_ * least_) return false;
      for (const s of reached(p)) if (takes(p, s, least)) return true;
      return false;
    },
    // A ring's part about the shadow's own middle: between the wedges that end at a wall it stands as it is,
    // and in each of them it ends at the wedge's `r`. Each stretch is laid as triangles from the middle (as
    // slices of the ring, where the part has an inner side), their two sides on the stretch's own ends: so a
    // wedge of the shadow is one piece of a wash, and no piece is cut again along a wedge's side.
    slices: (px, py, r, inner, from, to, tol, least) => {
      if (Math.hypot(px - x, py - y) > r * ONE_MIDDLE) return null;
      const low = r * inner;
      let a = from - first;
      a -= Math.floor(a / TURN) * TURN;
      const b = a + Math.min(to - from, TURN);
      // The stretches, each from a way to a way with the radius the paint reaches there: `r` itself between the wedges.
      const runs: [number, number, number][] = [];
      let at = a;
      for (const turn of [0, TURN]) {
        for (const s of shorts) {
          const sFrom = Math.max(s.from - first + turn, a);
          const sTo = Math.min(s.to - first + turn, b);
          if (!(sTo > sFrom) || sTo <= at) continue;
          const begin = Math.max(sFrom, at);
          if (begin > at) runs.push([at, begin, r]);
          runs.push([begin, sTo, Math.min(s.r, r)]);
          at = sTo;
        }
      }
      if (b > at) runs.push([at, b, r]);
      const out: Poly[] = [];
      for (let i = 0; i < runs.length; i++) {
        let [runFrom, runTo, reach] = runs[i]!;
        // Stretches that follow one another at the part's own radius are one.
        while (reach === r && i + 1 < runs.length && runs[i + 1]![2] === r) runTo = runs[++i]![1];
        if (!(reach > low) || !(runTo > runFrom)) continue;
        const own = reach === r;
        const wide = Math.min(widest(reach, tol, own), inner > 0 ? widest(low, tol, true) : PIECE_MOST);
        const count = Math.max(1, Math.ceil((runTo - runFrom) / wide - ONE_MIDDLE));
        const each = (runTo - runFrom) / count;
        // The part's own rim is laid inside its circle, as every met slice of it is; a wedge's end outside its own.
        const far = own ? reach : reach / Math.cos(each / 2);
        for (let j = 0; j < count; j++) {
          const w0 = first + runFrom + each * j;
          const w1 = first + runFrom + each * (j + 1);
          const piece: Poly = inner > 0 ? [x + Math.cos(w0) * low, y + Math.sin(w0) * low] : [x, y];
          piece.push(x + Math.cos(w0) * far, y + Math.sin(w0) * far, x + Math.cos(w1) * far, y + Math.sin(w1) * far);
          if (inner > 0) piece.push(x + Math.cos(w1) * low, y + Math.sin(w1) * low);
          if (area(piece) > least) out.push(piece);
        }
      }
      return out;
    },
    parts: (p, least) => {
      let list: Poly[] = [p];
      for (const s of [...reached(p)]) {
        const next: Poly[] = [];
        for (const q of list) {
          if (!takes(q, s, least)) {
            next.push(q);
            continue;
          }
          // Beside the wedge: as it is. In the wedge: what lies no farther than its `r`.
          for (const piece of minus(q, s.sides, least)) next.push(piece);
          if (!s.circle) continue;
          const in_ = within(q, s, least);
          const kept = in_ ? inside(in_, s.circle, least) : null;
          if (kept) next.push(kept);
        }
        list = next;
        if (list.length === 0) break;
      }
      return list;
    },
  };
}
const NONE_SHORT: readonly Short[] = [];

/** A wall's true body, laid with straight sides inside it: the two long ones first, so what lies beside the wall stays in one piece. */
function wallOf(x: number, y: number, x2: number, y2: number, r: number, tol: number): Cutter {
  const long = Math.hypot(x2 - x, y2 - y);
  const ux = long > 0 ? (x2 - x) / long : 1;
  const uy = long > 0 ? (y2 - y) / long : 0;
  // A side of a round end lies inside the circle by r - r * cos(its half width) in its middle.
  const half = tol > 0 && tol < r ? Math.acos(1 - tol / r) : 0;
  const each = Math.min(END_MOST, Math.max(END_LEAST, half > 0 ? Math.ceil(Math.PI / (2 * half)) : END_MOST));
  const sides: [number, number, number][] = [];
  if (long > 0) {
    const across = -uy * x + ux * y;
    sides.push([-uy, ux, across + r], [uy, -ux, -across + r]);
  }
  const turn = Math.atan2(uy, ux);
  const deep = r * Math.cos(Math.PI / (2 * each));
  for (const [ex, ey, about] of [[x2, y2, turn], [x, y, turn + Math.PI]] as const) {
    for (let k = 0; k < each; k++) {
      const way = about - Math.PI / 2 + (Math.PI * (k + 0.5)) / each;
      const nx = Math.cos(way);
      const ny = Math.sin(way);
      sides.push([nx, ny, nx * ex + ny * ey + deep]);
    }
  }
  const less = lessOf(sides);
  // The box about the body, by the state's own two ways: a shape clear of it is asked no more.
  const x0 = Math.min(x, x2) - r;
  const x1 = Math.max(x, x2) + r;
  const y0 = Math.min(y, y2) - r;
  const y1 = Math.max(y, y2) + r;
  return {
    meets: (p, least) => {
      let px0 = Infinity;
      let px1 = -Infinity;
      let py0 = Infinity;
      let py1 = -Infinity;
      for (let i = 0; i < p.length; i += 2) {
        const px = p[i]!;
        const py = p[i + 1]!;
        if (px < px0) px0 = px;
        if (px > px1) px1 = px;
        if (py < py0) py0 = py;
        if (py > py1) py1 = py;
      }
      if (px0 >= x1 || px1 <= x0 || py0 >= y1 || py1 <= y0) return false;
      return less.meets(p, least);
    },
    parts: (p, least) => less.parts(p, least),
  };
}

const finite = (...v: number[]): boolean => v.every((n) => Number.isFinite(n));

/**
 * What cuts the paint of an item, in the order ring, shadow, walls: an empty list where nothing does, and
 * null where NOTHING of the mark is painted (an empty list of wedges: "its middle stands in a wall").
 * `centred`: the mark's shape has a middle to be shadowed from (a circle, a ring, a sector); a lane carries
 * no wedges (the contract: "never a capsule or a box, which carry boxes alone") and none is read on one.
 * `whole`: the whole length of a wedge, the item's size and the outset.
 * `tol`: how far a round cut may be laid off its circle, in L.
 */
export function wallsOf(it: WorldItem, centred: boolean, whole: number, tol: number): Cutter[] | null {
  const word: PaintCut | undefined = it.paintCut;
  const out: Cutter[] = [];
  if (!word) return out;
  const ring = word.ring;
  if (ring && finite(ring.x, ring.y, ring.r) && ring.r > 0) out.push(ringOf(circleOf(ring.x, ring.y, ring.r, tol)));
  const wedges = word.wedges;
  if (wedges && centred && finite(it.x, it.y)) {
    if (wedges.length === 0) return null;
    let sound = true;
    for (const g of wedges) sound &&= finite(g.from, g.to, g.r) && g.to > g.from;
    if (sound) {
      const first = wedges[0]!.from;
      const shorts: Short[] = [];
      for (const g of wedges) {
        if (g.r >= whole * (1 - WHOLE)) continue;
        const count = Math.max(1, Math.ceil((g.to - g.from) / WEDGE_MOST));
        const circle = g.r > 0 ? circleOf(it.x, it.y, g.r, tol) : null;
        for (let i = 0; i < count; i++) {
          const from = g.from + ((g.to - g.from) * i) / count;
          const to = g.from + ((g.to - g.from) * (i + 1)) / count;
          // The wedge lies to the left of its first side and to the right of its second (y down the screen: ways grow from x toward y).
          const fx = Math.sin(from);
          const fy = -Math.cos(from);
          const tx = -Math.sin(to);
          const ty = Math.cos(to);
          shorts.push({ from, to, r: g.r > 0 ? g.r : 0, sides: [[fx, fy, fx * it.x + fy * it.y], [tx, ty, tx * it.x + ty * it.y]], circle });
        }
      }
      if (shorts.length > 0) out.push(shadowOf(it.x, it.y, first, shorts));
    }
  }
  for (const b of word.boxes ?? []) {
    if (!finite(b.x, b.y, b.x2, b.y2, b.size) || !(b.size > 0)) continue;
    out.push(wallOf(b.x, b.y, b.x2, b.y2, b.size, tol));
  }
  return out;
}
