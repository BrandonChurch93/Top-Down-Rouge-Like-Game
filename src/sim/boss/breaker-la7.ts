// Standing Stone: the signature of the Briar Boggart, the Breaker of Gloaming Glade (land 7).
// Its card: game-plan/boss-cards/LA7-gloaming-glade.md l.52 to l.58, and the rows of its attacks, l.47 to l.50.
//
//   Sees    (l.53) "after the Smash, the spiral stone stands upright in the moss, solid, 1.5 L across, with its
//                   double spiral glinting. When the Quake's band is drawn, it is clipped at the stone (the
//                   shared clipping rule) and left unfilled behind it, in a strip `boggart.lee_width_L` =
//                   2.1 L wide ..."
//   Happens (l.54) "the band passes on both sides of the stone and the strip behind it stays safe. If the
//                   knight is inside the strip when the band passes the stone, the Boggart ... flies into a
//                   tantrum ... for `boggart.tantrum_open_s` = 1.5 s, open (`open_bonus_boss`). Then it goes
//                   to haul out the stone, which is its normal opening."
//   Never   (l.56) "the stone never falls or moves, it never hurts the rider ..."
//   Smash   (l.48) "the stone driven point down into the moss as the ring's damage starts, standing upright
//                   where it lands ... (if the rider is beyond reach the kit's second Charge runs instead,
//                   and the stone is driven upright at that lane's end in the same impact pose)"
//   Twin    (l.50) "A lane clipped by its own planted stone stops there with no stun, and the second lane is
//                   drawn from that stop"
//   Opening (l.41) "hauling the stone: it stands over its planted stone with both arms round it, heaving"
//
// BUILT HERE: the stone. It stands from the end of the attack of the loop's second place (the Smash, or the
// second Charge that runs in its place) to the end of the loop's opening, a solid of the field that blocks
// and never hurts; a run that its stone clips ends there with no Wall Stun.
// NOT BUILT: the strip behind the stone, the band left unfilled in it, and the tantrum. The Quake's band is
// one sector of the contract's, which holds no straight strip: see the report (work/reports/boss_builder.md).
// Until then the card's own "there is no strip and only the kit's gap is shown" (l.56) holds on every Quake.
//
// The picture reads the stone from this signature's state (fight.own['breaker.la7']) and from the field's
// barrier. Every number is read by its name from src/data/ or off the kit's own mark. No number of the game is
// typed here.
import { hypot } from '../../core/math';
import { placeFree, solidCircle, solidsOf } from '../contract/index';
import type { BossFight, Ctx, Enemy, State } from '../contract/index';
import type { BreakerSignature } from './breaker';
import { laySignOwn, signOwn } from './role';

/** The key of fight.own this signature keeps its state under. */
export const STANDING_STONE_KEY = 'breaker.la7';

/** The frame's code names of the Overhead Smash and of the Breaker Charge (breaker.ts, BreakerNow.attack). */
const SMASH = 'smash';
const CHARGE = 'charge';

/** The loop's second place, counted from 0 (breaker.ts, BreakerNow.place): the Smash's. */
const SECOND_PLACE = 1;

export type StandingStoneOwn = {
  /** True from the lock of the second place's attack to its end: the place below is where its stone lands. */
  armed: boolean;
  /** Where the stone lands, and once it stands, where it stands. */
  x: number;
  y: number;
  /** The field's id of the stone while it stands; -1 with none. */
  solid: number;
};

export function standingStoneOwn(fight: BossFight): StandingStoneOwn {
  return signOwn<StandingStoneOwn>(fight, STANDING_STONE_KEY);
}

/** Standing Stone, for the frame of the Breaker. */
export function standingStone(): BreakerSignature {
  const none = (): StandingStoneOwn => ({ armed: false, x: 0, y: 0, solid: -1 });

  /** The Boggart takes its stone up: off the field. */
  const hauled = (state: State, ctx: Ctx, fight: BossFight): void => {
    const own = standingStoneOwn(fight);
    if (own.solid >= 0) ctx.modules.field.lower?.(state, ctx, own.solid);
    own.solid = -1;
    own.armed = false;
  };

  /** The stone is driven in where its attack locked it, and stands. */
  const plant = (state: State, ctx: Ctx, fight: BossFight, boss: Enemy): void => {
    const own = standingStoneOwn(fight);
    if (!own.armed || own.solid >= 0) return;
    own.armed = false;
    // PICK (LA7-gloaming-glade.md l.53 "solid, 1.5 L across" names one measure of the stone on the floor;
    // LR263's slab is 1.50 L long and 0.40 L thick, and the data holds `boggart.stone_across_L` alone): the
    // stone on the floor is round, `boggart.stone_across_L` across, so it is as wide from every side. To
    // undo: the shape below, once the data names the slab's depth.
    const r = ctx.data.number('boggart.stone_across_L') / 2;
    // PICK (l.56 "the stone never falls or moves"; no line names a Smash or a lane's end so near the ring
    // of light that the stone would stand across it): there it stands as near as it can whole inside the
    // ring, on the line to the ring's middle. To undo: the four lines.
    const ring = fight.ring;
    if (ring) {
      const out = hypot(own.x - ring.x, own.y - ring.y);
      const most = Math.max(0, ring.r - r);
      if (out > most) {
        own.x = ring.x + ((own.x - ring.x) / out) * most;
        own.y = ring.y + ((own.y - ring.y) / out) * most;
      }
    }
    // PICK (no line names a stone that lands on a solid prop): where a solid leaves it no room the Boggart
    // keeps its stone in hand and no stone stands in this loop. To undo: the line.
    if (!placeFree(solidsOf(state), own.x, own.y, r)) return;
    // PICK (l.54 "Then it goes to haul out the stone, which is its normal opening"; l.41 "it stands over
    // its planted stone with both arms round it, heaving" names no tick the stone leaves the floor): it
    // stands to the end of the loop's opening. The field is asked to keep it for the longest time a tick
    // can name, and this signature takes it off. A knight or a body that stands where it is driven in
    // passes it until once clear (the contract's S1), the Boggart too. To undo: `looped` below.
    own.solid = ctx.modules.field.raise?.(state, ctx, {
      shape: solidCircle(own.x, own.y, r), until: Number.MAX_SAFE_INTEGER, owner: 'boss', ownerId: boss.id, passUntilClear: true,
    }) ?? -1;
  };

  return {
    land: 7,
    role: 'Breaker',
    name: 'Standing Stone',
    key: STANDING_STONE_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        laySignOwn(fight, STANDING_STONE_KEY, none());
      },
      locked(_state, _ctx, fight, _boss, now, mark) {
        const own = standingStoneOwn(fight);
        if (now.place !== SECOND_PLACE) return;
        own.armed = false;
        // "standing upright where it lands" (l.48): the Smash lands on the middle of its Landing ring.
        if (now.attack === SMASH && mark.shape.kind === 'circle') {
          own.armed = true;
          own.x = mark.shape.x;
          own.y = mark.shape.y;
        }
        // "the kit's second Charge runs instead, and the stone is driven upright at that lane's end" (l.48).
        if (now.attack === CHARGE && mark.shape.kind === 'capsule') {
          own.armed = true;
          own.x = mark.shape.x1;
          own.y = mark.shape.y1;
        }
      },
      // "the stone driven point down into the moss as the ring's damage starts" (l.48).
      live(state, ctx, fight, boss, now) {
        if (now.place === SECOND_PLACE && now.attack === SMASH) plant(state, ctx, fight, boss);
      },
      // The second Charge: "driven upright at that lane's end in the same impact pose" (l.48), as the run
      // ends there.
      // PICK (l.47, the Charge's row: "A run into the toadstool ring takes the kit's Wall Stun ... poses:
      // stone bounces back off the wall"; l.48 names no second Charge that ends in the ring wall): a second
      // Charge that ends in a Wall Stun plants no stone, which bounced back off the wall, and no stone
      // stands in that loop. To undo: the condition on `into`.
      struck(state, ctx, fight, boss, now, into) {
        const own = standingStoneOwn(fight);
        if (now.place !== SECOND_PLACE || now.attack !== CHARGE) return;
        if (into === 'recovery') plant(state, ctx, fight, boss);
        own.armed = false;
      },
      // "A lane clipped by its own planted stone stops there with no stun" (l.50).
      soft(fight) {
        const own = standingStoneOwn(fight);
        return own.solid >= 0 ? [own.solid] : [];
      },
      // The opening is over: the stone is hauled out, and the next loop begins with it in hand.
      looped(state, ctx, fight) {
        hauled(state, ctx, fight);
      },
      // PICK (LR34 "every tell and strike of its own is spent" names no planted stone): a Rise again begins
      // the loop anew with no opening before it, so the stone is taken up with it, as a loop begins with the
      // stone in the Boggart's hand. To undo: drop the seam, and the stone stands on to the next opening.
      rose(state, ctx, fight) {
        hauled(state, ctx, fight);
      },
      // What the boss made leaves the field with it (ENEMIES-bosses.md l.111): the stone too.
      over(state, ctx, fight) {
        hauled(state, ctx, fight);
      },
    },
  };
}
