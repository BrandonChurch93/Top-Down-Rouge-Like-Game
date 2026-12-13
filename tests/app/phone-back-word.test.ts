// THE PHONE'S BACK SAYS BACK OFF A RIDE AND PAUSE IN ONE (the lead's ruling fr7w of Dec 11, 2026, 2:53 AM MT:
// "RULED, the phones Back word: the one line of the app builders game.ts (the phones Back says Back off a ride
// and Pause in one; exact rules I4, game-plan/GAME-PLAN-exact-rules.md l.147) is laid WITH your head, with a
// test under Node"; the screens app builder's word of Dec 11, 2026, 2:58 AM MT: "LENT, the one line of
// src/app/game.ts where the doorway's back says its word (the ride says Pause, off it Back), with a test under
// Node; put the choosing of the word where Node can reach it").
//
// WHAT A PLAYER WOULD MEET WHERE THIS FILE FAILS. On a phone whose system has a Back (Android), on the
// Upgrades, the Store, the World Map, the Settings or Main he presses Back and nothing happens: the page says
// the Pause's word for it on every screen (src/app/game.ts, the line of `wireDoorways`, on the tree of
// b79d2809), and since the keeper's row O3027 the Pause's word is nothing on the screens outside a ride
// (tests/app/pause-key-is-no-back-on-menus.test.ts). The fault sleeps today: the browser's doorway never says
// Back (src/app/doors.ts); it wakes with the store build.
//
// THE RULE. Exact rules I4 (l.147): "Escape, controller B, the visible Back arrow and Android Back use the
// same route below"; the table under it: "Run HUD | Live ride | Opens Pause and saves"; "Pause | Same live ride
// | Resumes"; "Level-up cards | Frozen ride | Does nothing"; "Main menu | Title | Returns to Title ... Escape,
// controller B and Android Back still return (LR124)"; "Upgrades | Main, Victory or Defeat | Returns to the
// exact opener".
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with touch:
//  (1) OWED: the page says ONE word for the phone's Back, the word of this file (`PHONE_BACK`), read in the
//      page's own line. RED TODAY.
//  (2) OWED: on the ride that word does what the Pause's does: the Pause stands. RED TODAY (Back alone is
//      nothing on the ride).
//  (3) CONTROL: off the ride it does what Back does, and leaves what Back leaves: on the Pause, on a hand at
//      rest, on Main, on the Upgrades, and in the wait for a land.
// NOT HELD HERE: the Title, where the phone's Back is handed to the system and no word is said
// (tests/app/doors.test.ts); a chest, the revive prompt, the Victory and the Defeat; a phone; a page.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { UPGRADES, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { screens as PAUSE_SCREENS } from '../../src/ui/binders/pause';
import { screens as TITLE_SCREENS } from '../../src/ui/binders/title';
import { screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { composed, handLimit, makeCore, toHand } from './helpers';
import { KEYBOARD, TOUCH } from './pause-page';

/** The limit of a test of this file: it rides to a hand and composes screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The word the page says for the phone's Back: Back, that on the ride opens the Pause. */
const PHONE_BACK = { kind: 'back', pauses: true } as Intent;
/** The same as the page writes it (src/app/game.ts). */
const PHONE_BACK_WRITTEN = "intent({ kind: 'back', pauses: true })";
/** The words of the key of Pause and of Back's own key (src/app/inputs/keyboard.ts). */
const PAUSE: Intent = { kind: 'pause' };
const BACK: Intent = { kind: 'back' };
const RIDE = 'menu.title.ride';
const PAUSE_CONTROL = 'pause';
const HAND = 'level_up';

/** What stands: where the core is, and every control with whether it takes a press (tests/app/wait-back.test.ts has the same). */
const stood = (core: Core): string => JSON.stringify({ screen: core.screen(), view: core.view() ?? null, controls: composed(core).controls.map((c) => [c.id, c.enabled]) });
/** A word said to the page, and where the rules of the ride took it (`input`), the step at which they answer. */
function say(core: Core, word: Intent): string {
  const answer = takeIntent(core, new Focus(), composed(core).controls, word);
  if (answer === 'input') core.step();
  return answer;
}

/** A ride of a first launch, live, at the step the Pause's control takes a press. */
function riding(window: string): Core {
  const core = makeCore(window);
  core.act(RIDE);
  let n = 0;
  while (!composed(core).controls.some((c) => c.id === PAUSE_CONTROL && c.enabled)) {
    if (n >= handLimit() || !core.step()) throw new Error(`${window}: the Pause's control took no press in ${n} steps of a ride`);
    n += 1;
  }
  expect(LIVE_SCREENS, `${window}: the ride is live`).toContain(core.screen().id);
  return core;
}
/** The Pause of that ride. */
function paused(window: string): Core {
  const core = riding(window);
  say(core, PAUSE);
  expect(core.screen().id, `${window}: the Pause stands`).toBe(PAUSE_SCREENS[0]);
  return core;
}
/** A hand of that ride, open and taking presses. */
function atHand(window: string): Core {
  const core = makeCore(window);
  toHand(core);
  expect(core.screen().id, `${window}: a hand stands`).toBe(HAND);
  return core;
}
/** Main of a returning player, and his Upgrades. */
const onMain = (window: string): Core => forgePage(window, KEYBOARD, `${window}, Main`).core;
function onUpgrades(window: string): Core {
  const core = onMain(window);
  expect(core.act(UPGRADES), `${window}: a press on the Upgrades' door`).toBe('screen');
  expect(UPGRADES_SCREENS, `${window}: the Upgrades stand`).toContain(core.screen().id);
  return core;
}
/** The wait for a land: the page asks the door, and no answer comes (tests/app/wait-back.test.ts). */
function waiting(window: string): Core {
  const core = makeCore(window);
  core.onLandAsk = () => { /* no answer */ };
  core.act(RIDE);
  expect(core.asking(), `${window}: the wait stands`).toBe(true);
  return core;
}

describe('the page says one word for the phone\'s Back (the lead\'s ruling fr7w; exact rules I4)', () => {
  it('OWED: the line of the page that hears the phone\'s Back says Back, that on the ride opens the Pause', () => {
    const page = readFileSync(new URL('../../src/app/game.ts', import.meta.url), 'utf8');
    const lines = page.split('\n').filter((line) => line.includes('wireDoorways('));
    expect(lines, 'the lines of the page that wire the phone\'s doorway').toHaveLength(1);
    expect(lines[0], 'the word the page says for the phone\'s Back').toContain(`back: () => { guarded(() => { ${PHONE_BACK_WRITTEN}; }); }`);
  }, TEST_MS);
});

describe('the phone\'s Back says Pause on a ride and Back off it (the lead\'s ruling fr7w; exact rules I4)', () => {
  for (const window of TOUCH) {
    it(`OWED, ${window}, the ride: the phone's Back opens the Pause, as the Pause's own word does`, () => {
      const core = riding(window);
      const twin = riding(window);
      const answer = say(twin, PAUSE);
      expect(twin.screen().id, `${window}: the screen after the Pause's word on the ride`).toBe(PAUSE_SCREENS[0]);
      expect(say(core, PHONE_BACK), `${window}: the phone's Back on the ride`).toBe(answer);
      expect(core.screen().id, `${window}: the screen after the phone's Back on the ride`).toBe(PAUSE_SCREENS[0]);
      expect(stood(core), `${window}: what stands after the phone's Back on the ride`).toBe(stood(twin));
    }, TEST_MS);

    const OFF: readonly { name: string; at: (window: string) => Core; leaves: boolean; to?: readonly string[] }[] = [
      { name: 'the Pause', at: paused, leaves: true, to: LIVE_SCREENS },
      { name: 'a hand at rest', at: atHand, leaves: false },
      { name: 'Main', at: onMain, leaves: true, to: TITLE_SCREENS },
      { name: 'the Upgrades', at: onUpgrades, leaves: true, to: MAIN_SCREENS },
    ];
    for (const { name, at, leaves, to } of OFF) {
      it(`CONTROL, ${window}, ${name}: the phone's Back does what Back does${leaves ? '' : ', and that is nothing'}`, () => {
        const core = at(window);
        const twin = at(window);
        const before = stood(core);
        const answer = say(twin, BACK);
        expect(say(core, PHONE_BACK), `${window}, ${name}: the phone's Back`).toBe(answer);
        expect(stood(core), `${window}, ${name}: what stands after the phone's Back`).toBe(stood(twin));
        expect(stood(core) !== before, `${window}, ${name}: the phone's Back changed what stands`).toBe(leaves);
        if (to !== undefined) expect(to, `${window}, ${name}: the screen after the phone's Back`).toContain(core.screen().id);
      }, TEST_MS);
    }

    it(`CONTROL, ${window}, the wait for a land: the phone's Back lets the press go, as Back does`, () => {
      const core = waiting(window);
      const twin = waiting(window);
      expect(say(core, PHONE_BACK), `${window}, the wait: the phone's Back`).toBe(say(twin, BACK));
      expect(twin.asking(), `${window}: the wait after Back`).toBe(false);
      expect(core.asking(), `${window}: the wait after the phone's Back`).toBe(false);
      expect(core.state(), `${window}: no ride is begun`).toBeNull();
      expect(stood(core), `${window}, the wait: what stands after the phone's Back`).toBe(stood(twin));
    }, TEST_MS);
  }
});
