// THE WORLD MAP OPENS SHOWING THE LAND PICKED, WHICHEVER DEVICE LEADS (row O1566 of work/OWED.md, widened:
// "the World Map on a phone opens at rest and is not moved to the picked land (src/app/game.ts)").
//
// The map of the phones is longer than its window (game-plan/SCREENS-menus.md l.517: "Scroll the route top to
// bottom", "Pan map left to right"), and "the map moves only to bring a focused or newly opened land into view"
// (src/ui/layouts/world_map/realm_save_a_upright_phone.json, `proposals`). The land picked as the map opens is
// the land last ridden (src/ui/binders/world_map.ts `viewOf`): the knight stands there, the halo is about its
// plaque and the land tip tells it. Under the keys the focus moves the map (tests/app/map-focus.test.ts); a
// finger has no focus, so on a phone the map stood at rest and a player back from the fifth land saw the first.
//
// Held here, on every window and at each Text size, for a player whose last ride was on each land in turn:
//   1. the composing of the map as it opens NAMES the control picked (`Control.picked`): the plaque of that land
//      and nothing else;
//   2. the place that control asks (its `reach`, its `across`: src/app/inputs/lists.ts `placesFor`) shows the
//      plaque WHOLE in its window: in sight, cut at no side; a plaque cut at rest asks a place, and a plaque
//      that asks none is whole at rest. (A plaque whole at rest may ask one all the same: the plan brings the
//      map to the land's SITE, its flag and the knight's place with it, game-plan/LEAD-RULINGS.md l.660, LR501;
//      tests/ui/map-brought-place.test.ts holds that place.)
//   3. some map of a phone opens with its picked plaque cut or out of sight at rest: the row is of something;
//   4. the page's road as a screen opens (src/app/inputs/lists.ts `openedAt`, which src/app/game.ts calls once a
//      screen, whichever device leads) stands the map at that place, and moves nothing where the plaque is whole
//      at rest; a control picked in a list of rows (an open tab) moves no list.
// What was walked is printed, not typed. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { openedAt, placesFor } from '../../src/app/inputs/lists';
import type { Control } from '../../src/ui/compose';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { LANDS, landControl, viewOf } from '../../src/ui/binders/world_map';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** This test's own time limit: it walks the app from the Title to the map in every window, at every Text size, and composes carried files. */
const MAP_OPENS_MS = RIDES_LOOP_MS;
const MAP = 'world_map';
/** The windows of the config: every key of its table that is a window (one is a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The mark of the control picked, as the composer tells it. */
type Picked = Control & { picked?: true };

/** A player whose last ride was on a land: every land before it cleared whole, and one settled run on its first level. */
function lastRode(land: (typeof LANDS)[number]): Kept {
  const before = LANDS.filter((l) => l.number < land.number);
  const clears = Object.fromEntries(before.map((l) => [l.code, l.levels.map((level) => level.level)]));
  return { ...emptyKept(), clears, receipts: { last: { level: `${land.code}.${land.levels[0]!.level}` } } };
}
/** The map of an account at a Text size, reached from the Title by presses: the control that leads on is found, not named. */
function atMap(window: string, account: Kept, pct: number): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, account);
    core.setTextSize(pct);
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
/** True of a control that stands whole in its window: in sight, cut at no side. */
const whole = (c: Control): boolean => c.enabled && !c.unseen && c.stop === undefined;

describe('the World Map opens showing the land picked (O1566)', () => {
  it('in every window, at each Text size, for a last ride on each land: the composing names the plaque picked, and the place it asks shows it whole', () => {
    const unnamed: string[] = [];
    const cutAtRest: Record<string, number> = {};
    let maps = 0;
    let atRest = 0;
    let bySite = 0;
    for (const window of WINDOWS) for (const scale of textScales()) for (const land of LANDS) {
      const pct = pctOf(scale);
      const account = lastRode(land);
      // The land picked as the map opens is the binder's own word of the account.
      expect(viewOf(account).picked, land.code).toBe(land.number);
      const core = atMap(window, account, pct);
      const at = `${window}, Text size ${pct}, last ride on ${land.code}`;
      const rest = composed(core);
      const id = landControl(land.code);
      maps += 1;
      // 1. Named: the picked land's control, and no control of another.
      const named = (rest.controls as Picked[]).filter((c) => c.picked === true);
      if (named.length === 0 || named.some((c) => c.id !== id)) { unnamed.push(`${at}: the composing names [${named.map((c) => c.id).join(', ')}] picked, not ${id}`); continue; }
      const plaque = named[0]!;
      if (!whole(plaque)) cutAtRest[window] = (cutAtRest[window] ?? 0) + 1;
      // 2. The place it asks shows it whole; a plaque cut at rest asks one, and a plaque that asks none is whole at rest.
      const places = placesFor(plaque, {});
      if (places === null) { atRest += 1; expect(whole(plaque), `${at}: asks no place`).toBe(true); }
      else if (whole(plaque)) bySite += 1;
      if (!whole(plaque)) expect(places, `${at}: cut at rest`).not.toBeNull();
      const shown = (composed(core, places ?? {}).controls as Picked[]).filter((c) => c.picked === true);
      expect(shown.map((c) => c.id), at).toEqual(named.map((c) => c.id));
      expect(shown.every(whole), `${at}: the picked plaque whole in its window`).toBe(true);
    }
    console.log(`map-opens: ${maps} maps opened; the picked plaque cut or out of sight at rest: ${Object.entries(cutAtRest).map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}; ${atRest} ask no place; ${bySite} with the plaque whole at rest are moved for the land's site; ${unnamed.length} maps name no picked plaque`);
    expect(maps).toBeGreaterThan(0);
    expect(unnamed).toEqual([]);
    // 3. The row is of something: a phone's map opens with its picked plaque not whole at rest.
    expect(Object.keys(cutAtRest).length).toBeGreaterThan(0);
  }, MAP_OPENS_MS);

  it('the page\'s road as the map opens stands it where the picked plaque is whole, and moves nothing where it is whole at rest; a control picked in a list of rows moves no list', () => {
    let moved = 0;
    let still = 0;
    for (const window of WINDOWS) for (const scale of textScales()) for (const land of LANDS) {
      const core = atMap(window, lastRode(land), pctOf(scale));
      const at = `${window}, Text size ${pctOf(scale)}, last ride on ${land.code}`;
      const rest = composed(core);
      const opened = openedAt(rest.controls, rest.scrolls, {});
      const plaque = (rest.controls as Picked[]).find((c) => c.picked === true)!;
      expect(opened, at).toEqual(placesFor(plaque, {}));
      if (opened === null) { still += 1; expect(whole(plaque), at).toBe(true); continue; }
      moved += 1;
      // Stood there, the map asks no more: the road is taken once and is at rest after it.
      const shown = composed(core, opened);
      expect((shown.controls as Picked[]).filter((c) => c.picked === true).every(whole), at).toBe(true);
      expect(openedAt(shown.controls, shown.scrolls, opened), `${at}: again`).toBeNull();
      // The places kept are the map's own windows, each within its way.
      for (const [name, place] of Object.entries(opened)) {
        const sc = rest.scrolls.find((other) => other.name === name);
        expect(sc?.place, `${at}: ${name}`).toBe(true);
        expect(place, `${at}: ${name}`).toBeGreaterThan(0);
        expect(place, `${at}: ${name}`).toBeLessThanOrEqual(sc!.over);
      }
    }
    console.log(`map-opens: the page's road moves ${moved} maps as they open and leaves ${still} at rest`);
    expect(moved).toBeGreaterThan(0);
    expect(still).toBeGreaterThan(0);
    // A list of rows is no place: a control picked in it, out of sight, moves nothing as its screen opens.
    const rows = [{ name: 'rows', rect: { x: 0, y: 0, width: 1, height: 1 }, over: 1, at: 0 }];
    expect(openedAt([{ picked: true, list: 'rows', reach: 1 }], rows, {})).toBeNull();
    expect(openedAt([{ picked: true, list: 'rows', reach: 1 }], [{ ...rows[0]!, place: true }], {})).toEqual({ rows: 1 });
    expect(openedAt([{ list: 'rows', reach: 1 }], [{ ...rows[0]!, place: true }], {})).toBeNull();
  }, MAP_OPENS_MS);
});
