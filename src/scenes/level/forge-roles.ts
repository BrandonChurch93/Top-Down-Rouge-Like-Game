import type { BombardierOwn } from '../../sim/boss/bombardier';
import type { CrossfireOwn } from '../../sim/boss/bombardier-la6';
import type { BossFight, Enemy } from '../../sim/contract/index';
import { FLAG, type DrawItem } from './kinds';

/** The shared fight clock is not a pose for the Warden sitting out this attack. */
export function forgeActs(loop: BombardierOwn, cannon: boolean): boolean {
  return loop.attack === 'barrel' || (cannon ? loop.attack === 'lob'
    : loop.attack === 'roll' || loop.attack === 'ring');
}

/** Refine the shared fight pose after the scene has flagged each Warden's own opening. */
export function forgePose(it: DrawItem, fight: BossFight, e: Enemy): void {
  const loop = fight.own.bombardier as unknown as BombardierOwn | undefined;
  // Cannon enters on the fight clock before Hammer joins the loop.
  if (!loop || fight.stage !== 'fight' || fight.pose === 'entry') return;
  const cannon = e.id === fight.enemyId;
  if (!cannon && e.id !== loop.twin?.id) return;

  if (it.flags & FLAG.open) {
    it.state = 'opening';
    // A Crossfire on Hammer does not interrupt Cannon's attack clock.
    const cross = fight.own['bombardier.la6'] as unknown as CrossfireOwn | undefined;
    const stagger = !cannon && loop.phase !== 'opening';
    it.stateSince = stagger ? (cross?.struck === e.id ? cross.at : undefined) : loop.from;
    it.until = cannon ? fight.openUntil : stagger ? loop.twin?.openUntil : loop.until;
    return;
  }

  const action = loop.phase === 'windup' || loop.phase === 'tell' ||
    loop.phase === 'strike' || loop.phase === 'recovery';
  if (action && forgeActs(loop, cannon)) {
    // The ordinary turn hold can point away from a newly locked ring.
    if (cannon && loop.attack === 'lob' && loop.phase === 'tell') it.facing = Math.cos(loop.aim) < 0 ? -1 : 1;
    // Ingot Bowl starts at Hammer's feet. The shared aim is from Cannon, and
    // tracking the rider after lock can flip Hammer away from his own lane.
    if (!cannon && loop.attack === 'roll' && (loop.phase === 'tell' || loop.phase === 'strike')) {
      it.angle = loop.roll.heading;
      it.facing = Math.cos(it.angle) < 0 ? -1 : 1;
    }
    // Slag-Vent's first ring is straight ahead of Hammer at lock, not
    // along Cannon's shared aim or toward the rider after a dodge.
    if (!cannon && loop.attack === 'ring' && (loop.phase === 'tell' || loop.phase === 'strike')) {
      const ahead = loop.blasts.find(b => b.attack === 'ring' && b.nth === 0);
      if (ahead) {
        it.angle = Math.atan2(ahead.y - e.pos.y, ahead.x - e.pos.x);
        it.facing = ahead.x < e.pos.x ? -1 : 1;
      }
    }
    it.state = loop.phase;
    it.card = loop.card;
    it.stateSince = loop.from;
    it.until = loop.until;
  } else {
    // No inherited release, backswing or opening on the other body.
    it.state = 'rest';
    it.stateSince = it.until = undefined;
  }
}
