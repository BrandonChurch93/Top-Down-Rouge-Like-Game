import { seenSpent, type Hazard } from '../../sim/contract/index';
import { isWholeLine } from './footprint';

/** Only the ground swept by the charging body or lash head this tick. */
export function fieldContact(h: Hazard) {
  if (h.owner !== 'enemies' || h.ownerId < 0 || h.phase !== 'live' || !h.once ||
      h.effect !== undefined || h.prev || h.mark?.preview || seenSpent(h)) return;
  const kind = h.mark?.kind;
  if (kind !== 'lane' && kind !== 'chevrons') return;
  const hit = h.shape;
  if (hit.kind !== 'box' && hit.kind !== 'capsule') return;

  // Charger and Pack Flanker rewrite the mark itself to the swept front.
  // Elites keep the forecast. The collar travels even though its owner stays put.
  if (h.own['elite'] === true) {
    const form = h.own['form'];
    if ((form === 'rush' || form === 'lash') && h.own['harm'] === true && !isWholeLine(h)) return hit;
  } else if (h.own['hand'] === 'charger.lane' ||
      (kind === 'chevrons' && (h.attack === 'Crossing Pair' || h.attack === 'Cut-in'))) return hit;
}
