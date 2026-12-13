// A PRESS THAT CHANGES THE MOMENT OF ITS SCREEN LEAVES THE LIST THE PRESSED CONTROL STANDS IN WHERE IT STOOD
// (the keeper's row O3186 of work/OWED.md; floor reader 7's finds of Dec 11, 2026, 2:56 PM and 3:05 PM MT, and
// his check of the built page, tests/app/list-jumps-page-check.mjs, measured red on Dec 12, 2026: on the wide
// window the Bestiary's grid stood at 19758 of 19758, a tile pressed, and the list stood at 19411).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. On a computer or an iPad he scrolls the Bestiary's grid far down and
// presses a tile. Its page opens beside the grid, and the grid jumps under his pointer: the tile he pressed,
// which stood whole where he pressed it, now lies at the foot of the list's window, and other tiles lie under
// the pointer. The same in the Store, the Upgrades, the Stable, the Armoury and the Outfitter (the finder's word).
//
// THE PLAN. game-plan/rulings/LR511.md l.173, (ad): "Where a moment opens on a chosen or focused row ... the
// list takes the shortest move from where it stood (a row under the foot rises until its foot meets the
// window's foot; a row over the top comes down until its top meets the window's top) to a place at which (1)
// the row in hand is whole in view". A row that stands whole where the list stood asks no move.
//
// WHY, by reading. The place of each list is the page's own (src/app/game.ts, `scrollAt`), and the page stands
// every list at its top when another screen moment comes (`refresh`: "A list begins at its top on every screen
// moment"); the control pressed is then brought whole into view from THE TOP (src/app/inputs/lists.ts,
// `pressedAt`), not from where the list stood.
//
// WHAT IS HELD HERE, under Node, with no page. The page of src/app/game.ts reads the browser as it loads and is
// not walked under Node; its rule of the places as a screen moment comes is held as the functions the page asks
// (src/app/places-under.ts: `pressedPlaces`, what a press keeps, given to `placesAs` as the places a moment
// begins with), on the real screen: on each window of the showcase the Bestiary's grid is opened, its list of
// bodies stood at its end, the first tile that stands whole there pressed. Where the tile still stands in that
// list in the moment the press made (the windows that lay the page beside the grid), the rule is asked as the
// page asks it and the moment is composed with what it gives.
// NOT HELD HERE: the page itself (the wheel, the pointer, the picture drawn: the check of the built page holds
// those); the other five screens; a press by the keys or a controller; a moment that comes a step after the press.
//
// No number of the game is typed. The grid's moment and the list's name are the carried files' own
// (src/ui/layouts/codex_bestiary/grid_*.json), typed as tests/app/buy-cancel-keeps-list-place.test.ts types the
// Loadout's moment.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { pressedAt } from '../../src/app/inputs/lists';
import { screens as BUY_SCREENS } from '../../src/ui/binders/buy_confirm';
import { screens as BESTIARY_SCREENS } from '../../src/ui/binders/codex_bestiary';
import type { Composed } from '../../src/ui/compose';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files and composes the grid of one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BESTIARY = BESTIARY_SCREENS[0];
const MOMENT = 'grid';
const LIST = 'bodies';
/** How far a list of the last test stands moved: the test's own, none of the game's. */
const MOVED = 1;

type Places = Record<string, number>;
interface Under { readonly of: string; readonly at: Readonly<Places> }
/** The rule of the places as a screen moment comes, as the page asks it. */
type Rule = (stands: string, stood: string, at: Readonly<Places>, fresh: Readonly<Places>, under: Under | null, prompt: (screen: string) => boolean) => { at: Places; under: Under | null };
/** What a press keeps: the places of the lists the pressed control stood in, as the page asks it. */
type Keeps = (pressed: { list?: string; across?: { list: string } } | undefined, at: Readonly<Places>) => Places;
/** The rule's file, read by a glob so that a tree without the rule is told by a test and not by a file that will not load. */
const FILES = import.meta.glob<{ placesAs?: Rule; pressedPlaces?: Keeps }>('../../src/app/places-under.ts', { eager: true });
const rule = Object.values(FILES)[0]?.placesAs;
const keeps = Object.values(FILES)[0]?.pressedPlaces;
const NO_RULE = 'src/app/places-under.ts gives no word of what a press keeps (`pressedPlaces`): the page stands every list at its top on every screen moment (src/app/game.ts, `refresh`)';

const named = (screen: { id: string; moment: string | null }): string => `${screen.id}/${screen.moment ?? screen.id}`;
const isPrompt = (screen: string): boolean => (BUY_SCREENS as readonly string[]).includes(screen);
/** The control is whole in its window and takes a press: live, in sight, and its list has nowhere to move for it. */
function takes(now: Composed, id: string): boolean {
  const control = now.controls.find((c) => c.id === id);
  return control !== undefined && control.enabled && !control.unseen && control.reach === undefined && control.across === undefined;
}

/**
 * The Bestiary's grid of a window, its list stood at its end, the first tile whole there pressed. Null where
 * the grid's list does not move there, no tile stands whole at its end, or the press leaves the grid's moment
 * as it is. `beside`: the tile still stands in that list in the moment the press made.
 */
function pressedAtEnd(window: string) {
  const core = makeCore(window);
  core.openLive(BESTIARY, MOMENT);
  const grid = { ...core.screen() };
  const list = composed(core, {}).scrolls.find((s) => s.name === LIST);
  if (list === undefined || !(list.over > 0)) return null;
  const at: Places = { [LIST]: list.over };
  const shown = composed(core, at);
  const tile = shown.controls.find((c) => c.list === LIST && takes(shown, c.id));
  if (tile === undefined) return null;
  if (core.act(tile.id) !== 'screen' || core.screen().id !== grid.id || core.screen().moment === grid.moment) return null;
  const fromTop = composed(core, {});
  return { core, id: tile.id, tile, grid, page: { ...core.screen() }, at, fromTop, beside: fromTop.controls.find((c) => c.id === tile.id)?.list === LIST };
}

describe('a press that changes the moment leaves the list of the pressed control where it stood (O3186)', () => {
  it('the ground of the fault: on one window or more the tile pressed at the list\'s end still stands in that list after the press, and with the list at its top it is not whole in view', () => {
    const walks = WINDOWS.map((window) => pressedAtEnd(window)).filter((walk) => walk !== null && walk.beside);
    expect(walks.length).toBeGreaterThan(0);
    for (const walk of walks) expect(takes(walk!.fromTop, walk!.id)).toBe(false);
  }, TEST_MS * WINDOWS.length);

  for (const window of WINDOWS) {
    it(`${window}: the tile pressed at the end of the grid's list stands whole after the press with the list where it stood`, () => {
      const walk = pressedAtEnd(window);
      // EVERY WINDOW IS WALKED (floor reader 5's remark of Dec 12, 2026, 9:27 PM MT: a clause that asks nothing
      // where the walk gives none would pass on the wide window too): the grid's list moves, a tile stands whole
      // at its end, and its press makes another moment of the screen.
      expect(walk, 'the grid\'s list moves, a tile stands whole at its end, and its press makes another moment').not.toBeNull();
      // A window whose grid gives way to the page (the phones) holds no list to keep, and nothing more is asked
      // there: the moment the press made holds no list of that name at all.
      if (!walk!.beside) { expect(walk!.fromTop.scrolls.some((s) => s.name === LIST), `the moment after the press holds a list "${LIST}" the tile does not stand in`).toBe(false); return; }
      const { core, id, tile, grid, page, at } = walk!;
      expect(keeps, NO_RULE).toBeTypeOf('function');
      expect(rule, NO_RULE).toBeTypeOf('function');
      // What the press keeps: the place of the list its control stood in, and no other.
      const fresh = keeps!(tile, at);
      expect(fresh).toEqual(at);
      // The moment the press made comes: its lists begin with what was kept.
      const came = rule!(named(page), named(grid), at, fresh, null, isPrompt);
      expect(came.at).toEqual(at);
      // The tile stood whole there, so the shortest move is none: the page's own asking after a press moves nothing.
      const after = composed(core, came.at);
      expect(pressedAt(id, after.controls, came.at), 'the list is moved after the press though the tile stood whole').toBeNull();
      expect(takes(after, id), `${id} whole in its window after the press`).toBe(true);
    }, TEST_MS);
  }

  it('a control that stands in no list keeps nothing, and a list keeps its own place alone', () => {
    expect(keeps, NO_RULE).toBeTypeOf('function');
    // Lists and places in the test's own words.
    const at: Places = { rows: MOVED, chips: MOVED + MOVED, other: MOVED };
    expect(keeps!(undefined, at)).toEqual({});
    expect(keeps!({}, at)).toEqual({});
    expect(keeps!({ list: 'rows' }, at)).toEqual({ rows: MOVED });
    // A window that moves both ways keeps both.
    expect(keeps!({ list: 'rows', across: { list: 'chips' } }, at)).toEqual({ rows: MOVED, chips: MOVED + MOVED });
    // A list that was never moved has no place to keep: it begins at its top.
    expect(keeps!({ list: 'unmoved' }, at)).toEqual({});
  }, TEST_MS);
});
