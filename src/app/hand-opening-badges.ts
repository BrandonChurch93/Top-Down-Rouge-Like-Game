// 037:4,11. The ordinary rising deal has its own HUD and lesson plates.
// Leave them and the input gate alone. Only the redundant rank word can
// change, after the stagger has placed the badge on this frame.
import { fitOpeningRims } from '../ui/binders/level_up';
import { densePickBlock } from '../ui/binders/g2/hand-pick-block';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { LiveLesson } from '../ui/run-moments';
import { referenceSize, type WindowLayout } from '../ui/window-rule';
import type { Core } from './core';

export function openingBadges(core: Core, source: LayoutFile, file: LayoutFile, layout: WindowLayout): LayoutFile {
  const state = core.state(), hand = state?.run.overlay, ui = core.ui(), frame = ui.handMoment;
  // An isolated return after item picks has the same rising rows. Count
  // the prior grants, not the current deal, whose choice is still ahead.
  if (!state || hand?.kind !== 'hand' || hand.handNo < 1 || hand.op !== 1 || hand.banishAsk !== null
      || hand.cards.length !== 3 || state.xp.handsShown !== hand.handNo || hand.level !== state.xp.level
      || state.xp.handQueue.length || state.stats.cards !== hand.handNo - 1
      || state.run.pause || state.run.end || state.run.frozen
      || core.fixed() || core.holding() || core.halted() || core.asking() || core.review !== null
      || core.refused() !== null || core.formRefused() !== null || ui.controllerLost || ui.lesson?.device !== 'keys'
      || ui.handMode !== 'pick' || ui.handFocus || ui.handDetail || ui.handOpen != null || ui.handLessonBefore
      || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || frame?.name !== 'entrance'
      || frame.before || frame.by !== null || frame.chosen !== null || frame.parts.swap !== null
      || frame.parts.flight !== null || frame.parts.slotLit || frame.parts.cards.length !== hand.cards.length
      || frame.parts.cards.some(c => c.fall !== 0 || c.pulse !== null)) return file;

  const live = LiveLesson.geometry(ui.lesson, state, ui);
  if (!live || live.window !== core.window() || live.window.touch
      || live.layout !== layout || layout !== core.layout() || layout.family !== 'computer'
      || (live.textPct !== 125 && !(live.textPct === 150 && hand.handNo === 1))
      || live.textPct !== core.store.textSizePct()
      || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'computer', live.textPct)
      || file.elements === source.elements || file.shape !== source.shape || file.text_scale !== source.text_scale
      || 'lessonLane' in source || 'lessonLane' in file) return file;

  // Match the native settled hand: one device pixel on each side of
  // the centred block. Compare total spare space before rounding its
  // origin; a real gutter can also round to a one-pixel offset.
  const { width, height } = referenceSize('computer');
  const excess = layout.safe.width * height - layout.safe.height * width;
  const native = live.window.deviceScale === 1 && layout.pxPerUnit === layout.scale && layout.scale >= 0.5 && layout.scale < 1
    && Object.values(layout.insetsPx).every(v => v === 0) && excess >= -2 * width && excess <= 2 * height;
  if (!native && !(hand.handNo <= 2 && densePickBlock(layout, live.window, live.textPct))) return file;

  // Keep the original indices, even when the next seat is still dark.
  // A mixed hand can contain an upgrade: it never participates in the
  // single-row proof, so its rank and pips remain as bound.
  const rows = file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (rows.length !== hand.cards.length) return file;
  let elements: LayoutFile['elements'] | undefined;
  for (const [i, row] of rows.entries()) {
    const card = hand.cards[i];
    if (!card.item || row.name !== 'card ' + card.item) return file;
    if (row.hidden || !card.isNew || card.rank !== 1 || card.held || card.item === state.meta.start.loan) continue;
    const seat = [row];
    if (!fitOpeningRims(seat, source, state, [card], layout, true)) continue;
    elements ??= file.elements.slice();
    elements[file.elements.indexOf(row)] = seat[0];
  }
  return elements ? { ...file, elements } : file;
}
