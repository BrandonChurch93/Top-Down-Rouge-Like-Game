// OWED (the keeper's row O3167; the lead's ruling fr7zy of Dec 11, 2026, 1:12 PM MT, (b); floor reader 7):
// ON THE RAIL OF THE SETTINGS THE GROUP OPENS AS THE FOCUS PASSES ALONG IT, BY THE ARROWS AND BY THE D-PAD.
//
// The plan (game-plan/GAME-PLAN-settings.md l.297, the row "Settings and Save modals"): keyboard and mouse,
// "Arrows/`Q`/`E` switch category"; controller, "`LB`/`RB` or D-pad switch category"; "`Enter`, `Space`, and
// `A` toggle or activate".
// The ruling, (b): "THE ARROWS AND THE D-PAD OF THE SETTINGS: A FAULT, small, by the letter of l.297 ... So on
// the rail of the Settings the group opens as the focus passes along it, by the arrows and by the D-pad, and
// the focus on that rail never stands on a tab that is not open. The Store, the Outfitter, the Codex and the
// Pause keep their rule: Q, E, LB, RB, a click or a tap (l.288, l.294, l.296)."
//
// THE FAULT A PLAYER MEETS: he opens the Settings; the focus stands on the first group's plate, which is open.
// He presses an arrow, or the D-pad: the ring goes to the next group's plate and the list under the rail does
// not change. The ring is on one group and the rows are another's; he must press Confirm to see the group he
// stands on. The same when he comes onto the rail from the rows under it: the ring lands on a group that is
// not the one shown.
//
// WHAT IS ASKED, on each window the showcase names, by the keyboard alone and by the controller alone, on
// the Settings opened from the Title and on the Settings opened from a Pause:
//   each arrow of the device (the four arrow keys; the four of the D-pad) pressed again and again from where
//   the focus first stands, once for every control the screen bears and once more for every tab: wherever
//   the focus stands on a plate of the rail after a press, that plate is the group now open.
// THE CONTROLS, green before and after:
//   - the walk is no empty one: by the arrows of each device the focus comes to stand on every plate of the
//     rail (so a cure that keeps the focus off the rail does not pass);
//   - the Store, the Outfitter, the Codex and the Pause keep their rule: the same arrows walked the same way
//     open no other tab than the one that was open.
// NOT HELD HERE: the left stick (the ruling names the arrows and the D-pad); the Tab key; where the focus
// goes when it comes onto the rail from under it (onto the open group's plate, or the group it lands on
// opens: either holds the ruling's letter, and the choice is the cure's); the Save modals of l.297; the focus
// after `Q`, `E`, `LB`, `RB` (the row O3165, tests/app/tab-change-focus-on-open-tab.test.ts); the ring drawn;
// a built page.
//
// No tab and no control is typed here: the tabs are those the composed file bears with the role of a tab, the
// open one is the one it draws picked. Typed: the roads to the screens, as tests/app/road.test.ts and
// tests/app/pause-page.ts press them, and the keyboard's own names of the arrow keys (W3C UI Events,
// KeyboardEvent.code); the D-pad's places are the app's own (`PAD`), and the way each arrow steps is what the
// app's readers say of it.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { SETTINGS } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files, opens a screen on one window once for each arrow and walks it whole; for the Pause it steps a ride just begun. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TAB_ROLE = 'tab';
const DEVICES = ['keyboard', 'controller'] as const;
type Device = (typeof DEVICES)[number];
/** The arrows of each device: the keyboard's four arrow keys by their code, the D-pad's four by the app's name of the place. */
const ARROW_KEYS = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'] as const;
const DPAD = ['right', 'down', 'left', 'up'] as const satisfies readonly (keyof typeof PAD)[];
const MAIN = 'menu.title.main_menu', RIDE = 'menu.title.ride', PAUSE = 'pause', PAUSE_SETTINGS = 'run.pause.settings';
type Screen = { name: string; road: readonly string[]; ride?: true };
/** The Settings, by the two roads a player has to them. */
const SETTINGS_SCREENS: readonly Screen[] = [
  { name: 'Settings from the Title', road: [SETTINGS] },
  { name: 'Settings from a Pause', road: [RIDE, PAUSE, PAUSE_SETTINGS], ride: true },
];
/** The four tabbed screens the ruling leaves to their own rule (l.288, l.294, l.296). */
const OTHERS: readonly Screen[] = [
  { name: 'Store', road: [MAIN, 'menu.main.store'] },
  { name: 'Outfitter', road: [MAIN, 'level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.outfitter'] },
  { name: 'Codex', road: [MAIN, 'menu.main.codex'] },
  { name: 'Pause', road: [RIDE, PAUSE], ride: true },
];
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page on a tabbed screen, played by one device alone: the app's core with the app's own Focus beside it, told as src/app/game.ts tells it. */
function page(window: string, device: Device, screen: Screen) {
  const at = `${window}, ${device}, ${screen.name}`;
  const core: Core = screen.ride === true ? makeCore(window) : makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.setAttached({ keyboard: device === 'keyboard', controller: device === 'controller' });
  if (screen.ride !== true) core.openScreen('title', 'returning_main');
  for (const id of screen.road) {
    expect(core.act(id), `${at}: ${id}`).not.toBe('none');
    for (let i = 0; i < WINDOWS.length && core.state() !== null && id === PAUSE && core.screen().id !== PAUSE; i += 1) core.step();
    if (id === RIDE || id === PAUSE_SETTINGS) core.step();
  }
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    on();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    if (core.state() !== null) core.step();
    on();
  };
  /** One press of an arrow of the device, read by the app's own reader on the screen that stands (src/app/game.ts, `onKeyDown` and `pollPad`). */
  const arrow = (n: number): void =>
    (device === 'keyboard'
      ? take([keyIntent(ARROW_KEYS[n]!, 'page', false, core.bindings())])
      : take(new PadReader().read(pad([PAD[DPAD[n]!]]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents));
  const tabs = (): string[] => [...new Set(controls().filter((c) => c.role === TAB_ROLE && c.enabled).map((c) => c.id))];
  const open = (): string | undefined => controls().find((c) => c.role === TAB_ROLE && c.picked === true)?.id;
  const live = (): number => new Set(controls().filter((c) => c.enabled).map((c) => c.id)).size;
  return { at, on, arrow, tabs, open, live, where: () => `${core.screen().id}/${String(core.screen().moment)}` };
}
const ARROWS = (device: Device): readonly string[] => (device === 'keyboard' ? ARROW_KEYS : DPAD.map((d) => `D-pad ${d}`));

type Walk = { rail: string[]; first: string | undefined; stood: Set<string>; opened: Set<string>; astray: string[]; presses: number };
/** Each arrow of the device walked on a page of its own: once for every control the screen bears and once more for every tab. */
function walk(window: string, device: Device, screen: Screen): Walk {
  const out: Walk = { rail: [], first: undefined, stood: new Set(), opened: new Set(), astray: [], presses: 0 };
  ARROWS(device).forEach((name, n) => {
    const p = page(window, device, screen);
    out.rail = p.tabs();
    out.first = p.open();
    const presses = p.live() + out.rail.length;
    for (let i = 0; i < presses; i += 1) {
      const from = p.on();
      p.arrow(n);
      out.presses += 1;
      const now = p.on();
      const shown = p.open();
      if (shown !== undefined) out.opened.add(shown);
      if (now === null || !p.tabs().includes(now)) continue;
      out.stood.add(now);
      if (now !== shown) out.astray.push(`${p.at}: ${name}, press ${i + 1}, from ${String(from)}: the focus stands on the plate ${now} and the group open is ${String(shown)} (${p.where()})`);
    }
  });
  return out;
}
const walks = new Map<string, Walk>();
const walked = (window: string, device: Device, screen: Screen): Walk => {
  const key = `${window}, ${device}, ${screen.name}`;
  if (!walks.has(key)) walks.set(key, walk(window, device, screen));
  return walks.get(key)!;
};
const CELLS = WINDOWS.flatMap((window) => DEVICES.map((device) => ({ window, device })));

describe('OWED (O3167), the Settings: wherever an arrow or the D-pad leaves the focus on a plate of the rail, that group is the one open', () => {
  for (const screen of SETTINGS_SCREENS) {
    for (const { window, device } of CELLS) {
      it(`${screen.name}, ${window}, ${device}: no arrow leaves the focus on a group that is not open`, { timeout: TEST_MS }, () => {
        const w = walked(window, device, screen);
        expect(w.rail.length, `${window}, ${device}, ${screen.name}: the rail bears more than one tab`).toBeGreaterThan(1);
        console.log(`settings-rail: ${window}, ${device}, ${screen.name}: ${w.presses} presses of ${ARROWS(device).length} arrows; the focus stood on ${w.stood.size} of ${w.rail.length} plates; groups seen open ${w.opened.size}; ${w.astray.length} stands on a plate whose group is not open`);
        expect(w.astray).toEqual([]);
      });
    }
  }
});

describe('CONTROL: the walk is no empty one, and the other tabbed screens keep their rule', () => {
  for (const screen of SETTINGS_SCREENS) {
    for (const { window, device } of CELLS) {
      it(`${screen.name}, ${window}, ${device}: by the arrows the focus comes to stand on every plate of the rail`, { timeout: TEST_MS }, () => {
        const w = walked(window, device, screen);
        expect(w.rail.length).toBeGreaterThan(1);
        expect([...w.stood].sort(), `${window}, ${device}, ${screen.name}: the plates the focus stood on`).toEqual([...w.rail].sort());
      });
    }
  }
  for (const { window, device } of CELLS) {
    it(`${window}, ${device}: on the Store, the Outfitter, the Codex and the Pause no arrow opens another tab`, { timeout: TEST_MS }, () => {
      for (const screen of OTHERS) {
        const w = walked(window, device, screen);
        expect(w.rail.length, `${window}, ${device}, ${screen.name}: the rail bears more than one tab`).toBeGreaterThan(1);
        expect(w.first, `${window}, ${device}, ${screen.name}: a tab is open`).toBeDefined();
        expect([...w.opened], `${window}, ${device}, ${screen.name}: the tabs seen open through ${w.presses} presses of the arrows`).toEqual([w.first]);
      }
    });
  }
});
