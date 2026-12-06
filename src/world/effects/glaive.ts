/** THE RIME GLAIVE IN FLIGHT: the red tests' stub (tests/world/effects/glaive.test.ts); nothing is laid yet. */
import type { WorldPainter } from '../../contracts/world';
import type { FrameBook } from './steel';

export const GLAIVE_LOOK = 'rime_glaive';
export const GLAIVE_PART = 'fx-glaive';
export const GLAIVE_PART_SETTING = 'w_glaive_radius_L';
export const GLAIVE_FRAME = `${GLAIVE_PART}/flight`;
export const GLAIVE_CUT = { ownRad: 0, tip: [0, 0] as readonly [number, number], pale: 0, cyan: 0 } as const;
export const GLAIVE = { low: 0, turnsASecond: 0, easeL: 0, shadowDiscs: 1, dashEvery: 1, dashOn: 0, traceTicks: 1, traceL: 0, traceCore: 0, edgePx: 0, chipEvery: 1, chipTicks: 1, chipL: 0 } as const;
export function glaiveStepL(): number { return 0; }
export function rimeGlaive(_book: FrameBook, _partRadiusL: number, _ticksASecond: number, _stepL: number): WorldPainter {
  return (): void => {};
}
