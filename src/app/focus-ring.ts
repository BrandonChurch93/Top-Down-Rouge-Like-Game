// The ring of the keys' and the controller's focus: where it stands round the control in focus.
import styles from '../data/ui/styles.json';
import type { Rect } from '../ui/window-rule';

export interface Ring { rect: Rect; width: number }

/** The rectangle and the line's width the painter is given for a control drawn at `drawn` (the red rev: as the page gave them until now). */
export function ringAt(drawn: Rect, _pxPerUnit: number): Ring {
  return { rect: drawn, width: styles.focus_ring.gold_w };
}
