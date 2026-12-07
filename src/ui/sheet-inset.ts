// THE INSET OF THE KIT ABOUT THE WORDS OF A SHEET, AND THE INK OF A LINE (the lead's ruling of Dec 7, 2026,
// 3:22 AM MT on the sixth reader's table 28, row 3g: "the sheet is set as the card it explains: its lines in the
// middle side to side, the inset of the kit on all four sides, and the face hugs its words top to bottom (where
// the face is fixed, the block stands in the middle top to bottom)"). A reader measures INK: the capitals' top
// of the first line and the baseline of the last. A binder lays BOXES of lines, and a line's box is taller than
// its capitals; so the two measures a sheet needs are told here, in the layout's own units, for any binder
// that sets words in a frame of the kit. Reads no binder and nothing of src/app.
import rules from '../data/ui/rules.json';
import styles from '../data/ui/styles.json';
import ink from './face-ink.json';
import { COMMITTED, frameIn } from './kit-register';
import type { LayoutElement, LayoutFile } from './layouts';
import { LINE_HEIGHT } from './own-words';
import { baseUnder, capsOf } from './strip-words';
import { sizeAt } from './text-size';

const HALF = 2;
const RULES = rules as unknown as { label_inset_pt: number; shapes: Record<string, { scale: number } | undefined> };
const STYLES = (styles as unknown as { styles: Record<string, { weight: number } | undefined> }).styles;
const FACE = ink as unknown as { rise: number; fall: number };

/**
 * PICK (the ruling above names "the inset of the kit" and no figure; LEAD-RULINGS.md l.640, LR481 (1) and (3),
 * src/data/ui/rules.json `_tab_label_inset_note`: "at least S.pad_s ...: 8 pt"): from the edge of a frame's box
 * in to its words, the frame's band as it is drawn (src/ui/kit-register.ts `frameIn`: the painted face begins
 * where the band ends) and `S.pad_s` of clear face (the rules' `label_inset_pt` times the shape's `scale`, as
 * src/ui/binders/codex_bestiary.ts `padOf` reads it). A thing that is no frame of the kit: `S.pad_s` alone.
 */
export function kitInset(panel: Pick<LayoutElement, 'part' | 'slice_pt'>, file: Pick<LayoutFile, 'shape'>): number {
  const band = panel.part === undefined ? 0 : frameIn(COMMITTED, panel.part, panel.slice_pt)?.band ?? 0;
  return band + RULES.label_inset_pt * (RULES.shapes[file.shape]?.scale ?? 1);
}

/**
 * The air of an element's box over the capitals of its first line (`over`) and under the baseline of its last
 * (`under`), as the painter lays its lines (src/ui/paint.ts `lineBox`, `wordPlace`: the lines together at the
 * box's top, its foot, else its middle; the baseline under a line's top by `baseUnder`, the face's rise and fall
 * whole at the size in units). A thing that says nothing, or whose size or face is not known: none, its box is
 * its ink.
 */
export function inkAir(el: LayoutElement, file: Pick<LayoutFile, 'shape' | 'text_scale'>): { over: number; under: number } {
  const says = el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
  const weight = el.style === undefined ? undefined : STYLES[el.style]?.weight;
  if (!says || el.box === undefined || el.size === undefined || weight === undefined) return { over: 0, under: 0 };
  const size = sizeAt(el, file);
  const caps = capsOf(size, weight);
  if (caps === null) return { over: 0, under: 0 };
  const line = size * (el.line_height ?? LINE_HEIGHT);
  const lines = el.lines ?? 1;
  const tall = el.box[3]!;
  const air = tall - line * lines;
  const first = el.valign === 'top' ? 0 : el.valign === 'bottom' ? air : air / HALF;
  const base = first + baseUnder(line, { rise: Math.round(FACE.rise * size), fall: Math.round(FACE.fall * size), unit: 1 });
  return { over: base - caps, under: tall - (base + line * (lines - 1)) };
}
