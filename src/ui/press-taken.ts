// THE PRESS WAS TAKEN: the mark of a press that starts a level, while the level's files come.
// The lead's ruling of Dec 5, 2026, 8:37 PM MT (ROW A, the first press of a new player: "after RIDE on the Title
// the Title stands unchanged while the lands files come, no mark that the press was taken"): "a mark that the
// press was taken, in the kits language, from the first frame after the press until the field stands (the
// pressed RIDE held down and a quiet line that fills as the files come, no new screen)"; and of 8:39 PM MT: "the
// pressed RIDE keeps the kits pressed state, and under it a thin bar of the kits existing bar part shows the
// share of files come; no new form, no new screen, no word the text plan does not hold (a bar alone and a
// marked ASK if it holds none)"; "the mark stands on the first frame after the press and never goes backward."
//
// This file says WHAT is laid and how far the bar stands; src/app/game.ts lays it and counts the files. Nothing is drawn here that the
// kit does not hold: the control's own part in the kit's state `pressed` (src/data/ui/styles.json `states`), and
// the kit's groove with its gold fill (kit_parts.json: "Plain rounded groove: the track for sliders and progress
// bars"; "gold (escape, progress, sliders)"), as the Achievements' bars are composed.
// ASK, MARKED (the ruling's own word): the text plan holds no word for this wait (src/data/text.json has no line
// of loading), so the bar stands alone.
import type { LayoutElement, LayoutFile } from './layouts';
import { RIDE } from './binders/title';
import { controlId, grooveHigh, SLIDER_FILL, SLIDER_TRACK } from './compose';

/** Files asked of the net and how many of them have come. */
export interface Tally { asked: number; come: number }

/** The kit's state of a control held down (src/data/ui/styles.json `states.pressed`). */
export const PRESSED = 'pressed';
/** The bar's name in the screen laid. */
export const TAKEN_BAR = 'press taken bar';

/**
 * The controls whose press is marked. PICK (the ruling names the Title's RIDE, "the first press of a new
 * player"; every other press that starts a level, the Loadout's and a results screen's, waits the same way and
 * is not named): the Title's RIDE alone, whose four windows were looked at. To undo: name more here; the bar
 * lies under the control, so each needs a look at what stands under it.
 */
export const MARKED: readonly string[] = [RIDE];

/** The share of the files come, of all the parts: none where nothing is asked. */
export function shareCome(parts: readonly Tally[]): number {
  const asked = parts.reduce((sum, p) => sum + Math.max(0, p.asked), 0);
  const come = parts.reduce((sum, p) => sum + Math.max(0, Math.min(p.asked, p.come)), 0);
  return asked > 0 ? come / asked : 0;
}

/** A press that is marked: the control, and how far its bar stands. */
export interface PressTaken {
  readonly control: string;
  /** The share the bar shows. */
  share(): number;
  /**
   * The files as they stand now; answers the share the bar shows, which NEVER GOES BACKWARD: a part named later
   * (the ride's own pictures are known when the ride begins, after its land) makes the whole larger, and the
   * bar then holds where it stood until the files come past it.
   */
  count(parts: readonly Tally[]): number;
}

export function pressTaken(control: string): PressTaken {
  let shown = 0;
  return {
    control,
    share: () => shown,
    count(parts) { shown = Math.max(shown, shareCome(parts)); return shown; },
  };
}

/**
 * Where the bar stands under a control of a screen, in the layout's own units; null where the file holds no such
 * control at its top with a box. One place for the mark here and for the page's own bar before the Title (the
 * boot mark of index.html stands in the same box, so both waits read as one: the lead's ruling of Dec 5, 2026,
 * 9:09 PM MT).
 * PICKS (the ruling says "under it a thin bar" and gives no measure; nothing is typed):
 * (a) the bar is as wide as the control and stands under its left edge;
 * (b) it is as high as the family's groove (src/data/ui/rules.json, the slider's groove: the height the kit's
 *     groove is drawn at in that family);
 * (c) it stands one groove's height under the control's foot.
 * To undo any of them: this one box.
 */
export function takenBox(file: LayoutFile, control: string): [number, number, number, number] | null {
  const pressed = file.elements.find((el) => el.box !== undefined && controlId(el, 0) === control);
  if (pressed === undefined) return null;
  const [x, y, width, height] = pressed.box as [number, number, number, number];
  const high = grooveHigh(file.shape);
  return [x, y + height + high, width, high];
}

/**
 * The screen with the mark laid: the control in the kit's state `pressed`, and under it (`takenBox`) the kit's
 * groove with its gold fill as far as `share`, built as the Achievements' bars are. Null where the file holds no
 * such control (the screen is then left as it stands). The file given is not changed.
 */
export function takenView(file: LayoutFile, control: string, share: number): LayoutFile | null {
  const box = takenBox(file, control);
  if (box === null) return null;
  const at = file.elements.findIndex((el) => el.box !== undefined && controlId(el, 0) === control);
  const bar: LayoutElement = {
    name: TAKEN_BAR, box, role: 'read', part: SLIDER_TRACK,
    children: [{ name: `${TAKEN_BAR} fill`, box: [0, 0, box[2], box[3]], part: SLIDER_FILL, well: true, amount: Math.max(0, Math.min(1, share)) }],
  };
  const elements = [...file.elements];
  elements.splice(at, 1, { ...file.elements[at]!, state: PRESSED }, bar);
  return { ...file, elements };
}
