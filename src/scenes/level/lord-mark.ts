import type { Hazard } from '../../sim/contract/index';
import { isWholeLine } from './footprint';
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
  if (h.card === 'B4') {
    const piece = h.own['piece'];
    if (typeof piece === 'number' && Number.isInteger(piece) && piece >= 0 && piece < 8) it.undertowPiece = piece;
  }
  const box = h.shape;
  if (box.kind !== 'box') return;
  if (h.phase === 'live' && it.seen !== 'spent' && h.mark?.shape.kind === 'box' && !isWholeLine(h)) {
    const { x, y, hx, hy, w } = box;
    it.liveBox = { x, y, hx, hy, w };
  }
  // Both arms point away from the elbow. Each one's inward normal points
  // along the other, regardless of which arm was listed first.
  if (h.card === 'F5' && it.board) {
    for (const other of it.board) {
      const cross = box.hx * other.hy - box.hy * other.hx;
      if (cross === 0) continue;
      it.faultSide = cross < 0 ? -1 : 1;
      break;
    }
  }
}
