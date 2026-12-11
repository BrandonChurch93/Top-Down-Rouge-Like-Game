/** A row of the ledger as the telling reads it. */
export interface ShownRow { file: string; bytes: number }
/** A row the showing never made a picture of, and why. */
export interface NeverMade { file: string; bytes: number; why: string }
/** The page's count read after a moment drawn. */
export interface MomentCount { at: string; peakBytes: number; liveBytes: number }
export const LAID_DOOR: string;
export const NOT_ASKED: string;
export const NOT_LAID: string;
export const LAID_SCRIPT: string;
export function menusMade(of: { rows: readonly ShownRow[]; asked: Iterable<string>; laid: Record<string, number> }): { made: string[]; never: NeverMade[] };
export function mostHeld(counts: readonly MomentCount[]): { held: number; at: string; moments: number };
