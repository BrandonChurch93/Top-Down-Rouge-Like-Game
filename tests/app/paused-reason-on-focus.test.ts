// THE FOCUS'S HALF OF THE REASON OF THE DEAD IMPORT AND DELETE ON THE SIDEWAYS PHONE (floor reader 7, Dec 11,
// 2026; a fault by the lead's ruling fr7r6 (a) of 6:05 PM MT, Dec 11: "on the sideways phone the focus must
// be able to land on the dead Import and Delete of the paused Save group, and the reason shows on it. One red
// by you, the row by the keeper, the cure by the owner of the Settings files, the app builder.").
//
// THE RULE. game-plan/rulings/LR508.md l.23 (h): "From Pause Import and Delete are dim. Their reason
// (`menu.settings.not_in_run`) stands once under Delete on the upright phone, the iPad and the computer. On
// the sideways phone it is not drawn: a tap on a dead button, or the focus on it, shows it: for
// `IMPORT SAVE CODE` in the `tooltip` part over it ... and for a button of the second pair on a row of its
// own over that pair".
//
// THE FAULT, MEASURED under Node on the app's line 9fa3fcf9 (walks 289 and 290; main c8fa7029 by READ of
// src/app/inputs/intents.ts: the ring walks the live controls alone): on the sideways phone the ring of the
// keys and of the controller steps over the dead Import and Delete, so a player with no finger on the glass
// is never told why the two are dead. The tap's half is held by tests/app/paused-reason-press.test.ts, whose
// head says of this half: NOT ASKED HERE.
//
// WHAT THIS HOLDS, in each window whose family carries the forms of the reason shown (the sideways phone),
// at each Text size, by the arrows and by the D-pad: the focus can be walked onto each dead row; with the
// focus on it the row stays dim, the reason is said once, for Import in the `tooltip` part; the ride is held.
// NOT HELD HERE: what a Confirm on a dead row in focus does; when the reason leaves; the other windows, where
// the reason stands drawn; the page (a browser), where the list is brought to the row in focus.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { PAUSE_SETTINGS, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { pressedAt } from '../../src/app/inputs/lists';
import { NOT_IN_RUN } from '../../src/app/roads';
import { pctOf } from '../../src/ui/chest-extras';
import { layoutMoments } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, layoutFile, makeCore, WINDOW_NAMES } from './helpers';

/** The limit of a test of this file: it reads carried files and rides two steps. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCALES = textScales();
const TEXT_SIZE = 'text_size_pct';
/** The row that tells the Save group is the one shown (it stands in that group alone). */
const EXPORT = 'menu.settings.export';
const REASON_KEY = 'menu.settings.not_in_run';
const REASON = words(REASON_KEY);
/** The part of the kit a tip is laid in (LR508 l.23 (h): "in the `tooltip` part over it"). */
const TOOLTIP = 'tooltip';
const IMPORT = 'menu.settings.import', DELETE = 'menu.settings.delete';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** The devices that move a focus, each by its steps down and up the group. */
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];

/** A ride begun and paused, the Settings opened from Pause, the Save group shown; the keys and a controller in hand. */
function pausedSave(window: string, size: number) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.store.setSetting(TEXT_SIZE, size);
  core.act('menu.title.ride');
  core.step();
  core.act('pause');
  core.step();
  expect(core.act(PAUSE_SETTINGS)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
  const focus = new Focus();
  const reader = new PadReader();
  const controls = () => composed(core).controls;
  const on = (): string | null => focus.on(core.screen(), controls());
  const key = (code: string) => { on(); const took = takeIntent(core, focus, controls(), keyIntent(code, 'page', false, core.bindings())!); on(); return took; };
  /** A fresh press of a button of the controller, as the page reads it: at rest first, then down, then at rest. */
  const button = (index: number) => {
    on();
    const read = (pad: PadLike) => reader.read(pad, false, tabbed(core.screen().id), core.bindings(), false);
    read(padOf());
    const took = read(padOf([index])).intents.map((intent) => takeIntent(core, focus, controls(), intent));
    read(padOf());
    on();
    return took;
  };
  const steps: Record<Device, (() => unknown)[]> = {
    'the arrows': [() => key('ArrowDown'), () => key('ArrowUp')],
    'the D-pad': [() => button(PAD.down), () => button(PAD.up)],
  };
  /** The focus walked to `id` by the device, a press of nothing; the controls it stood on, in order. */
  const to = (id: string, by: Device): { reached: boolean; stood: string[] } => {
    const stood: string[] = [];
    for (const step of steps[by]) {
      for (let i = 0; i <= controls().length && on() !== id; i += 1) { step(); stood.push(String(on())); }
      if (on() === id) return { reached: true, stood };
    }
    return { reached: false, stood };
  };
  return { core, on, to };
}
const said = (core: Core, places?: Record<string, number>): number => composed(core, places).items.filter((item) => item.kind === 'text' && item.text === REASON).length;
/** Where the page stands the lists for a control: the control whole in its list (src/app/inputs/lists.ts). */
const broughtTo = (core: Core, id: string): Record<string, number> => pressedAt(id, composed(core).controls, {}) ?? {};
const dim = (core: Core): string[] => composed(core).controls.filter((c) => NOT_IN_RUN.includes(c.id) && !c.enabled).map((c) => c.id).sort();
/** Every part of a carried file, the nested ones too. */
type Part = { name: string; part?: string; text_key?: string; children?: Part[] };
const parts = (list: readonly Part[]): Part[] => list.flatMap((el) => [el, ...parts(el.children ?? [])]);
/** The parts of the carried file of the screen showing that hold the reason's words. */
function reasonParts(core: Core, scale: number): Part[] {
  const file = layoutFile(SETTINGS, core.screen().moment!, core.layout().family, scale);
  return parts(file.elements as unknown as Part[]).filter((el) => el.text_key === REASON_KEY);
}
/** Whether the window's family carries the forms of the reason shown beyond the paused group itself (the sideways phone's). */
const showsOnAsk = (core: Core): boolean => layoutMoments(core.layout().family).some((form) => form.startsWith(`${SETTINGS}/${core.screen().moment!}_`));

describe('the focus on a dead row of the paused Save group shows its reason where it is not drawn (LR508.md l.23 (h))', () => {
  let asked = 0;
  for (const window of WINDOWS) for (const scale of SCALES) {
    const size = pctOf(scale);
    if (!showsOnAsk(pausedSave(window, size).core)) continue;
    asked += 1;

    for (const by of DEVICES) {
      it(`${window}, Text ${size}, ${by}: as it stands, the reason is not drawn, the two rows are dim, and the device moves the focus`, () => {
        const at = pausedSave(window, size);
        expect(said(at.core), 'before any ask the reason is not drawn').toBe(0);
        expect(dim(at.core)).toEqual([...NOT_IN_RUN].sort());
        const first = at.on();
        const walk = at.to(IMPORT, by);
        expect(new Set(walk.stood).size, `${by} move the focus from ${String(first)} over the group's live controls`).toBeGreaterThan(1);
        expect(at.core.screen().id).toBe(SETTINGS);
      }, TEST_MS);

      it(`${window}, Text ${size}, ${by}: the focus lands on the dead Import and its reason shows in the tooltip over it`, () => {
        const at = pausedSave(window, size);
        const walk = at.to(IMPORT, by);
        console.log(`paused-reason-on-focus: ${window}, Text ${size}, ${by}, Import: stood on ${[...new Set(walk.stood)].join(' ')}`);
        expect(walk.reached, `${by} bring the focus onto the dead Import (the ring stood on: ${[...new Set(walk.stood)].join(' ')})`).toBe(true);
        expect(dim(at.core), 'the rows stay dim').toEqual([...NOT_IN_RUN].sort());
        expect(said(at.core), 'the focus on the dead Import says why, once').toBe(1);
        expect(reasonParts(at.core, scale).map((el) => el.part)).toEqual([TOOLTIP]);
        expect(at.core.state(), 'the ride is held under the Settings').not.toBeNull();
      }, TEST_MS);

      it(`${window}, Text ${size}, ${by}: the focus lands on the dead Delete and its reason shows on its row`, () => {
        const at = pausedSave(window, size);
        const walk = at.to(DELETE, by);
        console.log(`paused-reason-on-focus: ${window}, Text ${size}, ${by}, Delete: stood on ${[...new Set(walk.stood)].join(' ')}`);
        expect(walk.reached, `${by} bring the focus onto the dead Delete (the ring stood on: ${[...new Set(walk.stood)].join(' ')})`).toBe(true);
        expect(dim(at.core), 'the rows stay dim').toEqual([...NOT_IN_RUN].sort());
        expect(Math.max(said(at.core), said(at.core, broughtTo(at.core, DELETE))), 'the focus on the dead Delete says why, once, the row whole in its list').toBe(1);
        expect(reasonParts(at.core, scale).map((el) => el.part ?? null)).toEqual([null]);
        expect(at.core.state(), 'the ride is held under the Settings').not.toBeNull();
      }, TEST_MS);
    }
  }

  it('one window at least shows the reason on an ask alone, at every Text size', () => {
    expect(asked).toBeGreaterThan(0);
    expect(asked % SCALES.length).toBe(0);
  });
});
