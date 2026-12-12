// THE STABLE'S STALL DOES NOT FOLLOW THE FOCUS (floor reader 7, a walk of the Stable by the keys and by the
// controller, Dec 11, 2026; the lead's ruling fr7r6 of 6:05 PM MT, Dec 11: "THE STABLE: by LR243 (2) there
// is one place for the selected thing, locked or not; by my reading the selection of a ring device is its
// focus; if the built page shows otherwise, one red there too, your pick.").
//
// THE RULE. game-plan/LEAD-RULINGS.md LR243 (2): one place tells the selected thing, locked or not. The
// Stable's place is its stall: the name plate, the mount's picture, and under it the state of the mount
// (`Equipped`, EQUIP, or the lock line `Beat {lord}` with the land and its level). By the ruling above the
// thing a ring device selects is the thing its ring stands on.
//
// THE FAULT, MEASURED under Node on the app's line 9fa3fcf9 (main c8fa7029 by READ of
// src/ui/binders/stable.ts: `press` alone writes the mount picked):
//   1. the focus moved onto a locked mount, by the arrows or by the D-pad, changes nothing of the stall: it
//      still names the mount ridden and reads `Equipped` under a ring that stands on another mount; the
//      locked mount is told only after a Confirm on its tile;
//   2. after that Confirm the stall stays for good: the focus moved onto another locked mount, or back onto
//      the mount ridden, leaves the first mount standing in the stall.
//
// WHAT IS EXPECTED IS READ FROM THE APP ITSELF, no word typed here: the words of the mount ridden are those
// the Stable draws as it opens; the words of a locked mount are those a touch on its tile adds, and those it
// takes away (that road works and is held here as it stands).
//
// NOT HELD HERE: what stands in the stall while the ring is on the dock (EQUIP), a line, the cloth's
// stepper or Back (the owner's pick: a mount won and not ridden must still be reached by EQUIP); a mount won
// and not ridden (a new save has none); the lines and their preview; the larger text sizes; a touch or the
// mouse.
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
import { doorKey, EARNED } from '../../src/ui/binders/main_menu';
import { isWon, MOUNTS, mountControl, riddenOf } from '../../src/ui/binders/stable';
import type { StableView } from '../../src/ui/binders/stable';
import { READS_FILES_MS } from '../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The time one test of this file may take: it composes the Stable from its files a few times. */
const TEST_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAIN = 'menu.title.main_menu';
const SCREEN = 'stable';
const DOOR = EARNED.find((door) => door === SCREEN)!;
const CONFIRM = 'Enter';
const AT_REST = [0, 0, 0, 0];
const padOf = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [...AT_REST], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });
/** The devices that move a focus, each by its steps along the Stable. */
const DEVICES = ['the arrows', 'the D-pad'] as const;
type Device = (typeof DEVICES)[number];

/** A player with a new save whose doors of Main are earned, in the Stable opened from Main. */
async function inStable(window: string) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  await saves.changeAccount((kept) => { kept.doors = [...EARNED]; });
  const core: Core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.setAttached({ keyboard: true, controller: true });
  core.openScreen('title', 'returning_main');
  for (const id of [MAIN, doorKey(DOOR)]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id, `${window}: the Stable stands`).toBe(SCREEN);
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
  /** The focus walked to `id` by the device, a press of nothing: the moves of the focus alone. */
  const to = (id: string, by: Device): boolean => {
    for (const step of steps[by]) {
      for (let i = 0; i <= controls().length && on() !== id; i += 1) step();
      if (on() === id) return true;
    }
    return false;
  };
  const words = (): string[] => composed(core).items.filter((i) => i.kind === 'text').map((i) => String((i as { text: unknown }).text));
  const view = () => core.view() as StableView;
  return { core, key, button, on, to, words, view };
}
type Stable = Awaited<ReturnType<typeof inStable>>;

/** The mount ridden and the locked mounts, as the Stable's own view tells them, in the table's order. */
function mountsIn(view: StableView): { ridden: string; locked: string[] } {
  const ridden = riddenOf(view);
  expect(ridden, 'a mount is ridden').toBeDefined();
  return { ridden: ridden!.id, locked: MOUNTS.filter((mount) => !isWon(view, mount)).map((mount) => mount.id) };
}

/** What a touch on the tile of `mount` changes of the words drawn as the Stable opens: those it adds, those it takes away. */
async function touched(window: string, mount: string): Promise<{ added: string[]; gone: string[] }> {
  const at = await inStable(window);
  const opening = at.words();
  expect(at.core.act(mountControl(mount)), `${window}: a touch on ${mount}`).toBe('screen');
  const [added, gone] = [at.words().filter((w) => !opening.includes(w)), opening.filter((w) => !at.words().includes(w))];
  expect(added.length, `${window}: a touch on ${mount} puts it in the stall`).toBeGreaterThan(0);
  expect(gone.length, `${window}: and takes the mount ridden out of it`).toBeGreaterThan(0);
  return { added, gone };
}

describe('the Stable\'s stall follows the focus from mount to mount', () => {
  for (const window of WINDOWS) {
    const told = (at: Stable, what: string) =>
      console.log(`stable-stall-follows-the-focus: ${window}, ${what}: focus ${String(at.on())}, picked ${String(at.view().picked)}, moment ${String(at.core.screen().moment)}`);

    it(`${window}: as it stands, a Confirm on a locked mount puts it in the stall and rides nothing`, async () => {
      const at = await inStable(window);
      const { ridden, locked: [first] } = mountsIn(at.view());
      const stall = await touched(window, first!);
      expect(at.to(mountControl(first!), 'the arrows'), `${window}: the arrows reach ${first}`).toBe(true);
      expect(at.key(CONFIRM)).toBe('screen');
      for (const w of stall.added) expect(at.words()).toContain(w);
      expect(riddenOf(at.view())?.id, `${window}: the mount ridden stays`).toBe(ridden);
    }, TEST_MS);

    for (const by of DEVICES) {
      it(`${window}, ${by}: the focus alone on a locked mount puts it in the stall where the mount ridden stood`, async () => {
        const at = await inStable(window);
        const { locked: [first] } = mountsIn(at.view());
        const stall = await touched(window, first!);
        expect(at.to(mountControl(first!), by), `${window}: ${by} reach ${first}`).toBe(true);
        told(at, `${by} onto ${first}`);
        expect(at.core.screen().id).toBe(SCREEN);
        for (const w of stall.added) expect(at.words(), `${window}, ${by}: the stall of ${first}, the mount in focus`).toContain(w);
        for (const w of stall.gone) expect(at.words(), `${window}, ${by}: and no longer the mount ridden`).not.toContain(w);
      }, TEST_MS);

      it(`${window}, ${by}: the focus moved from one locked mount to the next puts the next mount in the stall`, async () => {
        const at = await inStable(window);
        const { locked: [first, second] } = mountsIn(at.view());
        const [one, two] = [await touched(window, first!), await touched(window, second!)];
        expect(two.added, `${window}: ${first} and ${second} are told apart by the stall`).not.toEqual(one.added);
        expect(at.to(mountControl(first!), by)).toBe(true);
        expect(at.key(CONFIRM), `${window}: Confirm on ${first}`).toBe('screen');
        for (const w of one.added) expect(at.words(), `${window}: the stall of ${first}`).toContain(w);
        expect(at.to(mountControl(second!), by), `${window}: ${by} reach ${second}`).toBe(true);
        told(at, `${by} from ${first} onto ${second}`);
        for (const w of two.added) expect(at.words(), `${window}, ${by}: the stall of ${second}, the mount in focus`).toContain(w);
        for (const w of one.added.filter((x) => !two.added.includes(x))) expect(at.words(), `${window}, ${by}: and no longer that of ${first}`).not.toContain(w);
      }, TEST_MS);

      it(`${window}, ${by}: the focus moved from a locked mount back to the mount ridden puts the mount ridden back in the stall`, async () => {
        const at = await inStable(window);
        const { ridden, locked: [first] } = mountsIn(at.view());
        const stall = await touched(window, first!);
        expect(at.to(mountControl(first!), by)).toBe(true);
        expect(at.key(CONFIRM), `${window}: Confirm on ${first}`).toBe('screen');
        for (const w of stall.added) expect(at.words(), `${window}: the stall of ${first}`).toContain(w);
        expect(at.to(mountControl(ridden), by), `${window}: ${by} reach the ridden ${ridden}`).toBe(true);
        told(at, `${by} from ${first} onto the ridden ${ridden}`);
        expect(at.core.screen().id).toBe(SCREEN);
        for (const w of stall.gone) expect(at.words(), `${window}, ${by}: the mount ridden, being in focus`).toContain(w);
        for (const w of stall.added) expect(at.words(), `${window}, ${by}: and no longer ${first}`).not.toContain(w);
      }, TEST_MS);
    }
  }
});
