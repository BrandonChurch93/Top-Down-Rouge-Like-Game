// THE GOLD `NEW` OVER STORE ON THE MENU BEHIND THE RESUME PANEL: ROW O3065 (the app's builder's row, in the
// keeper's words: the Main drawn behind the Resume panel shows NEW over the Store where the account holds
// nothing new). Measured for the keeper's LOT UT, clause 2, and laid on that row by him (LOT VD). A RED TEST
// WITHOUT ITS CURE: tests alone, no file of src; the cure is the app's builder's and the screens'. Its clauses 2
// and 3 say ONE reading (the menu drawn behind a panel wears the badge only where the Main it was opened from
// wears it) and are RED where the page does otherwise.
//
// THE PLAN. game-plan/SCREENS-menus.md l.113: "Chest and `STORE`, gold `NEW` over Store ... `NEW` is earned, not
// a sale tag". game-plan/LEAD-RULINGS.md l.553, LR430: "(1) A thing is NEW from the moment it is revealed, won or
// granted until the player has focused it once. (2) The gold `badge` (LR247 (20)) stands on the thing, on a tab
// that holds one ..., and on Main's entry to that screen. (3) Each clears when nothing under it is new."
// (Point (1) is amended in the same cell by LR511 (17)(ae): "until it has stood whole in view once in its own
// place, a tile in its tab or a row in its list".)
// NO LINE READ names the menu drawn behind the Resume panel or behind the Abandon confirm.
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN: tests/ui/binders/main-new-badge.test.ts and
// tests/app/main-new-badge-place.test.ts (row O2418): Main itself wears the badge while the Store holds a new
// thing and takes it off when nothing is new. Neither opens the Resume panel.
//
// THE CODE (READ): src/ui/binders/main_menu.ts takes the badge off a file composed with it when the view says
// nothing is new (`clearBadge`); src/ui/binders/resume_panel.ts and src/ui/binders/abandon_confirm.ts lay their
// views over files that hold a copy of the menu behind, badge and all, and say no word of the badge.
//
// THE ROAD, in every window: a profile that never rode presses RIDE on its first Title (Level 1 of the first
// land), the tab is closed a few steps in, and the page is opened again: MAIN MENU, the Resume card, ABANDON RUN.
//  1. CONTROL: on that Main nothing of the Store is new, STORE takes a press, and no NEW is drawn.
//  2. The Resume panel opened from it draws as many NEW as that Main drew.
//  3. The Abandon confirm opened from the panel draws as many NEW as that Main drew.
//
// WHAT A PLAYER SEES WHERE 2 OR 3 FAILS: a new player who has bought and found nothing opens the saved ride's
// panel a minute into the game and the menu behind it says NEW over the Store; back on Main the word is gone.
// No number, name or word of the game is typed here: the badge's word is the data's, the controls the code's.
import '../../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { RESUME_CARD, STORE } from '../../../src/ui/binders/main_menu';
import { ABANDON, ABANDON_CONFIRM, screens as PANEL } from '../../../src/ui/binders/resume_panel';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../../src/ui/binders/title';
import { words } from '../../../src/ui/words';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';
import { composed, SEED, WINDOW_NAMES, windowOf } from '../helpers';
import { lastingStore } from './kit';
import { browser, openPage } from './web';
import type { Page } from './web';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

/** The windows the showcase rides (tests/app/old-tab-pause.test.ts l.89). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The badge's word (the data's `menu.main.new`), and how often the screen showing draws it. */
const NEW = (): string => words('menu.main.new');
const marks = (core: Core): number => composed(core).items.filter((item) => item.kind === 'text' && item.text === NEW()).length;

/** The first ride of a profile that never rode, its tab closed a few steps in, and the next launch on its Main. */
async function mainAgain(window: string): Promise<{ page: Page; core: Core }> {
  const store = lastingStore();
  const web = browser();
  const first = await openPage(store.door(), web.tab());
  const rode = createCore({ window: windowOf(window), seed: SEED, saves: first.saves });
  expect(rode.act(RIDE)).toBe('screen');
  expect(rode.state()!.meta.start.firstRun).toBe(true);
  for (const _ of WINDOWS) rode.step();
  await first.saves.retry();
  first.tab.end();
  const page = await openPage(store.door(), web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: page.saves });
  expect(page.saves.local()).toBe('loaded');
  expect(core.banner()).toBeNull();
  expect(core.act(TO_MAIN)).toBe('screen');
  return { page, core };
}

describe('ROW O3065 (LOT UT (2)): the gold NEW over STORE on the menu behind the Resume panel, a first ride closed in Level 1', () => {
  for (const window of WINDOWS) {
    it(`${window}: 1. CONTROL: on the next launch's Main nothing of the Store is new, STORE takes a press, the card is offered, and no NEW is drawn`, async () => {
      const { page, core } = await mainAgain(window);
      const account = page.saves.account();
      expect(account.rides).toBe(emptyKept().rides + 1);
      expect(account.fresh, 'nothing is new').toEqual([]);
      expect(account.revealed).toEqual([]);
      expect((core.view() as { fresh?: boolean }).fresh, 'the view of Main says so').toBe(false);
      const live = composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
      expect(live).toContain(STORE);
      expect(live).toContain(RESUME_CARD);
      expect(marks(core), 'Main draws no NEW').toBe(0);
    });

    it(`${window}: 2. the Resume panel opened from that Main draws as many NEW as that Main drew`, async () => {
      const { core } = await mainAgain(window);
      const onMain = marks(core);
      expect(core.act(RESUME_CARD)).toBe('screen');
      expect(core.screen().id).toBe(PANEL[0]);
      expect(marks(core), 'NEW drawn on the Resume panel and the menu behind it').toBe(onMain);
    });

    it(`${window}: 3. the Abandon confirm opened from the panel draws as many NEW as that Main drew`, async () => {
      const { core } = await mainAgain(window);
      const onMain = marks(core);
      expect(core.act(RESUME_CARD)).toBe('screen');
      expect(core.act(ABANDON)).toBe('screen');
      expect(core.screen().id).toBe(ABANDON_CONFIRM);
      expect(marks(core), 'NEW drawn on the Abandon confirm and the menu behind it').toBe(onMain);
    });
  }
});
