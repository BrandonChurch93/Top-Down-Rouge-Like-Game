// THE CONTROLLER DEAD ZONE A PLAYER SETS IN THE SETTINGS IS THE DEAD ZONE OF HIS STICKS
// (floor reader 7's fault 48, found Dec 11, 2026, by reading the rows of the Settings against the code that
// reads each: the class of fault 46, a live row that keeps its value and changes nothing).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.52, the row `Controller dead zone` (`gamepad_deadzone`; start
// value 0.15; "0.05 to 0.35, step 0.01"; Device local): "Radial dead zone on both controller sticks
// (`BALANCE-feel.md`). Shown while a controller is attached (LR394)." game-plan/BALANCE-feel.md l.281:
// "radial scaled dead zone `gamepad_deadzone = 0.15` (outer saturation `0.92`) on both sticks".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. His controller's stick is worn and rests a little off its middle,
// so his knight creeps and the focus of a menu wanders. He opens the Settings, the Controls group, and raises
// Controller dead zone to its greatest: the row shows it and keeps it. The knight creeps as before. Or his
// stick is fine and he lowers the row to steer by the smallest lean: the row shows it, and a small lean still
// steers nothing. The row is live, keeps what he chose, and changes nothing of the sticks.
//
// WHY, by reading. The controller's reader takes the dead zone from the data's number of the same name, the
// plan's start value (src/app/inputs/gamepad.ts `PadReader.read`: `settingNumber('gamepad_deadzone')`), for
// the left stick's steer, for the right stick's aim and for the stick's step of the focus. Nothing hands it
// the store's value: the page calls `pad.read(found, riding, tabbed, core.bindings(), listen)` (src/app/game.ts
// `pollPad`). The touch stick beside it has such a door and the page uses it (src/app/inputs/touch.ts
// `ReadSetting`: "the app hands the store's ... so that the mode, the size, the dead zone and the sensitivity
// are the ones the Settings' rows set"); the plinth's turn reads the store too (src/app/game.ts, `dead`).
// THE CURE LIES IN FILES THAT ARE NOT FLOOR READER 7's (the controller's reader, the page): this file is the
// failing test alone.
//
// PICK, to turn with the cure: THE DOOR. The reader has no door for a player's setting today, so this file
// names one, the touch stick's own: a reader made with a `ReadSetting` (`HandedReader` below) reads the dead
// zone by it. Made so today, the reader takes no word and reads the start value: that is the red. A cure by
// another door (a word of `read`, a field of the bindings) turns `handed` alone; the undo is that one function.
//
// WHAT IS HELD, under Node, on every window of config/showcase.json, a controller alone attached, the Settings
// opened by the gear of the Title:
//   1. THE CONTROL, green before and after: the row is shown, and the D-pad on it brings it to its greatest
//      and to its least value; the store holds each;
//   2. the row at its greatest: a lean of the left stick half way between the start value and the greatest
//      steers nothing, and such a lean of the right stick aims nothing;
//   3. the row at its least: a lean of the left stick half way between the least and the start value steers,
//      and such a lean of the right stick aims;
//   4. THE BOUND, green before and after: the row untouched, a lean under the start value steers and aims
//      nothing, and a lean over it does both.
// NOT HELD HERE: the scaling of the lean past the dead zone and the outer saturation (BALANCE-feel.md l.281;
// by reading, the reader cuts at the dead zone and scales nothing: NOT MEASURED, no claim); the stick's step
// of the focus in a menu; the plinth's turn; the value read back at a second launch; a real controller; a
// built page.
// No number of the game is typed: the least, the greatest, the step and the start value are the plan's row as
// src/ui/settings-rows.ts reads it. What is typed is the code's own name of the setting and of a device.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike, PadRead } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { ReadSetting } from '../../src/app/inputs/touch';
import { settingControl } from '../../src/ui/binders/settings';
import { settingRow } from '../../src/ui/settings-rows';
import type { RangeRow } from '../../src/ui/settings-rows';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it opens the Settings and presses the D-pad as often as the row has steps; no ride. */
const WALK_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SETTING = 'gamepad_deadzone';
const TAB_ROLE = 'tab';
const NOT_TAKEN: Taken = 'none';
const HALF = 2;
const REST = { x: 0, y: 0 };

/** The plan's row, which is a slider. */
function planRow(): RangeRow {
  const row = settingRow(SETTING);
  if (row === null || row.kind !== 'range') throw new Error(`the plan's row ${SETTING} is no slider`);
  return row;
}
const ROW = planRow();
const START = Number(ROW.default);
const steps = Math.round((ROW.most - ROW.least) / ROW.step);
const same = (a: number, b: number): boolean => Math.abs(a - b) < ROW.step / HALF;

/** A controller as the browser gives it: the buttons at `down` pressed, the sticks leaned as `axes` says. */
function pad(down: readonly number[] = [], axes: Partial<Record<keyof typeof PAD_AXES, number>> = {}): PadLike {
  const leans = Array.from({ length: Math.max(...Object.values(PAD_AXES)) + 1 }, () => 0);
  for (const [axis, lean] of Object.entries(axes)) leans[PAD_AXES[axis as keyof typeof PAD_AXES]] = lean;
  return { connected: true, axes: leans, buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, place) => ({ pressed: down.includes(place) })) };
}

/** THE DOOR (the pick above): a reader made with the player's settings, as the touch stick is. */
const HandedReader = PadReader as unknown as new (read: ReadSetting) => PadReader;
const handed = (core: Core): PadReader => new HandedReader((name) => core.store.setting(name) as string | number);
/** What the reader says of the sticks on a ride, the controller at rest before. */
function leaned(core: Core, axes: Partial<Record<keyof typeof PAD_AXES, number>>): PadRead {
  const reader = handed(core);
  reader.read(pad(), true, false, core.bindings());
  return reader.read(pad([], axes), true, false, core.bindings());
}

/** A walk of the Settings by the controller alone. */
class Walk {
  readonly core: Core;
  private readonly focus = new Focus();
  private readonly reader = new PadReader();
  constructor(window: string) {
    this.core = makeCore(window);
    this.core.setAttached({ controller: true });
    expect(this.core.act(SETTINGS), 'the gear').not.toBe(NOT_TAKEN);
    expect(this.core.screen().id).toBe(SETTINGS);
    // The group that shows the row: the first tab under which the row's control stands.
    const shown = this.controls().filter((c) => c.role === TAB_ROLE).some((tab) => { this.core.act(tab.id); return this.controls().some((c) => c.id === settingControl(SETTING)); });
    expect(shown, `a group of the Settings shows ${settingControl(SETTING)} while a controller is attached`).toBe(true);
  }
  controls() { return composed(this.core).controls; }
  at(): string | null { return this.focus.on(this.core.screen(), this.controls()); }
  value(): number { return Number(this.core.store.setting(SETTING)); }
  /** A fresh press of a button, as the page takes it (src/app/game.ts `pollPad`). */
  press(place: number): Taken {
    this.at();
    const args = (): [boolean, boolean, ReturnType<Core['bindings']>, boolean] => [false, tabbed(this.core.screen().id), this.core.bindings(), listens(this.core)];
    this.reader.read(pad(), ...args());
    const said = this.reader.read(pad([place]), ...args()).intents;
    const taken = said.reduce<Taken>((was, intent) => (was !== NOT_TAKEN ? was : takeIntent(this.core, this.focus, this.controls(), intent)), NOT_TAKEN);
    this.core.step();
    return taken;
  }
  /** The D-pad down to the row, then left or right on it until the row stands at `to`. */
  set(to: number): void {
    for (let n = 0; n <= this.controls().length && this.at() !== settingControl(SETTING); n++) this.press(PAD.down);
    expect(this.at(), 'the focus reaches the row by the D-pad').toBe(settingControl(SETTING));
    for (let n = 0; n <= steps && !same(this.value(), to); n++) this.press(to > this.value() ? PAD.right : PAD.left);
    expect(same(this.value(), to), `the row stands at ${to}: the store holds ${this.value()}`).toBe(true);
    expect(this.core.screen().id, 'the Settings stand').toBe(SETTINGS);
  }
}

describe('the plan\'s row is read (GAME-PLAN-settings.md l.52)', () => {
  it('Controller dead zone is a slider whose start value lies between its least and its greatest', () => {
    expect(ROW.least).toBeLessThan(START);
    expect(START).toBeLessThan(ROW.most);
    expect(steps).toBeGreaterThan([].length);
  });
});

describe('the row Controller dead zone is the dead zone of both sticks (l.52; BALANCE-feel.md l.281)', () => {
  for (const window of WINDOWS) {
    it(`${window}, THE CONTROL: the D-pad on the row brings it to its greatest and to its least, and the store holds each`, () => {
      const walk = new Walk(window);
      expect(same(walk.value(), START), `a first launch holds the start value: ${walk.value()}`).toBe(true);
      walk.set(ROW.most);
      walk.set(ROW.least);
    }, WALK_MS);

    it(`${window}, THE BOUND: the row untouched, a lean under the start value steers and aims nothing, a lean over it does both`, () => {
      const walk = new Walk(window);
      const [under, over] = [START / HALF, (START + 1) / HALF];
      expect(leaned(walk.core, { leftX: under }).steer, `the left stick at ${under}`).toEqual(REST);
      expect(leaned(walk.core, { rightX: under }).aim, `the right stick at ${under}`).toEqual(REST);
      expect(leaned(walk.core, { leftX: over }).steer, `the left stick at ${over}`).not.toEqual(REST);
      expect(leaned(walk.core, { rightX: over }).aim, `the right stick at ${over}`).not.toEqual(REST);
    }, WALK_MS);

    it(`${window}: the row at its greatest, a lean half way between the start value and the greatest steers nothing and aims nothing`, () => {
      const walk = new Walk(window);
      walk.set(ROW.most);
      const lean = (START + ROW.most) / HALF;
      expect.soft(leaned(walk.core, { leftX: lean }).steer, `the left stick at ${lean}, inside the dead zone of ${walk.value()} he set`).toEqual(REST);
      expect.soft(leaned(walk.core, { rightX: lean }).aim, `the right stick at ${lean}, inside the dead zone of ${walk.value()} he set`).toEqual(REST);
    }, WALK_MS);

    it(`${window}: the row at its least, a lean half way between the least and the start value steers and aims`, () => {
      const walk = new Walk(window);
      walk.set(ROW.least);
      const lean = (ROW.least + START) / HALF;
      expect.soft(leaned(walk.core, { leftX: lean }).steer, `the left stick at ${lean}, past the dead zone of ${walk.value()} he set`).not.toEqual(REST);
      expect.soft(leaned(walk.core, { rightX: lean }).aim, `the right stick at ${lean}, past the dead zone of ${walk.value()} he set`).not.toEqual(REST);
    }, WALK_MS);
  }
});
