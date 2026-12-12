// THE WORLD MAP BY THE KEYS AND THE CONTROLLER: THE LAND IN FOCUS IS THE LAND PICKED, AND THE LAND TIP TELLS IT,
// OPEN OR LOCKED (the lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's question Q1; the
// mark of the first ten minutes is his: "a new player with keys or a controller passes both before his first
// ride").
//
// THE RULING, in his words: "ONE RULE ON EVERY SCREEN WITH A DETAIL AREA (the Store, the Upgrades, the World
// Map, the Land view and any other of that kind): with keys or a controller the thing in focus IS the selected
// thing and the detail area shows it, open or locked. As built is A FAULT. ... Confirm on the thing in focus
// does its deed ...; on a locked thing it opens nothing ... On a tab, on the action or on Back the detail keeps
// the thing last in focus. Tap and click pick as today." His ground: game-plan/SCREENS-menus.md l.499, l.506,
// l.582 and l.545; game-plan/GAME-PLAN-settings.md l.292, l.314 and l.315; LR243 (2).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. With the arrows or the D-pad he moves the ring from land to land:
// the halo and the land tip stay on the land picked before, so the tip tells one land while the ring stands on
// another, until he presses Confirm on each land to read it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, with about half the lands
// cleared (so that open and locked lands both stand), by the arrows and by the D-pad:
//   (1) wherever the ring comes to stand on a land, that land is the map's picked land (`MapView.picked`, "under
//       the halo, and told in the land tip"), and the ring comes to more lands than one;
//   (2) the ring moved from a land to a control that is no land (ENTER, Back): the picked land is still the land
//       last in focus.
//   AS IT STANDS (passes today, it says the rig reads the view): a Confirm on a land picks it.
//
// NOT HELD HERE: what Confirm does on a land in focus under the ruling (its deed, SCREENS-menus.md l.580 on; the
// test tests/app/map-focus.test.ts of main holds the press as it stood and changes with the cure, by the
// ruling); the mouse's hover ("Hover is not ruled"); tap and click; the pan of the map; the words of the tip
// as drawn; the built page.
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
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { LANDS, isOpen, landControl } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time limit of each test of this file, its own: the ring is walked over the whole map four ways. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAP = 'world_map';
const CONFIRM = 'Enter';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];
/** An account with the first half of the lands cleared whole: open lands and locked lands both stand. */
function halfCleared(): Kept {
  const clears = Object.fromEntries(LANDS.slice(0, Math.floor(LANDS.length / 2)).map((land) => [land.code, land.levels.map((l) => l.level)]));
  return { ...emptyKept(), clears };
}
const landAt = (id: string | null) => LANDS.find((land) => landControl(land.code) === id);

function onMap(window: string) {
  const core: Core = makeCore(window, undefined, undefined, halfCleared());
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, LEVEL_SELECT]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the World Map stands`).toBe(MAP);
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
  const picked = (): number => (core.view() as MapView).picked;
  return { core, key, on, steps, picked, controls };
}

describe('the World Map: the land in focus is the land picked', () => {
  for (const window of WINDOWS) {
    it(`${window}: as it stands, a Confirm on a land picks it`, { timeout: TEST_MS }, () => {
      const map = onMap(window);
      const other = LANDS.find((land) => land.number !== map.picked() && map.controls().some((c) => c.id === landControl(land.code)));
      expect(other, 'a land that is not the picked one').toBeDefined();
      for (const step of map.steps['the arrows']) for (let i = 0; i <= map.controls().length && map.on() !== landControl(other!.code); i += 1) step();
      expect(map.on(), 'the ring reaches it by the arrows').toBe(landControl(other!.code));
      map.key(CONFIRM);
      expect(map.picked(), 'the land picked after Confirm').toBe(other!.number);
    });
    for (const by of DEVICES) {
      it(`${window}, ${by}: (1) wherever the ring stands on a land, that land is picked`, { timeout: TEST_MS }, () => {
        const map = onMap(window);
        const stood = new Set<string>(), apart: string[] = [];
        for (const step of map.steps[by]) for (let i = 0; i <= map.controls().length; i += 1) {
          step();
          const land = landAt(map.on());
          if (land === undefined) continue;
          stood.add(land.code);
          if (map.picked() !== land.number) apart.push(`${land.code} (${isOpen(map.core.view() as MapView, land.number) ? 'open' : 'locked'})`);
        }
        expect(stood.size, 'the lands the ring came to stand on').toBeGreaterThan(1);
        expect([...new Set(apart)], 'the lands in focus that were not the land picked').toEqual([]);
      });
      it(`${window}, ${by}: (2) the ring moved off a land keeps the land last in focus`, { timeout: TEST_MS }, () => {
        const map = onMap(window);
        let last: number | null = null, left = 0;
        const apart: string[] = [];
        for (const step of map.steps[by]) for (let i = 0; i <= map.controls().length; i += 1) {
          step();
          const land = landAt(map.on());
          if (land !== undefined) { last = land.number; continue; }
          if (last === null) continue;
          left += 1;
          if (map.picked() !== last) apart.push(`on ${map.on()} the picked land is ${map.picked()}, the last in focus ${last}`);
        }
        expect(left, 'the times the ring stood off a land after a land').toBeGreaterThan(0);
        expect([...new Set(apart)], 'the picked land apart from the land last in focus').toEqual([]);
      });
    }
  }
});
