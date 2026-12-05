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
// number of its own (trail.ts, `grain`): its bearing, whether it holds a puff of dust or a straw, how broad.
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
import { GUST, gustCard, type GustRead } from './numbers';
import { grain } from './trail';

const TURN = Math.PI * 2;
/** How far a straw reaches from its middle, whichever way it lies (the sink's `box` is as long and as thick as its two sizes say). */
const STRAW_REACH = Math.hypot(GUST.strawL, GUST.strawThinL) / 2;

/** A place of the floor's litter: the front that lifts it, its bearing, half its breadth, how far the front goes in its life, and what it is. */
interface Home { readonly b: number; readonly th: number; readonly h: number; readonly span: number; readonly straw: boolean; readonly row: number; readonly at: number }

let homes: { of: GustRead; all: Home[] } | null = null;

/** How far a place's litter stands from the banner when the front is at `front` (it is alive from `b` to `b + span`). */
const standsAt = (p: Home, front: number): number => p.b - p.h + GUST.drift * (front - p.b);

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
      const h = straw ? STRAW_REACH : (GUST.puffL[0] + (GUST.puffL[1] - GUST.puffL[0]) * grain(me, 2)) / 2;
      const p: Home = {
        // Lifted somewhere in its row's share of the way out; never before the gust starts.
        b: card.fromL + (j + grain(me, 3)) * GUST.rowL,
        th: ((i + turn + GUST.asideOf * (grain(me, 4) * 2 - 1)) / n) * TURN,
        h, span: (card.deepL - 2 * h) / (1 - GUST.drift), straw, row: j, at: i,
      };
      // No room yet (its litter would lie across the banner's foot), or lifted beyond the gust's reach.
      if (!(p.span > 0) || p.b - 2 * h < card.fromL || p.b > card.toL) continue;
      // Separated: bare where it would lie too near litter lifted before it and still in the air. Two that
      // are both in the air only draw apart (both are carried outward), so the tick it is lifted decides.
      let free = true;
      for (let k = all.length - 1; k >= 0 && free; k--) {
        const q = all[k]!;
        if (q.row < j - Math.ceil(card.deepL / (1 - GUST.drift) / GUST.rowL) - 1) break;
        const front = Math.max(p.b, q.b);
        if (front > Math.min(p.b + p.span, q.b + q.span)) continue;
        const a = standsAt(p, front), c = standsAt(q, front);
        if (Math.sqrt(Math.max(0, a * a + c * c - 2 * a * c * Math.cos(p.th - q.th))) < p.h + q.h + GUST.apartL) free = false;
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
    else sink.add('disc', x, y, half, half, 0, k % 2 === 0 ? GUST.light : GUST.dust, GUST.fleckAlpha);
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
  const lights: { x: number; y: number; r: number; w: number }[] = [];
  for (const p of homesOf(card)) {
    if (front < p.b || front > p.b + p.span) continue;
    const c = standsAt(p, front);
    // Nothing of the gust lies beyond the card's reach.
    if (c + p.h > card.toL) continue;
    if (p.straw) {
      straws.push(p);
      continue;
    }
    const w = strength((front - p.b) / p.span);
    const me = { x: p.row, y: p.at };
    const mx = it.x + Math.cos(p.th) * c, my = it.y + Math.sin(p.th) * c;
    const first = grain(me, 5) * TURN;
    // So many lobes, each of its own size, evenly round the puff's middle from a bearing of its own: no two
    // puffs are one shape.
    const lobes = GUST.lobes[0] + Math.min(GUST.lobes[1] - GUST.lobes[0], Math.floor(grain(me, 8) * (GUST.lobes[1] - GUST.lobes[0] + 1)));
    for (let k = 0; k < lobes; k++) {
      const r = p.h * (GUST.lobeOfPuff[0] + (GUST.lobeOfPuff[1] - GUST.lobeOfPuff[0]) * grain(me, 10 + k));
      const a = first + (TURN * k) / lobes;
      const x = mx + Math.cos(a) * (p.h - r), y = my + Math.sin(a) * (p.h - r);
      for (let s = 0; s < GUST.steps; s++) {
        const rs = r * (1 - (s * GUST.stepIn) / GUST.steps);
        add(sink, ring, 'disc', x, y, rs, rs, 0, GUST.dust, GUST.stepAlpha * w);
      }
      lights.push({ x, y, r: r * GUST.lightOfLobe, w });
    }
  }
  // The dust first, then its paler hearts, then the straws: a straw is never under dust.
  for (const l of lights) add(sink, ring, 'disc', l.x, l.y, l.r, l.r, 0, GUST.light, GUST.lightAlpha * l.w);
  for (const p of straws) {
    const q = (front - p.b) / p.span;
    const c = standsAt(p, front);
    const me = { x: p.row, y: p.at };
    add(sink, ring, 'box', it.x + Math.cos(p.th) * c, it.y + Math.sin(p.th) * c, GUST.strawL, GUST.strawThinL, (grain(me, 6) + GUST.strawTurns * q * (grain(me, 7) < 0.5 ? -1 : 1)) * TURN, GUST.straw, GUST.strawAlpha * strength(q));
  }
}
