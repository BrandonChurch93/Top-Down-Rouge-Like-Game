export interface PackModules { packs: 'on' | 'off'; files: string[]; read: string[]; inOutput: string[] }
export const SEAM: string;
export const PROOF_ENTRY: string;
export const PROOF_PAGE: string;
export const PROOF_PAGE_OUT: string;
export const MODULES_FILE: string;
export function checkedLists(lists?: { name: string; list: unknown }[]): number;
export function buildPacks(ask: { packs: 'on' | 'off'; out: string; quiet?: boolean }): Promise<{ out: string; modules: PackModules }>;
