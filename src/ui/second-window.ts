// An ordinary carried hand can only change its geometry between an unpressable
// entrance and the first playable bind. Remember the visit, not a page or credit.
// No saved state. A second core, a copy of ui, or a cold rest cannot opt in.
import type { Core } from '../app/core';
import type { State } from '../sim/contract/index';
import { firstHandLesson } from './binders/first-hand-lesson';
import { clerestoryCards, clerestoryLook } from './binders/level_up';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from './binders/teach_captions';
import { HAND_STANDARD, runScreen } from './flow';
import { loadedLayout, type LayoutFile } from './layouts';
import { LiveLesson, type RunUiFacts } from './run-moments';
import { blockRect, layoutWindow, referenceInsets, referenceSize, type WindowLayout } from './window-rule';
import type { Composed } from './compose';
import { referenceEarn, referenceGrid } from './transept-reference';

type Visit = {
  retire(): void;
  opening(): boolean;
  painted(visible: () => boolean): void;
  accepts(page: Composed): boolean;
  grant(id: string, name: string): void;
  current(): boolean;
  room(state: State, source: LayoutFile, view: unknown, flashing?: string): WindowLayout | null;
  offer(elements: LayoutFile['elements']): boolean;
  remember(file: LayoutFile): void;
  choice(owner: State, file: LayoutFile): { rest: LayoutFile; layout: WindowLayout } | null;
};
const visits = new WeakMap<RunUiFacts, Visit>();
export function secondRoom(ui: RunUiFacts, state: State, source: LayoutFile, view: unknown, flashing?: string) {
  return visits.get(ui)?.room(state, source, view, flashing) ?? null;
}
export function secondOffer(ui: RunUiFacts, elements: LayoutFile['elements']) { return visits.get(ui)?.offer(elements); }
export function declineSecond(ui: RunUiFacts) { visits.get(ui)?.retire(); }
export function rememberSecond(ui: RunUiFacts, file: LayoutFile) { visits.get(ui)?.remember(file); }
export function heldChoice(ui: RunUiFacts, state: State, file: LayoutFile) { return visits.get(ui)?.choice(state, file); }

// Unit pixels are a separate physical window, not a scaled native receipt.
// The live binder will still have to measure every face and inspection.
function unitDeal(win: ReturnType<Core['window']>, layout: WindowLayout, state: State, ui: RunUiFacts) {
  const ref = referenceSize('sideways_phone'), deal = state.run.overlay;
  return win.touch && win.deviceScale === 1 && win.name === null &&
    win.width === ref.width && win.height === ref.height &&
    (['top', 'right', 'bottom', 'left'] as const).every(s => win.insets[s] === 0) &&
    layout.family === 'sideways_phone' && layout.scale === 1 && layout.pxPerUnit === 1 &&
    JSON.stringify(layout) === JSON.stringify(layoutWindow(win)) &&
    state.meta.start.firstRun && !state.meta.start.modelWay && ui.toolKeys === undefined &&
    deal?.kind === 'hand' && deal.level === deal.handNo + 1 &&
    deal.cards.every((card, i) => (card.kind === 'weapon' || card.kind === 'relic') &&
      card.item !== null && card.isNew && card.held === (deal.landedAt === i) && card.rank === 1);
}

// A reserve arriving from the previous hand has its own source form.
// Do not confuse that with a Hold the player just armed on this deal.
function secondMoment(state: State) {
  const h = state.run.overlay;
  return h?.kind === 'hand' && h.landedAt != null && h.cards[h.landedAt]?.held
    ? 'hand_held_card' : HAND_STANDARD.moment;
}

// A failed fit or a bind without the live presenter must leave even the
// ordinary pointer path alone. This is only a measurement for this pose;
// the visit still begins exclusively on a successful visible submission.
const measured = new WeakMap<RunUiFacts, RunUiFacts['handMoment']>();
export function measuredUnitOpening(ui: RunUiFacts) { measured.set(ui, ui.handMoment); }

// Geometry only. Before the first paint there cannot be a visit. At
// equality, however, only an already painted opening can still qualify.
export function secondOpeningRoom(ui: RunUiFacts, state: State, source: LayoutFile) {
  measured.delete(ui);
  const deal = state.run.overlay, m = ui.handMoment, lesson = ui.lesson;
  if (deal?.kind !== 'hand' || deal.handNo !== 2 || deal.op !== 1 || deal.banishAsk !== null ||
      deal.level !== state.xp.level || state.xp.handsShown !== deal.handNo || state.xp.handQueue.length ||
      !state.meta.start.firstRun || state.meta.start.modelWay || state.meta.capRow.name !== 'phone' ||
      state.run.end || state.run.pause || state.run.frozen || ui.controllerLost || ui.handFocus ||
      ui.handLessonBefore || ui.handDetail || ui.handMode !== 'pick' || ui.handOpen !== null ||
      ui.handChain?.from !== 1 || ui.handChain.to !== 1 || lesson?.device !== 'touch' || ui.toolKeys !== undefined ||
      !ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS) ||
      !clerestoryLook(ui) || !ui.look ||
      m?.name !== 'entrance' || m.before !== null || m.by !== null || m.chosen !== null ||
      m.step === null || m.steps === null || !Number.isInteger(m.step) || !Number.isInteger(m.steps) ||
      m.step < 0 || m.step >= m.steps || m.parts.swap !== null || m.parts.flight !== null || m.parts.slotLit ||
      m.parts.cards.length !== deal.cards.length || m.parts.cards.some(p => p.fall !== 0 || p.pulse !== null) ||
      state.run.gateTick > deal.inputFrom || (state.run.gateTick === deal.inputFrom && !visits.get(ui)?.opening())) return null;
  const live = LiveLesson.geometry(lesson, state, ui);
  if (live?.textPct !== 100 || live.layout.family !== 'sideways_phone') return null;
  const { layout, window: win } = live, ref = referenceSize(layout.family), screen = runScreen(state, ui);
  if (screen.id !== HAND_STANDARD.id || screen.moment !== secondMoment(state) ||
      source !== loadedLayout(screen.id, screen.moment, layout.family, 100) || 'lessonLane' in source ||
      !win.touch) return null;
  if (win.deviceScale === 1) return unitDeal(win, layout, state, ui) ? layout : null;
  if (!clerestoryCards(deal.cards) || win.deviceScale !== ref.pxPerPt || layout.pxPerUnit !== ref.pxPerPt ||
      win.width !== ref.width * ref.pxPerPt || win.height !== ref.height * ref.pxPerPt ||
      JSON.stringify(layout) !== JSON.stringify(layoutWindow(win))) return null;
  const inset = referenceGrid(layout), sides = referenceInsets(layout.family);
  if ((win.name !== null && !(inset && win.name === 'phoneSideways')) ||
      (['top', 'right', 'bottom', 'left'] as const).some(s => win.insets[s] !== (inset ? sides[s] : 0))) return null;
  return layout;
}

export function secondEntrance(c: Core): Visit | null {
  const state = c.state(), deal = state?.run.overlay;
  if (!state || deal?.kind !== 'hand' || deal.handNo !== 2 || deal.op !== 1 ||
      state.meta.capRow.name !== 'phone' || c.layout().family !== 'sideways_phone' || c.store.textSizePct() !== 100) return null;
  const ui = c.ui(), lesson = ui.lesson, layout = c.layout(), win = c.window();
  const ref = referenceSize(layout.family);
  if (!lesson || !win.touch || ui.handMoment?.name !== 'entrance' || state.run.gateTick >= deal.inputFrom ||
      !clerestoryLook(ui) || !ui.look) return null;
  const unit = win.deviceScale === 1;
  if (unit) {
    if (measured.get(ui) !== ui.handMoment || !unitDeal(win, layout, state, ui)) return null;
    measured.delete(ui);
  } else if (win.deviceScale !== ref.pxPerPt || layout.pxPerUnit !== ref.pxPerPt ||
      win.width !== ref.width * ref.pxPerPt || win.height !== ref.height * ref.pxPerPt ||
      !(Object.values(layout.insetsPx).every(value => value === 0) || referenceEarn(c)) ||
      !clerestoryCards(deal.cards)) return null;
  const moment = secondMoment(state);
  const base = loadedLayout(HAND_STANDARD.id, moment, layout.family, 100);
  if (!base || 'lessonLane' in base) return null;
  const cards = deal.cards.slice(), openingCards = JSON.stringify(cards), look = ui.look;
  let retired = false, shown: (() => boolean) | null = null;
  let rest: LayoutFile | null = null;
  let map: string | null = null, contact: { id: string; name: string } | null = null;
  function eligible() {
    if (retired || !state || !deal || deal.kind !== 'hand' || !lesson || c.ui() !== ui || ui.lesson !== lesson ||
        c.state() !== state || state.run.overlay !== deal || c.layout() !== layout || c.window() !== win ||
        c.screen().id !== HAND_STANDARD.id || c.screen().moment !== moment ||
        c.fixed() || c.fading() || c.halted() || c.holding() || c.asking() || c.review || c.banner() ||
        c.refused() || c.formRefused() || ui.controllerLost || ui.handFocus || ui.handLessonBefore ||
        state.run.end || state.run.pause || state.run.frozen || deal.banishAsk !== null || deal.op !== 1 ||
        deal.handNo !== 2 || deal.level !== state.xp.level || state.xp.handsShown !== deal.handNo ||
        state.xp.handQueue.length || ui.handMode !== 'pick' || ui.handOpen !== null ||
        ui.handChain?.from !== 1 || ui.handChain.to !== 1 || ui.look !== look || !clerestoryLook(ui) ||
        !cards.every((card, i) => deal.cards[i] === card) || JSON.stringify(deal.cards) !== openingCards ||
        lesson.device !== 'touch' || !ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS)) return false;
    const live = LiveLesson.geometry(lesson, state), due = firstHandLesson(state, ui);
    return live?.layout === layout && live.window === win && live.textPct === 100 &&
      (!unit || unitDeal(win, layout, state, ui)) &&
      due?.moment === HAND_MOMENTS.second && due.keys.length === 1 && due.keys[0] === CARD_TOOLS;
  }
  if (!eligible()) return null;
  const visit: Visit = {
    retire() {
      retired = true;
      if (visits.get(ui) === visit) visits.delete(ui);
    },
    // The last entrance picture can land exactly on the input gate. It is
    // still unpressable. Only an already painted visit may renew its witness
    // there; the new page itself still has to pass the normal render checks.
    opening: () => eligible() && ui.handMoment?.name === 'entrance' &&
      (state.run.gateTick < deal.inputFrom || (state.run.gateTick === deal.inputFrom &&
        shown !== null && visits.get(ui) === visit && map === null && contact === null && !ui.handDetail)),
    painted(visible) {
      if (!shown && visit.opening()) {
        visits.get(ui)?.retire();
        visits.set(ui, visit);
      }
      if (visit.opening()) shown = visible;
    },
    current() {
      if (eligible()) return true;
      visit.retire();
      return false;
    },
    room(owner, source, view, flashing) {
      if (state !== owner || base !== source || !shown || !visit.current() ||
          view !== c.view() || flashing !== c.flashing()) return null;
      const m = ui.handMoment;
      if (m?.name !== 'rest' || state.run.gateTick < deal.inputFrom) return null;
      const detail = ui.handDetail;
      if ((!map && !shown()) || (detail && (!contact ||
          ('card' in detail ? contact.id !== 'card:' + detail.card : contact.name !== detail.tool))) ||
          m.before || m.chosen != null || m.parts.swap || m.parts.tools !== 1 ||
          m.parts.cards.length !== cards.length || !m.parts.cards.every(p => p.light === 1 && p.rise === 1 && !p.fall)) {
        visit.retire();
        return null;
      }
      return layout;
    },
    offer(elements) {
      const next = JSON.stringify(elements.filter(e => e.state !== 'dimmed').map((e, i) => {
        const [x, y, width, height] = e.box!;
        const rect = blockRect(layout, { x, y, width, height });
        const id = i < cards.length ? 'card:' + i : 'run.card.tool_' + e.name.slice('tool '.length);
        return [id, e.name, rect, rect];
      }));
      map ??= next;
      return map === next;
    },
    accepts(page) {
      return !!map && visit.current() && map === JSON.stringify(page.controls.filter(t => !t.unseen && t.enabled)
        .map(t => [t.id, t.name, t.drawn, t.hit]));
    },
    grant(id, name) { contact = { id, name }; },
    remember(file) {
      if (moment === 'hand_held_card' && !ui.handDetail) rest = file;
    },
    // The held form does not enter the ordinary hand_standard flight.
    // Only draw a departure for the card granted on this visible visit.
    choice(owner, file) {
      const m = ui.handMoment;
      if (retired || !rest || !map || owner !== state || file !== base || c.layout() !== layout ||
          c.window() !== win || c.windowPending() || c.ui() !== ui || owner.run.overlay !== deal ||
          deal.op !== 1 || m?.name !== 'choice' || m.by !== 'pick' || m.chosen == null ||
          contact?.id !== 'card:' + m.chosen || !cards.every((card, i) =>
            deal.cards[i] === card && m.before?.[i] === card)) return null;
      return { rest, layout };
    },
  };
  return visit;
}
