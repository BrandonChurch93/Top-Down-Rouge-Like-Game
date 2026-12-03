// Buck the Downdraft: the signature of the Great Roc, the Skylord of the Scorched Wastes (land 4).
// Its card: game-plan/boss-cards/LA4-scorched-wastes.md l.127 to l.133.
//
//   Sees    (l.128) "On S3 (Desert Eyrie Cry), the instant the 3 L Shockwave ring finishes, the grounded Roc
//                    crouches and beats its vast wings twice in place for `greatroc.gust_s` = 1.2 s to lift
//                    off the sand, blowing a wide, harmless Sand Downdraft (neutral tan streaming sand cone,
//                    60 degrees wide, `greatroc.gust_len_L` = 4.0 L long, never danger colour, never moves or
//                    slows the knight per LR69) in one shown direction directly ahead of its chest."
//   Happens (l.129) "If undisturbed, the Roc completes its two wingbeats at 1.2 s and climbs cleanly back
//                    into flight. If the rider charges straight up the blowing Sand Downdraft from outside
//                    the 3 L ring to within `greatroc.gust_close_L` = 1.8 L of the Roc's chest before
//                    `greatroc.gust_s` = 1.2 s ends, ... the heavy Roc ... aborts its takeoff, and tumbles
//                    onto the sand for `greatroc.stall_open_s` = 2.0 s, open (`open_bonus_boss`)."
//   Can do  (l.130) "Step outside S3's 3 L Shockwave ring, spot which way the neutral tan Sand Downdraft
//                    streams the instant the ring clears, and spur straight up into the wind against the
//                    Roc's chest to stall its takeoff."
//   Never   (l.131) "Never moves or slows the knight inside the Sand Downdraft (LR69); never deals damage
//                    with the Sand Downdraft; never aims the Sand Downdraft straight into a wall or pillar
//                    with less than 2.0 L of clear approach (LR29, LR71); never rolls the S2 drum without
//                    showing its full 3.0 L Charge lane during the 1.0 s tell."
//   The stronger form (l.133): "Added attack: Sun-Cross Dive (S4) slotted after the second Swoop's perch
//                    before the opening" (the role's loop of the stronger form).
//
// What it gives the role: a beat at the joint after S3 (the neutral cone, no tell and no strike, the two
// wingbeats as its recovery), and on each tick of it whether the rider bucked the downdraft (`beatTick`: the
// beat ends, the Roc stands open).
// Its state: whether the rider has been outside S3's ring in this downdraft, whether it was settled.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - Two numbers the card writes with no name (asked of the data agent): the cone's width, "60 degrees wide"
//   (l.128), and the clear approach, "less than 2.0 L of clear approach" (l.131). Until they are named they
//   are handed in (`given.coneDeg`, `given.clearL`); with either missing the signature is off whole.
// - "a wall or pillar" (l.131): the ring wall is measured; the pillars (the Skylord's blocks) are no solids
//   of the contract yet (skylord.ts, WAITS FOR CONTRACT 3), so no pillar is measured.
// - S2's rolling drum (l.128 "S2 ... keeps its 3.0 L rolling column drum", `greatroc.roll_*`): the land's
//   own S2, the role's kit, not this signature's: not built here (said to the lead).
import { atan2, cos, hypot, sin } from '../../core/math';
import type { BossFight, Json, Shape, Vec } from '../contract/index';
import { rad } from './kit';
import { angleTo, laySignOwn, signOwn, toRingWall, unitOf } from './role';
import type { Signature } from './role';
import { skylordKit, skylordOwn } from './skylord';
import type { SkylordSeams } from './skylord';

/** The key of fight.own this signature keeps its state under. */
export const BUCK_THE_DOWNDRAFT_KEY = 'skylord.la4';

/** The name on the land card (l.127). */
export const BUCK_THE_DOWNDRAFT = 'Buck the Downdraft';

const LAND = 4;

export type DowndraftOwn = {
  /** The cone as it was locked: its point (the Roc's chest) and its direction. */
  x: number;
  y: number;
  dir: number;
  /** True once the rider was outside S3's ring on a tick of this downdraft. */
  outside: boolean;
  /** True once this downdraft was bucked. */
  bucked: boolean;
};

export function downdraftOwn(fight: BossFight): DowndraftOwn {
  return signOwn<DowndraftOwn>(fight, BUCK_THE_DOWNDRAFT_KEY);
}

/** What the card writes with no name, handed in until the data names it (see WAITS). */
export type DowndraftGiven = {
  /** The cone's whole width, in degrees (l.128). */
  coneDeg?: number;
  /** The clear approach the cone must have before a wall, in L (l.131). */
  clearL?: number;
};

/** Buck the Downdraft, for the Skylord's role: `skylord(frame, [buckTheDowndraft(given)])`. */
export function buckTheDowndraft(given: DowndraftGiven = {}): Signature<SkylordSeams> {
  const coneDeg = given.coneDeg ?? null;
  const clearL = given.clearL ?? null;
  return {
    land: LAND,
    role: 'Skylord',
    name: BUCK_THE_DOWNDRAFT,
    key: BUCK_THE_DOWNDRAFT_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: DowndraftOwn & Record<string, Json> = { x: 0, y: 0, dir: 0, outside: false, bucked: false };
        laySignOwn(fight, BUCK_THE_DOWNDRAFT_KEY, own);
      },

      /**
       * Sees (l.128): the neutral cone, for `greatroc.gust_s`.
       * PICK (l.128 "the instant the 3 L Shockwave ring finishes"): the first joint the role asks at after
       * S3, before the rest, as the Mire's Queen; the cry's own recovery is not cut (the role's kit).
       * PICK (l.128 "for `greatroc.gust_s`" names no part): the two wingbeats are the beat's recovery, with
       * no tell of its own and no strike: the cone warns of nothing. The role still adds the first loop's
       * longer tell to every beat (tellSeconds), so a first loop's downdraft blows that much longer, and may
       * be bucked through it (said to the roles' owner).
       * PICK (l.128 "in one shown direction directly ahead of its chest" names neither): the direction is
       * from the Roc toward the rider on the beat's first tick, locked; the chest is the point of its body's
       * edge on that line.
       * PICK (l.131 "never aims ... straight into a wall ... with less than 2.0 L of clear approach" does not
       * say what it does instead): with less than the handed clear approach from the chest to the ring wall
       * along the cone, there is no downdraft.
       */
      beat(state, ctx, fight, body, joint) {
        if (coneDeg === null || clearL === null) return null;
        if (joint.last !== 'call' || joint.next !== 'rest') return null;
        const own = downdraftOwn(fight);
        own.outside = false;
        own.bucked = false;
        const face = angleTo(body.pos, state.rider.pos, skylordOwn(fight).aim) + 0;
        const u = unitOf(face);
        const chest: Vec = { x: body.pos.x + u.x * body.radius + 0, y: body.pos.y + u.y * body.radius + 0 };
        if (toRingWall(fight.ring!, chest, face) < clearL) return null;
        own.x = chest.x;
        own.y = chest.y;
        own.dir = face;
        const cone: Shape = {
          kind: 'sector',
          x: chest.x,
          y: chest.y,
          rInner: 0,
          rOuter: ctx.data.number('greatroc.gust_len_L'),
          dir: face,
          halfAngle: rad(coneDeg) / 2,
        };
        return {
          name: BUCK_THE_DOWNDRAFT,
          marks: [{ class: null, shape: cone }],
          clearOf: null,
          tellS: 0,
          strikeS: 0,
          recoveryS: ctx.data.number('greatroc.gust_s'),
          openS: 0,
          instead: false,
          by: body.id,
          face,
          helpers: null,
        };
      },

      /**
       * Happens (l.129): the rider who was outside S3's ring comes up the cone to within
       * `greatroc.gust_close_L` of the chest before the wingbeats end: the Roc stalls, open
       * `greatroc.stall_open_s`.
       * PICK (l.129 "from outside the 3 L ring" names no moment): his middle was farther from the Roc's
       * middle than the cry's ring reaches (the kit's S3) on a tick of this downdraft.
       * PICK (l.129 "charges straight up the blowing Sand Downdraft" names no measure): on the tick he comes
       * within reach of the chest, his middle is inside the cone (its edge lines inside).
       */
      beatTick(state, ctx, fight, body, now) {
        if (coneDeg === null || now.name !== BUCK_THE_DOWNDRAFT) return null;
        const own = downdraftOwn(fight);
        if (own.bucked) return null;
        const rider = state.rider.pos;
        if (hypot(rider.x - body.pos.x, rider.y - body.pos.y) > skylordKit(ctx.data, LAND).call.radiusL) own.outside = true;
        if (!own.outside) return null;
        const dx = rider.x - own.x;
        const dy = rider.y - own.y;
        const away = hypot(dx, dy);
        if (away > ctx.data.number('greatroc.gust_close_L')) return null;
        const off = away > 0 ? atan2(dy, dx) - own.dir : 0;
        const turn = atan2(sin(off), cos(off));
        if ((turn < 0 ? -turn : turn) > rad(coneDeg) / 2) return null;
        own.bucked = true;
        return { openS: ctx.data.number('greatroc.stall_open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
