// Interruptible Frost Breath: the signature of the Crag Wyvern Matriarch, the Skylord of Frostpeak Pass
// (land 5). Its card: game-plan/boss-cards/LA5-frostpeak-pass.md l.105 to l.110.
//
//   Sees    (l.106) "When she lands for Glacial Breath and Call (S3), her throat sac swells bright pale blue
//                    and projects a 90 deg, 3.0 L Cone forward for 1.0 s, leaving her wide back and folded
//                    wings exposed behind her with no 360 deg Shockwave ring."
//   Happens (l.107) "If undisturbed, she blasts the 90 deg 3.0 L Cone (Hit, 0.4 s) and calls up to 3 Crag
//                    Wyverns (cap 4). If the rider strikes her exposed flanks or back during the 1.0 s
//                    inhale or 0.4 s breath, the blow cuts her breath short with a choked hiss, cancels the
//                    Crag Wyvern call for that loop and drops her into a 1.8 s grounded open stagger
//                    (`matriarch.breath_interrupt_open_s` = 1.8, `open_bonus_boss`)."
//   Can do  (l.108) "Read the forward Cone as soon as she touches down, ride around the cone edge behind her
//                    folded wings during the 1.0 s inhale ... and strike her back to cancel the summon and
//                    earn an immediate 1.8 s open punish window."
//   Never   (l.109) "Never threatens behind her during S3; never fires frost breath without the full 1.0 s
//                    Cone mark; never calls helpers if her breath was interrupted."
//   The stronger form (l.110): "adds Twin Crag Cross (S4) to the loop" (the role's loop of the stronger form).
//
// What it gives the role: a beat in place of S3 (`beat` at the joint before the call, `instead`): the cone
// as its one danger mark, the inhale as its tell (`matriarch.s3_tell_s`), the breath as its strike, the
// kit's S3 recovery, and the kit's Fliers called at the strike's end, each on an edge marker told from the
// inhale's first tick (the lead's ruling of Dec 6, 2026, 2:19 AM MT); and the word that a hit from her flank
// or her back in the inhale or the breath cuts it (`hit`: the beat ends, no helper is called, she stands
// open `matriarch.breath_interrupt_open_s`).
// Its state: the way the cone was locked, and whether this breath was cut.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// THE PLACE OF A HIT (l.107 "strikes her exposed flanks or back"): the seam `hit` is told the hit itself (beat.ts,
// BeatSeams.hit), and her flank or her back is read from the place the blow comes from, by the contract's word
// (hits.ts, hitOrigin).
import { atan2, cos, sin } from '../../core/math';
import { hitOrigin } from '../contract/index';
import type { BossFight, Json, Shape, Vec } from '../contract/index';
import { sayMoment } from './beats';
import { rad } from './kit';
import { angleTo, laySignOwn, signOwn, unitOf } from './role';
import type { Signature } from './role';
import { skylordKit, skylordOwn } from './skylord';
import type { SkylordSeams } from './skylord';

/** The key of fight.own this signature keeps its state under. */
export const FROST_BREATH_KEY = 'skylord.la5';

/** The name on the land card (l.105). */
export const FROST_BREATH = 'Interruptible Frost Breath';

const LAND = 5;

/** The land's regular a Skylord calls, by the roster's word for its behaviour (ENEMIES-bosses.md l.421). */
const FLIER = 'Flier';

export type BreathOwn = {
  /** The way the cone was locked, in radians. */
  dir: number;
  /** True once this breath was cut short. */
  cut: boolean;
};

export function breathOwn(fight: BossFight): BreathOwn {
  return signOwn<BreathOwn>(fight, FROST_BREATH_KEY);
}

/** The cone starts at the lips, but the interrupt angle is measured from
 * the body centre. Clearing the danger mark alone need not earn a cut. */
export function onBreathFlank(body: Vec, from: Vec, dir: number, coneDeg: number): boolean {
  const off = atan2(from.y - body.y, from.x - body.x) - dir;
  const turn = atan2(sin(off), cos(off));
  return (turn < 0 ? -turn : turn) > rad(coneDeg) / 2;
}

/** Interruptible Frost Breath, for the Skylord's role: `skylord(frame, [interruptibleFrostBreath()])`. */
export function interruptibleFrostBreath(): Signature<SkylordSeams> {
  return {
    land: LAND,
    role: 'Skylord',
    name: FROST_BREATH,
    key: FROST_BREATH_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: BreathOwn & Record<string, Json> = { dir: 0, cut: false };
        laySignOwn(fight, FROST_BREATH_KEY, own);
      },

      /**
       * Sees (l.106), Happens (l.107, undisturbed): the cone in place of S3's ring, the Fliers at its end.
       * The cone starts at the front edge of her body (ENEMIES-bosses.md l.153, "Origin").
       * PICK (l.106 "forward" names no aim): toward the rider on the beat's first tick, locked, as the
       * kit's S3 turns to him.
       * PICK (l.107 gives the cone no recovery): the kit's own S3 recovery.
       * PICK (l.107 "up to 3 Crag Wyverns (cap 4)"): the kit's own count of Fliers for S3 and the role's
       * own cap, which are the card's.
       */
      beat(state, ctx, fight, body, joint) {
        if (joint.next !== 'call') return null;
        const kit = skylordKit(ctx.data, LAND).call;
        const own = breathOwn(fight);
        const face = angleTo(body.pos, state.rider.pos, skylordOwn(fight).aim) + 0;
        const u = unitOf(face);
        own.dir = face;
        own.cut = false;
        const cone: Shape = {
          kind: 'sector',
          x: body.pos.x + u.x * body.radius + 0,
          y: body.pos.y + u.y * body.radius + 0,
          rInner: 0,
          rOuter: ctx.data.number('matriarch.breath_len_L'),
          dir: face,
          halfAngle: rad(ctx.data.number('matriarch.breath_cone_deg')) / 2,
        };
        return {
          name: FROST_BREATH,
          marks: [{ class: 'Hit', shape: cone }],
          clearOf: null,
          tellS: ctx.data.number('matriarch.s3_tell_s'),
          strikeS: ctx.data.number('matriarch.breath_s'),
          recoveryS: kit.recoveryS,
          openS: 0,
          instead: true,
          // "When she lands for Glacial Breath and Call" (l.106), "grounded" (l.107): on the ground from the
          // beat's first tick, and through the stand a cut ends it in; she takes off when the loop is taken up.
          ground: true,
          // PICK (l.106 "no 360 deg Shockwave ring is shown" and ENEMIES-bosses.md l.144, l.145: a cone with
          // no way out, LR29, is not laid, and the card names nothing in its place): the role's plain attack,
          // or its rest, never the kit's ring.
          elsePlain: true,
          by: body.id,
          face,
          // The lead's ruling of Dec 6, 2026, 2:19 AM MT (l.106 to l.109; ENEMIES-bosses.md l.453 "Edge markers
          // show where the helpers will enter"): "the kit's edge markers STAND through her 1.0 s inhale, fixed
          // at the inhale's first step, a Flier enters where a marker stood, and the markers go with no Flier
          // when her breath is cut". The beats' word (beat.ts, Beat.helpers.marks): the role's own points for
          // so many Fliers, fixed on this tick, told as BossFight.entryMarks to the tick the Fliers step in,
          // and taken off with no Flier where the `hit` below cuts the breath.
          helpers: { behaviour: FLIER, count: kit.fliers, marks: true },
        };
      },

      /** "release or travel of Interruptible Frost Breath" (game-plan/sound/cues.tsv, B231): the breath's first tick. */
      beatTick(state, ctx, _fight, body, now) {
        if (now.name === FROST_BREATH && now.phase === 'strike' && state.clock.tick === now.from) sayMoment(ctx, body, 'B231');
        return null;
      },

      /**
       * Happens (l.107), Never (l.109): a blow on her flank or her back in the inhale or the breath cuts it:
       * the role spends the cone, calls no helper, and stands her open `matriarch.breath_interrupt_open_s`.
       * Where the blow falls: the place it comes from, by the contract's word for the hit the seam is told
       * (hits.ts, hitOrigin; the keeper's row O2432). Where the frame hands no hit, and for a hit that says
       * neither a place nor a kind, that is where the rider is.
       * PICK (LA5-frostpeak-pass.md l.107 "strikes her exposed flanks or back" names no reading of a strike
       * with no place on the ground, a bolt from the sky): it falls on no flank and cuts nothing. To undo:
       * one line here.
       * PICK (l.107 "her exposed flanks or back" names no angle): the blow is on her flank or her back when
       * the line from her middle to the place it comes from lies outside the cone's own width about the way
       * it was locked: all of her that the cone does not cover.
       */
      hit(state, ctx, fight, body, _dealt, now, blow) {
        if (!now || now.name !== FROST_BREATH || now.phase === 'recovery') return null;
        const own = breathOwn(fight);
        if (own.cut) return null;
        const from = blow ? hitOrigin(state, blow) : state.rider.pos;
        if (from === null) return null;
        if (!onBreathFlank(body.pos, from, own.dir, ctx.data.number('matriarch.breath_cone_deg'))) return null;
        own.cut = true;
        // "the moment the rider's blow on her back or flanks cuts the breath short, at the start of the
        // 1.8 s stagger" (cues.tsv, B232): the role ends a beat under way on the tick of the answer.
        sayMoment(ctx, body, 'B232');
        return { openS: ctx.data.number('matriarch.breath_interrupt_open_s'), coins: 0, skip: 0, slowTo: null };
      },
    },
  };
}
