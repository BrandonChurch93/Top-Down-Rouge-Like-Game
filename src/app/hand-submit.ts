// A bound hand, its picture, and the synchronous submission of that picture.
// No key, step or "seen" switch is supplied by the drawing code.
import { HAND_SCREEN } from '../ui/binders/first-hand-lesson';
import { carriedCredit } from '../ui/binders/g2/hand-credit';
import type { CreditStamp } from '../ui/binders/g2/hand-credit';
import type { Composed } from '../ui/compose';
import type { LayoutFile } from '../ui/layouts';
import type { Core } from './core';

export interface HandSurface {
  visible(): boolean;
  /** Return the submitted picture, not the picture that was requested. */
  render(page: Composed): Composed | null;
}

export interface HandFrame {
  current(source: LayoutFile, page: Composed | null): boolean;
  submit(picture: Composed, surface: HandSurface): void;
}

/** Called on the final bound copy, before compose; seal only a picture the kit accepted. */
export function prepareHand(
  core: Core, source: LayoutFile, laid: LayoutFile, epoch: () => object | null,
  received: (keys: readonly string[]) => void,
) {
  const state = core.state();
  const lay = core.layout();
  const ui = core.ui();
  const window = epoch();
  if (!state || !window || laid.screen_id !== HAND_SCREEN || laid.shape !== lay.family
      || laid.text_scale !== source.text_scale || !ui.lesson) return null;
  const size = core.store.textSizePct();
  function stamp(): CreditStamp | null {
    if (!state) return null;
    const h = state.run.overlay;
    if (h?.kind !== 'hand' || state !== core.state() || window !== epoch() || lay !== core.layout()
        || size !== core.store.textSizePct() || core.fixed() || core.holding() || core.halted()
        || core.asking() || core.refused() !== null || core.formRefused() !== null || core.banner() !== null
        || core.fading() !== null || ui !== core.ui() || ui.controllerLost || state.run.pause !== null
        || state.run.frozen || state.run.end !== null || h.banishAsk !== null || ui.handMode !== 'pick') return null;
    const screen = core.screen();
    if (screen.id !== HAND_SCREEN) return null;
    const frame = ui.handMoment;
    return { ride: state, window, screen: screen.id, moment: screen.moment, source, scale: source.text_scale,
      handNo: h.handNo, op: h.op, cards: h.cards, swap: frame?.parts.swap ?? null,
      frame: frame?.name ?? null, step: frame?.step ?? null, steps: frame?.steps ?? null,
      before: frame?.before ?? null, by: frame?.by ?? null, chosen: frame?.chosen ?? null };
  }
  const first = stamp();
  if (!first) return null;
  const credit = carriedCredit(laid.elements, source, state, ui, first, lay);
  if (!credit) return null;
  return function seal(page: Composed): HandFrame {
    const submitted = credit!.seal(laid.elements, page);
    function current(file: LayoutFile, picture: Composed | null): boolean {
      const now = stamp();
      return file === source && page === picture && now !== null && credit!.fits(now);
    }
    return {
      current,
      submit(picture, surface) {
        const live = current(source, picture) && surface.visible();
        const drawn = surface.render(picture);
        // A throw, lost context, stale replacement or cover on either side
        // earns nothing. No work is deferred to a step or a later picture.
        if (!live || drawn !== page || !surface.visible()) return;
        const now = stamp();
        if (!now) return;
        const keys = submitted(now, drawn);
        if (keys.length) received(keys);
      },
    };
  };
}
