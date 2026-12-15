// THE STORE BY THE KEYS AND THE CONTROLLER: THE THING IN FOCUS IS THE THING PICKED, AND THE DETAIL TELLS IT
// (the lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's question Q1). A sister of
// tests/app/land-level-panel-follows-the-focus.test.ts and tests/app/upgrades-detail-follows-the-focus.test.ts
// (heads of their own).
//
// THE RULING, in his words: "ONE RULE ON EVERY SCREEN WITH A DETAIL AREA (the Store, the Upgrades, the World
// Map, the Land view and any other of that kind): with keys or a controller the thing in focus IS the selected
// thing and the detail area shows it, open or locked. As built is A FAULT. ... Confirm on the thing in focus
// does its deed ... On a tab, on the action or on Back the detail keeps the thing last in focus. Tap and click
// pick as today." His ground: game-plan/SCREENS-menus.md l.499, l.506, l.582 and l.545;
// game-plan/GAME-PLAN-settings.md l.292, l.314 and l.315; LR243 (2).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. With the arrows or the D-pad he moves the ring from tile to tile
// of the Store: the plinth, the price and the lock line go on telling the thing picked before, so BUY would
// buy what the ring does not stand on, until he presses Confirm on each tile to read it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, on a new save, on the tab the
// Store opens on, by the arrows and by the D-pad:
//   (1) wherever the ring comes to stand on a tile, that thing is the thing picked (`pickedOf` of the view),
//       and the ring comes to more tiles than one;
//   (2) the ring moved from a tile to a control that is no tile (a tab, BUY, Back): the thing picked is still
//       the thing last in focus.
//   AS IT STANDS (passes today and after the cure: "Tap and click pick as today"): a tap on a tile picks it.
//
// NOT HELD HERE: what Confirm does on a tile in focus under the ruling (its deed, SCREENS-menus.md l.584); the
// other tabs; the mouse's hover ("Hover is not ruled"); the words of the detail as drawn; the built page.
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
import { STORE } from '../../src/ui/binders/main_menu';
import { pickedOf, stateOf, stockOf, tileControl } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time limit of each test of this file, its own: the ring is walked over the whole tab four ways. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SHOP = 'store';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];

function inStore(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, STORE]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Store stands`).toBe(SHOP);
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
  const view = (): StoreView => core.view() as StoreView;
  /** The thing whose tile a control is, among the stock of the tab that stands. */
  const thingAt = (id: string | null): string | undefined => stockOf(view()).find((item) => tileControl(item.id) === id)?.id;
  const picked = (): string | undefined => pickedOf(view())?.id;
  const stateAt = (id: string): string => { const item = stockOf(view()).find((i) => i.id === id); return item === undefined ? 'gone' : stateOf(view(), item); };
  return { core, on, steps, view, controls, thingAt, picked, stateAt };
}

describe('the Store: the thing in focus is the thing picked', () => {
  it('the tab the Store opens on holds more things than one, each a tile in the ring', () => {
    const store = inStore(WINDOWS[0]!);
    const stock = stockOf(store.view());
    expect(stock.length, 'the things of the tab').toBeGreaterThan(1);
    expect(stock.filter((item) => store.controls().some((c) => c.id === tileControl(item.id) && c.enabled)).length, 'the live tiles').toBe(stock.length);
  });
  for (const window of WINDOWS) {
    it(`${window}: as it stands, a tap on a tile picks its thing`, { timeout: TEST_MS }, () => {
      const store = inStore(window);
      const other = stockOf(store.view()).find((item) => item.id !== store.picked());
      expect(other, 'a thing that is not the picked one').toBeDefined();
      expect(store.core.act(tileControl(other!.id)), 'the tap answers').toBe('screen');
      expect(store.picked(), 'the thing picked after the tap').toBe(other!.id);
    });
    for (const by of DEVICES) {
      it(`${window}, ${by}: (1) wherever the ring stands on a tile, that thing is picked`, { timeout: TEST_MS }, () => {
        const store = inStore(window);
        const stood = new Set<string>(), apart: string[] = [];
        for (const step of store.steps[by]) for (let i = 0; i <= store.controls().length; i += 1) {
          step();
          const thing = store.thingAt(store.on());
          if (thing === undefined) continue;
          stood.add(thing);
          if (store.picked() !== thing) apart.push(`${thing} (${store.stateAt(thing)})`);
        }
        expect(stood.size, 'the tiles the ring came to stand on').toBeGreaterThan(1);
        expect([...new Set(apart)], 'the things in focus that were not the thing picked').toEqual([]);
      });
      it(`${window}, ${by}: (2) the ring moved off a tile keeps the thing last in focus`, { timeout: TEST_MS }, () => {
        const store = inStore(window);
        let last: string | null = null, left = 0;
        const apart: string[] = [];
        for (const step of store.steps[by]) for (let i = 0; i <= store.controls().length; i += 1) {
          step();
          const thing = store.thingAt(store.on());
          if (thing !== undefined) { last = thing; continue; }
          if (last === null) continue;
          left += 1;
          if (store.picked() !== last) apart.push(`on ${store.on()} the thing picked is ${String(store.picked())}, the last in focus ${last}`);
        }
        expect(left, 'the times the ring stood off a tile after a tile').toBeGreaterThan(0);
        expect([...new Set(apart)], 'the thing picked apart from the thing last in focus').toEqual([]);
      });
    }
  }
});
