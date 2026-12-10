export interface Asking { path: string; t: number; bytes: number }
export interface KindsOf { lands: string[]; menus: (path: string) => boolean; menusName: string }
export function askedWhen<T extends { path: string; t: number }>(asks: T[], times: { pressed: number; stepFrom: number; ended: number }): { byPress: T[]; inWait: T[]; fromStep: T[]; afterEnd: T[]; again: number };
export function kindOf(path: string, of: KindsOf): string;
export function byKind<T extends { path: string; bytes: number }>(list: T[], of: KindsOf): Record<string, { files: number; bytes: number }>;
