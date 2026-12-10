export interface LevelRow { bytes: number; names: string[]; whole: number | null }
export interface LandFile { file: string; bytes: number; [key: string]: unknown }
export const LEVELS: string;
export const GROUP_FIELD: string;
export const COLUMNS: { readonly level: string; readonly bytes: string; readonly names: string; readonly whole: string };
export function levelsOf(text: string): Map<string, LevelRow>;
export function levelFiles<T extends LandFile>(ask: { land: T[]; level: string | null; levels: Map<string, LevelRow> | null | undefined; groupOf: (file: string) => string | null | undefined }): { files: T[]; rest: T[]; whole: boolean; groups: string[]; tableBytes: number | null };
export interface ChangeRide { level: string; heldBytes: number; landBytes: number }
export interface ChangeSample { at: string; heldBytes: number; landBytes: number }
/** The land's own sheets read at every texture made through a change: the most, the least, and the picture or press the most was read after. */
export interface LandReading { landPeakBytes?: number | null; landLeastBytes?: number | null; landPeakAt?: string | null }
export function changeFaults(ask: { from: ChangeRide; to: ChangeRide; samples: readonly ChangeSample[]; peakBytes: number; grainBytes?: number } & LandReading): string[];
export interface ChangeTold { heavierBytes: number; besideBytes: number; besideAt: string; limitBytes: number; mostBytes: number; mostAt: string; betweenBytes: number }
export function changeTold(ask: { from: ChangeRide; to: ChangeRide; samples: readonly ChangeSample[]; peakBytes: number }): ChangeTold;
export function leaveFaults(ask: { from: ChangeRide; samples: readonly ChangeSample[]; peakBytes: number; grainBytes?: number } & LandReading): string[];
export function lordLevels(levels: Map<string, unknown> | null | undefined, land: string, isLord: (level: string) => boolean): string[];
