// THE NAME OF THE ENTRY SHOWN STANDS BY THE MIDDLE OF ITS BOX, FIXED AND BY THE ROAD ALIKE (G3, Dec 12, 2026; the
// kit's row (n), tests/world/kit/ui_kit.lay.test.ts; the first reader's row 44; the lead's word of Dec 6, 2026,
// 3:23 AM MT: "ROW 44: yes, the one-line name on the box's middle").
// The carried files of the Armoury cut the name's box for three lines and lay the word at its foot (`valign`), so a
// name of one line hung low beside the picture it names (MEASURED by the kit: its capitals 27 px under the box's
// middle on the computer, 39.5 on the iPad, 78.3 and 34 on the phones). The files stay the carry's; the word is
// taken off the foot, and the composer then sets a name of one line by its capitals on the middle of its box
// (src/ui/compose.ts, the mark `caps`).
// TWO DOORS, ONE RULE (the lead's order of Dec 9, 2026, 11:14 AM MT on the Codex's header, row O2130: "fixed and
// by the road alike"; src/ui/head-room.ts is its kin): the screen's binder calls `nameOnMiddle` on the copy it
// binds, and the composer's first pass calls `namesOnMiddle` on every file, because a screen opened from outside
// at a fixed moment is laid as its file carries it and no binder is called (src/ui/bound.ts). The kit's stills are
// drawn so: with the rule in the binder alone its row (n) read the name as low as before.
// PICK J96 (LR515; the lead's rule 24 (1)): a name of more lines than one stands by the middle too, so the middle
// of a name keeps one place as the player walks the tiles, whatever its length; a name that fills its three lines
// stands as it stood. To undo: leave `valign` as carried (take the screen out of `NAME_SCREENS`).
// Pure: no canvas, no state.
import type { LayoutElement } from './layouts';

/** The screens whose entry name is laid so, by the ids their files carry. */
export const NAME_SCREENS: ReadonlySet<string> = new Set(['codex_armoury']);
/** The pane that shows the chosen entry, and its name in it, as the files name them. */
const DETAIL = 'detail';
const NAME = 'entry name';

/** The name of the entry in a tree's detail is taken off the foot of its box. Changes `elements` in place, as a binder does. */
export function nameOnMiddle(elements: LayoutElement[]): void {
  const walk = (list: LayoutElement[], inside: boolean): void => {
    for (const el of list) {
      if (inside && el.name === NAME) delete el.valign;
      else if (el.children !== undefined) walk(el.children, inside || el.name === DETAIL);
    }
  };
  walk(elements, false);
}

/** A list with the names in a detail taken off the foot: the pieces on the way to a changed name are copies, every other is the one given; null where nothing changes. */
function lifted(list: readonly LayoutElement[], inside: boolean): LayoutElement[] | null {
  let out: LayoutElement[] | null = null;
  list.forEach((el, i) => {
    let now: LayoutElement | null = null;
    if (inside && el.name === NAME) {
      if (el.valign !== undefined) { now = { ...el }; delete now.valign; }
    } else if (el.children !== undefined) {
      const kids = lifted(el.children, inside || el.name === DETAIL);
      if (kids !== null) now = { ...el, children: kids };
    }
    if (now !== null) (out ??= [...list])[i] = now;
  });
  return out;
}

/**
 * THE SAME FOR A FILE NO BINDER LAYS: the composer's first pass. A file of one of `NAME_SCREENS` is told again with
 * the name of its detail off the foot of its box; the file given is not changed. Any other file, and a file whose
 * binder laid the name already, come back as they are.
 */
export function namesOnMiddle<F extends { screen_id: string; elements: LayoutElement[] }>(file: F): F {
  const elements = NAME_SCREENS.has(file.screen_id) ? lifted(file.elements, false) : null;
  return elements === null ? file : { ...file, elements };
}
