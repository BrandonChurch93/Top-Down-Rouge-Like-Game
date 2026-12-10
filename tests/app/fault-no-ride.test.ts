// O1379: A THROW WITH NO RIDE ON HAND (on a menu, in a press handler) leaves the player a dead page with no word.
// The app builder's row, by the lead's ruling of Dec 5, 2026, 1:21 AM MT ("a throw outside a ride (a menu, a press
// handler, a tool's advance) leaves a dead page with no word"); asked by its owner: "the same panel as the fault
// plate (O1168) and the same one action", the words another's ("a new word of the data, shown to Brandon once");
// "red first by a thrown press handler".
// A TEST ALONE, by the weapons' helper under the lead's order of Dec 10, 2026, 7:54 AM MT: no file of src is moved
// and no other file of tests. The panel, the word and the cure are the app builder's.
//
// WHAT STANDS ON MAIN (src/app/ride-fault.ts l.18 to l.20, a PICK there: "a throw with no ride on hand is thrown
// on, as before this file. The plate's words (\"stopped this ride\") would not be true there. Undone by one line
// here"; held by tests/app/ride-fault.test.ts l.97, and l.228: "with no ride on hand `halt` halts nothing"). The
// cure moves those two lines of that file; they are its owner's.
//
// THE PRESS HANDLER here is the test's own: it presses a control of a menu on the real core (as the page's does:
// src/app/game.ts, `core.act(hit.id, ...)`) and then throws, as the test door of ride-fault.test.ts throws in a step.
//
// PICKS, mine, marked, each undone by its owner in one line:
// 1. THE SEAM. The page's press handlers stand in src/app/game.ts on the DOM, where no test under Node reaches them
//    (the page's half is tests/app/page-check.mjs). The half held here is the catch every one of them can be run
//    under, src/app/ride-fault.ts `underCatch`, with the doors the page hands it, and the core from `halt()` on.
//    Another seam of the owner's moves the first describe; the second holds of the core whatever the seam.
// 2. THE PLATE is known by what the row asks of it and not by a screen's name: the page halted, ONE control, the
//    fault plate's one action (src/ui/fault-plate.ts, FAULT_BACK), enabled and in focus, that leads to a launch anew.
// 3. THE WORDS: nothing is said of the new word, which is not written. Held: the plate with no ride on hand shows
//    words, its action's word is the fault plate's own ("the same one action"), and neither its head nor its notice
//    is the ride's ("THE RIDE STOPPED", "stopped this ride": not true where no ride stands).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { underCatch } from '../../src/app/ride-fault';
import { FAULT_BACK, FAULT_WORDS } from '../../src/ui/fault-plate';
import { words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { composed, makeCore, quietField, SEED, WINDOW_NAMES } from './helpers';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (at least 60,000 for a test that
// reads carried files; none stands on vitest's own). No test here rides the loop. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The fault of the thrown press handler. */
const FAULT = new Error('the press handler\'s throw');

/** A page on a menu, no ride on hand: the real core at its Title, and the doors the page hands the catch (src/app/game.ts l.1859, l.1877). */
function onMenu(window: string): { core: Core; told: unknown[]; launched: () => number; doors: Parameters<typeof underCatch>[0] } {
  const core = makeCore(window, SEED, quietField);
  expect(core.screen().id, 'a menu').toBe('title');
  expect(core.state(), 'no ride on hand').toBeNull();
  const told: unknown[] = [];
  let launches = 0;
  core.onRelaunch = () => { launches += 1; };
  const doors = { riding: () => core.state() !== null && core.state()!.run.end === null, tell: (fault: unknown) => { told.push(fault); }, halt: () => core.halt() };
  return { core, told, launched: () => launches, doors };
}

/** A press handler that throws: it presses the first enabled control of the menu that stands, then throws. */
const thrownPress = (core: Core) => (): void => {
  const first = composed(core).controls.find((c) => c.enabled);
  if (first !== undefined) core.act(first.id);
  throw FAULT;
};

/** What the catch answered, or the fault it threw on. */
function caught(doors: Parameters<typeof underCatch>[0], run: () => void): boolean | unknown {
  try { return underCatch(doors, run); } catch (fault) { return fault; }
}

describe('O1379: a press handler that throws with no ride on hand, under the page\'s catch (src/app/ride-fault.ts)', () => {
  it('the throw is caught and not thrown on: the fault is told once, as it was thrown, and the page is halted once', () => {
    const seen = { told: [] as unknown[], halts: 0 };
    const doors = { riding: () => false, tell: (fault: unknown) => { seen.told.push(fault); }, halt: () => { seen.halts += 1; } };
    expect({ answer: caught(doors, () => { throw FAULT; }), told: seen.told, halts: seen.halts }).toEqual({ answer: false, told: [FAULT], halts: 1 });
  });

  it.each(WINDOWS)('%s: on the Title a press handler throws: the fault is told, the page is halted, and the plate\'s one action stands, enabled', (window) => {
    const { core, told, doors } = onMenu(window);
    expect(composed(core).controls.filter((c) => c.enabled).map((c) => c.id)).not.toContain(FAULT_BACK);
    expect({ answer: caught(doors, thrownPress(core)), told, halted: core.halted(), controls: composed(core).controls.map((c) => [c.id, c.enabled]) })
      .toEqual({ answer: false, told: [FAULT], halted: true, controls: [[FAULT_BACK, true]] });
  });
});

describe('O1379: the core halted with no ride on hand (src/app/core.ts, `halt`)', () => {
  it.each(WINDOWS)('%s: the page is halted and the plate stands: one control, the fault plate\'s one action, in focus; a Confirm leads to a launch anew; no control of the menu does anything', (window) => {
    const { core, launched } = onMenu(window);
    const ofMenu = composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
    expect(ofMenu.length).toBeGreaterThan(0);
    core.halt();
    expect(core.halted()).toBe(true);
    const plate = composed(core);
    expect(plate.controls.map((c) => [c.id, c.enabled])).toEqual([[FAULT_BACK, true]]);
    // In focus: where a Confirm lands, with no key pressed before it.
    const focus = new Focus();
    expect(focus.on(core.screen(), plate.controls)).toBe(FAULT_BACK);
    expect(takeIntent(core, focus, plate.controls, { kind: 'confirm' })).toBe('screen');
    expect(launched()).toBe(1);
    for (const id of ofMenu) { expect(core.act(id), id).toBe('none'); expect(launched(), id).toBe(1); }
    // Nothing steps behind the plate, and no ride was begun by it.
    expect(core.step()).toBe(false);
    expect(core.state()).toBeNull();
  });

  it.each(WINDOWS)('%s: the plate says what is true where no ride stands: it shows words, its action\'s word is the fault plate\'s own, and neither its head nor its notice is the ride\'s', (window) => {
    const { core } = onMenu(window);
    core.halt();
    expect(core.halted()).toBe(true);
    const drawn = composed(core).items.filter((item) => item.kind === 'text').map((item) => (item as { text: string }).text.replace(/\n/g, ' '));
    expect(drawn.length).toBeGreaterThan(1);
    expect(drawn.every((text) => text.trim().length > 0)).toBe(true);
    expect(drawn).toContain(words(FAULT_WORDS.back));
    expect(drawn).not.toContain(words(FAULT_WORDS.head));
    expect(drawn).not.toContain(words(FAULT_WORDS.notice));
  });
});
