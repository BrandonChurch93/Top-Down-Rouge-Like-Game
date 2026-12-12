// P AND MENU ARE NO BACK ON THE SCREENS OUTSIDE A RIDE (the lead's order fr7m of Dec 10, 2026, 7:00 PM MT:
// "a failing test for each fault"; the lead's ruling fr7u of Dec 11, 2026, 12:06 AM MT, OPEN TWO: "P and Menu
// are no Back on the screens outside a ride: Back is Esc, B and Circle (l.259 there; exact rule I4); P and
// Menu pause a ride (l.266, l.280); on Title and Main the controllers Menu opens Settings (l.291)").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the Upgrades, the Store, the World Map, the Land view, the
// Loadout or the Settings he presses `P` (or `Menu` on a controller), the key that pauses a ride: the screen
// closes as if he had pressed Back. On Main `P` sends him to the Title.
//
// THE RULE. game-plan/GAME-PLAN-settings.md l.259: "Back | `Esc` | `B` | `Circle` | `B` (south face)"; l.266:
// "Pause / Menu | `Esc` or `P` | `Menu` | `Options` | `+`"; l.280: "Run HUD (live play) | Pause | ... | `Esc`
// or `P` | `Menu` or `B`"; l.291: "Title and Main menu ... `Esc` closes Resume/Abandon detail, else returns
// Main to Title | D-pad + `A`; `Menu` opens Settings; `B` closes open detail, else returns Main to Title".
//
// WHY, by reading (the tree of 9c7e249a): a key of the row Pause is said as the Pause on every ground, before
// Esc is read as Back (src/app/inputs/keyboard.ts, `keyIntent`: "Pause's keys first, on every ground"), so
// `Esc` and `P` are one word to the taker; and the taker takes the Pause and Back as one off the ride
// (src/app/inputs/intents.ts, `takeIntent`, `case 'pause': case 'back':` ... `return core.act(BACK)`).
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone, on the Main of a player who has cleared every level
// (./forge-page), with no ride begun and none kept:
//  (1) OWED: on each of the six screens above, and with the keyboard on Main, the key or the button of the
//      row Pause that is not Back's own changes nothing: the screen, its moment, its view and the focus
//      stand as they were. RED TODAY.
//  (2) CONTROL: on the same screens Back's own key or button leaves the screen.
//  (3) CONTROL: with a controller, on the Title and on Main, the button of the row Pause opens the Settings
//      (l.291).
// The keys and the buttons are found, not typed: Back's from the plan's table as src/data carries it
// (`planCaps`, `fixedPlaces`), Pause's from the rows' own (`ownKeys`, `ownButtons`); the presses are said
// by the page's own readers (`keyIntent`, `PadReader.read`) on the ground the page gives a screen with no
// ride.
// NOT HELD HERE: the wait for a land (tests/app/wait-back.test.ts holds it since the phone's Back says its
// own word, tests/app/phone-back-word.test.ts); the Settings opened from the Pause of a ride, the Pause itself and its prompts, a hand, a
// chest, the Victory and the Defeat (screens of a ride or after one); a key or a button the player set on
// the row Pause (Remap keys); the Stable, the Codex, the Outfitter and the prompts over the menus; a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, SETTINGS } from '../../src/app/core';
import { PAD, PadReader, fixedPlaces, ownButtons, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { PLAN_KEYS, ROW, capCode, keyIntent, ownKeys, planCaps } from '../../src/app/inputs/keyboard';
import { START, screens as LAND_SCREENS } from '../../src/ui/binders/land_view';
import { screens as LOADOUT_SCREENS } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT, STORE, UPGRADES, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { screens as SETTINGS_SCREENS } from '../../src/ui/binders/settings';
import { screens as STORE_SCREENS } from '../../src/ui/binders/store';
import { screens as TITLE_SCREENS } from '../../src/ui/binders/title';
import { screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import { ENTER, LANDS, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { forgePage } from './forge-page';
import { composed } from './helpers';
import { CELLS, KEYBOARD } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes many screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** Every level of every land cleared, so the Land view's START takes a press (tests/app/map-back-keeps-land-focused.test.ts has the same). */
const CLEARED = { clears: Object.fromEntries(LANDS.map((land) => [land.code, land.levels.map((l) => l.level)])) };

/** The plan's row of Back (l.259), by the word its first cell begins with. */
const PLAN_BACK = 'Back';
/** Back's own key (l.259), as the plan's table carries it. */
const BACK_KEYS = planCaps(PLAN_BACK, PLAN_KEYS.keyboard).map(capCode).filter((code): code is string => code !== null);
/** The keys of the row Pause with nothing set (l.266) that are not Back's own. */
const PAUSE_KEYS = (ownKeys()[ROW.pause] ?? []).map((cap) => (cap === null ? null : capCode(cap))).filter((code): code is string => code !== null && !BACK_KEYS.includes(code));
/** Back's own button, fixed (l.259, l.309), and the button of the row Pause with nothing set (l.266). */
const BACK_BUTTON = fixedPlaces().back;
const PAUSE_BUTTONS = (ownButtons()[ROW.pause] ?? []).map((cap) => (cap === null ? null : padPlace(cap))).filter((place): place is number => place !== null && place !== BACK_BUTTON);

/** A controller with these buttons down and its sticks at rest (tests/app/forge-page.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** The screens outside a ride and the presses that lead to each from Main, one after another. */
const ROADS: readonly { name: string; screens: readonly string[]; road: readonly string[] }[] = [
  { name: 'the Upgrades', screens: UPGRADES_SCREENS, road: [UPGRADES] },
  { name: 'the Store', screens: STORE_SCREENS, road: [STORE] },
  { name: 'the World Map', screens: MAP_SCREENS, road: [LEVEL_SELECT] },
  { name: 'the Land view', screens: LAND_SCREENS, road: [LEVEL_SELECT, ENTER] },
  { name: 'the Loadout', screens: LOADOUT_SCREENS, road: [LEVEL_SELECT, ENTER, START] },
  { name: 'the Settings', screens: SETTINGS_SCREENS, road: [SETTINGS] },
];
const MAIN = { name: 'Main', screens: MAIN_SCREENS, road: [] as readonly string[] };

/** A page on Main played by one device alone, with a focus that sees every picture from Main on. */
function page(window: string, device: (typeof CELLS)[number]['device'], at: string) {
  const { core } = forgePage(window, device, at, CLEARED);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen (src/app/game.ts). */
  const picture = (): string | null => focus.on(core.screen(), controls());
  picture();
  const take = (intents: readonly (Intent | null)[]): void => {
    picture();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    picture();
  };
  /** A key pressed on a screen with no ride: what the page's reader of the keys says of it (src/app/game.ts). */
  const key = (code: string): void => take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]);
  /** A fresh press of a button on a screen with no ride: what the page's reader of the controller says of it (src/app/game.ts, `pollPad`). */
  const button = (place: number): void => take(new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents);
  /** The key or the button, by the device that plays. */
  const hit = (keys: readonly string[], buttons: readonly number[]): void => (device === KEYBOARD ? key(keys[0]!) : button(buttons[0]!));
  /** A press on a control that takes one, by its id, and the picture after it. */
  const act = (id: string): void => {
    expect(core.act(id), `${at}: a press on ${id} on ${core.screen().id}`).toBe('screen');
    picture();
  };
  /** What stands: the screen, its moment, its view and the focus. */
  const stands = (): string => JSON.stringify({ screen: core.screen().id, moment: core.screen().moment ?? null, view: core.view() ?? null, focus: picture() });
  return { core, picture, hit, act, stands };
}

describe('the keys and the buttons the tests press are found (l.259, l.266)', () => {
  it('Back has a key of its own, and the row Pause one more that is not Back\'s; Back has a button, and the row Pause another', () => {
    expect(BACK_KEYS.length, 'Back\'s keys in the plan\'s table').toBeGreaterThan(0);
    expect(PAUSE_KEYS.length, 'the keys of the row Pause that are not Back\'s').toBeGreaterThan(0);
    expect(PAUSE_BUTTONS.length, 'the buttons of the row Pause that are not Back\'s').toBeGreaterThan(0);
  }, TEST_MS);
});

describe('P and Menu are no Back on the screens outside a ride (the lead\'s ruling fr7u, OPEN TWO; l.259, l.266, l.280, l.291)', () => {
  for (const { window, device } of CELLS) {
    const at = `${window}, a ${device} alone`;
    const mine = device === KEYBOARD ? [...ROADS, MAIN] : ROADS;

    for (const { name, screens, road } of mine) {
      it(`OWED, ${at}, ${name}: the key or the button of the row Pause that is not Back's changes nothing`, () => {
        const p = page(window, device, at);
        for (const id of road) p.act(id);
        expect(screens, `${at}: ${name} stands`).toContain(p.core.screen().id);
        const before = p.stands();
        p.hit(PAUSE_KEYS, PAUSE_BUTTONS);
        expect(p.core.screen().id, `${at}, ${name}: the screen after the press`).toBe(JSON.parse(before).screen);
        expect(p.stands(), `${at}, ${name}: what stands after the press`).toBe(before);
      }, TEST_MS);

      it(`CONTROL, ${at}, ${name}: Back's own key or button leaves the screen`, () => {
        const p = page(window, device, at);
        for (const id of road) p.act(id);
        expect(screens, `${at}: ${name} stands`).toContain(p.core.screen().id);
        p.hit(BACK_KEYS, [BACK_BUTTON]);
        expect(screens, `${at}, ${name}: the screen after Back`).not.toContain(p.core.screen().id);
      }, TEST_MS);
    }

    if (device !== KEYBOARD) {
      it(`CONTROL, ${at}, Main: the button of the row Pause opens the Settings (l.291)`, () => {
        const p = page(window, device, at);
        expect(MAIN_SCREENS, `${at}: Main stands`).toContain(p.core.screen().id);
        p.hit(PAUSE_KEYS, PAUSE_BUTTONS);
        expect(SETTINGS_SCREENS, `${at}: the screen after the press on Main`).toContain(p.core.screen().id);
      }, TEST_MS);

      it(`CONTROL, ${at}, the Title: the button of the row Pause opens the Settings (l.291)`, () => {
        const p = page(window, device, at);
        p.act(BACK);
        expect(TITLE_SCREENS, `${at}: the Title stands`).toContain(p.core.screen().id);
        p.hit(PAUSE_KEYS, PAUSE_BUTTONS);
        expect(SETTINGS_SCREENS, `${at}: the screen after the press on the Title`).toContain(p.core.screen().id);
      }, TEST_MS);
    }
  }
});
