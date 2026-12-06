// The fusion Comet Flail, Spiked Flail + Fireball (game-plan/BALANCE-weapons.md l.1134 to l.1139). It keeps
// the Flail's one ball on a chain, one circle a period, and Rot; the ball is a burning comet that lays Burn
// and Rot. Each full circle hurls one fireball at the densest group within aim_reach_densest_L: a blast
// that pushes and lays Burn. Aim: around the knight, then the densest group.
import { addBurn, addRot, beat, densestSpot, num, nums, ownList, ownNumber, row, TURN } from './frame';
import type { Fire, WeaponDef } from './frame';
import { blastsAt, burst } from './fireball';
import type { Blast } from './fireball';
import { radial, sized } from './shapes';
import { flailStep, swing } from './spiked_flail';

function tick(f: Fire): void {
  const period = row(f, 'period_s');
  // PICK (WPN l.1136, "keeps from the Flail: Rot"): the fusion's row sets no Rot time; it is the Flail's at
  // its last rank, with the ordinary Rot bonus.
  const rotS = nums('w_flail_rot_s').at(-1)!;
  swing(f, period, 1, radial(f, row(f, 'chain_L')), sized(f, row(f, 'comet_radius_L')), row(f, 'comet_damage'), (e, basis) => {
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
    // the ball flies as the Fireball's does (its wind-up and lob), and the spot is chosen as it is hurled.
    const spot = densestSpot(f, radius);
    if (spot) {
      // The beat `fire` (game-plan/SOUND.md l.353, "each full circle it hurls one fireball at the densest group").
      beat(f, 'fire', f.state.rider.pos);
      const landsAt = f.now + f.ctx.ticks(num('w_fireball_windup_s')) + f.ctx.ticks(num('w_fireball_lob_s') / f.d.flightSpeedMult);
      blasts.push(...blastsAt(f, spot, landsAt, 1, 0, 0, 0));
    }
  }
  f.own['turned'] = turned;
  f.own['blasts'] = burst(f, blasts, radius, row(f, 'blast_damage'), row(f, 'push_L'), true);
}

export const cometFlail: WeaponDef = {
  id: 'comet_flail', key: 'comet', prefix: 'f', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult', 'flightSpeedMult'],
};
