// THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF (kit/REQUESTS.md R45;
// game-plan/boss-cards/LA2-blackwood-weald.md l.167). RED: the names alone.
import { BRAMBLE_CUTOFF_KEY } from '../../sim/boss/runner-la2';
import type { BossFight } from '../../sim/contract/index';

export const CUTOFF_ARROW_KIND = 'burst';
export const CUTOFF_ARROW_LOOK = 'cutoff_arrow';
export const CUTOFF_SNAP = '';
export const CUTOFF_NAMES = { end: 'end', gap: 'gap', until: 'until', x: 'x', y: 'y' } as const;
export const CUTOFF_KEY = BRAMBLE_CUTOFF_KEY;

export interface CutoffTold { until: number; x: number; y: number; x2: number; y2: number }
export interface Arrow extends CutoffTold { fight: number; first: number }

export function cutoffTold(_fight: BossFight | null): CutoffTold | null {
  return null;
}

export function cutoffArrowSize(): number {
  return 0;
}

export class CutoffArrows {
  heard(_fight: BossFight | null, _now: number): void {}
  tick(_fight: BossFight | null, _now: number): void {}
  shown(_now: number): Arrow | null {
    return null;
  }
  reset(): void {}
}
