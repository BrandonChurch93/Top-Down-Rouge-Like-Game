// A WINDOW THAT MOVES BOTH WAYS, UNDER THE PAGE'S ROADS (row O68 of work/OWED.md; src/ui/compose.ts `ACROSS`;
// src/app/inputs/lists.ts). The iPad's World Map at the largest Text size is taller AND wider than its window
// (src/ui/layouts/world_map/*_ipad_t150.json name `content_h` and `content_w`). Held here, with no page under it:
//   - the keys' and the pad's focus on a land the window cuts, at a side or at its foot, moves the map each way
//     it must (`placesFor`), and the land stands whole in the window, pressed, with no edge of the window on it;
//   - a finger that drags the map moves it both ways at once (`dragged`), a wheel each turn its own way (`wheeled`);
//   - a list that moves one way moves as it did: `placesFor` is `listsFor` there, a drag and a wheel move the one.
// No number of the game is typed here: the largest Text size is read from the rules, the lands from the data.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { listsFor, oneEach } from '../../src/app/inputs/intents';
import { dragged, otherWay, placesFor, wheeled } from '../../src/app/inputs/lists';
import { ACROSS } from '../../src/ui/compose';
import type { Scroll } from '../../src/ui/compose';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { LANDS, landControl } from '../../src/ui/binders/world_map';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** This test's own time limit: it walks the app from the Title to the map, in every window, and composes carried files. */
const BOTH_WAYS_MS = RIDES_LOOP_MS;
const MAP = 'world_map';
/** The windows of the config: every key of its table that is a window (one is a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The largest Text size the rules hold. */
const LARGEST = pctOf(Math.max(...textScales()));

/** An account with the first lands cleared whole. */
function cleared(lands: number): Kept {
  const clears = Object.fromEntries(LANDS.slice(0, lands).map((land) => [land.code, land.levels.map((l) => l.level)]));
  return { ...emptyKept(), clears };
}
/** The map of an account at the largest Text size, reached from the Title by presses: the control that leads on is found, not named. */
function atMap(window: string, account: Kept): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, account);
    core.setTextSize(LARGEST);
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
    for (const id of new Set(composed(from).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id))) queue.push([...path, id]);
  }
  throw new Error('no press leads from the Title to the World Map');
}
/** The windows whose map, at the largest Text size, moves both ways: found by composing, not named. */
const bothWays = (core: Core): Scroll[] => composed(core).scrolls.filter((sc) => otherWay(composed(core).scrolls, sc) !== undefined);

describe('a window that moves both ways (O68)', () => {
  it('the focus on a land the window cuts moves the map each way it must, and the land stands whole in it, pressed', () => {
    let maps = 0;
    const told: string[] = [];
    for (const window of WINDOWS) {
      const core = atMap(window, cleared(LANDS.length));
      if (bothWays(core).length === 0) continue;
      maps += 1;
      const rest = composed(core);
      let sideways = 0;
      let both = 0;
      for (const land of LANDS) {
        const id = landControl(land.code);
        // Every place of the land (its plaque and its flag) that the window cuts or hides says where the map must stand.
        for (const on of rest.controls.filter((c) => c.id === id && c.enabled)) {
          const cutAtSide = on.stop?.left !== undefined || on.stop?.right !== undefined;
          if (cutAtSide) expect(on.across, `${window}: ${on.name} is cut at a side and says where the map must stand sideways`).toBeDefined();
          const places = placesFor(on, {});
          if (places === null) continue;
          if (on.across !== undefined) sideways += 1;
          if (on.across !== undefined && on.reach !== undefined) both += 1;
          // The one way that `listsFor` knows is kept; the second way is laid beside it.
          expect(places, `${window}: ${on.name}`).toMatchObject(listsFor(on, {}) ?? {});
          const shown = composed(core, places).controls.find((c) => c.id === id && c.name === on.name)!;
          expect(shown.enabled && !shown.unseen, `${window}: ${on.name} in sight`).toBe(true);
          expect(shown.stop, `${window}: ${on.name} is whole in its window`).toBeUndefined();
          expect(shown.reach, `${window}: ${on.name}`).toBeUndefined();
          expect(shown.across, `${window}: ${on.name}`).toBeUndefined();
        }
        // The focus's one stop of the land (`oneEach`) is brought whole by one move.
        const stop = oneEach(rest.controls.filter((c) => c.enabled)).find((c) => c.id === id)!;
        const there = composed(core, placesFor(stop, {}) ?? {});
        expect(there.controls.some((c) => c.id === id && c.enabled && !c.unseen && c.stop === undefined), `${window}: ${land.code} by the focus`).toBe(true);
      }
      expect(sideways, `${window}: a land waits at a side of the window`).toBeGreaterThan(0);
      told.push(`${window} at Text size ${LARGEST}: ${sideways} places of a land are brought whole sideways, ${both} of them both ways at once`);
    }
    console.log(`lists-both-ways: ${told.join('; ')}`);
    expect(maps).toBeGreaterThan(0);
  }, BOTH_WAYS_MS);

  it('a finger that drags the map moves it both ways at once; a wheel moves it each turn its own way; neither moves it past an end', () => {
    let maps = 0;
    for (const window of WINDOWS) {
      const core = atMap(window, cleared(LANDS.length));
      const rest = composed(core);
      const down = rest.scrolls.find((sc) => sc.axis !== 'x' && otherWay(rest.scrolls, sc) !== undefined);
      if (down === undefined) continue;
      maps += 1;
      const across = otherWay(rest.scrolls, down)!;
      expect(across.axis).toBe('x');
      expect(across.name).toBe(`${down.name}${ACROSS}`);
      expect(across.rect).toEqual(down.rect);
      expect(otherWay(rest.scrolls, across)).toBe(down);
      // The pointer goes up and to the left by the whole of each way: the map follows it, both ways, to its far corner.
      const drag = dragged(rest.scrolls, down, -across.over, -down.over);
      expect(drag).toEqual([{ list: down, by: down.over }, { list: across, by: across.over }]);
      // Whichever of the two the page found under the finger, the same two move.
      expect(dragged(rest.scrolls, across, -across.over, -down.over)).toEqual([{ list: across, by: across.over }, { list: down, by: down.over }]);
      const far = composed(core, Object.fromEntries(drag.map((m) => [m.list.name, m.by])));
      for (const sc of far.scrolls.filter((s) => s.place === true)) expect(sc.at, `${window}: ${sc.name}`).toBeCloseTo(sc.over);
      // Every window of the map moved with it, each way: one place a way.
      expect(new Set(far.scrolls.filter((s) => s.place === true).map((s) => s.lead ?? s.name)).size, window).toBe(drag.length);
      // A wheel: each turn its own way, a turn of nothing moves nothing.
      expect(wheeled(rest.scrolls, down, 0, down.over)).toEqual([{ list: down, by: down.over }]);
      expect(wheeled(rest.scrolls, down, across.over, 0)).toEqual([{ list: across, by: across.over }]);
      expect(wheeled(rest.scrolls, across, across.over, down.over)).toEqual([{ list: down, by: down.over }, { list: across, by: across.over }]);
      expect(wheeled(rest.scrolls, down, 0, 0)).toEqual([]);
    }
    expect(maps).toBeGreaterThan(0);
  }, BOTH_WAYS_MS);

  it('a list that moves one way moves as it did: one window by a drag and by a wheel, and the one place of `listsFor`', () => {
    const rect = { x: 0, y: 0, width: 1, height: 1 };
    const list: Scroll = { name: 'a list', rect, over: 1, at: 0 };
    const row: Scroll = { name: 'a row', rect, over: 1, at: 0, axis: 'x', place: true };
    const all = [list, row];
    expect(otherWay(all, list)).toBeUndefined();
    expect(otherWay(all, row)).toBeUndefined();
    // The list follows the pointer up and down alone, the row sideways alone.
    expect(dragged(all, list, 1, -1)).toEqual([{ list, by: 1 }]);
    expect(dragged(all, row, -1, 1)).toEqual([{ list: row, by: 1 }]);
    // A wheel that turns one way alone moves a row that goes sideways too; its sideways turn is taken first where it has one.
    expect(wheeled(all, list, 1, -1)).toEqual([{ list, by: -1 }]);
    expect(wheeled(all, row, 0, 1)).toEqual([{ list: row, by: 1 }]);
    expect(wheeled(all, row, -1, 1)).toEqual([{ list: row, by: -1 }]);
    // The places: as `listsFor` for a control of one list; nothing where nothing must move.
    const at = { 'another list': 1 };
    expect(placesFor({ list: 'a list', reach: 1 }, at)).toEqual(listsFor({ list: 'a list', reach: 1 }, at));
    expect(placesFor({ list: 'a list' }, at)).toBeNull();
    expect(placesFor(undefined, at)).toBeNull();
    expect(placesFor({ list: 'a list', across: { list: `a list${ACROSS}`, reach: 1 } }, at)).toEqual({ ...at, [`a list${ACROSS}`]: 1 });
    expect(placesFor({ list: 'a list', reach: 1, across: { list: `a list${ACROSS}`, reach: 1 } }, at)).toEqual({ ...at, 'a list': 1, [`a list${ACROSS}`]: 1 });
  }, BOTH_WAYS_MS);
});
