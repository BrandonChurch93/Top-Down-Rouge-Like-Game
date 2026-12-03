export interface Listed { key: string; names: string[]; words: string; beside: string[]; namedByThePlan: boolean }
export interface Found { strings: number; listed: Listed[] }
export type AppState = 'plan' | 'proposal' | 'not shown' | 'with its device' | 'open';
export interface AppWording { showcase: string; names: string[]; app: string | null; state: AppState; device?: string; from: string | null }
export interface AppWordings { _note: string; strings: Record<string, AppWording> }
export const WORDS: Record<string, string[]>;
export const NAMED_BY_THE_PLAN: string[];
export const BESIDE: string;
export function touchWordings(text?: unknown): Found;
export function storeRows(): { line: number; where: string; showcase: string; store: string }[];
export function appWordings(found?: Found): AppWordings;
export function besideText(made?: AppWordings): string;
export function plainWords(words: string): string;
