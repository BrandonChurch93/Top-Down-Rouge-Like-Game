// THE NAMES OF A HAND STEP DOWN THEIR LADDER TOGETHER (the keeper's row O2754). THE STAND-IN OF THE FAILING TEST:
// the door as tests/ui/binders/g2-hand-names.test.ts asks it, and nothing behind it. The cure is the commit after.
import type { LayoutElement, LayoutFile } from '../../layouts';

/** What a walk of the ladder came to: the size of the list the names were set by (null where nothing moved), and the names still over their room. */
export interface HandNames { size: number | null; over: LayoutElement[] }

/** The sizes a card's name may wear on a shape. */
export function nameSizes(_shape: string): readonly number[] {
  return [];
}

/** The walk. */
export function handNames(_elements: LayoutElement[], _file: Pick<LayoutFile, 'shape' | 'text_scale'>, _sizes: readonly number[] = []): HandNames {
  return { size: null, over: [] };
}
