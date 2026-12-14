// THE KNIGHT DRAWN WHOLE OVER A MARK OF THE BOSS'S STATUS ROW (the keeper's rows O2148 and O3808 of work/OWED.md;
// the plan, game-plan/SCREENS-run.md l.993, of the boss's bar: "What it must never cover: Never covers the
// knight"; the lead's ruling, his sh3bs of Dec 13, 2026, 2:31 PM MT: "the row keeps its place; where a mark lies
// on the knights picture the knight is drawn whole over it, by his own outline, and the rest of the mark is
// drawn as before. Not moved, not thinned, no box cut round him"; his sh3bt of 2:38 PM MT: "the knights pictures
// a second time over the mark, and not the mark cut by his form").
// THE WAY, in three parts. The row's binder lays ONE element more after its last mark, which draws nothing and
// names a depth of the picture (src/ui/layouts.ts, `LayoutElement.depth`: "An element with a depth and nothing
// to draw is a mark: it lays nothing"). The page seats the scene's node of the knight's second picture at that
// depth (src/ui/paint.ts, `guest`), so it stands over every mark of the row and under whatever the screen lays
// after them. And before each drawing the page tells the scene the boxes of what the row draws
// (src/contracts/level-scene.ts, `setRiderOver`), so the second picture is cut to them and laid only where he
// stands under one.
// Pure: no page, no painter, nothing of the browser is read here, and no number of the game is typed.
import type { LayoutElement } from './layouts';
import { boxAt, ROOM_NAME } from './status-row';
import type { Row } from './status-row';
import { pinnedRect } from './window-rule';
import type { Family, Pin, WindowLayout } from './window-rule';

/** The name of the row's last element, which draws nothing, and the depth of the picture it names. */
export const OVER_NAME = 'boss status over';
export const OVER_DEPTH = 'boss status row: the knight over its marks';

/** A box of the window as the scene's door takes it: the canvas's device pixels, from the window's top left. */
export interface OverBox { x: number; y: number; w: number; h: number }
/** The part of a scene that takes the boxes its second picture of the knight is cut to. Absent on a scene that draws none. */
export interface TakesRiderOver { setRiderOver?(boxes: readonly OverBox[] | null): void }

/** The row's last element: the depth over its marks, in the room's own box, pinned as the row is. It draws nothing. */
export function overSeat(row: Row, lay: WindowLayout, pin: Pin): LayoutElement {
  return { name: OVER_NAME, depth: OVER_DEPTH, box: boxAt(lay, row.room, pin), pin };
}

/** Whether an element of the row draws: a mark has a part, a pip and a meter's bar and parts a fill; the room and the depth have neither. */
const draws = (el: LayoutElement): boolean => el.part !== undefined || el.fill !== undefined;

/**
 * The boxes of what a laid row draws, in the window's pixels: of the elements at the list's top level from the
 * row's room to its depth, each that draws (a mark, a pip's two rounds, a meter's bar and parts), where the
 * window's rule places it (src/ui/window-rule.ts `pinnedRect`, which the composer places a pinned part by).
 * None where the list holds no row with a mark (the binder lays the depth only then).
 */
export function overBoxes(elements: readonly LayoutElement[], lay: WindowLayout): OverBox[] {
  const from = elements.findIndex((el) => el.name === ROOM_NAME);
  const to = elements.findIndex((el) => el.name === OVER_NAME && el.depth === OVER_DEPTH);
  const out: OverBox[] = [];
  if (from < 0 || to < from) return out;
  for (const el of elements.slice(from, to)) {
    if (!draws(el) || el.box === undefined || el.pin === undefined) continue;
    const [x, y, width, height] = el.box as [number, number, number, number];
    const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
    out.push({ x: rect.x, y: rect.y, w: rect.width, h: rect.height });
  }
  return out;
}

/**
 * THE BOXES OF THE ROW'S MARKS, TOLD TO THE SCENE BEFORE EACH DRAWING, as the box of the run's clock is
 * (src/app/world.ts `tellCovered`). `laid`: the screen as the page last laid it, with the family it was laid for
 * (src/app/game.ts `laidNow`); `lay`: the window's layout. The boxes are taken back (null) where no screen is
 * laid, where the screen laid holds no row with a mark, and where it was laid for another family than the
 * window's (a phone turned: the page lays the screen again steps later). A scene without the door is told
 * nothing.
 * PICK (SCREENS-run.md l.993; the ruling says "where a mark lies on the knights picture"): EVERY BOX THE ROW
 * DRAWS, a mark's pips and meter with the mark, and not the room of five: where no mark shows nothing is drawn
 * a second time. To undo: hand the marks' own boxes alone.
 * PICK: TOLD AT EVERY PICTURE, as `tellCovered` is: the same word told again changes nothing in the scene.
 */
export function tellRiderOver(scene: TakesRiderOver, laid: { laid: { elements: readonly LayoutElement[] }; family: Family } | null, lay: WindowLayout): void {
  if (scene.setRiderOver === undefined) return;
  const boxes = laid === null || laid.family !== lay.family ? [] : overBoxes(laid.laid.elements, lay);
  scene.setRiderOver(boxes.length > 0 ? boxes : null);
}
