import type { Enemy } from '../sim/contract/index';

/** Scale the local Swarmer from its feet. Only Raise writes this birth clock;
 * a Split child or a walking arrival may also have a parent or contact grace. */
export function riseFromRaise(e: Enemy, now: number): number | undefined {
  const summon = e.ai['summon'];
  if (!summon || typeof summon !== 'object' || Array.isArray(summon) || e.gone || e.hp <= 0) return;
  const end = summon['graceUntil'];
  if (typeof end !== 'number' || end <= e.spawnTick || now < e.spawnTick || now > end) return;

  // The caster's short strike occupies the first 30% of child grace. Show
  // shoulders immediately, catch the feet by S3, then ease out the crouch.
  const t = (now - e.spawnTick) / (end - e.spawnTick);
  if (t < .3) return .94 - .46 * (1 - t / .3) ** 2;
  const settle = (t - .3) / .7;
  return 1 - .06 * (1 - settle) ** 2 * (1 + 2 * settle);
}
