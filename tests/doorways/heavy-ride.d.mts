export interface RideCount { screen: string; at: string; step?: number; liveBytes: number; held: Record<string, number>; old?: { textures: number; bytes: number } }
export interface BesideCount { at: string; step: number | null; beside: number; land: number; held: number }
export interface BesideTheLand { highest: BesideCount; kinds: Record<string, BesideCount>; lacking: string[] }
export const HEAVY: string[];
export const RIDING: string;
export const DOORS: { readonly chest: string; readonly pause: string; readonly defeat: string; readonly settings: string; readonly tab: string; readonly back: string; readonly road: readonly (readonly [string, string])[]; readonly fall?: readonly string[]; readonly walk: { readonly type: string; readonly grid: number } };
export function heavyRide(ask: Record<string, unknown>): Promise<{ fault?: string; counts: RideCount[]; stepped: number; ms: number; tabs?: string[]; end?: string }>;
export function besideTheLand(counts: readonly RideCount[], land: readonly { file: string; size: string; bytes: number }[], rows: readonly { file: string; size: string; bytes: number }[], live: readonly string[]): BesideTheLand;
