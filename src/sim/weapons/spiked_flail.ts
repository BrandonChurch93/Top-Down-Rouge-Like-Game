// Weapon 3, the Spiked Flail (game-plan/BALANCE-weapons.md l.238 to l.281). Aim: Around the knight. A ball
// on a chain starts on the facing when the weapon is taken and turns clockwise one circle a period, never
// stopping; evolved (Morning Star of Ruin) two balls opposite each other. A foe is hit once a pass
// (weapon_rehit_gate_s). Every hit renews Rot; the evolved form's heavier Rot replaces the ordinary.
// Attack speed shortens the circle; Area scales chain and ball.
import { atan2, cos, sin } from '../../core/math';
import { CLOCKWISE, stepSeconds } from '../contract/index';
import type { Enemy, JsonObject } from '../contract/index';
import { addRot, beat, facingAngle, has, hit, inCapsule, num, ownNumber, periodS, row, show, strikeProps, TURN, wrap } from './frame';
import type { Fire, WeaponDef } from './frame';
import { radial, sized } from './shapes';

/** The ball's turn in one tick, clockwise as the player sees it (BALANCE-weapons.md l.126). */
export function flailStep(f: Fire, periodRow: number): number {
  return (CLOCKWISE * TURN * stepSeconds()) / periodS(f, periodRow);
}

/**
 * Where a ball keeps its re-hit gate in the weapon's own state. The first ball's keeps the name the one gate
 * had, so the state of a weapon of one ball (ranks 1 to 5, the Comet Flail) is as it was.
 */
const gateName = (ball: number): string => (ball === 0 ? 'gate' : `gate${ball}`);

/**
 * One tick of balls on a chain: each ball's swept path this tick against every foe, under that ball's re-hit gate.
 * `onHit` lays what the weapon lays. Shared with the Comet Flail.
 */
export function swing(f: Fire, periodRow: number, balls: number, chain: number, ballRadius: number, damage: number, onHit: (e: Enemy, basis: number, x: number, y: number) => void): void {
  const at = f.state.rider.pos;
  const facing = facingAngle(f.state);
  const before = ownNumber(f.own, 'angle', facing);
  const after = before + flailStep(f, periodRow);
  f.own['angle'] = after % TURN;
  const gateTicks = f.ctx.ticks(num('weapon_rehit_gate_s'));
  let remaining: Enemy[] | undefined;
  for (let b = 0; b < balls; b++) {
    // The re-hit gate is a ball's own (BALANCE-weapons.md l.84, "a weapon shape that stays live (Flail ball,
    // glaive, stone) cannot hit the same foe twice inside this time"; l.266, "one hit per ball pass"; the
    // lead's ruling of Dec 9, 2026, 3:57 AM MT, "the gate keyed by ball and foe"): one ball's hit shuts no
    // other ball out.
    const gate = (f.own[gateName(b)] ??= {}) as JsonObject;
    for (const id of Object.keys(gate)) if ((gate[id] as number) <= f.now) delete gate[id];
    const turn = (b * TURN) / balls;
    const x0 = at.x + cos(before + turn) * chain;
    const y0 = at.y + sin(before + turn) * chain;
    const x1 = at.x + cos(after + turn) * chain;
    const y1 = at.y + sin(after + turn) * chain;
    strikeProps(f, (b) => inCapsule(b, x0, y0, x1, y1, ballRadius));
    // The beat `pass` (game-plan/SOUND.md l.281, l.283, "a ball passes the front"): sent on the tick a ball
    // crosses the knight's facing.
    const ahead = wrap(before + turn - facing);
    const then = ahead + (after - before);
    if ((ahead < 0 && then >= 0) || (ahead > 0 && then <= 0)) beat(f, 'pass', { x: x1, y: y1 });
    // For the scene (contract 3, W1): the ball where it is, for as long as the weapon is carried.
    show(f, `ball${b}`, { kind: 'circle', x: x1, y: y1, r: ballRadius }, { from: f.slot.since, until: f.now });
    const minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
    const minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
    const field = f.state.enemies;
    let targets = field;
    let i = 0;
    while (i < targets.length) {
      const e = targets[i++]!;
      if (targets === field && (e.gone || !e.targetable)) continue;
      // Keep boundary contacts on the original swept-capsule test.
      const reach = ballRadius + e.hurtRadius + 1e-9;
      if (e.pos.x < minX - reach || e.pos.x > maxX + reach || e.pos.y < minY - reach || e.pos.y > maxY + reach) continue;
      if (gate[e.id] !== undefined) continue;
      if (!inCapsule(e, x0, y0, x1, y1, ballRadius)) continue;
      // Only a hit can change eligibility. Snapshot the unvisited suffix
      // before it does, in field order, and start fresh for the next head.
      if (targets === field && i < field.length) {
        remaining ??= [];
        remaining.length = 0;
        for (let j = i; j < field.length; j++) {
          const next = field[j]!;
          if (!next.gone && next.targetable) remaining.push(next);
        }
        targets = remaining;
        i = 0;
      }
      gate[e.id] = f.now + gateTicks;
      // For a guard: a direct hit from the ball's place, no pierce.
      // PICK (the manager's ruling of Dec 2, 2026, Part 1 point 1, "the flying or turning body's place at the
      // hit"): of the ball's path this tick, the place it came from (the tick's start), as the arrow's. To undo: the `from` of this `hit`.
      // Both iron and comet heads strike along the swept capsule,
      // not along the chain or the rider's travel.
      const arrowWay = atan2(y1 - y0, x1 - x0);
      const result = hit(f, e, damage, { from: { x: x0, y: y0 }, arrowWay });
      onHit(e, result.basis, x1, y1);
    }
  }
}

function tick(f: Fire): void {
  const bonus = f.evolved && has('w_flail_rot_bonus_evolved') ? num('w_flail_rot_bonus_evolved') : num('status_rot_damage_taken');
  swing(f, row(f, 'period_s'), row(f, 'balls'), radial(f, row(f, 'chain_L')), sized(f, num('w_flail_ball_radius_L')), row(f, 'damage'), (e) => {
    for (let i = 0; i < num('w_flail_rot_stacks_per_hit'); i++) addRot(f, e, row(f, 'rot_s'), bonus);
  });
}

export const spikedFlail: WeaponDef = {
  id: 'spiked_flail', key: 'flail', prefix: 'w', tick,
  reads: ['damageMult', 'attackRateMult', 'critChancePct', 'areaMult'],
};
