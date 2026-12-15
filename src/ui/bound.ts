/// <reference types="vite/client" />
// The layout of a screen with the run's content laid over it. Every file of src/ui/binders/ is a binder:
// it exports `screens` (the screen ids it binds) and `bind` (src/ui/bind.ts, Binder). A file is found by
// being there: nothing is listed by hand, so two people add binders without touching one file.
import type { BinderModule } from './bind';
import { handRestStrip } from './binders/hand-parts';
import { screens as HAND_SCREENS } from './binders/level_up';
import type { State } from '../sim/contract/index';
import { bindScreenCaps, screenElements } from './device-caps';
import type { RunUi } from './flow';
import { KEPT_SCREEN, bindKept, keptMoment } from './kept-notice';
import type { LayoutFile } from './layouts';
import type { RunUiFacts } from './run-moments';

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
 * The file as it stands when the screen was opened from outside at a fixed moment (live false); else a copy with the binder's content, laid on the moment of the device used last and with its caps where `moment` names the moment the file is of. The file itself is never changed.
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
export function bound(screen: string, file: LayoutFile, state: State | null, ui: RunUi, live: boolean, sibling: (moment: string) => LayoutFile | null = () => null, view?: unknown, flashing?: string, moment?: string): LayoutFile {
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
  // THE CAPS OF EVERY SCREEN FOLLOW THE DEVICE USED LAST (rows O3154 to O3158; src/ui/device-caps.ts), where
  // the caller hands the name of the moment the file is of: the screen is bound on the moment the data's
  // builder laid for that device where one is carried (`screenElements`), and after the binder its caps bear
  // the letters the app says (`bindScreenCaps`).
  const copy: LayoutFile = { ...file, elements: moment === undefined ? structuredClone(file.elements) : screenElements(file, { ui, sibling }, moment) };
  binder(copy.elements, { screen, state, ui, file: copy, carried: file, sibling, ...(view === undefined ? {} : { view }), ...(flashing === undefined ? {} : { flashing }) });
  if (moment !== undefined) bindScreenCaps(copy.elements, { ui });
  return hand && state !== null && ((ui as RunUiFacts).handMoment ?? null) === null ? handAtRest(copy) : copy;
}
