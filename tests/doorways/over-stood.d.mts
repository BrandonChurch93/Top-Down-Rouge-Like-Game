export interface OverFrame { t: number; laid: string | null; over: number; controls: number; ride: boolean }
export interface OverStood { frames: number; full: number; short: number; shortMs: number; fewest: number; waited: number; waitedMs: number; waitedWithControl: number; inHand: number; faults: string[] }
export function overStood(asked: { frames: readonly OverFrame[]; on: string; before: number; seen: number }): OverStood;
