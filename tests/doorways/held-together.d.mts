export interface HeldFrame { t: number; laid: string | null; menus: number; land: number }
export function ownSizes(rows: readonly { group: string; size: string }[], mine: (group: string) => boolean): string[];
export function heldTogether<F extends HeldFrame>(frames: readonly F[]): F[];
export function ofLands(codes: readonly string[]): (group: string) => boolean;
