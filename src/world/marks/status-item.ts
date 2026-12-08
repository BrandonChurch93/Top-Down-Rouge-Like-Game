// THE PAINTER OF THE ROW OF STATUS MARKS OVER A FOE: the names alone (MARKS 165, red first).
import type { WorldPainter, WorldSink } from '../../contracts/world';

export const STATUS_ITEM = { between: '', whole: [] as readonly string[], faint: 0 } as const;
export const STATUS_ITEM_LOOKS: readonly string[] = [];
export function statusItemWords(_look: string): string[] { return ['']; }
export function statusItemSizeL(_sink: Pick<WorldSink, 'pointL'>, _form: string): number { return 0; }
export const statusItem: WorldPainter = () => {};
