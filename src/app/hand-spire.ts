// One owner per game. The page last composed (even by controlAt) and the
// page under the finger are different facts. Only a normal surface submit
// can replace the latter. Keep its geometry, not a reusable laid host.
import type { State } from '../sim/contract/types';
import type { Roomed } from '../ui/binders/g2/banner-room';
import { drawTransit, type TransitPage } from '../ui/binders/g2/hand-transit';
import { firstHandLesson } from '../ui/binders/first-hand-lesson';
import { pctOf } from '../ui/chest-extras';
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import type { LayoutFile } from '../ui/layouts';
import { textScales } from '../ui/window-rule';
import type { Core } from './core';
import type { CisternPress } from './hand-cistern';
import type { HandFrame } from './hand-submit';

type Contact = Pick<CisternPress, 'rest' | 'taps'> | 'mixed' | null;
interface Command {
  /** May try Transit. False still observes the normal stock picture. */
  ready: boolean;
  /** Mixed includes an outstanding lift without a single known rest. */
  contact: Contact;
}
interface Deal { state: State; handNo: number; op: number }
type Standing = ReturnType<typeof drawTransit>['standing'];
const bindings = (page: Composed) => JSON.stringify(page.controls.map(({ over: _ink, ...target }) => target));

function sameDeal(core: Core, deal: Deal) {
  const h = core.state()?.run.overlay;
  return core.state() === deal.state && h?.kind === 'hand' && h.handNo === deal.handNo && h.op === deal.op;
}

function touch(contact: Contact) {
  if (!contact || contact === 'mixed') return contact;
  const { rest, taps } = contact;
  return [rest, taps.waiting(rest.pointer), taps.other(rest.pointer)];
}

export function createSpire(core: Core, command: () => Command) {
  let last: { deal: Deal; shown: TransitPage; targets: string; layout: ReturnType<Core['layout']> } | null = null;
  let revision = {};
  let presentation = {};
  let interactive = false;

  // Lost route, stale retained picture or contact conflict: disarm the
  // submission, NOT the actual history. Never promote a stock hand after
  // returning from a cover. Only a different deal starts without a page.
  function interrupt() {
    revision = {};
    interactive = false;
    if (last && !sameDeal(core, last.deal)) last = null;
  }

  // Use on this route for refreshed hit tests, including at the lift.
  // A fresh copy may carry the same targets while the rays have turned.
  function allows(page: Composed | null): boolean {
    return !!page && interactive && !!last && sameDeal(core, last.deal) && last.layout === core.layout()
      && !core.holding() && !core.halted() && !core.fading() && !core.ui().controllerLost
      && core.screen().moment === HAND_STANDARD.moment && core.ui().handMoment?.name === 'rest'
      && last.targets === bindings(page) && last.targets === bindings(last.shown.page);
  }

  function observe(deal: Deal, file: LayoutFile, page: Composed, raw: HandFrame | null,
    standing: Standing, live: () => boolean): HandFrame {
    const version = revision = {};
    const items = page.items.slice(), targets = bindings(page);
    let spent = false, accepted = false;
    const fresh = () => version === revision && live() && sameDeal(core, deal)
      && page.items.length === items.length && items.every((item, i) => page.items[i] === item)
      && bindings(page) === targets && (!raw || raw.current(file, page));
    const frame: HandFrame = {
      current: (source, p) => source === file && p === page && (!spent || accepted) && fresh(),
      submit(p, surface) {
        const first = !spent;
        const eligible = frame.current(file, p);
        spent = true;
        accepted = false;
        interactive = false;
        let before = false, rendered = false;
        const visible = () => {
          const yes = eligible && surface.visible() && fresh();
          if (!rendered) { before = yes; return yes; }
          if (!before || !yes) return false;
          // standing checks the actual composition against Transit's
          // independent paint. Never let a mismatched page earn credit.
          accepted = true;
          const shown = standing ? standing(page, frame) : { page, frame };
          accepted = !!shown;
          presentation = {};
          last = { deal, shown: shown ?? { page, frame }, targets, layout: core.layout() };
          interactive = accepted;
          return accepted;
        };
        const render = (picture: Composed) => {
          const result = surface.render(picture);
          rendered = picture === page && result === page;
          return result;
        };
        // The raw receipt calls visible on BOTH sides, then (and only
        // then) pays Core. A failed first attempt must be rebound. Repaint
        // an accepted cached page without paying for it a second time.
        if (first && raw) raw.submit(p, { visible, render });
        else if (visible()) { render(p); if (rendered) visible(); }
        else render(p);
      },
    };
    return frame;
  }

  /** Call on every normal upright hand, after bound. null delegates
   * completely, including entrance/choice/swap. On defer, keep the old
   * page stale and use the game's cancel path before replacing targets.
   * Seal ONLY after compose and kitHolds; reject a stale seal as a unit. */
  function prepare(original: LayoutFile, room: Roomed, keyOf: (file: LayoutFile) => string) {
    const state = core.state(), h = state?.run.overlay, facts = core.ui(), layout = core.layout();
    const screen = core.screen(), size = core.store.textSizePct();
    if (!state || h?.kind !== 'hand' || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || layout.family !== 'upright_phone' || size !== pctOf(Math.max(...textScales())) || !core.window().touch
      || facts.handMoment?.name !== 'rest' || !firstHandLesson(state, facts)) {
      interrupt();
      return null;
    }
    const deal = { state, handNo: h.handNo, op: h.op };
    const previous = last && sameDeal(core, last.deal) ? last.shown : null;
    const input = command(), held = input.contact;
    const contact = !held || held === 'mixed' ? held : {
      rest: held.rest, taps: held.taps, page: previous?.page ?? null, frame: previous?.frame ?? null,
    };
    const offer = input.ready ? drawTransit(original, { core, room, state, facts, contact, previous,
      view: core.view(), flashing: core.flashing() }) : null;
    if (offer?.defer || held === 'mixed' || (held && !previous)
      || (!offer && previous?.owns && (held || facts.handFocus || facts.handDetail))) {
      interrupt();
      return { defer: true as const };
    }
    const laid = offer?.laid ?? original, standing = offer?.standing ?? null;
    const key = keyOf(laid);
    const receipt = core.prepareHand(room.file, laid);
    const stamp = (now: Command) => JSON.stringify([now.ready, touch(now.contact), facts.handMoment,
      facts.handMode, facts.handFocus, facts.handOpen, facts.handDetail, facts.handChain, facts.lesson,
      facts.lessonsSeen, h.inputFrom, h.cards, state.charges, core.flashing(), core.saveStands()]);
    const start = stamp(input), version = revision, basedOn = presentation;
    const live = () => {
      const now = command(), here = core.screen();
      return state === core.state() && facts === core.ui() && layout === core.layout() && h === state.run.overlay
        && size === core.store.textSizePct() && here.id === screen.id && here.moment === screen.moment
        && !core.holding() && !core.halted() && !core.fixed() && !core.asking() && !core.fading()
        && !facts.controllerLost && !state.run.pause && !state.run.frozen && !state.run.end && !h.banishAsk
        && (!held || (!!now.contact && now.contact !== 'mixed'
          && held.rest === now.contact.rest && held.taps === now.contact.taps))
        && stamp(now) === start;
    };
    return { defer: false as const, laid, key, seal(page: Composed) {
      if (version !== revision || basedOn !== presentation || !live() || !sameDeal(core, deal)) return null;
      if (held && (!previous || last?.targets !== bindings(page) || held.taps.other(held.rest.pointer))) {
        interrupt();
        return null;
      }
      const raw = receipt?.(page) ?? null;
      if (standing && !raw?.current(room.file, page)) return null;
      return observe(deal, room.file, page, raw, standing, live);
    } };
  }
  return { prepare, allows, interrupt };
}
