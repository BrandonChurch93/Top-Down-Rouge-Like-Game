// BACK ON THE VICTORY AND ON THE DEFEAT GOES TO MAIN (the lead's order fr7m of Dec 10, 2026, 7:00 PM MT: "a
// failing test for each fault"; floor reader 7's fault 31).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. His ride has ended and the Victory or the Defeat stands. He
// presses `Esc`, or `B` on a controller, the way back of every screen: nothing happens. The one way to Main
// is to walk the focus to `MAIN MENU` and confirm.
//
// THE RULE. game-plan/SCREENS-run.md l.810: "Show four direct buttons: `NEXT LEVEL` ... `UPGRADES`, `RETRY`,
// and `MAIN MENU`. Back (`Escape`, controller `B`, Back arrow) goes to `MAIN MENU` (`LR28`,
// `game-plan/GAME-PLAN-exact-rules.md` I4)". game-plan/GAME-PLAN-exact-rules.md, the table of I4, l.171:
// "Victory | Main menu as a return route | Goes to Main; keeps an unread mount or ending continuation";
// l.173: "Defeat | Main menu as a return route | Goes to Main; receipt stays paid". game-plan/LEAD-RULINGS.md,
// LR28: "Every screen has a way back (Escape, B, the back arrow, the Android back gesture) to a named
// parent. In a run, back means Pause; on the card and chest screens it does nothing."
//
// WHY, by reading (the tree of 06e62e8c): with a ride ended the core answers the buttons of the results and
// nothing else, Back among the rest (src/app/core.ts, `actInRun`, `if (run.end !== null) { ... return 'none'; }`),
// and the taker of the keys and the buttons hands Back to the core as it is (src/app/inputs/intents.ts,
// `takeIntent`, `return core.act(BACK)`).
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Victory of the first ride's level ridden to its
// end on a field with no foe (./helpers `quietField`) and on the Defeat of a ride ended by a real death
// (./helpers `toDefeat`):
//  (1) OWED: Back's own key or button leaves the results for Main with no ride held, and what stands there
//      (the screen, its moment, its view with the wallet, the focus) is what stands for a twin of the same
//      seed who pressed `MAIN MENU`. RED TODAY.
//  (2) CONTROL: the twin's press on `MAIN MENU` goes to Main with no ride held.
// The keys and the buttons are found, not typed: Back's from the plan's table as src/data carries it
// (`planCaps`, `fixedPlaces`); the presses are said by the page's own readers (`keyIntent`,
// `PadReader.read`) on the ground the page gives a screen that is no live ride (src/app/game.ts, `ground`).
// NOT HELD HERE: the Victory of a lord's level (the mount or the ending still owed after Back, l.171); the
// key and the button of the row Pause on the results (nothing today, and no line of the plan read for
// them); the death moment before the Defeat; the Upgrades over the results (tests/app/results.test.ts,
// tests/app/main-back-returns-to-row.test.ts); the results of a recording played back; a Back arrow under a
// pointer (none is composed on the results today); a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { PAD, PadReader, fixedPlaces } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { PLAN_KEYS, capCode, keyIntent, planCaps } from '../../src/app/inputs/keyboard';
import { firstRideStart } from '../../src/sim/index';
import { screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { screens as RESULTS_SCREENS } from '../../src/ui/binders/results';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, quietField, toDefeat } from './helpers';
import { CELLS, KEYBOARD } from './pause-page';

/** The limit of a test of this file: it rides a whole level to its end, twice (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The Title's ride and the results' way to Main (src/app/core.ts answers both by these names). */
const RIDE = 'menu.title.ride';
const MAIN_MENU = 'run.result.main_menu';
/** The two ends of a ride, by the screens the results' binder names. */
const [VICTORY, DEFEAT] = RESULTS_SCREENS;
/** The plan's row of Back (game-plan/GAME-PLAN-settings.md l.259), by the word its first cell begins with. */
const PLAN_BACK = 'Back';
/** Back's own key (l.259), as the plan's table carries it, and Back's own button, fixed (l.259, l.309). */
const BACK_KEYS = planCaps(PLAN_BACK, PLAN_KEYS.keyboard).map(capCode).filter((code): code is string => code !== null);
const BACK_BUTTON = fixedPlaces().back;

/** A controller with these buttons down and its sticks at rest (tests/app/forge-page.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page on the Victory or on the Defeat of the first ride, played by one device alone. */
function page(window: string, device: (typeof CELLS)[number]['device'], at: string, end: typeof VICTORY | typeof DEFEAT) {
  const core = end === VICTORY ? makeCore(window, undefined, quietField) : makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device !== KEYBOARD });
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  picture();
  expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
  picture();
  if (end === VICTORY) {
    // The level's own length, twice over at most, as tests/app/next-open.test.ts rides it.
    const level = core.data.level(firstRideStart().level);
    const limit = level.lengthS * core.data.stepHz * 2;
    for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  } else {
    core.step();
    toDefeat(core);
  }
  expect(core.state()?.run.end ?? null, `${at}: the ride ended`).not.toBeNull();
  expect(core.screen().id, `${at}: the results stand`).toBe(end);
  picture();
  const take = (intents: readonly (Intent | null)[]): void => {
    picture();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    picture();
  };
  /** Back's own key or button, as the page's readers say it on a screen that is no live ride (src/app/game.ts). */
  const back = (): void =>
    take(device === KEYBOARD
      ? [keyIntent(BACK_KEYS[0]!, listens(core) ? 'listen' : 'page', false, core.bindings())]
      : new PadReader().read(pad([BACK_BUTTON]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents);
  /** A press on a control of the results, and the picture after it. */
  const act = (id: string): void => {
    expect(core.act(id), `${at}: a press on ${id} on ${core.screen().id}`).toBe('screen');
    picture();
  };
  /** What stands: the screen, its moment, its view and the focus. */
  const stands = (): string => JSON.stringify({ screen: core.screen().id, moment: core.screen().moment ?? null, view: core.view() ?? null, focus: picture() });
  return { core, back, act, stands };
}

describe('Back has a key and a button of its own (l.259)', () => {
  it('the plan\'s table names a key for Back, and the controller holds a button for it', () => {
    expect(BACK_KEYS.length, 'Back\'s keys in the plan\'s table').toBeGreaterThan(0);
    expect(Object.values(PAD), 'Back\'s button is a button of the controller').toContain(BACK_BUTTON);
  }, TEST_MS);
});

describe('Back on the Victory and on the Defeat goes to Main (SCREENS-run.md l.810; exact rules I4, l.171, l.173; LR28)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;
    for (const end of [VICTORY, DEFEAT]) {
      it(`CONTROL, ${at}, the ${end}: MAIN MENU goes to Main with no ride held`, () => {
        const twin = page(window, device, at, end);
        twin.act(MAIN_MENU);
        expect(MAIN_SCREENS, `${at}, the ${end}: the screen after MAIN MENU`).toContain(twin.core.screen().id);
        expect(twin.core.state(), `${at}, the ${end}: no ride is held after MAIN MENU`).toBeNull();
      }, TEST_MS);

      it(`OWED, ${at}, the ${end}: Back's own key or button goes to Main, as MAIN MENU does`, () => {
        const twin = page(window, device, at, end);
        twin.act(MAIN_MENU);
        const p = page(window, device, at, end);
        p.back();
        expect(MAIN_SCREENS, `${at}, the ${end}: the screen after Back`).toContain(p.core.screen().id);
        expect(p.core.state(), `${at}, the ${end}: no ride is held after Back`).toBeNull();
        expect(p.stands(), `${at}, the ${end}: what stands after Back is what stands after MAIN MENU`).toBe(twin.stands());
      }, TEST_MS);
    }
  }
});
