export interface PlanLine { line: number; sideMax: number; dangerMb: number; dangerBytes: number }
export interface PictureRow { group: string; file: string; width: number | null; height: number | null; bytes: number | null }
export interface PictureMeasure { plan: PlanLine; rows: PictureRow[]; groups: { group: string; files: number; bytes: number }[]; peakBytes: number; peakLand: string | null; faults: string[] }
export const LEDGER: string;
export const SHIPS: string;
export const PLAN: string;
export const BASE: string;
export const CHANNELS: string[];
export const PICTURE_ENDINGS: string[];
export const TALLY_SCRIPT: string;
export function planLine(text?: string): PlanLine;
export function landCodes(): string[];
export function pictureSize(bytes: Uint8Array): { width: number; height: number } | null;
export function pictureFiles(dir: string): string[];
export function groupOf(path: string, codes: string[]): string;
export function measure(ask?: { dir?: string; plan?: PlanLine; codes?: string[]; read?: (path: string) => Uint8Array }): PictureMeasure;
export function sum(rows: PictureRow[], plan?: PlanLine, codes?: string[]): PictureMeasure;
export function mb(bytes: number): string;
export function ledgerText(m: PictureMeasure): string;
