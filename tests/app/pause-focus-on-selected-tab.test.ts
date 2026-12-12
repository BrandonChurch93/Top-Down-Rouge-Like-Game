// AFTER NEXT TAB ON THE PAUSE THE FOCUS IS LEFT ON THE TAB THAT IS NO LONGER SELECTED (floor reader 7, a walk
// of the Pause by the keys and by the controller, Dec 11, 2026).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He pauses a ride. The Pause opens on `BUILD` with the focus on
// that tab. He presses Next tab (`E`, `RB`): `STATS` shows, and the ring still stands on `BUILD`, the tab
// that is not selected. He presses Confirm to act on what he sees and is sent back to Build. The same the
// other way, from `STATS` by Previous tab (`Q`, `LB`).
//
// THE RULE. game-plan/LEAD-RULINGS.md LR150: "In Pause put controller focus on the selected tab."
// game-plan/GAME-PLAN-settings.md l.314: "On tabbed screens (Settings, Store, Outfitter, Codex, Pause), focus
// starts on the active tab or category rail".
//
// WHY, by reading (src/app/inputs/intents.ts, `takeIntent`, the intent `tab` on the Pause): the press is the
// tap on the other tab and nothing is said to the focus, which keeps the control it stood on.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase: with the focus on a tab of the
// Pause at the press, after Next tab or Previous tab by the key or by the shoulder the focus stands on the
// tab now selected, and a Confirm then changes no tab. Which tab is selected is read from the composed
// screen (the tab it draws as picked), never typed.
// NOT HELD HERE: where the focus stood on a row under the tabs at the press (RESUME, SETTINGS, RESTART,
// LEAVE); the Settings, the Store, the Outfitter and the Codex, whose PICK in src/app/inputs/intents.ts
// keeps the focus where it is (the lead's to rule); the ring drawn on the page.
//
// What is typed is the keyboard's own name of a key (W3C UI Events, KeyboardEvent.code). The shoulders are
// found by what the controller's reader says of each button, not typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, oneEach, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time one test of this file may take: it begins a ride and composes the Pause a few times. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const TAB_ROLE = 'tab';
const CONFIRM = 'Enter';
/** The steps a ride is given to show the Pause it was asked for. */
const PAUSE_STEPS = WINDOWS.length * 2;
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** The devices that switch a tab, each by its two presses: to the next tab, to the one before. */
const DEVICES = ['the keys', 'the shoulders'] as const;
type Device = (typeof DEVICES)[number];
const TAB_KEYS: Record<number, string> = { 1: 'KeyE', [-1]: 'KeyQ' };

/** A player on the Pause of a ride just begun, a keyboard and a controller attached. */
function onPause(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  expect(core.act(RIDE), `${window}: the ride`).toBe('screen');
  core.step();
  core.act(PAUSE);
  for (let i = 0; i < PAUSE_STEPS && core.screen().id !== PAUSE; i += 1) core.step();
  expect(core.screen().id, `${window}: the Pause`).toBe(PAUSE);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    on();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    core.step();
    on();
  };
  const key = (code: string): void => take([keyIntent(code, listens(core) ? 'listen' : 'page', false, core.bindings())]);
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands. */
  const said = (place: number): Intent[] => new PadReader().read(padOf([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  const shoulder = (step: number): number => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === 'tab' && i.step === step));
    expect(place, `${window}: a button of the controller is read as the tab's step ${step}`).toBeDefined();
    return place!;
  };
  /** One step along the tabs by the device. */
  const turn = (by: Device, step: 1 | -1): void => (by === 'the keys' ? key(TAB_KEYS[step]!) : take(said(shoulder(step))));
  const tabs = () => oneEach(controls().filter((c) => c.role === TAB_ROLE));
  /** The tab the composed Pause draws as the one selected. */
  const selected = (): string | undefined => tabs().find((c) => c.picked === true)?.id;
  /** The focus brought to a control by Down, as many steps at most as the screen has controls. */
  const to = (id: string): boolean => {
    for (let i = 0; i <= controls().length && on() !== id; i += 1) key('ArrowDown');
    return on() === id;
  };
  return { core, on, key, turn, tabs, selected, to };
}

describe('on the Pause the focus stands on the selected tab after Next tab and Previous tab', () => {
  for (const window of WINDOWS) {
    const told = (at: ReturnType<typeof onPause>, what: string) =>
      console.log(`pause-focus-on-selected-tab: ${window}, ${what}: selected ${String(at.selected())}, focus ${String(at.on())}, moment ${String(at.core.screen().moment)}`);

    it(`${window}: as it stands, the Pause opens with two tabs and the focus on the one selected`, () => {
      const at = onPause(window);
      expect(at.tabs().length, `${window}: the tabs of the Pause`).toBeGreaterThan(1);
      expect(at.selected(), `${window}: a tab is selected`).toBe(at.tabs()[0]!.id);
      expect(at.on(), `${window}: the focus as the Pause opens`).toBe(at.selected());
    }, TEST_MS);

    for (const by of DEVICES) {
      it(`${window}, ${by}: Next tab from the first tab, the focus stands on the tab now selected`, () => {
        const at = onPause(window);
        const [first, second] = at.tabs().map((c) => c.id);
        expect(at.on()).toBe(first);
        at.turn(by, 1);
        told(at, `${by}, Next tab`);
        expect(at.core.screen().id).toBe(PAUSE);
        expect(at.selected(), `${window}, ${by}: Next tab selects the second tab`).toBe(second);
        expect(at.on(), `${window}, ${by}: the focus after Next tab`).toBe(second);
      }, TEST_MS);

      it(`${window}, ${by}: Next tab, then Confirm: the tab shown stays`, () => {
        const at = onPause(window);
        const [, second] = at.tabs().map((c) => c.id);
        at.turn(by, 1);
        expect(at.selected()).toBe(second);
        at.key(CONFIRM);
        told(at, `${by}, Next tab, Confirm`);
        expect(at.core.screen().id, `${window}, ${by}: the Pause still stands`).toBe(PAUSE);
        expect(at.selected(), `${window}, ${by}: Confirm after Next tab leaves the tab he sees`).toBe(second);
      }, TEST_MS);

      it(`${window}, ${by}: Previous tab from the second tab, the focus stands on the tab now selected`, () => {
        const at = onPause(window);
        const [first, second] = at.tabs().map((c) => c.id);
        expect(at.to(second!), `${window}: the keys reach ${second}`).toBe(true);
        at.key(CONFIRM);
        expect(at.selected(), `${window}: Confirm on the second tab selects it`).toBe(second);
        expect(at.on(), `${window}: and the focus stays on it`).toBe(second);
        at.turn(by, -1);
        told(at, `${by}, Previous tab`);
        expect(at.selected(), `${window}, ${by}: Previous tab selects the first tab`).toBe(first);
        expect(at.on(), `${window}, ${by}: the focus after Previous tab`).toBe(first);
      }, TEST_MS);
    }
  }
});
