// THE PLAY PROOF'S KEYS ON THE WORLD MAP (the keeper's row O330, ridden Dec 12, 2026: `--gate 2` on the cut of
// the eighth passed in 3 of 12 pairs; the keyboard and the controller pairs fell on the returning route at the
// World Map, "The screen gives no control for the way on from world_map").
//
// THE APP'S RULE (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (a); src/app/inputs/intents.ts,
// `mapStops`, `takeIntent`): "With keys or a controller the focus moves over the lands and the land in focus is
// the land picked; Enter, Space or A on an open land opens its Land view; on a locked land nothing and no Enter
// cap; a tap or a click on a plaque still only picks; the stops clamp, no wrap; the ring lies on plaques
// alone." So ENTER is no stop of the focus: the proof's device, which walked its focus to ENTER a move at a
// time, came to a locked land at its first move, the tip turned to the lock, and ENTER was gone.
//
// WHAT IS HELD HERE: the proof's own keyboard device and its controller (tools/playproof.mjs, `driver`) pass
// from the Title to the Land view by the proof's own leads (SEAM.lead), ON THE APP'S OWN PARTS and no browser:
// the app's core, its Focus, its reading of a key (keyIntent) and of a controller (PadReader), its taking of
// what they say (takeIntent) and the screen composed as the page composes it (tests/app/helpers.ts,
// `composed`, the app builder's; read here, not written). The page is a double that hands each key and each
// reading of the controller to those parts as src/app/game.ts does. So a change of the app's keys on a screen
// of the returning route is red HERE, at the app's own change, before it is a red of the gate.
// And: the names by which the proof knows that press are the app's own; a land that is locked gives no way on;
// and a page of the rule withdrawn (ENTER a stop, a Confirm on a plaque picks) is still passed, by the walk.
// No number of the game is typed here. The whole proof rides in the machine's Chromium, not here.
import { afterEach, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { SEAM, WINDOWS, driver } from '../../tools/playproof.mjs';
import type { Core } from '../../src/app/core';
import { Focus, oneEach, takeIntent } from '../../src/app/inputs/intents';
import { PadReader } from '../../src/app/inputs/gamepad';
import { keyIntent } from '../../src/app/inputs/keyboard';
import * as worldMap from '../../src/ui/binders/world_map';
import * as sim from '../../src/sim/index';
import { composed, makeCore } from '../app/helpers';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

type Box = { id: string; enabled: boolean };
type Screen = { id: string; moment: string | null };
type Look = () => Promise<{ screen: Screen; controls: Box[] }>;
type Device = { press: (control: Box, controls: Box[], screen: Screen, look: Look) => Promise<boolean>; sent: { events: number } };
const [MAP] = worldMap.screens;
const route = SEAM.routes.returning as { screen: string; moment: string };

afterEach(() => { vi.unstubAllGlobals(); });

/**
 * A page of the app's own parts: each key pressed goes to the app's reading and taking of it, as the page's
 * listener hands it on (src/app/game.ts, `onKeyDown`, `intent`); the focus is asked for at each look once a
 * key was used, as the page asks at a picture; `window.showcase.focus()` is the page's door (Game.focus()).
 */
function appPage(core: Core) {
  const focus = new Focus();
  let keys = false;
  const laid = () => composed(core).controls;
  // The proof's controller: the buttons the proof sets, read by the app's own reader when the page is asked
  // for steps (src/app/game.ts, `pollPad`; a button held is the last device from then on).
  const reader = new PadReader();
  const pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: SEAM.pad.buttons }, () => ({ pressed: false })) };
  const showcase = {
    focus: () => (keys ? focus.peek(core.screen(), laid()) : null),
    advance: () => {
      const read = reader.read(pad, false, false, core.bindings());
      if (read.active) keys = true;
      for (const intent of read.intents) takeIntent(core, focus, laid(), intent);
    },
  };
  const proofPad = { button(index: number, down: boolean) { pad.buttons[index] = { pressed: down }; } };
  const page = {
    keyboard: {
      async press(code: string) {
        keys = true;
        const intent = keyIntent(code, 'page');
        if (intent !== null) takeIntent(core, focus, laid(), intent);
      },
    },
    async evaluate(fn: (given: unknown) => unknown, given: unknown) {
      vi.stubGlobal('window', { showcase, __proofPad: proofPad });
      return fn(given);
    },
  };
  const look: Look = async () => {
    if (keys) focus.on(core.screen(), laid());
    return { screen: core.screen() as Screen, controls: oneEach(laid()).map((c) => ({ id: c.id, enabled: c.enabled && c.unseen !== true })) };
  };
  return { page, look, focus };
}

const DEVICES = ['keyboard', 'controller'] as const;
const deviceOf = (input: string, page: unknown): Device => driver(input, { page, cdp: null }, sim.STEER_GRID, null) as unknown as Device;
const keysOf = (page: unknown): Device => deviceOf('keyboard', page);
/** Each window of the proof with each device that has a focus. */
const PAIRS = (WINDOWS as string[]).flatMap((window) => DEVICES.map((input) => [window, input] as const));

/** The proof's way on from the screen that stands, pressed by the device: what the press gave, and the screen after. */
async function leadOn(device: Device, look: Look): Promise<{ from: Screen; pressed: boolean; to: Screen }> {
  const { screen, controls } = await look();
  const id = SEAM.lead(screen) as string | null;
  const control = controls.find((c) => c.id === id);
  if (control === undefined) throw new Error(`${screen.id}/${screen.moment} gives no control ${String(id)}; it gives ${controls.map((c) => c.id).join(', ')}`);
  const pressed = await device.press(control, controls, screen, look);
  return { from: screen, pressed, to: (await look()).screen };
}

describe('the play proof\'s keys and controller on the World Map of the app\'s own core', () => {
  it.each(PAIRS)('pass from the Title over Main and the World Map into the Land view by the proof\'s own leads, in the window %s by the %s', async (window, input) => {
    const core = makeCore(window);
    core.openScreen(route.screen, route.moment);
    const { page, look } = appPage(core);
    const device = deviceOf(input, page);
    const passed: string[] = [];
    let last: Awaited<ReturnType<typeof leadOn>> | null = null;
    // From the route's first screen to the map and one press more: each press leads to another screen.
    for (let press = 0; press <= SEAM.routes.returning.words.length && (last === null || last.from.id !== MAP); press++) {
      last = await leadOn(device, look);
      passed.push(last.from.id);
      expect(last.pressed, `${window} ${input}: the press of the way on from ${last.from.id}/${last.from.moment}`).toBe(true);
      expect(last.to.id, `${window} ${input}: the screen after the way on from ${last.from.id}/${last.from.moment}`).not.toBe(last.from.id);
    }
    expect(passed.at(-1), `${window}: ${passed.join(', ')}`).toBe(MAP);
    // The map led on into a screen the proof knows a way on from: the Land view.
    expect(SEAM.lead(last!.to), `${window}: ${last!.to.id}`).toEqual(expect.any(String));
    // And the land entered is the land the map had picked as it opened: the first land of the data on a new save.
    expect((core.view() as { land?: string }).land ?? JSON.stringify(core.view()), `${window}`).toContain(worldMap.LANDS[0]!.code);
  });

  it('gives no way on where the focus stands on a land that is locked: nothing is entered, and the device says so', async () => {
    const core = makeCore();
    core.openScreen(route.screen, route.moment);
    const { page, look } = appPage(core);
    const device = keysOf(page);
    while ((await look()).screen.id !== MAP) await leadOn(device, look);
    const open = await look();
    const enter = open.controls.find((c) => c.id === worldMap.ENTER)!;
    expect(enter.enabled).toBe(true);
    // The app's own key to the next land: on a new save the second land is locked.
    await page.keyboard.press(SEAM.keys.next);
    const locked = await look();
    expect(locked.screen.id).toBe(MAP);
    expect(locked.controls.some((c) => c.id === worldMap.ENTER && c.enabled)).toBe(false);
    expect(await device.press(enter, locked.controls, locked.screen, look)).toBe(false);
    expect((await look()).screen.id).toBe(MAP);
  });
});

describe('the press the proof\'s keys and controller make where the focus stands', () => {
  it('is known by the app\'s own names: the map\'s screen, its ENTER and the plaque of every land, and no other control', () => {
    const map = { id: MAP, moment: null };
    for (const land of worldMap.LANDS) expect(SEAM.confirmedFrom(map, worldMap.ENTER, worldMap.landControl(land.code)), land.code).toBe(true);
    expect(SEAM.lead(map)).toBe(worldMap.ENTER);
    expect(SEAM.confirmedFrom(map, worldMap.ENTER, worldMap.ENTER)).toBe(false);
    expect(SEAM.confirmedFrom(map, worldMap.ENTER, null)).toBe(false);
    expect(SEAM.confirmedFrom(map, worldMap.landControl(worldMap.LANDS[0]!.code), worldMap.landControl(worldMap.LANDS[0]!.code))).toBe(false);
    expect(SEAM.confirmedFrom({ id: route.screen, moment: route.moment }, worldMap.ENTER, worldMap.landControl(worldMap.LANDS[0]!.code))).toBe(false);
    for (const other of ['a', SEAM.controls.pause]) expect(SEAM.confirmedFrom(map, worldMap.ENTER, other), other).toBe(false);
  });

  /**
   * A made-up page of the rule withdrawn (the app before fr7za): every control is a stop in the list's order,
   * the keys go round, a Confirm on a plaque picks it and opens nothing, a Confirm on ENTER opens.
   */
  function oldPage() {
    const plaque = worldMap.landControl(worldMap.LANDS[0]!.code);
    const controls: Box[] = [{ id: plaque, enabled: true }, { id: 'a', enabled: true }, { id: worldMap.ENTER, enabled: true }];
    let at = 0;
    let screen: Screen = { id: MAP, moment: null };
    const pressed: string[] = [];
    const page = {
      keyboard: {
        async press(code: string) {
          pressed.push(code);
          if (code === SEAM.keys.next) at = (at + 1) % controls.length;
          else if (code === SEAM.keys.confirm && controls[at]!.id === worldMap.ENTER) screen = { id: 'entered', moment: null };
        },
      },
      async evaluate(fn: (given: unknown) => unknown, given: unknown) {
        vi.stubGlobal('window', { showcase: { focus: () => controls[at]!.id } });
        return fn(given);
      },
    };
    const look: Look = async () => ({ screen, controls: screen.id === MAP ? controls : [] });
    return { page, look, pressed };
  }

  it('falls back to the walk where the Confirm in place opened nothing: a page of the rule withdrawn is passed as before', async () => {
    const { page, look, pressed } = oldPage();
    const device = keysOf(page);
    const { screen, controls } = await look();
    expect(await device.press(controls.find((c) => c.id === worldMap.ENTER)!, controls, screen, look)).toBe(true);
    expect((await look()).screen.id).toBe('entered');
    // One Confirm in place that opened nothing, then the walk: two moves and the Confirm on ENTER.
    expect(pressed).toEqual([SEAM.keys.confirm, SEAM.keys.next, SEAM.keys.next, SEAM.keys.confirm]);
  });
});
