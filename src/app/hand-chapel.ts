import { reserveTemple } from '../ui/binders/g2/hand-temple';
import { FIRST } from '../ui/binders/teach_captions';
import { pctOf } from '../ui/chest-extras';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { loadedLayout, type LayoutFile } from '../ui/layouts';
import { textScales } from '../ui/window-rule';
import type { CisternDraw, CisternPress } from './hand-cistern';
import type { HandFrame } from './hand-submit';

type Standing = Pick<CisternPress, 'page' | 'frame'>;
const pct = pctOf(Math.max(...textScales()));
const same = (a: Standing, b: Standing) => a.page === b.page && a.frame === b.frame;

// Only the actual installed entrance is a predecessor. No inference from an
// absent frame (nor from finding stock card controls at an arbitrary rest).
function arrival(d: CisternDraw, picture: Standing) {
  const { core, state, room, facts } = d;
  const hand = state?.run.overlay, layout = core.layout(), source = room.file;
  if (!state || hand?.kind !== 'hand' || hand.handNo !== FIRST || state !== core.state()
    || !picture.page || d.contact || facts !== core.ui() || facts.handMoment?.name !== 'entrance'
    || facts.controllerLost || facts.handDetail || facts.handFocus || !core.options().reduceMotion
    || layout.family !== 'ipad' || !core.window().touch || core.store.textSizePct() !== pct
    || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, layout.family, pct)) return null;
  const cards = hand.cards.slice(), op = hand.op;
  const stock = () => JSON.stringify([hand.cards, state.charges, source, layout]);
  const before = stock();
  const live = () => {
    const now = core.screen(), moment = facts.handMoment;
    return core.state() === state && core.ui() === facts && core.layout() === layout
      && state.run.overlay === hand && hand.op === op && hand.handNo === FIRST
      && hand.cards.length === cards.length && cards.every((card, i) => hand.cards[i] === card)
      && state.run.gateTick >= hand.inputFrom && !state.run.frozen && !facts.controllerLost
      && now.id === HAND_STANDARD.id && now.moment === HAND_STANDARD.moment
      && facts.handMode === 'pick' && facts.handFocus == null && facts.lesson?.device === 'touch'
      && core.options().reduceMotion && moment?.name === 'rest'
      && moment.parts.raysTurn == null && moment.parts.pipBreath == null
      && core.store.textSizePct() === pct && source === loadedLayout(now.id, HAND_STANDARD.moment, layout.family, pct)
      && stock() === before;
  };
  return { core, source, live, picture: { ...picture } };
}

/** One per live game. Call enter AFTER installing each stock entrance;
 * draw BEFORE keying each rest. On bypass or loss reset, cancelling a held
 * pointer through the existing app path before changing its targets. Never
 * hit-test a failed owned press again on stock. No input or lesson writes. */
export function createChapel() {
  let start: ReturnType<typeof arrival> = null;
  let reserve: ReturnType<typeof reserveTemple> = null;
  let current: Standing | null = null;
  let shown: HandFrame | null = null;
  let held: CisternPress['rest'] | null = null;
  function reset() {
    start = reserve = current = shown = held = null;
    return null;
  }
  function enter(d: CisternDraw, picture: Standing) {
    reset();
    start = arrival(d, picture);
  }
  function canPress(p: Standing) {
    return !!start && !!current && same(current, p) && !!shown && shown === p.frame
      && shown.current(start.source, p.page);
  }
  // ready re-reads app-only eligibility, including resident forms, single
  // primary touch device, no keys/pad/mouse, interruptions or pending fit.
  function draw(original: LayoutFile, d: CisternDraw, standing: Standing,
    ready: () => boolean, keyOf: (host: LayoutFile) => string) {
    const entry = start, { core, contact, facts } = d;
    if (!entry || core !== entry.core || d.room.file !== entry.source || !ready()
      || contact === 'mixed' || !entry.live()) return reset();
    const source = entry.source;
    if (!reserve) {
      if (contact || !same(standing, entry.picture)) return reset();
      reserve = reserveTemple(original, d, null);
      if (!reserve) return reset();
    } else if (!current || !same(current, standing) || !standing.frame?.current(source, standing.page)) {
      return reset();
    }
    if (contact) {
      if (!same(contact, standing) || (held ? held !== contact.rest : !canPress(standing)
        || !contact.taps.waits(contact.rest.pointer))) return reset();
      held = contact.rest;
    } else held = null;
    const laid = reserve(original, d);
    if (laid === original) return reset();
    const key = keyOf(laid);
    const prepare = core.prepareHand(source, laid);
    if (!prepare) return reset();
    const content = () => JSON.stringify([facts.handOpen, facts.handDetail, facts.lesson, facts.toolKeys, facts.look]);
    const initial = content();
    return { laid, key, seal(page: Composed): HandFrame | null {
      if (start !== entry || !ready() || !entry.live() || content() !== initial) return reset();
      const raw = prepare(page), picture = JSON.stringify(page);
      if (!raw.current(source, page)) return reset();
      // Temple requires the actual prior frame still current even across a
      // held step. Turning rays and breathing pips invalidate that receipt:
      // never reserve for normal motion and never substitute a new receipt.
      const frame: HandFrame = {
        current(file, p) {
          return current?.frame === frame && start === entry && ready() && entry.live()
            && raw.current(file, p) && JSON.stringify(page) === picture;
        },
        submit(p, surface) {
          if (current?.frame === frame) shown = null;
          const live = () => frame.current(source, p) && initial === content();
          let rendered = false, before = false, after = false;
          raw.submit(p, {
            visible() {
              const ok = live() && surface.visible() && live();
              if (rendered) after = ok; else before = ok;
              return ok;
            },
            render(q) {
              const result = surface.render(q);
              rendered = q === page && result === page;
              return result;
            },
          });
          if (before && rendered && after && live()) shown = frame;
        },
      };
      current = { page, frame };
      shown = null;
      return frame;
    } };
  }
  return { enter, draw, canPress, owns: () => reserve !== null, reset };
}
