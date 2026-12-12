// ON THE WORLD MAP THE LAND IN FOCUS IS THE LAND PICKED, AND ENTER OPENS IT (the lead's ruling fr7za of Dec
// 11, 2026, 6:20 AM MT, (a), on floor reader 7's doubt of 5:06 AM and floor reader 4's reading of 5:52 AM:
// "A FAULT of the build. With keys or a controller the focus moves over the lands and the land in focus is
// the land picked; Enter, Space or A on an open land opens its Land view; on a locked land nothing and no
// Enter cap; a tap or a click on a plaque still only picks; the stops clamp, no wrap; the ring lies on
// plaques alone. My YES of Dec 3, 4:12 PM behind src/app/inputs/intents.ts l.86 is withdrawn.").
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by the keys or by a controller. The map opens with the
// ring on the plaque of the land picked, and on the computer the legend at the map's foot shows the cap
// `Enter` beside ENTER. He presses Enter: nothing changes, the press picked the land already picked. He moves
// the ring to another land: the halo and the land tip stay on the first, and Enter only picks. To enter a
// land he must walk the ring past every land to the plate ENTER, or press Up once and go round the end.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.292, the row "World Map (Realm and Land)": "Arrows/`WASD` move
// stops; `Enter`/`Space` opens or starts; `Esc` returns to Realm then Main", "D-pad/Left Stick move stops;
// `A` opens or starts; `B` goes back". game-plan/SCREENS-menus.md l.580: "a locked land shows its lock line
// in the land tip, in place of the land's action, and opens nothing". The carried files of the map, the
// computer's: the legend bears the cap `Enter` where the land picked is open and no such cap where it is
// locked (src/ui/layouts/world_map/realm_save_a_computer.json, locked_land_tooltip_computer.json).
//
// WHAT IS HELD HERE, under Node, with no page, on each window of the showcase, on three accounts (no land
// cleared, about half of them, every land), on the map reached from the Title by the carried roads:
//   1. THE RING LIES ON PLAQUES ALONE AND MOVES OVER EVERY LAND: the controls the focus can come to by the four
//      arrows, from where the map opens, are the plaques of the lands, each of them, and nothing else.
//   2. THE LAND IN FOCUS IS THE LAND PICKED: with the focus brought to a land by arrows alone, the control the
//      composed map marks as the one picked (src/ui/compose.ts, `Control.picked`) is that land's.
//   3. THE STOPS CLAMP, NO WRAP: one arrow pressed again and again never brings the focus back to a control
//      it left, comes to rest, and the map stays.
//   4. ENTER, SPACE OR A ON AN OPEN LAND IN FOCUS OPENS ITS LAND VIEW: from the focus alone the view of a land
//      stands, and Back from it shows the map with the focus on that land (exact rules I4: "Returns to map
//      with same land focused").
//   5. A LOCKED LAND IN FOCUS: the plate ENTER takes no press, no text of the map is the cap of the Enter key,
//      and Enter, Space and A change nothing: the map, its moment and the focus as they stood.
//   6. A TAP OR A CLICK ON A PLAQUE STILL ONLY PICKS, green today: the press of a land's control (what a tap
//      sends, src/app/game.ts) leaves the map standing with that land picked.
// NOT HELD HERE: which arrow leads to which land (the owner's); the Move keys (tests/app/map-stops-move-keys
// .test.ts); the left stick; the ring, the halo and the land tip as drawn on a page; the map moved under a
// land out of sight on the phones (tests/app/map-focus.test.ts).
// SAID TO THE OWNER: tests/app/map-focus.test.ts holds the rule now withdrawn (each arrow goes round by Back
// and ENTER; Confirm on a land picks it) and turns red with the cure of this file; it is not changed here.
//
// No control and no land is typed: the lands are the data's (`LANDS`), their controls the binder's. Typed are
// the Title's road as the carried Title names it and the keyboard's own names of keys (W3C UI Events,
// KeyboardEvent.code). No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, listens, tabbed, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { codeCap, keyIntent } from '../../src/app/inputs/keyboard';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { screens as LAND_SCREENS } from '../../src/ui/binders/land_view';
import { LEVEL_SELECT } from '../../src/ui/binders/main_menu';
import { MAIN_MENU as TO_MAIN } from '../../src/ui/binders/title';
import { ENTER, LANDS, isOpen, landControl, screens as MAP_SCREENS, viewOf } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const [MAP] = MAP_SCREENS;
const ARROWS = ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'] as const;
const ENTER_KEY = 'Enter', SPACE_KEY = 'Space', ESCAPE = 'Escape';
/** The Title a returning player has (the carried Title's; tests/app/settings-rows.test.ts shows it so). */
const TITLE = 'title', RETURNING = 'returning_main';
/** The ways of a Confirm: the two keys of l.292 and the controller's button the reader reads as one. */
const CONFIRMS = ['Enter', 'Space', 'A'] as const;
type Confirm = (typeof CONFIRMS)[number];

/** An account with the first lands cleared whole, so that one land more than them is open (tests/app/map-focus.test.ts has the same). */
function cleared(lands: number): Kept {
  const clears = Object.fromEntries(LANDS.slice(0, lands).map((land) => [land.code, land.levels.map((l) => l.level)]));
  return { ...emptyKept(), clears };
}
/** The accounts walked: one land open, about half of them, and every land. */
const ACCOUNTS = [...new Set([0, Math.floor(LANDS.length / 2), LANDS.length])];

/** A controller with these buttons down and its sticks at rest (tests/app/remap-pad-alone.test.ts has the same). */
const pad = (down: readonly number[] = []): PadLike =>
  ({ connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) });

/** A page on the map of an account, with the app's own Focus beside it, told as src/app/game.ts tells it. */
function page(window: string, account: Kept) {
  const core: Core = makeCore(window, undefined, undefined, account);
  core.openScreen(TITLE, RETURNING);
  expect(core.act(TO_MAIN), `${window}: the Title's road to Main`).toBe('screen');
  expect(core.act(LEVEL_SELECT), `${window}: Main's road to the map`).toBe('screen');
  expect(core.screen().id, `${window}: the map stands`).toBe(MAP);
  const focus = new Focus();
  const controls = () => composed(core).controls;
  /** A picture: the page tells the focus the screen. */
  const picture = (): string | null => focus.on(core.screen(), controls());
  const take = (intents: readonly (Intent | null)[]): void => {
    picture();
    for (const intent of intents) if (intent !== null) takeIntent(core, focus, controls(), intent);
    picture();
  };
  const key = (code: string): void => take([keyIntent(code, 'page', false, core.bindings())]);
  /** What the page's reader of the controller says of a fresh press of a button on the screen that stands. */
  const said = (place: number): Intent[] => new PadReader().read(pad([place]), false, tabbed(core.screen().id), core.bindings(), listens(core)).intents;
  const button = (kind: Intent['kind']): void => {
    const place = Object.values(PAD).find((p) => said(p).some((i) => i.kind === kind));
    if (place === undefined) throw new Error(`${window}: the reader reads no button as ${kind}`);
    take(said(place));
  };
  const confirm = (how: Confirm): void => (how === 'A' ? button('confirm') : key(how === 'Enter' ? ENTER_KEY : SPACE_KEY));
  /** The control the composed map marks as the one picked, off the header. */
  const picked = (): string | null => controls().find((c) => c.picked === true && c.aside !== true)?.id ?? null;
  /** True where the control takes a press on the screen that stands. */
  const live = (id: string): boolean => controls().some((c) => c.id === id && c.enabled);
  /** How many texts of the screen that stands are the cap of the Enter key. */
  const enterCaps = (): number => composed(core).items.filter((item) => item.kind === 'text' && item.text === codeCap(ENTER_KEY)).length;
  const stands = (): string => `${core.screen().id}/${core.screen().moment}`;
  return { core, picture, key, confirm, picked, live, enterCaps, stands };
}

/** The controls the focus can come to by the four arrows from where the map opens, each with the arrows that lead to it. */
function reached(window: string, account: Kept): Map<string, string[]> {
  const found = new Map<string, string[]>([[String(page(window, account).picture()), []]]);
  const queue: string[][] = [[]];
  while (queue.length > 0) {
    const path = queue.shift()!;
    for (const code of ARROWS) {
      const p = page(window, account);
      for (const step of [...path, code]) p.key(step);
      const on = String(p.picture());
      if (found.has(on)) continue;
      found.set(on, [...path, code]);
      queue.push([...path, code]);
    }
  }
  return found;
}
const memo = new Map<string, Map<string, string[]>>();
const ways = (window: string, lands: number): Map<string, string[]> => {
  const name = `${window}/${lands}`;
  if (!memo.has(name)) memo.set(name, reached(window, cleared(lands)));
  return memo.get(name)!;
};
/** A page with the focus brought to a land by arrows alone; null where no arrows lead to it. */
function onLand(window: string, lands: number, code: string) {
  const way = ways(window, lands).get(landControl(code));
  if (way === undefined) return null;
  const p = page(window, cleared(lands));
  for (const step of way) p.key(step);
  expect(p.picture(), `${window}: the focus on ${code} by ${way.join(' ')}`).toBe(landControl(code));
  return p;
}

/** The limit of a test of this file: it reads the carried files of the map many times over (tests/ui/fit/patience.ts; the map's own walks have the same, tests/app/map-focus.test.ts). */
const TEST_MS = RIDES_LOOP_MS;

describe('on the World Map the land in focus is the land picked, and Enter opens it (the lead\'s ruling fr7za of Dec 11, 2026, (a); GAME-PLAN-settings.md l.292)', () => {
  for (const window of WINDOWS) for (const lands of ACCOUNTS) {
    const at = `${window}, ${lands} lands cleared`;
    const account = cleared(lands);
    const open = LANDS.filter((land) => isOpen(viewOf(account), land.number));
    const shut = LANDS.filter((land) => !open.includes(land));
    const plaques = LANDS.map((land) => landControl(land.code));

    it(`${at}: the ring lies on plaques alone and moves over every land`, () => {
      const stops = [...ways(window, lands).keys()];
      console.log(`map-enter-opens-land-in-focus: ${at}: the arrows come to ${stops.join(' ')}`);
      expect([...stops].sort()).toEqual([...plaques].sort());
    }, TEST_MS);

    it(`${at}: the land in focus is the land picked`, () => {
      const off: string[] = [];
      for (const land of LANDS) {
        const p = onLand(window, lands, land.code);
        if (p === null) { off.push(`${land.code}: no arrows lead to it`); continue; }
        if (p.picked() !== landControl(land.code)) off.push(`${land.code} in focus, ${String(p.picked())} picked`);
        expect(p.core.screen().id, `${at}: ${land.code} in focus`).toBe(MAP);
      }
      expect(off).toEqual([]);
    }, TEST_MS);

    it(`${at}: the stops clamp: an arrow pressed again and again never comes back to a control it left`, () => {
      const off: string[] = [];
      for (const code of ARROWS) {
        const p = page(window, account);
        const stood = [String(p.picture())];
        // As many presses as the map has controls that take a press, and one for each land besides: more than any way across it.
        const presses = new Set(composed(p.core).controls.filter((c) => c.enabled).map((c) => c.id)).size + plaques.length;
        for (let n = 0; n < presses; n += 1) { p.key(code); stood.push(String(p.picture())); }
        const left = stood.filter((id, i) => i === 0 || id !== stood[i - 1]);
        if (new Set(left).size !== left.length) off.push(`${code} comes back: ${left.join(' > ')}`);
        if (stood[stood.length - 1] !== stood[stood.length - 2]) off.push(`${code} never rests`);
        expect(p.core.screen().id, `${at}: ${code}`).toBe(MAP);
      }
      expect(off).toEqual([]);
    }, TEST_MS);

    it(`${at}: Enter, Space or A on an open land in focus opens its Land view, and Back shows the map with that land in focus`, () => {
      expect(open.length, `${at}: a land is open`).toBeGreaterThan(0);
      const off: string[] = [];
      for (const land of open) for (const how of CONFIRMS) {
        const p = onLand(window, lands, land.code);
        if (p === null) { off.push(`${land.code}: no arrows lead to it`); continue; }
        p.confirm(how);
        if (!LAND_SCREENS.some((id) => id === p.core.screen().id)) { off.push(`${how} on ${land.code}: ${p.stands()} stands`); continue; }
        p.key(ESCAPE);
        if (p.core.screen().id !== MAP || p.picture() !== landControl(land.code)) off.push(`Back from ${land.code}: ${p.stands()} with the focus on ${String(p.picture())}`);
      }
      expect(off).toEqual([]);
    }, TEST_MS);

    if (shut.length > 0) it(`${at}: a locked land in focus: ENTER takes no press, no cap of the Enter key is shown, and Enter, Space and A change nothing`, () => {
      const off: string[] = [];
      for (const land of shut) for (const how of CONFIRMS) {
        const p = onLand(window, lands, land.code);
        if (p === null) { off.push(`${land.code}: no arrows lead to it`); continue; }
        if (p.live(ENTER)) off.push(`${land.code} in focus: ENTER takes a press`);
        if (p.enterCaps() > 0) off.push(`${land.code} in focus: the cap of the Enter key is shown`);
        const was = p.stands();
        p.confirm(how);
        if (p.stands() !== was || p.picture() !== landControl(land.code)) off.push(`${how} on ${land.code}: ${was} became ${p.stands()} with the focus on ${String(p.picture())}`);
      }
      expect([...new Set(off)]).toEqual([]);
    }, TEST_MS);

    it(`${at}: a tap or a click on a plaque only picks: the map stands with that land picked`, () => {
      for (const land of LANDS) {
        const p = page(window, account);
        p.core.act(landControl(land.code));
        expect(p.core.screen().id, `${at}: ${land.code} pressed`).toBe(MAP);
        expect(p.picked(), `${at}: ${land.code} pressed`).toBe(landControl(land.code));
      }
    }, TEST_MS);
  }

  it('the legend of the computer shows the cap of the Enter key where the map opens on an open land (the check of the cap above is no empty one)', () => {
    const shown = WINDOWS.filter((window) => page(window, cleared(0)).enterCaps() > 0);
    console.log(`map-enter-opens-land-in-focus: the cap of the Enter key is shown on the map of ${shown.join(', ')}`);
    expect(shown.length).toBeGreaterThan(0);
  }, TEST_MS);
});
