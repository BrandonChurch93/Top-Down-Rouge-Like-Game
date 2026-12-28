// The fusion Comet Flail, Spiked Flail + Fireball (game-plan/BALANCE-weapons.md l.1134 to l.1139). It keeps
// the Flail's one ball on a chain, one circle a period, and Rot; the ball is a burning comet that lays Burn
// and Rot. Each full circle hurls one fireball at the densest group within aim_reach_densest_L: a blast
// that pushes and lays Burn. Aim: around the knight, then the densest group.
// THE QUIVER (the lead's ruling of Dec 6, 2026, 11:54 AM MT, from l.1239, "Comet Flail as Flail for the
// comet and Fireball for the blast", l.266 and l.346): the comet takes nothing from it; the fireball of a
// circle takes it by the Fireball's rule before evolving. THE LEAD'S RULING of Dec 7, 2026, 1:43 PM MT (read
// by the lead: l.1137, l.1239, l.1224, l.346 and game-plan/BALANCE-build.md l.24): "Its extra balls take the
// Fireballs rule: the cap by the plans letter, the spot rule as the same working pick with its own blast
// radius; the comet itself is not touched".
import { addBurn, addRot, beat, densestSpot, num, nums, ownList, ownNumber, row, TURN } from './frame';
import type { Fire, WeaponDef } from './frame';
import { asQuiver, blastsAt, burst, finishFireball, quiverSpots } from './fireball';
import type { Blast } from './fireball';
import { radial, sized } from './shapes';
import { flailStep, swing } from './spiked_flail';

function tick(f: Fire): void {
  finishFireball(f);
  const period = row(f, 'period_s');
  // PICK (WPN l.1136, "keeps from the Flail: Rot"): the fusion's row sets no Rot time; it is the Flail's at
  // its last rank, with the ordinary Rot bonus. To undo: what `rotS` reads.
  const rotS = nums('w_flail_rot_s').at(-1)!;
  // PICK (game-plan/BALANCE-weapons.md l.1136, "Keeps from the Flail: one ball on a 2.1 L chain"): the
  // fusion's row sets no count of balls; it is the Flail's at its last rank, read by name (w_flail_balls),
  // as the Rot time above. Held by tests/sim/weapons/comet_flail_balls.test.ts. To undo: what `balls` reads.
  const balls = nums('w_flail_balls').at(-1)!;
  swing(f, period, balls, radial(f, row(f, 'chain_L')), sized(f, row(f, 'comet_radius_L')), row(f, 'comet_damage'), (e, basis) => {
    addBurn(f, e, basis);
    addRot(f, e, rotS);
  });
  // A full circle from the tick the fusion was made, and each after it.
  let turned = ownNumber(f.own, 'turned', 0) + Math.abs(flailStep(f, period));
  const radius = sized(f, row(f, 'blast_radius_L'));
  const blasts = ownList<Blast>(f.own, 'blasts');
  if (turned >= TURN) {
    turned -= TURN;
    // PICK (WPN l.1137): with no group in reach the circle's fireball is not hurled and not kept for later;
    // the ball flies as the Fireball's does (its wind-up and lob), and the spot is chosen as it is hurled. To undo: keep the ball where `spot` is none; NO CURE on the line below (row O2160; the lead's wb154 (3), Dec 13, 2026).
    const spot = densestSpot(f, radius);
    if (spot) {
      // The beat `fire` (game-plan/SOUND.md l.353, "each full circle it hurls one fireball at the densest group").
      beat(f, 'fire', f.state.rider.pos);
      const landsAt = f.now + f.ctx.ticks(num('w_fireball_windup_s')) + f.ctx.ticks(num('w_fireball_lob_s') / f.d.flightSpeedMult);
      blasts.push(...blastsAt(f, spot, landsAt, 1, 0, 0, 0));
      // The lead's rulings (above; WPN l.346, "before evolving, each Quiver extra throws one more ball at the
      // next densest spot at `quiver_extra_hit_share`"): one more ball for each extra, as the Fireball's own
      // tick does it: at the densest spot the plan's gap of this blast's radius from every ball of the circle
      // before it (quiverSpots), and of them all a foe takes no more hits than quiver_extra_same_target_cap
      // (asQuiver). That the before-evolving form holds is the lead's reading: the fusion hurls one ball and
      // has no child blasts.
      const share = f.d.more['quiverHitShare'] ?? 1;
      for (const next of quiverSpots(f, spot, radius)) blasts.push(...asQuiver(blastsAt(f, next, landsAt, share, 0, 0, 0)));
    }
  }
  f.own['turned'] = turned;
  f.own['blasts'] = burst(f, blasts, radius, row(f, 'blast_damage'), row(f, 'push_L'), true);
}

export const cometFlail: WeaponDef = {
  id: 'comet_flail', key: 'comet', prefix: 'f', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult', 'extraCount', 'more.quiverHitShare'],
};
