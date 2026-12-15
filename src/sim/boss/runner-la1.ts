// Head Off: the signature of the Coin-Thief Fox, the Runner of Borderland Keep (land 1).
// Its card: game-plan/boss-cards/LA1-borderland-keep.md l.174 to l.178, its gold l.181.
//
//   Sees    (l.175) "a faint dust trail (neutral, not the danger colour) shows the path the Runner will take
//                    for the next `fox.path_preview_s` = 1.5 s, curving along the inside of the ring wall."
//   Happens (l.176) "if the rider gets onto that path ahead of the Runner, within `fox.headoff_range_L` =
//                    1.5 L in front of it, the boar shies. It rears, squeals and turns, then stops in the
//                    opening pose for `runner.opening_s`, open (`open_bonus_boss`). It also spills a spray
//                    of coins (counted in `runner.trail_gold_cap`)."
//   Can do  (l.177) "cut across the ring's chord to the trail's end instead of chasing from behind. Plant
//                    the horse on the trail and wait."
//   Never   (l.178) "heading it off never hurts the rider, and the trail is never a lie: the Runner follows
//                    it unless it shies."
//   Gold    (l.181) "The Head Off spray ... drop[s] five coins (`fox.headoff.coins` = 5 ...). All of them
//                    count toward `runner.trail_gold_cap`; a spill past the cap drops nothing."
//
// What it gives the role (runner.ts, RunnerSeams): the way of every stride of its flight, and the word that
// it shies. The role rides the stride, stands open and spills the coins.
//
// Its state is the trail: the places the Runner will stand on, one a tick at its Run, each with how it rides
// there. The trail is a promise: a place once on it is ridden, in its order, whatever the rider does after.
// On every stride the Runner rides along the trail by the length of the stride, and the trail grows at its
// far end by the role's own rule of flight (fleeStep) against where the rider is now. So the rider's ride
// bends only the trail's far end, and a slow or a burst changes how fast the Runner covers the trail, never
// where it runs.
//
// The trail is neutral ground: it is no hazard, and nothing of it is written among the fight's marks. The
// picture reads it from this signature's state (fight.own['runner.la1'].trail).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS: nothing of the contract. The burst (runner.ts; `runner.burst_s`, named by the data since DV15) rides
// the same trail faster.
import type { BossFight, Json, Vec } from '../contract/index';
import { sayMoment } from './beats';
import { dist, entryKeyBegins, footingOf, laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import { fleeStep, runnerKit, runnerOwn, sayEntryCoins } from './runner';
import type { Flight, RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const HEAD_OFF_KEY = 'runner.la1';

/** The boar's hooves skidding as it turns (game-plan/sound/cues.tsv, boar_hoof_skid), as the Fox's entry says them: the cue's id, no measure. */
const HOOF_SKID = 'B057';

/**
 * No measure of the game: two lengths no farther apart than this are one length (the rounding of a stride
 * against the gap between two places of the trail, as ON_SPINE of the contract's solids).
 */
const SAME = 1e-9;

export type HeadOffOwn = {
  /** The dust trail: the places ahead of the Runner, nearest first, a Run's stride apart; empty while it does not flee. */
  trail: Flight[];
};

export function headOffOwn(fight: BossFight): HeadOffOwn {
  return signOwn<HeadOffOwn>(fight, HEAD_OFF_KEY);
}

/** Head Off, for the Runner's role: `runner(frame, [headOff()])`. */
export function headOff(): Signature<RunnerSeams> {
  return {
    land: 1,
    role: 'Runner',
    name: 'Head Off',
    key: HEAD_OFF_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: HeadOffOwn & Record<string, Json> = { trail: [] };
        laySignOwn(fight, HEAD_OFF_KEY, own);
      },

      /**
       * The two sounds of its entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "Fox
       * Plunder-Rider (LA1) with coin_spill at entry key 1 (line 161) and boar_hoof_skid at entry key 2
       * (line 161)"; game-plan/SOUND.md l.150: "A prop that a card's Entry line draws sounds at entry, with
       * its key pose, whether or not the same sound is a tell later"): each said once under its cue's own
       * id for this body, on the first tick of the key its row names; both forms'. The coins are the
       * family's cue, named at the role's one sender (runner.ts, sayEntryCoins); no coin is spilled by it.
       * The skid is the Fox's own: the same sound tells its Wheel and Gore later, by the tell's own beat.
       */
      entry(state, ctx, fight, body) {
        sayEntryCoins(state, ctx, fight, body);
        if (entryKeyBegins(ctx, HOOF_SKID, state.clock.tick, runnerOwn(fight).from)) sayMoment(ctx, body, HOOF_SKID);
      },

      /**
       * Sees (l.175) and Never (l.178): the Runner rides along its trail, and the trail is laid on to the
       * path of the next `fox.path_preview_s`.
       * PICK (l.175 "the path the Runner will take for the next `fox.path_preview_s`" names no gait): the
       * trail is as long as its Run covers in that time. A burst or a slow covers the trail faster or
       * slower and does not change it.
       * PICK (l.178 "the trail is never a lie" names no rule of how it grows): the trail grows only at its
       * far end, by the role's own rule of flight from that end against where the rider is on this tick.
       */
      stride(state, ctx, fight, body, from, stride) {
        const ring = fight.ring;
        if (!ring) return null;
        const own = headOffOwn(fight);
        const gap = runnerKit(ctx.data, state.meta.level.land).runLs / ctx.data.stepHz;
        const places = ctx.ticks(ctx.data.number('fox.path_preview_s'));
        const rider = state.rider.pos;
        // The trail is laid round the solid props as the Runner rides round them (role.ts, fleeStep with
        // its footing): the props of a ring stand still, so a place once on the trail stays free.
        const footing = footingOf(state);
        const grow = (from0: Flight) => {
          let end = own.trail.length > 0 ? own.trail[own.trail.length - 1]! : from0;
          while (own.trail.length < places) {
            end = fleeStep(ring, body.radius, rider, end, gap, footing);
            own.trail.push(end);
          }
        };
        grow(from);
        let at = from;
        let left = stride;
        while (left > 0 && own.trail.length > 0) {
          const next = own.trail[0]!;
          const away = dist(at, next);
          if (away - left <= SAME) {
            at = next;
            left = left - away <= SAME ? 0 : left - away;
            own.trail.shift();
          } else {
            at = {
              x: at.x + ((next.x - at.x) / away) * left + 0,
              y: at.y + ((next.y - at.y) / away) * left + 0,
              head: next.head,
              turn: next.turn,
              wall: next.wall,
              ...(next.round ? { round: next.round } : {}),
            };
            left = 0;
          }
        }
        grow(at);
        return at;
      },

      /**
       * Happens (l.176): the rider is on the trail ahead of the Runner, within `fox.headoff_range_L` in
       * front of it: it shies, open for `runner.opening_s`, and spills `fox.headoff.coins` coins (l.181).
       * PICK (l.176 "within `fox.headoff_range_L` ... in front of it" names no points): the range is
       * measured along the trail from the front edge of its body (its hurt radius from its middle, as the
       * marks are, ENEMIES-bosses.md l.153).
       * PICK (l.176 "gets onto that path" names no width of the path): the rider is on the path when his
       * body (`rider_body_radius_L`) touches the trail's line.
       */
      shies(state, ctx, fight, body) {
        const own = headOffOwn(fight);
        if (own.trail.length === 0) return null;
        const reach = body.hurtRadius + ctx.data.number('fox.headoff_range_L');
        const touch = ctx.data.number('rider_body_radius_L');
        const rider = state.rider.pos;
        let gone = 0;
        let a: Vec = body.pos;
        let on = false;
        for (const b of own.trail) {
          const length = dist(a, b);
          if (length > 0) {
            const ux = (b.x - a.x) / length;
            const uy = (b.y - a.y) / length;
            // The place of this stretch nearest the rider, no farther along the trail than the range.
            const along = Math.max(0, Math.min(length, reach - gone, (rider.x - a.x) * ux + (rider.y - a.y) * uy));
            // Ahead of the Runner: not at its own middle, where a rider at its heels would be.
            if (gone + along > 0 && dist({ x: a.x + ux * along, y: a.y + uy * along }, rider) <= touch) {
              on = true;
              break;
            }
          }
          gone += length;
          if (gone >= reach) break;
          a = b;
        }
        if (!on) return null;
        // It turns (l.176): the trail it shied from is gone, and a new one is laid when it runs again.
        own.trail = [];
        return { openS: ctx.data.number('runner.opening_s'), coins: ctx.data.number('fox.headoff.coins') };
      },

      /**
       * PICK (l.178 "the Runner follows it unless it shies"; ENEMIES-bosses.md l.579 "the boar plants its
       * forefeet" for the Wheel and Gore, l.542 it rides for the gate): a trail shows only a path it will
       * run. On the tick it plants its feet, stands open or leaves for the gate, the trail is gone, and it is
       * laid anew from where it stands when it flees again.
       */
      halt(_state, _ctx, fight) {
        const own = headOffOwn(fight);
        if (own.trail.length > 0) own.trail = [];
      },
    },
  };
}
