export interface LevelRow { bytes: number; names: string[]; whole: number | null }
export interface HeaviestLevel { level: string; bytes: number; whole: number | null }
export const LEVELS: string;
export const COLUMNS: { readonly level: string; readonly bytes: string; readonly names: string; readonly whole: string };
export const LEVEL_LINE: string;
export function levelsOf(text: string): Map<string, LevelRow>;
export function heaviestLevels(levels: Map<string, LevelRow> | null | undefined, codes: readonly string[]): Map<string, HeaviestLevel>;
