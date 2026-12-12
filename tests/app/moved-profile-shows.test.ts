// A RETRY THAT FINDS THE STORED PROFILE CHANGED: WHOSE SETTINGS THE PAGE SHOWS (game-plan/GAME-PLAN-exact-rules.md
// l.131, H7: "keep playing in memory"; "offer export of temporary progress or return to the existing saved
// profile"; l.129, H6: a page that reads only "can view the last saved menu and settings").
//
// TURNED BY THE LEAD'S RULING sb47 of Dec 11, 2026, 1:06 AM MT (the keeper's rows O2851 with O2978): "The page
// is NOT stood aside as a second tab: no other tab need be alive ... It stays a page that cannot save and keeps
// what it holds in memory"; the return is "the store read again, this pages temporary progress dropped".
// Until that ruling the first clause here held the ruling of fault 3a (Dec 10, 2026, 2:39 PM MT): the page
// showed the stored profile's settings from the Retry on, as a page that reads only. Now: no other page holds
// the profile, so the page shows what it held until the return is pressed, and the stored profile's after it.
// The second clause (another page still holds the profile: H6, as built) is as it was.
//
// tests/app/changed-while-blocked.test.ts (floor reader 6's) and tests/app/changed-notice-tab-closed.test.ts
// (floor reader 10's) hold what the screen says and offers, and the wallet; tests/app/save/tabs.test.ts holds
// the save's half. This file holds the one thing between them that none asks: the SETTINGS the page shows.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. After Load saved the page shows the stored wallet, while its
// Settings still show a switch as this page had set it and the store never held; or, before it, a switch the
// player set on this page turns back by itself at a Retry save, with nothing said.
// No number of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_DEED } from '../../src/app/trouble';
import { settingRules } from '../../src/app/save/index';
import { CHANGED_OFFERS, OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { composed, quietField, SEED, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until } from './save/web';

/** The storage banner's Retry save, as the notices' own reducer answers it on the Title. */
const RETRY = OFFERS.storage.filter((id) => {
  const step = pressNotice({ trouble: 'storage', ground: 'title' }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.retry;
})[0]!;
/** The other tab's Take over, as the notices' own reducer answers it. */
const TAKE_OVER = OFFERS.other_tab.filter((id) => {
  const step = pressNotice({ trouble: 'other_tab', ground: 'title' }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.takeOver;
})[0]!;
/** The return to the saved profile, the storage banner's in its changed state, as the notices' own reducer answers it. */
const RETURN = CHANGED_OFFERS.filter((id) => {
  const step = pressNotice({ trouble: 'storage', ground: 'title', changed: true }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.loadSaved;
})[0]!;
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** A switch of the account, the first the save's rules name. */
const SWITCH = settingRules().find((rule) => rule.portable && typeof rule.initial === 'boolean')!.name;
/** The made wallets, the test's own: stored first, stored by the other page meanwhile. */
const FIRST = 1;
const MEANWHILE = 3;

describe('a Retry that finds the stored profile changed while the page could not save (exact rules H7, l.131)', () => {
  it('no other page holds the profile: the page shows the switch it turned in memory until the return, and the stored profile\'s settings after it', async () => {
    const store = lastingStore();
    const web = browser();
    const first = await openPage(store.door(), web.tab());
    expect((await first.saves.changeAccount((draft) => { draft.gold = FIRST; })).saved).toBe(true);
    const stored = first.saves.setting(SWITCH);
    first.tab.end();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const b = await openPage(door, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    expect((await b.saves.setSetting(SWITCH, stored !== true)).saved).toBe(false);
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves: b.saves, modules: quietField });
    const held = core.store.setting(SWITCH);
    const c = await openPage(store.door(), web.tab());
    expect((await c.saves.changeAccount((draft) => { draft.gold = MEANWHILE; })).saved).toBe(true);
    c.tab.end();
    door.failWrites = false;
    expect(core.act(RETRY), 'the press is taken').toBe('screen');
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'moved' });
    // The page is as it was, in memory: the switch it turned stands, in the save and on the page.
    expect(b.saves.status()).toBe('cannotSave');
    expect(b.saves.setting(SWITCH), 'the save holds the switch as this page turned it').toBe(stored !== true);
    expect(core.store.setting(SWITCH), 'the page shows the switch as this page turned it').toBe(held);
    // The return.
    expect(live(core)).toContain(RETURN);
    expect(core.act(RETURN), 'the press is taken').toBe('screen');
    await until(() => b.saves.status() === 'saved', 'the page stands on the stored profile and saves');
    expect(b.saves.setting(SWITCH), 'the save shows the stored switch').toBe(stored);
    // What a page opened on the store now shows (it reads only, beside the page that writes).
    const reader = createCore({ window: windowOf('wide'), seed: SEED, saves: (await openPage(store.door(), web.tab())).saves, modules: quietField });
    expect(reader.store.setting(SWITCH)).not.toBe(held);
    expect(core.store.setting(SWITCH), 'the page shows the stored switch').toBe(reader.store.setting(SWITCH));
    expect(core.store.settings()).toEqual(reader.store.settings());
  });

  // MEASURED on a built page by the tools builder (Dec 10, 2026, 4:02 PM MT): with the other tab still open
  // the Retry left "Progress cannot be saved" and no Take over.
  it('the same where the page that changed the profile is still open: the page says the other tab has the profile, Take over is live, and its settings are the stored profile\'s', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const b = await openPage(door, web.tab());
    expect(b.saves.status()).toBe('cannotSave');
    const stored = b.saves.setting(SWITCH);
    expect((await b.saves.setSetting(SWITCH, stored !== true)).saved).toBe(false);
    const core = createCore({ window: windowOf('wide'), seed: SEED, saves: b.saves, modules: quietField });
    const held = core.store.setting(SWITCH);
    const c = await openPage(store.door(), web.tab());
    expect((await c.saves.changeAccount((draft) => { draft.gold = MEANWHILE; })).saved).toBe(true);
    door.failWrites = false;
    expect(live(core)).toContain(RETRY);
    expect(core.act(RETRY), 'the press is taken').toBe('screen');
    expect(await b.saves.retry()).toEqual({ saved: false, why: 'held' });
    expect(b.saves.status()).toBe('elsewhere');
    expect(live(core), 'Retry save is no offer of a page that reads only').not.toContain(RETRY);
    expect(live(core)).toContain(TAKE_OVER);
    const reader = createCore({ window: windowOf('wide'), seed: SEED, saves: (await openPage(store.door(), web.tab())).saves, modules: quietField });
    expect(reader.store.setting(SWITCH)).not.toBe(held);
    expect(core.store.settings()).toEqual(reader.store.settings());
    // The return: Take over, answered by the page that writes.
    expect(core.act(TAKE_OVER)).toBe('screen');
    await until(() => b.saves.status() === 'saved', 'the page takes the profile over');
    expect(c.saves.status()).toBe('elsewhere');
    expect(b.saves.account().gold).toBe(MEANWHILE);
  });
});
