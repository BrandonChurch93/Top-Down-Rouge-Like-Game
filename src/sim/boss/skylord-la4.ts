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
// What it gives the role: a beat at the joint of S3's recovery, in that recovery's place (l.124 the Cry's
// Recovery poses are the "wingbeat takeoff, `greatroc.gust_s`"): the neutral cone, no tell and no strike, the
// two wingbeats as its recovery; the cone turned to the nearest clear bearing where the rider's is not clear,
// and the wingbeats with no cone where none is; and on each tick of it whether the rider bucked the downdraft
// (`beatTick`: the beat ends, the Roc stands open).
// Its state: the cone as locked, whether one is shown and how far it was turned from the rider's bearing,
// whether the rider has been outside S3's ring in this downdraft, whether it was settled.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS: nothing. S2's rolling drum (l.128 "S2 ... keeps its 3.0 L rolling column drum", `greatroc.roll_*`)
// is the land's own S2, the role's kit, not this signature's, and the role builds it (skylord.ts, `drop.roll`).
import { PI, atan2, cos, hypot, sin } from '../../core/math';
import { firstHit, solidsOf } from '../contract/index';
import type { BossFight, Enemy, Json, Shape, SimData, State, Vec } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { rad } from './kit';
import { angleTo, laySignOwn, signOwn, tellSeconds, toFirstWall, unitOf } from './role';
import type { Beat, Signature } from './role';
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
  /** True when this takeoff shows a cone; false where no bearing had the clear approach (l.131). */
  shown: boolean;
  /** How far the cone was turned from the rider's bearing, in radians, the short way round; 0: not turned. */
  turn: number;
  /** True once the rider was outside S3's ring on a tick of this downdraft. */
  outside: boolean;
  /** True once this downdraft was bucked. */
  bucked: boolean;
};

export function downdraftOwn(fight: BossFight): DowndraftOwn {
  return signOwn<DowndraftOwn>(fight, BUCK_THE_DOWNDRAFT_KEY);
}

function outsideCry(data: SimData, body: Enemy, rider: Vec): boolean {
  return hypot(rider.x - body.pos.x, rider.y - body.pos.y) > skylordKit(data, LAND).call.radiusL;
}

/**
 * Never (l.131): "never aims the Sand Downdraft straight into a wall or pillar with less than 2.0 L of clear
 * approach". The chest at a bearing, where that bearing has the clear approach; null where it has not.
 * PICK (l.131 names no measure of "straight into"): along the cone's middle line from the chest, the first
 * wall no nearer than `greatroc.gust_clear_L` and no solid on the line that far. The first wall is the
 * ring's, or a wall of the map where the ring lies across one (a Walled Courtyard, a Bridge: the role's
 * `toFirstWall`, contract 3, S3; l.131 says "a wall" and names neither).
 * PICK (l.131 "a wall or pillar" names no list): every solid the contract gives (solidsOf: the field's solids
 * and its barriers, the Skylord's fallen blocks among them, which the role raises).
 * PICK (l.128 "directly ahead of its chest" names no point): the chest is the point of its body's edge on
 * the bearing's line.
 */
function chestAt(state: State, fight: BossFight, body: Enemy, face: number, clearL: number): Vec | null {
  const u = unitOf(face);
  const chest: Vec = { x: body.pos.x + u.x * body.radius + 0, y: body.pos.y + u.y * body.radius + 0 };
  if (toFirstWall(state.field.bounds ?? null, fight.ring!, chest, face) < clearL) return null;
  if (firstHit(solidsOf(state), chest.x, chest.y, chest.x + u.x * clearL, chest.y + u.y * clearL)) return null;
  return chest;
}

/**
 * HIS RULING (the manager, BUILD-31 item 4 (c), Dec 3, 2026, 12:23 PM MT; l.128 "in one shown direction
 * directly ahead of its chest", l.131 forbids an aim and does not take the signature away, LR29 looks for a
 * place first): where the rider's bearing fails l.131 the Roc turns to the bearing nearest his that has the
 * clear approach, locked and shown; no cone only where no bearing is clear.
 * How far the cone is turned from the rider's bearing, in radians, and the chest there; null where no bearing
 * is clear.
 * PICK (BUILD-31 item 4 (c) "the step of the search is yours"; l.131 names none): the bearings tried are his
 * own and then a step at a time to either side of it, up to half a turn; the step is the angle the rider's
 * half width (`rider_body_radius_L`) fills at the clear approach's end (`greatroc.gust_clear_L`), so that no
 * approach he could ride up lies between two bearings tried.
 * PICK (two bearings as near, one to each side; BUILD-31 item 4 (c) "the bearing nearest his" names
 * neither, nor does l.131): the one counted first, toward the greater angle.
 */
function turnOf(state: State, fight: BossFight, body: Enemy, his: number, clearL: number, step: number): { turn: number; chest: Vec } | null {
  const straight = chestAt(state, fight, body, his, clearL);
  if (straight) return { turn: 0, chest: straight };
  for (let k = 1; k * step <= PI; k++) {
    for (const turn of [k * step, -k * step]) {
      const chest = chestAt(state, fight, body, his + turn, clearL);
      if (chest) return { turn, chest };
    }
  }
  return null;
}

/** The two wingbeats (l.128 "beats its vast wings twice in place for `greatroc.gust_s`"), with these marks. */
function wingbeats(body: Enemy, marks: Beat['marks'], face: number | null, gustS: number): Beat {
  return {
    name: BUCK_THE_DOWNDRAFT,
    marks,
    clearOf: null,
    tellS: 0,
    strikeS: 0,
    recoveryS: gustS,
    openS: 0,
    // In the place of the Cry's own recovery (l.124): the role goes on with what follows it.
    instead: true,
    by: body.id,
    face,
    helpers: null,
  };
}

/** Buck the Downdraft, for the Skylord's role: `skylord(frame, [buckTheDowndraft()])`. */
export function buckTheDowndraft(): Signature<SkylordSeams> {
  return {
    land: LAND,
    role: 'Skylord',
    name: BUCK_THE_DOWNDRAFT,
    key: BUCK_THE_DOWNDRAFT_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: DowndraftOwn & Record<string, Json> = { x: 0, y: 0, dir: 0, shown: false, turn: 0, outside: false, bucked: false };
        laySignOwn(fight, BUCK_THE_DOWNDRAFT_KEY, own);
      },

      /**
       * Sees (l.128): the neutral cone, for `greatroc.gust_s`.
       * "the instant the 3 L Shockwave ring finishes" (l.128), and l.124, the Cry's Recovery poses: "3
       * (wingbeat takeoff, `greatroc.gust_s` = 1.2 s) ... (replaced by Stall opening if rider charges
       * straight up the downdraft)": the takeoff IS the Cry's recovery. It is laid at the joint the role
       * asks as the Cry's strike ends (skylord.ts, liftNow: `last` the Cry, `next` its recovery), the Roc
       * still on the ground, in the place of the kit's recovery (`instead`); the frame says the Cry's
       * recovery under the kit's name with it (index.ts, stoodFor; role.ts, cardOf), which is where the
       * data keys the takeoff's boom (game-plan/sound/cues.tsv l.495, B183).
       * PICK (l.128 "for `greatroc.gust_s`" names no part): the two wingbeats are the beat's recovery, with
       * no tell of its own and no strike: the cone warns of nothing. The role still adds the first loop's
       * longer tell to every beat (tellSeconds), so a first loop's downdraft blows that much longer, and may
       * be bucked through it (said to the roles' owner).
       * PICK (l.128 "in one shown direction directly ahead of its chest" names none): the direction is from
       * the Roc toward the rider on the beat's first tick, where that bearing has the clear approach of
       * l.131 (`chestAt`); where it has not, the nearest bearing that has (HIS RULING, `turnOf`). Locked.
       * HIS RULING (BUILD-31 item 4 (d); l.124 "wingbeat takeoff, `greatroc.gust_s`", SOUND.md l.766): with
       * no cone the takeoff stays whole: the same beat with no mark, the two wingbeats over
       * `greatroc.gust_s`.
       * PICK (l.128 names the cone's direction, and BUILD-31 item 4 (d) no facing for a takeoff with no
       * cone): it faces as it stands.
       */
      beat(state, ctx, fight, body, joint) {
        const clearL = ctx.data.number('greatroc.gust_clear_L');
        if (joint.last !== 'call' || joint.next !== 'recovery') return null;
        const own = downdraftOwn(fight);
        own.outside = false;
        own.bucked = false;
        const gustS = ctx.data.number('greatroc.gust_s');
        // The takeoff's beat (l.128): the cone hurts nothing, so the beat lays no hazard, the looking of
        // beats.ts sees none, and this file says it (the seam of beats.ts, rule 2), cone or no cone. A beat
        // of no danger mark always fits (beat.ts, fits), so it is laid on this tick; `liveAt` is the tick
        // the wingbeats begin: the beat has no tell but the first loop's longer one, which the role adds.
        // No line of the data keys this name today: the takeoff's boom (B183) is keyed to the Cry's
        // recovery, which the frame says with this beat (above).
        sayBeat(ctx, body, BUCK_THE_DOWNDRAFT, 'none', 'tell', body.pos, state.clock.tick + ctx.ticks(tellSeconds(ctx.data, skylordOwn(fight), 0)));
        const his = angleTo(body.pos, state.rider.pos, skylordOwn(fight).aim) + 0;
        const aim = turnOf(state, fight, body, his, clearL, ctx.data.number('rider_body_radius_L') / clearL);
        own.shown = aim !== null;
        own.turn = aim ? aim.turn : 0;
        if (!aim) return wingbeats(body, [], null, gustS);
        // The cone is visible now. The next rider step can cross the old
        // ring before beatTick runs, so remember this approach immediately.
        own.outside = outsideCry(ctx.data, body, state.rider.pos);
        const chest = aim.chest;
        const face = his + aim.turn;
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
          halfAngle: rad(ctx.data.number('greatroc.gust_cone_deg')) / 2,
        };
        return wingbeats(body, [{ class: null, shape: cone }], face, gustS);
      },

      /**
       * Happens (l.129): the rider who was outside S3's ring comes up the cone to within
       * `greatroc.gust_close_L` of the chest before the wingbeats end: the Roc stalls, open
       * `greatroc.stall_open_s`.
       * PICK (l.129 "from outside the 3 L ring" names no moment): his middle was farther from the Roc's
       * middle than the cry's ring reaches (the kit's S3) on a tick of this downdraft.
       * PICK (l.129 "charges straight up the blowing Sand Downdraft" names no measure): on the tick he comes
       * within reach of the chest, his middle is inside the cone (its edge lines inside).
       * With no cone there is no downdraft to charge up, and the takeoff stays whole (HIS RULING, BUILD-31
       * item 4 (d)): no Stall.
       */
      beatTick(state, ctx, fight, body, now) {
        if (now.name !== BUCK_THE_DOWNDRAFT) return null;
        const own = downdraftOwn(fight);
        if (own.bucked || !own.shown) return null;
        const rider = state.rider.pos;
        if (!own.outside) own.outside = outsideCry(ctx.data, body, rider);
        if (!own.outside) return null;
        const dx = rider.x - own.x;
        const dy = rider.y - own.y;
        const away = hypot(dx, dy);
        if (away > ctx.data.number('greatroc.gust_close_L')) return null;
        const off = away > 0 ? atan2(dy, dx) - own.dir : 0;
        const turn = atan2(sin(off), cos(off));
        if ((turn < 0 ? -turn : turn) > rad(ctx.data.number('greatroc.gust_cone_deg')) / 2) return null;
        own.bucked = true;
        // "the takeoff breaks and the 2.0 s Stall opening starts" (game-plan/sound/cues.tsv, B184).
        sayMoment(ctx, body, 'B184');
        return { openS: ctx.data.number('greatroc.stall_open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
