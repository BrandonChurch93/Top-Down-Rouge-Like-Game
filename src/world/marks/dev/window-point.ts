/**
 * THE POINT OF THE DEV PAGE'S WINDOW, and the size a status mark is drawn at in a still of it (MARKS 132).
 * The game hands the scene the device pixels to a point of its window by its own rule (src/app/game.ts:
 * scene.resize(win.width, win.height, win.deviceScale, ...); src/ui/window-rule.ts, referenceWindow: the
 * family whose reference window has the window's pixels, its `px_per_pt` of rules.json). The marks' dev
 * page handed none, so that a still of an iPad's or a phone's window was drawn at one pixel a point and
 * whatever reads its size in points (a status mark's floor, the scene's health mark) was drawn smaller
 * than on the device. Here the same rule is asked for the page's pixels: no table of this module.
 */
import { referenceWindow } from '../../../ui/window-rule';
import { statusMarkSizeL } from '../status';

/**
 * The device pixels to one point of a window of these pixels: the game's own for a window that is one of
 * the reference shapes (the judged windows of config/showcase.json are), and one pixel for any other (a
 * dev window of any size, as the page always drew it).
 */
export function pointOfWindow(width: number, height: number): number {
  try {
    const scale = referenceWindow('the marks\' dev page', { width, height }).deviceScale;
    return scale > 0 ? scale : 1;
  } catch {
    return 1;
  }
}

/**
 * The point the dev page hands its scene, by the word of its address (`window.location.search`): the
 * window's own (pointOfWindow) with no word; ONE pixel with the word `point=one`, hand-set, for a proof
 * alone: the page as it stood before MARKS 132, so that an older still can be set beside the same still at
 * the game's point (MARKS 135). Any other word of `point` is no word.
 */
export function pointAsked(search: string, width: number, height: number): number {
  return new URLSearchParams(search).get('point') === 'one' ? 1 : pointOfWindow(width, height);
}

/**
 * The size a status mark is drawn at in a still, in L: the module's own (statusMarkSizeL: the plan's size,
 * never under its floor on the screen), for a screen of `pxPerPt` device pixels a point that shows an L in
 * `pxPerL` device pixels. No pixel to an L (a list drawn for no screen): no floor.
 */
export function statusSizeOnScreenL(pxPerPt: number, pxPerL: number): number {
  return statusMarkSizeL({ pointL: pxPerPt > 0 && pxPerL > 0 ? pxPerPt / pxPerL : 0 });
}
