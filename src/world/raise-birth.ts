import type { Enemy } from '../sim/contract/index';
import { behaviourAttackNumber } from '../data/index';
import { ticksOf } from '../sim/contract/ticks';

const grace = ticksOf(behaviourAttackNumber('Raise, Summoner', 'childGrace_s'));

/** Scale the local Swarmer from its feet. Only Raise writes this birth clock;
 * a Split child or a walking arrival may also have a parent or contact grace. */
export function riseFromRaise(e: Enemy, now: number): number | undefined {
  const summon = e.ai['summon'];
  if (!summon || typeof summon !== 'object' || Array.isArray(summon) || e.gone || e.hp <= 0) return;
  const end = summon['graceUntil'];
  if (typeof end !== 'number' || !Number.isFinite(end) || end <= e.spawnTick || now < e.spawnTick || now > end) return;

  // The caster's short strike occupies the first 30% of child grace. Show
  // shoulders immediately, catch the feet by S3, then ease out the crouch.
  // All four Raise cards use the same duration. A freeze extends graceUntil
  // one tick at a time; spawnTick does not move, so count down from the end.
  const t = Math.max(0, 1 - (end - now) / grace);
  if (t < .3) return .94 - .46 * (1 - t / .3) ** 2;
  const settle = (t - .3) / .7;
  return 1 - .06 * (1 - settle) ** 2 * (1 + 2 * settle);
}
