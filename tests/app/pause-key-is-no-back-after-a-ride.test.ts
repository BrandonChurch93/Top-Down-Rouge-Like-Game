// P AND MENU ARE NO BACK ON THE SCREENS AFTER A RIDE, NOR ON THE SETTINGS OPENED FROM A PAUSE (the lead's
// ruling fr7zw of Dec 11, 2026, 12:41 PM MT, (2): "P AND MENU AFTER A RIDE: A FAULT, small. fr7u stands and
// reaches the screens after a ride has ended: on Victory, Defeat, the Mount reveal, the Ending, the Credits
// and on the Forge opened from them, P and Menu do nothing; the plan names Esc and B alone there (l.290,
// l.293). P and Menu are a road back ONLY in the Pause and its Leave and Restart confirms (l.288). ... on the
// Settings opened from a Pause, P and Menu do nothing (l.297 names Esc and B alone; a working pick by the rows
// letter). The plate of a stopped ride keeps its own rule and is not touched"; the keeper's row O3166).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. His ride has ended. On the Upgrades opened from the Victory or
// the Defeat, on the Mount reveal, on the Ending or on the Credits he presses `P` (or `Menu` on a
// controller), the key that pauses a ride: the screen closes as if he had pressed Back. In a Pause he opens
// the Settings and presses the same key: the Settings close; on the Credits or on Remap keys opened from
// those Settings, the same.
//
// THE RULE. game-plan/GAME-PLAN-settings.md l.288: "Pause and Leave/Restart confirm | ... | `Esc`/`P` resumes
// or cancels confirm (LR59)"; l.290: "Victory, Defeat, Mount reveal, Ending, Credits | ... | Arrows/`Tab` +
// `Enter`/`Space` or click; `Esc` returns on Credits (Exact Rules I4), and from the Mount reveal to its
// Victory with the reveal still pending (LR451) | D-pad + `A`; `B` returns on Credits ..."; l.293: "Upgrades
// (Forge) | ... | `Esc` returns to opener (Main, Victory or Defeat) | D-pad + `A`; `B` returns to opener";
// l.297: "Settings and Save modals | ... | `Esc` returns to opener or cancels modal | ... `B` returns to
// opener or cancels modal". The rows of the screens after a ride and of the Settings name `Esc` and `B`
// alone; `P` and `Menu` are named in the Pause's row alone.
//
// WHY, by reading (the tree of 9fa3fcf9): the taker takes the Pause's word and Back as one off the ride
// (src/app/inputs/intents.ts, `takeIntent`, `case 'pause': case 'back':` ... `return core.act(BACK)`), and
// floor reader 7's own cure of fault 29 (the keeper's row O3027) stops the Pause's word only where no ride is
// held (`intent.kind === 'pause' && core.state() === null`), by a PICK it marks: "the Settings opened from a
// Pause ... and the screens after a ride take the Pause's word as they did". The ruling above ends that pick
// for those screens; the plate of a stopped ride keeps it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase with a keyboard alone and on
// each window with touch with a controller alone (./pause-page, `CELLS`):
//  (1) OWED: on the Defeat and on the Upgrades opened from it; on the Victory of the last land's lord, on the
//      Upgrades opened from it, on the Mount reveal, on the Ending and on the Credits of that Victory's road;
//      on the Settings opened from the Pause of a ride, and on the two screens those Settings open over a
//      ride (the Credits and Remap keys; Import and Delete take no press there, src/app/roads.ts,
//      `NOT_IN_RUN`): each key and each button of the row Pause that is not Back's own changes nothing: the
//      screen, its moment, its view and the focus stand as they were. RED TODAY on all but the Victory and
//      the Defeat themselves.
//      PICK (the ruling names "the Settings opened from a Pause"; l.297's row is "Settings and Save modals"
//      and l.290 names the Credits): the screens opened from those Settings are held as the Settings are, by
//      the ruling's "P and Menu are a road back ONLY in the Pause and its Leave and Restart confirms". To
//      undo: the two last rows of `SCREENS` out.
//  (2) CONTROL: Back's own key or button returns from the Upgrades to the Defeat, and from the Settings to
//      the Pause.
//  (3) GUARD: in the Pause the key or the button of the row Pause that is not Back's still resumes the ride
//      (l.288).
// The keys and the buttons are found, not typed: Back's from the plan's table as src/data carries it
// (`planCaps`, `fixedPlaces`), Pause's from the rows' own (`ownKeys`, `ownButtons`); the presses are said by
// the page's own readers (`keyIntent`, `PadReader.read`) on the ground the page gives a screen that is no
// live ride. The last lord's Victory is laid as tests/app/ending-road.test.ts lays it (`lastWon`).
// NOT HELD HERE: the plate of a stopped ride (tests/app/ride-fault.test.ts, "the one action is reached by
// every input the game takes"); the Pause's Leave and Restart confirms (tests/app/pause-prompt-*.test.ts);
// the screens with no ride (tests/app/pause-key-is-no-back-on-menus.test.ts); a hand, a chest, the revive
// prompt; a Victory that is not the last lord's and a Mount reveal with no Ending behind it; the prompts
// over the Settings off a ride (Delete save, Import); a slot of Remap keys that listens (the next key is the
// slot's); a key or a button the player set on the row Pause; a page.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { PAD, PadReader, fixedPlaces, ownButtons, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { PLAN_KEYS, ROW, capCode, keyIntent, ownKeys, planCaps } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONTINUE as ENDING_CONTINUE, CREDITS, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { CONTINUE as MOUNT_CONTINUE, screens as MOUNT_SCREENS } from '../../src/ui/binders/mount_won';
import { screens as REMAP_SCREENS } from '../../src/ui/binders/remap_keys';
import { CONTINUE } from '../../src/ui/binders/results';
import { screens as SETTINGS_SCREENS } from '../../src/ui/binders/settings';
import { screens as UPGRADES_SCREENS } from '../../src/ui/binders/upgrades';
import { LANDS } from '../../src/ui/binders/world_map';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, makeCore, quietField, toDefeat, windowOf } from './helpers';
import { CELLS, CONTROLLER, KEYBOARD, PAUSE, pausePage } from './pause-page';

type Device = (typeof CELLS)[number]['device'];

/** The limit of a test of this file: it rides a knight to the end of a ride and composes its screens (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
/** The row of the plan's table that names Back (game-plan/GAME-PLAN-settings.md l.259). */
const PLAN_BACK = 'Back';
/** Back's own keys, by the plan's table (l.259). */
const BACK_KEYS = planCaps(PLAN_BACK, PLAN_KEYS.keyboard).map(capCode).filter((code): code is string => code !== null);
/** The keys of the row Pause that are not Back's (l.266). */
const PAUSE_KEYS = (ownKeys()[ROW.pause] ?? []).map((cap) => (cap === null ? null : capCode(cap))).filter((code): code is string => code !== null && !BACK_KEYS.includes(code));
/** Back's own button (l.259, l.309). */
const BACK_BUTTON = fixedPlaces().back;
/** The buttons of the row Pause that are not Back's (l.266). */
const PAUSE_BUTTONS = (ownButtons()[ROW.pause] ?? []).map((cap) => (cap === null ? null : padPlace(cap))).filter((place): place is number => place !== null && place !== BACK_BUTTON);
/** The Title's road to a ride, the screens of a ride's end and their controls, as tests/app/flow.test.ts and tests/app/form-refused.test.ts press them. */
const RIDE = 'menu.title.ride';
const DEFEAT = 'defeat';
const VICTORY = 'victory';
const UPGRADES = 'run.result.upgrades';
/** The Pause's way to the Settings (tests/app/flow.test.ts). */
const PAUSE_SETTINGS = 'run.pause.settings';
const MOUNT_WON = MOUNT_SCREENS[0];
const ENDING = ENDING_SCREENS[0];
/** The road of the last lord's Victory: each screen by the one button its binder names for the way on (tests/app/ending-road.test.ts). */
const WAYS: Readonly<Record<string, string>> = { [VICTORY]: CONTINUE, [MOUNT_WON]: MOUNT_CONTINUE, [ENDING]: ENDING_CONTINUE };

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/**
 * The page over a core, played by one device alone: the app's core with the app's own Focus beside it, told
 * as src/app/game.ts tells it: a picture tells the focus the screen; a key or a button is read by the app's
 * readers and taken by `takeIntent`; a frame of the page follows every press.
 */
function played(core: Core, device: Device, at: string) {
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const picture = (): string | null => focus.on(core.screen(), controls());
  picture();
  const take = (intents: readonly (Intent | null)[]): void => {
    picture();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    core.step();
    picture();
  };
  const key = (code: string): void => take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]);
  const button = (place: number): void => take(new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents);
  /** A control of the screen pressed, and the frame after it. */
  const open = (control: string, screens: readonly string[]): void => {
    expect(core.act(control), `${at}: ${control} on ${core.screen().id}`).not.toBe('none');
    take([]);
    expect(screens, `${at}: after ${control}`).toContain(core.screen().id);
  };
  /** What stands: the screen, its moment, its view and the focus. */
  const stands = (): string => JSON.stringify({ screen: core.screen().id, moment: core.screen().moment ?? null, view: core.view() ?? null, focus: picture() });
  /** The presses of the device, each named: the keys given with a keyboard, the buttons with a controller. */
  const presses = (keys: readonly string[], buttons: readonly number[]): { name: string; press: () => void }[] =>
    device === KEYBOARD
      ? keys.map((code) => ({ name: code, press: () => key(code) }))
      : buttons.map((place) => ({ name: `button ${place}`, press: () => button(place) }));
  return { core, take, open, stands, presses };
}
type Page = ReturnType<typeof played>;

/** A page on the Defeat of a ride. */
function lost(window: string, device: Device, at: string): Page {
  const core = makeCore(window);
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  expect(core.act(RIDE), `${at}: the ride`).toBe('screen');
  core.step();
  toDefeat(core);
  expect(core.screen().id, `${at}: the Defeat`).toBe(DEFEAT);
  return played(core, device, at);
}

/**
 * A page on the Victory of the last land's lord, fallen for the first time, on a store with every other
 * level of the campaign laid as cleared (tests/app/ending-road.test.ts, `lastWon`), walked on along its road
 * to the screen named.
 */
async function won(window: string, device: Device, at: string, to: string): Promise<Page & { saves: Saves }> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.setAttached({ keyboard: device === KEYBOARD, controller: device === CONTROLLER });
  const last = LANDS[LANDS.length - 1]!;
  const lastLevel = last.levels[last.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
  const level = levelId({ land: last.number, level: lastLevel });
  core.rideAt(level, true);
  const state = core.state()!;
  const lord = lordSection(core.data, last.number);
  expect(lord.mount, `${at}: ${lord.name} gives a mount`).not.toBeNull();
  state.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.screen().id, `${at}: the Victory`).toBe(VICTORY);
  await saves.retry();
  const page = played(core, device, at);
  for (let way = WAYS[core.screen().id], n = 0; core.screen().id !== to && way !== undefined && n <= Object.keys(WAYS).length; way = WAYS[core.screen().id], n += 1) {
    expect(core.act(way), `${at}: ${way} on ${core.screen().id}`).toBe('screen');
    await saves.retry();
    page.take([]);
  }
  expect(core.screen().id, `${at}: the road reaches ${to}`).toBe(to);
  return { ...page, saves };
}

/** A page on the Settings opened from the Pause of a ride just begun. */
function settingsOfPause(window: string, device: Device, at: string): Page {
  const page = played(pausePage(window, device, at).core, device, at);
  page.open(PAUSE_SETTINGS, SETTINGS_SCREENS);
  return page;
}

/**
 * A page on a screen that those Settings open: the row that opens it is found under the Settings' tabs, each
 * opened in its turn (src/app/roads.ts, `SETTINGS_OPENS`), and pressed.
 */
function fromSettingsOfPause(window: string, device: Device, at: string, screen: string): Page {
  const page = settingsOfPause(window, device, at);
  const row = Object.entries(SETTINGS_OPENS).find(([, opens]) => opens === screen)![0];
  const controls = () => composed(page.core).controls;
  const tabs = [...new Set(controls().map((c) => c.id).filter((id) => SETTINGS_TAB.test(id)))];
  for (const tab of tabs) {
    if (controls().some((c) => c.id === row && c.enabled)) break;
    page.core.act(tab);
    page.take([]);
  }
  page.open(row, [screen]);
  return page;
}

/** The screens where the Pause's key and button are owed to do nothing, each with the page that stands on it. */
const SCREENS: readonly { name: string; line: string; page: (window: string, device: Device, at: string) => Promise<Page> | Page }[] = [
  { name: 'the Defeat', line: 'l.290', page: lost },
  { name: 'the Upgrades opened from the Defeat', line: 'l.293', page: (w, d, at) => { const p = lost(w, d, at); p.open(UPGRADES, UPGRADES_SCREENS); return p; } },
  { name: 'the Victory of the last lord', line: 'l.290', page: (w, d, at) => won(w, d, at, VICTORY) },
  { name: 'the Upgrades opened from that Victory', line: 'l.293', page: async (w, d, at) => { const p = await won(w, d, at, VICTORY); p.open(UPGRADES, UPGRADES_SCREENS); return p; } },
  { name: 'the Mount reveal', line: 'l.290', page: (w, d, at) => won(w, d, at, MOUNT_WON) },
  { name: 'the Ending', line: 'l.290', page: (w, d, at) => won(w, d, at, ENDING) },
  { name: 'the Credits', line: 'l.290', page: (w, d, at) => won(w, d, at, CREDITS) },
  { name: 'the Settings opened from a Pause', line: 'l.297', page: settingsOfPause },
  { name: 'the Credits opened from the Settings of a Pause', line: 'l.290', page: (w, d, at) => fromSettingsOfPause(w, d, at, CREDITS) },
  { name: 'Remap keys opened from the Settings of a Pause', line: 'l.297', page: (w, d, at) => fromSettingsOfPause(w, d, at, REMAP_SCREENS[0]) },
];

describe('the keys and the buttons the tests press are found (l.259, l.266)', () => {
  it('Back has a key of its own, and the row Pause one more that is not Back\'s; Back has a button, and the row Pause another', () => {
    expect(BACK_KEYS.length).toBeGreaterThan(0);
    expect(PAUSE_KEYS.length).toBeGreaterThan(0);
    expect(PAUSE_BUTTONS.length).toBeGreaterThan(0);
  }, TEST_MS);
});

describe('P and Menu are no Back on the screens after a ride, nor on the Settings opened from a Pause (the lead\'s ruling fr7zw, (2); l.288, l.290, l.293, l.297)', () => {
  for (const { window, device } of CELLS) {
    for (const { name, line, page } of SCREENS) {
      const at = `${window}, ${device}, ${name}`;
      it(`OWED, ${at} (${line}): the key or the button of the row Pause that is not Back's changes nothing`, async () => {
        const p = await page(window, device, at);
        // A frame with no press changes nothing: what stands is read after it.
        p.take([]);
        const before = p.stands();
        p.take([]);
        expect(p.stands(), `${at}: a frame with no press`).toBe(before);
        const astray: string[] = [];
        for (const { name: pressed, press } of p.presses(PAUSE_KEYS, PAUSE_BUTTONS)) {
          press();
          if (p.stands() !== before) { astray.push(`${pressed}: ${p.core.screen().id}/${p.core.screen().moment ?? ''}`); break; }
        }
        expect(astray, `${at}: the presses of the row Pause after which the screen no longer stands as it was`).toEqual([]);
      }, TEST_MS);
    }

    const cell = `${window}, ${device}`;
    it(`CONTROL, ${cell}: Back's own key or button returns from the Upgrades to the Defeat (l.293)`, () => {
      const p = lost(window, device, cell);
      p.open(UPGRADES, UPGRADES_SCREENS);
      p.presses(BACK_KEYS, [BACK_BUTTON])[0]!.press();
      expect(p.core.screen().id, `${cell}: after Back`).toBe(DEFEAT);
    }, TEST_MS);

    it(`CONTROL, ${cell}: Back's own key or button returns from the Settings to the Pause (l.297)`, () => {
      const p = settingsOfPause(window, device, cell);
      p.presses(BACK_KEYS, [BACK_BUTTON])[0]!.press();
      expect(p.core.screen().id, `${cell}: after Back`).toBe(PAUSE);
    }, TEST_MS);

    it(`GUARD, ${cell}: in the Pause the key or the button of the row Pause that is not Back's resumes the ride (l.288)`, () => {
      const p = played(pausePage(window, device, cell).core, device, cell);
      expect(p.core.screen().id, `${cell}: the Pause`).toBe(PAUSE);
      p.presses(PAUSE_KEYS, PAUSE_BUTTONS)[0]!.press();
      expect(LIVE_SCREENS, `${cell}: after the Pause's key or button the ride is live (${p.core.screen().id})`).toContain(p.core.screen().id);
    }, TEST_MS);
  }
});
