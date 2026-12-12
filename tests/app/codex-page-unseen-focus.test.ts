// AFTER A PAGE ON THE CODEX, NO PRESS CHANGES A THING THE PLAYER CANNOT SEE (the keeper's row O3110; the lead's
// term of Dec 12, 2026, 4:09 PM MT, on the app's builder's pick that the ring stays on its control after a page:
// "while the focus stands outside the window, an arrow or a press of confirm first turns the list to the focus
// and changes nothing by that press; a clause of the test holds it, red first"). Floor reader 4, PICK 1452.
// WHAT IS HELD, under Node: `shownFirst` (src/app/inputs/intents.ts), the word the page asks before it takes a
// press: 1. on a made control out of its list's sight, after a page, each arrow and confirm give the places that
// show it and nothing else; with no page before, or for another press, or where the control stands whole, null;
// 2. on every window and tab of the Codex, for the first control of the list a page moves: a page down from the
// top, and where that control is then out of sight the same holds, and at the places given it stands whole.
// WHAT IS NOT HELD: that the page takes those places and passes the press by (src/app/game.ts, `intent`: no test
// under Node stands a page up; the built page is the prober's). No number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { pageList, pagedTo, shownFirst } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { placesFor } from '../../src/app/inputs/lists';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

const UNSEEN_MS = READS_FILES_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const ROAD = ['menu.title.main_menu', 'menu.main.codex'] as const;
const CODEX = 'codex';
const TAB = 'tab';
const UP = -1, DOWN = 1, NONE = 0;
/** The presses the term names: the arrows of both ways, confirm, and a key that a row holds with its mark (the type `Intent`: `confirms`, `moves`), on a row's kind. */
const PRESSES: readonly Intent[] = [{ kind: 'focus', step: DOWN }, { kind: 'focus', step: UP }, { kind: 'focus', step: DOWN, across: true }, { kind: 'confirm' }, { kind: 'reroll', confirms: true }, { kind: 'reroll', moves: { step: DOWN } }, { kind: 'reroll', moves: { step: UP, across: true } }];
/** Presses the term does not name: they go their way (a row's kind with no mark among them). */
const OTHERS: readonly Intent[] = [{ kind: 'back' }, { kind: 'tab', step: DOWN }, { kind: 'scroll', step: DOWN }, { kind: 'reroll' }];
/** A press by its kind and its mark, for a line of a failure. */
const said = (press: Intent): string => `${press.kind}${press.confirms === true ? ' (confirms)' : ''}${press.moves !== undefined ? ' (moves)' : ''}`;

/** A page on the Codex, by the road a player takes from the Title (tests/app/codex-page-keys.test.ts, `onCodex`). */
function onCodex(window: string): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen('title', 'returning_main');
  for (const id of ROAD) expect(core.act(id), `${window}: ${id}`).toBe('screen');
  expect(core.screen().id.startsWith(CODEX), `${window}: the screen ${core.screen().id}`).toBe(true);
  return core;
}
const tabsOf = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.role === TAB && c.enabled).map((c) => c.id))];

describe('after a page the focus may stand out of sight: an arrow or confirm first turns the list to it (the lead, O3110)', () => {
  it('a made control out of sight: the places that show it, for an arrow or confirm after a page, and for nothing else', () => {
    const at = { rows: DOWN + DOWN }, out = { list: 'rows', reach: NONE }, whole = { list: 'rows' };
    const shows = placesFor(out, at);
    expect(shows, 'the places that show it').toEqual({ rows: NONE });
    for (const press of PRESSES) {
      expect(shownFirst(press, true, shows), `${said(press)} after a page`).toEqual(shows);
      expect(shownFirst(press, false, shows), `${said(press)} with no page before`).toBeNull();
      expect(shownFirst(press, true, placesFor(whole, at)), `${said(press)} on a control that stands whole`).toBeNull();
    }
    for (const press of OTHERS) expect(shownFirst(press, true, shows), `${press.kind} after a page`).toBeNull();
  });

  for (const window of WINDOWS) {
    it(`${window}: on each tab, the first control of the list paged out of sight is shown by the press and stands whole there`, { timeout: UNSEEN_MS }, () => {
      const core = onCodex(window);
      const wrong: string[] = [], met: string[] = [];
      for (const tab of tabsOf(core)) {
        core.act(tab);
        const who = `${window} ${core.screen().id}`;
        const top = composed(core);
        const list = pageList(top.scrolls, undefined);
        const first = list === null ? undefined : top.controls.find((c) => c.enabled && c.list === list.name && c.reach === undefined);
        if (list === null || first === undefined) continue;
        const at = { [list.name]: pagedTo(list, NONE, DOWN) };
        const on = composed(core, at).controls.find((c) => c.id === first.id && c.enabled);
        if (on === undefined || on.reach === undefined) continue;
        met.push(who);
        for (const press of PRESSES) {
          const shows = shownFirst(press, true, placesFor(on, at));
          if (shows === null) { wrong.push(`${who}: ${said(press)} turns no list to ${first.id}`); continue; }
          const then = composed(core, shows).controls.find((c) => c.id === first.id);
          if (then === undefined || then.reach !== undefined) wrong.push(`${who}: after ${said(press)} ${first.id} does not stand whole`);
          if (shownFirst(press, false, placesFor(on, at)) !== null) wrong.push(`${who}: ${said(press)} is passed by with no page before`);
        }
      }
      console.log(`O3110, the focus out of sight after a page: ${window}: met on ${met.length} tab(s): ${met.join(', ')}`);
      expect(wrong, `${window}: the presses that change a thing out of sight`).toEqual([]);
    });
  }
});
