// Broken Hunt Count: the signature of the Wolfmother Thane, the Warlord of the Blackwood Weald (land 2).
// Its card: game-plan/boss-cards/LA2-blackwood-weald.md l.139 to l.144.
//
//   Sees    (l.140) "W2's gust passes the living wolves and leaves one, then two pale paw prints beside them
//                    in their attack order. ... the first wolf shows its full Cut-in Charge lane, 0.9 s per
//                    `wolfmother.hunt.tell_s`, plus first-loop extension. The successive cue starts only
//                    after the previous lane is clear of damage."
//   Happens (l.141) "Up to `wolfmother.hunt.max_wolves` = 2 already living wolves make their plain Cut-in on
//                    the shown bearings; use regular Cut-in lane 1.50 L by 0.52 L and 0.26 s travel, Hit; no
//                    additive body hit. ... Other guards hold off. ... Between lunges, hold the second wolf
//                    through the first wolf's whole ordinary recovery so the forearm can be hit before the
//                    next tell."
//   Can do  (l.142) "If she is struck during the first safe help-recovery beat, she drops her hand ... and
//                    blanks the remaining count; open `wolfmother.hunt.open_s` = 1.6 s. ... The rider may
//                    also just dodge and let the count end."
//   Never   (l.143) "No guard bite while her own tell runs; no overlap or attack with a clipped warning; no
//                    chain when no eligible wolf is alive. A mark already shown runs normally rather than
//                    snapping to the rider."
//   The stronger form (l.144): "W4 above follows W2 and any legal signature continuation".
//   The kit's table (l.134, W2's recovery): "Use the signature continuation only if its full lane can show".
//   Her helpers (l.124): "Face each away from an occupied path at entry." (the keeper's row O3010; `called`).
//
// What it gives the role (the beat seams of beat.ts): after the Rallying Roar, a beat for each counted wolf, one after the
// other: the wolf's whole Cut-in lane as the beat's one mark, by the wolf (its `by`), with the count's tell,
// the Cut-in's own travel and the Cut-in's own recovery; and the word that a hit on her in the first wolf's
// recovery blanks the rest of the count and opens her.
// Its state: the loop the count runs in, the wolves it has counted, and whether the count is blanked.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// The role holds the other guards. This beat takes over the counted wolf's steps
// and the leading bite; a fallen wolf still leaves its promised lane.
import { enemyCardNumber } from '../../data/index';
import { firstHit, solidsOf } from '../contract/index';
import type { BossFight, Json, Vec } from '../contract/index';
import { laneTold } from './lane';
import { angleTo, dist, laySignOwn, leadingBand, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { warlordOwn } from './warlord';
import type { WarlordSeams } from './warlord';

/** The key of fight.own this signature keeps its state under. */
export const BROKEN_HUNT_COUNT_KEY = 'warlord.la2';

/** The beat's name: each lane's hazard carries it. */
export const BROKEN_HUNT_COUNT = 'Broken Hunt Count';

/** The enemy card the wolves' lunge is read from, and the behaviour of the guards that make it. */
const CUT_IN = 'Cut-in, Pack Flanker';
const WOLF = 'Pack Flanker';

/**
 * One tick ahead: the order of a step, no number of the game (warlord.ts, AHEAD: in a tick enemies.move runs
 * before boss.move). A word this signature writes on a guard in the boss's move of a tick is read by the
 * guard's own walk on the tick after: a pause that is to stand at the guard's next step names the tick after
 * that step (AHEAD twice), and one that is to end with this tick names the tick after it (AHEAD once).
 */
const AHEAD = 1;

export type HuntOwn = {
  /** The loop this count runs in; -1 before the first. */
  loop: number;
  /** The wolves this count has shown a lane for, in their order: the id of each. */
  counted: number[];
  /** Locked endpoints survive the live box shrinking to the advancing bite. */
  cut?: { x0: number; y0: number; x1: number; y1: number; length: number };
  /** A hit in the first wolf's recovery blanked what was left of this count. */
  blank: boolean;
  /** The guards that were faced at their entry (l.124): the id of each, so that none is faced twice. */
  entered: number[];
  /** The facings told at an entry that still stand: the guard's id and the way written on it. */
  faced: { id: number; x: number; y: number }[];
};

export function huntOwn(fight: BossFight): HuntOwn {
  return signOwn<HuntOwn>(fight, BROKEN_HUNT_COUNT_KEY);
}

/**
 * O3479 (the lead's ruling en108 of Dec 12, 2026, 9:38 PM MT, road B: "the told facing holds for the entry,
 * the guard stands at its mark for the length of its entry, then turns and comes. Nobody walks backward and
 * the rider has his beat to hit them as they enter"): a guard that is told a facing at its entry is stood
 * still by the tool the role has, the bag's `paused` (warlord.ts, writeGuards writes Enemy.pausedUntil from it
 * and holds the guard's attack to the same tick), for as long as the facing told stands (`faced`).
 * `standing` lays or raises the pause of one guard to a tick; it lowers none.
 */
function standing(paused: { id: number; until: number }[], id: number, until: number): void {
  const had = paused.find((p) => p.id === id);
  if (had === undefined) paused.push({ id, until });
  else if (had.until < until) had.until = until;
}

/** Broken Hunt Count, for the Warlord's role: `warlord(frame, [brokenHuntCount()])`. */
export function brokenHuntCount(): Signature<WarlordSeams> {
  return {
    land: 2,
    role: 'Warlord',
    name: BROKEN_HUNT_COUNT,
    key: BROKEN_HUNT_COUNT_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: HuntOwn & Record<string, Json> = { loop: -1, counted: [], blank: false, entered: [], faced: [] };
        laySignOwn(fight, BROKEN_HUNT_COUNT_KEY, own);
      },

      /**
       * O3479: first thing on every tick she is moved, a held one too (beat.ts, `pre`): each guard whose
       * told facing still stands is stood still at its next step (`standing`, AHEAD twice). So the pause
       * follows the facing tick for tick: a Freeze that lengthens the recovery of the call is followed, and
       * after a Rise again, which empties the bag's `paused` (warlord.ts, `rest`), it is laid anew on the
       * next tick.
       */
      tick(state, _ctx, fight) {
        const own = huntOwn(fight);
        if (own.faced.length === 0) return;
        const paused = warlordOwn(fight).paused;
        for (const f of own.faced) if (state.enemies.some((e) => e.id === f.id && !e.gone)) standing(paused, f.id, state.clock.tick + AHEAD + AHEAD);
      },

      /**
       * Sees (l.140), Happens (l.141): after W2, and after each counted wolf's beat, the next wolf's lane.
       * PICK (l.140 "W2's gust passes the living wolves ... the first wolf shows its full Cut-in Charge
       * lane"; l.134 puts "the signature continuation" in W2's recovery poses): the count starts at the
       * joint after the whole Rallying Roar, its recovery too, so that no lane's tell runs in her own.
       * PICK (l.140 "in their attack order" names no order): the order she called them in, the order of the
       * role's bag.
       * PICK (l.141 "on the shown bearings" names no bearing): from the wolf toward the rider when its lane
       * is first shown; locked there (l.143 "A mark already shown runs normally rather than snapping").
       * PICK (l.141 "regular Cut-in lane 1.50 L by 0.52 L" names no start): the lane starts at the wolf's
       * middle.
       * PICK (l.134 "only if its full lane can show"; l.143 "no ... clipped warning"): a wolf whose lane
       * would cross the ring wall is not eligible; the next living wolf in the order is asked instead.
       */
      beat(state, ctx, fight, body, joint) {
        const own = huntOwn(fight);
        const bag = warlordOwn(fight);
        // The entry of the guards last called is over (see `called`): the facing told there is taken away,
        // unless another hand wrote one of its own on the body since.
        // O3479: its pause ends with this tick (AHEAD once): the guard has taken this tick's step already,
        // with the facing told, and walks at its next, with none.
        for (const f of own.faced) {
          const guard = state.enemies.find((e) => e.id === f.id);
          if (guard && guard.facing !== undefined && guard.facing.x === f.x && guard.facing.y === f.y) delete guard.facing;
          const pause = bag.paused.find((p) => p.id === f.id);
          if (pause !== undefined) pause.until = state.clock.tick + AHEAD;
        }
        own.faced = [];
        // The joint of the rest after W2, and the same joint asked again after each wolf's beat.
        if (joint.next !== 'rest') return null;
        if (joint.last === 'roar') {
          own.loop = bag.loop;
          own.counted = [];
          own.blank = false;
        } else if (joint.last !== BROKEN_HUNT_COUNT || own.loop !== bag.loop) return null;
        if (own.blank || own.counted.length >= ctx.data.number('wolfmother.hunt.max_wolves')) return null;
        const ring = fight.ring!;
        const long = enemyCardNumber(CUT_IN, 'Strike', 'long_L');
        const half = enemyCardNumber(CUT_IN, 'Strike', 'wide_L') / 2;
        const rider: Vec = state.rider.pos;
        for (const g of bag.guards) {
          if (g.kind !== WOLF || own.counted.includes(g.id)) continue;
          const wolf = state.enemies.find((e) => e.id === g.id && !e.gone && e.hp > 0);
          if (!wolf) continue;
          const u = unitOf(angleTo(wolf.pos, rider, angleTo(wolf.pos, body.pos, 0)));
          const end = { x: wolf.pos.x + u.x * long + 0, y: wolf.pos.y + u.y * long + 0 };
          if (dist(end, ring) + Math.max(half, wolf.radius) > ring.r ||
              firstHit(solidsOf(state), wolf.pos.x, wolf.pos.y, end.x, end.y, wolf.radius)) continue;
          // "regular Cut-in lane 1.50 L by 0.52 L" (l.141; ENEMIES-behaviours.md l.135, "clipping its feet-side
          // edge at the locked origin"): a lane, so its card's rectangle, the contract's box (./lane.ts,
          // BUILD-36 "nothing of a lane hurts beyond its card's rectangle"). The ring test above is the one
          // of the capsule this was (the lane's end and its half width all round): the box lies inside it.
          const lane = laneTold({ x0: wolf.pos.x + 0, y0: wolf.pos.y + 0, x1: end.x, y1: end.y, r: half });
          own.counted.push(wolf.id);
          own.cut = { x0: wolf.pos.x, y0: wolf.pos.y, x1: end.x, y1: end.y, length: long };
          standing(bag.paused, wolf.id, state.clock.tick + AHEAD + AHEAD);
          return {
            name: BROKEN_HUNT_COUNT,
            marks: [{ shape: lane, class: 'Hit' }],
            clearOf: null,
            tellS: ctx.data.number('wolfmother.hunt.tell_s'),
            strikeS: enemyCardNumber(CUT_IN, 'Strike', 'time_s'),
            // "hold the second wolf through the first wolf's whole ordinary recovery" (l.141).
            recoveryS: enemyCardNumber(CUT_IN, 'Recovery', 'time_s'),
            openS: 0,
            instead: false,
            by: wolf.id,
            face: null,
            helpers: null,
            // "Other guards hold off" (l.141): the role holds her guards through the beat (Beat.guardsHold).
            guardsHold: true,
          };
        }
        return null;
      },

      beatTick(state, _ctx, fight, _body, now) {
        if (now.name !== BROKEN_HUNT_COUNT || now.phase === 'recovery') return null;
        const bag = warlordOwn(fight);
        const hunt = huntOwn(fight);
        const id = hunt.counted[hunt.counted.length - 1];
        const cut = hunt.cut;
        if (id === undefined || !cut) return null;
        const tick = state.clock.tick;
        standing(bag.paused, id, tick + AHEAD + AHEAD);
        const wolf = state.enemies.find(e => e.id === id && !e.gone);
        const t = now.phase === 'tell' ? 0 : (tick - now.from + 1) / (now.until - now.from);
        if (wolf) {
          wolf.pos.x = cut.x0 + (cut.x1 - cut.x0) * t;
          wolf.pos.y = cut.y0 + (cut.y1 - cut.y0) * t;
        }
        if (now.phase === 'strike') {
          const bite = state.hazards.find(h => h.id === bag.inter?.hazards[0]);
          if (bite) {
            const wide = enemyCardNumber(CUT_IN, 'Strike', 'wide_L');
            const deep = enemyCardNumber(CUT_IN, 'Strike', 'deep_L');
            bite.shape = leadingBand(cut, wide, deep, cut.length * t);
          }
        }
        return null;
      },

      /**
       * Her helpers (l.124): "Face each away from an occupied path at entry." Asked by the role on the tick
       * the guards of a Call to Arms step in, after they are born: each guard not yet faced is told a facing
       * (the contract's `Enemy.facing`, E4: "its owner writes it"), a unit vector straight away from the rider.
       * It lays no ground.
       * PICK (game-plan/boss-cards/LA2-blackwood-weald.md l.124 "an occupied path" names no path): the path is
       * the rider's, occupied by him, as the test of the row reads it (tests/sim/boss/
       * warlord-la2-guards-face.test.ts, the boss roles' builder's working reading). To undo: the one line
       * of `way` below.
       * PICK (game-plan/boss-cards/LA2-blackwood-weald.md l.124 "at entry" names no length): the entry lasts
       * to the role's next joint, the end of the recovery of the Call to Arms that called them (`beat` above
       * takes the facing away there), the one moment after the call at which the role asks this signature
       * with no new seam. To undo: tell it in `called` alone and take it away where the entry is ruled to end.
       * O3479: each guard faced here stands still from its first step on (`standing`; `tick` keeps the pause
       * up while the facing stands, `beat` ends both).
       */
      called(state, _ctx, fight, body) {
        const own = huntOwn(fight);
        const bag = warlordOwn(fight);
        const rider: Vec = state.rider.pos;
        for (const g of bag.guards) {
          if (own.entered.includes(g.id)) continue;
          own.entered.push(g.id);
          const guard = state.enemies.find((e) => e.id === g.id && !e.gone);
          if (!guard) continue;
          const way = unitOf(angleTo(rider, guard.pos, angleTo(body.pos, guard.pos, 0)));
          guard.facing = { x: way.x + 0, y: way.y + 0 };
          own.faced.push({ id: g.id, x: guard.facing.x, y: guard.facing.y });
          standing(bag.paused, g.id, state.clock.tick + AHEAD + AHEAD);
        }
        return null;
      },

      /**
       * Can do (l.142): a hit on her in the first wolf's recovery blanks the rest of the count and opens her.
       * PICK (l.142 "blanks the remaining count; open ... 1.6 s" does not say what a count of one wolf
       * earns): the hit in the first wolf's recovery opens her whether a second wolf was left or not.
       */
      hit(_state, ctx, fight, _body, _dealt, now) {
        const own = huntOwn(fight);
        if (!now || now.name !== BROKEN_HUNT_COUNT || now.phase !== 'recovery') return null;
        if (own.blank || own.counted.length !== 1 || own.loop !== warlordOwn(fight).loop) return null;
        own.blank = true;
        return { openS: ctx.data.number('wolfmother.hunt.open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
