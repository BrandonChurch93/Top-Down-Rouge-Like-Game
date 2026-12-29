// The pack: the room a walking body keeps to the bodies of the crowd (the lead's ruling of Dec 4, 2026,
// 11:12 PM MT, on its probe of T44, where by 40 to 60 seconds the horde of LA1.1 stood as one tight block:
// "in a pressed block every pursuing pair holds the 0.90; a follower with no room ahead stops").
// BALANCE-feel.md l.248: "soft repulsion keeps enemy centres at least `enemy_sep_factor = 0.90` times
// `(body_rA + body_rB)` apart ... Separation never moves an anchored danger mark or strike origin, and never
// pushes an enemy through a solid wall or prop."
// ENEMIES-behaviours.md l.26: "When enemies overlap, slide sideways before pushing backward. ... The front
// keeps its line, followers slip around both sides, and stop rather than slide on the spot if there is no
// room."
//
// The separation (index.ts, separate) parts two bodies that overlap, half the overlap each in one pass a
// tick, while every body of a pressed block still walked a whole stride in: the block stood under its
// distance for as long as it was pressed (MEASURED on LA1.1 before this file: 26 to 41 pursuing pairs under
// the 0.90 at every tick of seconds 40 to 60, the least 0.63 of the radii's sum). Here the walk itself keeps
// the room: a stride that would bring a body nearer a body of the crowd than their distance is turned along
// that body's edge, and is not taken at all where the turn has no room.
//
// PICK (ENEMIES-behaviours.md l.26 says how a crowd behaves and names no reckoning; the lead's ruling names
// the outcome): the stride is laid first as before (round the solids), then set back out to the distance of
// each body of the crowd it came under, straight out from that body (the part of the stride that went into
// the body is taken off, the part along its edge stays: "slide sideways", "slip around both sides"). The
// stride that is left is taken only where it holds the distance of every body round it, stands in no solid
// and brings the body on (nearer its goal; round a solid, on along the edge it keeps); else the body stands
// ("stop rather than slide on the spot if there is no room"). Every body of the crowd counts, whatever it
// is doing: a body in a tell, a strike or a recovery is anchored (l.248) and the walker gives way to it.
// To undo: packStep's call in index.ts, pursue.
//
// PICK (ENEMIES-behaviours.md l.26, "Heavy weight pushes light weight, never the other way around", names no
// weights; l.24 names the sizes: "regular 1x, heavy 1.4x, elite 1.8x, boss 2.5x, lord 3x"): a body's weight
// is its size, read from its body circle: every regular up to the Medium's circle is one weight (the Fodder,
// the Light and the Medium are all "regular 1x"), and a wider circle is heavier by its width. A walker gives
// way to the bodies of its own weight and to the heavier, and not to a lighter one: its stride is its own
// and the separation parts the pair, the lighter body taking the whole parting and the heavier none (index.ts,
// separate; a pair of one weight shares it as before). A lighter body that is anchored (l.248: in a tell, a
// strike or a recovery) is moved by nothing and turns no heavier walker either: the two overlap while its
// card lasts. To undo: `weightOf`'s line in packStep and the shares in separate.
//
// PICK (BALANCE-feel.md l.248 keeps the centres "at least" the distance apart and names no pair that already
// stands nearer, as a push, a birth or a hand's own move can leave one): the walk brings such a pair no
// nearer than it stands, and walks apart freely; the separation parts it as before. To undo: `keep` below.
import { solidGap } from '../contract/index';
import type { Ctx, Enemy, Solid, Vec } from '../contract/index';
import { powInt } from '../../core/math';
import { burrower, underground } from './burrower';
import { handOf } from './hands';

/** The cells of the grid on one axis that a key tells apart (as the separation's). */
export const GRID_SPAN = powInt(2, 20);
/**
 * How many roundings of the machine a place set by a division, a root and a product may be off: a bound of
 * the arithmetic and no number of the game. A body set out to a distance is set this much past it, so that
 * the distance holds exactly and the separation finds nothing to part.
 */
const ROUNDINGS = powInt(2, 5);

/** The crowd of one tick's thought: the bodies in the order they think, and the cells they stand in. */
export interface Pack {
  bodies: Enemy[];
  factor: number;
  /** The widest body circle of a "regular 1x" (the Fodder's, the Light's, the Medium's): one weight. */
  light: number;
  cell: number;
  /** The widest radius of the crowd: the cell is the distance two such bodies keep. */
  widest: number;
  cx: number[];
  cy: number[];
  grid: Map<number, number[]>;
  /** The body that thinks now: its place in `bodies`. */
  now: number;
  // The bodies a stride came near, kept between the two passes: their places and the distance kept.
  nx: number[];
  ny: number[];
  nk: number[];
}

const cellOf = (pack: Pack, v: number): number => Math.floor(v / pack.cell);

function addTo(pack: Pack, i: number): void {
  const key = pack.cx[i]! * GRID_SPAN + pack.cy[i]!;
  const list = pack.grid.get(key);
  if (!list) {
    pack.grid.set(key, [i]);
    return;
  }
  // In the order the bodies think, so that a cell reads the same however its bodies came into it.
  let at = list.length;
  while (at > 0 && list[at - 1]! > i) at -= 1;
  list.splice(at, 0, i);
}

/**
 * The crowd as it stands before the bodies of this tick think: `all` in their order. The bodies are the
 * separation's: a part is none of them (the caller's list holds none), and a Burrower under the soil is
 * passed over where it is met.
 */
export function openPack(ctx: Ctx, all: Enemy[]): Pack {
  const factor = ctx.data.number('enemy_sep_factor');
  let cell = 0;
  let widest = 0;
  for (const e of all) {
    cell = Math.max(cell, e.radius * 2 * factor);
    widest = Math.max(widest, e.radius);
  }
  const light = oneWeight(ctx);
  const pack: Pack = { bodies: all, factor, light, cell, widest, cx: [], cy: [], grid: new Map(), now: -1, nx: [], ny: [], nk: [] };
  if (cell <= 0) return pack;
  for (let i = 0; i < all.length; i++) {
    pack.cx.push(cellOf(pack, all[i]!.pos.x));
    pack.cy.push(cellOf(pack, all[i]!.pos.y));
    addTo(pack, i);
  }
  return pack;
}

/** The body at `i` has thought: the grid follows it where it left its cell, by a walk or by a hand's own move. */
export function packMoved(pack: Pack, i: number): void {
  if (pack.cell <= 0) return;
  const e = pack.bodies[i]!;
  const cx = cellOf(pack, e.pos.x);
  const cy = cellOf(pack, e.pos.y);
  if (cx === pack.cx[i] && cy === pack.cy[i]) return;
  const list = pack.grid.get(pack.cx[i]! * GRID_SPAN + pack.cy[i]!)!;
  list.splice(list.indexOf(i), 1);
  pack.cx[i] = cx;
  pack.cy[i] = cy;
  addTo(pack, i);
}

/** The widest body circle of a "regular 1x" (the header's PICK): every circle up to it is one weight. */
export function oneWeight(ctx: Ctx): number {
  return Math.max(ctx.data.number('enemy_fodder_body_radius_L'), ctx.data.number('enemy_light_body_radius_L'), ctx.data.number('enemy_medium_body_radius_L'));
}

/** A body's weight in the crowd (the header's PICK): its body circle, the regulars' circles (up to `light`) all one. */
export const weightOf = (light: number, radius: number): number => (radius > light ? radius : light);

/**
 * True for a body the crowd does not hold: one that left the field, or a Burrower under the soil (index.ts, separate).
 * The Burrower's own word is asked first (the lead's order of Dec 5, 2026, 7:52 AM MT, on the pack's cost:
 * "ask underground first ... MOVING NO RULE"): the list of hands (handOf, every hand's `plays` in turn) is
 * searched only for a body the Burrower's hand says it plays, so a walker and the bodies its stride reads
 * cost no search. The answer is the one it was for every body: the hand of a body is the Burrower's only
 * where the Burrower's `plays` says so, and `underground` is read of the same bodies as before (it opens the
 * Burrower's own bag on a body, which is state).
 */
function outOfCrowd(e: Enemy): boolean {
  return e.gone || (burrower.plays(e) && handOf(e) === burrower && underground(e));
}

/**
 * The stride of the body that thinks now, from `was` to `to` (the place the walk laid, clear of the solids),
 * held to the crowd: `to` itself where the stride comes under no body's distance (the walk as it always
 * was, bit for bit); else the place the turned stride ends at, or `was` where it has no room. `solids`: those
 * that stop the body. `goal`: where it heads, straight; or null where it walks round a solid, along `way`
 * (a unit vector, the edge it keeps: index.ts, wayRound).
 */
export function packStep(pack: Pack, was: Vec, to: Vec, solids: readonly Solid[], goal: Vec | null, way: Vec): Vec {
  const i = pack.now;
  if (i < 0 || pack.cell <= 0) return to;
  const e = pack.bodies[i]!;
  if (outOfCrowd(e)) return to;
  const sx = to.x - was.x;
  const sy = to.y - was.y;
  const stride = Math.sqrt(sx * sx + sy * sy);
  if (stride === 0) return to;
  // One body sets a stride back by no more than the stride's own length (it stood at the distance or
  // outside it): the bodies within two strides of a distance are all a turned stride of two strides can meet.
  const far = stride + stride;
  // How far a body can lie from the stride's end on one axis and still be read below: the distance this
  // walker keeps to the widest body of the crowd, and the two strides (`near` of the widest; `near` of every
  // other body is no more, the sum and the product being in the same order as the radii). A narrower
  // walker so looks up fewer cells than one cell and two strides to each side (the lead's YES of Dec 5,
  // 2026, 11:09 AM MT, "the second cure (the reach by the walker's own radius)"); the bodies read, their
  // order and the stride laid are the same, bit for bit: a cell left out holds no body under its `near`.
  // The rounding's width is added so that a body a rounding inside its `near` is in a cell looked up.
  const most = (e.radius + pack.widest) * pack.factor + far;
  const reach = most + ROUNDINGS * Number.EPSILON * (Math.abs(to.x) + Math.abs(to.y) + most);
  const x0 = cellOf(pack, to.x - reach);
  const x1 = cellOf(pack, to.x + reach);
  const y0 = cellOf(pack, to.y - reach);
  const y1 = cellOf(pack, to.y + reach);
  const { nx, ny, nk } = pack;
  const mine = weightOf(pack.light, e.radius);
  let n = 0;
  let x = to.x;
  let y = to.y;
  let turned = false;
  for (let gx = x0; gx <= x1; gx++) {
    for (let gy = y0; gy <= y1; gy++) {
      const list = pack.grid.get(gx * GRID_SPAN + gy);
      if (!list) continue;
      for (const j of list) {
        if (j === i) continue;
        const o = pack.bodies[j]!;
        // Heavy weight pushes light weight (l.26): a lighter body turns no stride of a heavier one.
        if (outOfCrowd(o) || weightOf(pack.light, o.radius) < mine) continue;
        const ox = o.pos.x;
        const oy = o.pos.y;
        const want = (e.radius + o.radius) * pack.factor;
        const tx = to.x - ox;
        const ty = to.y - oy;
        const near = want + far;
        if (tx >= near || tx <= -near || ty >= near || ty <= -near) continue;
        const bx = was.x - ox;
        const by = was.y - oy;
        const stood = Math.sqrt(bx * bx + by * by);
        // The distance this pair keeps: the plan's, or the one they stand at where that is nearer.
        const keep = stood < want ? stood : want;
        if (keep <= 0) continue;
        nx[n] = ox;
        ny[n] = oy;
        nk[n] = keep;
        n += 1;
        const dx = x - ox;
        const dy = y - oy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d >= keep) continue;
        // On the body's own spot there is no way out to take.
        if (d === 0) return { x: was.x, y: was.y };
        // Straight out from the body to the distance, and the rounding's width past it.
        const out = keep + ROUNDINGS * Number.EPSILON * (Math.abs(ox) + Math.abs(oy) + keep);
        x = ox + (dx / d) * out;
        y = oy + (dy / d) * out;
        turned = true;
      }
    }
  }
  if (!turned) return to;
  const stay = { x: was.x, y: was.y };
  // No room: the turn went farther than the bodies it was held to can answer for.
  const fx = x - to.x;
  const fy = y - to.y;
  if (fx * fx + fy * fy > far * far) return stay;
  // No room: the turned stride comes under the distance of another body of the crowd.
  for (let k = 0; k < n; k++) {
    const dx = x - nx[k]!;
    const dy = y - ny[k]!;
    if (Math.sqrt(dx * dx + dy * dy) < nk[k]!) return stay;
  }
  const width = ROUNDINGS * Number.EPSILON * (Math.abs(x) + Math.abs(y) + stride);
  // Never into a wall or a prop (BALANCE-feel.md l.248).
  for (const s of solids) if (solidGap(s.shape, x, y, e.radius) < 0 - width) return stay;
  // No sliding on the spot: a turned stride is taken only where it brings the body on. Round a solid that is
  // on along the edge it keeps, the way of its turn; else nearer its goal.
  if (goal === null) return (x - was.x) * way.x + (y - was.y) * way.y > width ? { x, y } : stay;
  const gx = was.x - goal.x;
  const gy = was.y - goal.y;
  const hx = x - goal.x;
  const hy = y - goal.y;
  return Math.sqrt(hx * hx + hy * hy) < Math.sqrt(gx * gx + gy * gy) - width ? { x, y } : stay;
}
