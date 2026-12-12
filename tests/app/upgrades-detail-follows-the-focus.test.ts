// THE UPGRADES BY THE KEYS AND THE CONTROLLER: THE ROW IN FOCUS IS THE ROW SELECTED, AND THE DETAIL TELLS IT
// (the lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's question Q1). A sister of
// tests/app/map-land-tip-follows-the-focus.test.ts and tests/app/land-level-panel-follows-the-focus.test.ts
// (heads of their own).
//
// THE RULING, in his words: "ONE RULE ON EVERY SCREEN WITH A DETAIL AREA (the Store, the Upgrades, the World
// Map, the Land view and any other of that kind): with keys or a controller the thing in focus IS the selected
// thing and the detail area shows it, open or locked. As built is A FAULT. ... Confirm on the thing in focus
// does its deed ... On a tab, on the action or on Back the detail keeps the thing last in focus. Tap and click
// pick as today." His ground: game-plan/SCREENS-menus.md l.499, l.506, l.582 and l.545;
// game-plan/GAME-PLAN-settings.md l.292, l.314 and l.315; LR243 (2).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. With the arrows or the D-pad he moves the ring from row to row of
// the forge: the detail and its price go on telling the row selected before, so BUY would buy what the ring
// does not stand on, until he presses Confirm on each row to read it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, on a new save, by the arrows and
// by the D-pad:
//   (1) wherever the ring comes to stand on a row (a kind or a single purchase), that row is the view's
//       selected row (`ForgeView.selected`), and the ring comes to more rows than one;
//   (2) the ring moved from a row to a control that is no row (BUY, REFUND, Back): the selected row is still the
//       row last in focus.
//   AS IT STANDS (passes today, it says the rig reads the view): a Confirm on a row selects it.
//
// NOT HELD HERE: what Confirm does on a row in focus under the ruling (its deed, SCREENS-menus.md l.580 on);
// the mouse's hover ("Hover is not ruled"); tap and click; the words of the detail as drawn; the built page.
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { UPGRADES } from '../../src/ui/binders/main_menu';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { KINDS, rowControl, SINGLES } from '../../src/ui/binders/upgrades';
import type { ForgeView } from '../../src/ui/binders/upgrades';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time limit of each test of this file, its own: the ring is walked over the whole forge four ways. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const FORGE = 'upgrades';
const CONFIRM = 'Enter';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];
/** The rows of the forge: the kinds and the single purchases, by their ids. */
const ROWS: readonly string[] = [...KINDS.map((k) => k.id), ...SINGLES];
const rowAt = (id: string | null): string | undefined => ROWS.find((row) => rowControl(row) === id);

function inForge(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, UPGRADES]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Upgrades stand`).toBe(FORGE);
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
    'the arrows': [() => key('ArrowRight'), () => key('ArrowDown'), () => key('ArrowLeft'), () => key('ArrowUp')],
    'the D-pad': [() => button(PAD.right), () => button(PAD.down), () => button(PAD.left), () => button(PAD.up)],
  };
  const view = (): ForgeView => core.view() as ForgeView;
  return { core, key, on, steps, view, controls };
}

describe('the Upgrades: the row in focus is the row selected', () => {
  for (const window of WINDOWS) {
    it(`${window}: as it stands, a Confirm on a row selects it`, { timeout: TEST_MS }, () => {
      const forge = inForge(window);
      const other = ROWS.find((row) => row !== forge.view().selected && forge.controls().some((c) => c.id === rowControl(row)));
      expect(other, 'a row that is not the selected one').toBeDefined();
      for (const step of forge.steps['the arrows']) for (let i = 0; i <= forge.controls().length && forge.on() !== rowControl(other!); i += 1) step();
      expect(forge.on(), 'the ring reaches it by the arrows').toBe(rowControl(other!));
      forge.key(CONFIRM);
      expect(forge.view().selected, 'the row selected after Confirm').toBe(other);
    });
    for (const by of DEVICES) {
      it(`${window}, ${by}: (1) wherever the ring stands on a row, that row is selected`, { timeout: TEST_MS }, () => {
        const forge = inForge(window);
        const stood = new Set<string>(), apart: string[] = [];
        for (const step of forge.steps[by]) for (let i = 0; i <= forge.controls().length; i += 1) {
          step();
          const row = rowAt(forge.on());
          if (row === undefined) continue;
          stood.add(row);
          if (forge.view().selected !== row) apart.push(row);
        }
        expect(stood.size, 'the rows the ring came to stand on').toBeGreaterThan(1);
        expect([...new Set(apart)], 'the rows in focus that were not the row selected').toEqual([]);
      });
      it(`${window}, ${by}: (2) the ring moved off a row keeps the row last in focus`, { timeout: TEST_MS }, () => {
        const forge = inForge(window);
        let last: string | null = null, left = 0;
        const apart: string[] = [];
        for (const step of forge.steps[by]) for (let i = 0; i <= forge.controls().length; i += 1) {
          step();
          const row = rowAt(forge.on());
          if (row !== undefined) { last = row; continue; }
          if (last === null) continue;
          left += 1;
          if (forge.view().selected !== last) apart.push(`on ${forge.on()} the row selected is ${forge.view().selected}, the last in focus ${last}`);
        }
        expect(left, 'the times the ring stood off a row after a row').toBeGreaterThan(0);
        expect([...new Set(apart)], 'the row selected apart from the row last in focus').toEqual([]);
      });
    }
  }
});
