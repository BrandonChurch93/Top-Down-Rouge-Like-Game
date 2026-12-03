// Sand-Plunge Collapse: the signature of the Gold-Thief on a Sand Strider, the Runner of the Scorched Wastes
// (land 4). Its card: game-plan/boss-cards/LA4-scorched-wastes.md l.185 to l.192.
//
//   Sees    (l.186) "Once per loop (in place of the rest between R2 and R3, never after `runner.escape_s`
//                    expires), the Sand Strider skids to a stop and digs furiously at its own feet inside a
//                    neutral tan swirl of flying sand ... (reaching `goldthief.burrow_ring_L` = 1.5 L from
//                    the Strider, never the danger colour) for `goldthief.plunge_tell_s` = 1.0 s before
//                    diving under the sand."
//   Happens (l.187) "If the rider does not reach the swirl in 1.0 s, the Strider plunges underground for
//                    `goldthief.dive_s` = 1.5 s (invulnerable while submerged, escape clock paused per LR63,
//                    leaving a harmless moving sand-ridge wake 5.0 L ahead) and erupts inside a locked 1.4 L
//                    Landing ring (1.0 s fill before breach, breach strike `goldthief.breach_strike_s` =
//                    0.2 s, Hit, breach recovery `goldthief.breach_recovery_s` = 0.5 s before R3). If the
//                    rider charges straight into the neutral 1.5 L swirl before the 1.0 s dig finishes, ...
//                    the burrow is cancelled, the Strider ... spills five coins (`goldthief.collapse.coins`
//                    = 5, counted in `runner.trail_gold_cap`), skips R3, and stays open for
//                    `goldthief.collapse_open_s` = 1.8 s (`open_bonus_boss`)."
//   Can do  (l.188) "Stay tight behind the Runner after R2 so that the instant it brakes to dig ..., you
//                    spur straight onto its tail to collapse the hole"
//   Never   (l.189) "Never deals damage inside the neutral 1.0 s digging swirl or along a completed dive's
//                    sand wake; never breaches from a completed dive without a 1.0 s 1.4 L Landing ring;
//                    never dives after `runner.escape_s` expires (LR32); never spills gold beyond
//                    `runner.trail_gold_cap`."
//   The stronger form (l.191): "Added attack: Sledge Tail-Whip (R4) slotted after Back-Saddle Knives" (the
//                    role's loop of the stronger form; the dig then takes the rest after R4, before R3).
//   Loop    (l.192) "Caltrop Spill, rest, Knife Flick, Sand-Plunge Collapse (replaces rest; if collapsed,
//                    goes to opening and restarts loop; if it escapes underground and breaches, proceeds to
//                    Strider Snap-Charge), opening."
//
// What it gives the role: a beat in place of the rest after R2 (the neutral swirl for the dig's time), and on
// each tick of the dig whether the rider reached the swirl (`beatTick`: the dig ends, the Strider stands open,
// spills its coins and skips R3).
// Its state: the loop it last dug in, whether this dig was collapsed.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The dive and the breach (l.187): three numbers the card writes with no name (asked of the data agent):
//   the wake "5.0 L ahead", the "1.4 L Landing ring" and its "1.0 s fill"; and three things the role does not
//   do for a signature yet (asked of the roles' owner): the body gone under (no target) for
//   `goldthief.dive_s`, the escape clock paused through it (LR63), and the body brought up at the ring's
//   place. Until then a dig the rider does not reach ends with no dive: the Strider goes on to R3 at once,
//   and by l.189 ("never breaches from a completed dive without a ... Landing ring") nothing breaches.
import { hypot } from '../../core/math';
import type { BossFight, Json } from '../contract/index';
import { laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import { runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const SAND_PLUNGE_COLLAPSE_KEY = 'runner.la4';

/** The name on the land card (l.185). */
export const SAND_PLUNGE_COLLAPSE = 'Sand-Plunge Collapse';

export type PlungeOwn = {
  /** The loop it last dug in; -1 before the first dig. */
  loop: number;
  /** True once this dig was collapsed. */
  collapsed: boolean;
};

export function plungeOwn(fight: BossFight): PlungeOwn {
  return signOwn<PlungeOwn>(fight, SAND_PLUNGE_COLLAPSE_KEY);
}

/**
 * How many attacks of the loop a collapse passes over: R3 (l.187 "skips R3").
 * PICK (l.187 "stays open for `goldthief.collapse_open_s`"; l.192 "if collapsed, goes to opening and restarts
 * loop"): read as l.192 writes it: after the collapse's own opening the loop's opening follows, as it follows
 * every loop's last attack in the role, and then the loop restarts (said to the lead: the two lines can be
 * read as one opening or as two).
 */
const PASSED = ['gore'].length;

/** Sand-Plunge Collapse, for the Runner's role: `runner(frame, [sandPlungeCollapse()])`. */
export function sandPlungeCollapse(): Signature<RunnerSeams> {
  return {
    land: 4,
    role: 'Runner',
    name: SAND_PLUNGE_COLLAPSE,
    key: SAND_PLUNGE_COLLAPSE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: PlungeOwn & Record<string, Json> = { loop: -1, collapsed: false };
        laySignOwn(fight, SAND_PLUNGE_COLLAPSE_KEY, own);
      },

      /**
       * Sees (l.186): in place of the rest between R2 and R3, once a loop, never once it leaves: the neutral
       * swirl about the Strider for `goldthief.plunge_tell_s`.
       * PICK (l.186 "for `goldthief.plunge_tell_s`" names no part): the dig is the beat's tell (the role adds
       * the first loop's longer tell to it, as to every tell), with no strike and no recovery of its own.
       * PICK (l.186 "in place of the rest between R2 and R3"; l.191 slots R4 "after Back-Saddle Knives", so the
       * stronger form has two rests between them): the rest right before R3, after R4 in the stronger form,
       * so that a collapse passes R3 in both forms (l.187 "skips R3").
       */
      beat(_state, ctx, fight, body, joint) {
        const bag = runnerOwn(fight);
        if (joint.last !== (bag.strong ? 'cart' : 'flick') || joint.next !== 'rest') return null;
        const own = plungeOwn(fight);
        if (own.loop === joint.loop || bag.leaving) return null;
        own.loop = joint.loop;
        own.collapsed = false;
        return {
          name: SAND_PLUNGE_COLLAPSE,
          marks: [{ class: null, shape: { kind: 'circle', x: body.pos.x + 0, y: body.pos.y + 0, r: ctx.data.number('goldthief.burrow_ring_L') } }],
          clearOf: null,
          tellS: ctx.data.number('goldthief.plunge_tell_s'),
          strikeS: 0,
          recoveryS: 0,
          openS: 0,
          instead: true,
          by: body.id,
          face: null,
          helpers: null,
        };
      },

      /**
       * Happens (l.187): the rider in the swirl before the dig finishes collapses it.
       * PICK (l.187 "charges straight into the neutral 1.5 L swirl" names no part of the rider): his middle
       * within `goldthief.burrow_ring_L` of the Strider's middle on a tick of the dig, the swirl's reach
       * counted inside; a rider already there when it brakes collapses it at once (l.188 "the instant it
       * brakes").
       */
      beatTick(state, ctx, fight, body, now) {
        if (now.name !== SAND_PLUNGE_COLLAPSE || now.phase !== 'tell') return null;
        const own = plungeOwn(fight);
        if (own.collapsed) return null;
        const away = hypot(state.rider.pos.x - body.pos.x, state.rider.pos.y - body.pos.y);
        if (away > ctx.data.number('goldthief.burrow_ring_L')) return null;
        own.collapsed = true;
        return {
          openS: ctx.data.number('goldthief.collapse_open_s'),
          coins: ctx.data.number('goldthief.collapse.coins'),
          skip: PASSED,
          slowTo: null,
        };
      },
    },
  };
}
