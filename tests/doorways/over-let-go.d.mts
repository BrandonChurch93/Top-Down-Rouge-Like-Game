export const YOUNG_SHARE: number;
export const SHORT_SHARE: number;
export const SEEN_SHARE: number;
export type Gone = Record<string, readonly (readonly [number | null, number])[]>;
export interface Back { young: { textures: number; bytes: number }; old: { textures: number; bytes: number } }
export interface OverLetGo { stood: number; first: number; end: number; back: number; told: number; untold: number; youngMs: number; ok: boolean; seen: boolean }
export function youngUnder(idleMs: number): number;
export function shortShowing(idleMs: number): number;
export function givenBack(gone: Gone, idleMs: number, own?: readonly string[]): Back;
export function overLetGo(given: { own: readonly string[]; stood: Record<string, number>; first: Record<string, number>; end: Record<string, number>; gone: Gone; idleMs: number }): OverLetGo;
export function clockScript(door: string): string;
