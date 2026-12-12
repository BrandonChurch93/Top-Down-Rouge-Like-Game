// THE CAPS OF THE THREE PAGES AFTER THE LAST LORD FOLLOW THE DEVICE LAST USED: A FAILING TEST, NO CURE.
// Floor reader 7, Dec 11, 2026, 10:49 PM MT, on 9fa3fcf9, for the keeper's lot NT (the screens read least:
// mount_won, campaign_ending). The class is that of row O3150 (tests/app/legend-caps-follow-the-device.test.ts on
// the head 956631fd holds the Settings and the Pause); these three pages are not in that file.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device family's
// short label"; its table l.256 to l.266 (Back `Esc`, `B`, `Circle`, `B` (south face); Confirm `Enter` / `Space`,
// `A`, `Cross`, `A` (east face)). game-plan/LEAD-RULINGS.md LR402 (M25): "Key caps and controller caps show on
// menus whenever a keyboard or a controller is the device last used, on every shape; with touch last used, none."
// game-plan/SCREENS-menus.md l.588: "Mount won draws no arrow: `CONTINUE` is the one thing to press; Escape, `B`
// and the device's Back take this route (LR451)"; l.589 says the same of the Ending (LR510). The carried file
// src/ui/layouts/mount_won/gryphon_computer.json, its own note: "With keys or a controller last used the legend
// shows Continue and Back (Enter and Esc; A and B). Why: no arrow is drawn (M74), so the legend is where Back is
// told."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the computer with a controller and no keyboard he beats the last
// lord. Mount won, the Ending and the Credits each say Enter and Esc at the foot, in every family of the row
// Button prompts. He holds no key. On the first two no arrow is drawn, so the legend is the one place where Back
// is told, and it names a key he has not got. His buttons do the things (this file presses Back on each page).
//
// WHY, by reading. The caps are words of the carried files (`cap Enter`, `cap Esc`), drawn as the files have them;
// no binder of the three pages turns a cap by the device (src/ui/binders/mount_won.ts, campaign_ending.ts,
// credits.ts). THE CURE LIES IN FILES THAT ARE NOT FLOOR READER 7's: this file is the measure alone.
//
// THE WAY TO THE PAGES is that of tests/app/ending-road.test.ts (`lastWon`): every level cleared but the last,
// the last ridden with the field quiet, its lord named as killed, the ride stepped to its end.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { GAMEPAD_PROMPTS, PAD, PadReader, fixedPlaces, padCap } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONTINUE as ENDING_CONTINUE } from '../../src/ui/binders/campaign_ending';
import { CONTINUE as MOUNT_CONTINUE } from '../../src/ui/binders/mount_won';
import { CONTINUE as VICTORY_CONTINUE } from '../../src/ui/binders/results';
import { LANDS } from '../../src/ui/binders/world_map';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { CODE_MARKS } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import { settingRow } from '../../src/ui/settings-rows';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, quietField, windowOf } from './helpers';

/** The time one walk to the pages may take: a whole level is ridden (the named limit of a ride's loop). */
const RIDE_MS = RIDES_LOOP_MS;
/** The windows of the showcase with no touch: a legend of keys stands in their carried files. */
const KEYED = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object').filter((name) => !windowOf(name).touch);
const BY_KEYS = 'keys';
const BY_CONTROLLER = 'controller';
type Device = typeof BY_KEYS | typeof BY_CONTROLLER;
const NOT_TAKEN: Taken = 'none';
const HALF = 2;
const EPS = 1e-6;
/** The step of a ride is given twice the level's length before the walk gives up. */
const TWICE = 2;
/** The families of the row Button prompts that name a controller (the row's default follows the controller told). */
function families(): string[] {
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row === null || row.kind !== 'choice') throw new Error(`the plan's row ${GAMEPAD_PROMPTS} is no row of choices`);
  return row.choices.filter((choice) => choice !== String(row.default));
}
const FAMILIES = families();
/** Every cap a controller of the family bears, as the app names them. */
const capsOf = (family: string): string[] => Object.values(PAD).map((place) => padCap(place, family)).filter((cap): cap is string => cap !== null);
type Rect = Item['rect'];
/** The middle of `inner` stands in `outer`. */
const within = (inner: Rect, outer: Rect): boolean => {
  const [x, y] = [inner.x + inner.width / HALF, inner.y + inner.height / HALF];
  return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height;
};
const middle = (rect: Rect): [number, number] => [rect.x + rect.width / HALF, rect.y + rect.height / HALF];
/** Two squares set as a cross: the mark the composer draws by code for a cap with no word. */
function crossed(squares: Rect[]): boolean {
  if (squares.length === 0) return false;
  const [left, top] = [Math.min(...squares.map((s) => s.x)), Math.min(...squares.map((s) => s.y))];
  const [right, bottom] = [Math.max(...squares.map((s) => s.x + s.width)), Math.max(...squares.map((s) => s.y + s.height))];
  const off = squares.map((s) => { const [x, y] = middle(s); return [x - (left + right) / HALF, y - (top + bottom) / HALF] as const; });
  return off.every(([dx, dy]) => Math.abs(Math.abs(dx) - Math.abs(dy)) <= EPS) && off.some(([dx, dy]) => dx * dy > EPS) && off.some(([dx, dy]) => dx * dy < -EPS);
}
/** The caps drawn, each read as the words on it and the marks the composer draws by code on it. */
function capsIn(items: Item[]): string[] {
  const seen = items.filter((item) => item.alpha > 0);
  const caps = seen.filter((item) => item.kind !== 'text' && item.piece !== undefined && KEY_CAPS.some((begin) => item.piece!.part.startsWith(begin)));
  return caps.map((cap) => {
    const on = seen.filter((item) => within(item.rect, cap.rect));
    const said = on.filter((item): item is Item & { kind: 'text' } => item.kind === 'text').map((word) => word.text);
    const ring = on.some((item) => item.kind === 'ring' && item.piece === undefined);
    const cross = crossed(on.filter((item) => item.kind === 'rect' && item.piece === undefined && item.rect.width === item.rect.height).map((item) => item.rect));
    return [...said, ...(ring ? [CODE_MARKS.ring] : []), ...(cross ? [CODE_MARKS.cross] : [])].join(' ');
  });
}
const capsDrawn = (core: Core): string[] => capsIn(composed(core).items);
const pad = (down: readonly number[] = []): PadLike => ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, place) => ({ pressed: down.includes(place) })) });
/** One press of a controller's button, read as the page reads it and given to the screen. */
function press(core: Core, place: number): Taken {
  const reader = new PadReader();
  reader.read(pad(), false, true, core.bindings());
  const said = reader.read(pad([place]), false, true, core.bindings()).intents;
  const focus = new Focus();
  return said.reduce<Taken>((taken, intent) => (taken !== NOT_TAKEN ? taken : takeIntent(core, focus, composed(core).controls, intent)), NOT_TAKEN);
}
/** The three pages after the last lord, in the order a player meets them, each with the press that opens it. */
const PAGES: { id: string; name: string; from: string }[] = [
  { id: 'mount_won', name: 'Mount won', from: VICTORY_CONTINUE },
  { id: 'campaign_ending', name: 'the Ending', from: MOUNT_CONTINUE },
  { id: 'credits', name: 'the Credits', from: ENDING_CONTINUE },
];
/** The last level won with one device alone, and the pages walked up to the one named. */
async function at(window: string, page: (typeof PAGES)[number], device: Device, family?: string): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  core.setAttached(device === BY_KEYS ? { keyboard: true } : { controller: true });
  if (family !== undefined) core.store.setSetting(GAMEPAD_PROMPTS, family);
  core.setRideDevice(device);
  const last = LANDS[LANDS.length - 1]!;
  const lastLevel = last.levels[last.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
  const level = levelId({ land: last.number, level: lastLevel });
  core.rideAt(level, true);
  const lord = lordSection(core.data, last.number);
  core.state()!.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  const limit = core.data.level(level).lengthS * core.data.stepHz * TWICE;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  await saves.retry();
  for (const step of PAGES.slice(0, PAGES.indexOf(page) + 1)) {
    expect(core.act(step.from), `the press that opens ${step.name}`).not.toBe(NOT_TAKEN);
    core.step();
    await saves.retry();
    expect(core.screen().id, step.name).toBe(step.id);
  }
  core.setRideDevice(device);
  return core;
}

describe('the plan is read, and the windows', () => {
  it('a window with no touch is judged; the row Button prompts names families, each with caps of its own', () => {
    expect(KEYED.length, 'the windows with no touch').toBeGreaterThan([].length);
    expect(FAMILIES.length, 'the families of the row').toBeGreaterThan([].length);
    for (const family of FAMILIES) expect(capsOf(family), `${family}: its caps`).not.toEqual([]);
  });
});

describe('a keyboard alone, the device last used: each of the three pages draws caps, the same under every family (holds today: the control of the reading)', () => {
  for (const window of KEYED) for (const page of PAGES) {
    it(`${window}, ${page.name}: caps are drawn, and no family of the row Button prompts changes them`, async () => {
      const plain = capsDrawn(await at(window, page, BY_KEYS));
      expect(plain, 'the caps drawn').not.toEqual([]);
      for (const family of FAMILIES) expect(capsDrawn(await at(window, page, BY_KEYS, family)), `the row on ${family}`).toEqual(plain);
    }, RIDE_MS);
  }
});

describe('a controller alone, the device last used: the caps of each of the three pages are its caps (l.254; LR402)', () => {
  for (const window of KEYED) for (const page of PAGES) for (const family of FAMILIES) {
    it(`${window}, ${page.name}, ${family}: caps are drawn and each bears a cap of the controller`, async () => {
      const core = await at(window, page, BY_CONTROLLER, family);
      expect(core.bindings().prompts, 'the family the app holds').toBe(family);
      const [drawn, own] = [capsDrawn(core), capsOf(family)];
      expect(drawn, 'the caps drawn').not.toEqual([]);
      expect(drawn.filter((word) => !own.includes(word)), `the caps drawn that no ${family} controller bears (its caps: ${own.join(', ')})`).toEqual([]);
    }, RIDE_MS);
    it(`${window}, ${page.name}, ${family}: the controller's Back button leaves the page (holds today)`, async () => {
      const core = await at(window, page, BY_CONTROLLER, family);
      const back = fixedPlaces(family).back;
      expect(press(core, back), `${padCap(back, family)} (Back)`).not.toBe(NOT_TAKEN);
      core.step();
      expect(core.screen().id, 'the page is left').not.toBe(page.id);
    }, RIDE_MS);
  }
});
