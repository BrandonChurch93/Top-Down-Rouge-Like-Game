// BACK ON THE VICTORY AND ON THE DEFEAT GOES TO THE MAIN MENU.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.147 (I4): "Escape, controller B, the visible Back arrow and
// Android Back use the same route below"; the table's rows l.171, "Victory | Main menu as a return route | Goes
// to Main; keeps an unread mount or ending continuation", and l.173, "Defeat | Main menu as a return route |
// Goes to Main; receipt stays paid". (The table's other rows of a result: l.172 Mount won and l.174 Upgrades,
// the second held by tests/app/results.test.ts.) No line of game-plan/SCREENS-run.md or of
// GAME-PLAN-settings.md l.290 that I found says Back does nothing on a result.
//
// WHAT MAIN DOES (MEASURED by a probe not kept, then by this file): on the Victory and on the Defeat the Back
// input answers `none` and the result stands. READ: src/app/inputs/intents.ts `takeIntent`, the cases `pause`
// and `back`, send `core.act(BACK)` there; src/app/core.ts `actInRun`, the branch of a run that has ended,
// names Retry, Next, Continue, Upgrades and Main menu and no Back.
//
// Asked here, in the four windows, by the door every Back input of the page takes (`takeIntent`; the word of
// each input: MENDED, below; the controller's B outside a ride is the intent `back`, src/app/inputs/gamepad.ts),
// on a Defeat by a real death
// (./helpers `toDefeat`) and on the Victory of the first level ridden to its end on a quiet field (as
// tests/app/results.test.ts rides it):
//   THE CONTROL: the result stands with MAIN MENU live, and the press of MAIN MENU goes to the Main menu with
//     no run held;
//   THE CLAUSE: each Back input is taken, and then what stands (the screen, its view, every control and whether
//     it takes a press, no run held) is what stands after the press of MAIN MENU on a twin.
// RED AT ITS MAKING on main caf5e0f3: a FAILING TEST, tests alone, no file of src.
//
// MENDED Dec 11, 2026 (a fault of this file, mine): its first case sent the Pause's word (`{ kind: 'pause' }`)
// and named it "Escape and the phone's Back". That was what the page said for both when the file was written.
// Since then, on the screens app builder's line (READ on 5ed8cb02): Escape off a ride says Back
// (src/app/inputs/keyboard.ts `keyIntent`; the keeper's row O3027, the lead's ruling fr7u: "P and Menu are no
// Back on the screens outside a ride: Back is Esc, B and Circle"); the phone's Back says Back with `pauses`
// (src/app/game.ts `wireDoorways`; the lead's ruling fr7w; tests/app/phone-back-word.test.ts); and the Pause's
// word is nothing on the Victory and on the Defeat (the lead's ruling fr7zw (2), row O3166;
// tests/app/pause-key-is-no-back-after-a-ride.test.ts). So the old first case asked what the rulings forbid,
// and failed in the four windows on both results (MEASURED on 5ed8cb02: 8 failed of 24) beside a green test
// that says the contrary. It now asks each Back input by the word the page says for it: Escape by the
// keyboard's own reader (`keyIntent('Escape', 'page')`: a result is no ride's ground and no hand, src/app/game.ts
// `ground`), the phone's Back by Back with `pauses` (written through a cast, so that the file is also read on
// a main whose `Intent` has no such word yet: there it is a Back like B's), and the controller's B as before.
// The Pause's word is asked here no more.
// NOT ASKED HERE: the receipt and the unread mount or ending the rows name (the store's; the twin's press is the
// measure of "Goes to Main" here), the Mount won, a lord's Victory, the visible Back arrow (the results draw
// none that I found), the built page.
// No number of the game is typed: the windows are the showcase's, the level and its length the data's.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { firstRideStart } from '../../src/sim/index';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, quietField, toDefeat } from './helpers';

const MAIN_MENU = 'run.result.main_menu';
const MAIN = 'main_menu';
/** The Back inputs of the page, by the intent each sends. */
const BACKS: readonly { name: string; intent: Intent | null }[] = [
  { name: 'Escape (the word the keyboard says for it off a ride: `keyIntent`)', intent: keyIntent('Escape', 'page') },
  { name: 'the phone\'s Back (the intent `back` with `pauses`)', intent: { kind: 'back', pauses: true } as Intent },
  { name: 'the controller\'s B (the intent `back`)', intent: { kind: 'back' } },
];

/** A ride of the first level ended by a real death: the Defeat. */
function lost(window: string): Core {
  const core = makeCore(window);
  core.act('menu.title.ride');
  core.step();
  toDefeat(core);
  return core;
}
/** The first level ridden to its end on a quiet field: the Victory. */
function won(window: string): Core {
  const core = makeCore(window, undefined, quietField);
  core.act('menu.title.ride');
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * WINDOWS.length;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  return core;
}
const RESULTS: readonly { screen: string; route: string; make: (window: string) => Core }[] = [
  { screen: 'defeat', route: 'death', make: lost },
  { screen: 'victory', route: 'clear', make: won },
];
/** What stands: where the core is, whether a run is held, and every control with whether it takes a press. */
const stood = (core: Core): string => JSON.stringify({ screen: core.screen(), view: core.view() ?? null, run: core.state() !== null, controls: composed(core).controls.map((c) => [c.id, c.enabled]) });

describe('Back on the Victory and on the Defeat goes to the Main menu (exact-rules l.147 I4, l.171, l.173)', () => {
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  for (const window of WINDOWS) {
    for (const result of RESULTS) {
      /** The twin: the same result, MAIN MENU pressed. */
      const pressed = (): Core => {
        const core = result.make(window);
        expect(core.act(MAIN_MENU), 'the press of MAIN MENU').toBe('screen');
        core.step();
        return core;
      };

      it(`${window}, ${result.screen}: the control: the result stands with MAIN MENU live, and its press goes to the Main menu with no run held`, () => {
        const core = result.make(window);
        expect(core.screen().id).toBe(result.screen);
        expect(core.state()!.run.end?.route).toBe(result.route);
        expect(composed(core).controls.some((c) => c.id === MAIN_MENU && c.enabled), 'MAIN MENU is live').toBe(true);
        const twin = pressed();
        expect(twin.screen().id).toBe(MAIN);
        expect(twin.state(), 'no run held').toBeNull();
      }, RIDES_LOOP_MS);

      for (const back of BACKS) {
        it(`${window}, ${result.screen}: ${back.name} goes to the Main menu, as the press of MAIN MENU does`, () => {
          const core = result.make(window);
          expect(core.screen().id).toBe(result.screen);
          expect(back.intent, 'the input says a word').not.toBeNull();
          const took = takeIntent(core, new Focus(), composed(core).controls, back.intent!);
          core.step();
          expect(took, `the Back input is taken (the screen is ${JSON.stringify(core.screen())})`).toBe('screen');
          expect(core.screen().id).toBe(MAIN);
          expect(stood(core)).toBe(stood(pressed()));
        }, RIDES_LOOP_MS);
      }
    }
  }
});
