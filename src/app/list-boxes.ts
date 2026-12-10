// THE LISTS OF THE SCREEN LAID AND THEIR BOXES, for the page's door `lists()` (src/app/game.ts). The lead's
// order O2251, asked by the capture's builder: his hand turns the wheel over the list and not at the window's
// middle, so the page names where each list stands. A list here is a window of the screen that moves under a
// wheel or a drag (src/ui/compose.ts `Scroll`: a list longer than its box, LEAD-RULINGS.md LR363, LR377; a map
// cut at windows on the phones, game-plan/SCREENS-menus.md l.517). The door changes nothing and works out no
// place of its own: every figure is the composing's.
import type { Composed } from '../ui/compose';

/**
 * One list: its name in the composing, its box in the canvas's pixels (as `controls()` gives a control's),
 * how far it can move (`over`, 0 where its rows are whole in the box) and how far it has (`at`), the way it
 * moves (`y` up and down, `x` sideways) and, where it moves as one with another window, that window's name.
 */
export interface ListBox { name: string; x: number; y: number; width: number; height: number; over: number; at: number; axis: 'x' | 'y'; lead?: string }

/** The lists of a composing, in its order; none where nothing is composed. RED: the maker is not written yet; it names none. */
export function listBoxes(composed: Composed | null): ListBox[] {
  return composed === null ? [] : [];
}
