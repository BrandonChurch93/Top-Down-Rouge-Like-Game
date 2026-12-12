// THE LOADOUT'S MOUNT LINE DOES NOT FOLLOW THE FOCUS (floor reader 7, a walk of the Loadout by the keys and
// by the controller, Dec 11, 2026).
//
// THE RULE. game-plan/SCREENS-menus.md, the Loadout's row (l.582): "The Loadout's detail area is one line
// inside the mount group, under the mount tiles, its room always held: the mount in focus, or the worn mount
// when no other has focus, as its name, a bullet and its state (`Equipped`, `Owned`) or the lock sentence in
// the state's place (`menu.loadout.mount_line`, `{mount} • {state}`, LR243)". LEAD-RULINGS.md LR423 (1):
// "the focused thing's name and its state"; (5): "A locked mount is named and explained in the strip".
// LR243: a locked thing explains itself where it is selected.
//
// THE FAULT, MEASURED under Node on the app's line 9fa3fcf9 (main c8fa7029 by READ of src/ui/binders/loadout.ts:
// the view's `focus` is written by a press alone):
//   1. the focus moved onto a locked mount's tile, by the arrows or by the D-pad, leaves the line on the worn
//      mount (`Destrier • Equipped`): a player with keys or a controller reads how the mount is won only after
//      a Confirm on a tile that the padlock marks as not to be had;
//   2. after that Confirm the line names the locked mount for good: the focus moved onto another locked
//      mount's tile, onto the worn mount's tile, onto a starter or onto RIDE OUT leaves the first locked
//      mount's lock sentence standing, so the line names a mount that the focus is not on.
//
// WHAT IS EXPECTED IS READ FROM THE APP ITSELF, no word typed here: the line of the worn mount is the one
// the Loadout draws as it opens; the line of a locked mount is the one text a touch on its tile adds
// (that road works and is held here as it stands).
//
// NOT HELD HERE: the line under a touch or the mouse (a touch is the press); the line at the larger text
// sizes (name over state); what a mount won and not worn shows under the focus (no mount but the first is
// won on a new save, and a Confirm on one won equips it); the Stable; the order the arrows walk the tiles
// in (the keeper's row O3008).
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { START } from '../../src/ui/binders/land_view';
import { RIDE_OUT, STARTERS, tileControl } from '../../src/ui/binders/loadout';
import type { LoadoutView } from '../../src/ui/binders/loadout';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { MOUNTS } from '../../src/ui/binders/stable';
import { ENTER } from '../../src/ui/binders/world_map';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

/** The time one test of this file may take: it composes the Loadout from its files a few times. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAIN = 'menu.title.main_menu';
const SCREEN = 'loadout';
const CONFIRM = 'Enter';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** The devices that move a focus, each by its two steps along the Loadout. */
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];

/** A player with nothing won but the first mount and no ride saved, on the Loadout of the first level. */
function onLoadout(window: string) {
  const core: Core = makeCore(window);
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN, LEVEL_SELECT, ENTER, START]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Loadout stands`).toBe(SCREEN);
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
    'the arrows': [() => key('ArrowRight'), () => key('ArrowDown')],
    'the D-pad': [() => button(PAD.right), () => button(PAD.down)],
  };
  /** The focus walked to `id` by the device, a press of nothing: the moves of the focus alone. */
  const to = (id: string, by: Device): boolean => {
    for (const step of steps[by]) {
      for (let i = 0; i <= controls().length && on() !== id; i += 1) step();
      if (on() === id) return true;
    }
    return false;
  };
  const words = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  const view = () => core.view() as LoadoutView;
  return { core, key, button, on, to, words, view };
}

/** The mounts a new save has not won, as the Loadout's own view tells them, in the data's order. */
const lockedOf = (view: LoadoutView): string[] => MOUNTS.map((m) => m.id).filter((id) => !view.mounts.includes(id));

/** The lines the app itself draws: the worn mount's as the Loadout opens, a locked mount's as a touch on its tile leaves it. */
function linesOf(window: string, mounts: readonly string[]): { worn: string; of: Record<string, string> } {
  const of: Record<string, string> = {};
  let worn = '';
  for (const mount of mounts) {
    const at = onLoadout(window);
    const opening = at.words();
    expect(at.core.act(tileControl('mount', mount)), `${window}: a touch on the locked ${mount}`).toBe('screen');
    const [added, left] = [at.words().filter((w) => !opening.includes(w)), opening.filter((w) => !at.words().includes(w))];
    expect(added.length, `${window}: a touch on the locked ${mount} adds one line (${added.join(' | ')})`).toBe(1);
    expect(left.length, `${window}: and takes the worn mount's line away (${left.join(' | ')})`).toBe(1);
    of[mount] = added[0]!;
    worn = left[0]!;
  }
  return { worn, of };
}

describe('the Loadout\'s mount line names the mount in focus, or the worn mount when no other has focus', () => {
  for (const window of WINDOWS) {
    const told = (at: ReturnType<typeof onLoadout>, what: string) =>
      console.log(`loadout-line-follows-the-focus: ${window}, ${what}: focus ${String(at.on())}, view.focus ${String(at.view().focus)}, worn ${at.view().mount}`);

    it(`${window}: as it stands, a Confirm on a locked mount's tile shows its lock sentence and equips nothing`, () => {
      const start = onLoadout(window);
      const [first] = lockedOf(start.view());
      const lines = linesOf(window, [first!]);
      expect(start.words(), `${window}: the Loadout opens on the worn mount's line`).toContain(lines.worn);
      expect(start.to(tileControl('mount', first!), 'the arrows')).toBe(true);
      expect(start.key(CONFIRM)).toBe('screen');
      expect(start.words()).toContain(lines.of[first!]);
      expect(start.view().mount, `${window}: the worn mount stays`).not.toBe(first);
    }, TEST_MS);

    for (const by of DEVICES) {
      it(`${window}, ${by}: the focus alone on a locked mount's tile puts that mount's lock sentence on the line`, () => {
        const at = onLoadout(window);
        const [first] = lockedOf(at.view());
        const lines = linesOf(window, [first!]);
        expect(at.to(tileControl('mount', first!), by), `${window}: ${by} reach the tile of ${first}`).toBe(true);
        told(at, `${by} onto ${first}`);
        expect(at.core.screen().id).toBe(SCREEN);
        expect(at.words(), `${window}, ${by}: the line names ${first}, the mount in focus`).toContain(lines.of[first!]);
        expect(at.words(), `${window}, ${by}: and no longer the worn mount`).not.toContain(lines.worn);
      }, TEST_MS);

      it(`${window}, ${by}: the focus moved from one locked mount's tile to the next puts the next mount on the line`, () => {
        const at = onLoadout(window);
        const [first, second] = lockedOf(at.view());
        const lines = linesOf(window, [first!, second!]);
        expect(at.to(tileControl('mount', first!), by)).toBe(true);
        expect(at.key(CONFIRM), `${window}: Confirm on the locked ${first}`).toBe('screen');
        expect(at.words(), `${window}: the line names ${first}`).toContain(lines.of[first!]);
        expect(at.to(tileControl('mount', second!), by), `${window}: ${by} reach the tile of ${second}`).toBe(true);
        told(at, `${by} from ${first} onto ${second}`);
        expect(at.words(), `${window}, ${by}: the line names ${second}, the mount in focus`).toContain(lines.of[second!]);
        expect(at.words(), `${window}, ${by}: and no longer ${first}`).not.toContain(lines.of[first!]);
      }, TEST_MS);

      for (const [name, target] of [['RIDE OUT', () => RIDE_OUT], ['a starter\'s tile', () => tileControl('starter', STARTERS[0]!)], ['the worn mount\'s tile', (v: LoadoutView) => tileControl('mount', v.mount)]] as const) {
        it(`${window}, ${by}: the focus moved from a locked mount's tile to ${name} puts the worn mount back on the line`, () => {
          const at = onLoadout(window);
          const [first] = lockedOf(at.view());
          const lines = linesOf(window, [first!]);
          expect(at.to(tileControl('mount', first!), by)).toBe(true);
          expect(at.key(CONFIRM), `${window}: Confirm on the locked ${first}`).toBe('screen');
          expect(at.words(), `${window}: the line names ${first}`).toContain(lines.of[first!]);
          const id = target(at.view());
          expect(at.to(id, by), `${window}: ${by} reach ${id}`).toBe(true);
          told(at, `${by} from ${first} onto ${id}`);
          expect(at.core.screen().id).toBe(SCREEN);
          expect(at.words(), `${window}, ${by}: the line names the worn mount, no other mount being in focus`).toContain(lines.worn);
          expect(at.words(), `${window}, ${by}: and no longer ${first}`).not.toContain(lines.of[first!]);
        }, TEST_MS);
      }
    }
  }
});
