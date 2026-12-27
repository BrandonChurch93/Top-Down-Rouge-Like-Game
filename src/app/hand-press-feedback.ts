// LR239, 037:10. The mouse is still deciding. Dress the existing frame
// only for this paint; the submitted deal owns its controls and portrait.
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { PRESSED } from '../ui/press-taken';
import type { Core } from './core';

export function pressedHandFrame(core: Core, page: Composed, id: string,
  target: Composed['controls'][number] | undefined): Composed {
  if (!target || !target.enabled || target.unseen || target.id !== id || !id.startsWith('card:')
      || core.layout().family !== 'computer' || core.window().touch) return page;
  const screen = core.screen(), ui = core.ui(), run = core.state()?.run, hand = run?.overlay;
  if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || !run || hand?.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1 || run.gateTick < hand.inputFrom
      || ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest' || ui.controllerLost || ui.handDetail) return page;

  // Do not infer item ordering from card numbers. A missing or ambiguous
  // frame, or one with a treatment of its own, stays exactly as drawn.
  const box = target.drawn;
  let at = -1;
  for (const [i, item] of page.items.entries()) {
    if (item.kind !== 'rect' || item.alpha <= 0 || !item.piece?.part.startsWith('card.frame.')) continue;
    const r = item.rect;
    if (r.x !== box.x || r.y !== box.y || r.width !== box.width || r.height !== box.height) continue;
    if (at !== -1 || item.piece.state !== undefined) return page;
    at = i;
  }
  const rim = page.items[at];
  if (rim?.kind !== 'rect' || !rim.piece) return page;
  const items = page.items.slice();
  items[at] = { ...rim, piece: { ...rim.piece, state: PRESSED } };
  return { ...page, items };
}
