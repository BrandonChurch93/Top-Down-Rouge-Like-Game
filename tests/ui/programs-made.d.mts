/** One program the page asked the card to link, as the recorder kept it. */
export interface Made {
  step: number;
  ended: boolean;
  screen: string | null;
  texts: string[];
  links: number;
}
/** What the recorder keeps on the page: the list, and what the rider last told it. */
export interface Seen {
  list: Made[];
  step: number;
  ended: boolean;
  screen: string | null;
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
