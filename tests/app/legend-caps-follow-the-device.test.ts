// THE CAPS OF THE SETTINGS AND OF THE PAUSE ARE THE CAPS OF THE DEVICE LAST USED
// (floor reader 7's fault 47, its second half: the same fault as tests/app/hand-caps-follow-the-device.test.ts
// holds for the hand's tools, here on the two screens a first ride reaches that bear a key legend).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device family's
// short label"; its table l.256 to l.266 (Back `Esc`, `B`, `Circle`, `B` (south face); Previous tab `Q`, `LB`,
// `L1`, `L`; Next tab `E`, `RB`, `R1`, `R`; Confirm `Enter` / `Space`, `A`, `Cross`, `A` (east face)); the default
// map's rows of the Pause ("`LB`/`RB` switch `BUILD`/`STATS`; `A` confirms; `B`/`Menu` resumes or cancels") and of
// the Settings (l.297). game-plan/LEAD-RULINGS.md LR402 (M25): "Key caps and controller caps show on menus
// whenever a keyboard or a controller is the device last used, on every shape; with touch last used, none."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On the computer with a controller and no keyboard he opens the
// Settings: the legend at the foot says Q Previous Tab, E Next Tab, Esc BACK. He pauses a ride: the tabs bear Q
// and E, the legend says Esc RESUME, Enter CONFIRM. He holds no key of these. His buttons do the things (this
// file presses them), and no cap on either screen names one of them.
//
// WHY, by reading. The caps are words of the carried files (src/ui/layouts/settings/group_sound_computer.json
// `key legend`: `cap Q`, `cap E`, `cap Esc`; src/ui/layouts/pause/pause_build_computer.json: `cap previous tab`,
// `cap next tab`, `key legend 1`: `cap Esc`, `cap Enter`), drawn as the files have them; no binder of the two
// screens turns a cap by the device. THE CURE LIES IN FILES THAT ARE NOT FLOOR READER 7's: this file is the
// failing test alone.
//
// WHAT IS HELD, under Node, on the windows of config/showcase.json that have no touch (the computer), on the
// Settings as the gear of the Title opens them and on the Pause of a ride as it opens:
//   1. with a controller alone attached and told as the device last used, in each family of the row Button
//      prompts: caps are drawn, and every cap drawn bears a cap of that controller;
//   2. there too (holds today): the family's Back button leaves the screen, so the button is right and the cap
//      is not;
//   3. with a keyboard alone attached and told as the device last used (holds today: the bound on a cure): caps
//      are drawn, and they are the same on each screen whatever family the row Button prompts names.
// NOT HELD HERE: the windows of touch (the Pause's caps there are row O3043, floor reader 5's
// tests/app/pause-key-caps.test.ts; the Settings there draw none either, MEASURED by a walk and held by no test
// of this file); which cap stands where and beside which word; the other groups of the Settings and the Stats
// tab; every other menu (none is reached on a first launch without a save); Remap keys (its controller's list
// bears the controller's caps: tests/app/caps-family-played.test.ts); a change of device while a screen stands;
// a built page.
// No number of the game is typed, no key and no button: the buttons and their caps are the plan's table as the
// controller's reader carries it, the families are the plan's row. What is typed is the code's own name of a
// device (`RideDevice`) and of the controls pressed.
//
// THE READING OF A CAP, turned Dec 11, 2026, 11:55 AM MT, on the ask of screens helper 3 (11:52 AM MT), no
// expect moved. A PlayStation controller's Back and Confirm bear the ring and the cross, and the plan's faces
// hold neither (src/ui/face-widths.json `missing`): the composer draws each by code in the middle of its cap,
// the ring as an item of kind 'ring', the cross as rows of squares corner to corner (src/ui/compose.ts
// `CODE_MARKS`, the lead's ruling of Dec 3, 2026, 1:52 AM MT; held by tests/ui/code-marks.test.ts). This
// file read the words of a cap alone, so such a cap read as bearing nothing and the PlayStation's clause could
// not turn green by any cure. `capsIn` now reads a ring that stands in a cap as `CODE_MARKS.ring`, and squares
// that stand in it on both lines from corner to corner as `CODE_MARKS.cross`: the words `padCap` gives for
// those two buttons. THE CONTROL OF THE READING (holds today): on each carried list of Remap keys that bears
// such a mark, as many caps are read as each mark as the file has. To undo: `capsIn` back to the words alone.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { SETTINGS, createCore } from '../../src/app/core';
import type { Core, Taken } from '../../src/app/core';
import { GAMEPAD_PROMPTS, PAD, PadReader, fixedPlaces, padCap } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { CODE_MARKS, compose } from '../../src/ui/compose';
import type { Item } from '../../src/ui/compose';
import type { LayoutFile } from '../../src/ui/layouts';
import { settingRow } from '../../src/ui/settings-rows';
import { layoutWindow, referenceInsets, referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { everyElement, layoutsOf } from '../ui/fit/walk';
import { SEED, WINDOW_NAMES, composed, quietField, stepTo, windowOf } from './helpers';

/** The limit of a test of this file: one short ride of the real loop from the Title to a Pause. */
const RIDE_MS = RIDES_LOOP_MS;
/** The limit of the control of the reading: the carried files of one screen read and composed. */
const READ_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note) that have no touch. */
const KEYED = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object').filter((name) => !windowOf(name).touch);
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
/** The devices as the page tells them to the app (src/ui/binders/teach_captions.ts `RideDevice`). */
const BY_KEYS = 'keys';
const BY_CONTROLLER = 'controller';
type Device = typeof BY_KEYS | typeof BY_CONTROLLER;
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

type Rect = Item['rect'];
/** The middle of `inner` stands in `outer`. */
const within = (inner: Rect, outer: Rect): boolean => {
  const [x, y] = [inner.x + inner.width / HALF, inner.y + inner.height / HALF];
  return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height;
};
/** The parts of a pixel a product of floats may lose: a tool's tolerance (as tests/ui/code-marks.test.ts). */
const EPS = 1e-6;
/** The two marks the composer draws by code and never as a word (src/ui/compose.ts `CODE_MARKS`). */
const MARKS: string[] = Object.values(CODE_MARKS);
const middle = (rect: Rect): [number, number] => [rect.x + rect.width / HALF, rect.y + rect.height / HALF];
/**
 * The squares stand as a cross: each on a line from corner to corner of the box they span, and both lines
 * borne (src/ui/compose.ts `codeMark`: "the cross as two rows of squares corner to corner").
 */
function crossed(squares: Rect[]): boolean {
  if (squares.length === 0) return false;
  const [left, top] = [Math.min(...squares.map((s) => s.x)), Math.min(...squares.map((s) => s.y))];
  const [right, bottom] = [Math.max(...squares.map((s) => s.x + s.width)), Math.max(...squares.map((s) => s.y + s.height))];
  const off = squares.map((s) => { const [x, y] = middle(s); return [x - (left + right) / HALF, y - (top + bottom) / HALF] as const; });
  return off.every(([dx, dy]) => Math.abs(Math.abs(dx) - Math.abs(dy)) <= EPS) && off.some(([dx, dy]) => dx * dy > EPS) && off.some(([dx, dy]) => dx * dy < -EPS);
}
/**
 * What the caps among the items bear: each cap of the kit, and the word drawn on it; a mark the composer draws
 * by code in a cap (a ring; squares as a cross; neither a piece of the kit) is read as its word of `CODE_MARKS`.
 */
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
/** What the caps the screen draws bear. */
const capsDrawn = (core: Core): string[] => capsIn(composed(core).items);

/** The carried lists of Remap keys: the screen whose files bear the marks drawn by code (src/ui/layouts/remap_keys). */
const REMAP = 'remap_keys';
/** A carried file composed on the window it was drawn for (as tests/ui/code-marks.test.ts composes it). */
function made(file: LayoutFile): Item[] {
  const family = file.shape as Family, ref = referenceSize(family);
  const win = { name: null, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt, deviceScale: ref.pxPerPt, touch: family !== 'computer', insets: referenceInsets(family) };
  return compose(file, layoutWindow(win), { overScene: false, words, nameOf, deviceScale: win.deviceScale }).items;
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

/** A first launch with the devices told as the page tells them. */
function launched(window: string, device: Device, family?: string): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, modules: quietField });
  core.setAttached(device === BY_KEYS ? { keyboard: true } : { controller: true });
  if (family !== undefined) core.store.setSetting(GAMEPAD_PROMPTS, family);
  core.setRideDevice(device);
  return core;
}
/** The two screens, each reached from the Title of a first launch by a press of a control that stands. */
const SCREENS: { name: string; open(core: Core): void }[] = [
  { name: 'the Settings', open(core) { expect(core.act(SETTINGS), 'the gear').not.toBe(NOT_TAKEN); expect(core.screen().id).toBe(SETTINGS); } },
  { name: 'the Pause', open(core) { core.act(RIDE); stepTo(core, HUD); expect(core.step()).toBe(true); core.act(PAUSE); stepTo(core, PAUSE); expect(core.screen().id).toBe(PAUSE); } },
];
/** The screen opened, the device told again as it stands. */
function opened(window: string, screen: (typeof SCREENS)[number], device: Device, family?: string): Core {
  const core = launched(window, device, family);
  screen.open(core);
  core.setRideDevice(device);
  return core;
}

describe('the plan is read, and the windows', () => {
  it('a window with no touch is judged; the row Button prompts names families, each with caps of its own', () => {
    expect(KEYED.length, 'the windows with no touch').toBeGreaterThan([].length);
    expect(FAMILIES.length, 'the families of the row').toBeGreaterThan([].length);
    for (const family of FAMILIES) expect(capsOf(family), `${family}: its caps`).not.toEqual([]);
  });

  it('THE CONTROL OF THE READING (holds today): on each carried list of Remap keys that bears a mark the composer draws by code, as many caps are read as each mark as the file has', { timeout: READ_MS }, () => {
    let borne = 0;
    for (const { name, file } of layoutsOf(REMAP)) {
      const has = everyElement(file).map(({ el }) => el.text).filter((text): text is string => text !== undefined && MARKS.includes(text));
      if (has.length === 0) continue;
      borne += has.length;
      const read = capsIn(made(file));
      for (const mark of MARKS) expect(read.filter((word) => word === mark).length, `${name}: the caps read as ${mark}`).toBe(has.filter((text) => text === mark).length);
    }
    expect(borne, 'the caps of the carried lists that bear such a mark').toBeGreaterThan([].length);
    expect(FAMILIES.filter((family) => MARKS.every((mark) => capsOf(family).includes(mark))), 'the families of the row whose controller bears both marks').not.toEqual([]);
  });
});

describe('a controller alone, the device last used: the caps of the screen are its caps (l.254; LR402)', () => {
  for (const window of KEYED) for (const screen of SCREENS) for (const family of FAMILIES) {
    (screen.name === SCREENS[0]!.name ? it : it.fails)(`${window}, ${screen.name}, ${family}: caps are drawn and each bears a cap of the controller`, () => { // O3150: marked as expected to fall where the screen is the Pause; the mark comes off with the cure
      const core = opened(window, screen, BY_CONTROLLER, family);
      expect(core.bindings().prompts, 'the family the app holds').toBe(family);
      const [drawn, own] = [capsDrawn(core), capsOf(family)];
      expect(drawn, 'the caps drawn').not.toEqual([]);
      expect(drawn.filter((word) => !own.includes(word)), `the caps drawn that no ${family} controller bears (its caps: ${own.join(', ')})`).toEqual([]);
    }, RIDE_MS);

    it(`${window}, ${screen.name}, ${family}: the controller's Back button leaves the screen (holds today)`, () => {
      const core = opened(window, screen, BY_CONTROLLER, family);
      const back = fixedPlaces(family).back;
      expect(press(core, back), `${padCap(back, family)} (Back)`).not.toBe(NOT_TAKEN);
      core.step();
      expect(core.screen().id, 'the screen is left').not.toBe(screen.name === SCREENS[0]!.name ? SETTINGS : PAUSE);
    }, RIDE_MS);
  }
});

describe('a keyboard alone, the device last used: the caps of the screen stand, whatever family the row names (holds today)', () => {
  for (const window of KEYED) for (const screen of SCREENS) {
    it(`${window}, ${screen.name}: caps are drawn, the same under every family of the row Button prompts`, () => {
      const plain = capsDrawn(opened(window, screen, BY_KEYS));
      expect(plain, 'the caps drawn').not.toEqual([]);
      for (const family of FAMILIES) expect(capsDrawn(opened(window, screen, BY_KEYS, family)), `the row on ${family}`).toEqual(plain);
    }, RIDE_MS);
  }
});
