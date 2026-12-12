// The ring of the keys' and the controller's focus: where it stands round the control in focus.
// The lead's ruling of Dec 4, 2026, 7:34 PM MT: "the focus ring must part from the button's edge at the game
// size"; its yes of 7:40 PM MT: "the ring stands the kit's own focus_ring.offset from the control's edge,
// offset and width in the window's units and not raw pixels". Until then the page gave the painter the
// control's own rectangle and the style's width as raw pixels: a gap of half that width, the same three pixels
// in every window (a third of the style's width on the upright phone), which a gold button's own edge hides.
// The style's dark line between ring and control is the painter's to draw (src/ui/paint.ts, the helper 3's;
// asked of it by the lead): not here.
import styles from '../data/ui/styles.json';
import type { Rect } from '../ui/window-rule';

export interface Ring { rect: Rect; width: number }

const HALF = 2;

/**
 * The rectangle and the line's width the painter is given for a control drawn at `drawn`, in device pixels:
 * the line is the style's `gold_w` units wide and its inner edge stands the style's `offset` units outside
 * the control. READ in src/ui/paint.ts, Painter.show: the painter strokes a line `width` wide whose middle
 * runs `width` outside the rectangle it is given, so that rectangle is the control's grown by the offset less
 * half the line's width.
 */
export function ringAt(drawn: Rect, pxPerUnit: number): Ring {
  const width = styles.focus_ring.gold_w * pxPerUnit;
  const out = styles.focus_ring.offset * pxPerUnit - width / HALF;
  return { rect: { x: drawn.x - out, y: drawn.y - out, width: drawn.width + out + out, height: drawn.height + out + out }, width };
}

/**
 * The ring the page draws for the control in focus, or none: no control is in focus, or its list hides it.
 * A CONTROL OUT OF SIGHT HAS NO RING (the capture builder's finding of Dec 12, 2026, 4:25 PM MT, on the built
 * page: the focus on a land of the World Map that lay outside the map's window, and the ring's gold over the
 * panel beside the map). The focus stays on a control while a wheel, or a page by a key, moves its list
 * (game-plan/LEAD-RULINGS.md LR363: "a wheel or a drag after it moves the list freely"). A control its window
 * cuts is drawn as the part in sight (src/ui/compose.ts: `drawn` ends at the window's edge), so its ring stands
 * inside; one more than half out of sight (`unseen`) keeps its place under the window's edge, and a ring there
 * stood over whatever lies beside the list.
 * PICK (no line of the plan says what the ring does while the control in focus is out of sight): none is drawn
 * until the control is in sight again; the focus is not moved and not lost (an arrow brings the list back to
 * the focus). To undo: ask `on === undefined` alone.
 */
export function ringOn(on: { drawn: Rect; unseen: boolean } | undefined, pxPerUnit: number): Ring | null {
  return on === undefined || on.unseen ? null : ringAt(on.drawn, pxPerUnit);
}
