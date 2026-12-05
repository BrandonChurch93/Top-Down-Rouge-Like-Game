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
/** What the recorder keeps on the page: the lists, and what the rider last told it. */
export interface Seen {
  list: Made[];
  sends: Sent[];
  asks: Asked[];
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
export const FILE: string;
export const WORDS: string;
export const BYTES: string;
export const EMPTY: string;
export const DOT_BYTES: number;
export const MEGABYTE: number;
export function sortOf<T extends { step: number; ended: boolean }>(rows: readonly T[]): { before: T[]; inside: T[]; after: T[] };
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
