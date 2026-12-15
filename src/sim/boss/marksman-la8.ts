// Fixed Angles: the signature of the Arbiter of Rays, the Marksman of the Dawnreach Terrace (land 8).
// Its card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.83 to l.88; the land table's rows l.78 to l.81.
//
//   Sees    (l.84) "the Arbiter's Fan and Bearing Shots fire only along the eight compass bearings from its
//                   sceptre, the same eight the floor's Compass shows. Before each, the halo clicks to the
//                   bearing it will use. A bearing counts only if its line passes within
//                   `arbiter.bearing_tolerance_L` = 0.45 L of the knight".
//   Happens (l.85) "if no bearing passes within the tolerance when one of those tells would start, the
//                   Arbiter cannot fire. It sidesteps at Walk to bring the knight onto a bearing, taking
//                   `arbiter.realign_s` = 0.9 s, its halo grinding round. If, at the end of the sidestep,
//                   the knight is still between bearings, it must sidestep again; a second sidestep in a
//                   row jams its halo, and it stands with the blades stuck and grinding for
//                   `arbiter.jam_open_s` = 2.0 s, open (`open_bonus_boss`). Then, if a bearing now passes
//                   within the tolerance, it fires the shot it owed with its full tell; if not, that shot
//                   is skipped and the loop goes on to its next step. There is never a third sidestep for
//                   one shot."
//   Can do  (l.86) "ride the wedges. Keep yourself between two of its bearings as you close in, and move
//                   across the wedge while it sidesteps."
//   Never   (l.87) "a sidestep never hurts, Fan of Bearings and Bearing Shots never fire between bearings
//                   (the bearing rule covers only those two; Fall Back and the stronger form's Bolt Wall
//                   keep the kit's shapes), and the bearings never turn: they are the floor's."
//   Table   (l.78) the Fan: "Five Bolt lines FX6-1 from the sceptre on five compass bearings 45 degrees
//                   apart, centred on the bearing nearest the rider"; (l.79) the Bearing Shots: "Three
//                   single Bolt lines, each on the compass bearing nearest the rider when it appears,
//                   locked in world space".
//
// What it gives the role (marksman.ts, MarksmanSeams): before a Fan or the Bearing Shots, the sidestep's
// place, then the jam's open stand, then the skip (`before`); the lines of the two on the bearings
// (`lines`); and the bearing the halo clicked to, for the picture (`locked`). It lays no hazard and no mark
// of its own, and moves nobody by its own hand: the role walks the body to the place it is given.
//
// The bearings are the world's: the turn of none (the floor's east) and every whole step from it. They are
// counted from no place and no body, so they "never turn" (l.87).
//
// The sounds (l.90; game-plan/sound/cues.tsv): B369 `arbiter_sidestep_grind` ("signature Fixed Angles: the
// 0.9 s sidestep"), said on the tick a sidestep begins; B370 `halo_jam_screech` ("signature or counter
// moment: Fixed Angles"), said on the tick the halo jams.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The data's name for the step between two bearings ("45 degrees apart", l.78): agreed with the data's
//   agent as `arbiter.bearing_step_deg` (DV31). It is read `namedOrNull`: while the data names none the
//   whole card is off (the plain kit is played), and no stand-in is typed.
// - The role's door B8 (`before` answering `waitS`: a stand that is not open; the roles' agent's list): the
//   sidestep's answer carries `waitS`, what is left of `arbiter.realign_s` after the walk to the place.
//   OPEN since the roles' agent's hook 1 (beat.ts, a stand's wait): the role walks there and stands shut
//   for `waitS`, so a sidestep takes the whole time. Nothing of this file's code changed with the door.
import { TAU, atan2, cos, sin } from '../../core/math';
import type { BossFight, Enemy, Json, State, Vec } from '../contract/index';
import { sayMoment } from './beats';
import { rad } from './kit';
import { marksmanKit, marksmanOwn } from './marksman';
import type { Bolt, MarksmanSeams } from './marksman';
import { angleTo, dist, entryKeyBegins, laySignOwn, namedOrNull, signOwn, toFirstWall, unitOf } from './role';
import type { Signature } from './role';

/** The key of fight.own this signature keeps its state under. */
export const FIXED_ANGLES_KEY = 'marksman.la8';

/** The name the data is asked for the step between two bearings by, in degrees (DV31). */
const STEP = 'arbiter.bearing_step_deg';
/** The cues of the plan's sound list (game-plan/sound/cues.tsv): ids, no measures. */
const GRIND = 'B369';
const SCREECH = 'B370';
/** The halo's click (cues.tsv, `arbiter_halo_click`), as the Arbiter's entry says it: the cue's id, no measure. */
const HALO = 'B363';

export type FixedAnglesOwn = {
  /** The shot the Arbiter owes: the loop and the step of the role it was first asked for at; '' when it owes none. */
  shot: string;
  /** What it has done for the shot it owes: 0 nothing, 1 a sidestep, 2 the jam. */
  tries: number;
  /**
   * The bearing the halo clicked to last (l.84), by its number: the turn of none is 0, and each step on is
   * one more, round the whole compass; -1 before the first.
   */
  bearing: number;
  /** The sidesteps, the jams, the shots skipped and the Bearing Shots not fired of this fight, counted. */
  sidesteps: number;
  jams: number;
  skipped: number;
  cancelled: number;
};

/**
 * A sidestep, as it is answered to the role's `before`: the place, no opening, and `waitS`, what is left of
 * `arbiter.realign_s` when the body stands on the place (the role's door B8: it waits there that long, shut).
 */
export type Sidestep = { at: Vec; openS: number; waitS: number };

export function fixedAnglesOwn(fight: BossFight): FixedAnglesOwn {
  return signOwn<FixedAnglesOwn>(fight, FIXED_ANGLES_KEY);
}

/**
 * What the halo does, for the picture (l.84, l.85, l.88): `turns`; `grinds` through a sidestep ("its halo
 * grinding round"); `jammed` through the stand of the jam ("the blades stuck and grinding").
 */
export function haloOf(fight: BossFight): 'turns' | 'grinds' | 'jammed' {
  const own = fixedAnglesOwn(fight);
  if (marksmanOwn(fight).phase !== 'beat' || own.shot === '') return 'turns';
  return own.tries > 1 ? 'jammed' : own.tries > 0 ? 'grinds' : 'turns';
}

/** The step between two bearings in radians; null while the data names none, or none that is a step. */
function stepOf(ctx: { data: Parameters<typeof namedOrNull>[0] }): number | null {
  const deg = namedOrNull(ctx.data, STEP);
  return deg !== null && deg > 0 ? rad(deg) : null;
}

/** A turn brought into the half turn to each hand of none. */
function turn(a: number): number {
  return atan2(sin(a), cos(a));
}

/** The whole steps from the turn of none to the bearing nearest a turn. */
function nearest(a: number, step: number): number {
  return Math.round(turn(a) / step);
}

/** A bearing's number round the whole compass, from 0 (FixedAnglesOwn.bearing). */
function pointOf(steps: number, step: number): number {
  const all = Math.max(1, Math.round(TAU / step));
  return ((steps % all) + all) % all;
}

/**
 * Does the line of the bearing nearest the knight pass within the tolerance of him (l.84)? The nearest
 * bearing is less than a quarter turn from him, so he is never behind where its line starts: how far he is
 * to its side is how far its line passes him.
 */
function counts(body: Enemy, rider: Vec, bearing: number, tolerance: number): boolean {
  const u = unitOf(bearing);
  return Math.abs((rider.x - body.pos.x) * u.y - (rider.y - body.pos.y) * u.x) <= tolerance;
}

/**
 * A line from the sceptre along a bearing to the first wall. The sceptre is where the role's own bolts leave
 * (marksman.ts, `mouth`: the edge of its body on its line of aim), on the bearing `aim` it is held to.
 */
function ray(state: State, fight: BossFight, body: Enemy, aim: number, bearing: number): Bolt {
  const a = unitOf(aim);
  const u = unitOf(bearing);
  const from = { x: body.pos.x + a.x * body.hurtRadius + 0, y: body.pos.y + a.y * body.hurtRadius + 0 };
  const length = toFirstWall(state.field.bounds ?? null, fight.ring!, from, bearing);
  return { x0: from.x, y0: from.y, x1: from.x + u.x * length + 0, y1: from.y + u.y * length + 0 };
}

/** Fixed Angles, for the Marksman's role: `marksman(frame, [fixedAngles()])`. */
export function fixedAngles(): Signature<MarksmanSeams> {
  return {
    land: 8,
    role: 'Marksman',
    name: 'Fixed Angles',
    key: FIXED_ANGLES_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: FixedAnglesOwn & Record<string, Json> = { shot: '', tries: 0, bearing: -1, sidesteps: 0, jams: 0, skipped: 0, cancelled: 0 };
        laySignOwn(fight, FIXED_ANGLES_KEY, own);
      },

      /**
       * The click of the entry (the map of the shared entry sound, game-plan/sound/coverage.tsv: "Arbiter of
       * Rays (LA8) [its own] with arbiter_halo_click at entry key 2 (line 70)"; game-plan/SOUND.md l.150: "A
       * prop that a card's Entry line draws sounds at entry, with its key pose, whether or not the same sound
       * is a tell later"): said once, on the first tick of its key, both forms'. The sound alone: the halo
       * takes no bearing by it, no shot is owed, nothing is laid.
       */
      entry(state, ctx, fight, body) {
        if (entryKeyBegins(ctx, HALO, state.clock.tick, marksmanOwn(fight).from)) sayMoment(ctx, body, HALO);
      },

      /**
       * Happens (l.85): asked when a Fan or the Bearing Shots would begin, and again after each stand. With
       * a bearing within the tolerance: nothing, the shot is told. With none: first the sidestep, then the
       * jam, then the skip; "never a third sidestep for one shot".
       */
      before(state, ctx, fight, body, attack) {
        if (attack !== 'fan' && attack !== 'burst') return null;
        const step = stepOf(ctx);
        if (step === null || !fight.ring) return null;
        const own = fixedAnglesOwn(fight);
        const bag = marksmanOwn(fight);
        const rider = state.rider.pos;
        const shot = `${bag.loop}:${bag.step}`;
        if (own.shot !== shot) {
          own.shot = shot;
          own.tries = 0;
        }
        const bearing = nearest(angleTo(body.pos, rider, bag.aim), step) * step;
        if (counts(body, rider, bearing, ctx.data.number('arbiter.bearing_tolerance_L'))) {
          own.shot = '';
          own.tries = 0;
          return null;
        }
        if (own.tries <= 0) {
          // The sidestep: "at Walk to bring the knight onto a bearing, taking `arbiter.realign_s`".
          // PICK (l.85 names no place of the sidestep): the nearest place from which the bearing nearest the
          // knight passes through him, the foot of its own place on that bearing's line through the knight;
          // where that is farther than the time's walk, as far toward it as the time's walk goes; and inside
          // the ring's wall by its own radius, as the role holds every stand (beat.ts, standAt).
          own.tries = 1;
          own.sidesteps += 1;
          const realignS = ctx.data.number('arbiter.realign_s');
          const speed = (bag.pace ?? marksmanKit(ctx.data, state.meta.level.land).walkLs) * body.slowMult;
          const u = unitOf(bearing);
          const along = (rider.x - body.pos.x) * u.x + (rider.y - body.pos.y) * u.y;
          let to = { x: rider.x - u.x * along, y: rider.y - u.y * along };
          const way = dist(body.pos, to);
          const reach = speed * realignS;
          if (way > reach) to = { x: body.pos.x + ((to.x - body.pos.x) / way) * reach, y: body.pos.y + ((to.y - body.pos.y) / way) * reach };
          const out = dist(to, fight.ring);
          const most = Math.max(0, fight.ring.r - body.radius);
          if (out > most && out > 0) to = { x: fight.ring.x + ((to.x - fight.ring.x) / out) * most, y: fight.ring.y + ((to.y - fight.ring.y) / out) * most };
          const walkS = speed > 0 ? dist(body.pos, to) / speed : 0;
          sayMoment(ctx, body, GRIND);
          const sidestep: Sidestep = { at: { x: to.x + 0, y: to.y + 0 }, openS: 0, waitS: Math.max(0, realignS - walkS) };
          return sidestep;
        }
        if (own.tries === 1) {
          // "a second sidestep in a row jams its halo, and it stands ... for `arbiter.jam_open_s`, open".
          own.tries = 2;
          own.jams += 1;
          sayMoment(ctx, body, SCREECH);
          return { at: null, openS: ctx.data.number('arbiter.jam_open_s') };
        }
        // "if not, that shot is skipped and the loop goes on to its next step."
        own.shot = '';
        own.tries = 0;
        own.skipped += 1;
        return { skip: true };
      },

      /**
       * Sees (l.84; the land table l.78, l.79): the lines of a Fan and each Bearing Shot, on the bearings.
       * The Fan: as many lines as the kit made, a step apart, the bearing nearest the rider in their middle
       * (where the count is even, the line before the middle's two is on it: every line is on a bearing).
       * A Bearing Shot: the one line on the bearing nearest the rider when it appears.
       * PICK (the role asks `before` once an attack, never a line: the roles' agent's answer Q-B4; l.85 "if
       * no bearing passes within the tolerance when one of those tells would start, the Arbiter cannot
       * fire"): a later Bearing Shot with no bearing within the tolerance when it would appear is answered
       * with no line, which the role plays as a line with no way out: it and those after it are not fired.
       * To undo (a sidestep within the Bearing Shots): a `before` of the role's asked a line.
       */
      lines(state, ctx, fight, body, attack, nth, lines) {
        if (attack !== 'fan' && attack !== 'burst') return null;
        const step = stepOf(ctx);
        if (step === null || !fight.ring) return null;
        const rider = state.rider.pos;
        const steps = nearest(angleTo(body.pos, rider, marksmanOwn(fight).aim), step);
        const bearing = steps * step;
        if (attack === 'burst') {
          if (nth > 0 && !counts(body, rider, bearing, ctx.data.number('arbiter.bearing_tolerance_L'))) {
            fixedAnglesOwn(fight).cancelled += 1;
            return { lines: [] };
          }
          return { lines: [ray(state, fight, body, bearing, bearing)] };
        }
        const first = Math.floor((lines.length - 1) / 2);
        return { lines: lines.map((_, k) => ray(state, fight, body, bearing, (steps + k - first) * step)) };
      },

      /** "Before each, the halo clicks to the bearing it will use" (l.84): the Fan's middle, a Bearing Shot's own. */
      locked(_state, ctx, fight, _body, attack, _nth, lines) {
        if (attack !== 'fan' && attack !== 'burst') return;
        const step = stepOf(ctx);
        const line = lines[Math.floor((lines.length - 1) / 2)];
        if (step === null || line === undefined) return;
        fixedAnglesOwn(fight).bearing = pointOf(nearest(atan2(line.y1 - line.y0, line.x1 - line.x0), step), step);
      },
    },
  };
}
