import type { Overlay } from '../sim/contract/types';
import type { ScreenNow } from '../ui/flow';

// A Reroll or Banish refill changes the deal without changing the hand number.
// Snapshot its draw index at both ends of the press. Focus can move meanwhile:
// the caller keeps the original card control, not the current focus.
export function handPressKey(screen: ScreenNow, overlay: Overlay | null): string {
  const hand = overlay?.kind === 'hand' ? overlay : null;
  return JSON.stringify([screen.id, screen.moment, hand?.handNo, hand?.op]);
}
