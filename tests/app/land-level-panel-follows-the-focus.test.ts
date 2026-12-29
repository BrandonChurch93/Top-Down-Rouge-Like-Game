// THE LAND VIEW BY THE KEYS AND THE CONTROLLER: THE LEVEL IN FOCUS IS THE LEVEL PICKED, AND THE LEVEL PANEL TELLS
// IT, OPEN OR LOCKED (the lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's question Q1; the
// mark of the first ten minutes is his: "a new player with keys or a controller passes both before his first
// ride"). The sister of tests/app/map-land-tip-follows-the-focus.test.ts (the World Map, a head of its own).
//
// THE RULING, in his words: "ONE RULE ON EVERY SCREEN WITH A DETAIL AREA (the Store, the Upgrades, the World
// Map, the Land view and any other of that kind): with keys or a controller the thing in focus IS the selected
// thing and the detail area shows it, open or locked. As built is A FAULT. ... Confirm on the thing in focus
// does its deed ...; on a locked thing it opens nothing ... On a tab, on the action or on Back the detail keeps
// the thing last in focus. Tap and click pick as today." His ground: game-plan/SCREENS-menus.md l.499, l.506,
// l.582 and l.545; game-plan/GAME-PLAN-settings.md l.292, l.314 and l.315; LR243 (2).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. With the arrows or the D-pad he moves the ring from seal to seal:
// the level panel goes on telling the level picked before, so the panel tells one level while the ring stands
// on another, until he presses Confirm on each seal to read it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, in the first land with the first
// half of its levels cleared (so that open and locked levels both stand), by the arrows and by the D-pad:
//   (1) wherever the ring comes to stand on a seal, that level is the view's level (`LandView.level`, the level
//       the panel tells), and the ring comes to more seals than one, to an open one and to a locked one;
//   (2) the ring moved from a seal to a control that is no seal (START, Back): the level is still the level last
//       in focus.
//   AS IT STANDS (passes today and after the cure: "Tap and click pick as today"): a tap on a seal picks its
//   level. Until Dec 11, 2026, 8:45 PM MT this case pressed Confirm on the seal; under the ruling Confirm does
//   the seal's deed (SCREENS-menus.md l.581), so that case would have fallen with the cure.
//
// NOT HELD HERE: what Confirm does on a seal in focus under the ruling (its deed, SCREENS-menus.md l.580 on);
// the mouse's hover ("Hover is not ruled"); tap and click; the words of the panel as drawn; the built page.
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
import { isOpenLevel, sealControl } from '../../src/ui/binders/land_view';
import type { LandView } from '../../src/ui/binders/land_view';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { ENTER, LANDS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time limit of each test of this file, its own: the ring is walked over the whole land four ways. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const LAND = 'land_view';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];
/** The first land, and its levels by their numbers. */
const FIRST = LANDS[0]!;
const LEVELS = FIRST.levels.map((l) => l.level);
/** An account with the first half of the first land's levels cleared: open and locked levels both stand in it. */
function halfCleared(): Kept {
  return { ...emptyKept(), clears: { [FIRST.code]: LEVELS.slice(0, Math.floor(LEVELS.length / 2)) } };
}
const levelAt = (id: string | null): number | undefined => LEVELS.find((n) => sealControl(n) === id);

function inLand(window: string) {
  const core: Core = makeCore(window, undefined, undefined, halfCleared());
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, LEVEL_SELECT, ENTER]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Land view stands`).toBe(LAND);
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
  const view = (): LandView => core.view() as LandView;
  return { core, on, steps, view, controls, key, button };
}

describe('the Land view: the level in focus is the level picked', () => {
  it('follows the bend from seal 5 to 6 and previews the locked seal on the left', () => {
    const land = inLand('wide');
    expect(land.on()).toBe(sealControl(6));
    land.button(PAD.down);
    expect(land.on()).toBe(sealControl(5));
    land.key('ArrowUp');
    expect(land.on()).toBe(sealControl(6));
    land.button(PAD.left);
    expect(land.on()).toBe(sealControl(7));
    expect(land.core.screen().moment).toBe('level_locked');
    land.key('ArrowRight');
    expect(land.on()).toBe(sealControl(6));
    expect(land.view().level).toBe(6);
  });
  it('the first land holds open and locked levels under the account of this file', () => {
    const land = inLand(WINDOWS[0]!);
    expect(land.view().land, 'the land entered').toBe(FIRST.code);
    expect(LEVELS.some((n) => isOpenLevel(land.view(), n)), 'an open level').toBe(true);
    expect(LEVELS.some((n) => !isOpenLevel(land.view(), n)), 'a locked level').toBe(true);
  });
  for (const window of WINDOWS) {
    it(`${window}: as it stands, a tap on a seal picks its level`, { timeout: TEST_MS }, () => {
      const land = inLand(window);
      const other = LEVELS.find((n) => n !== land.view().level && land.controls().some((c) => c.id === sealControl(n)));
      expect(other, 'a level that is not the picked one').toBeDefined();
      expect(land.core.act(sealControl(other!)), 'the tap answers').toBe('screen');
      expect(land.view().level, 'the level picked after the tap').toBe(other);
    });
    for (const by of DEVICES) {
      it(`${window}, ${by}: (1) wherever the ring stands on a seal, that level is picked`, { timeout: TEST_MS }, () => {
        const land = inLand(window);
        const stood = new Set<number>(), apart: string[] = [];
        for (const step of land.steps[by]) for (let i = 0; i <= land.controls().length; i += 1) {
          step();
          const level = levelAt(land.on());
          if (level === undefined) continue;
          stood.add(level);
          if (land.view().level !== level) apart.push(`${sealControl(level)} (${isOpenLevel(land.view(), level) ? 'open' : 'locked'})`);
        }
        expect(stood.size, 'the seals the ring came to stand on').toBeGreaterThan(1);
        expect([...stood].some((n) => isOpenLevel(land.view(), n)), 'the ring stood on the seal of an open level').toBe(true);
        expect([...stood].some((n) => !isOpenLevel(land.view(), n)), 'the ring stood on the seal of a locked level').toBe(true);
        expect([...new Set(apart)], 'the levels in focus that were not the level picked').toEqual([]);
      });
      it(`${window}, ${by}: (2) the ring moved off a seal keeps the level last in focus`, { timeout: TEST_MS }, () => {
        const land = inLand(window);
        // Directional moves clamp at the road's edges. Tab can still leave the seals.
        land.steps[by][0]!();
        let last = levelAt(land.on()) ?? null, left = 0;
        const apart: string[] = [];
        for (let i = 0; i <= land.controls().length; i += 1) {
          land.key('Tab');
          const level = levelAt(land.on());
          if (level !== undefined) { last = level; continue; }
          if (last === null) continue;
          left += 1;
          if (land.view().level !== last) apart.push(`on ${land.on()} the level picked is ${land.view().level}, the last in focus ${last}`);
        }
        expect(left, 'the times the ring stood off a seal after a seal').toBeGreaterThan(0);
        expect([...new Set(apart)], 'the level picked apart from the level last in focus').toEqual([]);
      });
    }
  }
});
