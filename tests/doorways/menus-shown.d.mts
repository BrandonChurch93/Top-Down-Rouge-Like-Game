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
export const LIBRARY_DOOR: string;
export const FREEING_DOOR: string;
export const FREEING_SCRIPT: string;
/** The telling of the library's freeing on a page: the renderers taken at its door, and how many stand off. */
export interface FreeingTold { renderers: number; off: number }
export function freeingStopped(of: { stopped: FreeingTold | null; ended: FreeingTold | null }): { ok: boolean; why: string };
export function sameReading(now: { held: number; at: string }, says: { held: number; at: string }): { same: boolean; apart: number };
export function menusMade(of: { rows: readonly ShownRow[]; asked: Iterable<string>; laid: Record<string, number> }): { made: string[]; never: NeverMade[] };
export function mostHeld(counts: readonly MomentCount[]): { held: number; at: string; moments: number };
