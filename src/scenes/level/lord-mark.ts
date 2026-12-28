import type { Hazard } from '../../sim/contract/index';
import type { DrawItem } from './kinds';

/** Read the same locked parts used by each strike. Never change the saved fight. */
export function setLordMark(it: DrawItem, h: Hazard): void {
  it.lordMark = true;
  const part = h.own['part'];
  if (it.strikeBeat === undefined) {
    switch (h.card) {
      case 'R5': {
        const side = h.own['side'];
        if (side === 0 || side === 1 || side === 2) it.strikeBeat = side + 1;
        break;
      }
      case 'F7':
        if (part === 'outer' || part === 'inner') it.strikeBeat = part === 'outer' ? 1 : 2;
        break;
      case 'B3':
      case 'D6':
        if (part === 'near' || part === 'far') it.strikeBeat = part === 'near' ? 1 : 2;
        break;
    }
  }
  if (h.card === 'B6' && (part === 'stem' || part === 'back' || part === 'forth')) it.basinArm = part;
}
