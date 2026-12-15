// Bramble Cutoff: the signature of the Reliquary Hart, the Runner of the Blackwood Weald (land 2).
// Its card: game-plan/boss-cards/LA2-blackwood-weald.md l.166 to l.171.
//
//   Sees    (l.167) "An eligible R1 uses neutral broken outlines for its five 0.6 L radius circles since they
//                    never hurt. Same 0.9 s kit tell plus first-loop extension. ... The inside end shows a
//                    pale arrow and a dry snap."
//   Happens (l.168) "The linked discs are R1's five rings, touching rim to rim, a wall 6.0 L long with no
//                    way between them (LR471 (7) point 2); they are solid to both riders while live, for
//                    `hart.bramble.life_s` = 6.0 s. No damage, slow or contact pull. Keep a gap on the
//                    inside of the Hart's bend (`EscapeGap`: `way_out_clear_L` = 1.16 L or more clear of any
//                    other solid, `way_out_solid_L` = 1.63 L or more clear of any danger mark ...); it
//                    continues its normal outside chase line. A link is legal only when that gap is within
//                    the rider's reach in the 0.9 s tell (2.4 L) or he is already on the Hart's side of the
//                    wall, and no disc lies under the knight or within 0.58 L of his body's edge when the
//                    tell starts ... An R1 without a legal link uses the normal damage marks and patch
//                    behaviour."
//   Can do  (l.169) "Stay level with the chest on the inside flank and hit the exposed hinge from within
//                    `hart.cutoff.range_L` = 2.0 L while the wall is live. It counts only from the side, not
//                    from in front or behind. ... `hart.cutoff.open_s` = 1.5 s, once per link, starting
//                    after any attack already under way. No coin spill beyond the normal Runner rule."
//   Never   (l.170) "Never places a solid disc under the knight, within 0.58 L of his body's edge when the
//                    tell starts, or in the only exit ... No unmarked gore during the hinge opening, and no
//                    chase signature window can delay LR32's escape."
//   The stronger form (l.171): "R4 above after R2."
//
// What it gives the role (`spill` of the Runner's seams, and `hit` of the beat seams): at R1's lock, whether its rings
// link into the neutral wall and for how long the wall is solid; and the word that a hit on the hinge, from
// the inside flank while the wall is live, drops it open, once a link.
// Its state: the ticks the wall is live between, the side of it the gap is kept on, whether the hinge has
// been hit.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE GAP (l.168; the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, his readings, built as HIS RULING):
// - the inside end is the end of the row nearer the ring's centre (a row both of whose ends lie as near: the
//   end by the Hart);
// - the Hart's side is the side of the row's line on which the ring's centre lies;
// - a link is legal for a rider on the outer side when a clear disk `way_out_clear_L` across fits round that
//   end within his reach in the tell (`hart.bramble.reach_L`).
// The signature keeps the inside end and the gap's place in its state (`end`, `gap`): where l.167's pale
// arrow is to be drawn, from the end's disc to the gap. It draws nothing itself; of the tell it says one
// sound, the dry snap of the last beat (the `tick` seam below).
//
// THE WALL (l.168, "solid to both riders while live"): the role raises each ring as a barrier of the field
// from the tick its tell ends to its time (runner.ts, `raiseWall`), so the rings are among the solids this
// signature reads (`solidsOf`, in `firstHit` and in the gap's clear disk) for as long as they stand.
//
// THE PLACE OF A HIT (l.169): the seam `hit` is told the hit itself (beat.ts, BeatSeams.hit); the hinge is read by
// where the RIDER is, as its card places him: see the first PICK at `hit`.
import { firstHit, placeFree, solidsOf, wholeOf } from '../contract/index';
import type { AnyShape, BossFight, Ctx, Json, State, Tick, Vec } from '../contract/index';
import { kitCardNumber } from '../../data/index';
import { sayMoment } from './beats';
import { dist, entryKeyBegins, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const BRAMBLE_CUTOFF_KEY = 'runner.la2';

/** The straps of the carried shrine (game-plan/sound/cues.tsv, `shrine straps`), as the Hart's entry says them: the cue's id, no measure. */
const STRAPS = 'B108';

export type CutoffOwn = {
  /** The wall is live from this tick until that one; both 0 before the first link. */
  from: Tick;
  until: Tick;
  /** The hinge of this link has been hit. */
  hinge: boolean;
  /** The middle of the disc at the wall's inside end, where l.167's arrow starts; null before the first link. */
  end: { x: number; y: number } | null;
  /** The middle of the clear disk that fits round that end, the gap; null where none fits. */
  gap: { x: number; y: number } | null;
};

export function cutoffOwn(fight: BossFight): CutoffOwn {
  return signOwn<CutoffOwn>(fight, BRAMBLE_CUTOFF_KEY);
}

/** Which side of the line from a to b a place lies on: 1, -1, or 0 on the line. */
function sideOf(a: Vec, b: Vec, p: Vec): number {
  const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  return cross > 0 ? 1 : cross < 0 ? -1 : 0;
}

/**
 * The round reach of a mark from its middle: a circle that holds the whole shape. It takes every shape of the
 * contract (AnyShape, src/sim/contract/types.ts l.649), so that it stands when Hazard.shape takes the box
 * (contract 3B): a box's reach is from its middle to a corner (BoxShape: the half-length vector and the half width).
 */
function reachOf(shape: AnyShape): { at: Vec; r: number } {
  if (shape.kind === 'circle') return { at: { x: shape.x, y: shape.y }, r: shape.r };
  if (shape.kind === 'box') return { at: { x: shape.x, y: shape.y }, r: Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy + shape.w * shape.w) };
  if (shape.kind === 'capsule') {
    const a = { x: shape.x0, y: shape.y0 };
    const b = { x: shape.x1, y: shape.y1 };
    return { at: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, r: dist(a, b) / 2 + shape.r };
  }
  return { at: { x: shape.x, y: shape.y }, r: shape.rOuter };
}

/**
 * The wall's inside end and the gap round it (THE GAP, above; l.168 "`way_out_clear_L` = 1.16 L or more clear
 * of any other solid, `way_out_solid_L` = 1.63 L or more clear of any danger mark").
 * PICK (the ruling's "fits round that end" names no place): the clear disk lies on the row's line, past the
 * inside end, its rim on the end disc's rim: the nearest place a rider rounds the end by.
 * PICK (l.168 "clear of any other solid"): the ring's wall and the solids of the state's list. The Hart's
 * own body is not counted: "it continues its normal outside chase line" (l.168), and has ridden off the
 * place by the tell's end.
 * PICK (l.168 "clear of any danger mark"): the disk's middle keeps `way_out_solid_L` less half the disk
 * from every hazard not spent (the plan's own sum, ENEMIES-bosses.md l.144), each hazard taken as the circle
 * that holds it whole: a mark that is no circle can only shut a link out, never let one in.
 */
function gapOf(state: State, ctx: Ctx, fight: BossFight, hart: Vec, rings: { x: number; y: number; r: number }[]): { end: Vec; gap: Vec | null } {
  const ring = fight.ring!;
  const first = rings[0]!;
  const last = rings[rings.length - 1]!;
  // The row's line, from its first disc on to the Hart: asked only of a row that has a side, so never of a
  // first disc at the Hart's own middle.
  const far = dist(first, hart);
  const byHart = dist(first, ring) <= dist(last, ring);
  const end = byHart ? first : last;
  const way = byHart ? 1 : -1;
  const half = ctx.data.number('way_out_clear_L') / 2;
  const away = (end.r + half) * way;
  const gap = { x: end.x + ((hart.x - first.x) / far) * away, y: end.y + ((hart.y - first.y) / far) * away };
  const at = { x: end.x, y: end.y };
  if (dist(gap, ring) + half > ring.r) return { end: at, gap: null };
  if (!placeFree(solidsOf(state), gap.x, gap.y, half)) return { end: at, gap: null };
  const keep = ctx.data.number('way_out_solid_L') - half;
  for (const hazard of state.hazards) {
    if (hazard.phase === 'spent') continue;
    // A reach fills a hole (the contract's wholeOf): the circle holds the whole mark, its hole with it.
    // WHY (the keeper's row O1979, weighed Dec 9, 2026): the reach is a bound and no touch (the PICK above:
    // "each hazard taken as the circle that holds it whole"), so a hole inside it changes nothing that is
    // read here; a gap is never laid in a mark by it, and the fill is wrong toward no gap only.
    const mark = reachOf(wholeOf(hazard.shape));
    if (dist(gap, mark.at) - mark.r < keep) return { end: at, gap: null };
  }
  return { end: at, gap };
}

/** Bramble Cutoff, for the Runner's role: `runner(frame, [brambleCutoff()])`. */
export function brambleCutoff(): Signature<RunnerSeams> {
  return {
    land: 2,
    role: 'Runner',
    name: 'Bramble Cutoff',
    key: BRAMBLE_CUTOFF_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: CutoffOwn & Record<string, Json> = { from: 0, until: 0, hinge: false, end: null, gap: null };
        laySignOwn(fight, BRAMBLE_CUTOFF_KEY, own);
      },

      /**
       * The straps of its entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "Reliquary
       * Hart (LA2) [its own] with shrine straps at entry key 2 (line 153)"; game-plan/SOUND.md l.150: "A prop
       * that a card's Entry line draws sounds at entry, with its key pose, whether or not the same sound is a
       * tell later"): said once, on the first tick of its key. The stronger form's alone: the cue's own row
       * of cues.tsv opens "Dread form", and the plain Hart swings no shrine. The sound alone: no bramble
       * grows by it, no link is made, nothing is laid.
       */
      entry(state, ctx, fight, body) {
        if (runnerOwn(fight).strong && entryKeyBegins(ctx, STRAPS, state.clock.tick, runnerOwn(fight).from)) sayMoment(ctx, body, STRAPS);
      },

      /**
       * Sees (l.167): "husks unwrap on the last beat. The inside end shows a pale arrow and a dry snap."
       * The snap is the cue of game-plan/sound/cues.tsv l.945: "last beat of the linked R1 tell: the husks
       * unwrap and the inside end shows its pale arrow". HIS RULING (the lead's order of Dec 3, 2026, 7:56 PM
       * MT): the last beat is the tell's last key, and game-plan/ENEMIES-animation.md l.47 says when, "The
       * last key ... is reached at 0.8 T and held to T" (the setting `tell_last_key_share`): on a legal link
       * alone, the Hart says it on the tick the last key is reached, that share of the tell's ticks, rounded
       * up; an R1 without a legal link says nothing of it.
       * The tell whose share it is is the CARD'S OWN (R1, Tell), in a first loop too: "A boss's first-loop
       * extra 0.2 s is added to the hold on the last key, with no extra key" (ENEMIES-animation.md l.51; the
       * card, boss-cards/LA2-blackwood-weald.md l.6: "add no painted key"; the manager's BUILD-41B 1 (b),
       * Dec 4, 2026, 1:08 AM MT). The picture reaches its last key there and holds it through the extra
       * (src/world/bodies/big/big.ts, attackPose), so the cue sounds on the picture's last key.
       * The linked tell is known by the role's own bag: R1's tell under way that ends on the tick the wall
       * goes live (`from`, written by `spill` on the tick the tell is laid). A tell that is cut (a Rise
       * again) is no tell under way and says nothing; a tell holds for no Freeze (LR67), so its ticks are
       * the clock's.
       * The tick is the first of the tell on which the share of it gone by is the setting's or more: the
       * same tick as the share of the tell's ticks rounded up, asked without a product that a float may
       * carry a hair past a whole tick.
       */
      tick(state, ctx, fight, body) {
        const bag = runnerOwn(fight);
        if (bag.phase !== 'tell' || bag.attack !== 'caltrop') return;
        const total = bag.until - bag.from;
        if (total <= 0 || bag.until !== cutoffOwn(fight).from) return;
        const share = ctx.data.number('tell_last_key_share');
        const card = Math.min(total, ctx.ticks(kitCardNumber('R1', 'Tell', 'time_s')));
        const gone = state.clock.tick - bag.from;
        if (gone / card >= share && (gone - 1) / card < share) sayMoment(ctx, body, 'B643');
      },

      /**
       * Sees (l.167), Happens (l.168), Never (l.170): the link, when it is legal.
       * The wall is the rings R1 lays (l.168 "R1's five rings ... a wall 6.0 L long"). HIS RULING (the
       * manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, on ENEMIES-bosses.md l.154): a ring that lies
       * across the ring's wall is laid and is solid, not dropped whole; the role lays every ring any part
       * of which lies inside the wall (runner.ts, startCaltrop), and a link is made of what it lays.
       * HIS RULING (THE GAP, above): the Hart's side is the side of the row's line the ring's centre lies on.
       * A wall whose line runs through the ring's middle has no such side: no link (PICK, the ruling names
       * no case for it).
       * PICK (the first case, "within his 2.4 L"): from his middle to the middle of the clear disk, by a
       * straight line no solid of the state's list stands in (the rings are not solid in the tell).
       */
      spill(state, ctx, fight, body, rings, tellS) {
        const own = cutoffOwn(fight);
        const ring = fight.ring;
        if (!ring || runnerOwn(fight).leaving) return null;
        if (rings.length === 0) return null;
        // The wall's line: from its first disc on to the Hart, the way it rides.
        const first = rings[0]!;
        const inside = sideOf(first, body.pos, ring);
        if (inside === 0) return null;
        const rider = state.rider.pos;
        const knight = ctx.data.number('rider_body_radius_L');
        const round = gapOf(state, ctx, fight, body.pos, rings);
        if (sideOf(first, body.pos, rider) !== inside) {
          // The first case (l.168): the gap within his reach in the tell.
          if (!round.gap) return null;
          if (dist(rider, round.gap) > ctx.data.number('hart.bramble.reach_L')) return null;
          if (firstHit(solidsOf(state), rider.x, rider.y, round.gap.x, round.gap.y, knight)) return null;
        }
        // No disc under the knight, or within the card's clear of his body's edge (l.168, l.170).
        const clear = ctx.data.number('hart.bramble.clear_L');
        if (rings.some((r) => dist(r, rider) < r.r + knight + clear)) return null;
        const life = ctx.data.number('hart.bramble.life_s');
        own.from = state.clock.tick + ctx.ticks(tellS);
        own.until = own.from + ctx.ticks(life);
        own.hinge = false;
        own.end = round.end;
        own.gap = round.gap;
        return { neutral: true, solidS: life };
      },

      /**
       * Can do (l.169): the hinge, hit from the inside flank within `hart.cutoff.range_L` while the wall is
       * live, once a link.
       * PICK (LA2-blackwood-weald.md l.169 "Stay level with the chest on the inside flank and hit the exposed
       * hinge from within `hart.cutoff.range_L`" places the rider, and names no place of the blow): the
       * flank, the side and the range are read from where the rider is, whatever the hit's own place; the
       * seam's last word (beat.ts, BeatSeams.hit) is not read here. To undo: read the contract's hitOrigin
       * of that word, as skylord-la2.ts does.
       * PICK (l.169 "from within `hart.cutoff.range_L`" names no ends): from the Hart's middle to the rider's.
       * PICK (l.169 "only from the side, not from in front or behind" names no angle): he is at its side
       * when he stands nearer the line across its body than the line it heads along.
       * PICK (l.169 "the inside flank"): the flank toward the ring's middle, the inside of its bend (above).
       */
      hit(state, ctx, fight, body, _dealt, _now) {
        const own = cutoffOwn(fight);
        const bag = runnerOwn(fight);
        const tick = state.clock.tick;
        const ring = fight.ring;
        if (!ring || own.hinge || tick < own.from || tick >= own.until || bag.leaving) return null;
        const rider = state.rider.pos;
        if (dist(body.pos, rider) > ctx.data.number('hart.cutoff.range_L')) return null;
        const u = unitOf(bag.head);
        const ahead = { x: body.pos.x + u.x, y: body.pos.y + u.y };
        const along = (rider.x - body.pos.x) * u.x + (rider.y - body.pos.y) * u.y;
        const across = (rider.x - body.pos.x) * -u.y + (rider.y - body.pos.y) * u.x;
        if (Math.abs(across) <= Math.abs(along)) return null;
        const inside = sideOf(body.pos, ahead, ring);
        if (inside === 0 || sideOf(body.pos, ahead, rider) !== inside) return null;
        own.hinge = true;
        // "the rider hits the exposed hinge and the lid swings open" (game-plan/sound/cues.tsv l.946, B644).
        // PICK (cues.tsv l.946, the cue's "start of the 1.5 s opening"; the role may hold an earned opening
        // to the end of
        // the beat under way, beat.ts): said on the tick of the hit, the one tick this file knows. To undo:
        // a seam of the role told on the tick the earned opening begins.
        sayMoment(ctx, body, 'B644');
        // "No coin spill beyond the normal Runner rule" (l.169): the hinge spills nothing of its own.
        return { openS: ctx.data.number('hart.cutoff.open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
