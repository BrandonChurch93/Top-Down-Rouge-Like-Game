import { seenSpent, type Hazard } from '../../sim/contract/index';
import { isWholeLine } from './footprint';

/** Only the swept ground occupied by a charging body on this tick. */
export function fieldContact(h: Hazard) {
  if (h.owner !== 'enemies' || h.ownerId < 0 || h.phase !== 'live' || !h.once ||
      h.effect !== undefined || h.prev || h.mark?.preview || seenSpent(h)) return;
  const kind = h.mark?.kind;
  if (kind !== 'lane' && kind !== 'chevrons') return;
  const hit = h.shape;
  if (hit.kind !== 'box' && hit.kind !== 'capsule') return;

  // Charger and Pack Flanker rewrite the mark itself to the swept front.
  // Named elites keep the forecast; only a rush moves the body down it.
  if (h.own['elite'] === true) {
    if (h.own['form'] === 'rush' && h.own['harm'] === true && !isWholeLine(h)) return hit;
  } else if (h.own['hand'] === 'charger.lane' ||
      (kind === 'chevrons' && (h.attack === 'Crossing Pair' || h.attack === 'Cut-in'))) return hit;
}
