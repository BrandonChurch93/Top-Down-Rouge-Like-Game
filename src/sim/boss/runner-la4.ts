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
// What it gives the role: a beat in place of the rest after R2 (the neutral swirl for the dig's time), on each
// tick of the dig whether the rider reached the swirl (`beatTick`: the dig ends, the Strider stands open,
// spills its coins and skips R3), at the dig's own unbroken end a second beat in the same place (the dive: the
// body under, the wake, the Landing ring that fills, the breach), and after a collapse a beat of nothing in
// the place of the loop's opening (`restart`: the collapse's opening is the one opening).
// Its state: the loop it last dug in, whether this dig was collapsed.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The picture of the wake (l.187 "a harmless moving sand-ridge wake"): the beat's neutral line from the
//   dig to the ring's place stands in the role's bag (`inter.neutral`); how it moves is the scene's.
import { cos, hypot, sin } from '../../core/math';
import type { BossFight, Ctx, Enemy, Json } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { laySignOwn, signOwn, tellSeconds } from './role';
import type { Beat, Signature } from './role';
import { runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const SAND_PLUNGE_COLLAPSE_KEY = 'runner.la4';

/** The name on the land card (l.185). */
export const SAND_PLUNGE_COLLAPSE = 'Sand-Plunge Collapse';

/** The name of the dive's beat: its Landing ring's `attack` (l.187 "breach strike"). */
export const SAND_PLUNGE_BREACH = 'Sand-Plunge Breach';

export type PlungeOwn = {
  /** The loop it last dug in; -1 before the first dig. */
  loop: number;
  /** True once this dig was collapsed. */
  collapsed: boolean;
};

export function plungeOwn(fight: BossFight): PlungeOwn {
  return signOwn<PlungeOwn>(fight, SAND_PLUNGE_COLLAPSE_KEY);
}

/** How many attacks of the loop a collapse passes over: R3 (l.187 "skips R3"). */
const PASSED = ['gore'].length;

/**
 * Happens (l.187), the rider did not reach the swirl: "the Strider plunges underground for `goldthief.dive_s`
 * (invulnerable while submerged, escape clock paused per LR63, leaving a harmless moving sand-ridge wake 5.0 L
 * ahead) and erupts inside a locked 1.4 L Landing ring (1.0 s fill before breach, breach strike
 * `goldthief.breach_strike_s`, Hit, breach recovery `goldthief.breach_recovery_s` before R3)". Asked by the
 * role at the dig's own unbroken end (Beat.again): a collapsed dig asks nothing.
 * PICK (l.187 "5.0 L ahead" names no line): along the way it heads (the role's `head`) from where it dug; the
 * ring's middle is that place, brought inside the ring wall as the role holds its body there (holdInRing),
 * and the Strider comes up on it.
 * PICK (l.187 gives the dive `goldthief.dive_s` and the ring "1.0 s fill before breach"; `goldthief.
 * unreachable_max_s` equals the dive): the fill is the dive's last part: the ring locks the dive's time less
 * the fill after it went under (BeatMark.afterS), and the breach is the tick it comes up.
 * PICK (ENEMIES-bosses.md l.146 lengthens every tell of a first loop; the role adds that time to a beat's
 * tell, and the body is under for the beat's tell): the first loop's time goes to the FILL, not to the time
 * under: the tell given to the role is the dive less that time, and the ring locks that much sooner, at the
 * soonest as it goes under. So it is never under longer than `goldthief.dive_s`.
 * The wake is the beat's neutral line from the dig to the ring's place (the card names no width): no hazard
 * (l.189 "Never deals damage ... along a completed dive's sand wake").
 * No way out of the ring in its fill (LR29; the role's check): the beat is not played, there is no dive and
 * no breach (l.189), and R3 follows the dig.
 */
function dive(ctx: Ctx, fight: BossFight, body: Enemy, loop: number): Beat | null {
  const bag = runnerOwn(fight);
  const own = plungeOwn(fight);
  const ring = fight.ring;
  if (own.loop !== loop || own.collapsed || bag.leaving || !ring) return null;
  const wakeL = ctx.data.number('goldthief.wake_L');
  const ringL = ctx.data.number('goldthief.breach_ring_L');
  const fillS = ctx.data.number('goldthief.breach_fill_s');
  let x = body.pos.x + cos(bag.head) * wakeL;
  let y = body.pos.y + sin(bag.head) * wakeL;
  const out = hypot(x - ring.x, y - ring.y);
  const most = ring.r - body.radius;
  if (out > most && out > 0) {
    x = ring.x + ((x - ring.x) / out) * most;
    y = ring.y + ((y - ring.y) / out) * most;
  }
  const diveS = ctx.data.number('goldthief.dive_s');
  // The first loop's longer tell, as the role will add it to this beat's tell.
  const longer = tellSeconds(ctx.data, bag, diveS) - diveS;
  return {
    name: SAND_PLUNGE_BREACH,
    marks: [
      { class: null, shape: { kind: 'capsule', x0: body.pos.x + 0, y0: body.pos.y + 0, x1: x + 0, y1: y + 0, r: 0 } },
      { class: 'Hit', shape: { kind: 'circle', x: x + 0, y: y + 0, r: ringL }, afterS: Math.max(0, diveS - fillS - longer) },
    ],
    clearOf: null,
    tellS: Math.max(0, diveS - longer),
    strikeS: ctx.data.number('goldthief.breach_strike_s'),
    recoveryS: ctx.data.number('goldthief.breach_recovery_s'),
    openS: 0,
    instead: true,
    by: body.id,
    face: null,
    helpers: null,
    under: { toward: { x: x + 0, y: y + 0 } },
  };
}

/**
 * HIS RULING (the manager, BUILD-31 item 5 (d), Dec 3, 2026, 12:23 PM MT; l.187 "stays open for
 * `goldthief.collapse_open_s`", l.188, l.192 "if collapsed, goes to opening and restarts loop" read as one
 * opening): after a collapse ONE opening of `goldthief.collapse_open_s`, the collapse's, in the place of the
 * loop's opening; then the loop restarts.
 * How: the role asks the joint `opening` before its own opening (runner.ts, `open`); after a collapse of this
 * loop the signature answers a beat played `instead` of it, with no mark, no opening and no seconds, and the
 * role restarts the loop at its end. The role steps a beat on the tick after it is laid, so the loop restarts
 * one sim tick after the collapse's opening ends (a word of the role's on the collapse's end would take that
 * tick away: the role's owner's).
 * PICK (ENEMIES-bosses.md l.146 lengthens every tell of a first loop, and the role adds that time to every
 * beat's tell, role.ts `tellSeconds`): this beat warns of nothing and shows nothing, so it has no tell to
 * lengthen: the tell given to the role is that time taken off nothing, and the role plays no second of it.
 * Its name is '', as the role's word of a stand: it is no attack and nothing of it is shown.
 */
function restart(ctx: Ctx, fight: BossFight, body: Enemy, loop: number): Beat | null {
  const own = plungeOwn(fight);
  if (own.loop !== loop || !own.collapsed) return null;
  return {
    name: '',
    marks: [],
    clearOf: null,
    tellS: 0 - tellSeconds(ctx.data, runnerOwn(fight), 0),
    strikeS: 0,
    recoveryS: 0,
    openS: 0,
    instead: true,
    by: body.id,
    face: null,
    helpers: null,
  };
}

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
      beat(state, ctx, fight, body, joint) {
        const bag = runnerOwn(fight);
        if (joint.next === 'opening') return restart(ctx, fight, body, joint.loop);
        if (joint.next !== 'rest') return null;
        if (joint.last === SAND_PLUNGE_COLLAPSE) return dive(ctx, fight, body, joint.loop);
        if (joint.last !== (bag.strong ? 'cart' : 'flick')) return null;
        const own = plungeOwn(fight);
        if (own.loop === joint.loop || bag.leaving) return null;
        own.loop = joint.loop;
        own.collapsed = false;
        const digS = ctx.data.number('goldthief.plunge_tell_s');
        // The dig's tell (l.186): the swirl hurts nothing, so the beat lays no hazard, the looking of
        // beats.ts sees none, and this file says it (the seam of beats.ts, rule 2). A beat of no danger mark
        // always fits (beat.ts, fits), so it is laid on this tick, and its tell ends as beat.ts lays it.
        sayBeat(ctx, body, SAND_PLUNGE_COLLAPSE, 'none', 'tell', body.pos, state.clock.tick + ctx.ticks(tellSeconds(ctx.data, bag, digS)));
        return {
          name: SAND_PLUNGE_COLLAPSE,
          marks: [{ class: null, shape: { kind: 'circle', x: body.pos.x + 0, y: body.pos.y + 0, r: ctx.data.number('goldthief.burrow_ring_L') } }],
          clearOf: null,
          tellS: digS,
          strikeS: 0,
          recoveryS: 0,
          openS: 0,
          instead: true,
          // At the dig's own end the role asks once more: the dive, in the same rest's place.
          again: true,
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
        if (now.name === SAND_PLUNGE_BREACH) {
          // "the Strider gets under: the 1.5 s dive with its moving sand ridge, up to the breach"
          // (game-plan/sound/cues.tsv l.958, B656).
          // PICK (cues.tsv l.958 names the going under; the role may refuse a dive that has no way out,
          // beat.ts `fits`, and tells no signature that a beat was laid; it steps a beat from the tick
          // after): said on the dive's first stepped
          // tick, one sim tick after it went under. To undo: a word of the role's on the tick a beat is
          // laid (asked of the roles' owner), and this line said there.
          if (state.clock.tick === now.began + 1) sayMoment(ctx, body, 'B656');
          // "the breach strike ... at the end of the ... fill" (cues.tsv, B199): the strike's first tick.
          if (now.phase === 'strike' && state.clock.tick === now.from) sayMoment(ctx, body, 'B199');
          return null;
        }
        if (now.name !== SAND_PLUNGE_COLLAPSE || now.phase !== 'tell') return null;
        const own = plungeOwn(fight);
        if (own.collapsed) return null;
        const away = hypot(state.rider.pos.x - body.pos.x, state.rider.pos.y - body.pos.y);
        if (away > ctx.data.number('goldthief.burrow_ring_L')) return null;
        own.collapsed = true;
        // "signature or counter moment: Sand-Plunge Collapse" (cues.tsv, B198): the tick it collapses.
        sayMoment(ctx, body, 'B198');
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
