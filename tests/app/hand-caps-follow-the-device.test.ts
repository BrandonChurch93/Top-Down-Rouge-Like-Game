// THE CAPS ON THE FOUR TOOLS OF THE HAND ARE THE CAPS OF THE DEVICE LAST USED
// (floor reader 7's fault 47, found Dec 11, 2026, on the walk of the Settings' row Button prompts into a ride).
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.254: "On-screen prompts always display the active device family's
// short label"; its table l.256 to l.266 gives each logical action its key and its button, family by family
// (Secondary action (Reroll / Redraw) `R`, `X`, `Square`, `Y` (west face); Tertiary action (Banish) `B`, `Y`,
// `Triangle`, `X` (north face); Hold `H`, `LB`, `L1`, `L`; Skip `S`, `RB`, `R1`, `R`); the row of the hand in
// the default map (Level-up cards, Banish): "`Y` (or focus button + `A`; controller `B` does nothing)".
// game-plan/LEAD-RULINGS.md LR485: "(1) One plan for every device. On a shape at a Text size the hand's parts
// (title, build strip, cards, tools, helper lines) stand at the same places whichever device was used last. The
// caps are the only thing that comes and goes."; "(2) The plan is made once for the widest cap each tool can show
// with the bindings in force, over the keys and the three controller sets, and touch stands on the same plan
// without caps."; as LR487 changed it (fourth list, point 23): "(b) On touch a tool shows its icon, its word and
// its count on one line"; "(c) With keys or a controller the cap stands at the plate's trailing end, inside the
// frame's band."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS.
//   On the computer with a controller and no keyboard: his first hand opens and the Banish button bears the cap B.
//   He presses B on his controller: nothing happens, for B is Back and Back does nothing on the hand. Banish is
//   his Y, which no cap tells him; Reroll bears R, Hold H and Skip S, letters his controller does not have.
//   On an iPad or a phone with a keyboard or a controller: the four tools bear no cap at all, so nothing on the
//   hand tells him which key or button plays a tool.
//
// WHY, by reading. The caps of the tools are words of the carried file of the hand (src/ui/layouts/level_up/
// hand_standard_computer.json: `tool reroll cap R`, `tool hold cap H`, `tool banish cap B`, `tool skip cap S`),
// drawn as the file has them; the files of the three touch shapes hold none. The binder of the hand
// (src/ui/binders/level_up.ts) turns the caps of the Banish prompt's two buttons by the device the page tells
// (`bindCaps`, `RunFacts.promptCaps`) and no cap of a tool. THE CURE LIES IN FILES THAT ARE NOT FLOOR READER
// 7's (the binder, the carried files, the fact the app gives of the device): this file is the failing test alone.
// Row O3081 (floor reader 3's tests/app/hand-cap-bound-key.test.ts, whose way of reading a cap off a button
// this file takes) is the key a player SET on Remap keys, on the computer, by the keyboard; this file is the
// device, with nothing set.
//
// WHAT IS HELD, under Node, on every window of config/showcase.json, at the first hand of a ride:
//   1. with a controller alone attached and told as the device last used, in each family of the row Button
//      prompts: each tool bears the cap of the button that plays it in that family, and no other;
//   2. there too: the family's Back button does nothing on the hand (holds today), so no tool may bear its cap;
//      and the button of Banish does open the Banish (holds today): the buttons are right, the caps are not;
//   3. with a keyboard alone attached and told as the device last used: each tool bears the cap of its key
//      (holds today on the computer: the bound on a cure).
// NOT HELD HERE: the caps of the three cards (the plan gives the controller no quick pick, l.281); touch last
// used (LR487 (b): no cap; on the computer the lead's yes of Dec 3 keeps the keys' caps, LR-K4 (1)); a change
// of device while the hand stands; the pick steps, the Banish prompt (its caps are held by
// tests/app/prompt-caps.test.ts); a key or a button set on Remap keys (O3081); where on the plate a cap stands
// and what a cap gives up for its room; a built page.
// PICK, to turn with the cure: what is expected on a controller's cap is what the list of Remap keys bears for
// the family (src/app/inputs/gamepad.ts `ownButtons`, read from the plan's table: a letter, or the sign of a
// face). A cure that draws a cap of another form answers the plan as well and turns the reading of a cap here.
// No number of the game is typed, no key and no button: the tools are the rows of the keyboard's list, the keys
// and the buttons are the plan's table as the readers carry it, the families are the plan's row. What is typed
// is the code's own name of a device (`RideDevice`) and of the hand's screen and controls.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core, Taken } from '../../src/app/core';
import { GAMEPAD_PROMPTS, PAD, PadReader, fixedPlaces, ownButtons, padCap, padPlace } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { ROW, ownKeys } from '../../src/app/inputs/keyboard';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import type { Item } from '../../src/ui/compose';
import { settingRow } from '../../src/ui/settings-rows';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore, toHand } from './helpers';

/** The limit of a test of this file: one ride of the real loop from the Title to a first hand. */
const RIDE_MS = RIDES_LOOP_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const HAND = 'level_up';
/** The devices as the page tells them to the app (src/ui/binders/teach_captions.ts `RideDevice`). */
const BY_KEYS = 'keys';
const BY_CONTROLLER = 'controller';
const NOT_TAKEN: Taken = 'none';
const HALF = 2;
/** The hand's tools that a row of the lists plays: the row, and the tool's button on the hand. */
const TOOLS = [ROW.reroll, ROW.banish, ROW.hold, ROW.skip].map((row) => ({ row, button: `run.card.tool_${row}` }));

/** The families of the row Button prompts: its choices but the one that reads the controller (the row's start value). */
function families(): string[] {
  const row = settingRow(GAMEPAD_PROMPTS);
  if (row === null || row.kind !== 'choice') throw new Error(`the plan's row ${GAMEPAD_PROMPTS} is no row of choices`);
  return row.choices.filter((choice) => choice !== String(row.default));
}
const FAMILIES = families();

type Rect = Item['rect'];
/** The middle of `inner` stands in `outer`. */
const within = (inner: Rect, outer: Rect): boolean => {
  const [x, y] = [inner.x + inner.width / HALF, inner.y + inner.height / HALF];
  return x >= outer.x && x <= outer.x + outer.width && y >= outer.y && y <= outer.y + outer.height;
};
/** The words on the caps a button of the screen bears: each cap of the kit that stands on the button, and the word drawn on it (as tests/app/hand-cap-bound-key.test.ts of row O3081 reads them). */
function capsOn(core: Core, button: string): string[] {
  const all = composed(core);
  const control = all.controls.find((c) => c.id === button);
  if (control === undefined) throw new Error(`${core.screen().id}: no ${button} is drawn; the controls are ${all.controls.map((c) => c.id).join(', ')}`);
  const caps = all.items.filter((item) => item.kind !== 'text' && item.piece !== undefined && item.alpha > 0 && KEY_CAPS.some((begin) => item.piece!.part.startsWith(begin)) && within(item.rect, control.drawn));
  return caps.flatMap((cap) => all.items.filter((item): item is Item & { kind: 'text' } => item.kind === 'text' && item.alpha > 0 && within(item.rect, cap.rect)).map((word) => word.text));
}
/** The caps a row of a list bears: the slots that hold one. */
const held = (slots: readonly (string | null)[] | undefined): string[] => (slots ?? []).filter((cap): cap is string => cap !== null);

/** A controller as the browser gives it, with the buttons at `down` pressed. */
const pad = (down: readonly number[] = []): PadLike => ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, place) => ({ pressed: down.includes(place) })) });
/** A fresh press of a button on the hand, as the page takes it (src/app/game.ts `pollPad`): the bindings the core holds, the reader, the taker. */
function press(core: Core, place: number): Taken {
  const reader = new PadReader();
  reader.read(pad(), false, false, core.bindings());
  const said = reader.read(pad([place]), false, false, core.bindings()).intents;
  const focus = new Focus();
  return said.reduce<Taken>((taken, intent) => (taken !== NOT_TAKEN ? taken : takeIntent(core, focus, composed(core).controls, intent)), NOT_TAKEN);
}

/** From the Title of a first launch to the first hand, with the devices told as the page tells them. */
function firstHand(window: string, attached: { keyboard?: boolean; controller?: boolean }, device: typeof BY_KEYS | typeof BY_CONTROLLER, family?: string): Core {
  const core = makeCore(window);
  core.setAttached(attached);
  if (family !== undefined) core.store.setSetting(GAMEPAD_PROMPTS, family);
  core.setRideDevice(device);
  toHand(core);
  core.setRideDevice(device);
  expect(core.screen().id).toBe(HAND);
  return core;
}

describe('the plan is read (GAME-PLAN-settings.md l.54, l.256 to l.266)', () => {
  it('the row Button prompts names families; in each, every tool of the hand has a button, and on the keyboard a key', () => {
    expect(FAMILIES.length, 'the families of the row').toBeGreaterThan([].length);
    for (const family of FAMILIES) for (const { row } of TOOLS) expect(held(ownButtons(family)[row]), `${family}: the button of ${row}`).not.toEqual([]);
    for (const { row } of TOOLS) expect(held(ownKeys()[row]), `the key of ${row}`).not.toEqual([]);
  });
});

describe('a controller alone, the device last used: the tools of the hand bear the caps of its buttons (l.254; LR485 (1) and (2); LR487 point 23 (c))', () => {
  for (const window of WINDOWS) for (const family of FAMILIES) {
    it(`${window}, ${family}: each tool bears the cap of the button that plays it`, () => {
      const core = firstHand(window, { controller: true }, BY_CONTROLLER, family);
      expect(core.bindings().prompts, 'the family the app holds').toBe(family);
      const buttons = ownButtons(family);
      for (const { row, button } of TOOLS) expect(capsOn(core, button), `the cap on ${button}`).toEqual(held(core.bindings().controller?.[row] ?? buttons[row]));
    }, RIDE_MS);

    it(`${window}, ${family}: no tool bears the cap of Back, which does nothing on the hand; the button of Banish opens the Banish`, () => {
      const core = firstHand(window, { controller: true }, BY_CONTROLLER, family);
      const back = fixedPlaces(family).back;
      const backCap = padCap(back, family);
      expect(backCap, 'the cap of Back in the family').not.toBeNull();
      const before = core.screen().moment;
      expect(press(core, back), `${backCap} (Back) on the hand`).toBe(NOT_TAKEN);
      expect(core.screen().moment, 'the hand stands as it stood').toBe(before);
      for (const { button } of TOOLS) expect(capsOn(core, button), `the cap on ${button} is not Back's`).not.toContain(backCap);
      const banish = held(ownButtons(family)[ROW.banish]).map((cap) => padPlace(cap, family));
      expect(banish.length, 'the button of Banish').toBeGreaterThan([].length);
      expect(banish[0], 'the place of the button of Banish').not.toBeNull();
      expect(press(core, banish[0]!), 'the button of Banish on the hand').not.toBe(NOT_TAKEN);
      expect(core.screen().id).toBe(HAND);
      expect(core.screen().moment, 'the hand is at its Banish step').not.toBe(before);
    }, RIDE_MS);
  }
});

describe('a keyboard alone, the device last used: the tools of the hand bear the caps of its keys (l.254; LR485 (1); LR487 point 23 (c))', () => {
  for (const window of WINDOWS) {
    it(`${window}: each tool bears the cap of the key that plays it`, () => {
      const core = firstHand(window, { keyboard: true }, BY_KEYS);
      const keys = ownKeys();
      for (const { row, button } of TOOLS) expect(capsOn(core, button), `the cap on ${button}`).toEqual(held(core.bindings().keyboard?.[row] ?? keys[row]));
    }, RIDE_MS);
  }
});
