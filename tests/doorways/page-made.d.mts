export interface PageCount { liveBytes: number; held: Record<string, number> }
export interface PageMade { bytes: number; textures: number; ofFiles: { bytes: number; textures: number } }
export interface PageRow { windows: Record<string, { shown: number; ride: number }> }
export interface OverTheRow { window: string; state: string; measured: number; row: number | null }
export const STATES: string[];
export function madeByThePage(snap: PageCount, rows: readonly { size: string; bytes: number }[]): PageMade;
export function heaviest(counts: readonly { window: string; bytes: number }[]): { window: string; bytes: number } | null;
export function overTheRow(measured: readonly ({ window: string } & Record<string, number | string>)[], row: { windows: Record<string, Record<string, unknown>> } | null, grain?: number, states?: readonly string[]): OverTheRow[];
