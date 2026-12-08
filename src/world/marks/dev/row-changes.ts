// MARKS 145: the counter of a boss's row (tests/world/marks/status-row-changes.test.ts says what it counts).
// Dev alone: nothing of the game reads it. NOT WRITTEN YET: the red of the test stands on this.
import type { StatusMarkLook } from '../status';

export interface RowChange { tick: number; look: StatusMarkLook; kind: 'begins' | 'ends' }
export interface RowTold {
  ticks: number; shownTicks: number; begins: number; ends: number; moments: number; moves: number; most: number;
  shortest: { ticks: number; from: number; to: number } | null; gaps: number[]; goneWithBody: number; changes: RowChange[];
}

export function rowWatch(): { see(tick: number, shown: readonly string[] | null): void; told(): RowTold } {
  return {
    see: () => undefined,
    told: () => ({ ticks: 0, shownTicks: 0, begins: 0, ends: 0, moments: 0, moves: 0, most: 0, shortest: null, gaps: [], goneWithBody: 0, changes: [] }),
  };
}
