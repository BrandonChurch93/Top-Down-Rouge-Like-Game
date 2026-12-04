// Wrong Foot: the signature of the Siege-Breaker Ogre, the Breaker of Borderland Keep (land 1).
// Its card: game-plan/boss-cards/LA1-borderland-keep.md l.36 to l.41.
//
//   Sees    (l.37) "the Ogre never strafes. It turns to face the rider on heavy shuffle steps ..."
//   Happens (l.38) "if the Ogre has to turn more than `ogre.wrongfoot_turn_deg` = 90 degrees within
//                   `ogre.wrongfoot_window_s` = 1.0 s while it is resting or in a recovery that is not open,
//                   its boots cross. It stumbles to one knee ... and it is open for `ogre.wrongfoot_open_s`
//                   = 1.8 s (`open_bonus_boss`). ... The rest is used up, so the next attack's tell starts
//                   as the opening ends. It happens at most once per loop."
//   Can do  (l.39) "after a Charge or a Smash, ride a tight pass close past its shoulder ... so it must spin
//                   to keep facing you."
//   Never   (l.40) "it never trips during a tell, a strike or an opening, and no harmful area is made by
//                   the stumble."
//
// What it gives the frame (breaker.ts, BreakerSeams): the word that the Ogre tripped, and for how long it is
// open. The frame asks only while the Ogre rests or stands in a recovery that is not open, opens it, and
// takes the loop up again with the rest used up.
// The Wall Stun is the Breaker kit's counter and no signature (l.36, lead ruling LR51): it is the frame's.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
import { atan2 } from '../../core/math';
import type { BossFight, Json } from '../contract/index';
import { sayMoment } from './beats';
import type { BreakerSignature } from './breaker';
import { rad } from './kit';

/** The key of fight.own this signature keeps its state under. */
export const WRONG_FOOT_KEY = 'breaker.la1';

export type WrongFootOwn = {
  /** Where the Ogre faced on the last tick it was watched, in radians, and whether that is set. */
  face: number;
  faceSet: boolean;
  /** The turns of the last ticks, one a tick, no more than the window holds. */
  turns: number[];
  /** The turn since its last shuffle step, in radians, one way less the other; counted anew with each watch. */
  stepped: number;
  /** True once it tripped in this loop: at most once a loop. */
  tripped: boolean;
};

/** The signature's state in a fight; it throws where the fight holds none. */
export function wrongFootOwn(fight: BossFight): WrongFootOwn {
  const own = fight.own[WRONG_FOOT_KEY];
  if (own === undefined) throw new Error('the fight holds no state of Wrong Foot');
  return own as unknown as WrongFootOwn;
}

const TURN = 2 * Math.PI;

/** An angle brought into the half turn each way (the frame's own arithmetic, index.ts `wrap`). */
function wrap(a: number): number {
  let r = a % TURN;
  if (r > Math.PI) r -= TURN;
  if (r <= -Math.PI) r += TURN;
  return r;
}

/** Wrong Foot, for the frame of the Breaker. */
export function wrongFoot(): BreakerSignature {
  const forget = (fight: BossFight): void => {
    const own = wrongFootOwn(fight);
    own.faceSet = false;
    own.turns = [];
  };
  return {
    land: 1,
    role: 'Breaker',
    name: 'Wrong Foot',
    key: WRONG_FOOT_KEY,
    seams: {
      // The contract's own word for it (types.ts, BossFight.pose).
      poses: { earned: 'wrongFoot' },
      begin(_state, _ctx, fight) {
        const own: WrongFootOwn = { face: 0, faceSet: false, turns: [], stepped: 0, tripped: false };
        fight.own[WRONG_FOOT_KEY] = own as unknown as Json;
      },
      // The swing from the locked aim of an attack is not counted (the PICK below): the watch starts anew.
      told: (_state, _ctx, fight) => forget(fight),
      rose: (_state, _ctx, fight) => forget(fight),
      looped(_state, _ctx, fight) {
        wrongFootOwn(fight).tripped = false;
      },
      earned(state, ctx, fight, boss) {
        const own = wrongFootOwn(fight);
        const rider = state.rider.pos;
        const dx = rider.x - boss.pos.x;
        const dy = rider.y - boss.pos.y;
        if (dx === 0 && dy === 0) return null;
        const bearing = atan2(dy, dx);
        if (!own.faceSet) {
          // PICK (the card's "Happens" line): the turn is counted from where the rider is when the rest or the
          // recovery begins. The swing from the locked aim of the attack just played is not counted, or every
          // Charge that ran past the rider would trip the Ogre by itself.
          own.face = bearing;
          own.faceSet = true;
          own.turns = [];
          own.stepped = 0;
          return null;
        }
        const turn = wrap(bearing - own.face);
        own.turns.push(turn);
        own.face = bearing;
        // "It turns to face the rider on heavy shuffle steps, one step for every 30 degrees" (l.37); the cue
        // B016 (game-plan/sound/cues.tsv): "each turn step ... at rest or in a recovery that is not open",
        // which are the ticks the frame asks this seam on.
        // PICK (l.37 names the 30 degrees and not how a turn back counts): a step is said each time the turn
        // since the last step, one way less the other as the trip's own turn is counted, reaches
        // `ogre.turn_step_deg`. To undo: count both ways.
        const stride = rad(ctx.data.number('ogre.turn_step_deg'));
        own.stepped += turn;
        while (Math.abs(own.stepped) >= stride) {
          own.stepped -= Math.sign(own.stepped) * stride;
          sayMoment(ctx, boss, 'B016');
        }
        const window = ctx.ticks(ctx.data.number('ogre.wrongfoot_window_s'));
        while (own.turns.length > window) own.turns.shift();
        if (own.tripped) return null;
        // PICK (the same line, "has to turn more than 90 degrees within 1.0 s"): the turn is the net turn of the
        // window, one way less the other, not the sum of both ways.
        let turned = 0;
        for (const t of own.turns) turned += t;
        if (Math.abs(turned) <= rad(ctx.data.number('ogre.wrongfoot_turn_deg'))) return null;
        own.tripped = true;
        own.faceSet = false;
        own.turns = [];
        // The stumble (the cue B017, "signature or counter moment: Wrong Foot"): the tick the boots cross.
        sayMoment(ctx, boss, 'B017');
        return { openS: ctx.data.number('ogre.wrongfoot_open_s') };
      },
    },
  };
}
