export type ShippedKind = 'picture' | 'sound' | 'font';
export interface Shipped { kind: ShippedKind; file: string }
export interface LedgerRead {
  pictures: { file: string; originals: { path: string; row: number | null }[] | null; code?: string[] }[];
  sounds: { file: string; row: number | null }[];
}
export const SHIPS_FROM: string[];
export const READER: string;
export const READER_CALL: string;
export const ENDINGS: Record<ShippedKind, string[]>;
export const LICENCE_NAME: RegExp;
export function shipped(root?: string): Shipped[];
export function licenceBeside(file: string, root?: string): boolean;
export function owed(files: Shipped[], read: LedgerRead | null, licence?: (file: string) => boolean): string[];
export function readLedger(files: Shipped[], root?: string): Promise<LedgerRead | null>;
