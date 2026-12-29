// Eligibility, not ownership. Keep the physical reference distinct from the
// uncropped carrier even where the device's own margin hides an extra inset.
import type { Core } from '../app/core';
import { designBox, layoutWindow, referenceInsets, referenceSize, type WindowLayout } from './window-rule';

// The touch rule fits the whole design block before rounding its origin.
// Never borrow a previous orientation's carrier while a resize is pending.
export function sidewaysCarrier(c: Core) {
  const lay = c.layout(), win = c.window();
  if (!win.touch || lay.family !== 'sideways_phone' || c.windowPending()
      || !(lay.pxPerUnit > 0) || lay.widthPx !== win.width || lay.heightPx !== win.height) return false;
  const rule = layoutWindow(win);
  return rule.family === lay.family && rule.pxPerUnit === lay.pxPerUnit && rule.scale === lay.scale
    && (['x', 'y', 'width', 'height'] as const).every(k => rule.safe[k] === lay.safe[k] && rule.block[k] === lay.block[k])
    && (['top', 'right', 'bottom', 'left'] as const).every(k => rule.insetsPx[k] === lay.insetsPx[k]);
}

export function referenceGrid(lay: WindowLayout) {
  const family = 'sideways_phone', ref = referenceSize(family), k = ref.pxPerPt;
  const sides = referenceInsets(family), box = designBox(family);
  return lay.family === family && lay.scale === 1 && lay.pxPerUnit === k
    && lay.widthPx === ref.width * k && lay.heightPx === ref.height * k
    && (['top', 'right', 'bottom', 'left'] as const).every(s => lay.insetsPx[s] === sides[s] * k)
    && (['x', 'y', 'width', 'height'] as const).every(s =>
      lay.safe[s] === box[s] * k && lay.block[s] === lay.safe[s]);
}

export function referenceEarn(c: Core) {
  const win = c.window(), lay = c.layout(), state = c.state(), hand = state?.run.overlay;
  const sides = referenceInsets('sideways_phone'), ui = c.ui();
  return !!state && hand?.kind === 'hand' && (hand.handNo === 1 || hand.handNo === 2)
    && hand.op === 1 && hand.level === hand.handNo + 1 && state.xp.level === hand.level
    && state.xp.handsShown === hand.handNo && !state.xp.handQueue.length
    && state.meta.capRow.name === 'phone' && state.meta.start.firstRun && !state.meta.start.modelWay
    && !c.fixed() && !c.review && ui.lesson?.device === 'touch' && ui.toolKeys === undefined
    && !ui.handFocus && !ui.handLessonBefore && ui.handMode === 'pick'
    && win.touch && (win.name === null || win.name === 'phoneSideways')
    && win.width === lay.widthPx && win.height === lay.heightPx && win.deviceScale === lay.pxPerUnit
    && (['top', 'right', 'bottom', 'left'] as const).every(s => win.insets[s] === sides[s])
    && referenceGrid(lay);
}
