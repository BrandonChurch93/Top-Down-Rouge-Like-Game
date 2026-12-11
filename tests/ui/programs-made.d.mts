/** One program the page asked the card to link, as the recorder kept it. */
export interface Made {
  step: number;
  ended: boolean;
  screen: string | null;
  texts: string[];
  links: number;
}
/** One texture the card was sent, as the recorder kept it. */
export interface Sent {
  step: number;
  ended: boolean;
  screen: string | null;
  showing: number;
  kind: string;
  from: string;
  width: number;
  height: number;
  bytes: number;
  level: number;
}
/** One file the page asked of the net, as the recorder kept it. */
export interface Asked {
  step: number;
  ended: boolean;
  screen: string | null;
  name: string;
  how: string;
  bytes: number;
}
/** The words of one showing of a screen. */
export interface Shown {
  screen: string | null;
  showing: number;
  from: number;
  to: number;
  sends: number;
  bytes: number;
}
/** One thing the card did for the first time, or built, as the recorder kept it. */
export interface First {
  step: number;
  ended: boolean;
  screen: string | null;
  kind: string;
  what: string;
}
/** What the recorder keeps on the page: the lists, and what the rider last told it. */
export interface Seen {
  list: Made[];
  sends: Sent[];
  asks: Asked[];
  firsts: First[];
  step: number;
  ended: boolean;
  screen: string | null;
  showing: number;
  look: () => void;
}
export interface Judged {
  before: Made[];
  inside: Made[];
  after: Made[];
  blind: boolean;
}
export const KEEP: string;
export const FIRST_STEP: number;
export const TAIL_LETTERS: number;
export function tailOf(text: string): string;
export function recorder(scope: Record<string, unknown>, keep: string): void;
export function judge(list: readonly Made[]): Judged;
export function wordsOf(texts: readonly string[]): string[];
export function newWords(list: readonly Made[], index: number): string[];
export function lineOf(list: readonly Made[], index: number): string;
export function smallOf(win: { width: number; height: number }, side: number): { width: number; height: number };
export const SMALL_SIDE: number;
export function leastOf(win: { width: number; height: number }, side: number, named: (copy: { width: number; height: number }) => boolean | Promise<boolean>): Promise<{ width: number; height: number } | null>;
export const FILE: string;
export const WORDS: string;
export const BYTES: string;
export const EMPTY: string;
export const DOT_BYTES: number;
export const MEGABYTE: number;
export function sortOf<T extends { step: number; ended: boolean }>(rows: readonly T[]): { before: T[]; inside: T[]; after: T[] };
export const TEST: string;
export const ASK: string;
export const STORE: string;
export const FRAME: string;
export function lineOfFirst(row: First): string;
export function lineOfAsks(rows: readonly First[]): string;
export function judgeFirsts(rows: readonly First[]): { before: First[]; faults: First[]; built: First[]; after: First[]; blind: boolean };
export const ASSETS_DIR: string;
export function packOfLevel(level: string): string;
export function aheadFiles(pack: string, sheets: readonly { file: string; group?: string }[], own: readonly string[] | null, next: readonly string[] | null): string[];
export function aheadOf<T extends { name: string }>(rows: readonly T[], allowed: readonly string[]): { ahead: T[]; faults: T[] };
export function megabytes(bytes: number): string;
export function lineOfSend(row: Sent): string;
export function lineOfAsk(row: Asked): string;
export function wordsShown(sends: readonly Sent[]): Shown[];
export function lineOfShowing(shown: Shown): string;
/** One line of the page's console, as the command kept it. */
export interface Said {
  type: string;
  text: string;
  when: string;
  /** The head of the console's group it was said in, where it was said in one. */
  under?: string;
}
export const SAID_LETTERS: number;
export function said<T extends Said>(rows: readonly T[]): T[];
export function lineOfSaid(row: Said): string;
/** One driven picture of the ride: the step it was drawn after, the time it took, the screen that stood. */
export interface Timed {
  step: number;
  ms: number;
  screen: string;
}
/** A screen's pictures, told. */
export interface ScreenTimes {
  screen: string;
  pictures: number;
  median: number;
  longest: { ms: number; step: number };
  around: number;
}
export const AROUND: number;
export function middle(list: readonly number[]): number;
export function aroundOf(times: readonly Timed[], at: number): number[];
export function timesByScreen(times: readonly Timed[]): ScreenTimes[];
export function timeAt(times: readonly Timed[], step: number): (Timed & { around: number }) | null;
export function lineOfTimes(row: ScreenTimes): string;
export function lineOfTimeAt(row: Timed & { around: number }): string;
export function driverNote(row: { text: string }): boolean;
export function softwareCard(name: string | null): boolean;
