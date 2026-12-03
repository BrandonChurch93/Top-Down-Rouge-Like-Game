// The two sizes of a number in the field, as the app hands them to the scene (the lead's ruling of Dec 2,
// 11:06 PM MT, on F's need): the scene cannot tell a computer from an iPad from its resize(), the app knows the
// window's family. The sizes are the data's (views.fieldNumberSizes, read from the type table of the composed
// design, research/round7/compose/dk/README.md l.48 `mark` and l.55 `hud`); none is typed here.
import { fieldNumberSize } from '../data/index';
import type { WindowLayout } from '../ui/window-rule';

/** The sizes of the field's numbers in points of the screen: the scene multiplies them by its pxPerPt. */
export interface FieldNumbersPt { big: number; plain: number }

/**
 * The type table gives a size in the design's unit of the family (pt; px on the computer), and neither grows
 * with Text size. PICK (research/round7/compose/dk/README.md l.48, l.55: the table gives a size a family and
 * says nothing of a window that is not the family's reference window): the size goes with the window's scale as
 * the interface's own type of the same role does (LR515 (c) and (d): one design unit is `scale` points of the
 * screen), so a number in the field and the HUD's text of its role are one size in every window.
 */
export function fieldNumbersPt(lay: Pick<WindowLayout, 'family' | 'scale'>): FieldNumbersPt {
  return { big: fieldNumberSize('big', lay.family) * lay.scale, plain: fieldNumberSize('plain', lay.family) * lay.scale };
}
