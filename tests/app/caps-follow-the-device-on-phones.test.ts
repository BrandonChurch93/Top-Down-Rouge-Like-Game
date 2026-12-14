// ON THE TWO PHONES THE CAPS OF THE DEVICE LAST USED ARE DRAWN ON NO MENU AT ALL
// (floor reader 8's own pick by RULE 24 (6), named to the keeper, the lead and the third screens' helper on
// Dec 11, 2026, 1:32 PM MT. Row O3150, floor reader 7's, says "NOT HELD HERE: the windows of touch"; rows O3154
// to O3158, floor reader 2's, and row O3170, floor reader 8's, hold the computer and the iPad and say "not
// held: the two phones". This file holds the two phones on the screens of those rows.)
//
// THE PLAN. game-plan/LEAD-RULINGS.md LR402: "Key caps and controller caps show on menus whenever a keyboard or a
// controller is the device last used, on every shape; with touch last used, none. The legend stands at the foot
// of the page at the left, inside the design box." LR242, its note: "key caps and the legend show on every shape
// when a keyboard or a controller was the device last used". game-plan/GAME-PLAN-settings.md l.254: "On-screen
// prompts always display the active device family's short label"; its table l.256 to l.266.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays on a phone with a controller, or with a keyboard, and has
// used it last. The Settings, the World map, the Loadout, the Outfitter, the Stable, the Store, the Credits,
// Mount won, the ending and the Credits' first viewing draw no cap: nothing tells him which button goes back,
// which pair turns the tabs, which confirms.
//
// WHAT IS HELD, under Node, on the two phones of config/showcase.json:
//   THE SCREENS (control): each screen held here draws caps on the computer with a keyboard, and each is a key
//      of the plan's table: so each is a screen that bears caps, and the reader finds them.
//   On each phone and each screen:
//   1. a keyboard alone, the device last used: caps are drawn, and each is a key of the plan's table (fails);
//   2. a controller alone, the device last used, in each family of the row Button prompts: caps are drawn, and
//      each is a cap of that controller (fails);
//   3. touch last used: no cap is drawn (holds today: the bound on a cure).
// NOT HELD HERE: the Pause and the hand on the windows of touch (row O3043, floor reader 5's to read); Remap
// keys on a phone (row O543); the prompts over a screen (Delete save, Import save and the rest: whether the
// legend beneath stands under a prompt's shade is row O3076's kind of question); the Main menu, the levels of a
// land, the Upgrades and the Codex, which draw no cap on the computer either (floor reader 2's note: the lead's
// to say); which cap stands beside which word, and where the legend stands (LR402's second sentence); a change
// of device while a screen stands; the larger Text sizes; a built page.
// THE CURE'S PLACE, by the third screens' helper's word of 1:22 PM MT (STATED, not measured here): the program's
// half of rows O3154 to O3158 follows any moment that has carried twins for the keys and for a controller, so
// these screens want such twins for the two phones, of carried files that are not floor reader 8's. This file
// is the failing test alone.
// The form is floor reader 2's (tests/app/menu-caps-follow-the-device.test.ts on his head, not on main) and
// this seat's own of row O3170, whose reader of caps reads the marks a PlayStation's caps are drawn by. No
// number of the game is typed, no key and no button. What is typed is the code's own name of a device
// (`RideDevice`), of the windows and of the controls pressed on the road.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { GAMEPAD_PROMPTS, PAD, padCap } from '../../src/app/inputs/gamepad';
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


/** The two phones and the computer, by their names in config/showcase.json. */
const PHONES = ['phoneUpright', 'phoneSideways'] as const;
const COMPUTER = 'wide';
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
function capsDrawn(core: Core): string[] {
  const all = composed(core);
  const caps = all.items
    .filter((item) => item.kind !== 'text' && item.piece !== undefined && item.alpha > 0 && KEY_CAPS.some((begin) => item.piece!.part.startsWith(begin)));
  return caps.map((cap) => {
    const on = all.items.filter((item) => item !== cap && item.alpha > 0 && within(item.rect, cap.rect));
    const word = on.filter((item): item is Item & { kind: 'text' } => item.kind === 'text').map((item) => item.text).join(' ');
    if (word !== '') return word;
    const drawn = on.filter((item) => item.kind !== 'text' && item.piece === undefined);
    if (drawn.some((item) => item.kind === 'ring')) return CODE_MARKS.ring;
    return drawn.filter((item) => item.kind === 'rect').length > [cap].length ? CODE_MARKS.cross : word;
  });
}

/** The device told as the page tells it: what is attached, the family of the row Button prompts, the device last used. */
function tell(core: Core, device: Device, family?: string): void {
  if (device !== BY_TOUCH) core.setAttached(device === BY_KEYS ? { keyboard: true } : { controller: true });
  if (family !== undefined) core.store.setSetting(GAMEPAD_PROMPTS, family);
  core.setRideDevice(device);
}


/** More gold than any price: a purse a test can buy from, not a number of the game. */
const RICH = Number.MAX_SAFE_INTEGER;
const TO_MAIN = 'menu.title.main_menu';
const SETTINGS = 'settings';
const TO_MAP = [TO_MAIN, 'level_select'];
const TO_LOADOUT = [...TO_MAP, 'menu.map.enter', 'menu.land.start'];
/** The tabs of the Settings' groups, by their controls' names (src/app/inputs/intents.ts `SETTINGS_TAB`). */
const SETTINGS_TAB = /^menu\.settings\.group_/;
/** The row of the Settings that opens a screen (src/app/roads.ts `SETTINGS_OPENS`). */
const rowOf = (screen: string): string => Object.entries(SETTINGS_OPENS).find(([, opens]) => opens === screen)![0];
/** The screens, each with the controls pressed from a returning player's Title to reach it; `row`: then the row of the Settings that opens it. */
const SCREENS: readonly { name: string; id: string; road: readonly string[]; row?: true }[] = [
  { name: 'the Settings', id: SETTINGS, road: [TO_MAIN, SETTINGS] },
  { name: 'the World map', id: 'world_map', road: TO_MAP },
  { name: 'the Loadout', id: 'loadout', road: TO_LOADOUT },
  { name: 'the Outfitter', id: 'outfitter', road: [...TO_LOADOUT, 'menu.loadout.outfitter'] },
  { name: 'the Stable', id: 'stable', road: [TO_MAIN, 'menu.main.stable'] },
  { name: 'the Store', id: 'store', road: [TO_MAIN, 'menu.main.store'] },
  { name: 'the Credits', id: CREDITS, road: [TO_MAIN, SETTINGS], row: true },
];

/** The screen reached by its road, with the device told as the page tells it, before the road and again on the screen. */
function opened(window: string, screen: (typeof SCREENS)[number], device: Device, family?: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), gold: RICH, doors: [...EARNED] });
  tell(core, device, family);
  core.openScreen('title', 'returning_main');
  for (const to of screen.road) expect(core.act(to), `the press of ${to}`).not.toBe(NOT_TAKEN);
  if (screen.row === true) {
    const row = rowOf(screen.id);
    const shows = (): boolean => composed(core).controls.some((c) => c.id === row);
    for (const tab of composed(core).controls.map((c) => c.id).filter((c) => SETTINGS_TAB.test(c))) { if (shows()) break; core.act(tab); }
    expect(shows(), `the group of the Settings that holds the row ${row}`).toBe(true);
    expect(core.act(row), `the press of ${row}`).not.toBe(NOT_TAKEN);
  }
  expect(core.screen().id, 'the screen reached').toBe(screen.id);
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

/** RULE 1: with a keyboard alone caps are drawn, and each is a key of the plan's table. */
function holdsKeys(drawn: readonly string[], at: string): void {
  expect.soft(drawn, `${at}: the caps drawn`).not.toEqual([]);
  expect.soft(drawn.filter((word) => !planKeys().includes(word)), `${at}: the caps drawn that the table names no key by`).toEqual([]);
}
/** RULE 2: with a controller alone caps are drawn, and each is a cap of that controller. */
function holdsPad(drawn: readonly string[], family: string, at: string): void {
  const own = capsOf(family);
  expect.soft(drawn, `${at}: the caps drawn`).not.toEqual([]);
  expect.soft(drawn.filter((word) => !own.includes(word)), `${at}: the caps drawn that no ${family} controller bears (its caps: ${own.join(', ')})`).toEqual([]);
}

describe('the plan is read, the windows, and the screens held bear caps', () => {
  it('the row Button prompts names families, each with caps of its own; the table names keys; the phones have touch and the computer has none', () => {
    expect(FAMILIES.length, 'the families of the row').toBeGreaterThan([].length);
    for (const family of FAMILIES) expect(capsOf(family), `${family}: its caps`).not.toEqual([]);
    expect(planKeys(), 'the keys of the table').not.toEqual([]);
    expect([...PHONES, COMPUTER].map((name) => windowOf(name).touch), 'touch, by window').toEqual([...PHONES.map(() => true), false]);
  }, READS_FILES_MS);

  for (const screen of SCREENS) it(`THE SCREENS (control): on the computer, a keyboard alone, ${screen.name} draw caps, each a key of the plan's table`, () => {
    holdsKeys(capsDrawn(opened(COMPUTER, screen, BY_KEYS)), `${COMPUTER}, ${screen.name}`);
  }, READS_FILES_MS);

  it("THE SCREENS (control): on the computer, a keyboard alone, Mount won, the ending and the Credits' first viewing draw caps, each a key of the plan's table", async () => {
    const drawn = await walked(COMPUTER, BY_KEYS);
    for (const screen of ROAD) holdsKeys(drawn.get(screen.name)!, `${COMPUTER}, ${screen.name}`);
  }, RIDES_LOOP_MS);
});

for (const window of PHONES) describe(`${window}: the caps of the device last used are drawn on its menus (LR402, "on every shape"; l.254)`, () => {
  for (const screen of SCREENS) {
    it(`${screen.name}, a keyboard alone: caps are drawn, and each is a key of the plan's table`, () => {
      holdsKeys(capsDrawn(opened(window, screen, BY_KEYS)), `${window}, ${screen.name}`);
    }, READS_FILES_MS);

    for (const family of FAMILIES) it(`${screen.name}, a ${family} controller alone: caps are drawn, and each is a cap of the controller`, () => {
      const core = opened(window, screen, BY_CONTROLLER, family);
      expect(core.bindings().prompts, 'the family the app holds').toBe(family);
      holdsPad(capsDrawn(core), family, `${window}, ${screen.name}`);
    }, READS_FILES_MS);

    it(`${screen.name}, touch last used: no cap is drawn (holds today)`, () => {
      expect(capsDrawn(opened(window, screen, BY_TOUCH)), 'the caps drawn').toEqual([]);
    }, READS_FILES_MS);
  }

  it("the road after the last lord's first Victory, a keyboard alone: on Mount won, the ending and the Credits' first viewing caps are drawn, each a key of the plan's table", async () => {
    const drawn = await walked(window, BY_KEYS);
    for (const screen of ROAD) holdsKeys(drawn.get(screen.name)!, `${window}, ${screen.name}`);
  }, RIDES_LOOP_MS);

  for (const family of FAMILIES) it(`the road after the last lord's first Victory, a ${family} controller alone: on each of its screens caps are drawn, each a cap of the controller`, async () => {
    const drawn = await walked(window, BY_CONTROLLER, family);
    for (const screen of ROAD) holdsPad(drawn.get(screen.name)!, family, `${window}, ${screen.name}`);
  }, RIDES_LOOP_MS);

  it("the road after the last lord's first Victory, touch last used: no cap is drawn on any of its screens (holds today)", async () => {
    const drawn = await walked(window, BY_TOUCH);
    for (const screen of ROAD) expect.soft(drawn.get(screen.name), `${window}, ${screen.name}: the caps drawn`).toEqual([]);
  }, RIDES_LOOP_MS);
});
