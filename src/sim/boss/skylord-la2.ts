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
// What it gives the role (BeatSeams below): the volley as one beat in the second Swoop's perch's place (its
// six marks, its tell, its flight, the counter window, and the perch's own opening over its first seconds),
// which wing is stripped, and the word that a hit in the window on that side drops it open.
// Its state: the way it faces through the volley and the stripped wing.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - THE BEAT SEAMS (asked of the roles' owner Dec 3, 2026, 1:56 AM MT: Beat, Joint, BeatNow, BeatEnd,
//   BeatSeams in role.ts, and SkylordSeams extending BeatSeams). Until the role asks at them the Owl plays the
//   plain kit; the types stand below as this hand's copy and go when role.ts holds them.
// - The place of a hit (the role's `hit` is told the damage, not where the blow fell): see the PICK at `hit`.
// - The Owl's 2 L deadfall log as a solid (`owl.drop.obstacle_length_L`, l.109): the kit's block and the
//   contract's solids (skylord.ts, WAITS FOR CONTRACT 3); a log is not counted in the front wedge here.
import { TAU } from '../../core/math';
import { kitCardNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import type { BossFight, Ctx, DamageClass, Enemy, Json, Shape, State, Tick } from '../contract/index';
import { rad } from './kit';
import { angleTo, laySignOwn, signOwn, toRingWall, unitOf } from './role';
import type { Signature } from './role';
import { skylordOwn } from './skylord';
import type { SkylordSeams } from './skylord';

// ---------------------------------------------------------------------------------------------------
// WAITS: this hand's copy of the beat seams asked of role.ts (see the header).

/** One mark of a beat. A class of null is a neutral mark: no hazard, it never hurts. */
export interface BeatMark { shape: Shape; class: DamageClass | null }

/** A beat of a land's signature: the role plays it as it plays an attack of its kit. */
export interface Beat {
  /** The name on the land card: the hazards' `attack`. */
  name: string;
  /** Every mark locks on the beat's first tick; the danger marks are one way-out check (LR29). */
  marks: BeatMark[];
  /** What the way-out check runs on in place of the danger marks; null for the danger marks. */
  clearOf: Shape[] | null;
  /** The tell, before the role adds the first loop's extension; the strike; the recovery. In seconds. */
  tellS: number;
  strikeS: number;
  recoveryS: number;
  /** Open from the beat's first tick for this long, in seconds; nothing for a beat that is not open. */
  openS: number;
  /** True: played in place of what was about to begin (Joint.next). False: before it. */
  instead: boolean;
  /** The id of the body the marks are of: the boss's own, or a helper's. */
  by: number;
  /** Where the body faces through the beat, in radians; null to stand as it stands. */
  face: number | null;
  /** Helpers called when the strike ends, at the role's own marks and under its cap; null for none. */
  helpers: { behaviour: string; count: number } | null;
}

/** A joint of the loop: what is about to begin, what just ended and how many times it was played this loop. */
export interface Joint { next: string; last: string; nth: number; step: number; loop: number }

/** The beat under way. */
export interface BeatNow { name: string; phase: 'tell' | 'strike' | 'recovery'; from: Tick; until: Tick; began: Tick }

/** A beat ends early: the body stands open for `openS` from this tick. */
export interface BeatEnd { openS: number; coins: number; skip: number; slowTo: number | null }

export interface BeatSeams {
  begin?(state: State, ctx: Ctx, fight: BossFight, body: Enemy): void;
  /** Asked at every joint of the loop, the body standing where `next` begins. */
  beat?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, joint: Joint): Beat | null;
  /** Asked on every tick of a beat under way, after the phase's clock moved. */
  beatTick?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, now: BeatNow): BeatEnd | null;
  /** Asked at every hit on the role's own body that leaves it alive; `now` is null with no beat under way. */
  hit?(state: State, ctx: Ctx, fight: BossFight, body: Enemy, dealt: number, now: BeatNow | null): BeatEnd | Beat | null;
}

// ---------------------------------------------------------------------------------------------------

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
export function bareWingVolley(): Signature<SkylordSeams & BeatSeams> {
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
            if (reach <= body.radius) continue;
            marks.push({
              class: 'Hit',
              shape: {
                kind: 'capsule',
                x0: body.pos.x + u.x * body.radius + 0, y0: body.pos.y + u.y * body.radius + 0,
                x1: body.pos.x + u.x * reach + 0, y1: body.pos.y + u.y * reach + 0,
                r: half,
              },
            });
          }
        }
        if (marks.length === 0) return null;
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
      beatTick(state, _ctx, fight, body, now) {
        if (now.name !== BARE_WING_VOLLEY) return null;
        const own = volleyOwn(fight);
        if (now.phase === 'strike' && own.stripped === 0) own.stripped = sideOf(body, own.face, state.rider.pos);
        return null;
      },

      /**
       * Can do (l.115): a hit on the stripped side in the window after the quills finish drops it open for
       * `owl.feather.open_s` from that hit, in place of what is left of the perch. Once a volley.
       * PICK (l.115 "A hit on that side"; the role is told a hit's damage and not its place, WAITS): a hit
       * is on that side when the rider is on that side of the facing line as it lands; on the line, the left.
       */
      hit(state, ctx, fight, body, _dealt, now) {
        if (!now || now.name !== BARE_WING_VOLLEY || now.phase !== 'recovery') return null;
        const own = volleyOwn(fight);
        if (own.stripped === 0 || sideOf(body, own.face, state.rider.pos) !== own.stripped) return null;
        own.stripped = 0;
        return { openS: ctx.data.number('owl.feather.open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
