/** A group's sum: `bytes` is what the peak counts of it; a land counted by its heaviest level holds that `level` and its `whole` beside; a group with rows held by their page holds the `page` counted (the heaviest). */
export interface GroupSum { group: string; files: number; bytes: number; whole?: number; level?: string; page?: string }
/** A land counted by its heaviest level: the level, the bytes counted, the land's whole. */
export interface LandLevel { land: string; level: string; bytes: number; whole: number }
export interface PlanLine { line: number; sideMax: number; dangerMb: number; dangerBytes: number }
export interface PictureRow { group: string; file: string; width: number | null; height: number | null; bytes: number | null; hold?: string | null; kept?: number; window?: unknown; land?: unknown; screens?: unknown }
export interface BrowsersOwn { file: string; by: string }
export interface LeftOut { file: string; width: number | null; height: number | null; bytes: number | null; by: string }
export interface PageRow { windows: Record<string, { shown: number; ride: number }>; shown: { window: string; bytes: number }; ride: { window: string; bytes: number } }
export interface PlayedWindow { beside: number; at: string; canvas: { width: number; height: number } }
export interface PlayedRow { windows: Record<string, PlayedWindow>; heaviest: { window: string; bytes: number; at: string } | null }
/** The menus' played row of a window: its family, the most held in all with every moment shown, the moment of that count, the moments shown, the files made a picture of and those never made with their bytes. */
export interface MenusWindow { family: string | null; held: number; at: string; moments: number; made: string[]; never: Record<string, number> }
export interface MenusRow { windows: Record<string, MenusWindow> }
/** A window of the menus' played row as judged: its rows of the menus, those never made (by name), the bytes of them that count, and the bound (`bytes`). */
export interface MenusJudgedWindow { window: string; family: string | null; held: number; at: string; moments: number; files: number; never: { file: string; bytes: number }[]; neverBytes: number; bytes: number }
/** The pictures of one land alone: the land counted (the heaviest) and each named land's own rows. */
export interface LandsCounted { counted: string; of: { land: string; files: number; bytes: number }[] }
/** The paintings of one page alone (the keeper's row O3483, kt110 (4)): the page counted in each group of `PAGED` (the heaviest; null where the group has no such row) and each named page's own rows. */
export interface PagesCounted { counted: Record<string, string | null>; of: { page: string; files: number; bytes: number }[] }
/** The pictures of one window alone: the window counted (the heaviest) and each named window's own rows and peak. */
export interface WindowsCounted { counted: string; of: { window: string; files: number; bytes: number; peakBytes: number }[] }
export interface PictureMeasure { plan: PlanLine; rows: PictureRow[]; groups: GroupSum[]; keptBytes: number; page: PageRow | null; pageBytes: number; peakBytes: number; peakWith: string | null; peakLand: string | null; peakWords: string; menusBytes: number; menusPageBytes: number; menusWords: string; windows?: WindowsCounted | null; lands?: LandsCounted | null; pages?: PagesCounted | null; menus?: MenusRow | null; families?: string[] | null; codes?: string[]; levels?: LandLevel[] | null; faults: string[]; leftOut?: LeftOut[]; forecasts?: import('./picture-forecast.mjs').LandForecast[]; played?: PlayedRow | null }
export const LEDGER: string;
export const SHIPS: string;
export const PLAN: string;
export const BASE: string;
export const MENUS: string;
export const RUN: string;
export const OVER: string;
export const ASKED: string;
export const KEPT: string[];
export const HOLD_FIELD: string;
export const HOLDS: string[];
export const PACK_FILE: string;
export const PAGE_RECORD: string;
export const PAGE_STATES: string[];
export function pageRow(record: unknown): PageRow;
export function readPageRow(file?: string): PageRow | null;
export function pageRecordText(windows: Record<string, { shown: number; ride: number }>, played?: Record<string, PlayedWindow> | null, menus?: Record<string, MenusWindow> | null): string;
export const MENUS_ROW: 'menus';
export const MENUS_STATE: 'held';
export const NEVER_MADE: string;
export function menusRow(record: unknown): MenusRow | null;
export function readMenusRow(file?: string): MenusRow | null;
export function menusOfWindow(rows: PictureRow[], family: string | null, families?: string[] | null): PictureRow[];
export function menusJudged(m: { rows: PictureRow[]; menus?: MenusRow | null; families?: string[] | null; codes?: string[] }, families?: string[] | null, codes?: string[]): { windows: MenusJudgedWindow[]; heaviest: { window: string; bytes: number } | null; tripBytes: number; faults: string[] };
export const LAND_FIELD: string;
export const OTHER_LAND: string;
export const LAND_WHY: string;
export function landsOf(dir: string, read?: (path: string) => Uint8Array): Map<string, unknown>;
export const SCREENS_FIELD: string;
export const OTHER_PAGE: string;
export const PAGED: string[];
export const SCREENS_WHY: string;
export function screensOf(dir: string, read?: (path: string) => Uint8Array): Map<string, unknown>;
export const PLAYED: 'played';
export const PLAYED_STATE: 'beside';
export const TRIPWIRE: { readonly window: string; readonly mb: number; readonly bytes: number };
export function playedRow(record: unknown): PlayedRow | null;
export function readPlayedRow(file?: string): PlayedRow | null;
export function playedJudged(m: { groups: GroupSum[]; played?: PlayedRow | null }, codes?: string[]): { window: string; of: PlayedWindow | null; land: GroupSum | null; bytes: number | null; tripBytes: number; faults: string[] };
export const CHANNELS: string[];
export const PICTURE_ENDINGS: string[];
export const TALLY_SCRIPT: string;
export const CLOCK_DOOR: string;
export function planLine(text?: string): PlanLine;
export function landCodes(): string[];
export function pictureSize(bytes: Uint8Array): { width: number; height: number } | null;
export function pictureFiles(dir: string): string[];
export function groupOf(path: string, codes: string[], hold?: string | null): string;
export function holdsOf(dir: string, read?: (path: string) => Uint8Array): Map<string, string>;
export function measure(ask?: { dir?: string; plan?: PlanLine; codes?: string[]; read?: (path: string) => Uint8Array; holds?: Map<string, string>; windows?: Map<string, unknown>; lands?: Map<string, unknown>; screens?: Map<string, unknown>; families?: string[] | null; forecasts?: import('./picture-forecast.mjs').LandForecast[]; page?: PageRow | null; played?: PlayedRow | null; menus?: MenusRow | null; own?: BrowsersOwn[]; levels?: Map<string, import('./level-table.mjs').HeaviestLevel> | null }): PictureMeasure & { leftOut: LeftOut[] };
export function sum(rows: PictureRow[], plan?: PlanLine, codes?: string[], page?: PageRow | null, families?: string[] | null, levels?: Map<string, import('./level-table.mjs').HeaviestLevel> | null): PictureMeasure;
export function treeLevels(codes?: string[]): Map<string, import('./level-table.mjs').HeaviestLevel> | null;
export const WINDOW_FIELD: string;
export const RULES: string;
export const OTHER_WINDOW: string;
export const WINDOW_WHY: string;
export function familiesOf(): string[];
export function windowsOf(dir: string, read?: (path: string) => Uint8Array): Map<string, unknown>;
export function mb(bytes: number): string;
export const PAGE_GRAIN_BYTES: number;
export function ledgerText(m: PictureMeasure): string;
export const LEFT_OUT: string;
export const LEFT_OUT_WHY: string;
export const PAGE: string;
export const HEAD_OWN: string[];
export function browsersOwn(ask?: { root?: string; page?: string; manifestOf?: (href: string) => string | null }): BrowsersOwn[];
