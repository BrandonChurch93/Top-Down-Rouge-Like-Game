// THE SEAM OF CROSSED GRAFT (Q6; the keeper's row O1835; game-plan/boss-cards/LA2-blackwood-weald.md l.32:
// "A dashed seam `sentinel.graft.seam_L` = 1.6 L long has hoof ticks on both sides"; "Lock the seam on clear
// floor ...; light the nearer side's ticks first"; l.33: "No damage, solid wall or slow. At the first
// crossing through the seam, thin pale roots follow under the horse and the far ticks turn into return
// arrows"; numbers.ts, GRAFT_SEAM, PICKS 204 to 206).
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
// THE ROOTS (l.33 "thin pale roots follow under the horse", "the second root follows the new hoofbeats and
// loops across the first"; the keeper's row O3450): the item's `roots`, one list of places or two, the oldest
// place first, the last place of the growing list the rider's (src/contracts/world.ts at agent/contract-
// seam-roots dc6f864b; the scene lists them in agent/scene-seam-roots 7ed74ace). THE WORD IS READ AHEAD OF A
// MAIN, through the one cast tests/world/marks/own-words.test.ts names. Each list is ONE LINE through its
// places: a box from place to place and a disc on every place between, so that no bend leaves a notch; the
// off-white a dark edge within. The tips lie on the first and the last place: the root ends under the horse.
// The roots read the lists alone: no state, no side. Three readings of mine, where l.33 says "thin pale
// roots" and no more (the lead's yes of Dec 12, 2026, 10:53 PM MT):
// PICK, the breadth (l.33, "thin pale roots"): a root is as broad as the cue's line, the seam's own dashes
// (`wide` below, CUE.widthInDarks dark edges; no number of its own). To undo: give the roots a breadth of
// their own in numbers.ts, GRAFT_SEAM, and lay the roots' boxes and discs by it.
// PICK, the tips (l.33, "follow under the horse"): the off-white ends a dark edge short of each tip ALONG
// THE LINE (the last step of a growing root is as short as the rider's last move, so the pale grows as the
// tip leaves it and nothing leaps). To undo: lay the off-white of each step whole, from place to place.
// PICK, what is no root (the contract names the lists and no such case): what is no list lays nothing; a
// place that is no place, or that lies on the one kept before it, is left out; fewer than two places left
// lay nothing; a root too long to measure is none. To undo: `placesOf` below and the guard of the length.
//
// The two shoots at the Sentinel's hands use the same neutral stroke, never a ring or a hazard.
// It never throws: an item with no two ends or of no length lays nothing; a word of state it does not know
// is painted as the first state; a side that is none told lights both sides and lays no arrow.
import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { drawnLengthL } from '../bodies/plan';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { CUE, GRAFT_SEAM, NEUTRAL, REDUCE_MOTION_BIT, paintNumbers } from './numbers';
import { widths } from './paint';

/** No measure of the game: a count that lies on a whole number to this share is that number. */
const HAIR = 1e-9;

const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

interface Place { readonly x: number; readonly y: number }

/** The places of a root that are places (two finite lengths each), each off the one kept before it; what is no list holds none. */
function placesOf(list: unknown): Place[] {
  const out: Place[] = [];
  if (!Array.isArray(list)) return out;
  for (const p of list as unknown[]) {
    if (p === null || typeof p !== 'object') continue;
    const { x, y } = p as { x?: unknown; y?: unknown };
    if (!finite(x) || !finite(y)) continue;
    const before = out[out.length - 1];
    if (before !== undefined && before.x === x && before.y === y) continue;
    out.push({ x, y });
  }
  return out;
}

// Both 320 x 260 cuts stand on (160,260). Start under the outer claws, bow
// apart and turn toward the locked seam. Stop short of the entire marked lane.
function handShoots(it: WorldItem, now: number | undefined, clearance: number): Place[][] {
  const { from, since, until } = it;
  if (!from || since === undefined || until === undefined || until <= since ||
      now === undefined || now < since || now >= until) return [];
  const grow = it.flags & REDUCE_MOTION_BIT ? 1 : Math.min(1, 3 * (now - since + 1) / (until - since));
  const scale = drawnLengthL('Boss') / 260;
  const mx = (it.x + it.x2) / 2, my = (it.y + it.y2) / 2;
  const keep = Math.hypot(it.x2 - it.x, it.y2 - it.y) / 2 + clearance;
  return [-1, 1].map(hand => {
    const side = hand * it.facing;
    const x = from.x + side * 130 * scale, y = from.y - (hand < 0 ? 25 : 30) * scale;
    const angle = Math.atan2(my - y, mx - x);
    const points: Place[] = [];
    for (let i = 0; i <= 6; i++) {
      const t = Math.min(i / 6, grow);
      const turn = scale * 105 * t * t;
      const bow = scale * 115 * t * (1 - t);
      const px = x + side * bow + turn * Math.cos(angle);
      const py = y + bow + turn * Math.sin(angle);
      if (Math.hypot(px - mx, py - my) <= keep) break;
      points.push({ x: px, y: py });
      if (t === grow) break;
    }
    return points;
  });
}

/** The row `warning`, the look `seam`. */
export function graftSeam(it: WorldItem, sink: WorldSink & Pick<PictureSink, 'part'>): void {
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
  const roots = Array.isArray(it.roots) ? it.roots.map(placesOf) : [];
  // The horse can reverse in a straight line. The two recorded paths then
  // just meet end to end, exactly like a missed return. Wind the new shoot
  // across the actual seam crossing, clear of the returning saddle.
  if (it.state === g.returned && roots.length === 2) {
    const track = roots[0]!;
    const distance = (p: Place) => (uy * (x - p.x) + ux * (p.y - y)) * it.value;
    let crossing = it.graftReturn;
    for (let i = track.length - 1; !crossing && i > 0; i--) {
      const a = track[i - 1]!, b = track[i]!;
      const before = distance(a), after = distance(b);
      // Riding along the seam is not a crossing. Match the rules' first
      // step off the line onto the return side, not the first touch.
      if (before > 0 || after <= 0) continue;
      const t = -before / (after - before);
      const cx = a.x + t * (b.x - a.x), cy = a.y + t * (b.y - a.y);
      const along = (cx - x) * ux + (cy - y) * uy;
      if (along >= 0 && along <= len) crossing = { x: cx, y: cy };
    }
    if (crossing) {
      const { x: cx, y: cy } = crossing;
      const bend = (along: number, side: number) => ({
        x: cx + g.tickLongL * (ux * along - uy * side * it.value),
        y: cy + g.tickLongL * (uy * along + ux * side * it.value),
      });
      roots[1]!.unshift(bend(-.55, -1), bend(-1, -.63), bend(0, 0), bend(1, .63), bend(.65, 1));
    }
  }
  const shoots = handShoots(it, sink.now, off + g.tickLongL / 2 + wide);
  const sentinel = 'field-la2/enemy_la2_hollow_sentinel';
  const bark = sink.part && roots.length && frameInfo(sentinel);
  for (const at of [...shoots.map(placesOf), ...roots]) {
    const ridden = bark && bark.w === 320 && bark.h === 260 && roots.includes(at);
    const longs: number[] = [];
    for (let i = 1; i < at.length; i++) longs.push(Math.hypot(at[i]!.x - at[i - 1]!.x, at[i]!.y - at[i - 1]!.y));
    const whole = longs.reduce((sum, l) => sum + l, 0);
    // A root too long to measure is no root (no number that is none is laid).
    if (!Number.isFinite(whole)) continue;
    // How far along the line a step begins, from the first tip.
    let from = 0;
    for (let i = 1; i < at.length; i++) {
      const a = at[i - 1]!;
      const b = at[i]!;
      const long = longs[i - 1]!;
      const rx = (b.x - a.x) / long;
      const ry = (b.y - a.y) / long;
      const rot = Math.atan2(ry, rx);
      graphite.push(() => sink.add('box', (a.x + b.x) / 2, (a.y + b.y) / 2, long, wide, rot, NEUTRAL.outer, 1));
      // The off-white of the step: what of it lies a dark edge and more from both tips, along the line.
      const p0 = Math.max(from, dark) - from;
      const p1 = Math.min(from + long, whole - dark) - from;
      if (p1 - p0 > 0) pale.push(() => {
        const cx = a.x + (rx * (p0 + p1)) / 2, cy = a.y + (ry * (p0 + p1)) / 2;
        const length = p1 - p0, breadth = wide - dark * 2;
        sink.add('box', cx, cy, length, breadth, rot, NEUTRAL.inner, 1);
        // A knot on the Sentinel's right root finger, running toward the hoof.
        // Keep pale wood visible through it, underneath the joint and tick ink.
        if (!ridden || !sink.part || length < 2 * breadth || cutting(sink, cx, cy, Math.hypot(length, breadth) / 2)) return;
        sink.part(sentinel, cx, cy, 320 * breadth / 16, 260 * length / 38, rot - Math.PI / 2,
          0xffffff, .64, 294 / 320, 211 / 260, false,
          cx - breadth / 2, cy - length / 2, cx + breadth / 2, cy + length / 2);
      });
      // The joint on the step's first place, where it is no tip: its off-white as broad as the line's, and
      // no nearer to a tip along the line than a dark edge (it grows as the tip leaves it: nothing leaps).
      if (i > 1) {
        graphite.push(() => sink.add('disc', a.x, a.y, wide / 2, wide / 2, 0, NEUTRAL.outer, 1));
        const heart = Math.min(wide / 2 - dark, from - dark, whole - dark - from);
        if (heart > 0) pale.push(() => sink.add('disc', a.x, a.y, heart, heart, 0, NEUTRAL.inner, 1));
      }
      from += long;
    }
  }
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
        // At phone scale the minimum line width can swallow the arrowhead.
        // Keep two fifths of its height pale, inset equally from all three sides.
        const inradius = half * high / (half + Math.hypot(half, high));
        const inset = Math.min(dark, .6 * inradius);
        const k = 1 - inset / inradius;
        const at = off + high / 2 - inset - (k * high) / 2;
        pale.push(() => sink.add('tri', mx + nx * at, my + ny * at, k * high, k * half * 2, out + Math.PI, NEUTRAL.inner, 1));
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
