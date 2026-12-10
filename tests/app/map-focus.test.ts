// The World Map by the keys and the controller (the lead's order of Dec 3, 2026, 3:34 PM MT, on the capture
// agent's finding: each land stood twice in the list under one id, its plaque and its flag, and the focus never
// left the first land by Right or Down). One stop for a control: the focus walks every land, Back and ENTER by
// Right, Left, Down and Up in each window; every land that can be entered is entered from the focus alone; a
// land still locked takes the focus and the press (game-plan/SCREENS-menus.md l.580: "a locked land shows its
// lock line in the land tip, in place of the land's action, and opens nothing"). The focus stays on a locked
// land that is picked: a new moment of the same screen keeps the control while it takes a press (the lead's
// YES of Dec 3, 2026, 4:12 PM MT; src/app/inputs/intents.ts, Focus.peek).
// On the two phones the file cuts the map at windows that scroll (upright) or pan (sideways)
// (game-plan/SCREENS-menus.md l.517; src/ui/compose.ts, `told`): a land out of the window takes the focus, and
// the map is moved to show it whole, its windows as one. What the walks reached is printed, not typed. No
// number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, listsFor, oneEach, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { ENTER, LANDS, isOpen, landControl, viewOf } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';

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

/**
 * The time one walk of the map may take, in ms: a test's patience, not a number of the game (the lead's rule of
 * Dec 3, 2026, 1:58 PM MT: each walk its own limit, sized by its measured time on a loaded machine). MEASURED
 * Dec 3, 2026, 5:49 to 5:57 PM MT, two quick lists at once: the walks took 1,988 to 5,201 ms (the longest:
 * ipad, 8 lands cleared, over the 5,000 ms every test has by default); alone 2,618 ms. Eight times the longest
 * loaded walk, rounded up.
 */
const WALK_MS = 45_000;
/** The limit of a walk, in ms: its own measured number, and never under the least of a test that rides the real loop (row O884). */
const WALK_LIMIT_MS = Math.max(RIDES_LOOP_MS, WALK_MS);

describe('the World Map by the keys and the controller', () => {
  for (const window of WINDOWS) for (const lands of ACCOUNTS) {
    it(`${window}, ${lands} lands cleared: the focus walks every land, Back and ENTER by each arrow, and every open land is entered`, () => {
      const account = cleared(lands);
      const first = atMap(window, account);
      const open = LANDS.filter((land) => isOpen(viewOf(account), land.number));
      const shut = LANDS.filter((land) => !open.includes(land));
      expect(open.length).toBe(Math.min(lands + 1, LANDS.length));

      // Every land is a control the focus can stand on. One the window cuts away is in the map that moves, and
      // with the map moved as the page moves it for the focus (listsFor) the land stands whole in sight; the
      // windows of the map are one thing that moves, at one place.
      const out: string[] = [];
      for (const land of LANDS) {
        const id = landControl(land.code);
        const on = oneEach(composed(first).controls.filter((c) => c.enabled)).find((c) => c.id === id);
        expect(on, land.code).toBeDefined();
        const lists = listsFor(on, {});
        if (on!.unseen) { out.push(land.code); expect(lists, `${land.code} is out of sight and in a thing that moves`).not.toBeNull(); }
        const shown = composed(first, lists ?? {});
        expect(shown.controls.some((c) => c.id === id && c.enabled && !c.unseen), `${land.code} in sight`).toBe(true);
        const places = shown.scrolls.filter((sc) => sc.place === true);
        expect(new Set(places.map((sc) => sc.lead ?? sc.name)).size, `${land.code}: the map's windows`).toBeLessThanOrEqual(1);
        if (lists !== null) expect(places.every((sc) => sc.at > 0), `${land.code}: every window of the map moved`).toBe(true);
      }
      const windowsOfMap = composed(first).scrolls.filter((sc) => sc.place === true);
      const listed = ids(first);
      const stops = [...new Set(listed)];
      const twice = stops.filter((id) => listed.filter((other) => other === id).length > 1);
      expect(oneEach(composed(first).controls).map((c) => c.id).filter((id, i, all) => all.indexOf(id) !== i)).toEqual([]);
      for (const land of LANDS) expect(stops, land.code).toContain(landControl(land.code));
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
        expect(focus.peek(core.screen(), composed(core).controls), `the focus after ${land.code}, locked, is picked`).toBe(landControl(land.code));
        after.add(focus.peek(core.screen(), composed(core).controls) === landControl(land.code) ? 'on it' : 'thrown off it');
        expect(ids(core)).not.toContain(ENTER);
        expect(walkTo(core, focus, KEYS[0], ENTER)).toBe(false);
      }
      console.log(`map-focus: ${window}, ${lands} lands cleared: ${listed.length} places, ${stops.length} controls (${twice.length} at two places), ${open.length} lands entered by each of ${KEYS.length} arrows, ${shut.length} locked picked${after.size === 0 ? '' : ` (the focus after: ${[...after].join(', ')})`}; the map: ${windowsOfMap.length === 0 ? 'whole in the window' : `${windowsOfMap.length} windows that ${windowsOfMap[0]!.axis === 'x' ? 'pan sideways' : 'scroll'} as one, moved by the focus to ${out.join(' ')}`}`);
    }, WALK_LIMIT_MS);
  }

  // The bar the file draws under a map that pans (the sideways phone's "pan bar"): its thumb begins at its
  // track's left end, ends at its right end when the map is panned whole, and stands between by the part panned.
  it('the pan bar a file draws under a map that pans follows the pan, end to end', () => {
    const HALF = 2;
    let bars = 0;
    for (const window of WINDOWS) {
      const core = atMap(window, cleared(0));
      const rest = composed(core);
      const pan = rest.scrolls.find((sc) => sc.place === true && sc.axis === 'x');
      if (pan === undefined) continue;
      const whole = composed(core, { [pan.name]: pan.over });
      const half = composed(core, { [pan.name]: pan.over / HALF });
      // The track: a thing the pan does not move, under the foot of one of the map's windows, as wide as that window and
      // beginning where it begins. The thumb at rest: a thing of the track's height, less wide, beginning where it begins.
      const same = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }): boolean => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
      const feet = rest.scrolls.filter((sc) => sc.place === true && sc.axis === 'x').map((sc) => sc.rect);
      const still = rest.items.filter((item) => whole.items.some((other) => same(other.rect, item.rect)) && feet.some((w) => w.x === item.rect.x && w.width === item.rect.width && item.rect.y >= w.y + w.height));
      const thumbs = rest.items.flatMap((item) => {
        const track = still.find((t) => t.rect.x === item.rect.x && t.rect.y === item.rect.y && t.rect.height === item.rect.height && t.rect.width > item.rect.width);
        return track === undefined ? [] : [{ thumb: item.rect, track: track.rect }];
      });
      expect(thumbs.length, window).toBeGreaterThan(0);
      for (const { thumb, track } of thumbs) {
        const way = track.width - thumb.width;
        const at = (all: typeof rest.items, x: number): boolean => all.some((item) => item.rect.y === thumb.y && item.rect.width === thumb.width && item.rect.height === thumb.height && Math.abs(item.rect.x - x) < 1);
        expect(at(whole.items, thumb.x), `${window}: panned whole, the thumb has left its track's left end`).toBe(false);
        expect(at(whole.items, thumb.x + way), `${window}: panned whole, the thumb ends at its track's right end`).toBe(true);
        expect(at(half.items, thumb.x + way / HALF), `${window}: panned half, the thumb stands at the middle of its way`).toBe(true);
        bars += 1;
      }
    }
    expect(bars).toBeGreaterThan(0);
    console.log(`map-focus: ${bars} thumb of a pan bar follows its map`);
  });
});
