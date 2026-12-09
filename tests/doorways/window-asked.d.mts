export const WINDOW_WORD: string;
export function windowsAsked<W>(argv: readonly string[], windows: readonly (readonly [string, W])[]): { windows: (readonly [string, W])[]; asked: string | null; fault: string | null };
