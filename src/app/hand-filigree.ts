import { settingNumber } from '../data/index';
import { bindHandCaption } from '../ui/binders/g2/hand-caption';
import { bayCue } from './hand-bay-cue';
import { cloisterField } from '../ui/binders/g2/hand-cloister';
import { xpNeed } from '../sim/cards/xp';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../ui/binders/teach_captions';
import { paidChoice, paidGuard, paidHand, reflowPair, traceryChoice, traceryEntrance } from '../ui/binders/g2/hand-tracery';
import { compose, type ComposeOptions } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { readingRims } from './hand-cistern';
import { earnedPress, idleFinger, pressedTool } from './hand-marginalia';
import { armMerlon } from './hand-merlon';
import { lectern } from './hand-lectern';
import { tablet } from './hand-terrace';

// A rest is unique to one accepted down. Never arm from an open sheet,
// or let a declined reader start over on the same contact.
const readers = new WeakMap<object, ReturnType<typeof armMerlon> | null>();

// Presentation only: account flags alone cannot prove this ride showed both.
const openingPair = new WeakSet<object>();

export function filigree(ordinary: LayoutFile, draw: Parameters<typeof tablet>[1],
  keyOf: Parameters<typeof tablet>[2], options: ComposeOptions) {
  const unchanged = () => {
    const fitted = tablet(ordinary, draw, keyOf);
    if (!fitted && pct === 125 && core.layout().family === 'ipad' && h?.kind === 'hand'
        && h.handNo === 1 && h.op === 1 && facts.handMoment?.name === 'choice')
      return { fitted, ordinary: traceryChoice(ordinary, draw) };
    if (!fitted && pct === 125 && core.layout().family === 'ipad' && h?.kind === 'hand'
        && h.handNo === 1 && h.op === 2 && facts.handMoment?.name === 'choice'
        && options.overScene && options.deviceScale === core.window().deviceScale)
      return { fitted, ordinary: paidChoice(ordinary, draw) };
    if (!fitted && pct === 150 && core.layout().family === 'ipad' && facts.handMoment?.name === 'choice'
        && options.overScene && options.deviceScale === core.window().deviceScale)
      return { fitted, ordinary: bayCue(ordinary, draw) };
    // Mixed input has another selector. Its decline owns its ordinary copy.
    if (fitted || h?.kind !== 'hand' || h.handNo !== 2 || h.op !== 1) return { fitted, ordinary };
    const input = draw.command();
    if (pct === 150 && input.rest) {
      const { rest, taps } = input, { frame, page } = draw;
      const owner = earnedPress(draw, input);
      if (!owner) return { fitted, ordinary };
      const tap = taps.waiting(rest.pointer), prior = readers.get(owner);
      readers.set(owner, null);
      const layout = core.layout(), screen = core.screen();
      if (!state || !page || !frame || prior === null || input.mixed ||
          input.lastDevice !== 'pointer' || !input.fingerLast || !core.window().touch ||
          layout.family !== 'ipad' || facts.lesson?.device !== 'touch' || core.review !== null ||
          draw.field || draw.caption || !rest.enabled || (!tap && !prior) || (tap && tap.id !== rest.id) ||
          !h.cards.some((_, i) => rest.id === 'card:' + i) || facts.handOpen == null ||
          h.level !== 3 || h.level !== state.xp.level || h.cost !== xpNeed(h.level - 1) ||
          state.xp.handsShown !== h.handNo || state.xp.handQueue.length || state.build.banished.length ||
          facts.handChain?.from !== 1 || facts.handChain.to !== 1 || h.cards.some(c => c.held) ||
          state.charges.reroll !== settingNumber('starting_rerolls')
            + (state.meta.start.purchases.extraReroll ? settingNumber('extra_reroll_charges') : 0) ||
          (!frame.current(room.file, page) && !frame.pointer?.(room.file, page))) return { fitted, ordinary };
      // The previous frame proves geometry only. Merlon checks the actual
      // selector, fresh binding, lesson, sheet and all control targets.
      const held = room.file === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, layout.family, pct)
        && !!loadedLayout(screens[0], HAND_MOMENTS.second, layout.family, pct);
      const now = { core, room, state, screen, layout, ui: facts, view, flashing, options, held,
        carried: ordinary, contact: { rest, tap, previous: page } };
      const read = prior ?? armMerlon(now);
      const result = read(now);
      if (result === ordinary && facts.handDetail) return { fitted, ordinary };
      const laid = result === ordinary ? ordinary : readingRims(result, facts);
      if (!laid) return { fitted, ordinary };
      readers.set(owner, read);
      return { fitted, ordinary: laid };
    }
    if (input.mixed
        || !options.overScene || options.deviceScale !== core.window().deviceScale) return { fitted, ordinary };

    // An ordinary second earn after the opening pair. Op resets on a
    // new hand, so also exclude a redraw spent on the first one.
    const moment = facts.handMoment;
    if (state && !draw.field && !draw.caption && !state.build.banished.length && h.banishAsk === null
      && state.xp.handsShown === h.handNo && h.level === state.xp.level && !state.xp.handQueue.length
      && facts.handChain?.from === 1 && facts.handChain.to === 1 && h.cards.length === 3
      && !h.cards.some(c => c.held) && h.cards.some(c => c.isNew && c.item && c.item !== state.meta.start.loan)
      && (pct === 100 || pct === 125) && core.layout().family === 'ipad' && core.window().touch
      && core.screen().moment === HAND_STANDARD.moment && input.lastDevice === 'pointer' && input.fingerLast
      && facts.lesson?.device === 'touch' && facts.handMode === 'pick' && facts.handOpen == null && !facts.handFocus
      && moment?.name === 'rest' && moment.before === null && moment.parts.swap === null
      && facts.lessonsSeen?.includes(FIRST_CARD) && facts.lessonsSeen.includes(CARD_TOOLS)
      && !platesOf(ordinary.elements).length && state.charges.reroll === settingNumber('starting_rerolls')
        + (state.meta.start.purchases.extraReroll ? settingNumber('extra_reroll_charges') : 0)) {
      // Only an observed tool rest can outlive its cancelled tap.
      // Card reads still require a waiting tap throughout.
      const { rest, taps } = input, detail = facts.handDetail;
      const tap = rest && taps.waiting(rest.pointer);
      const tool = pct === 125 && rest && openingPair.has(state) ? pressedTool(rest.id) : undefined;
      const witnessed = !!tool && !!earnedPress(draw, input);
      const slipped = witnessed && tap === null;
      const active = slipped || (rest ? rest.enabled && tap?.id === rest.id
        && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
        && (witnessed || tool === 'reroll' || (h.cards.some((_, i) => rest.id === 'card:' + i)
          && (!detail || ('card' in detail && rest.id === 'card:' + detail.card))))
        : !detail && !taps.other(Number.NaN));
      if (active) {
        const caption = bindHandCaption(ordinary, {
          core, state, facts, room, layout: core.layout(), moment, view, flashing, options,
          earned: tool ?? true,
        });
        // Keep the successful ordinary caption as the fallback, including
        // during a press. The caller still keys and prepares only once.
        if (caption === ordinary || h.level !== h.handNo + 1 || h.cost !== xpNeed(h.level - 1)
            || !openingPair.has(state)) return { fitted, ordinary: caption };
        const pressing = witnessed || (pct === 125 && !rest && !!earnedPress(draw, input));
        return { fitted, ordinary: pressing || (!rest && !detail && idleFinger(draw, input))
          ? lectern(ordinary, draw, host => compose(host, core.layout(), options), caption, pressing) : caption };
      }
    }
    return { fitted, ordinary: lectern(ordinary, draw, host => compose(host, core.layout(), options)) };
  };
  const { core, room, state, facts, view, flashing } = draw;
  const h = state?.run.overlay, pct = core.store.textSizePct();
  const native = pct === 100 && core.window().deviceScale === 1;
  const animated = native && !core.options().reduceMotion;
  if (animated && core.layout().family === 'ipad' && h?.kind === 'hand' && h.handNo === 1 && h.op === 2
      && facts.handMoment?.name === 'choice' && options.overScene && options.deviceScale === core.window().deviceScale)
    return { fitted: null, ordinary: paidChoice(ordinary, draw) };
  // A locked picture uses the ordinary receipt, never a tablet landing.
  if ((native || pct === 125) && core.layout().family === 'ipad' && h?.kind === 'hand' && h.handNo === 1 && h.op === 2
      && options.overScene && options.deviceScale === core.window().deviceScale) {
    const moment = facts.handMoment?.name;
    if (moment === 'swap' || moment === 'settle') {
      const paid = paidHand(ordinary, draw);
      if (paid) return { fitted: null, ordinary: paid };
    } else if ((animated || pct === 125) && moment === 'rest' && state && state.run.gateTick < h.inputFrom) {
      const laid = paidGuard(ordinary, draw);
      if (laid) {
        // Quiet frames can be identical across unlock. Never reuse the
        // locked ordinary receipt instead of sealing the live Terrace rest.
        const key = 'paid-guard:' + keyOf(laid);
        const seal = core.prepareHand(room.file, laid);
        if (seal) return { fitted: { laid, key, seal }, ordinary };
      }
    }
  }
  if ((animated || pct === 125) && core.layout().family === 'ipad' && facts.handMoment?.name === 'entrance'
      && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && options.overScene
      && options.deviceScale === core.window().deviceScale) {
    const entry = traceryEntrance(ordinary, draw);
    if (entry) return { fitted: null, ordinary: entry, idleTouch: draw.command().touch };
  }
  if (state && h?.kind === 'hand' && h.handNo === 1 && h.op === 1 && (pct === 100 || pct === 125)
      && core.layout().family === 'ipad' && facts.lesson?.device === 'touch' && facts.lessonsSeen
      && !facts.lessonsSeen.includes(FIRST_CARD) && !facts.lessonsSeen.includes(CARD_TOOLS)
      && state === core.state() && facts === core.ui() && core.handSubmittedPair()) {
    openingPair.add(state);
    if (facts.handMode === 'pick' && facts.handMoment?.name === 'rest'
        && options.overScene && options.deviceScale === core.window().deviceScale) {
      const fitted = reflowPair(ordinary, draw, keyOf);
      if (fitted) return { fitted, ordinary };
    }
  }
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
  } else if (!fitted && h.handNo === 2 && h.op === 1 && options.overScene && options.deviceScale === core.window().deviceScale) {
    ordinary = lectern(ordinary, draw, host => compose(host, core.layout(), options));
  }
  return { fitted, ordinary };
}
