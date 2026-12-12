// THE OUTFITTER BY THE KEYS AND THE CONTROLLER: THE LOOK IN FOCUS IS THE LOOK PICKED, AND THE PREVIEW SHOWS IT
// (the lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's question Q1). A sister of
// tests/app/store-detail-follows-the-focus.test.ts, tests/app/upgrades-detail-follows-the-focus.test.ts and
// tests/app/land-level-panel-follows-the-focus.test.ts (heads of their own).
//
// THE RULING, in his words: "ONE RULE ON EVERY SCREEN WITH A DETAIL AREA (the Store, the Upgrades, the World
// Map, the Land view and any other of that kind): with keys or a controller the thing in focus IS the selected
// thing and the detail area shows it, open or locked. As built is A FAULT. ... Confirm on the thing in focus
// does its deed ... On a tab, on the action or on Back the detail keeps the look last in focus. Tap and click
// pick as today." His ground names the Outfitter's own row: game-plan/SCREENS-menus.md l.506 ("the large
// preview"), beside l.499, l.582 and l.545; game-plan/GAME-PLAN-settings.md l.292, l.314 and l.315; LR243 (2).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. With the arrows or the D-pad he moves the ring from look to look
// of the Outfitter: the large preview and the line under it go on showing the look picked before, so EQUIP
// would wear what the ring does not stand on, until he presses Confirm on each tile to see it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, on a new save, in the Outfitter
// opened from the Loadout of the first land, on the tab it opens on, by the arrows and by the D-pad:
//   (1) wherever the ring comes to stand on a look, that look is the look picked (`pickedOf` of the view),
//       and the ring comes to more looks than one;
//   (2) the ring moved from a look to a control that is no look (a tab, a turn of the preview, EQUIP, Back):
//       the look picked is still the look last in focus.
//   AS IT STANDS (passes today and after the cure: "Tap and click pick as today"): a tap on a look picks it.
//
// NOT HELD HERE: what Confirm does on a look in focus under the ruling (its deed, SCREENS-menus.md l.583:
// "Equip an owned look"); the other tabs; the mouse's hover ("Hover is not ruled"); the preview as drawn; the
// built page.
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
import { START } from '../../src/ui/binders/land_view';
import { OUTFITTER } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { lookControl, looksOf, pickedOf, stateOf } from '../../src/ui/binders/outfitter';
import type { OutfitView } from '../../src/ui/binders/outfitter';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { ENTER } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time limit of each test of this file, its own: the ring is walked over the whole tab four ways. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const WARDROBE = 'outfitter';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];

function inOutfitter(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, LEVEL_SELECT, ENTER, START, OUTFITTER]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Outfitter stands`).toBe(WARDROBE);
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
  const view = (): OutfitView => core.view() as OutfitView;
  /** The look whose tile a control is, among the looks of the tab that stands. */
  const thingAt = (id: string | null): string | undefined => looksOf(view().tab).find((item) => lookControl(item.id) === id)?.id;
  const picked = (): string | undefined => pickedOf(view())?.id;
  const stateAt = (id: string): string => { const item = looksOf(view().tab).find((i) => i.id === id); return item === undefined ? 'gone' : stateOf(view(), item); };
  return { core, on, steps, view, controls, thingAt, picked, stateAt };
}

describe('the Outfitter: the look in focus is the look picked', () => {
  it('the tab the Outfitter opens on holds more looks than one, each a tile in the ring', () => {
    const room = inOutfitter(WINDOWS[0]!);
    const stock = looksOf(room.view().tab);
    expect(stock.length, 'the looks of the tab').toBeGreaterThan(1);
    expect(stock.filter((item) => room.controls().some((c) => c.id === lookControl(item.id) && c.enabled)).length, 'the live tiles').toBe(stock.length);
  });
  for (const window of WINDOWS) {
    it(`${window}: as it stands, a tap on a tile picks its look`, { timeout: TEST_MS }, () => {
      const room = inOutfitter(window);
      const other = looksOf(room.view().tab).find((item) => item.id !== room.picked());
      expect(other, 'a look that is not the picked one').toBeDefined();
      expect(room.core.act(lookControl(other!.id)), 'the tap answers').toBe('screen');
      expect(room.picked(), 'the look picked after the tap').toBe(other!.id);
    });
    for (const by of DEVICES) {
      it(`${window}, ${by}: (1) wherever the ring stands on a tile, that look is picked`, { timeout: TEST_MS }, () => {
        const room = inOutfitter(window);
        const stood = new Set<string>(), apart: string[] = [];
        for (const step of room.steps[by]) for (let i = 0; i <= room.controls().length; i += 1) {
          step();
          const thing = room.thingAt(room.on());
          if (thing === undefined) continue;
          stood.add(thing);
          if (room.picked() !== thing) apart.push(`${thing} (${room.stateAt(thing)})`);
        }
        expect(stood.size, 'the tiles the ring came to stand on').toBeGreaterThan(1);
        expect([...new Set(apart)], 'the looks in focus that were not the look picked').toEqual([]);
      });
      it(`${window}, ${by}: (2) the ring moved off a tile keeps the look last in focus`, { timeout: TEST_MS }, () => {
        const room = inOutfitter(window);
        let last: string | null = null, left = 0;
        const apart: string[] = [];
        for (const step of room.steps[by]) for (let i = 0; i <= room.controls().length; i += 1) {
          step();
          const thing = room.thingAt(room.on());
          if (thing !== undefined) { last = thing; continue; }
          if (last === null) continue;
          left += 1;
          if (room.picked() !== last) apart.push(`on ${room.on()} the look picked is ${String(room.picked())}, the last in focus ${last}`);
        }
        expect(left, 'the times the ring stood off a tile after a tile').toBeGreaterThan(0);
        expect([...new Set(apart)], 'the look picked apart from the look last in focus').toEqual([]);
      });
    }
  }
});
