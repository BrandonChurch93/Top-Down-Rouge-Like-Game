// THE HART'S PALE ARROW AT THE INSIDE END OF BRAMBLE CUTOFF (kit/REQUESTS.md R45): the names alone, so that the
// failing test stands on its clauses; nothing is laid yet.
import type { WorldSink } from '../../contracts/world';

export const CUTOFF_ARROW_KIND = 'burst';
export const CUTOFF_ARROW_LOOK = 'cutoff_arrow';
export const ARROW = { off: 0, long: 0, headLong: 0, headWide: 0, shaft: 0, least: 0, inBy: 0, fadeFrom: 1, beats: 1, nudge: 0 };
export interface CutoffArrowItem { x: number; y: number; x2: number; y2: number; size: number; t: number; flags?: number }
export interface ArrowAt { from: number; long: number }
export function arrowAt(_item: CutoffArrowItem): ArrowAt | null { return null; }
export function cutoffArrow(): (item: CutoffArrowItem, sink: WorldSink) => void {
  return (): void => {};
}
