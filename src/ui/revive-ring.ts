// ROUND THE FALLEN RIDER STANDS A RED RING WITH FOUR POINTS, DRAWN BY CODE UNTIL ITS PAINTING LANDS (the
// keeper's row O2727; game-plan/SCREENS-run.md l.1129: "Round the fallen rider stands a red ring with four
// points, 3 L across on every shape: an outline, the ground inside it left as it is, not a filled disc (LR499;
// its painting is owed, and until it lands the ring is drawn by code)"; game-plan/LEAD-RULINGS.md l.658, LR499;
// the screens and app builder's brief of Dec 10, 2026, 10:47 AM MT: "an outline with four points, 3 L across in
// every window, the ground inside left as it is. The drawing is yours too: a file of your own beside
// revive-patch.ts, laid from the page").
//
// THE FAULT: the carried files of the prompt hold the ring as a stand-in INSIDE their stand-in of the field,
// and over a ride the composer leaves that stand-in out whole (./compose.ts `overScene`: a ground that bleeds
// and holds children). So over a ride no ring was drawn.
//
// PURE: the elements of the carried prompt, the rider's ground pivot, the view the camera shows, the window's
// layout and the two rows of the data in; the same elements out with the ring's parts laid among them. Nothing
// is read from the clock, nothing is kept, and what is given is not written on.
//
// WHICH LOOK: the carried ring, found by what it is and not by its name: inside a top element that bleeds and
// holds children (what the composer leaves out over a ride), a group whose children hold an outline (`shape`
// "ring" with a `stroke`). Its outlines are the ring's lines, the strongest of them (the most alpha of its
// stroke) THE LINE; its other children are its points. The colours, the lines' weights, the points' size and
// their turn are the carried file's: no colour and no length is typed here. A list with no such group comes
// back as it was given.
//
// HOW IT IS LAID: each part is a top element of its own that bleeds and holds no child, which the composer
// lays over a ride as it lays the prompt's other grounds: scaled to cover the window, centred (./compose.ts
// `compose`, "A ground fills the whole window: scaled to cover, centred (LR515 (e))"). The pivot's place in the
// window is the edge marks' rule (./edge-marker.ts `place`: "Ground to window: the view's rectangle fills the
// window"), as ./revive-patch.ts has it. The parts stand where the left-out stand-in stood in the list: over
// the ride, under the prompt's grounds and its panel, as the carried file orders them.
//
// HOW WIDE: THE LINE is `acrossL` wide and high on the ground the view shows (the data's
// `revive_prompt_ring_across_L`, given by the page: this file reads no data). The rest of the carried look
// goes with it by the one measure, the line's new width over its carried width: the soft line, the weights,
// the points.
// PICK (SCREENS-run.md l.1129 says "3 L across" and not where on a line of some weight the measure is taken):
// across is measured on the MIDDLE of the line, the box the outline is written on (the painter strokes an oval
// about its path, ./paint.ts `shape`). The carried files agree: READ, their line's box is 3 L wide at the view
// that shows the window itself (240 of the computer's 1920 where 80 show an L; 148 of the iPad's 1024). To undo:
// take the line's weight from `wide` and `high` in `reviveRing`.
// PICK (l.1129 says "with four points" and not where; the data's row gives how many): `points` of them stand
// with their middles ON the line at even turns round him, the first where the carried file's first point
// stands from the line's middle (READ: the top), each turned by its own turn round the ring more than the
// carried point's own turn, so that every one points away from him as the carried four do. With the data's 4
// this is the carried look. To undo: lay the carried points where the file has them, by the one measure.
// WHERE THE DATA HOLDS NO RING (the screens and app builder, Dec 10, 2026, 11:47 AM MT: "with no ring row in
// the data's answer nothing is laid and nothing throws"): `ringRows` asks the two rows by their names of a
// reader given to it (the page's, src/app/game.ts: this file reads no data) and answers null where the reader
// throws or a row is no measure (not a finite number, or the width not over nought, or the count under
// nought); `reviveRing` given null answers the elements as they were given.
// No number of the game is typed here.
import type { State } from '../sim/contract/index';
import { parsePaint } from './compose';
import type { LayoutElement } from './layouts';
import { referenceSize } from './window-rule';
import type { WindowLayout } from './window-rule';

/** The middle of a length: half of it. */
const HALF = 2;
/** A whole turn in degrees, as a layout writes an angle (./layouts.ts `rotate`): the page's unit. */
const WHOLE_TURN = 360;
/** The shape of an outline, as a layout writes it. */
const OUTLINE = 'ring';

/** The data's rows of the ring, by name: how wide its line is on the ground, in L, and how many points stand on it. */
export const RING_ACROSS = 'revive_prompt_ring_across_L';
export const RING_POINTS = 'revive_prompt_ring_points';
/** The two rows as the page read them. */
export interface RingRows { acrossL: number; points: number }

/** The ring's rows by a reader of the data; null where the reader throws or a row is no measure (WHERE THE DATA HOLDS NO RING, above). */
export function ringRows(read: (name: typeof RING_ACROSS | typeof RING_POINTS) => number): RingRows | null {
  let rows: RingRows;
  try {
    rows = { acrossL: read(RING_ACROSS), points: read(RING_POINTS) };
  } catch {
    return null;
  }
  return Number.isFinite(rows.acrossL) && rows.acrossL > 0 && Number.isFinite(rows.points) && rows.points >= 0 ? rows : null;
}

type Box = [number, number, number, number];
const middle = ([x, y, w, h]: Box): { x: number; y: number } => ({ x: x + w / HALF, y: y + h / HALF });

/** The carried look of the ring: its outlines, THE LINE among them, and the first of its points (null where the file holds none). */
interface Look { lines: LayoutElement[]; line: LayoutElement; point: LayoutElement | null }

const isOutline = (el: LayoutElement): boolean => el.shape === OUTLINE && el.stroke !== undefined && el.box !== undefined && el.hidden !== true;
const strength = (el: LayoutElement): number => (parsePaint(el.stroke!)?.alpha ?? 0) * (el.opacity ?? 1);

/** The first group under `el` whose children hold an outline; null where there is none. */
function lookIn(el: LayoutElement): Look | null {
  const kids = el.children ?? [];
  const lines = kids.filter(isOutline);
  if (lines.length > 0) {
    const line = lines.reduce((best, kid) => (strength(kid) > strength(best) ? kid : best));
    return { lines, line, point: kids.find((kid) => !isOutline(kid) && kid.box !== undefined && kid.hidden !== true) ?? null };
  }
  for (const kid of kids) {
    const found = lookIn(kid);
    if (found !== null) return found;
  }
  return null;
}

/** What the composer leaves out over a ride: a top element that bleeds, is no dim and holds children (./compose.ts `overScene`). */
const leftOut = (el: LayoutElement): boolean => el.bleed === true && el.dim === undefined && el.hidden !== true && el.children !== undefined;

/**
 * The elements of the FALLEN prompt with the red ring laid round the rider's ground pivot as the view shows it:
 * its line `rows.acrossL` wide on the ground shown, `rows.points` points on the line. `pivot` is the rules'
 * place of him on the ground (state.rider.pos), `view` the rectangle of ground the camera shows (state.view),
 * `lay` the window's layout, `rows` the data's two rows as `ringRows` read them: null lays nothing.
 */
export function reviveRing(elements: readonly LayoutElement[], pivot: { x: number; y: number }, view: State['view'], lay: WindowLayout, rows: RingRows | null): LayoutElement[] {
  if (rows === null) return [...elements];
  const { acrossL, points } = rows;
  const ref = referenceSize(lay.family);
  // A ground that bleeds: scaled to cover, centred (./compose.ts).
  const cover = Math.max(lay.widthPx / ref.width, lay.heightPx / ref.height);
  // Ground to window: the view's rectangle fills the window (./edge-marker.ts `place`); then into the units a
  // ground that bleeds is written in.
  const at = {
    x: (((pivot.x - (view.x - view.w / HALF)) / view.w) * lay.widthPx - (lay.widthPx - ref.width * cover) / HALF) / cover,
    y: (((pivot.y - (view.y - view.h / HALF)) / view.h) * lay.heightPx - (lay.heightPx - ref.height * cover) / HALF) / cover,
  };
  // The line's width and height on the ground shown, in the same units (HOW WIDE and its PICK, above).
  const wide = (acrossL * lay.widthPx) / view.w / cover;
  const high = (acrossL * lay.heightPx) / view.h / cover;
  return elements.flatMap((el) => {
    const look = leftOut(el) ? lookIn(el) : null;
    if (look === null) return [el];
    const [, , lineW, lineH] = look.line.box as Box;
    if (lineW <= 0 || lineH <= 0) return [el];
    const from = middle(look.line.box as Box);
    // The one measure of the carried look: the line's new width over its carried width (and so down).
    const by = { x: wide / lineW, y: high / lineH };
    const part = (carried: LayoutElement, mid: { x: number; y: number }, turn: number | undefined): LayoutElement => {
      const [, , w, h] = carried.box as Box;
      const { children: _none, ...own } = carried;
      return {
        ...own,
        box: [mid.x - (w * by.x) / HALF, mid.y - (h * by.y) / HALF, w * by.x, h * by.y],
        ...(carried.stroke_w !== undefined ? { stroke_w: carried.stroke_w * by.x } : {}),
        ...(turn !== undefined ? { rotate: turn } : {}),
        bleed: true,
      };
    };
    // The lines: each about the pivot as it stood about the line's middle.
    const laid = look.lines.map((line) => {
      const mid = middle(line.box as Box);
      return part(line, { x: at.x + (mid.x - from.x) * by.x, y: at.y + (mid.y - from.y) * by.y }, undefined);
    });
    // The points: on the line at even turns, from where the carried first one stands (the PICK above).
    if (look.point !== null && points > 0) {
      const first = middle(look.point.box as Box);
      const start = Math.atan2(first.y - from.y, first.x - from.x);
      for (let i = 0; i < points; i += 1) {
        const share = i / points;
        const turn = start + share * HALF * Math.PI;
        laid.push(part(look.point, { x: at.x + (Math.cos(turn) * wide) / HALF, y: at.y + (Math.sin(turn) * high) / HALF }, (look.point.rotate ?? 0) + share * WHOLE_TURN));
      }
    }
    return [el, ...laid];
  });
}
