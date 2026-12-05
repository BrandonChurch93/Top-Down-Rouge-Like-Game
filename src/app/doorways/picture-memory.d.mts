export interface PlanLine { line: number; sideMax: number; dangerMb: number; dangerBytes: number }
export interface PictureRow { group: string; file: string; width: number | null; height: number | null; bytes: number | null; hold?: string | null; kept?: number }
export interface PageRow { windows: Record<string, { shown: number; ride: number }>; shown: { window: string; bytes: number }; ride: { window: string; bytes: number } }
export interface PictureMeasure { plan: PlanLine; rows: PictureRow[]; groups: { group: string; files: number; bytes: number }[]; keptBytes: number; page: PageRow | null; pageBytes: number; peakBytes: number; peakWith: string | null; peakLand: string | null; peakWords: string; faults: string[]; forecasts?: import('./picture-forecast.mjs').LandForecast[] }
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
export function pageRecordText(windows: Record<string, { shown: number; ride: number }>): string;
export const CHANNELS: string[];
export const PICTURE_ENDINGS: string[];
export const TALLY_SCRIPT: string;
export function planLine(text?: string): PlanLine;
export function landCodes(): string[];
export function pictureSize(bytes: Uint8Array): { width: number; height: number } | null;
export function pictureFiles(dir: string): string[];
export function groupOf(path: string, codes: string[], hold?: string | null): string;
export function holdsOf(dir: string, read?: (path: string) => Uint8Array): Map<string, string>;
export function measure(ask?: { dir?: string; plan?: PlanLine; codes?: string[]; read?: (path: string) => Uint8Array; holds?: Map<string, string>; forecasts?: import('./picture-forecast.mjs').LandForecast[]; page?: PageRow | null }): PictureMeasure;
export function sum(rows: PictureRow[], plan?: PlanLine, codes?: string[], page?: PageRow | null): PictureMeasure;
export function mb(bytes: number): string;
export const PAGE_GRAIN_BYTES: number;
export function ledgerText(m: PictureMeasure): string;
