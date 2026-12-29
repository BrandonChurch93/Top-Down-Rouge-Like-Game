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
import { RIDE_OUT } from './binders/loadout';
import { CLOSE, RESUME as PANEL_RESUME } from './binders/resume_panel';
import { MAIN_MENU, RESUME, RIDE } from './binders/title';
import { controlId, grooveHigh, LINE_HEIGHT, quietSize, SLIDER_FILL, SLIDER_TRACK } from './compose';
import { buttonWait, loadoutWait } from './loadout-wait';
import { pctOf, WAIT_WORDS } from './wait-progress';
import { designBox } from './window-rule';
import { hasWords } from './words';

export { pctOf, WAIT_WORDS };

// THE WAIT HAS A WAY BACK (the lead's ruling of Dec 6, 2026, 7:23 AM MT, on the floor reader's finding: "In the
// wait the Title is frozen, RIDE a shade darker, one thin bar, no word, no number, and NO press does anything
// ... RULED: the wait carries a word and a way back ... Escape or the back control returning to the Title with
// the load going on behind"). The keys' and the controller's way is the one route of the menus (src/app/core.ts
// `act`, BACK). For a finger and a mouse the screen laid shows the way: `takenView` lays the kit's Back arrow,
// as every menu holds it, where the screen's cog stands (the cog takes no press in the wait).
// PICK (the ruling names "the back control"; the Title holds none, and the plan draws no screen of a wait): the
// arrow stands in the cog's own box, by the cog's own part, with the menus' own icon: no new form, no new
// place, no number. A screen with no cog shows no arrow, and the keys' way stands alone. To undo: `wayBack`.

/** Files asked of the net and how many of them have come. */
export interface Tally { asked: number; come: number }

/** The kit's state of a control held down (src/data/ui/styles.json `states.pressed`). */
export const PRESSED = 'pressed';
/** The bar's name in the screen laid. */
export const TAKEN_BAR = 'press taken bar';
/** The way back's name in the screen laid, as every menu's file names its arrow; its control is the name's own (`controlId`): the menus' way back. */
export const TAKEN_BACK = 'Back';
/** The kit's icons of the cog and of the way back, as the carried files name them (the Title's Settings; every menu's Back). */
const COG = 'icon.gear';
const ARROW = 'icon.back';
/** The word's name in the screen laid, and the style it is set in (src/data/ui/styles.json `small`: the display face, light). */
export const TAKEN_WORD = 'press taken word';
const QUIET = 'small';

/**
 * Where the word of the wait stands, in the layout's own units; null where the file holds no such control.
 * PICKS (the ruling says "under the bar" and gives no measure; the key has no room of its own in the plan;
 * nothing is typed):
 * (a) one line, as wide as the control, its words in the middle;
 * (b) at the family's smallest size of the display face (`quietSize`), growing with the Text size, in a box
 *     one line high (the composer's own line height);
 * (c) one groove's height under the bar, as the bar stands under the control;
 * (d) WHERE THE FAMILY'S DESIGN BOX ENDS BEFORE THE LINE DOES (the upright phone: the bar's foot is the design
 *     box's own) the line stands over the control instead, one groove's height over its head.
 * To undo any of them: this one box.
 */
export function takenWordBox(file: LayoutFile, control: string): [number, number, number, number] | null {
  const bar = takenBox(file, control);
  if (bar === null) return null;
  const [x, barY, width, barHigh] = bar;
  const gap = grooveHigh(file.shape);
  const high = quietSize(file.shape) * file.text_scale * LINE_HEIGHT;
  const design = designBox(file.shape);
  const under = barY + barHigh + gap;
  if (under + high <= design.y + design.height) return [x, under, width, high];
  // The bar stands one groove under the control's foot (`takenBox`): the control's head is its own height and two grooves over the bar.
  const pressed = file.elements.find((el) => el.box !== undefined && controlId(el, 0) === control)!;
  return [x, pressed.box![1]! - gap - high, width, high];
}

/** The screen's cog laid as the way back: its box, its part and its size kept; null where the element is no cog. */
function wayBack(el: LayoutElement): LayoutElement | null {
  return el.role === 'iconbox' && el.icon === COG ? { ...el, name: TAKEN_BACK, icon: ARROW } : null;
}

/** Controls that can wait for a land before entering play. */
export const MARKED: readonly string[] = [RIDE, RESUME, RIDE_OUT, PANEL_RESUME];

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
 * groove with its gold fill as far as `share`, built as the Achievements' bars are; the word of the wait by the
 * bar where the text holds it (`takenWordBox`; `has`: the text's own answer, a test gives its own); the
 * screen's cog laid as the way back (`wayBack`). Null where the file holds no such control (the screen is then left as it stands).
 * The file given is not changed.
 */
export function takenView(file: LayoutFile, control: string, share: number, has: (key: string) => boolean = hasWords): LayoutFile | null {
  if (control === RIDE_OUT) return loadoutWait(file, share, has);
  if (control === PANEL_RESUME) {
    const wait = buttonWait(file, control, share, has);
    if (!wait) return null;
    // The live wait only listens for Back. Keep the panel's X in its own
    // hit box; the ordinary Close action returns with the original file.
    wait.elements = wait.elements.map(el => el.name === 'panel' && el.children ? {
      ...el, children: el.children.map(child => controlId(child, 0) === CLOSE ? { ...child, control: 'back' } : child),
    } : el);
    return wait;
  }
  const box = takenBox(file, control);
  if (box === null) return null;
  const wordBox = has(WAIT_WORDS) ? takenWordBox(file, control) : null;
  const word: LayoutElement[] = wordBox === null ? [] : [{ name: TAKEN_WORD, box: wordBox, text_key: WAIT_WORDS, vars: { pct: pctOf(share) }, style: QUIET, size: quietSize(file.shape), scales: true, align: 'center', valign: 'middle', lines: 1 }];
  const at = file.elements.findIndex((el) => el.box !== undefined && controlId(el, 0) === control);
  const bar: LayoutElement = {
    name: TAKEN_BAR, box, role: 'read', part: SLIDER_TRACK,
    children: [{ name: `${TAKEN_BAR} fill`, box: [0, 0, box[2], box[3]], part: SLIDER_FILL, well: true, amount: Math.max(0, Math.min(1, share)) }],
  };
  const elements = file.elements.map((el) => wayBack(el) ?? el);
  elements.splice(at, 1, { ...file.elements[at]!, state: PRESSED }, bar, ...word);
  // The last percent can be a decode or a layout, not necessarily a download.
  // Name the existing exit without turning it into a second hit target.
  const back = elements.find(el => el.name === TAKEN_BACK && el.icon === ARROW && !el.hidden);
  if (pctOf(share) === 99 && back?.box && has('menu.common.back')) {
    const [x, y, width, height] = back.box as [number, number, number, number];
    elements.push({
      name: 'press taken back label', role: 'read', text_key: 'menu.common.back',
      box: [x - 2 * width - grooveHigh(file.shape), y, 2 * width, height],
      style: QUIET, size: quietSize(file.shape), scales: true, align: 'right', valign: 'middle', lines: 1,
    });
  }
  // The returning title uses the space under Resume for Main Menu. Borrow it
  // for progress until Back brings the unmodified title back.
  return { ...file, elements: control === RESUME ? elements.filter(el => el.text_key !== MAIN_MENU) : elements };
}
