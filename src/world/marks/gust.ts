// THE RALLYING ROAR'S GUST (Q6; card W2, game-plan/ENEMIES-bosses.md l.497 to l.504; LEAD-RULINGS.md l.415,
// LR328 (2), (7), (8); numbers.ts, GUST, PICK 52): litter of the land in motion. All of it is code.
//
// It reaches the painter as an item of the row `warning` with the look `gust`: `x`, `y` the banner's foot.
//   The tell (`form` 'tell', `t` the share of the tell run): "nothing is drawn on the floor but litter
//     stirring at the banner's foot" (l.500): a few flecks of dust and a few straws, each going round its
//     own small way at the foot as `t` runs. `size`: the radius of the body that stands on the foot (the
//     Warlord holds its banner up in the Roar, so the foot is under it: src/sim/boss/warlord.ts, plantAt);
//     the litter stirs just outside it, where a player sees it. Nought: the banner stands alone.
//   The strike (`form` 'live', `size` how far the gust's front is from the banner: the role's own word,
//     src/sim/boss/warlord.ts, `gust`): "its front of separated puffs is 0.4 L deep and has no line and no
//     edge" (l.502). `x2`, `y2`, `size2`: the ring's middle and wall where the scene hands them: nothing is
//     laid beyond the wall ("the gust grows from the banner to the ring wall").
// No builder of the scene lists one yet.
//
// THE LITTER LIES WHERE IT LAY, AND IS LIFTED AS THE FRONT REACHES IT. The floor about the banner holds
// places in rows (a row in `rowL` of the way out, a place in `alongL` of the row's round), each with a
// number of its own (trail.ts, `grain`): its bearing, whether it holds a puff of dust or a straw, how long,
// how broad, how far turned off the gust's way and how strong. A PUFF IS DRAWN OUT ALONG THE GUST'S WAY (the
// lead's ruling of Dec 5, 2026, 7:54 AM MT): longer than broad, a head that leads and a thin tail toward
// the banner, in the land's one dust (numbers.ts, LAND_DUST; PICK 54); no part of it is round.
// A place is lifted on the tick the front reaches it: its litter stands just inside the front, is carried
// out slower than the front (`drift`), so it falls back through the front's depth, thinning, and is gone at
// the front's back. Every part lies WHOLE between the rules' front and the card's depth behind it: nothing
// runs ahead of the gust that hastes a guard. No puff rides the front from the banner to the wall: what the
// front wears is always the litter of the ground it is passing, so no one shape travels over the floor
// (LR328 (7)). A place whose litter would touch litter lifted before it wears none (`apartL`): the puffs
// are separated, and which places are bare is the floor's own, the same at every tick: nothing comes or
// goes because a neighbour did.
// It reads no clock and no chance and keeps no memory but the places (read once from the kit's card). It
// never throws: an item that is no gust lays nothing.
import type { WorldItem, WorldSink } from '../../contracts/world';
import { GUST, gustCard, landDust, type GustRead } from './numbers';
import { grain } from './trail';

const TURN = Math.PI * 2;
/** The land's one dust (numbers.ts, LAND_DUST): no item names the land to this painter today, so land 1's. */
const DUST = landDust();
/** How far a straw reaches from its middle, whichever way it lies (the sink's `box` is as long and as thick as its two sizes say). */
const STRAW_REACH = Math.hypot(GUST.strawL, GUST.strawThinL) / 2;

/**
 * A place of the floor's litter: the front that lifts it, its bearing, half its length, how far the front
 * goes in its life, and what it is. A puff besides: half its breadth, how far its long way is turned off the
 * gust's, and how strong it is at its strongest (its depth).
 */
interface Home { readonly b: number; readonly th: number; readonly h: number; readonly span: number; readonly straw: boolean; readonly row: number; readonly at: number; readonly side: number; readonly tilt: number; readonly deep: number }

let homes: { of: GustRead; all: Home[] } | null = null;

/** How far a place's litter stands from the banner when the front is at `front` (it is alive from `b` to `b + span`). */
const standsAt = (p: Home, front: number): number => p.b - p.h + GUST.drift * (front - p.b);

/** How far a point lies from a stretch between two points. */
function toStretch(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((px - ax) * vx + (py - ay) * vy) / len2)) : 0;
  return Math.hypot(px - ax - vx * t, py - ay - vy * t);
}

/**
 * How far apart two places' litter lies when the front is at `front`, at the least. Each is taken as broad
 * as a stretch along its long way with a round end of half its breadth: a puff's drawn-out shape lies whole
 * in that; a straw tumbles, so it is taken as the round it turns in.
 */
function apart(p: Home, q: Home, front: number): number {
  const ends = (o: Home): [number, number, number, number, number] => {
    const c = standsAt(o, front);
    const mx = Math.cos(o.th) * c, my = Math.sin(o.th) * c;
    const half = o.straw ? 0 : o.h - o.side;
    const ux = Math.cos(o.th + o.tilt) * half, uy = Math.sin(o.th + o.tilt) * half;
    return [mx - ux, my - uy, mx + ux, my + uy, o.straw ? o.h : o.side];
  };
  const [ax, ay, bx, by, ra] = ends(p);
  const [cx, cy, dx, dy, rb] = ends(q);
  // Two stretches that cross lie on each other.
  const turn = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number): number => (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1);
  const cross = turn(ax, ay, bx, by, cx, cy) * turn(ax, ay, bx, by, dx, dy) < 0 && turn(cx, cy, dx, dy, ax, ay) * turn(cx, cy, dx, dy, bx, by) < 0;
  const least = cross ? 0 : Math.min(toStretch(ax, ay, cx, cy, dx, dy), toStretch(bx, by, cx, cy, dx, dy), toStretch(cx, cy, ax, ay, bx, by), toStretch(dx, dy, ax, ay, bx, by));
  return least - ra - rb;
}

/** The places about the banner, the bare ones left out: read once from the card. */
function homesOf(card: GustRead): Home[] {
  if (homes !== null && homes.of === card) return homes.all;
  const all: Home[] = [];
  const rows = Math.ceil((card.toL - card.fromL) / GUST.rowL);
  for (let j = 0; j < rows; j++) {
    const mid = card.fromL + (j + 0.5) * GUST.rowL;
    const n = Math.max(GUST.fewest, Math.floor((TURN * mid) / GUST.alongL));
    const turn = grain({ x: j, y: -1 }, 0);
    for (let i = 0; i < n; i++) {
      const me = { x: j, y: i };
      const straw = Math.floor(grain(me, 1) * GUST.strawEvery) === 0;
      // A puff's length along the gust's way, and its breadth a share of that: unlike sizes.
      const long = GUST.puffL[0] + (GUST.puffL[1] - GUST.puffL[0]) * grain(me, 2);
      const h = straw ? STRAW_REACH : long / 2;
      const p: Home = {
        // Lifted somewhere in its row's share of the way out; never before the gust starts.
        b: card.fromL + (j + grain(me, 3)) * GUST.rowL,
        th: ((i + turn + GUST.asideOf * (grain(me, 4) * 2 - 1)) / n) * TURN,
        h, span: (card.deepL - 2 * h) / (1 - GUST.drift), straw, row: j, at: i,
        side: straw ? STRAW_REACH : (long * (GUST.broadOf[0] + (GUST.broadOf[1] - GUST.broadOf[0]) * grain(me, 8))) / 2,
        tilt: straw ? 0 : (grain(me, 5) * 2 - 1) * GUST.tiltDeg * (Math.PI / 180),
        deep: GUST.deepOf[0] + (GUST.deepOf[1] - GUST.deepOf[0]) * grain(me, 9),
      };
      // No room yet (its litter would lie across the banner's foot), or lifted beyond the gust's reach.
      if (!(p.span > 0) || p.b - 2 * h < card.fromL || p.b > card.toL) continue;
      // Separated: bare where it would lie too near litter lifted before it and still in the air, at any
      // front the two share (asked at the first, the last and between: both are carried outward on their
      // own bearings, so they draw apart or keep their distance).
      let free = true;
      for (let k = all.length - 1; k >= 0 && free; k--) {
        const q = all[k]!;
        if (q.row < j - Math.ceil(card.deepL / (1 - GUST.drift) / GUST.rowL) - 1) break;
        const from = Math.max(p.b, q.b), to = Math.min(p.b + p.span, q.b + q.span);
        if (from > to) continue;
        for (let s = 0; s <= GUST.askAt && free; s++) if (apart(p, q, from + ((to - from) * s) / GUST.askAt) < GUST.apartL) free = false;
      }
      if (free) all.push(p);
    }
  }
  homes = { of: card, all };
  return all;
}

/** How strong a thing is at the share `q` of its life: it comes over the first of it and thins over the last. */
const strength = (q: number): number => Math.max(0, Math.min(1, q / GUST.rise, (1 - q) / GUST.fall));

function add(sink: WorldSink, ring: { x: number; y: number; r: number } | null, shape: 'disc' | 'box', x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number): void {
  if (!(alpha >= GUST.faint)) return;
  if (ring !== null && Math.hypot(x - ring.x, y - ring.y) + (shape === 'box' ? STRAW_REACH : sx) > ring.r) return;
  sink.add(shape, x, y, sx, sy, rot, colour, Math.min(1, alpha));
}

/** The tell: litter stirring at the banner's foot. */
function foot(it: WorldItem, sink: WorldSink): void {
  if (!Number.isFinite(it.t)) return;
  const t = Math.max(0, Math.min(1, it.t));
  // The body that stands on the foot (the Warlord holds the banner up in its Roar): the item's `size`.
  const clear = Number.isFinite(it.size) && it.size > 0 ? it.size : 0;
  const count = GUST.footFlecks + GUST.footStraws;
  for (let k = 0; k < count; k++) {
    const me = { x: -2, y: k };
    const straw = k >= GUST.footFlecks;
    const half = straw ? STRAW_REACH : (GUST.fleckL * (0.6 + 0.4 * grain(me, 0))) / 2;
    // Its own small round way at the foot: how far out, where it starts, which way it goes. Outside the
    // body that stands on the foot; about a banner that stands alone, not on the pole itself.
    const lo = clear > 0 ? clear + half : (GUST.footL - half) * GUST.footOff;
    const out = lo + (clear + GUST.footL - half - lo) * grain(me, 1);
    const way = grain(me, 2) < 0.5 ? -1 : 1;
    const a = (grain(me, 3) + way * GUST.footTurns * t * (0.6 + 0.4 * grain(me, 4))) * TURN;
    const x = it.x + Math.cos(a) * out, y = it.y + Math.sin(a) * out;
    if (straw) sink.add('box', x, y, GUST.strawL, GUST.strawThinL, (grain(me, 5) + GUST.strawTurns * t * way) * TURN, GUST.straw, GUST.strawAlpha);
    else sink.add('disc', x, y, half, half, 0, k % 2 === 0 ? DUST.light : DUST.dust, GUST.fleckAlpha);
  }
}

/** The row `warning`, the look `gust`. */
export function gust(it: WorldItem, sink: WorldSink): void {
  if (!Number.isFinite(it.x) || !Number.isFinite(it.y)) return;
  if (it.form === 'tell') {
    foot(it, sink);
    return;
  }
  if (it.form !== 'live') return;
  const card = gustCard();
  const front = it.size;
  if (card === null || !Number.isFinite(front) || !(front > card.fromL) || front > card.toL + card.deepL) return;
  const ring = it.size2 > 0 && Number.isFinite(it.size2) && Number.isFinite(it.x2) && Number.isFinite(it.y2) ? { x: it.x2, y: it.y2, r: it.size2 } : null;
  const straws: Home[] = [];
  const lights: { x: number; y: number; long: number; broad: number; way: number; w: number }[] = [];
  for (const p of homesOf(card)) {
    if (front < p.b || front > p.b + p.span) continue;
    const c = standsAt(p, front);
    // Nothing of the gust lies beyond the card's reach.
    if (c + p.h > card.toL) continue;
    if (p.straw) {
      straws.push(p);
      continue;
    }
    // Whole or not at all at the ring wall: no tail is left where its head is cut.
    const mx = it.x + Math.cos(p.th) * c, my = it.y + Math.sin(p.th) * c;
    if (ring !== null && Math.hypot(mx - ring.x, my - ring.y) + p.h > ring.r) continue;
    const w = strength((front - p.b) / p.span) * p.deep;
    // Whole or not at all where it is faint, too: no head without its tail.
    if (!(Math.min(GUST.tailAlpha, GUST.headAlpha, GUST.lightAlpha) * w >= GUST.faint)) continue;
    // DRAWN OUT ALONG THE GUST'S WAY (the lead's ruling of Dec 5, 2026, 7:54 AM MT): its long way runs from
    // the banner outward, a little off it. A thin tail the whole length; a head, broader and shorter, at
    // the end that leads; a paler heart in the head. So it is longer than broad, narrower and thinner of
    // dust toward the banner, and no part of it is round.
    const way = p.th + p.tilt;
    const ux = Math.cos(way), uy = Math.sin(way);
    const long = p.h * 2;
    add(sink, null, 'disc', mx, my, p.h, p.side * GUST.tailBroadOf, way, DUST.dust, GUST.tailAlpha * w);
    const head = (long * GUST.headOf) / 2;
    const hx = mx + ux * (p.h - head), hy = my + uy * (p.h - head);
    add(sink, null, 'disc', hx, hy, head, p.side, way, DUST.dust, GUST.headAlpha * w);
    const heart = (long * GUST.heartOf[0]) / 2;
    lights.push({ x: hx + ux * (head - heart) * GUST.heartOut, y: hy + uy * (head - heart) * GUST.heartOut, long: heart, broad: p.side * GUST.heartOf[1], way, w });
  }
  // The dust first, then its paler hearts, then the straws: a straw is never under dust.
  for (const l of lights) add(sink, null, 'disc', l.x, l.y, l.long, l.broad, l.way, DUST.light, GUST.lightAlpha * l.w);
  for (const p of straws) {
    const q = (front - p.b) / p.span;
    const c = standsAt(p, front);
    const me = { x: p.row, y: p.at };
    add(sink, ring, 'box', it.x + Math.cos(p.th) * c, it.y + Math.sin(p.th) * c, GUST.strawL, GUST.strawThinL, (grain(me, 6) + GUST.strawTurns * q * (grain(me, 7) < 0.5 ? -1 : 1)) * TURN, GUST.straw, GUST.strawAlpha * strength(q));
  }
}
