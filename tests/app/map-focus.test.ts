// The World Map by the keys and the controller (the lead's order of Dec 3, 2026, 3:34 PM MT, on the capture
// agent's finding: each land stood twice in the list under one id, its plaque and its flag, and the focus never
// left the first land by Right or Down). One stop for a control: the focus walks every land, Back and ENTER by
// Right, Left, Down and Up in each window; every land that can be entered is entered from the focus alone; a
// land still locked takes the focus and the press (game-plan/SCREENS-menus.md l.580: "a locked land shows its
// lock line in the land tip, in place of the land's action, and opens nothing"). Where the focus stands after
// a locked land is picked is printed and not judged: today it is thrown back to the first land (NOT DONE,
// src/app/inputs/intents.ts, Focus.peek).
// On the two phones the file cuts the map at a window that is to scroll (upright) or pan (sideways)
// (game-plan/SCREENS-menus.md l.517); the composer moves neither yet, so a land out of that window is reached
// by no device there: NOT DONE, a todo under, and the lands out of sight are printed. The walk there is over
// the lands in sight. What the walks reached is printed, not typed. No number of the game is typed here.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, oneEach, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { ENTER, LANDS, isOpen, landControl, viewOf } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAP = 'world_map';
const KEYS = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'] as const;
const CONFIRM: Intent = { kind: 'confirm' };
const key = (code: string): Intent => keyIntent(code, 'page')!;
const ids = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id);

/** An account with the first lands cleared whole, so that one land more than them is open. */
function cleared(lands: number): Kept {
  const clears = Object.fromEntries(LANDS.slice(0, lands).map((land) => [land.code, land.levels.map((l) => l.level)]));
  return { ...emptyKept(), clears };
}
/** The accounts walked: one land open, about half of them, and every land. */
const ACCOUNTS = [...new Set([0, Math.floor(LANDS.length / 2), LANDS.length])];

/** The map of an account, reached from the Title by presses: the control of each screen that leads on is found, not named. */
function atMap(window: string, account: Kept): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, account);
    core.openScreen('title', 'returning_main');
    for (const id of path) core.act(id);
    return core;
  };
  const queue: string[][] = [[]];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const path = queue.shift()!;
    const from = reach(path);
    if (from.screen().id === MAP) return from;
    if (seen.has(from.screen().id)) continue;
    seen.add(from.screen().id);
    for (const id of new Set(ids(from))) queue.push([...path, id]);
  }
  throw new Error('no press leads from the Title to the World Map');
}
/** Press a key until the focus is on a control; false where a whole round does not come to it. */
function walkTo(core: Core, focus: Focus, code: string, id: string): boolean {
  const round = new Set(ids(core)).size;
  for (let n = 0; n <= round; n++) {
    if (focus.peek(core.screen(), composed(core).controls) === id) return true;
    takeIntent(core, focus, composed(core).controls, key(code));
  }
  return false;
}

describe('the World Map by the keys and the controller', () => {
  for (const window of WINDOWS) for (const lands of ACCOUNTS) {
    it(`${window}, ${lands} lands cleared: the focus walks every land, Back and ENTER by each arrow, and every open land is entered`, () => {
      const account = cleared(lands);
      const first = atMap(window, account);
      // The lands the window shows: a land the file's window cuts away (`unseen`, in no list that moves) waits on the map's scroll.
      const inSight = LANDS.filter((land) => composed(first).controls.some((c) => c.id === landControl(land.code) && !c.unseen));
      const away = LANDS.filter((land) => !inSight.includes(land));
      for (const land of away) expect(composed(first).controls.filter((c) => c.id === landControl(land.code)).every((c) => c.unseen && c.list === undefined), land.code).toBe(true);
      expect(inSight.length).toBeGreaterThan(0);
      const can = LANDS.filter((land) => isOpen(viewOf(account), land.number));
      expect(can.length).toBe(Math.min(lands + 1, LANDS.length));
      const open = can.filter((land) => inSight.includes(land));
      const shut = inSight.filter((land) => !open.includes(land));

      // The fault's ground: the file gives a land two places under one id; the page's list and the focus hold one.
      const listed = ids(first);
      const stops = [...new Set(listed)];
      const twice = stops.filter((id) => listed.filter((other) => other === id).length > 1);
      expect(oneEach(composed(first).controls).map((c) => c.id).filter((id, i, all) => all.indexOf(id) !== i)).toEqual([]);
      for (const land of inSight) expect(stops, land.code).toContain(landControl(land.code));
      if (open.some((land) => land.number === viewOf(account).picked)) expect(stops).toContain(ENTER);

      // Each arrow, pressed once for each control, stands on every control once and comes back to where it began.
      for (const code of KEYS) {
        const core = atMap(window, account);
        const focus = new Focus();
        const began = focus.on(core.screen(), composed(core).controls);
        const stood: (string | null)[] = [];
        for (let n = 0; n < stops.length; n++) {
          expect(takeIntent(core, focus, composed(core).controls, key(code)), `${code} ${n}`).toBe('screen');
          stood.push(focus.peek(core.screen(), composed(core).controls));
        }
        expect([...stood].sort(), code).toEqual([...stops].sort());
        expect(stood[stood.length - 1], code).toBe(began);
        expect(core.screen().id, code).toBe(MAP);
      }

      // Every land that can be entered is entered from the focus alone, by each arrow.
      for (const code of KEYS) for (const land of open) {
        const core = atMap(window, account);
        const focus = new Focus();
        expect(walkTo(core, focus, code, landControl(land.code)), `${code} to ${land.code}`).toBe(true);
        expect(takeIntent(core, focus, composed(core).controls, CONFIRM), `${code} picks ${land.code}`).toBe('screen');
        expect(core.screen().id).toBe(MAP);
        expect(focus.peek(core.screen(), composed(core).controls), `the focus after ${land.code} is picked`).toBe(landControl(land.code));
        expect(walkTo(core, focus, code, ENTER), `${code} from ${land.code} to ENTER`).toBe(true);
        takeIntent(core, focus, composed(core).controls, CONFIRM);
        expect(core.screen().id, `ENTER on ${land.code}`).not.toBe(MAP);
      }

      // A land still locked takes the focus and the press, and ENTER takes none.
      const after = new Set<string>();
      for (const land of shut) {
        const core = atMap(window, account);
        const focus = new Focus();
        const before = core.screen().moment;
        expect(walkTo(core, focus, KEYS[0], landControl(land.code)), `to ${land.code}`).toBe(true);
        expect(takeIntent(core, focus, composed(core).controls, CONFIRM), `picks ${land.code}`).toBe('screen');
        expect(core.screen().id).toBe(MAP);
        expect(core.screen().moment, `the moment of ${land.code} picked`).not.toBe(before);
        after.add(focus.peek(core.screen(), composed(core).controls) === landControl(land.code) ? 'on it' : 'thrown off it');
        expect(ids(core)).not.toContain(ENTER);
        expect(walkTo(core, focus, KEYS[0], ENTER)).toBe(false);
      }
      console.log(`map-focus: ${window}, ${lands} lands cleared: ${listed.length} places, ${stops.length} controls (${twice.length} at two places), ${open.length} lands entered by each of ${KEYS.length} arrows, ${shut.length} locked picked${after.size === 0 ? '' : ` (the focus after: ${[...after].join(', ')})`}; out of the map's window, reached by no device: ${away.length === 0 ? 'none' : away.map((land) => land.code).join(' ')}`);
    });
  }
  it.todo('the phones: the map scrolls (upright) and pans (sideways) to a land out of its window, by the focus and by a drag (game-plan/SCREENS-menus.md l.517)');
});
