// THE STANDING BANNER OF THE SAVE STANDS ON EVERY SCREEN THAT IS NO LIVE PLAY, NOT ON THE TITLE AND MAIN ALONE
// (the lead's row of Dec 10, 2026, 2:39 PM MT, fault 2b of the tools builder's five: "the banner stands on Title
// and Main only").
//
// EXPECTED TO FAIL UNTIL THE FORK OF 2B IS RULED (Dec 10, 2026, by the scaffold builder's ask of 3:30 PM MT and the
// tools builder's yes of 3:47 PM MT): each of the five tests of this file is `it.fails` in the four windows, and its
// five places stand in the kept list tests/tools/skips.list.ts. The fault stands as written under this line; the
// cure that follows the lead's ruling turns `it.fails` back to `it` and takes the five rows out in the same commit.
// A test of these that passes is red: that is the sign the cure has come.
// THE FORK IS RULED (the lead's sb34 of Dec 10, 2026, 7:11 PM MT) AND THE CURE COMES IN TWO HALVES. The core's
// half (the scaffold builder's, `Core.banner` of src/app/core.ts: which notice stands on the screen showing, and
// its offers taken on every ground) turned ONE of the five to a plain test and took its row out, by floor reader
// 6's word of 7:25 PM and 7:45 PM MT: "Retry save does its work from each of them", which asks the press and the
// store and no word composed. The other four ask the words and the offers composed, which is the shell's half
// (src/ui, the screens app builder's): they stay `it.fails` with their four rows until it lays the banner.
// THE SHELL'S HALF, FIRST PART (the scaffold builder's, on the screens app builder's lend of Dec 10, 2026, 10:59 PM
// MT and the lead's sb41 of 11:04 PM MT; src/ui/save-banner.ts): the banner is laid over the Pause in the four
// windows, so the TWO tests of the Pause are plain tests and their two rows are out, by the rows' own word ("the
// cure that follows it turns the test and takes this row out"). The two that ask every screen Main opens stay
// `it.fails` in the four windows with their two rows: the World map, the Store, the Upgrades and the Settings
// take no banner yet (MEASURED on that head; named to the lead, not forced).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. The storage refuses. On Main the banner says "Progress cannot be
// saved" with Retry save and Export code. The player opens the Store, the Upgrades, the World map or the
// Settings: no word of it stands there, and gold spent there is spent in memory alone. A ride is paused: Pause
// says nothing of it either. The same on a page beside the one that writes: its notice and Take over are on
// Main and gone on the screen opened from it.
//
// THE PLAN. game-plan/GAME-PLAN-systems.md l.576, the row `Progress cannot be saved`: "A banner that stays while
// storage fails", offers "Retry save, export", stands on "Any screen, but it is not drawn over live play (LR408;
// exact rules H7)"; l.577, `Open in another tab`: "Read-only notice", "Take over". game-plan/LEAD-RULINGS.md
// l.447 (BN): "It stands at the top of the design box, across its width: directly under the header bar where the
// view has one, over the sky on the Title and on Main"; "it stays while the condition holds ... and goes when a
// save succeeds or the tab is taken over"; "Over a prompt it stands outside the prompt (LR365). It is not drawn
// over live play". game-plan/GAME-PLAN-exact-rules.md l.131 (H7), l.129 (H6).
//
// WHAT THE HEAD DOES (READ in src/app/trouble.ts of 0d591608: `GROUND_OF` names `title` and `main_menu` alone;
// MEASURED by this file on that head): of the screens Main opens, none but the Title says the trouble; Pause
// does not.
//
// EVERY CLAUSE ASKS WHAT A PLAYER MEETS: the trouble's words among the words composed, its offers among the
// controls that take a press, and what Retry save does to the store from there. No moment and no screen is
// named: the screens are the ones Main's own live controls open, found by pressing them, so a screen added to
// Main is asked with the rest. A clause lists every screen that fails, so its red says which.
// A RIDE THAT LOSES THE PROFILE TO ANOTHER PAGE stands on Pause (the save's listener, kept): Pause says the
// notice and offers Take over (the half of fault 1b that is the banner's: "no notice on Pause").
// NOT ASKED HERE: the screens two presses from Main (the Land view, the Loadout, the Outfitter, a Codex view), a
// prompt, a result; where on the screen the banner lies and what it moves down (BN; a clause for whoever lays
// it); the Settings' Save group (tests/app/settings-save-moments.test.ts).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_DEED } from '../../src/app/trouble';
import { OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until, within } from './save/web';
import type { Page } from './save/web';

/** The limit of a test of this file: each rides the real loop once, to make a profile that has a Main menu. */
const TEST_MS = RIDES_LOOP_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const TO_MAIN = 'run.result.main_menu';
const PAUSE = 'pause';
const MAIN = 'main_menu';
/** The offer of a trouble's banner that asks a deed of the save, as the notices' own reducer answers it. */
function offerOf(trouble: Trouble, deed: string): string {
  return OFFERS[trouble].filter((id) => {
    const step = pressNotice({ trouble, ground: 'main' }, id) ?? pressNotice({ trouble, ground: 'title' }, id);
    return step !== null && step.kind === 'deed' && step.deed.type === deed;
  })[0]!;
}
const RETRY = offerOf('storage', NOTICE_DEED.retry);
const EXPORT_CODE = offerOf('storage', NOTICE_DEED.exportCode);
const TAKE_OVER = offerOf('other_tab', NOTICE_DEED.takeOver);

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** Everything asked of the store so far has been answered (tests/app/trouble.test.ts). */
const settled = (page: Page): Promise<unknown> => page.saves.retry();

interface At { core: Core; a: Page; door: ReturnType<typeof faultyDoor>; store: ReturnType<typeof lastingStore>; web: ReturnType<typeof browser> }
/** A profile that has ridden once and stands on Main, on a page that saves. */
async function onMain(window: string): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
  expect(core.act(RIDE)).not.toBe('none');
  while (core.screen().id !== 'hud') core.step();
  toDefeat(core);
  expect(core.act(TO_MAIN)).toBe('screen');
  await settled(a);
  expect(core.screen().id).toBe(MAIN);
  expect(a.saves.status()).toBe('saved');
  return { core, a, door, store, web };
}
/** The storage refuses from now on, and a change of the account is held in the page alone. */
async function refuse(at: At): Promise<void> {
  at.door.failWrites = true;
  expect((await at.a.saves.changeAccount((draft) => { draft.gold += 1; })).saved).toBe(false);
  expect(at.a.saves.status()).toBe('cannotSave');
}
/** Another page takes the profile: this one reads only. */
async function taken(at: At): Promise<Page> {
  const b = await openPage(at.store.door(), at.web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(at.a.saves.status()).toBe('elsewhere');
  return b;
}
/** The screens Main's live controls open under a trouble made by `make`: each on a page of its own, with the press that opened it. */
async function opened(window: string, make: (at: At) => Promise<unknown>): Promise<{ by: string; at: At }[]> {
  const first = await onMain(window);
  await make(first);
  const out: { by: string; at: At }[] = [];
  for (const by of live(first.core)) {
    const at = await onMain(window);
    await make(at);
    if (at.core.act(by) !== 'screen' || at.core.screen().id === MAIN) continue;
    out.push({ by, at });
  }
  return out;
}

describe('a page whose storage refuses: the banner stands on every screen that is no live play (GAME-PLAN-systems.md l.576; LEAD-RULINGS.md l.447, BN)', () => {
  for (const window of WINDOWS) {
    it.fails(`${window}: on Main "${words(SAYS.storage!)}" stands with its two offers (kept), and on every screen Main opens`, async () => {
      const on = await onMain(window);
      await refuse(on);
      expect(texts(on.core)).toContain(words(SAYS.storage!));
      expect(live(on.core)).toEqual(expect.arrayContaining([RETRY, EXPORT_CODE]));
      const screens = await opened(window, refuse);
      expect(screens.length, 'Main opens other screens').toBeGreaterThan(0);
      const silent = screens.filter(({ at }) => !texts(at.core).includes(words(SAYS.storage!)) || ![RETRY, EXPORT_CODE].every((id) => live(at.core).includes(id)));
      expect(silent.map(({ by, at }) => `${at.core.screen().id} (by ${by})`), `screens with no banner, of ${screens.map(({ at }) => at.core.screen().id).join(', ')}`).toEqual([]);
    }, TEST_MS);

    it(`${window}: Retry save does its work from each of them: once the storage takes writes the store holds what the page held, and the banner goes with no press`, async () => {
      const screens = await opened(window, refuse);
      const failed: string[] = [];
      for (const { by, at } of screens) {
        const held = at.a.saves.account().gold;
        at.door.failWrites = false;
        const answer = at.core.act(RETRY);
        await settled(at.a);
        const after = await openPage(at.store.door(), at.web.tab());
        if (answer === 'none' || at.a.saves.status() !== 'saved' || after.saves.account().gold !== held || texts(at.core).includes(words(SAYS.storage!))) failed.push(`${at.core.screen().id} (by ${by}): the press answered '${answer}', the save stands '${at.a.saves.status()}'`);
      }
      expect(failed).toEqual([]);
    }, TEST_MS);

    it(`${window}: a ride paused under it: Pause is no live play, and says it with its two offers`, async () => {
      // A first ride under the banner (H7: "keep playing in memory").
      const store = lastingStore();
      const web = browser();
      const door = faultyDoor(store.door());
      const a = await openPage(door, web.tab());
      const at: At = { core: createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField }), a, door, store, web };
      await refuse(at);
      expect(at.core.act(RIDE)).not.toBe('none');
      let steps = 0;
      while (at.core.screen().id !== 'hud' && steps < at.core.data.stepHz * at.core.data.stepHz) { at.core.step(); steps += 1; }
      expect(at.core.screen().id).toBe('hud');
      expect(texts(at.core), 'BN: "It is not drawn over live play"').not.toContain(words(SAYS.storage!));
      expect(at.core.act(PAUSE)).toBe('input');
      at.core.step();
      expect(at.core.screen().id).toBe(PAUSE);
      expect(texts(at.core)).toContain(words(SAYS.storage!));
      expect(live(at.core)).toEqual(expect.arrayContaining([RETRY, EXPORT_CODE]));
    }, TEST_MS);
  }
});

describe('a page that reads only: the notice stands on every screen that is no live play (GAME-PLAN-systems.md l.577; exact rules H6)', () => {
  for (const window of WINDOWS) {
    it.fails(`${window}: on Main "${words(SAYS.other_tab!)}" stands with "${words(TAKE_OVER)}" (kept), and on every screen Main opens there`, async () => {
      const on = await onMain(window);
      await taken(on);
      expect(texts(on.core)).toContain(words(SAYS.other_tab!));
      expect(live(on.core)).toContain(TAKE_OVER);
      const screens = await opened(window, taken);
      expect(screens.length, 'Main opens other screens on a page that reads only (H6: "can view the last saved menu and settings read-only")').toBeGreaterThan(0);
      const silent = screens.filter(({ at }) => !texts(at.core).includes(words(SAYS.other_tab!)) || !live(at.core).includes(TAKE_OVER));
      expect(silent.map(({ by, at }) => `${at.core.screen().id} (by ${by})`), `screens with no notice, of ${screens.map(({ at }) => at.core.screen().id).join(', ')}`).toEqual([]);
    }, TEST_MS);

    it(`${window}: a ride that loses the profile stands on Pause, which says it and offers "${words(TAKE_OVER)}"; pressed there, this page writes again and the notice goes`, async () => {
      const store = lastingStore();
      const web = browser();
      const a = await openPage(store.door(), web.tab());
      const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
      expect(core.act(RIDE)).not.toBe('none');
      while (core.screen().id !== 'hud') core.step();
      core.step();
      const b = await openPage(store.door(), web.tab());
      expect((await within(b.saves.takeOver())).status).toBe('saved');
      core.step();
      expect(core.screen().id).toBe(PAUSE);
      expect(texts(core)).toContain(words(SAYS.other_tab!));
      expect(live(core)).toContain(TAKE_OVER);
      expect(core.act(TAKE_OVER), 'the press is taken').not.toBe('none');
      await until(() => a.saves.status() === 'saved', 'the Take over answered');
      expect(b.saves.status()).toBe('elsewhere');
      core.step();
      expect(texts(core)).not.toContain(words(SAYS.other_tab!));
      expect(live(core)).not.toContain(TAKE_OVER);
    }, TEST_MS);
  }
});
