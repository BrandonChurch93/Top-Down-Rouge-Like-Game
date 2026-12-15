// The World Map by the keys and the controller: THE ORDER OF ITS STOPS, and the map moved under a land out of
// sight (the lead's order of Dec 3, 2026, 3:34 PM MT, on the capture agent's finding: each land stood twice in
// the list under one id, its plaque and its flag, and the focus never left the first land by Right or Down).
// THE RULE NOW (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (a): "With keys or a controller the focus
// moves over the lands and the land in focus is the land picked; Enter, Space or A on an open land opens its
// Land view; on a locked land nothing and no Enter cap; a tap or a click on a plaque still only picks; the
// stops clamp, no wrap; the ring lies on plaques alone. My YES of Dec 3, 4:12 PM ... is withdrawn"). Floor
// reader 7's tests/app/map-enter-opens-land-in-focus.test.ts holds that rule whole and leaves "which arrow
// leads to which land" to the owner. THIS FILE HOLDS THE OWNER'S PICK OF IT (src/app/inputs/intents.ts,
// `mapStep`): the lands stand in the order of the data; Right and Down come to the next land, Left and Up to
// the one before; at the last and at the first land a step that way is nothing; and the land the focus comes
// to is the land picked. Until Dec 11, 2026 this file held the rule withdrawn (each arrow went round by Back
// and ENTER, and a Confirm on a land picked it).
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
import type { MapView } from '../../src/ui/binders/world_map';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';
import { RIDES_LOOP_MS } from '../ui/fit/patience';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const MAP = 'world_map';
/** The arrows by pairs: the one that goes on through the lands, the one that goes back (the keyboard's own names of keys, KeyboardEvent.code). */
const WAYS = [['ArrowRight', 'ArrowLeft'], ['ArrowDown', 'ArrowUp']] as const;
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
/**
 * One arrow pressed from the land in focus to the end of the lands that way, and once more there: each press
 * comes to the land beside, which is then the land picked; at the end the press is nothing and the focus stays.
 * Returns the lands stood on, the first included.
 */
function walk(core: Core, focus: Focus, code: string, step: 1 | -1, at: string): string[] {
  const order = LANDS.map((land) => landControl(land.code));
  const on = (): string | null => focus.on(core.screen(), composed(core).controls);
  let now = order.indexOf(on() ?? '');
  expect(now, `${at}: the focus is on a land as ${code} begins`).toBeGreaterThanOrEqual([].length);
  const stood = [order[now]!];
  for (; order[now + step] !== undefined; now += step) {
    expect(takeIntent(core, focus, composed(core).controls, key(code)), `${at}: ${code} from ${order[now]}`).toBe('screen');
    expect(on(), `${at}: ${code} from ${order[now]}`).toBe(order[now + step]);
    expect((core.view() as MapView).picked, `${at}: the land picked after ${code} from ${order[now]}`).toBe(LANDS[now + step]!.number);
    stood.push(order[now + step]!);
  }
  expect(takeIntent(core, focus, composed(core).controls, key(code)), `${at}: ${code} at the end of the lands`).toBe('none');
  expect(on(), `${at}: ${code} at the end of the lands`).toBe(order[now]);
  expect(core.screen().id, `${at}: ${code}`).toBe(MAP);
  return stood;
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
  let outOfSight = 0; // lands out of sight as the map opened, counted over every case of the windows and accounts below
  for (const window of WINDOWS) for (const lands of ACCOUNTS) {
    it(`${window}, ${lands} lands cleared: every land takes the focus and is moved into sight; the arrows come to the lands in the data's order, the land in focus the land picked, and rest at the ends`, () => {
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
        if (on!.unseen) { out.push(land.code); outOfSight += 1; expect(lists, `${land.code} is out of sight and in a thing that moves`).not.toBeNull(); }
        const shown = composed(first, lists ?? {});
        expect(shown.controls.some((c) => c.id === id && c.enabled && !c.unseen), `${land.code} in sight`).toBe(true);
        const places = shown.scrolls.filter((sc) => sc.place === true);
        expect(new Set(places.map((sc) => sc.lead ?? sc.name)).size, `${land.code}: the map's windows`).toBeLessThanOrEqual(1);
        if (lists !== null) expect(places.length, `${land.code}: a window of the map that is a place`).toBeGreaterThan(0);
        if (lists !== null) expect(places.every((sc) => sc.at > 0), `${land.code}: every window of the map moved`).toBe(true);
      }
      const listed = ids(first);
      const stops = [...new Set(listed)];
      const twice = stops.filter((id) => listed.filter((other) => other === id).length > 1);
      expect(oneEach(composed(first).controls).map((c) => c.id).filter((id, i, all) => all.indexOf(id) !== i)).toEqual([]);
      for (const land of LANDS) expect(stops, land.code).toContain(landControl(land.code));
      expect(open.map((land) => land.number), 'the land the account\'s view picks is one of the open lands').toContain(viewOf(account).picked);
      if (open.some((land) => land.number === viewOf(account).picked)) expect(stops).toContain(ENTER);

      // THE ORDER OF THE STOPS, the owner's pick: from where the map opens, the arrow that goes on comes to
      // every land after the one in focus, in the data's order, and rests on the last; the arrow that goes back
      // then comes to every land before, and rests on the first. The two together stand on every land.
      let walked = 0;
      for (const [on, back] of WAYS) {
        const core = atMap(window, account);
        const focus = new Focus();
        const at = `${window}, ${lands} lands cleared`;
        const there = walk(core, focus, on, 1, at);
        const again = walk(core, focus, back, -1, at);
        expect([...new Set(again)].sort(), `${at}: ${back} stands on every land`).toEqual(LANDS.map((land) => landControl(land.code)).sort());
        walked += there.length + again.length;
      }
      console.log(`map-focus: ${window}, ${lands} lands cleared: ${listed.length} places, ${stops.length} controls (${twice.length} at two places), ${open.length} lands open and ${shut.length} locked, ${walked} stands of the focus by ${WAYS.flat().length} arrows${out.length === 0 ? '' : `, out of sight as the map opens: ${out.join(' ')}`}`);
    }, WALK_LIMIT_MS);
  }
  it('a land was out of sight as the map opened, in one case or more of the windows and accounts above: this case reads what the cases before it counted (ridden alone it counts none and falls)', () => { expect(outOfSight, 'lands out of sight as the map opened, counted by the cases before this one').toBeGreaterThan(0); });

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
