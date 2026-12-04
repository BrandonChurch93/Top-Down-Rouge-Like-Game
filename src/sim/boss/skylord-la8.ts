// Keep the Head: the signature of the Seraph of the Long Watch, the Skylord of Dawnreach Terrace (land 8).
// Its card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.140 to l.147, its table's Overrides l.135, l.138.
//
//   Sees    (l.141) "the Seraph's dives always run along a diameter of the ring, each one 45 degrees
//                    clockwise from the last, the first of a fight north to south. From the end of each
//                    dive a thin neutral gold watch hand lies on the floor along the next diameter, so the
//                    next lane can be read before its tell. Its Head Drop leaves the statue head lying in
//                    its ring, solid, for `skylord.block_life_s` (kit)."
//   Happens (l.142) "during the rest after Head Drop, the Seraph comes down to lift its head back. If the
//                    knight is within `seraph.guard_range_L` = 1.2 L of the head when it reaches down, it
//                    cannot take it: it hovers low over the head, arms reaching, wings beating slowly, for
//                    `seraph.reach_open_s` = 2.0 s, open (`open_bonus_boss`). Then it rises and fights on
//                    without the head until the head's life ends, when a new head forms in its arms from
//                    gold light. If the knight is farther away, it lifts the head and flies on."
//   Can do  (l.144) "dodge the Head Drop's ring, then ride straight back and stand beside the fallen head.
//                    Watch the hand on the floor while you wait, so you are off the next diameter when the
//                    dive comes."
//   Never   (l.145) "the Seraph never hurts the knight while it reaches, the watch hand never lies, and the
//                    head never moves while it lies on the floor."
//   Stronger (l.147) "Added attack S4 Cross Dive ... The watch hand moves on from the second lane of a
//                    Cross Dive."
//   Overrides (l.135) "`skylord.swoop.aim` = the next clockwise diameter (`seraph.dive_step_deg` = 45), not
//                    through the rider"; (l.138) "`skylord.cross.aim` = the next clockwise diameter and the
//                    one 90 degrees on".
//   Record  (DT4, l.275) "A fallen block stopping a dive is the Keep's, so the head is never an obstacle to
//                    the dive".
//
// What it gives the role (skylord.ts, SkylordSeams): the lane of every dive (`laneOf`), and at the end of the
// rest after a Head Drop either the head's number, to be taken off the floor, or the place and the length of
// the reach (`before`). The role flies the lanes, lays the head and lets its life run, comes down to the
// head, stands open and starts the next attack with its full tell. No lane is cut at the head (no `lane`).
//
// Its state: how many steps of `seraph.dive_step_deg` the next dive's diameter lies clockwise of the first
// (`turn`); the steps of the lanes the dive under way was told on (`told`); the watch hand, as the steps of
// the diameter it lies along, or null while none lies (`hand`); the number of the head it last reached for
// in vain (`reached`). The hand is neutral ground: no hazard, nothing among the fight's marks. The picture
// reads it from here (fight.own['skylord.la8'].hand, and `diameter` below for its two ends). While a head
// lies on the floor (skylordOwn(fight).blocks) the Seraph is headless (l.143).
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - The head as a solid (l.141 "solid"): only the field writes solids (the role's own WAITS, skylord.ts), so
//   the head stops nobody yet. Nothing of this file changes when it does.
// - The headless poses (l.143) and the hand's picture (l.141): the picture's.
import type { BossFight, Ctx, Enemy, Json, Vec } from '../contract/index';
import { CLOCKWISE, rightOf } from '../contract/index';
import { sayMoment } from './beats';
import { rad } from './kit';
import { chord, dist, laySignOwn, signOwn } from './role';
import type { Signature } from './role';
import { skylordOwn } from './skylord';
import type { Lane, SkylordSeams } from './skylord';

/** The key of fight.own this signature keeps its state under. */
export const KEEP_THE_HEAD_KEY = 'skylord.la8';

/**
 * The aim of a dive from north to south (l.141 "the first of a fight north to south"): no measure of the
 * game. On the state's ground y grows down the screen (contract/ground.ts), so south is a quarter turn with
 * the clock from the x axis.
 */
const SOUTH = rightOf(0);

export type HeadOwn = {
  /** How many steps of `seraph.dive_step_deg` the next dive's diameter lies clockwise of north to south. */
  turn: number;
  /** The steps of the lanes the dive attack under way was told on: its first dive's, and a Cross Dive's second. */
  told: [number, number];
  /** True from the first dive flown in the fight. */
  dived: boolean;
  /** The watch hand: the steps of the diameter it lies along; null while none lies. */
  hand: number | null;
  /** The number of the head it last reached for and could not take; -1 before the first. */
  reached: number;
  /** The steps of the diameter the hand last stepped on to; -1 before the first. */
  stepped: number;
  /** The number of the head, reached for in vain, whose end was last seen (a new head formed, or it was lifted for a drop); -1 before the first. */
  formed: number;
};

export function headOwn(fight: BossFight): HeadOwn {
  return signOwn<HeadOwn>(fight, KEEP_THE_HEAD_KEY);
}

/** The diameter that lies so many steps clockwise of north to south: a lane from wall to wall through the ring's middle. */
export function diameter(ctx: Ctx, fight: BossFight, steps: number): Lane | null {
  const ring = fight.ring;
  if (!ring) return null;
  return chord(ring, ring, SOUTH + CLOCKWISE * steps * rad(ctx.data.number('seraph.dive_step_deg')));
}

/**
 * Where the Seraph stands to reach for its head: the head's own place, or, where that lies nearer the ring's
 * wall than its body's radius, the place on the line from the ring's middle to the head that far inside
 * the wall (the same hold the role's own step puts on its body, role.ts, holdInRing).
 */
function overHead(fight: BossFight, body: Enemy, head: Vec): Vec {
  const ring = fight.ring;
  const out = ring ? dist(head, ring) : 0;
  const most = ring ? ring.r - body.radius : 0;
  if (ring && out > most && out > 0) return { x: ring.x + ((head.x - ring.x) / out) * most + 0, y: ring.y + ((head.y - ring.y) / out) * most + 0 };
  return { x: head.x + 0, y: head.y + 0 };
}

/** Keep the Head, for the Skylord's role: `skylord(frame, [keepTheHead()])`. */
export function keepTheHead(): Signature<SkylordSeams> {
  return {
    land: 8,
    role: 'Skylord',
    name: 'Keep the Head',
    key: KEEP_THE_HEAD_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: HeadOwn & Record<string, Json> = { turn: 0, told: [0, 0], dived: false, hand: null, reached: -1, stepped: -1, formed: -1 };
        laySignOwn(fight, KEEP_THE_HEAD_KEY, own);
      },

      /**
       * Sees (l.141) and Never (l.145 "the watch hand never lies"): a dive that is flown moves the next
       * diameter on, and from the dive's end the hand lies along it.
       * PICK (l.141 "each one 45 degrees clockwise from the last" names no fate of a dive that was told and
       * never flown: a Rise again in its tell, a lane whose way-out check failed): the last is the last dive
       * flown. A lane told and not flown is told again, so the hand, which lay along it, did not lie.
       * PICK (l.147 "The watch hand moves on from the second lane of a Cross Dive" names no fate of a Cross
       * Dive whose second lane is cancelled by the kit's own check, ENEMIES-bosses.md l.465): the hand moves
       * on from the lane last flown, the first.
       * PICK (l.141 "From the end of each dive" to "before its tell"): no hand lies while a dive attack is
       * told or flown: its own lanes are marked then, and the hand comes back at the dive's end.
       */
      tick(_state, ctx, fight, body) {
        const own = headOwn(fight);
        const role = skylordOwn(fight);
        const dives = role.attack === 'swoop' || role.attack === 'cross';
        const under = dives && (role.phase === 'tell' || role.phase === 'strike');
        if (dives && role.phase === 'strike') {
          own.turn = own.told[role.dive === 2 ? 1 : 0] + 1;
          own.dived = true;
        }
        own.hand = own.dived && !under ? own.turn : null;
        // "watch_hand_tick ... the end of each Clockwise Dive (and of the second lane of a Cross Dive): the
        // watch hand steps on to the next diameter, 45 degrees clockwise" (the cue B386): the first tick
        // the hand lies along a diameter it did not lie along before. A hand that comes back to the lane
        // it lay along (a dive told and never flown) has stepped nowhere and ticks nothing.
        if (own.hand !== null && own.hand !== own.stepped) {
          own.stepped = own.hand;
          sayMoment(ctx, body, 'B386');
        }
        // "head_reform_shimmer ... after a failed lift, when the life of the fallen head ends and a new head
        // forms in its arms" (the cue B389): the first tick the head it reached for in vain is seen to lie
        // no more: the tick after the role takes it off (it does so inside its own tick, after this seam
        // was asked). A head lifted for a Head Drop (`before`) forms no new one.
        if (own.reached !== own.formed && !role.blocks.some((b) => b.id === own.reached)) {
          own.formed = own.reached;
          sayMoment(ctx, body, 'B389');
        }
      },

      /**
       * Overrides (l.135, l.138): a Swoop runs along the next clockwise diameter, not through the rider; a
       * Cross Dive along that one and the one `skylord.cross.angle_deg` on (the kit's own angle of the X,
       * ENEMIES-bosses.md l.465, which l.138 writes out as "90 degrees").
       */
      laneOf(_state, ctx, fight, _body, _attack, dive) {
        const own = headOwn(fight);
        const second = dive === 2;
        const steps = second
          ? own.told[0] + ctx.data.number('skylord.cross.angle_deg') / ctx.data.number('seraph.dive_step_deg')
          : own.turn;
        own.told[second ? 1 : 0] = steps;
        return diameter(ctx, fight, steps);
      },

      /**
       * Happens (l.142): the rest after a Head Drop has ended and the Seraph comes for its head. The knight
       * within `seraph.guard_range_L` of it: it cannot take it and hovers over it, open, for
       * `seraph.reach_open_s`; then the role starts the attack with its full tell and the head lies on to
       * the end of its life. The knight farther off: the head is lifted (taken off the floor).
       * PICK (l.142 "when it reaches down" names no moment of the rest): the rest's end, the tick its next
       * attack would be told, which is the moment the role asks at.
       * PICK (l.142 "within ... of the head" names no point of either): the knight's middle from the head's
       * middle, that far or nearer.
       * PICK (l.142 "it hovers low over the head"): it stands at the head's own place.
       * PICK (l.142 "it hovers low over the head", where the head lies nearer the ring's wall than the
       * Seraph's body can stand: the head falls where the knight stood, and his body is the smaller): it
       * stands at the place nearest the head that the ring lets its body stand on (`overHead`). The role
       * comes to the place it is given and stands only once it is there (beat.ts, stand), and the ring holds
       * its body its own radius inside the wall, so a place beyond that is never reached and the fight
       * would hang there (MEASURED Dec 3, 2026 on the roles' M9, tests/sim/boss/m9-roles.test.ts).
       * PICK (l.142 names no fate of a head that lies when a Head Drop comes round, which a Rise again in
       * the flight after a Head Drop or soon after a reach brings about): there is one head (l.142 "a new
       * head forms" only when the old one's life ends), so the head on the floor is lifted for the drop,
       * with no reach: the reach is earned in the rest after a Head Drop and nowhere else.
       */
      before(state, ctx, fight, body, attack) {
        const own = headOwn(fight);
        const blocks = skylordOwn(fight).blocks;
        if (attack === 'drop') {
          const lying = blocks[0];
          // The head it could not take is lifted after all: no new head forms (the cue B389, at `tick`).
          if (lying && lying.id === own.reached) own.formed = own.reached;
          return lying ? { take: lying.id } : null;
        }
        // The head it has not yet come for (the heads' numbers grow as they fall).
        const head = blocks.find((b) => b.id > own.reached);
        if (!head) return null;
        // "seraph_reach_hum ... the rest after Head Drop: from the pose where it drops low and reaches down,
        // held through the 2.0 s it hovers open when the knight stands within 1.2 L of the head" (the cue
        // B388).
        // PICK (the cue begins at the pose of the reach, which the Seraph takes whether or not it can lift
        // the head, and names the hover only as the time the hum is held through): it is said on the tick
        // the Seraph comes for its head in the rest after a Head Drop, with the knight near the head or far
        // from it. To undo: say it in the branch of the hover alone.
        sayMoment(ctx, body, 'B388');
        if (dist(state.rider.pos, head) <= ctx.data.number('seraph.guard_range_L')) {
          own.reached = head.id;
          return { openS: ctx.data.number('seraph.reach_open_s'), at: overHead(fight, body, head) };
        }
        return { take: head.id };
      },
    },
  };
}
