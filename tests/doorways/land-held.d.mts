export interface HeldOfFiles { files: number; told: number; textures: number; bytes: number }
export function heldOfFiles(snap: { held: Record<string, number> }, files: readonly { file: string; size: string; bytes: number }[], rows: readonly { file: string; size: string; bytes: number }[], asked?: readonly string[] | null): HeldOfFiles;
export function toldSizes(files: readonly { file: string; size: string; bytes: number }[], rows: readonly { file: string; size: string; bytes: number }[], asked?: readonly string[] | null): Map<string, number>;
