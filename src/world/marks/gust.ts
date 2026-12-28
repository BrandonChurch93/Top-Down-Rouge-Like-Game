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
// The scene keeps the land on the tell, strike and settling item.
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
// THE DUST HANGS BEHIND THE FRONT (the lead's ruling of Dec 5, 2026, 8:54 AM MT; numbers.ts, GUST, the hang,
// PICK 57): a still of the front alone was a dotted ring that grows. A puff that can stay apart from all
// other litter is not gone at the front's back: its dust (not its paler heart) is left behind, at most half
// as strong as the front's strongest at that tick, slowing to rest and thinning to nothing by `hangL` behind
// the front's back. Nothing is ever ahead of the rules' front, and the strongest puff is always in it.
// THE DUST SETTLES AFTER THE STRIKE (PICK 58, the lead's yes of Dec 5, 2026, 11:29 AM MT, and his ruling of
// 12:11 PM MT; numbers.ts, GUST, the settle, PICK 60): a `size` carried on past the card's reach (the
// scene's, after the strike's last tick, by `gustSettleStepOf()` of the size's own last step a tick; the
// rules hand no such front) lifts nothing anew and lays nothing beyond the reach. THE GUST IS SPENT AT ITS
// REACH AND NOTHING MOVES AFTER IT: every part the strike laid at its last tick lies where it lay. The
// band's own (dust, paler hearts, straws) thin evenly with the carried front's way to nothing when it has
// gone `hangL` past the reach; what hung falls behind the carried front as fast as that goes on and thins by
// the hang's own rule, held to half the band's strongest at the strike's last tick. No part is born after
// the last tick and none is stronger than it was. All is gone when the carried front is
// `gustSettleReachL()`. The paints of the strike are the same as before it.
// It reads no clock and no chance and keeps no memory but the places (read once from the kit's card). It
// never throws: an item that is no gust lays nothing.
import type { WorldItem, WorldSink } from '../../contracts/world';
import { GUST, gustCard, landDust, type GustRead } from './numbers';
import { grain } from './trail';
import { gustLA2 } from './gust-la2';
import { gustLA3 } from './gust-la3';
import { gustLA4 } from './gust-la4';
import { gustLA5 } from './gust-la5';
import { gustLA6 } from './gust-la6';
import { gustLA7 } from './gust-la7';
import { gustLA8 } from './gust-la8';

const TURN = Math.PI * 2;
const litter = new Map<string, typeof gustLA2>([
  ['LA2', gustLA2], ['LA3', gustLA3], ['LA4', gustLA4], ['LA5', gustLA5],
  ['LA6', gustLA6], ['LA7', gustLA7], ['LA8', gustLA8],
]);
/** The Keep's road dust and straw also cover callers with no land. */
const DUST = landDust();
/** How far a straw reaches from its middle, whichever way it lies (the sink's `box` is as long and as thick as its two sizes say). */
const STRAW_REACH = Math.hypot(GUST.strawL, GUST.strawThinL) / 2;

/**
 * A place of the floor's litter: the front that lifts it, its bearing, half its length, how far the front
 * goes in its life, and what it is. A puff besides: half its breadth, how far its long way is turned off the
 * gust's, and how strong it is at its strongest (its depth).
 */
interface Home { readonly b: number; readonly th: number; readonly h: number; readonly span: number; readonly straw: boolean; readonly row: number; readonly at: number; readonly side: number; readonly tilt: number; readonly deep: number; hangs: boolean }

// Keep the same leaf, snow tuft or chip throughout travel and the last fade.
const seedOf = (p: Home): number => Math.imul(p.row, 0x9e3779b1) ^ p.at;

let homes: { of: GustRead; all: Home[] } | null = null;

/**
 * How far the front goes while a puff hangs. Behind the band its way out slows evenly from the band's drift
 * to rest; in so much of the front's way it has fallen `hangL` behind the band's back, and is at rest there.
 */
const HANG_RUN = GUST.hangL / (1 - GUST.drift / 2);
/** How far a hanging puff is carried out, and how far it has fallen behind the band's back, `s` of the front's way after it left the band. */
const carried = (s: number): number => {
  const u = Math.min(1, Math.max(0, s / HANG_RUN));
  return GUST.drift * HANG_RUN * (u - (u * u) / 2);
};
const fallen = (s: number): number => s - carried(s);

/**
 * THE SETTLE'S REACH, a word the scene reads (it types no number): how far a front carried on after the
 * strike's last tick is still painted: the card's reach and the hang's length past it, by when every part
 * that rests has thinned to nothing. Null where the kit names no gust.
 */
export function gustSettleReachL(): number | null {
  const card = gustCard();
  return card === null ? null : card.toL + GUST.hangL;
}

/**
 * THE SETTLE'S STEP, the scene's other word (numbers.ts, GUST, `settleStepOf`, PICK 60; the lead's ruling of
 * Dec 5, 2026, 12:11 PM MT): after the strike's last tick the front is carried on by this share of its own
 * last step a tick, up to `gustSettleReachL()`.
 */
export function gustSettleStepOf(): number {
  return GUST.settleStepOf;
}

/**
 * How far a place's litter stands from the banner when the front is at `front`: in the band from `b` to
 * `b + span`, carried out with the front; behind the band (a puff that hangs) slowing to rest.
 */
const standsAt = (p: Home, front: number): number => {
  const out = p.b + p.span;
  return front <= out ? p.b - p.h + GUST.drift * (front - p.b) : p.b - p.h + GUST.drift * p.span + carried(front - out);
};
/** The last front at which a place's litter is in the air. */
const endsAt = (p: Home): number => p.b + p.span + (p.hangs ? HANG_RUN : 0);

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

/** The share of the round a bearing lies in. */
const sectorOf = (th: number): number => Math.floor((((th % TURN) + TURN) % TURN) / TURN * GUST.sectors) % GUST.sectors;
/** The least turn between two bearings. */
const turnBetween = (a: number, b: number): number => Math.abs(((((a - b) % TURN) + TURN * 1.5) % TURN) - TURN / 2);
/**
 * Whether two places' litter can come near at all: both lie no nearer the banner than `least` and each
 * within its half length of its bearing's line, so two bearings far enough apart keep them apart whatever
 * the front. It only spares asking: it never says "apart" of two that are not.
 */
const farApart = (p: Home, q: Home, least: number): boolean => least * Math.sin(Math.min(turnBetween(p.th, q.th), TURN / 4)) - p.h - q.h >= GUST.apartL;
/** How many shares of the round either side of a bearing hold litter that could come near, no nearer the banner than `least`. */
const sectorsNear = (least: number): number => {
  const reach = GUST.puffL[1] + STRAW_REACH + GUST.apartL;
  return least > reach ? Math.ceil((Math.asin(reach / least) / TURN) * GUST.sectors) + 1 : GUST.sectors;
};

/** The places about the banner, the bare ones left out: read once from the card. */
function homesOf(card: GustRead): Home[] {
  if (homes !== null && homes.of === card) return homes.all;
  const all: Home[] = [];
  const bySector: Home[][] = Array.from({ length: GUST.sectors }, () => []);
  /** The litter in the shares of the round about a bearing, as far round as `least` asks. */
  const near = (th: number, least: number): Home[] => {
    const k = sectorsNear(least);
    if (k * 2 + 1 >= GUST.sectors) return all;
    const out: Home[] = [];
    const mid = sectorOf(th);
    for (let d = -k; d <= k; d++) out.push(...bySector[(mid + d + GUST.sectors) % GUST.sectors]!);
    return out;
  };
  const rows = Math.ceil((card.toL - card.fromL) / GUST.rowL);
  const bandRows = Math.ceil(card.deepL / (1 - GUST.drift) / GUST.rowL) + 1;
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
        hangs: false,
      };
      // No room yet (its litter would lie across the banner's foot), or lifted beyond the gust's reach.
      if (!(p.span > 0) || p.b - 2 * h < card.fromL || p.b > card.toL) continue;
      // Separated: bare where it would lie too near litter lifted before it and still in the air, at any
      // front the two share (asked at the first, the last and between: both are carried outward on their
      // own bearings, so they draw apart or keep their distance). Asked of the litter near its bearing
      // alone: no litter in the air lies nearer the banner than this place's own, less the front's depth.
      let free = true;
      const least = Math.max(0, p.b - card.deepL);
      for (const q of near(p.th, least)) {
        if (q.row < j - bandRows) continue;
        const from = Math.max(p.b, q.b), to = Math.min(p.b + p.span, q.b + q.span);
        if (from > to || farApart(p, q, Math.min(standsAt(p, from), standsAt(q, from)))) continue;
        for (let s = 0; s <= GUST.askAt && free; s++) if (apart(p, q, from + ((to - from) * s) / GUST.askAt) < GUST.apartL) free = false;
        if (!free) break;
      }
      if (free) {
        all.push(p);
        bySector[sectorOf(p.th)]!.push(p);
      }
    }
  }
  // WHICH PUFFS HANG: one that stays apart from all else that hangs, from the band's back until it is gone.
  // Asked in the order they leave the band, so each is asked against those that hang already. What hangs
  // longer goes slower: once two lie one behind the other by `apartL` they only draw apart, so a pair is
  // asked only while the two lie abreast. The band's own litter is not asked: it is the same litter in the
  // same places with or without the hang (a puff lifted where one still hangs lies over it for a few ticks:
  // the front's dust over what it left).
  const leaving = all.filter((p) => !p.straw).sort((p, q) => p.b + p.span - (q.b + q.span) || p.row - q.row || p.at - q.at);
  for (const p of leaving) {
    const out = p.b + p.span;
    p.hangs = true;
    // Nothing that is in the air while it hangs lies nearer the banner than the hang's depth behind it.
    for (const q of near(p.th, Math.max(0, standsAt(p, out) - p.h - GUST.hangL))) {
      if (q === p || !q.hangs) continue;
      const from = out, to = Math.min(out + HANG_RUN, endsAt(q));
      if (from > to || farApart(p, q, Math.min(standsAt(p, from), standsAt(q, from)))) continue;
      for (let f = from; ; f = Math.min(to, f + GUST.hangAskL)) {
        const cp = standsAt(p, f), cq = standsAt(q, f);
        // One behind the other, far enough: they only draw apart from here.
        if (Math.abs(cp - cq) - p.h - q.h >= GUST.apartL) break;
        if (apart(p, q, f) < GUST.apartL) {
          p.hangs = false;
          break;
        }
        if (f >= to) break;
      }
      if (!p.hangs) break;
    }
  }
  homes = { of: card, all };
  return all;
}

/** How strong a thing is at the share `q` of its life: it comes over the first of it and thins over the last. */
const strength = (q: number): number => Math.max(0, Math.min(1, q / GUST.rise, (1 - q) / GUST.fall));

function add(sink: WorldSink, ring: { x: number; y: number; r: number } | null, shape: 'disc' | 'box', x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number, least: number = GUST.faint): void {
  if (!(alpha >= least)) return;
  if (ring !== null && Math.hypot(x - ring.x, y - ring.y) + (shape === 'box' ? STRAW_REACH : sx) > ring.r) return;
  sink.add(shape, x, y, sx, sy, rot, colour, Math.min(1, alpha));
}

/** The tell: litter stirring at the banner's foot. */
function foot(it: WorldItem, sink: WorldSink, regional: typeof gustLA2 | undefined): void {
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
    if (regional) regional(sink, x, y, a, 2 * half, straw ? GUST.strawAlpha : GUST.fleckAlpha, k);
    else if (straw) sink.add('box', x, y, GUST.strawL, GUST.strawThinL, (grain(me, 5) + GUST.strawTurns * t * way) * TURN, GUST.straw, GUST.strawAlpha);
    else sink.add('disc', x, y, half, half, 0, k % 2 === 0 ? DUST.light : DUST.dust, GUST.fleckAlpha);
  }
}

/** A puff of dust in the air at a front: where it stands, how strong it is, its paler heart's strength, whether it hangs behind the band and how far it has fallen behind the band's back. */
interface Dust { readonly p: Home; readonly c: number; readonly w: number; readonly light: number; readonly hung: boolean; readonly fell: number }

/**
 * What a front of the strike (within the card's reach) has in the air: the puffs of dust, the straws, and
 * the band's strongest puff (what hangs is held to a share of it).
 */
function lift(card: GustRead, it: WorldItem, ring: { x: number; y: number; r: number } | null, front: number): { dusts: Dust[]; straws: Home[]; strongest: number } {
  const k = GUST.hangOf;
  const straws: Home[] = [];
  const dusts: Dust[] = [];
  let strongest = 0;
  for (const p of homesOf(card)) {
    if (front < p.b || front > endsAt(p)) continue;
    const out = p.b + p.span;
    const hung = front > out;
    const c = standsAt(p, front);
    // Nothing of the gust lies beyond the card's reach.
    if (c + p.h > card.toL) continue;
    if (p.straw) {
      straws.push(p);
      continue;
    }
    // Whole or not at all at the ring wall: no tail is left where its head is cut.
    if (ring !== null && Math.hypot(it.x + Math.cos(p.th) * c - ring.x, it.y + Math.sin(p.th) * c - ring.y) + p.h > ring.r) continue;
    if (hung) {
      // Behind the band: thinner with its distance behind the band's back, nothing at `hangL`.
      const fell = fallen(front - out);
      dusts.push({ p, c, w: p.deep * k * Math.max(0, 1 - fell / GUST.hangL), light: 0, hung, fell });
      continue;
    }
    const q = (front - p.b) / p.span;
    // A puff that hangs thins in the band to its hanging strength and no further; its paler heart, and a
    // puff that does not hang, thin to nothing at the band's back.
    const light = strength(q) * p.deep;
    const w = p.hangs ? Math.min(1, q / GUST.rise, k + ((1 - k) * (1 - q)) / GUST.fall) * p.deep : light;
    // Whole or not at all where it is faint, too: no head without its tail.
    if (!(Math.min(GUST.tailAlpha, GUST.headAlpha, GUST.lightAlpha) * w >= GUST.faint)) continue;
    strongest = Math.max(strongest, w);
    dusts.push({ p, c, w, light, hung, fell: 0 });
  }
  return { dusts, straws, strongest };
}

/** The row `warning`, the look `gust`. */
export function gust(it: WorldItem, sink: WorldSink): void {
  if (!Number.isFinite(it.x) || !Number.isFinite(it.y)) return;
  const regional = litter.get(it.gustLand ?? '');
  if (it.form === 'tell') {
    foot(it, sink, regional);
    return;
  }
  if (it.form !== 'live') return;
  const card = gustCard();
  const front = it.size;
  if (card === null || !Number.isFinite(front) || !(front > card.fromL) || front > card.toL + GUST.hangL) return;
  const ring = it.size2 > 0 && Number.isFinite(it.size2) && Number.isFinite(it.x2) && Number.isFinite(it.y2) ? { x: it.x2, y: it.y2, r: it.size2 } : null;
  // THE SETTLE: past the card's reach the picture is the strike's last tick's, at rest and thinning.
  const past = front > card.toL ? front - card.toL : 0;
  const laid = lift(card, it, ring, past > 0 ? card.toL : front);
  // The band's own parts keep so much of what they were at the strike's last tick (all of it in the strike).
  const keep = past > 0 ? Math.max(0, 1 - past / GUST.hangL) : 1;
  // AT REST A PART THINS TO NOTHING AND IS NOT CUT (numbers.ts, `restLeast`): what the strike's last tick laid
  // (`faint`, as ever) is laid until it can move no pixel; a part that tick did not lay is never laid.
  const least = past > 0 ? GUST.restLeast : GUST.faint;
  const laidLast = (alpha: number): boolean => past === 0 || alpha >= GUST.faint;
  const lights: { x: number; y: number; long: number; broad: number; way: number; w: number }[] = [];
  // What hangs first (it lies under the band's litter), then the band's.
  for (const pass of [true, false]) {
    for (const d of laid.dusts) {
      if (d.hung !== pass) continue;
      const p = d.p;
      // At most so much of the band's strongest at this tick; nothing hangs where the band is empty.
      const w0 = d.hung ? Math.min(d.w, GUST.hangMost * laid.strongest) : d.w;
      if (!(Math.min(GUST.tailAlpha, GUST.headAlpha) * w0 >= GUST.faint)) continue;
      // THE SETTLE: what hung falls behind the carried front as fast as that goes on (the hang's own rule,
      // and held as before); the band's own thins evenly with the carried front's way.
      const w = past > 0 ? (d.hung ? Math.min(GUST.hangOf * p.deep * Math.max(0, 1 - (d.fell + past) / GUST.hangL), w0) : w0 * keep) : w0;
      const mx = it.x + Math.cos(p.th) * d.c, my = it.y + Math.sin(p.th) * d.c;
      // DRAWN OUT ALONG THE GUST'S WAY (the lead's ruling of Dec 5, 2026, 7:54 AM MT): its long way runs from
      // the banner outward, a little off it. A thin tail the whole length; a head, broader and shorter, at
      // the end that leads; a paler heart in the head. So it is longer than broad, narrower and thinner of
      // dust toward the banner, and no part of it is round.
      const way = p.th + p.tilt;
      const long = p.h * 2;
      if (regional) {
        if (w >= least) regional(sink, mx, my, way, long, w, seedOf(p));
        continue;
      }
      const ux = Math.cos(way), uy = Math.sin(way);
      add(sink, null, 'disc', mx, my, p.h, p.side * GUST.tailBroadOf, way, DUST.dust, GUST.tailAlpha * w, least);
      const head = (long * GUST.headOf) / 2;
      const hx = mx + ux * (p.h - head), hy = my + uy * (p.h - head);
      add(sink, null, 'disc', hx, hy, head, p.side, way, DUST.dust, GUST.headAlpha * w, least);
      if (d.hung || !laidLast(GUST.lightAlpha * d.light)) continue;
      const heart = (long * GUST.heartOf[0]) / 2;
      lights.push({ x: hx + ux * (head - heart) * GUST.heartOut, y: hy + uy * (head - heart) * GUST.heartOut, long: heart, broad: p.side * GUST.heartOf[1], way, w: d.light * keep });
    }
  }
  // The dust first, then its paler hearts, then the straws: a straw is never under dust.
  for (const l of lights) add(sink, null, 'disc', l.x, l.y, l.long, l.broad, l.way, DUST.light, GUST.lightAlpha * l.w, least);
  // A straw tumbles as the front carries it; at rest (the settle) it lies as it lay.
  const at = past > 0 ? card.toL : front;
  for (const p of laid.straws) {
    const q = (at - p.b) / p.span;
    const c = standsAt(p, at);
    const me = { x: p.row, y: p.at };
    const full = GUST.strawAlpha * strength(q);
    if (!laidLast(full) || full * keep < least) continue;
    const x = it.x + Math.cos(p.th) * c, y = it.y + Math.sin(p.th) * c;
    const turn = (grain(me, 6) + GUST.strawTurns * q * (grain(me, 7) < 0.5 ? -1 : 1)) * TURN;
    if (regional) {
      if (ring && Math.hypot(x - ring.x, y - ring.y) + STRAW_REACH > ring.r) continue;
      regional(sink, x, y, turn, GUST.strawL, full * keep, seedOf(p));
    } else add(sink, ring, 'box', x, y, GUST.strawL, GUST.strawThinL, turn, GUST.straw, full * keep, least);
  }
}
