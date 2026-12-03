// The size a word is drawn at under the Text size setting (RULINGS-G2 G2R-13 point 11, as rules.json
// `_text_grow_max_note` states it; the composer's size_at, research/round7/compose/dk/measure.py l.915):
// a word that grows gains its own share of the Text size, never more than `text_grow_max` of its shape.
// A layout file is composed for one Text size (its `text_scale`); its boxes are that size's already.
import rules from '../data/ui/rules.json';
import styles from '../data/ui/styles.json';
import type { LayoutElement, LayoutFile } from './layouts';

const scales = rules.text_scales as readonly number[];
const growMax = rules.text_grow_max as unknown as Record<string, readonly number[]>;
const rows = (styles as unknown as { styles: Record<string, { scales?: boolean } | undefined> }).styles;

/** Whether the word grows with the Text size: the element says, else its style; a label in capitals, a title and a numeral do not. */
export function growsWithText(el: Pick<LayoutElement, 'scales' | 'style'>): boolean {
  return el.scales ?? (el.style !== undefined ? rows[el.style]?.scales : undefined) ?? false;
}

/** The size of an element's words, in the layout's units, in a file composed for a Text size. `size` stands for the element's own where a binder has changed it. */
export function sizeAt(el: Pick<LayoutElement, 'scales' | 'style' | 'size'>, file: Pick<LayoutFile, 'shape' | 'text_scale'>, size: number = el.size ?? 0): number {
  const first = scales[0]!;
  const at = scales.indexOf(file.text_scale);
  if (file.text_scale === first || at < 0 || !growsWithText(el)) return size;
  const cap = growMax[file.shape]?.[at - 1];
  const gain = size * (file.text_scale - first);
  return size + (cap === undefined ? gain : Math.min(gain, cap));
}
