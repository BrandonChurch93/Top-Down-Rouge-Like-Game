// THE CAPS OF THE SCREENS THAT NO RED NAMES YET ARE THE CAPS OF THE DEVICE LAST USED
// (floor reader 8's own pick by RULE 24 (6), named to the keeper, the lead and the third screens' helper on
// Dec 11, 2026, 1:21 PM MT; beside row O3150, floor reader 7's reds of the Settings, the Pause, the hand and the
// chest, and rows O3154 to O3158, floor reader 2's of the World map, the Loadout, the Outfitter, the Stable and
// the Store. This file holds the screens neither names.)
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device family's
// short label"; its table l.256 to l.266 (Confirm, Back, Previous tab, Next tab, each with its key and its
// button in the three families). game-plan/LEAD-RULINGS.md LR402: "Key caps and controller caps show on menus
// whenever a keyboard or a controller is the device last used, on every shape; with touch last used, none."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He holds a controller and no keyboard. On the computer the Credits
// say Esc; Delete save and Import save, over the Settings, say Q, E and Esc; Mount won, the ending and the
// Credits' first viewing say Enter and Esc. He holds none of these keys. On the iPad, with a keyboard or with a
// controller, the Credits, Mount won, the ending and the Credits' first viewing draw no cap at all.
//
// WHAT IS HELD, under Node, on the wide window and the iPad of config/showcase.json:
//   THE READER (control): on the iPad, Remap keys with a PlayStation controller told draws that controller's
//      caps today, its ring and its cross among them, which are marks drawn by code and no words
//      (src/ui/compose.ts `CODE_MARKS`): this file's reader of caps reads both.
//   A. THE SCREENS A ROW OF THE SETTINGS OPENS, from a returning player's Title: the Credits, which stand alone,
//      and Delete save and Import save, which are prompts over the Settings and bear the Settings' legend under
//      their shade.
//   B. THE ROAD AFTER THE LAST LORD'S FIRST VICTORY (the making of tests/app/ending-road.test.ts): Mount won, the
//      ending, the Credits' first viewing.
//   On each:
//   1. a keyboard alone, the device last used: each cap drawn is a key of the plan's table; on a screen that
//      stands alone caps ARE drawn (holds today on the computer; fails on the iPad);
//   2. a controller alone, the device last used, in each family of the row Button prompts: each cap drawn is a
//      cap of that controller; on a screen that stands alone caps ARE drawn, and on the computer they are, by
//      the table's rows, the buttons of the keys the keyboard draws there (fails on both windows);
//   3. on A, there too (holds today): the family's Back button leaves the screen, so the button is right;
//   4. touch last used, on the iPad: no cap is drawn (holds today: the bound on a cure).
//   C. REMAP KEYS' OWN LEGEND (opened by its row of the Settings): the caps of the screen that stand in no
//      control. The caps in the slots of its list are what the list tells, not prompts, and are not read
//      here. Rule 1 on both windows (fails on the iPad, where no cap stands outside the list) and rule 2 on
//      the computer (fails: a controller alone is told Enter and Esc). Not asked on the iPad with a
//      controller: the view there is the controller's caps alone, a list that is no control, so this file's
//      reader cannot tell a legend from it; nor with touch alone, where the Settings show no such row.
// A PROMPT OVER A SCREEN IS NOT ASKED TO DRAW CAPS: whether the legend of the screen beneath stands under a
// prompt's shade is row O3076's question, and this file takes no side in it; what is drawn there is held to
// the device.
// NOT HELD HERE: the list of Remap keys but for the reader's control (rows O543 and O3081's ground); the two
// phones; the notices of a save, the Abandon and the Buy prompts, the prompts over the Pause and the controller
// lost (the Pause is row O3150's); which cap stands beside which word; what Back does on the road B (LR451, held
// by tests/app/ending-road.test.ts); a change of device while a screen stands; a built page.
// THE CURE'S PLACE, by the third screens' helper's word of 1:22 PM MT (STATED, not measured here): the program's
// half of rows O3154 to O3158 follows any moment that has carried twins for the keys and for a controller, so
// these screens want such twins of the carried files, which are not floor reader 8's. This file is the failing
// test alone.
// The form is floor reader 2's (tests/app/menu-caps-follow-the-device.test.ts on his head, not on main), with
// the marks read. No number of the game is typed, no key and no button: the keys, the buttons and their caps are
// the plan's table as the readers of the keyboard and the controller carry it. What is typed is the code's own
// name of a device (`RideDevice`), of the two windows and of the controls pressed on the road.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK, createCore } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { GAMEPAD_PROMPTS, PAD, PadReader, fixedPlaces, padCap, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { PLAN_KEYS, capsIn, planKeyRows } from '../../src/app/inputs/keyboard';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONTINUE as ENDING_CONTINUE, CREDITS, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE } from '../../src/ui/binders/mount_won';
import { CONTINUE } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { CODE_MARKS } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { settingRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, quietField, SEED, windowOf } from './helpers';

/** The two windows held: the wide window (the computer) and the iPad, by their names in config/showcase.json. */
const WINDOWS = ['wide', 'ipad'] as const;
/** The devices as the page tells them to the app (src/ui/binders/teach_captions.ts `RideDevice`). */
const BY_TOUCH = 'touch';
const BY_KEYS = 'keys';
const BY_CONTROLLER = 'controller';
type Device = typeof BY_TOUCH | typeof BY_KEYS | typeof BY_CONTROLLER;
const NOT_TAKEN: Taken = 'none';
const HALF = 2;

/** The families of the row Button prompts: its choices but the one that reads the controller (the row's start value). */
function families(): string[] {
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row === null || row.kind !== 'choice') throw new Error(`the plan's row ${GAMEPAD_PROMPTS} is no row of choices`);
  return row.choices.filter((choice) => choice !== String(row.default));
}
const FAMILIES = families();
/** Every cap a controller of the family bears, by the plan's table (src/app/inputs/gamepad.ts `padCap`). */
const capsOf = (family: string): string[] => Object.values(PAD).map((place) => padCap(place, family)).filter((cap): cap is string => cap !== null);
/** Every key the plan's table of the logical actions names (its column of the keyboard). */
const planKeys = (): string[] => { const keys = planKeyRows(PLAN_KEYS.keyboard); return keys.rows.flatMap((row) => capsIn(row[keys.at])); };
/**
 * The cap of the family's button that does what a key does, by the first row of the plan's table that names the
 * key, and the first button that row names (the lead's note of 12:41 PM MT for the caps' rows: "a button holds
 * one cap"); null where no row names it.
 */
function buttonOf(key: string, family: string): string | null {
  const keys = planKeyRows(PLAN_KEYS.keyboard);
  const row = keys.rows.find((r) => capsIn(r[keys.at]).includes(key));
  const word = row === undefined ? undefined : capsIn(row[planKeyRows(family).at])[0];
  const place = word === undefined ? null : padPlace(word, family);
  return place === null ? null : padCap(place, family);
}

type Rect = Item['rect'];
/** The middle of `inner` stands in `outer`. */
const within = (inner: Rect, outer: Rect): boolean => {
  const [x, y] = [inner.x + inner.width / HALF, inner.y + inner.height / HALF];
  return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height;
};
/**
 * What the caps the screen draws bear: for each cap of the kit, the word drawn on it; where no word is, the
 * mark drawn on it by code (src/ui/compose.ts `codeMark`: the ring is one ring, the cross rows of squares).
 */
function capsDrawn(core: Core, outsideControls = false): string[] {
  const all = composed(core);
  const caps = all.items
    .filter((item) => item.kind !== 'text' && item.piece !== undefined && item.alpha > 0 && KEY_CAPS.some((begin) => item.piece!.part.startsWith(begin)))
    .filter((cap) => !outsideControls || !all.controls.some((control) => within(cap.rect, control.drawn)));
  return caps.map((cap) => {
    const on = all.items.filter((item) => item !== cap && item.alpha > 0 && within(item.rect, cap.rect));
    const word = on.filter((item): item is Item & { kind: 'text' } => item.kind === 'text').map((item) => item.text).join(' ');
    if (word !== '') return word;
    const drawn = on.filter((item) => item.kind !== 'text' && item.piece === undefined);
    if (drawn.some((item) => item.kind === 'ring')) return CODE_MARKS.ring;
    return drawn.filter((item) => item.kind === 'rect').length > [cap].length ? CODE_MARKS.cross : word;
  });
}

/** A controller as the browser gives it, with the buttons at `down` pressed. */
const pad = (down: readonly number[] = []): PadLike => ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, place) => ({ pressed: down.includes(place) })) });
/** A fresh press of a button off the ride, as the page takes it (src/app/game.ts `pollPad`): the bindings the core holds, the reader, the taker. */
function press(core: Core, place: number): Taken {
  const reader = new PadReader();
  reader.read(pad(), false, true, core.bindings());
  const said = reader.read(pad([place]), false, true, core.bindings()).intents;
  const focus = new Focus();
  return said.reduce<Taken>((taken, intent) => (taken !== NOT_TAKEN ? taken : takeIntent(core, focus, composed(core).controls, intent)), NOT_TAKEN);
}

/** The device told as the page tells it: what is attached, the family of the row Button prompts, the device last used. */
function tell(core: Core, device: Device, family?: string): void {
  if (device !== BY_TOUCH) core.setAttached(device === BY_KEYS ? { keyboard: true } : { controller: true });
  if (family !== undefined) core.store.setSetting(GAMEPAD_PROMPTS, family);
  core.setRideDevice(device);
}

const TO_MAIN = 'menu.title.main_menu';
const SETTINGS = 'settings';
/** The tabs of the Settings' groups, by their controls' names (src/app/inputs/intents.ts `SETTINGS_TAB`). */
const SETTINGS_TAB = /^menu\.settings\.group_/;
/** The row of the Settings that opens a screen (src/app/roads.ts `SETTINGS_OPENS`). */
const rowOf = (screen: string): string => Object.entries(SETTINGS_OPENS).find(([, opens]) => opens === screen)![0];
/** A: the screens a row of the Settings opens; `alone`: the screen stands alone, and is no prompt over the Settings. */
const DOORS: readonly { name: string; id: string; alone: boolean }[] = [
  { name: 'the Credits', id: CREDITS, alone: true },
  { name: 'Delete save, over the Settings', id: 'delete_save', alone: false },
  { name: 'Import save, over the Settings', id: 'import_save', alone: false },
];
const REMAP = 'remap_keys';

/** A screen a row of the Settings opens, from a returning player's Title, with the device told before the road and again on the screen. */
function opened(window: string, id: string, device: Device, family?: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  tell(core, device, family);
  core.openScreen('title', 'returning_main');
  for (const to of [TO_MAIN, SETTINGS]) expect(core.act(to), `the press of ${to}`).not.toBe(NOT_TAKEN);
  const row = rowOf(id);
  const shows = (): boolean => composed(core).controls.some((c) => c.id === row);
  for (const tab of composed(core).controls.map((c) => c.id).filter((c) => SETTINGS_TAB.test(c))) { if (shows()) break; core.act(tab); }
  expect(shows(), `the group of the Settings that holds the row ${row}`).toBe(true);
  expect(core.act(row), `the press of ${row}`).not.toBe(NOT_TAKEN);
  expect(core.screen().id, 'the screen reached').toBe(id);
  core.setRideDevice(device);
  return core;
}

const MOUNT_WON = 'mount_won';
const ENDING = ENDING_SCREENS[0]!;
/** B: the screens of the road after the last lord's first Victory, each with the control that leads on. */
const ROAD: readonly { name: string; id: string; on: string | null }[] = [
  { name: 'Mount won', id: MOUNT_WON, on: MOUNT_CONTINUE },
  { name: 'the ending', id: ENDING, on: ENDING_CONTINUE },
  { name: "the Credits' first viewing", id: CREDITS, on: null },
];
/**
 * What each screen of the road B draws, with the device told: a page on an empty store but for every other level
 * laid as cleared, whose ride of the last level of the last land ends in a Clear with that land's lord fallen
 * for the first time (tests/app/ending-road.test.ts `lastWon`), walked on by each screen's own way on.
 */
async function walked(window: string, device: Device, family?: string): Promise<Map<string, string[]>> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  tell(core, device, family);
  const last = LANDS[LANDS.length - 1]!;
  const lastLevel = last.levels[last.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
  const level = levelId({ land: last.number, level: lastLevel });
  core.rideAt(level, true);
  const lord = lordSection(core.data, last.number);
  core.state()!.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const limit = core.data.level(level).lengthS * core.data.stepHz * HALF;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.state()!.run.end?.route).toBe(CLEAR);
  await saves.retry();
  expect(core.act(CONTINUE), 'the press of CONTINUE on the Victory').not.toBe(NOT_TAKEN);
  await saves.retry();
  const out = new Map<string, string[]>();
  for (const screen of ROAD) {
    expect(core.screen().id, `the road stands on ${screen.name}`).toBe(screen.id);
    core.setRideDevice(device);
    out.set(screen.name, capsDrawn(core));
    if (screen.on !== null) { expect(core.act(screen.on), `the press of ${screen.on}`).not.toBe(NOT_TAKEN); await saves.retry(); }
  }
  return out;
}

/** RULE 1: with a keyboard alone each cap drawn is a key of the plan's table; a screen that stands alone draws caps. */
function holdsKeys(drawn: readonly string[], alone: boolean, at: string): void {
  if (alone) expect.soft(drawn, `${at}: the caps drawn`).not.toEqual([]);
  expect.soft(drawn.filter((word) => !planKeys().includes(word)), `${at}: the caps drawn that the table names no key by`).toEqual([]);
}
/** RULE 2: with a controller alone each cap drawn is a cap of that controller; a screen that stands alone draws caps, on the computer the buttons of the keys the keyboard draws there. */
function holdsPad(drawn: readonly string[], keys: readonly string[] | null, family: string, alone: boolean, at: string): void {
  const own = capsOf(family);
  if (alone) expect.soft(drawn, `${at}: the caps drawn`).not.toEqual([]);
  expect.soft(drawn.filter((word) => !own.includes(word)), `${at}: the caps drawn that no ${family} controller bears (its caps: ${own.join(', ')})`).toEqual([]);
  if (alone && keys !== null) expect.soft([...drawn].sort(), `${at}: the caps drawn, against the buttons of the keys the keyboard draws here (${keys.join(', ')})`).toEqual(keys.map((key) => buttonOf(key, family)).sort());
}

describe('the plan is read, the windows, and the reader of caps', () => {
  it('the row Button prompts names families, each with caps of its own; the table names keys; one window has touch and one has none', () => {
    expect(FAMILIES.length, 'the families of the row').toBeGreaterThan([].length);
    for (const family of FAMILIES) expect(capsOf(family), `${family}: its caps`).not.toEqual([]);
    expect(planKeys(), 'the keys of the table').not.toEqual([]);
    expect(WINDOWS.map((name) => windowOf(name).touch).sort(), 'touch, by window').toEqual([false, true]);
  }, READS_FILES_MS);

  it('THE READER (control): a cap that bears a mark drawn by code is read as that mark; on the iPad, Remap keys with the controller of the marks told draws its ring and its cross', () => {
    const marks: string[] = Object.values(CODE_MARKS);
    const marked = FAMILIES.filter((family) => marks.every((mark) => capsOf(family).includes(mark)));
    expect(marked.length, 'the families whose caps bear both marks').toBeGreaterThan([].length);
    for (const family of marked) {
      const drawn = capsDrawn(opened('ipad', REMAP, BY_CONTROLLER, family));
      expect(drawn, `${family}: the caps Remap keys draws`).toEqual(expect.arrayContaining(marks));
      expect(drawn.filter((word) => !capsOf(family).includes(word)), `${family}: the caps drawn that the controller does not bear`).toEqual([]);
    }
  }, READS_FILES_MS);
});

for (const screen of DOORS) describe(`A. ${screen.name}: its caps are the caps of the device last used (l.254; LR402)`, () => {
  for (const window of WINDOWS) {
    it(`${window}, a keyboard alone: each cap drawn is a key of the plan's table${screen.alone ? ', and caps are drawn' : ''}`, () => {
      holdsKeys(capsDrawn(opened(window, screen.id, BY_KEYS)), screen.alone, `${window}, ${screen.name}`);
    }, READS_FILES_MS);

    for (const family of FAMILIES) {
      it(`${window}, a ${family} controller alone: each cap drawn is a cap of the controller${screen.alone ? ', caps are drawn, and on the computer they are the buttons of the keyboard\'s keys' : ''}`, () => {
        const core = opened(window, screen.id, BY_CONTROLLER, family);
        expect(core.bindings().prompts, 'the family the app holds').toBe(family);
        const keys = windowOf(window).touch ? null : capsDrawn(opened(window, screen.id, BY_KEYS));
        holdsPad(capsDrawn(core), keys, family, screen.alone, `${window}, ${screen.name}`);
      }, READS_FILES_MS);

      it(`${window}, a ${family} controller alone: its Back button leaves the screen (holds today)`, () => {
        const core = opened(window, screen.id, BY_CONTROLLER, family);
        const back = fixedPlaces(family).back;
        expect(press(core, back), `${padCap(back, family)} (${BACK})`).not.toBe(NOT_TAKEN);
        expect(core.screen().id, 'the screen is left').not.toBe(screen.id);
      }, READS_FILES_MS);
    }

    if (windowOf(window).touch) it(`${window}, touch last used: no cap is drawn (holds today)`, () => {
      expect(capsDrawn(opened(window, screen.id, BY_TOUCH)), 'the caps drawn').toEqual([]);
    }, READS_FILES_MS);
  }
});

describe("C. Remap keys' own legend, the caps that stand in no control: they are the caps of the device last used (l.254; LR402)", () => {
  it('CONTROL: on the computer, a keyboard alone, the screen draws caps in its controls (the list) and caps outside them (the legend)', () => {
    const core = opened(WINDOWS[0], REMAP, BY_KEYS);
    const [every, outside] = [capsDrawn(core), capsDrawn(core, true)];
    expect(outside, 'the caps outside the controls').not.toEqual([]);
    expect(every.length, 'the caps in the controls').toBeGreaterThan(outside.length);
  }, READS_FILES_MS);

  for (const window of WINDOWS) {
    it(`${window}, a keyboard alone: caps are drawn outside the list, and each is a key of the plan's table`, () => {
      holdsKeys(capsDrawn(opened(window, REMAP, BY_KEYS), true), true, `${window}, Remap keys' legend`);
    }, READS_FILES_MS);

    if (!windowOf(window).touch) for (const family of FAMILIES) {
      it(`${window}, a ${family} controller alone: caps are drawn outside the list, each a cap of the controller and the button of a key the keyboard draws there`, () => {
        const keys = capsDrawn(opened(window, REMAP, BY_KEYS), true);
        holdsPad(capsDrawn(opened(window, REMAP, BY_CONTROLLER, family), true), keys, family, true, `${window}, Remap keys' legend`);
      }, READS_FILES_MS);
    }
  }
});

describe("B. the road after the last lord's first Victory, Mount won, the ending and the Credits' first viewing: their caps are the caps of the device last used (l.254; LR402)", () => {
  for (const window of WINDOWS) {
    it(`${window}, a keyboard alone: on each screen caps are drawn and each is a key of the plan's table`, async () => {
      const drawn = await walked(window, BY_KEYS);
      for (const screen of ROAD) holdsKeys(drawn.get(screen.name)!, true, `${window}, ${screen.name}`);
    }, RIDES_LOOP_MS);

    for (const family of FAMILIES) {
      it(`${window}, a ${family} controller alone: on each screen caps are drawn, each a cap of the controller, and on the computer the buttons of the keyboard's keys`, async () => {
        const drawn = await walked(window, BY_CONTROLLER, family);
        const keys = windowOf(window).touch ? null : await walked(window, BY_KEYS);
        for (const screen of ROAD) holdsPad(drawn.get(screen.name)!, keys === null ? null : keys.get(screen.name)!, family, true, `${window}, ${screen.name}`);
      }, RIDES_LOOP_MS);
    }

    if (windowOf(window).touch) it(`${window}, touch last used: no cap is drawn on any screen of the road (holds today)`, async () => {
      const drawn = await walked(window, BY_TOUCH);
      for (const screen of ROAD) expect.soft(drawn.get(screen.name), `${window}, ${screen.name}: the caps drawn`).toEqual([]);
    }, RIDES_LOOP_MS);
  }
});
