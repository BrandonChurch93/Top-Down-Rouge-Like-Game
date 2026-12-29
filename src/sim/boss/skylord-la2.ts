// Bare-Wing Volley: the signature of the Hollowmoon Owl, the Skylord of the Blackwood Weald (land 2).
// Its card: game-plan/boss-cards/LA2-blackwood-weald.md l.112 to l.117.
//
//   Sees    (l.113) "Only at the second S1 perch, folded wing elbows rise into a tent and the disc looks
//                    straight out. Six FX6-1 Bolt lines open to the sides, three from each wing at 67, 90 and
//                    113 degrees from the way it faces (`owl.feather.bank_step_deg` = 23), with a clear
//                    approach from the front, a wedge 134 degrees wide toward the ring's centre ... Hear a
//                    feather rattle for `owl.feather.tell_s` = 0.9 s plus the first-loop extension."
//   Happens (l.114) "`owl.feather.count` = 6, three a side, `owl.feather.width_L` = 0.25 L each to wall,
//                    `owl.feather.travel_s` = 0.3 s. One hit beat, Hit with shared grace".
//   Can do  (l.115) "Approach through the clear front wedge and tag the stripped wing just after the volley
//                    ... The wing stays stripped for `owl.feather.counter_s` = 0.60 s after its quills
//                    finish; any part after normal perch is plain, not open. A hit on that side in the
//                    window makes it sag onto both claws ...; `owl.feather.open_s` = 1.6 s from that hit
//                    replaces remaining perch. ... The stripped wing is the one on the rider's side of the
//                    Owl's facing line when the quills fly; if he is on that line, the left".
//   Never   (l.116) "No dart during lane travel, no hit from unmarked quills, and no volley unless both the
//                    full kill-free approach and counter window fit without another warned attack. S4 has no
//                    darts."
//   The stronger form (l.117): "S4 above follows the second S1 perch."
//
// What it gives the role (the beat seams of beat.ts): the volley as one beat in the second Swoop's perch's place (its
// six marks, its tell, its flight, the counter window, and the perch's own opening over its first seconds),
// which wing is stripped, and the word that a hit in the window on that side drops it open.
// Its state: the way it faces through the volley and the stripped wing.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE PLACE OF A HIT (l.115 "A hit on that side"): the seam `hit` is told the hit itself (beat.ts, BeatSeams.hit),
// and the side is read from the place the blow comes from, by the contract's word (hits.ts, hitOrigin).
//
// WAITS: nothing of the contract's any more.
// - The Owl's 2 L deadfall log as a solid (`owl.drop.obstacle_length_L`, l.108) is built, and it is the
//   role's: the kit's block at the land's length (skylord.ts, the kit's `drop.logL`), a barrier of the field
//   since CONTRACT 3 (the bag's `blocks`). A log is not counted in the front wedge here.
import { TAU } from '../../core/math';
import { kitCardNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { hitOrigin } from '../contract/index';
import type { BossFight, Enemy, Json } from '../contract/index';
import { sayMoment } from './beats';
import { rad } from './kit';
import { angleTo, laySignOwn, signOwn, toRingWall, unitOf } from './role';
import type { BeatMark, Signature } from './role';
import { skylordOwn } from './skylord';
import type { SkylordSeams } from './skylord';

/** The key of fight.own this signature keeps its state under. */
export const BARE_WING_VOLLEY_KEY = 'skylord.la2';

/** The name on the land card (l.112). */
export const BARE_WING_VOLLEY = 'Bare-Wing Volley';

export type VolleyOwn = {
  /** The way the Owl faces through the volley, in radians. */
  face: number;
  /** The stripped wing: 1 its left, -1 its right, 0 while none is stripped. */
  stripped: number;
};

export function volleyOwn(fight: BossFight): VolleyOwn {
  return signOwn<VolleyOwn>(fight, BARE_WING_VOLLEY_KEY);
}

/**
 * The side of the Owl's facing line a place is on: 1 its left, -1 its right (y grows down the screen: the
 * left of a facing is that facing turned a quarter against the clock, as the Warlord's leftOf).
 * "if he is on that line, the left" (l.115).
 */
function sideOf(body: Enemy, face: number, place: { x: number; y: number }): number {
  const u = unitOf(face);
  const left = (place.x - body.pos.x) * u.y - (place.y - body.pos.y) * u.x;
  return left >= 0 ? 1 : -1;
}

/** Bare-Wing Volley, for the Skylord's role: `skylord(frame, [bareWingVolley()])`. */
export function bareWingVolley(): Signature<SkylordSeams> {
  return {
    land: 2,
    role: 'Skylord',
    name: BARE_WING_VOLLEY,
    key: BARE_WING_VOLLEY_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: VolleyOwn & Record<string, Json> = { face: 0, stripped: 0 };
        laySignOwn(fight, BARE_WING_VOLLEY_KEY, own);
      },

      /**
       * Sees (l.113), Happens (l.114): only at the second Swoop's perch, the volley in the perch's place.
       * "S4 has no darts" (l.116): the perch after a Cross Swoop is no Swoop's perch.
       * PICK (l.113 "the disc looks straight out" beside "a clear approach from the front, a wedge ... toward
       * the ring's centre" names no facing): it faces the ring's centre from its perch; from the very centre,
       * back along its own aim.
       * PICK (l.113 "three from each wing" names no point the quills leave from; ENEMIES-bosses.md l.153 "a
       * shot leaves from the weapon point the body card names", and the body card's point WAITS for the
       * data): each line leaves the edge of its body and runs to the ring wall, as the Runner's knives do.
       * The middle line of each wing flies square to its facing ("to the sides": a quarter turn), the others
       * `owl.feather.bank_step_deg` before and behind it; the card's 67, 90 and 113 degrees and its 134-degree
       * front wedge are that quarter turn and that step.
       */
      beat(_state, ctx, fight, body, joint) {
        const ring = fight.ring;
        if (!ring || joint.next !== 'perch' || joint.last !== 'swoop' || joint.nth !== 2) return null;
        const n = (name: SettingName): number => ctx.data.number(name);
        const own = volleyOwn(fight);
        own.face = angleTo(body.pos, ring, skylordOwn(fight).aim + TAU / 2) + 0;
        own.stripped = 0;
        const count = n('owl.feather.count');
        // "three a side" (l.114): the count shared between its two wings.
        const aSide = Math.floor(count / 2);
        const step = rad(n('owl.feather.bank_step_deg'));
        const half = n('owl.feather.width_L') / 2;
        const marks: BeatMark[] = [];
        for (const side of [1, -1]) {
          for (let k = 0; k < aSide; k++) {
            // To its left the angle falls (y grows down the screen); the quills fan evenly about the square line.
            const angle = own.face - side * (TAU / 4 + (k - (aSide - 1) / 2) * step);
            const u = unitOf(angle);
            const reach = toRingWall(ring, body.pos, angle);
            // A quill with no way to fly makes no volley (l.116 "no volley unless ... fit"): the perch is plain.
            if (reach <= body.radius) return null;
            marks.push({
              class: 'Hit',
              once: true,
              shape: {
                kind: 'capsule',
                x0: body.pos.x + u.x * body.radius + 0, y0: body.pos.y + u.y * body.radius + 0,
                x1: body.pos.x + u.x * reach + 0, y1: body.pos.y + u.y * reach + 0,
                r: half,
              },
            });
          }
        }
        return {
          name: BARE_WING_VOLLEY,
          marks,
          clearOf: null,
          tellS: n('owl.feather.tell_s'),
          strikeS: n('owl.feather.travel_s'),
          // "The wing stays stripped for `owl.feather.counter_s` ... after its quills finish" (l.115).
          recoveryS: n('owl.feather.counter_s'),
          // "any part after normal perch is plain, not open" (l.115): open for the kit's perch and no longer.
          openS: kitCardNumber('S1', 'Recovery', 'time_s'),
          instead: true,
          by: body.id,
          face: own.face,
          helpers: null,
        };
      },

      /**
       * "The stripped wing is the one on the rider's side of the Owl's facing line when the quills fly; if he
       * is on that line, the left" (l.115): settled on the first tick of the flight, and kept.
       */
      beatTick(state, ctx, fight, body, now) {
        if (now.name !== BARE_WING_VOLLEY) return null;
        // Preserve the six locked lines for paint, but hurt only along the
        // segment each feather crosses this tick, not all the way to the wall.
        if (now.phase === 'strike') {
          for (const h of state.hazards) {
            if (h.ownerId !== body.id || h.attack !== now.name || h.phase !== 'live' || h.shape.kind !== 'capsule') continue;
            if (state.clock.tick === h.liveAt) h.mark = { kind: 'boltLine', shape: h.shape, from: now.began };
            if (h.mark?.kind !== 'boltLine' || h.mark.shape.kind !== 'capsule') continue;
            const { x0, y0, x1, y1, r } = h.mark.shape;
            const span = h.endAt - h.liveAt;
            const t = state.clock.tick - h.liveAt;
            const dx = (x1 - x0) / span, dy = (y1 - y0) / span;
            h.shape = { kind: 'capsule', r, x0: x0 + dx * t, y0: y0 + dy * t,
              x1: x0 + dx * (t + 1), y1: y0 + dy * (t + 1) };
          }
        }
        const own = volleyOwn(fight);
        if (now.phase === 'strike' && own.stripped === 0) {
          own.stripped = sideOf(body, own.face, state.rider.pos);
          // "signature hit: six quills streak down their lines" (game-plan/sound/cues.tsv, B489): the same tick.
          sayMoment(ctx, body, 'B489');
        }
        return null;
      },

      /**
       * Can do (l.115): a hit on the stripped side in the window after the quills finish drops it open for
       * `owl.feather.open_s` from that hit, in place of what is left of the perch. Once a volley.
       * "A hit on that side" (l.115): the side of the facing line the blow comes from, by the contract's word
       * for the place of the hit the seam is told (hits.ts, hitOrigin; the keeper's row O2432). Where the
       * frame hands no hit, and for a hit that says neither a place nor a kind, that is where the rider is.
       * PICK (LA2-blackwood-weald.md l.115 "A hit on that side" names no reading of a blow that comes from
       * the facing line itself): the left, as the card's own word for the wing that is stripped.
       * PICK (LA2-blackwood-weald.md l.115 names a side for the hit, and no reading of a strike with no place
       * on the ground, a bolt from the sky): it is on no side and earns nothing. To undo: one line here.
       */
      hit(state, ctx, fight, body, _dealt, now, blow) {
        if (!now || now.name !== BARE_WING_VOLLEY || now.phase !== 'recovery') return null;
        const own = volleyOwn(fight);
        const from = blow ? hitOrigin(state, blow) : state.rider.pos;
        if (own.stripped === 0 || from === null || sideOf(body, own.face, from) !== own.stripped) return null;
        own.stripped = 0;
        return { openS: ctx.data.number('owl.feather.open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
