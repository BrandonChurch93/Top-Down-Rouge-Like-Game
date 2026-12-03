// The experience curve (game-plan/BALANCE.md l.354, experience_curve; LR88).
import { settingNumber } from '../../data/index';

/** The XP for the next level from level n: xp_first + xp_step x (n - 1) + floor(xp_curve x (n - 1)^2). */
export function xpNeed(level: number): number {
  const n = level - 1;
  return settingNumber('xp_first') + settingNumber('xp_step') * n + Math.floor(settingNumber('xp_curve') * (n * n));
}

/** The total XP to reach a level from the run's start. */
export function xpTotalTo(level: number): number {
  let total = 0;
  for (let n = 1; n < level; n++) total += xpNeed(n);
  return total;
}
