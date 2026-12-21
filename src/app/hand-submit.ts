// A bound hand, its picture, and the synchronous submission of that picture.
// No key, step or "seen" switch is supplied by the drawing code.
import { firstHandLesson, HAND_SCREEN } from '../ui/binders/first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD } from '../ui/binders/teach_captions';
import { HAND_STANDARD } from '../ui/flow';
import { bindGeneratedCredit, carriedCredit } from '../ui/binders/g2/hand-credit';
import type { CreditStamp } from '../ui/binders/g2/hand-credit';
import type { Composed } from '../ui/compose';
import { loadedLaid } from '../ui/laid';
import type { LayoutFile } from '../ui/layouts';
import type { Core } from './core';

export interface HandSurface {
  visible(): boolean;
  /** Return the submitted picture, not the picture that was requested. */
  render(page: Composed): Composed | null;
}

export interface HandFrame {
  current(source: LayoutFile, page: Composed | null): boolean;
  /** Previous geometry only. Never use for a new down, reuse or submission. */
  pointer?(source: LayoutFile, page: Composed): boolean;
  submit(picture: Composed, surface: HandSurface): void;
}

// Only the held second Arclet can opt in. Lend this exact pristine copy
// to the ordinary core epoch check once, synchronously; never tag the file.
type ReturnOffer = { core: Core; source: LayoutFile; accepts: (page: Composed) => boolean };
const returning = new WeakMap<LayoutFile, ReturnOffer>();
export function prepareArcletReturn(core: Core, source: LayoutFile, laid: LayoutFile,
    accepts: ReturnOffer['accepts']): ReturnType<Core['prepareHand']> {
  if (returning.has(laid)) return null;
  returning.set(laid, { core, source, accepts });
  try { return core.prepareHand(source, laid); }
  finally { returning.delete(laid); }
}

// Sparse lesson deltas index the original children. Equal bytes alone do
// not exclude a shared child, an aliased box or a frozen destination.
function freshCopy(source: unknown, copy: unknown, visited = new Set<object>()): boolean {
  if (source === null || typeof source !== 'object') return Object.is(source, copy);
  if (!copy || typeof copy !== 'object' || Array.isArray(source) !== Array.isArray(copy)
      || source === copy || visited.has(source) || visited.has(copy) || !Object.isExtensible(copy)) return false;
  visited.add(source);
  visited.add(copy);
  const keys = Reflect.ownKeys(source);
  return keys.length === Reflect.ownKeys(copy).length && keys.every(key => {
    const a = Object.getOwnPropertyDescriptor(source, key);
    const b = Object.getOwnPropertyDescriptor(copy, key);
    return !!a && !!b && 'value' in a && b.writable === true && a.enumerable === b.enumerable
      && freshCopy(a.value, b.value, visited);
  });
}

/** Carried: final bound copy. Generated: pristine mutable clone BEFORE
 * layout. In either case seal only the final picture the kit accepted. */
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
  const offer = returning.get(laid);
  if (offer && !('lessonLane' in source)) return null;
  function generated(start: CreditStamp) {
    if (!state || start.screen !== HAND_SCREEN || !start.moment
        || source !== loadedLaid(HAND_SCREEN, start.moment, lay.family, size)
        || source.text_scale !== size / 100 || source.screen_id !== HAND_SCREEN
        || source.screen !== 'Level-up cards, ' + start.moment || !freshCopy(source, laid)) return null;
    const proof = bindGeneratedCredit(laid.elements, source, state, ui, start, lay);
    function reoffered() {
      const h = state?.run.overlay, m = ui.handMoment;
      return !!state && h?.kind === 'hand' && h.handNo === 2 && h.op === 1 && h.cards.length === 3
        && h.level === 3 && state.xp.level === h.level && state.xp.handsShown === h.handNo
        && state.run.gateTick >= h.inputFrom && start.moment === HAND_STANDARD.moment
        && size === 125 && lay.family === 'sideways_phone' && core.window().touch && ui.lesson?.device === 'touch'
        && loadedLaid(HAND_SCREEN, HAND_STANDARD.moment, lay.family, size) === source
        && !ui.handFocus && !ui.handLessonBefore && !ui.look && !ui.controllerLost
        && m?.name === 'rest' && m.step === null && m.steps === null && m.by === null && m.chosen === null
        && m.before === null && m.parts.swap === null && m.parts.tools === 1 && m.parts.cards.length === h.cards.length
        && m.parts.cards.every(c => c.light === 1 && c.rise === 1 && c.fall === 0)
        && !core.handSubmittedPair() && ui.lessonsSeen?.includes(FIRST_CARD) && ui.lessonsSeen.includes(CARD_TOOLS)
        && firstHandLesson(state, ui) === null;
    }
    if (offer ? offer.core !== core || offer.source !== source || proof.refs.length !== 0 || !reoffered()
        : !proof.refs.length || proof.refs.some(ref => !ref.depth)) return null;
    // The generated receipt itself may only be consumed AFTER render. Check
    // currency separately for cache reuse and again across the surface call.
    const cards = start.cards.slice(), before = start.before?.slice() ?? null;
    const facts = () => JSON.stringify([source, lay, cards, ui.lesson, ui.lessonsSeen,
      ui.handMoment, ui.handFocus, ui.handDetail]);
    const original = facts();
    const same = (a: CreditStamp['before'], b: CreditStamp['before']) =>
      a === null || b === null ? a === b : a.length === b.length && a.every((card, i) => card === b[i]);
    function fits(now: CreditStamp) {
      return (!offer || !!reoffered()) && now.ride === start.ride && now.window === start.window && now.source === source
        && now.scale === start.scale && now.screen === start.screen && now.moment === start.moment
        && now.handNo === start.handNo && now.op === start.op && now.swap === start.swap
        && now.frame === start.frame && now.step === start.step && now.steps === start.steps
        && now.chosen === start.chosen && now.by === start.by && same(cards, now.cards)
        && same(before, now.before) && original === facts();
    }
    function seal(on: LayoutFile['elements'], picture: Composed) {
      // A presentation has no lesson candidates, even after a visible
      // same-page submission. Do not fabricate or consume a credit proof.
      if (offer) return () => [];
      const submit = proof.seal(on, picture);
      return (now: CreditStamp, drawn: Composed) => {
        if (on !== laid.elements || !fits(now)) return [];
        // Only the shared synchronous submit below can reach this point:
        // stamp excludes playback, pause, loss, fades and relayout, and the
        // visible surface returned the very same current picture.
        return submit({ current: now, submitted: drawn, normal: true, persistent: true, visible: true,
          stale: false, pause: false, controllerLost: false, fade: false });
      };
    }
    return { fits, seal };
  }
  const carried = 'lessonLane' in source ? null : carriedCredit(laid.elements, source, state, ui, first, lay);
  const credit = 'lessonLane' in source ? generated(first) : carried;
  if (!credit) return null;
  return function seal(page: Composed): HandFrame {
    const submitted = credit!.seal(laid.elements, page);
    function current(file: LayoutFile, picture: Composed | null): boolean {
      const now = stamp();
      return file === source && page === picture && now !== null && credit!.fits(now)
        && (!offer || offer.accepts(page));
    }
    return {
      current,
      pointer: carried ? (file, picture) => {
        const now = stamp();
        return file === source && page === picture && now !== null && carried.pointer(now);
      } : undefined,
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
