// OWED (the keeper's row O3184; floor reader 7): ON THE TWO PHONES, BACK FROM A BODY'S PAGE OF THE BESTIARY
// RETURNS THE GRID WITH ITS LIST AT ITS TOP WHEN A FINGER LEADS.
//
// The plan, three places:
//   game-plan/GAME-PLAN-exact-rules.md l.178, I4, the table: "Codex | Main menu | Returns to Main from the tab
//     shell; entry Back returns to exact tab and scroll".
//   game-plan/SCREENS-menus.md l.586: "Back from a detail restores the same tab and scroll".
//   game-plan/LEAD-RULINGS.md l.569, LR446: "A Bestiary entry is a full view on the phones, and stands beside
//     the grid on the iPad and the computer. Back from it restores the same tab and scroll".
//
// THE FAULT A PLAYER MEETS: on a phone he drags the grid of 176 bodies down to a far land, taps a tile, reads
// the page, taps Back, and the grid stands at its first row: he drags the whole way again for the next tile.
// src/app/game.ts: "A list begins at its top on every screen moment"; the page is a moment of the Bestiary's
// screen that stands in place of the grid, and the grid after Back is a moment again. The keys' and the pad's
// focus moves the list back to the tile (row O3061); a finger has no focus, so nothing moves it.
//
// THE SEAM, named by the screens app builder (his mail of Dec 11, 2026, 2:47 PM MT): the lists' places are
// held in src/app/game.ts alone, which no test under Node reaches, so the rule lives whole in
// src/app/inputs/lists.ts: `listKeeper()`, no argument, "answers an object with ONE word:
// stands(now, at, scrolls). now = { screen: string; moment: string | undefined } of the screen that stands
// now; at = Readonly<Record<string, number>>, where each list stood, by its name, as the moment before was
// left; scrolls = readonly Scroll[], the composed lists of the moment before (the place word of the World Map
// is read from them). It answers Record<string, number>: where each list begins on the moment that stands
// now. It remembers the places of the moments of the same screen it has left and gives them back when such a
// moment stands again; a new screen forgets all. game.ts will ask it where it now reads `A list begins at its
// top` and nowhere else." THE NAME DOES NOT STAND TODAY: every test of this file is red.
//
// WHAT IS ASKED of the keeper, on the screens as the build composes them, a finger's presses by their controls:
//   1. the seam stands: the keeper is made and bears its one word;
//   2. THE FAULT, in each window whose page stands in place of the grid (src/ui/binders/codex_bestiary.ts
//      `pagedIn`), with every list of the grid moved halfway and then to its end: a tile whole in sight is
//      pressed, its page opens and no tile takes a press; after Back each list of the grid stands where it
//      stood and the tile lies on the glass where the finger left it;
//   3. the place given back is the one last left: the grid moved again after a first page and Back, a second
//      page and Back give the second place;
//   4. a screen opened anew begins at its top, as built (game.ts: "a new screen starts each at its top"; the
//      builder's word: "a new screen forgets all"): the grid moved, Back to Main, the Bestiary opened again;
//   5. the World Map of the phones keeps its place through the moments of its screen, as built (game.ts: "A
//      place that moves by its file's own word (the World Map of the phones) stays where it stands through
//      the moments of its screen"): the map moved, a land pressed that changes the moment.
// NOT HELD HERE: that src/app/game.ts asks the keeper at every new moment and stands the lists where it
// answers (the page's own, not reached under Node: the app builder's cure and his built page); the iPad and
// the computer, where the page stands beside the grid and Back goes to Main (LR446); where the control
// pressed is brought after a press (`pressedAt`) and where a map opens (`openedAt`), which the page asks
// after the keeper; the keys' and the pad's focus (tests/app/bestiary-entry-back-returns-to-tile.test.ts);
// the Text sizes above the first; a list whose rows changed while its moment was away.
//
// Typed here: the half of a list's run (a size of this test) and no number of the game.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { BACK } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import * as lists from '../../src/app/inputs/lists';
import { TABS as CODEX_TABS } from '../../src/ui/binders/codex_armoury';
import { bodyIds, pagedIn, screens as BESTIARY_SCREENS } from '../../src/ui/binders/codex_bestiary';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED, LEVEL_SELECT, screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { MAIN_MENU, screens as TITLE_SCREENS } from '../../src/ui/binders/title';
import { screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore } from './helpers';
import { WINDOWS } from './pause-page';

/** The limit of a test of this file: it reads carried files and composes the grid of every body at each step (tests/ui/fit/patience.ts). */
const TEST_MS = RIDES_LOOP_MS;
type Composed = ReturnType<typeof composed>;
type Scroll = Composed['scrolls'][number];
type Places = Record<string, number>;
/** The seam as the screens app builder named it; read so, the file compiles before the name stands. */
interface ListKeeper { stands(now: { screen: string; moment: string | undefined }, at: Readonly<Places>, scrolls: readonly Scroll[]): Places }
const seam = lists as unknown as { listKeeper?: () => ListKeeper };
const keeper = (): ListKeeper => {
  expect(typeof seam.listKeeper, 'src/app/inputs/lists.ts gives listKeeper').toBe('function');
  return seam.listKeeper!();
};
/** The Title of a player who has a save: the moment whose door leads to Main (src/app/core.ts, `openScreen`). */
const RETURNING = 'returning_main';
/** An account that holds the doors the Main menu earns, at the Title: the Codex is open. */
function atTitle(window: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen(TITLE_SCREENS[0], RETURNING);
  return core;
}
/** Main's door to the Codex (src/ui/binders/main_menu.ts keeps it unnamed). */
const CODEX = 'menu.main.codex';
/** The tab of the Bestiary, the build's own. */
const TAB = Object.entries(CODEX_TABS).find(([, screen]) => BESTIARY_SCREENS.some((id) => id === screen))![0];
const BODIES = bodyIds();
const isTile = (id: string): boolean => BODIES.some((body) => id.endsWith(`_${body}`));
/** Halfway down a list: a size of this test. */
const HALF = 2;
const WHERE = [['halfway', (sc: Scroll): number => sc.over / HALF], ['to its end', (sc: Scroll): number => sc.over]] as const;

/**
 * The page's part, as the builder named it: at each new screen moment the keeper is told where the lists
 * stood as the moment before was left, with its composed lists, and the lists stand where it answers. A
 * finger presses a control by its id and moves a list to a place.
 */
function page(window: string, at: string) {
  const core = atTitle(window);
  const kept = keeper();
  let places: Places = {};
  let left: readonly Scroll[] = [];
  let stood = '';
  const name = (): string => `${core.screen().id}/${core.screen().moment ?? ''}`;
  const shown = (): Composed => composed(core, places);
  const see = (): void => {
    if (name() !== stood) {
      places = kept.stands({ screen: core.screen().id, moment: core.screen().moment ?? undefined }, places, left);
      stood = name();
    }
    left = shown().scrolls;
  };
  see();
  return {
    core,
    name,
    shown,
    /** Where a list stands: at its top where the keeper named no place for it. */
    at: (list: string): number => places[list] ?? [].length,
    press(id: string): void {
      expect(core.act(id), `${at}: ${id} takes its press on ${name()}`).not.toBe('none');
      see();
    },
    /** A finger moves a list to a place. */
    move(list: string, to: number): void {
      places = { ...places, [list]: to };
      left = shown().scrolls;
    },
  };
}
type Page = ReturnType<typeof page>;
/** The lists of the screen that a finger moves: each window once (a window that follows another, `lead`, is moved by it), with a run. */
const moving = (p: Page): Scroll[] => p.shown().scrolls.filter((sc) => sc.lead === undefined && sc.over > [].length);
/** From the Title to the Bestiary's grid. */
function toGrid(p: Page, at: string): void {
  p.press(MAIN_MENU);
  p.press(CODEX);
  p.press(TAB);
  expect(BESTIARY_SCREENS, `${at}: the Bestiary stands`).toContain(p.core.screen().id);
}
const opened = (p: Page): string | undefined => (p.core.view() as { opened?: string } | undefined)?.opened;
/** The tiles that take a finger's press: whole in sight in their list. */
const tilesInSight = (p: Page): Composed['controls'] => p.shown().controls.filter((c) => c.enabled && !c.unseen && isTile(c.id));
/** A tile is pressed, its page stands in place of the grid, and Back returns the grid. Returns the tile and where it lay on the glass. */
function pageAndBack(p: Page, at: string, pick: (tiles: Composed['controls']) => Composed['controls'][number] | undefined): { id: string; hit: unknown } {
  const tile = pick(tilesInSight(p));
  expect(tile, `${at}: a tile whole in sight takes the press`).toBeDefined();
  const grid = p.name();
  p.press(tile!.id);
  expect(opened(p), `${at}: a body's page is open after the press on ${tile!.id}`).toBeDefined();
  expect(p.name(), `${at}: the page is a moment of its own`).not.toBe(grid);
  expect(tilesInSight(p), `${at}: no tile takes a press under the page`).toEqual([]);
  // The page's own lists, a moment not left before: each begins at its top.
  for (const sc of p.shown().scrolls) expect(p.at(sc.name), `${at}: the page's list ${sc.name} begins at its top`).toBe([].length);
  p.press(BACK);
  expect(p.name(), `${at}: Back returns the grid`).toBe(grid);
  expect(opened(p), `${at}: no body's page is open after Back`).toBeUndefined();
  return { id: tile!.id, hit: tile!.hit };
}

describe('the lists\' keeper of the page (the screens app builder\'s seam for row O3184)', () => {
  it('OWED: src/app/inputs/lists.ts gives listKeeper(), which bears stands(now, at, scrolls)', () => {
    expect(typeof keeper().stands, 'the keeper bears stands').toBe('function');
  }, TEST_MS);
});

describe('Back from a body\'s page of the Bestiary gives the grid where it stood (I4 l.178, SCREENS-menus l.586, LR446)', () => {
  for (const window of WINDOWS) {
    if (!pagedIn(makeCore(window).layout().family)) continue;
    for (const [where, place] of WHERE) {
      const at = `${window}, each list of the grid moved ${where}`;
      it(`OWED, ${at}: after Back each list stands where it stood and the tile lies where the finger left it`, () => {
        const p = page(window, at);
        toGrid(p, at);
        const grid = moving(p);
        expect(grid.some((sc) => p.shown().controls.some((c) => isTile(c.id) && c.list === sc.name)), `${at}: the tiles lie in a list that moves`).toBe(true);
        for (const sc of grid) expect(p.at(sc.name), `${at}: the list ${sc.name} begins at its top or where the grid opens it`).toBeLessThan(place(sc));
        for (const sc of grid) p.move(sc.name, place(sc));
        const stoodAt = grid.map((sc) => [sc.name, p.at(sc.name)] as const);
        const tile = pageAndBack(p, at, (tiles) => tiles[0]);
        for (const [list, was] of stoodAt) expect(p.at(list), `${at}: the list ${list} after Back`).toBe(was);
        const again = tilesInSight(p).find((c) => c.id === tile.id);
        expect(again, `${at}: ${tile.id} is whole in sight and takes a press after Back`).toBeDefined();
        expect(again!.hit, `${at}: ${tile.id} lies on the glass where the finger left it`).toEqual(tile.hit);
      }, TEST_MS);
    }

    const twice = `${window}, a second page after the grid was moved again`;
    it(`OWED, ${twice}: Back gives the place last left, not the first`, () => {
      const p = page(window, twice);
      toGrid(p, twice);
      const grid = moving(p);
      const [[, first], [, second]] = WHERE;
      for (const sc of grid) p.move(sc.name, first(sc));
      pageAndBack(p, twice, (tiles) => tiles[0]);
      for (const sc of grid) p.move(sc.name, second(sc));
      const stoodAt = grid.map((sc) => [sc.name, p.at(sc.name)] as const);
      const tile = pageAndBack(p, twice, (tiles) => tiles[tiles.length - 1]);
      for (const [list, was] of stoodAt) expect(p.at(list), `${twice}: the list ${list} after the second Back`).toBe(was);
      expect(tilesInSight(p).find((c) => c.id === tile.id)?.hit, `${twice}: ${tile.id} lies where the finger left it`).toEqual(tile.hit);
    }, TEST_MS);

    const anew = `${window}, the grid moved, Back to Main and the Bestiary opened again`;
    it(`OWED, ${anew}: a screen opened anew begins at its top`, () => {
      const p = page(window, anew);
      toGrid(p, anew);
      const grid = moving(p);
      const opens = grid.map((sc) => [sc.name, p.at(sc.name)] as const);
      for (const sc of grid) p.move(sc.name, WHERE[0][1](sc));
      p.press(BACK);
      expect(MAIN_SCREENS, `${anew}: Back from the grid returns Main`).toContain(p.core.screen().id);
      p.press(CODEX);
      p.press(TAB);
      expect(BESTIARY_SCREENS, `${anew}: the Bestiary stands again`).toContain(p.core.screen().id);
      for (const [list, was] of opens) expect(p.at(list), `${anew}: the list ${list} stands as the grid first opened it`).toBe(was);
    }, TEST_MS);
  }
});

describe('the World Map\'s place stays through the moments of its screen, as built (src/app/game.ts; the map\'s file, `proposals`)', () => {
  /** The windows of the map that move by its file's own word, each once. */
  const places = (p: Page): Scroll[] => moving(p).filter((sc) => sc.place === true);
  for (const window of WINDOWS) {
    const at = `${window}, the map moved halfway and a land pressed that changes the moment`;
    const probe = atTitle(window);
    probe.act(MAIN_MENU);
    probe.act(LEVEL_SELECT);
    if (!composed(probe).scrolls.some((sc) => sc.place === true && sc.lead === undefined && sc.over > [].length)) continue;
    it(`OWED, ${at}: the map stands where it stood`, () => {
      const p = page(window, at);
      p.press(MAIN_MENU);
      p.press(LEVEL_SELECT);
      expect(MAP_SCREENS, `${at}: the World Map stands`).toContain(p.core.screen().id);
      const map = places(p);
      for (const sc of map) p.move(sc.name, WHERE[0][1](sc));
      const stoodAt = map.map((sc) => [sc.name, p.at(sc.name)] as const);
      // The lands: the controls that lie on the map's window, whole in sight where it now stands.
      const lands = [...new Set(p.shown().controls.filter((c) => c.enabled && !c.unseen && map.some((m) => m.name === c.list)).map((c) => c.id))];
      expect(lands.length, `${at}: lands of the map in sight`).toBeGreaterThan([].length);
      const before = p.name();
      for (const land of lands) {
        if (p.name() !== before) break;
        p.press(land);
      }
      expect(p.name(), `${at}: a land pressed changes the moment`).not.toBe(before);
      expect(MAP_SCREENS, `${at}: the World Map still stands`).toContain(p.core.screen().id);
      for (const [list, was] of stoodAt) expect(p.at(list), `${at}: the map's window ${list} after the press`).toBe(was);
    }, TEST_MS);
  }
});
