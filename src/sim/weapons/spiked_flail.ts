// Weapon 3, the Spiked Flail (game-plan/BALANCE-weapons.md l.238 to l.281). Aim: Around the knight. A ball
// on a chain starts on the facing when the weapon is taken and turns clockwise one circle a period, never
// stopping; evolved (Morning Star of Ruin) two balls opposite each other. A foe is hit once a pass
// (weapon_rehit_gate_s). Every hit renews Rot; the evolved form's heavier Rot replaces the ordinary.
// Attack speed shortens the circle; Area scales chain and ball.
import { cos, sin } from '../../core/math';
import { stepSeconds } from '../contract/index';
import type { Json, JsonObject } from '../contract/index';
import { addRot, facingAngle, foes, has, hit, inCapsule, LEFT, num, ownNumber, periodS, row, strikeProps, TURN } from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial, sized } from './shapes';

/** The ball's turn in one tick, clockwise: against the knight's left. */
export function flailStep(f: Fire, periodRow: number): number {
  return (-LEFT * TURN * stepSeconds()) / periodS(f, periodRow);
}

/**
 * One tick of balls on a chain: each ball's swept path this tick against every foe, under the re-hit gate.
 * `onHit` lays what the weapon lays. Shared with the Comet Flail.
 */
export function swing(f: Fire, periodRow: number, balls: number, chain: number, ballRadius: number, damage: number, onHit: (e: ReturnType<typeof foes>[number], basis: number, x: number, y: number) => void): void {
  const at = f.state.rider.pos;
  const before = ownNumber(f.own, 'angle', facingAngle(f.state));
  const after = before + flailStep(f, periodRow);
  f.own['angle'] = after % TURN;
  const gate = (f.own['gate'] ??= {}) as JsonObject;
  const gateTicks = f.ctx.ticks(num('weapon_rehit_gate_s'));
  for (const id of Object.keys(gate)) if ((gate[id] as number) <= f.now) delete gate[id];
  for (let b = 0; b < balls; b++) {
    const turn = (b * TURN) / balls;
    const x0 = at.x + cos(before + turn) * chain;
    const y0 = at.y + sin(before + turn) * chain;
    const x1 = at.x + cos(after + turn) * chain;
    const y1 = at.y + sin(after + turn) * chain;
    strikeProps(f, (b) => inCapsule(b, x0, y0, x1, y1, ballRadius));
    for (const e of foes(f.state)) {
      if (gate[e.id] !== undefined || !inCapsule(e, x0, y0, x1, y1, ballRadius)) continue;
      gate[e.id] = f.now + gateTicks;
      const result = hit(f, e, damage);
      onHit(e, result.basis, x1, y1);
    }
  }
  f.own['gate'] = gate as Json;
}

function tick(f: Fire): void {
  const bonus = f.evolved && has('w_flail_rot_bonus_evolved') ? num('w_flail_rot_bonus_evolved') : num('status_rot_damage_taken');
  swing(f, row(f, 'period_s'), row(f, 'balls'), radial(f, row(f, 'chain_L')), sized(f, num('w_flail_ball_radius_L')), row(f, 'damage'), (e) => {
    for (let i = 0; i < num('w_flail_rot_stacks_per_hit'); i++) addRot(f, e, row(f, 'rot_s'), bonus);
  });
}

export const spikedFlail: WeaponDef = { id: 'spiked_flail', key: 'flail', prefix: 'w', tick };
