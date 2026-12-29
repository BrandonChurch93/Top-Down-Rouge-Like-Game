/// <reference types="vite/client" />
// The layout of a screen with the run's content laid over it. Every file of src/ui/binders/ is a binder:
// it exports `screens` (the screen ids it binds) and `bind` (src/ui/bind.ts, Binder). A file is found by
// being there: nothing is listed by hand, so two people add binders without touching one file.
import type { BinderModule } from './bind';
import { underTrouble } from './binders/g2/banner-room';
import { earnedGear, ordinaryFirstGear } from './binders/g2/hand-arcade-wide';
import { ordinaryTabletRows, tabletToolRows } from './binders/g2/hand-cloister-rows';
import { ordinaryGuild } from './binders/g2/hand-guild';
import { secondNave } from './binders/g2/hand-nave';
import { ordinaryTympanum } from './binders/g2/hand-tympanum';
import { handDetail } from './binders/hand-detail';
import { handRestStrip } from './binders/hand-parts';
import { projectHandFrame, screens as HAND_SCREENS, type HandProjection } from './binders/level_up';
import type { State } from '../sim/contract/index';
import { chestFile, pctOf } from './chest-extras';
import type { InterruptedDim } from './compose';
import { formMoment, HAND_STANDARD, runScreen } from './flow';
import type { RunUi } from './flow';
import { KEPT_SCREEN, bindKept, keptMoment } from './kept-notice';
import { loadedLayout } from './layouts';
import type { LayoutElement, LayoutFile } from './layouts';
import { LiveLesson, type RunUiFacts } from './run-moments';
import { openingTransept, secondTransept } from './lay-second-transept';
import { ordinaryTransept125 } from './lay-transept125';
import { ordinaryTransept150 } from './lay-transept150';
import { uprightGear } from './lay-upright-gear';

const found = import.meta.glob<BinderModule>('./binders/*.ts', { eager: true });

/** The binder of each screen id. Two files that name one screen are a fault, told at once. */
export const BINDERS: Record<string, BinderModule['bind']> = {};
for (const [path, mod] of Object.entries(found)) {
  for (const id of mod.screens) {
    if (id in BINDERS) throw new Error(`Two binders name the screen "${id}" (the second is ${path}).`);
    BINDERS[id] = mod.bind;
  }
}

/**
 * A fragment already laid by its owner, not a screen to bind again. No frame
 * means identity here: only the owner knows whether this is a resting strip,
 * a title with temporary pins, or a body with no strip at all.
 */
export function boundHandFrame(elements: LayoutElement[], frame: RunUiFacts['handMoment'], projection: HandProjection): LayoutElement[] {
  return frame == null ? elements : projectHandFrame(elements, frame, projection);
}

/**
 * The file as it stands when the screen was opened from outside at a fixed moment (live false); else a copy with the binder's content. The file itself is never changed.
 * THE ONE EXCEPTION (row O3401; the lead's ruling cap97 of Dec 12, 2026, 8:46 PM MT: "ONE RULE ON EVERY ROAD: a
 * Level Up hand at rest shows no piece pinned to the centre of the top strip. ... So the driven page, the tool
 * that walks the screens, a core of a test and a hand opened from outside show what the live hand shows at
 * rest: no timer"; LINES LENT to the capture builder by it): a screen of the hand's binder on which no frame of
 * the moment is said (`RunFacts.handMoment` null or absent: opened from outside, a driven page, a core of a
 * test) is a hand at rest, and is given without the pieces of the strip's centre
 * (src/ui/binders/hand-parts.ts `handRestStrip`): a copy, or the file itself where it holds none. Where a frame
 * is said the hand's binder takes the centre away by the frame's light, as before.
 * NOT WHERE THE BINDER IS ASKED WITH NO STATE (live, `state` null). PICK: no road of the page draws a hand so
 * (the page binds live only a screen of its flow, src/app/game.ts, and the flow answers the hand's screen only
 * over a ride's open hand, src/ui/flow.ts `runScreen`); it is how a test asks the binder "where no ride
 * stands", and tests/ui/level-up-head-rule.test.ts (clauses 3 and 4) holds that such a file comes back as it is
 * carried. That test is not turned (the lead's cap98). To undo the PICK: `state !== null &&` in the last line.
 * To undo: `hand`, `handAtRest`, their two uses below and the three imports they read.
 */
export function bound(screen: string, file: LayoutFile, state: State | null, ui: RunUi, live: boolean, sibling: (moment: string) => LayoutFile | null = () => null, view?: unknown, flashing?: string, route?: 'presenter', secondPad = true,
  upright?: false | 'driven' | ((stock: LayoutFile) => void)): LayoutFile {
  // SCREENS-run, 24; LR498 (6). The Pause before the last shade is the planning's example, not
  // part of the prompt. Over live play the dim is local (no such shade): bind the HUD as usual.
  if (live && state !== null && screen === LOST) {
    const at = file.elements.map((el) => el.dim === 'play').lastIndexOf(true);
    if (at >= 0) {
      const elements = structuredClone(file.elements.slice(at));
      const ground: InterruptedDim = elements[0]!;
      const under = interrupted(file, state, ui, view, flashing, route);
      if (under !== null) ground.interrupted = under;
      return { ...file, elements };
    }
  }
  // Accept the held ordinary form or an identical carried copy. Never
  // request a sibling here: that can put a different hand on hold.
  const native = route === 'presenter' && live && state !== null && screen === HAND_STANDARD.id &&
    file.shape === 'ipad' && file.text_scale === 1 && (ui as RunUiFacts).handMoment == null &&
    state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 1 && !underTrouble(sibling)
    ? loadedLayout(screen, HAND_STANDARD.moment, file.shape, 100) : null;
  const tablet = native !== null && (file === native || JSON.stringify(file) === JSON.stringify(native));
  // A finger reads the settled hand in place. Fit the same base as before
  // the press: the lesson gutter, face captions and field all precede the
  // sheet. Leave the native carrier and any refused fit to the stock path.
  if (typeof upright === 'function' && route === 'presenter' && live && state
      && screen === HAND_STANDARD.id && screen === file.screen_id && file.shape === 'upright_phone'
      && file.text_scale === 1 && !underTrouble(sibling)) {
    const facts = ui as RunUiFacts, detail = facts.handDetail, hand = state.run.overlay;
    if (detail && 'card' in detail && Number.isInteger(detail.card) && !facts.handFocus
        && hand?.kind === 'hand' && (hand.handNo === 1 || hand.handNo === 2) && hand.op === 1 && hand.cards[detail.card]
        && hand.cards.every(c => c.item && c.isNew && c.rank === 1 && !c.held)
        && facts.handMoment?.name === 'rest' && facts.handMoment.by === null
        && facts.handMoment.parts.cards.length === hand.cards.length && facts.lesson?.device === 'touch') {
      const room = LiveLesson.geometry(facts.lesson, state, facts);
      if (room?.textPct === 100 && room.window.deviceScale === 1) {
        const base: RunUiFacts = { ...facts, handDetail: null };
        const stock = bindOne(screen, file, state, base, live, sibling, view, flashing);
        const fitted = uprightGear(file, stock, state, base, 'live');
        if (fitted !== stock && handDetail(fitted.elements, { state, file: fitted }, detail)) {
          // The first hand may have a fitted owner. Give it the untouched
          // detail binding, not the sheet-free copy used to recover gear.
          upright(hand.handNo === 1 ? bindOne(screen, file, state, ui, live, sibling, view, flashing) : stock);
          return fitted;
        }
      }
    }
  }
  const ordinary = bindOne(screen, file, state, ui, live, sibling, view, flashing, tablet);
  // Only the unshaded presenter's own file. The stock callback belongs
  // to portrait; here its presence distinguishes live from driven.
  if ((upright === 'driven' || typeof upright === 'function') && route === 'presenter' && live && state
      && file.shape === 'ipad' && file.text_scale === 1 && screen === file.screen_id
      && (screen === HAND_STANDARD.id || screen === 'banish_confirm') && !underTrouble(sibling)) {
    const tools = tabletToolRows(file, ordinary, state, ui as RunUiFacts,
      upright === 'driven' ? 'driven' : 'live');
    if (tools !== ordinary) return tools;
  }
  if (tablet && state) return ordinaryTabletRows(ordinary, state, ui as RunUiFacts);
  if (upright !== false && route === 'presenter' && live && state && file.shape === 'upright_phone'
      && screen === file.screen_id && (screen === HAND_STANDARD.id || screen === 'banish_confirm') && !underTrouble(sibling)) {
    if (typeof upright === 'function') upright(ordinary);
    return uprightGear(file, ordinary, state, ui as RunUiFacts,
      upright === 'driven' ? 'driven' : upright ? 'live' : 'legacy', flashing);
  }
  if (live && state && file.shape === 'computer' && screen === file.screen_id && state.run.overlay?.kind === 'hand') {
    // The live presenter must start with stock. A refused projection
    // must never inherit an ordinary first-card receipt.
    const tympanum = route === 'presenter' ? null : ordinaryTympanum(file, ordinary, state, ui as RunUiFacts, sibling);
    if (tympanum) return tympanum;
    const guild = ordinaryGuild(file, ordinary, state, ui as RunUiFacts, route === 'presenter' && secondPad);
    if (guild) {
      // Only the small canonical question with all three duplicate ranks retired.
      // Keep that underlay even if the wave gear cannot clear the answer.
      if (route === 'presenter' && upright !== 'driven' && upright !== false && !underTrouble(sibling)
          && screen === 'banish_confirm' && file.text_scale === 1 && state.run.overlay.handNo === 1
          && guild.elements.filter((e, i) => e !== ordinary.elements[i]).length === 3)
        return ordinaryFirstGear(file, guild, state, ui as RunUiFacts, true, 'guild') ?? guild;
      return guild;
    }
    return secondNave(file, ordinary, state, ui as RunUiFacts)
      // Only the ordinary presenter and its identical tool-help rebind.
      ?? (file.text_scale === 1 && !underTrouble(sibling)
        ? ordinaryFirstGear(file, ordinary, state, ui as RunUiFacts, route === 'presenter')
          ?? earnedGear(file, ordinary, state, ui as RunUiFacts) : null)
      ?? ordinary;
  }
  if (route === 'presenter' && (upright === 'driven' || typeof upright === 'function') && live && state
      && screen === file.screen_id && file.shape === 'sideways_phone' && file.text_scale === 1.25
      && (screen === HAND_STANDARD.id || screen === 'banish_confirm') && !underTrouble(sibling)) {
    const projected = ordinaryTransept125(file, ordinary, state, ui as RunUiFacts, upright === 'driven' ? 'driven' : 'live', boundHandFrame, flashing);
    if (projected !== ordinary && typeof upright === 'function') upright(ordinary);
    return projected;
  }
  if (route === 'presenter' && typeof upright === 'function' && live && state
      && screen === file.screen_id && file.shape === 'sideways_phone' && file.text_scale === 1.5
      && (screen === HAND_STANDARD.id || screen === 'banish_confirm') && !underTrouble(sibling)) {
    const projected = ordinaryTransept150(file, ordinary, state, ui as RunUiFacts, boundHandFrame, flashing);
    if (projected !== ordinary) upright(ordinary);
    return projected;
  }
  if (live && state && file.shape === 'sideways_phone' && file.text_scale === 1 &&
      state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 2 && screen === file.screen_id) {
    if (route === 'presenter' && typeof upright === 'function' && screen === HAND_STANDARD.id &&
        (ui as RunUiFacts).handMoment?.name === 'entrance' && !underTrouble(sibling)) {
      const projected = openingTransept(file, ordinary, state, ui as RunUiFacts, sibling, view, boundHandFrame, flashing);
      if (projected !== ordinary) upright(ordinary);
      return projected;
    }
    return secondTransept(file, ordinary, state, ui as RunUiFacts, sibling, view, flashing);
  }
  return ordinary;
}

const LOST = 'controller_lost';

/** I5: ask the same flow, at the same instant, with only the interruption lifted. A ride holds the
 * forms of its family and Text size (src/app/forms.ts, rideForms). Without one, draw just the shade
 * and prompt: never borrow a previous ride's picture or the example. The chest summary can borrow
 * another Text size, and any sibling must be the interrupted screen's own, not Controller lost's. */
function interrupted(prompt: LayoutFile, state: State, facts: RunUi, view?: unknown, flashing?: string, route?: 'presenter'): LayoutFile | null {
  if (state.run.pause === null && state.run.overlay === null) return null;
  const ui = { ...facts, controllerLost: false };
  const { id, moment } = runScreen(state, ui);
  const pct = pctOf(prompt.text_scale);
  const sibling = (from: string): LayoutFile | null => loadedLayout(id, from, prompt.shape, pct);
  const file = sibling(formMoment(id, moment ?? id, prompt.shape, pct));
  if (file === null) return null;
  // LR370, 037:6. bindOne alone drops the first hand's wave slots. Reapply the
  // same ordinary layout on the held hand only; the prompt owns all input.
  if (route === 'presenter' && id === HAND_STANDARD.id && moment === HAND_STANDARD.moment && file.screen_id === id &&
      (file.shape === 'computer' || (file.shape === 'ipad' && (ui as RunUiFacts).handMoment == null)) && file.text_scale === 1 &&
      state.run.overlay?.kind === 'hand' && state.run.overlay.handNo === 1)
    return bound(id, file, state, ui, true, sibling, view, flashing, route, false);
  const whole = id === 'chest' ? chestFile(file, state, (from, scale) => loadedLayout(id, from, prompt.shape, pctOf(scale))) : file;
  return whole === null ? null : bindOne(id, whole, state, ui, true, sibling, view, flashing);
}

function bindOne(screen: string, file: LayoutFile, state: State | null, ui: RunUi, live: boolean, sibling: (moment: string) => LayoutFile | null, view?: unknown, flashing?: string, tabletPresenter = false): LayoutFile {
  // The line of what a Restart kept stands in the Found banner's file and place, by its own binder
  // (src/ui/kept-notice.ts): a screen has one binder by its file, and this notice has no file of its own.
  const binder = screen === KEPT_SCREEN && state !== null && keptMoment(state, ui) !== null ? bindKept : BINDERS[screen];
  // A hand on which no frame of the moment is said stands at rest: no centre of the top strip (row O3401).
  const hand = (HAND_SCREENS as readonly string[]).includes(screen);
  const handAtRest = (given: LayoutFile): LayoutFile => {
    const rest = handRestStrip(given.elements);
    return rest === given.elements ? given : { ...given, elements: rest };
  };
  if (!live || binder === undefined) return hand ? handAtRest(file) : file;
  const copy: LayoutFile = { ...file, elements: structuredClone(file.elements) };
  binder(copy.elements, { screen, state, ui, file: copy, carried: file, sibling, ...(tabletPresenter ? { tabletPresenter } : {}),
    ...(view === undefined ? {} : { view }), ...(flashing === undefined ? {} : { flashing }) });
  return hand && state !== null && ((ui as RunUiFacts).handMoment ?? null) === null ? handAtRest(copy) : copy;
}
