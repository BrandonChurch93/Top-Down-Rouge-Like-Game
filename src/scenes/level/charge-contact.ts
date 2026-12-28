import { seenSpent, type BossFight, type Hazard } from '../../sim/contract/index';
import type { BoardBox } from './kinds';

/** The first step can be shallower than the usual leading edge. Use the
 * damage box as cut by the simulation, never the full lane in h.mark. */
export function chargeContact(fight: BossFight | null, h: Hazard): BoardBox | undefined {
  if (fight?.role !== 'boss' || h.owner !== 'boss' || h.ownerId !== fight.enemyId ||
      h.phase !== 'live' || h.mark?.preview || seenSpent(h) || h.shape.kind !== 'box') return;
  if (!(h.card === 'B1' && h.attack === 'Breaker Charge') &&
      !(h.card === 'B4' && h.attack === 'Twin Charge')) return;
  const { x, y, hx, hy, w } = h.shape;
  return { x, y, hx, hy, w };
}
