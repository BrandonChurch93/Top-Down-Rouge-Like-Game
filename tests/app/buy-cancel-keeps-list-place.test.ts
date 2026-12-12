// AFTER THE BUY PROMPT'S CANCEL THE LIST OF THE SCREEN UNDER IT STANDS WHERE IT STOOD, AND THE TILE THAT OPENED
// THE PROMPT IS WHOLE IN ITS WINDOW AND TAKES A PRESS (the keeper's row O3038 of work/OWED.md, marked for the
// first ten minutes; floor reader 6's find of Dec 11, 2026, 1:45 AM MT; floor reader 1's page check
// tests/app/prompt-place-check.mjs of d08550151692395f943dff7af1cb10252f476e46, no file of main).
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. A new player loses his first ride and comes to the Loadout on a
// phone held on its side. The starters lie under the first view of the list; he drags the list up, presses a
// starter he does not own, and the Buy prompt opens. He presses CANCEL. The Loadout stands again with its list
// at its top: the tile he pressed lies under the foot of the list's window and takes no press, and he drags
// again.
//
// THE PLAN. game-plan/GAME-PLAN-settings.md l.316: "Closing a modal restores focus to the exact button or grid
// tile that opened it" (the Buy confirm is the first modal the line names). game-plan/SCREENS-menus.md l.587,
// of Buy: "Back or Cancel returns to that exact opener". game-plan/rulings/LR511.md l.173, (ad): "the list
// takes the shortest move from where it stood ... to a place at which (1) the row in hand is whole in view".
//
// WHY, by reading. The place of each list is the page's own (src/app/game.ts, `scrollAt`), and the page stands
// every list at its top when another screen moment comes (`refresh`: "A list begins at its top on every screen
// moment"). The prompt is a screen of its own (src/ui/binders/buy_confirm.ts, `screens`), so the list is stood
// at its top twice: as the prompt opens, and as the Loadout comes again.
//
// WHAT IS HELD HERE, under Node, with no page. The page of src/app/game.ts reads the browser as it loads and is
// not walked under Node; its rule of the places as a screen moment comes is held as the function the page asks
// (src/app/places-under.ts, `placesAs`: a file of its own, pure, by the app builder's word), on the real screens: on each window of the showcase the Loadout is opened as
// the road shows it, the first starter's tile that opens the Buy prompt is brought whole into its list's window
// (by the road the page itself moves a list by, src/app/inputs/lists.ts `pressedAt`: the stand-in of the hand's
// drag), pressed, and CANCEL is pressed; at each of the two moments the rule is asked for the places, as the
// page asks it, and the Loadout is composed with what it gives.
// NOT HELD HERE: the page itself (a finger's drag, the wheel, the picture drawn: floor reader 1's page check
// holds those on a built page); where the keys' focus or its ring stands after CANCEL; the prompt's BUY; Back
// by a key; the other prompts of l.316; a tile pressed while its window cut it.
//
// No number of the game is typed. The Loadout's moment is the one its road gives it (src/app/roads.ts,
// `LOADOUT_MOMENT`, not exported), typed as tests/app/road.test.ts types it.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { pressedAt } from '../../src/app/inputs/lists';
import { CANCEL, screens as BUY_SCREENS } from '../../src/ui/binders/buy_confirm';
import { STARTERS, screens as LOADOUT_SCREENS, tileControl } from '../../src/ui/binders/loadout';
import type { Composed } from '../../src/ui/compose';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The limit of a test of this file: it reads carried files of two screens on one window. */
const TEST_MS = READS_FILES_MS;
/** The named windows of config/showcase.json (its `windows` also holds a note; tests/app/banish-over-own-hand.test.ts reads them so). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const LOADOUT = LOADOUT_SCREENS[0];
const MOMENT = 'save_a';
/** How far a list of the last test stands moved, in pixels: the test's own, none of the game's. */
const MOVED = 1;

type Places = Record<string, number>;
/** The places of the lists of a screen moment a prompt stands over, as the page keeps them. */
interface Under { readonly of: string; readonly at: Readonly<Places> }
/** The rule of the places as a screen moment comes, as the page asks it. */
type Rule = (stands: string, stood: string, at: Readonly<Places>, fresh: Readonly<Places>, under: Under | null, prompt: (screen: string) => boolean) => { at: Places; under: Under | null };
/** The rule's file, read by a glob so that a tree without it is told by a test and not by a file that will not load (tests/lands/look/land-rows-found-by-reader.test.ts reads a file so). */
const FILES = import.meta.glob<{ placesAs?: Rule }>('../../src/app/places-under.ts', { eager: true });
/** The rule; undefined on a tree whose page holds none. */
const rule = Object.values(FILES)[0]?.placesAs;
const NO_RULE = 'src/app/places-under.ts gives no rule of the places as a screen moment comes (`placesAs`): the page stands every list at its top on every screen moment (src/app/game.ts, `refresh`)';

/** A screen moment as the page names it (src/app/game.ts, `refresh`, `stands`). */
const named = (screen: { id: string; moment: string | null }): string => `${screen.id}/${screen.moment ?? screen.id}`;
const isPrompt = (screen: string): boolean => (BUY_SCREENS as readonly string[]).includes(screen);
/** The control is whole in its window and takes a press: live, in sight, and its list has nowhere to move for it. */
function takes(now: Composed, id: string): boolean {
  const control = now.controls.find((c) => c.id === id);
  return control !== undefined && control.enabled && !control.unseen && control.reach === undefined && control.across === undefined;
}

/** The Loadout of a window, a starter's tile brought whole into view and pressed, the Buy prompt open over it. */
function toPrompt(window: string) {
  const core = makeCore(window);
  core.openLive(LOADOUT, MOMENT);
  const opener = { ...core.screen() };
  const top = composed(core, {});
  for (const id of STARTERS.map((starter) => tileControl('starter', starter))) {
    if (!top.controls.some((c) => c.id === id)) continue;
    // The hand's move: the least that shows the tile whole (none where it stands whole at the list's top).
    const at: Places = pressedAt(id, top.controls, {}) ?? {};
    const shown = composed(core, at);
    if (!takes(shown, id)) continue;
    // A starter owned is equipped and the screen stays; the first not owned opens the prompt.
    if (core.act(id) !== 'screen' || !isPrompt(core.screen().id)) continue;
    return { core, id, opener, prompt: { ...core.screen() }, atTop: takes(top, id), at };
  }
  return null;
}

describe('after the Buy prompt\'s CANCEL the list under it stands where it stood (O3038)', () => {
  it('the ground of the fault: with every list at its top the tile that opens the prompt is not whole in its window on one window or more', () => {
    const under = WINDOWS.filter((window) => toPrompt(window)?.atTop === false);
    expect(under.length).toBeGreaterThan(0);
  }, TEST_MS);

  for (const window of WINDOWS) {
    describe(window, () => {
      it('a starter\'s tile of the Loadout, whole in its window, opens the Buy prompt', () => {
        const walk = toPrompt(window);
        expect(walk, 'no starter\'s tile of the Loadout opened the Buy prompt').not.toBeNull();
        expect(named(walk!.opener)).toBe(`${LOADOUT}/${MOMENT}`);
      }, TEST_MS);

      it('after CANCEL the Loadout stands again, its list where it stood, and that tile is whole in its window and takes a press', () => {
        const walk = toPrompt(window);
        expect(walk).not.toBeNull();
        const { core, id, opener, prompt, at } = walk!;
        expect(rule, NO_RULE).toBeTypeOf('function');
        // The prompt comes: its own lists begin at their top (another screen: the page keeps no place of a map for it).
        const opened = rule!(named(prompt), named(opener), at, {}, null, isPrompt);
        expect(opened.at).toEqual({});
        expect(core.act(CANCEL)).toBe('screen');
        expect(core.screen()).toEqual(opener);
        // The Loadout comes again.
        const back = rule!(named(opener), named(prompt), opened.at, {}, opened.under, isPrompt);
        expect(back.at, 'the list stands where it stood: the tile was whole there, so the shortest move is none').toEqual(at);
        expect(back.under).toBeNull();
        expect(takes(composed(core, back.at), id), `${id} whole in its window and live after CANCEL`).toBe(true);
      }, TEST_MS);
    });
  }

  it('a screen moment that is no way back from a prompt begins at its top, as before', () => {
    expect(rule, NO_RULE).toBeTypeOf('function');
    // Two screens that are no prompt and a moment of the prompt, in the test's own words; a place of the test's own.
    const a = 'a/a', b = 'b/b', p = `${BUY_SCREENS[0]}/p`;
    const at: Places = { list: MOVED };
    // From a screen to one that is no prompt, and back: nothing is kept.
    const aside = rule!(b, a, at, {}, null, isPrompt);
    expect(aside).toEqual({ at: {}, under: null });
    expect(rule!(a, b, aside.at, {}, aside.under, isPrompt)).toEqual({ at: {}, under: null });
    // From the prompt on to a screen that is not its opener: nothing is given back there, nor to the opener after it.
    const opened = rule!(p, a, at, {}, null, isPrompt);
    expect(opened.under).toEqual({ of: a, at });
    const on = rule!(b, p, opened.at, {}, opened.under, isPrompt);
    expect(on).toEqual({ at: {}, under: null });
    expect(rule!(a, b, on.at, {}, on.under, isPrompt)).toEqual({ at: {}, under: null });
    // A place the page keeps by the file's own word (a map) is laid as before where no way back stands.
    expect(rule!(b, a, at, { map: MOVED }, null, isPrompt).at).toEqual({ map: MOVED });
  }, TEST_MS);
});
