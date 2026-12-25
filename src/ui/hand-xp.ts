import { views } from '../data/views';
import type { LayoutElement } from './layouts';

// 057: the cyan reading survives even a gain that resets it to zero. Gold
// washes the track's own well, not a second track or a second XP reading.
export function lightXp(track: LayoutElement, pulse: number | null, flashing?: string): void {
  if (pulse === null || !track.children) return;
  const steady = flashing !== undefined && flashing !== views.hitFlashMostPerS.order[0];
  const opacity = steady ? 1 : Math.sin(Math.PI * pulse);
  if (opacity > 0) track.children.push({ name: 'experience bar pulse', part: 'bar.fill.gold', well: true, opacity });
}
