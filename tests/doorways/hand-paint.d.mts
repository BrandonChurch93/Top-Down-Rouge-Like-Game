export type Kind = 'script' | 'canvas' | 'picture' | 'empty';
export interface Work { textures: number; laid: Record<Kind, number>; pixels: Record<Kind, number>; draws: number; measured: number; written: number }
export interface HandWindow { step: number; screen: string; moment: string | null; opened: Work; before: Work; after: Work }
export interface HandRow { what: string; tree: string; windows: Record<string, HandWindow> }
export interface Lines { readonly where: string; readonly scriptMost: number; readonly texturesMost: number; readonly writtenMost: number; readonly drawsTimes: number; readonly afterMost: number }
export interface Judged { count: string; got: number; most: number; over: boolean }
export const DRAWS: readonly string[];
export const LAYS: readonly string[];
export const WRITES: readonly string[];
export const KINDS: readonly Kind[];
export const DOOR: string;
export const ROW_FILE: string;
export const HAND: string;
export const WORK_SCRIPT: string;
export const LINES: Lines;
export const COUNTS: readonly string[];
export function noWork(): Work;
export function workBetween(before: Work, after: Work): Work;
export function judgeWindow(window: Pick<HandWindow, 'opened' | 'before' | 'after'>, lines?: Lines): Judged[];
export function over(row: Pick<HandRow, 'windows'>, count: string, lines?: Lines): string[];
export function rowFaults(row: unknown, names: readonly string[]): string[];
export function readRow(file?: string): HandRow | null;
export function rowText(row: HandRow): string;
