// THE ARMOURY BY THE KEYS AND THE CONTROLLER: THE ENTRY IN FOCUS IS THE ENTRY CHOSEN, AND THE DETAIL TELLS IT
// (the lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's questions Q1 and Q3). A sister of
// tests/app/store-detail-follows-the-focus.test.ts and tests/app/outfitter-preview-follows-the-focus.test.ts
// (heads of their own).
//
// THE RULING, in his words. Q1: "ONE RULE ON EVERY SCREEN WITH A DETAIL AREA (the Store, the Upgrades, the
// World Map, the Land view and any other of that kind): with keys or a controller the thing in focus IS the
// selected thing and the detail area shows it, open or locked. As built is A FAULT. ... On a tab, on the action
// or on Back the detail keeps the thing last in focus. Tap and click pick as today." Q3 names the Armoury under
// it: an entry is "Selected (by focus under Q1, by tap, click or Confirm)". His ground:
// game-plan/SCREENS-menus.md l.499, l.506, l.582 and l.545; game-plan/GAME-PLAN-settings.md l.292, l.314 and
// l.315; LR243 (2).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. With the arrows or the D-pad he moves the ring from tile to tile
// of the Armoury: the detail goes on telling the entry chosen before, or none, until he presses Confirm on
// each tile to read it.
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, on a new save whose doors of
// Main are earned, by the arrows and by the D-pad, for the entries the save has met:
//   (1) wherever the ring comes to stand on the tile of an entry met, that entry is the entry chosen
//       (`ArmouryView.chosen`), and the ring comes to more such tiles than one;
//   (2) the ring moved from such a tile to a control that is no tile (a tab, a section, Back): the entry
//       chosen is still the entry last in focus.
//   AS IT STANDS (passes today and after the cure: "Tap and click pick as today"): a tap on the tile of an
//   entry met chooses it.
//
// WHICH CONTROL IS THE TILE OF WHICH ENTRY is asked of the binder's own `press`, no name typed here.
//
// NOT HELD HERE: an entry not yet met (it does not answer at all today: the keeper's row O3267,
// tests/app/armoury-entry-not-met-answers.test.ts; after the ring has stood on one, this file waits for the
// next tile of an entry met before it holds (2) again); the links inside the detail; what Confirm does on a
// tile in focus; the mouse's hover ("Hover is not ruled"); the Bestiary and the Achievements; the words of the
// detail as drawn; the built page.
//
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { entries, isMet, linkOf, press, screens } from '../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../src/ui/binders/codex_armoury';
import { doorKey, EARNED } from '../../src/ui/binders/main_menu';
import { MAIN_MENU } from '../../src/ui/binders/title';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The time limit of each test of this file, its own: the ring is walked over the whole Armoury four ways. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ARMOURY = screens[0];
const DOOR = EARNED.find((door) => door === 'codex')!;
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];

/** A player with a new save whose doors of Main are earned, in the Armoury opened from Main. */
async function inArmoury(window: string) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((kept) => { kept.doors = [...EARNED]; });
  const core: Core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN_MENU, doorKey(DOOR)]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Armoury stands`).toBe(ARMOURY);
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
  const view = (): ArmouryView => core.view() as ArmouryView;
  /**
   * The entry met whose tile a control is: what the binder's own `press` would choose for it on a view with
   * no entry chosen. A link of the detail is no tile.
   */
  const metAt = (id: string | null): string | undefined => {
    if (id === null || linkOf(id) !== null) return undefined;
    const { chosen: _none, ...bare } = view();
    const step = press(bare, id);
    return step !== null && step.kind === 'stay' ? step.view.chosen : undefined;
  };
  /** Whether a control is the tile of an entry not yet met: the one live control whose id ends with the entry's. */
  const darkAt = (id: string | null): boolean => id !== null && metAt(id) === undefined && entries().some((entry) => !isMet(view(), entry) && id.endsWith(`_${entry}`));
  return { core, on, steps, view, controls, metAt, darkAt };
}

describe('the Armoury: the entry in focus is the entry chosen', () => {
  it('a new save has met more entries than one, each a live tile', { timeout: TEST_MS }, async () => {
    const armoury = await inArmoury(WINDOWS[0]!);
    const met = armoury.controls().filter((c) => c.enabled && armoury.metAt(c.id) !== undefined);
    expect(new Set(met.map((c) => armoury.metAt(c.id))).size, 'the entries met with a live tile').toBeGreaterThan(1);
  });
  for (const window of WINDOWS) {
    it(`${window}: as it stands, a tap on the tile of an entry met chooses it`, { timeout: TEST_MS }, async () => {
      const armoury = await inArmoury(window);
      const tile = armoury.controls().find((c) => c.enabled && armoury.metAt(c.id) !== undefined && armoury.metAt(c.id) !== armoury.view().chosen);
      expect(tile, 'the tile of an entry met that is not the one chosen').toBeDefined();
      const entry = armoury.metAt(tile!.id);
      expect(armoury.core.act(tile!.id), 'the tap answers').toBe('screen');
      expect(armoury.view().chosen, 'the entry chosen after the tap').toBe(entry);
    });
    for (const by of DEVICES) {
      it(`${window}, ${by}: (1) wherever the ring stands on the tile of an entry met, that entry is chosen`, { timeout: TEST_MS }, async () => {
        const armoury = await inArmoury(window);
        const stood = new Set<string>(), apart: string[] = [];
        for (const step of armoury.steps[by]) for (let i = 0; i <= armoury.controls().length; i += 1) {
          step();
          const entry = armoury.metAt(armoury.on());
          if (entry === undefined) continue;
          stood.add(entry);
          if (armoury.view().chosen !== entry) apart.push(entry);
        }
        expect(stood.size, 'the tiles of entries met the ring came to stand on').toBeGreaterThan(1);
        expect([...new Set(apart)], 'the entries in focus that were not the entry chosen').toEqual([]);
      });
      it(`${window}, ${by}: (2) the ring moved off a tile keeps the entry last in focus`, { timeout: TEST_MS }, async () => {
        const armoury = await inArmoury(window);
        let last: string | null = null, left = 0;
        const apart: string[] = [];
        for (const step of armoury.steps[by]) for (let i = 0; i <= armoury.controls().length; i += 1) {
          step();
          const entry = armoury.metAt(armoury.on());
          if (entry !== undefined) { last = entry; continue; }
          if (armoury.darkAt(armoury.on())) { last = null; continue; }
          if (last === null) continue;
          left += 1;
          if (armoury.view().chosen !== last) apart.push(`on ${armoury.on()} the entry chosen is ${String(armoury.view().chosen)}, the last in focus ${last}`);
        }
        expect(left, 'the times the ring stood off a tile after the tile of an entry met').toBeGreaterThan(0);
        expect([...new Set(apart)], 'the entry chosen apart from the entry last in focus').toEqual([]);
      });
    }
  }
});
