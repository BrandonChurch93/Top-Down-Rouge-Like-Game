// ROW O2688, A RED TEST ALONE (the keeper's rev 246; the lead's pm184 (6)(a); written by the weapons' helper as
// a sorter, no file of src touched; the scaffold builder's word of Dec 10, 2026, 8:31 AM MT: "WRITE THE RED ...
// pin what the page SHOWS from the account (the wallet, the entries), not the name or shape of a binder's
// function"): THE ROAD HANDS THE THREE CODEX TABS THE LISTS' FIXTURE, SO THE CODEX SHOWS EVERY PLAYER SAVE A.
// AS MAIN 57b00891 STANDS: src/app/roads.ts l.91 to l.93 lay each tab as `held(() => X.shownView(), ...)`, and
// `shownView()` of the three binders is the lists' fixture Save A (src/ui/binders/fixtures/account.ts). Read off
// the composed page in the four windows (a probe of mine, Dec 10, 2026): an account whose Main shows its own
// purse shows Save A's purse on the Armoury, the Bestiary and the Achievements.
// THE PLAN:
//  - game-plan/SCREENS-menus.md l.197: "Before a reveal, the Armoury keeps its dark entry and the weapon cannot
//    be bought. After the reveal, the Armoury shows the entry";
//  - game-plan/SCREENS-menus.md l.277 (Achievements): "progress on committed events, grant at settlement";
//  - game-plan/SCREENS-menus.md l.476: Save A is a state the screens are composed in ("A: early Keep ... wallet
//    1,997"), a fixture of the lists and no player's account.
// WHAT IS HELD HERE, through the core alone and off the composed page alone (no binder's function is called to
// make a view): (1) the purse the three tabs show is the account's, the one Main shows; (2) two accounts that
// differ by one found weapon revealed do not see the same Armoury; (3) two accounts that differ by one deed
// done do not see the same Achievements. The Bestiary's entries are not held: the account handed to the core
// (src/ui/binders/g2/account.ts `Kept`) keeps no word of the bodies met, and which key it will read is its
// owner's. The binders' side is row O2687, in hand on the third screens' helper's line.
// The door: no account opens the Codex today (row O354), so the account here names the earned doors itself.
// No number of the game is typed: the purse is the data's own cap of the wallet, the weapon is the first the
// Armoury lists as found, the deed is the first of the catalogue done to its own target.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { count } from '../../src/ui/bind';
import { achievementIds, targetOf } from '../../src/ui/binders/codex_achievements';
import { TABS, foundWeapons } from '../../src/ui/binders/codex_armoury';
import { saveA } from '../../src/ui/binders/fixtures/account';
import { emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { EARNED } from '../../src/ui/binders/main_menu';
import { composed, makeCore, WINDOW_NAMES } from './helpers';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TO_MAIN = 'menu.title.main_menu';
const TO_CODEX = 'menu.main.codex';
/** The tabs of the Codex, by their control, and the screen each opens. */
const TAB_OF = Object.entries(TABS);
const [ARMOURY, , ACHIEVEMENTS] = TAB_OF.map(([control]) => control) as [string, string, string];

/** A purse of the account's own: the data's cap of the wallet. */
const PURSE = settingNumber('wallet_gold_max');
/** The account of a player who has earned Main's doors and holds the purse. */
const own = (more: Partial<Kept> = {}): Kept => ({ ...emptyKept(), gold: PURSE, doors: [...EARNED], ...more });

/** The words drawn on the screen showing. */
const drawn = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
/** The whole picture of the screen showing, as one word. */
const picture = (core: Core): string => JSON.stringify(composed(core).items);

/** A core of the account, standing on Main. */
function onMain(window: string, account: Kept): Core {
  const core = makeCore(window, undefined, undefined, account);
  core.openScreen('title', 'returning_main');
  expect(core.act(TO_MAIN)).toBe('screen');
  expect(core.screen().id).toBe('main_menu');
  return core;
}
/** The same, with a tab of the Codex open. */
function onTab(window: string, account: Kept, tab: string): Core {
  const core = onMain(window, account);
  expect(core.act(TO_CODEX), 'the Codex opens to an account whose door is earned').toBe('screen');
  if (core.screen().id !== TABS[tab]) expect(core.act(tab)).toBe('screen');
  expect(core.screen().id).toBe(TABS[tab]);
  return core;
}

describe('O2688: the Codex shows the player his own account, not the lists\' fixture Save A', () => {
  it('the purse of this test is none of the fixture\'s, and Main shows it', () => {
    expect(PURSE).not.toBe(saveA().wallet);
    expect(TAB_OF.length).toBeGreaterThan(0);
    for (const window of WINDOWS) expect(drawn(onMain(window, own())), window).toContain(count(PURSE));
  });

  for (const window of WINDOWS) for (const [tab, screen] of TAB_OF) {
    it(`${window}, ${screen}: the wallet shown is the account's, the one Main shows, and not Save A's`, () => {
      const words = drawn(onTab(window, own(), tab));
      expect(words, 'the account\'s purse').toContain(count(PURSE));
      expect(words, 'Save A\'s purse').not.toContain(count(saveA().wallet));
    });
  }

  for (const window of WINDOWS) {
    it(`${window}: an account that has revealed a found weapon does not see the Armoury of one that has revealed none`, () => {
      const found = foundWeapons()[0]!;
      expect(found).toBeTruthy();
      expect(picture(onTab(window, own({ revealed: [found] }), ARMOURY))).not.toBe(picture(onTab(window, own({ revealed: [] }), ARMOURY)));
    });

    it(`${window}: an account that has done a deed does not see the Achievements of one that has done none`, () => {
      const deed = achievementIds()[0]!;
      expect(deed).toBeTruthy();
      const done: Kept = own({ records: { achievements: { [deed]: targetOf(deed) } } });
      expect(picture(onTab(window, done, ACHIEVEMENTS))).not.toBe(picture(onTab(window, own({ records: { achievements: {} } }), ACHIEVEMENTS)));
    });
  }
});
