// OWED O2517, THE PARTS OF THE BROWSER AT A LAUNCH: a browser a player has can give its locks at one launch
// and none at a later one on the same store. This file holds what the page's own choice is at each such launch
// (src/app/save/claim.ts, `pageTabs`, as src/app/main.ts asks it) and what the player's profile is across them.
//
// THE REACH, READ and not measured on a player's machine (the pages are named in work/reports/
// scaffold_builder.md, the entry of Dec 10, 2026 on this row): WebKit's own notes say Lockdown Mode switches
// the Web Locks API off, and a player switches Lockdown Mode on or off, or excludes a site from it, between
// two launches; the store of the site (localStorage) is the same store before and after. No note read names
// the line between pages (BroadcastChannel) as switched off by it; a browser without it is held here all the
// same, since `pageTabs` asks for both.
//
// HELD HERE:
// 1. `pageTabs` gives a claim and a line where the browser gives its locks and its channel; where the browser
//    gives no locks, no channel or no navigator, it gives none, and throws nothing.
// 2. THE THREE LAUNCHES ON ONE STORE, the save made as src/app/main.ts makes it (`tabs` handed where
//    `pageTabs` gives them, left out where it gives none): a launch with locks saves a wallet and leaves a ride;
//    the launch after it, with no locks, shows that wallet and that ride and saves a new wallet; the launch
//    after that, with locks again, shows the wallet the launch with no locks saved, and the ride. (The save's
//    half alone is held in tests/app/save/hiding.test.ts, the cure of row O1110, addendum 021 rule 1 with
//    addendum 015 rule 11; this file comes to it through the page's own choice.)
// The wallets are counts of this test; no number of the game is typed.
import '../../ui/fit/limit-loop';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createSaves, pageTabs } from '../../../src/app/save/index';
import type { SaveDoor, Saves } from '../../../src/app/save/index';
import { hashState } from '../../../src/sim/index';
import { ownCopies } from './kit';
import { CLAIM, LONG, browser, openPage, rules } from './web';

/** A browser's locks that answer and hold nothing: enough for `pageTabs` to take them (no claim is asked of them here). */
const LOCKS = { request: (): Promise<undefined> => Promise.resolve(undefined), query: (): Promise<{ held: never[]; pending: never[] }> => Promise.resolve({ held: [], pending: [] }) };
/** The channel of the machine this test runs on, kept before any launch here takes it away. */
const CHANNEL = globalThis.BroadcastChannel;

/** The browser of a launch: with its locks or without, with its channel or without. */
function launch(parts: { locks: boolean; channel: boolean; navigator?: boolean }): void {
  if (parts.navigator === false) vi.stubGlobal('navigator', undefined);
  else vi.stubGlobal('navigator', parts.locks ? { locks: LOCKS } : {});
  vi.stubGlobal('BroadcastChannel', parts.channel ? CHANNEL : undefined);
}
afterEach(() => { vi.unstubAllGlobals(); });

/** The save of a page as src/app/main.ts makes it: the claim and the line where the browser gave them, none where it did not. */
async function pageSave(door: SaveDoor): Promise<{ saves: Saves; shared: boolean }> {
  const tabs = pageTabs(CLAIM);
  const saves = createSaves({ door, rules, ...(tabs === null ? {} : { tabs }) });
  await saves.open();
  return { saves, shared: tabs !== null };
}
const rideOf = (saves: Saves): string | null => {
  const run = saves.run();
  return run.kind === 'ready' ? hashState(run.state) : null;
};

describe('O2517: the page\'s choice by the parts the browser gives at a launch (`pageTabs`)', () => {
  it('locks and a channel: a claim and a line, and `close` lets them go', () => {
    launch({ locks: true, channel: true });
    const tabs = pageTabs(CLAIM);
    expect(tabs).not.toBeNull();
    expect(typeof tabs!.claim.release).toBe('function');
    expect(typeof tabs!.line.say).toBe('function');
    tabs!.close();
  });

  for (const [what, parts] of [
    ['no locks (the channel given)', { locks: false, channel: true }],
    ['no channel (the locks given)', { locks: true, channel: false }],
    ['neither', { locks: false, channel: false }],
    ['no navigator at all', { locks: false, channel: true, navigator: false }],
  ] as const) {
    it(`${what}: none, and nothing is thrown`, () => {
      launch(parts);
      expect(pageTabs(CLAIM)).toBeNull();
    });
  }
});

describe('O2517: three launches on one store, the locks given, then not, then given again', () => {
  /** Two wallets of this test: what the first launch saves, and what the launch with no locks saves after it. */
  const [FIRST, SECOND] = [2, 9];

  it('the launch with no locks shows the wallet and the ride the launch before left and saves; the launch after it, with locks again, shows what it saved', async () => {
    const store = ownCopies();
    const web = browser();
    // LAUNCH 1, the locks and the line given (the stand-in of one browser, tests/app/save/web.ts).
    const first = await openPage(store.page().door, web.tab());
    expect(first.saves.status()).toBe('saved');
    expect((await first.saves.changeAccount((draft) => { draft.gold = FIRST; })).saved).toBe(true);
    await first.begin();
    first.sim!.step([{ type: 'background' }]);
    expect((await first.saves.checkpoint(first.sim!.saved(), 'pick')).saved).toBe(true);
    const left = hashState(first.sim!.saved());
    first.tab.end();

    // LAUNCH 2, the same store, the browser gives no locks: the page's own choice is one writer.
    launch({ locks: false, channel: true });
    const second = await pageSave(store.page().door);
    expect(second.shared, 'no claim between pages at this launch').toBe(false);
    expect(second.saves.status()).toBe('saved');
    expect(second.saves.local()).toBe('loaded');
    expect(second.saves.account().gold, 'the wallet of the launch before').toBe(FIRST);
    expect(rideOf(second.saves), 'the ride of the launch before').toBe(left);
    expect((await second.saves.changeAccount((draft) => { draft.gold = SECOND; })).saved).toBe(true);
    vi.unstubAllGlobals();

    // LAUNCH 3, the same store, the locks and the line given again.
    const third = await openPage(store.page().door, web.tab());
    expect(third.saves.status()).toBe('saved');
    expect(third.saves.local()).toBe('loaded');
    expect(third.saves.account().gold, 'the wallet the launch with no locks saved').toBe(SECOND);
    expect(rideOf(third.saves), 'the ride, still offered').toBe(left);
  }, LONG);
});
