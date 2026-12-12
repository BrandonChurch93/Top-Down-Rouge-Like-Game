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
 * Where the list carries a scroll bar (LEAD-RULINGS.md l.391, LR304) `bar` is its track and `thumb` the thumb
 * on it, as the composing lays them: the thumb is the kit's picture where the kit holds it (the look sample's
 * line settings.173), so a tool finds it here and not by a colour on the canvas.
 * `soft`, where a thing of the list is cut by its window and the kit names the length: the length of the list's
 * soft end in the canvas's pixels (src/ui/compose.ts `SoftEnds`; src/ui/paint.ts `endBands`). The painter's mask
 * of such a list reaches that far past an end that cuts nothing (a row's glow or shadow past its box stays
 * whole there), and no further: a tool that reads the canvas knows by it how far from the box a thing of the
 * list may be drawn (tests/app/page-check.mjs, the part `cut`).
 */
export interface ListBox {
  name: string; x: number; y: number; width: number; height: number; over: number; at: number; axis: 'x' | 'y'; lead?: string;
  bar?: Box; thumb?: Box; soft?: number;
}
/** A box in the canvas's pixels. */
export interface Box { x: number; y: number; width: number; height: number }

/**
 * The lists of a composing, in its order; none where nothing is composed. `softPt`: the kit's length of a soft
 * end in layout units (public/assets/ui/kit/register.json `list_fade.pt`), where the kit names one.
 */
export function listBoxes(composed: Composed | null, softPt?: number): ListBox[] {
  if (composed === null) return [];
  return composed.scrolls.map((sc) => {
    const ends = softPt === undefined ? undefined : composed.items.find((item) => item.ends !== undefined && sameBox(item.ends.rect, sc.rect))?.ends;
    return {
      name: sc.name, x: sc.rect.x, y: sc.rect.y, width: sc.rect.width, height: sc.rect.height,
      over: sc.over, at: sc.at, axis: sc.axis ?? 'y', ...(sc.lead === undefined ? {} : { lead: sc.lead }),
      ...(sc.bar === undefined ? {} : { bar: { ...sc.bar } }), ...(sc.thumb === undefined ? {} : { thumb: { ...sc.thumb } }),
      ...(ends === undefined || softPt === undefined ? {} : { soft: softPt * ends.unit }),
    };
  });
}

/** Two boxes are one box. */
function sameBox(a: Box, b: Box): boolean {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}
