export interface PictureCost { step: number; calls: number; stepMs: number; drawMs: number; bodies: number }
export interface Spread { n: number; mean: number; median: number; p95: number; slowest: number; fastest: number }
export interface HundredCost {
  pictures: number; firstStep: number; lastStep: number;
  calls: { mean: number; median: number; least: number; most: number };
  frameMs: Spread; drawMs: Spread; stepMs: Spread;
  bodies: { least: number; most: number };
}
export const RULE: { readonly where: string; readonly window: string; readonly hundred: number; readonly tenth: number };
export const DRAW_CALLS: readonly string[];
export const COUNT_SCRIPT: string;
export function fullest<T extends { path: string; bodies: number; step: number; own?: boolean }>(rides: readonly T[], any?: boolean): T;
export function hundredFrom(step: number, steps: number, hundred?: number): number;
export function ridePictures(ask: { first: number; count: number; warm: number }): Promise<{ pictures: PictureCost[]; byName: Record<string, number>; fault: string | null }>;
export function costOf(pictures: readonly PictureCost[]): HundredCost;
export function middle(numbers: readonly number[]): number;
export function worse(today: { calls: number; frameMs: number }, cut: { calls: number; frameMs: number }, tenth?: number): string[];
