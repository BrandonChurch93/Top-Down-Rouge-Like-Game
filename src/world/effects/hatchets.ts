/** THE CINDER HATCHETS' HATCHET IN FLIGHT: the red tests' stub (tests/world/effects/hatchets.test.ts); nothing is laid yet. */
import type { WorldPainter } from '../../contracts/world';
import type { FrameBook } from './steel';

export const HATCHET_LOOK = 'cinder_hatchets';
export const HATCHET_PART = 'fx-hatchet';
export const HATCHET_PART_SETTING = 'w_hatchets_radius_L';
export const HATCHET_FRAME = `${HATCHET_PART}/flight`;
export const HATCHET_TONGUE = 'fx-fireball/ball';
export const HATCHET_CUT = { ownRad: 0, heel: [0, 0] as readonly [number, number] } as const;
export const HATCHETS = { low: 0, turnsASecond: 0, apart: 0, stands: 1, shadowDiscs: 1, easeL: 0, tongue: 0, sparks: 0, sparkEvery: 1, sparkShare: 0 } as const;
export function saddleOfTheRig(): readonly [number, number] { return [0, 0]; }
export function cinderHatchet(_book: FrameBook, _partRadiusL: number, _ticksASecond: number, _stepL: number): WorldPainter {
  return (): void => {};
}
