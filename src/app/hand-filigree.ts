import { bindHandCaption } from '../ui/binders/g2/hand-caption';
import { cloisterField } from '../ui/binders/g2/hand-cloister';
import { CARD_TOOLS, FIRST_CARD, platesOf } from '../ui/binders/teach_captions';
import type { ComposeOptions } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import type { LayoutFile } from '../ui/layouts';
import { tablet } from './hand-terrace';

export function filigree(ordinary: LayoutFile, draw: Parameters<typeof tablet>[1],
  keyOf: Parameters<typeof tablet>[2], options: ComposeOptions) {
  const unchanged = () => ({ fitted: tablet(ordinary, draw, keyOf), ordinary });
  const { core, room, state, facts, view, flashing } = draw;
  const h = state?.run.overlay, pct = core.store.textSizePct();
  // Only the opening touch fit can trade its covered strip for the live
  // HUD rows. Tracery proves the contact and fits the lessons first; the
  // field must survive its key, prepare and seal. Keep ordinary independent.
  if (state && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && h.cards.length === 3
    && !state.build.banished.length && h.banishAsk === null && !draw.field && !draw.caption
    && pct === 100 && core.layout().family === 'ipad' && core.window().touch
    && core.screen().moment === HAND_STANDARD.moment && facts.lesson?.device === 'touch'
    && facts.handMode === 'pick' && facts.handMoment?.name === 'rest') {
    const input = draw.command();
    if (!input.mixed && input.lastDevice === 'pointer' && input.fingerLast && input.touch)
      return { fitted: tablet(ordinary, { ...draw, field: cloisterField }, keyOf), ordinary };
  }
  if (!state || h?.kind !== 'hand' || state.build.banished.length !== 1 || h.banishAsk !== null
    || state.run.gateTick < h.inputFrom || draw.caption || draw.field || (pct !== 100 && pct !== 125)
    || core.layout().family !== 'ipad' || !core.window().touch || core.screen().moment !== HAND_STANDARD.moment
    || facts.lesson?.device !== 'touch' || facts.handMode !== 'pick' || facts.handMoment?.name !== 'rest'
    || facts.handDetail || facts.handFocus || facts.handOpen != null) return unchanged();
  const input = draw.command();
  if (input.mixed || input.lastDevice !== 'pointer' || !input.fingerLast || input.rest
    || input.taps.other(Number.NaN)) return unchanged();

  // Only Aisle can accept this option and check the ink on its sealed page.
  // Keep the untouched ordinary fallback even when the fit or its seal fails.
  if (h.handNo === 1 && h.op === 2) {
    const caption = { bind: bindHandCaption, options };
    return { fitted: tablet(ordinary, { ...draw, caption }, keyOf), ordinary };
  }
  const fitted = tablet(ordinary, draw, keyOf);
  // No fitted owner and no pending pair: rebind before the caller keys and
  // prepares the ordinary page. The binder returns its input on any doubt.
  if (!fitted && h.handNo === 2 && h.op === 1 && facts.lessonsSeen?.includes(FIRST_CARD)
    && facts.lessonsSeen.includes(CARD_TOOLS) && !platesOf(ordinary.elements).length) {
    ordinary = bindHandCaption(ordinary, { core, state, facts, room, layout: core.layout(),
      moment: facts.handMoment, view, flashing, options });
  }
  return { fitted, ordinary };
}
