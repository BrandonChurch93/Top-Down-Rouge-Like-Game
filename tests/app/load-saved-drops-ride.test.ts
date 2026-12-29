// LOAD SAVED PRESSED OVER A RIDE: THE RIDE IS DROPPED WITH THE REST OF WHAT THE PAGE HELD IN MEMORY ALONE
// (game-plan/GAME-PLAN-exact-rules.md l.131, H7: "keep playing in memory"; "If shared progress changed while
// blocked, do not overwrite it automatically; offer export of temporary progress or return to the existing
// saved profile"; l.129, H6: "never merge two runs". The lead's ruling sb47 of Dec 11, 2026, 1:06 AM MT, (2) and
// (3), the keeper's rows O2851 with O2978: the page "stays a page that cannot save and keeps what it holds in
// memory"; the return is "the store read again, this pages temporary progress dropped", and it "asks nothing
// first").
//
// tests/app/changed-notice-tab-closed.test.ts (floor reader 10's) holds the banner's changed state and its two
// offers on the Title. Held here is what neither it nor the ruling's words name, the scaffold builder's PICK
// (src/app/core.ts, `returned`): a ride on hand when the return is pressed is of the progress this page held in
// memory alone. Until the return it rides on as before (H7); the return drops it at the next step, for Main,
// with nothing of it settled into the stored profile and nothing written of it.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. Either the ride is frozen by a Retry save that found the profile
// changed, though no other tab is open; or, after Load saved, the ride begun on the progress that was dropped
// goes on over the stored profile and its gold is banked into a wallet it was never ridden for.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_DEED } from '../../src/app/trouble';
import { CHANGED_OFFERS, CHANGED_SAYS, OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until } from './save/web';
import type { Page } from './save/web';

/** The limit of a test of this file: each rides the real loop. */
const TEST_MS = RIDES_LOOP_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const HUD = 'hud';
const MAIN = 'main_menu';
const RESUME = 'run.pause.resume';
/** The storage banner's Retry save, and the return of its changed state, as the notices' own reducer answers them. */
const RETRY = OFFERS.storage.filter((id) => {
  const step = pressNotice({ trouble: 'storage', ground: 'main' }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.retry;
})[0]!;
const RETURN = CHANGED_OFFERS.filter((id) => {
  const step = pressNotice({ trouble: 'storage', ground: 'main', changed: true }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.loadSaved;
})[0]!;
/** The made wallets, the test's own: stored first, held in this page's memory alone, stored by the other page meanwhile. */
const FIRST = 1;
const MEMORY = 2;
const MEANWHILE = 3;

const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** The steps of one second of the ride, by the core's own data. */
const second = (core: Core): number => core.data.stepHz;

interface At { core: Core; b: Page; door: ReturnType<typeof faultyDoor>; stored(): Promise<number> }
/**
 * A page that could not save at launch rides in memory and stands on its Pause; another page had the profile
 * meanwhile, changed the wallet and is gone; the storage answers again, and Retry save was pressed on the Pause
 * and answered: the banner stands there in its changed state.
 */
async function changedOnPause(window: string, confirmLoadSaved?: () => Promise<boolean>): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const first = await openPage(store.door(), web.tab());
  expect((await first.saves.changeAccount((draft) => { draft.gold = FIRST; })).saved).toBe(true);
  first.tab.end();
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const b = await openPage(door, web.tab());
  expect(b.saves.status()).toBe('cannotSave');
  expect((await b.saves.changeAccount((draft) => { draft.gold = MEMORY; draft.clears.LA1 = [1]; })).saved).toBe(false);
  const core = createCore({ window: windowOf(window), seed: SEED, saves: b.saves, modules: quietField,
    ...(confirmLoadSaved && { confirmLoadSaved }) });
  const c = await openPage(store.door(), web.tab());
  expect((await c.saves.changeAccount((draft) => { draft.gold = MEANWHILE; })).saved).toBe(true);
  c.tab.end();
  expect(core.act(RIDE), 'a page that cannot save rides in memory (H7)').not.toBe('none');
  while (core.screen().id !== HUD) core.step();
  for (let n = 0; n < second(core); n++) core.step();
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  door.failWrites = false;
  expect(live(core), 'the storage banner stands on the Pause with Retry save').toContain(RETRY);
  expect(core.act(RETRY), 'the press is taken').toBe('screen');
  expect(await b.saves.retry()).toEqual({ saved: false, why: 'moved' });
  expect(core.saveChanged()).toBe(true);
  /** The wallet the store holds: read by a page opened now, and gone after its read. */
  const stored = async (): Promise<number> => { const page = await openPage(store.door(), web.tab()); const gold = page.saves.account().gold; page.tab.end(); return gold; };
  return { core, b, door, stored };
}

it('guards temporary progress until a separate Load saved confirmation on phone Pause', async () => {
  let answer!: (yes: boolean) => void;
  const { core, b, door } = await changedOnPause('phoneUpright', () => new Promise(resolve => { answer = resolve; }));
  const ride = core.state();
  const read = door.read;
  let reads = 0;
  door.read = key => { reads++; return read(key); };
  expect(core.act(RETURN)).toBe('screen');
  expect(core.act(RETURN)).toBe('none');
  answer(false);
  await until(() => !core.shut(RESUME), 'Cancel released Pause');
  core.step();
  expect(reads).toBe(0);
  expect(core.state()).toBe(ride);
  expect(b.saves.account().gold).toBe(MEMORY);
  expect(live(core)).toEqual(expect.arrayContaining([...CHANGED_OFFERS, RESUME]));
  expect(core.act(RETURN)).toBe('screen');
  answer(true);
  await until(() => b.saves.status() === 'saved' && !core.shut('run.pause.settings'), 'confirmed load');
  core.step();
  expect(core.screen().id).toBe(MAIN);
  expect(core.state()).toBeNull();
  expect(b.saves.account().gold).toBe(MEANWHILE);
}, TEST_MS);

it.each(['denied read', 'busy claim', 'lost claim'])('keeps temporary clears and Export through an interrupted Load saved: %s', async fault => {
  const { core, b, door } = await changedOnPause('wide');
  const ride = core.state();
  const temporary = b.saves.exportCode();
  const read = door.read;
  const claim = b.tab.tabs.claim;
  const take = claim.take;
  let interrupted = false;
  if (fault === 'busy claim') claim.take = async () => { interrupted = true; return false; };
  door.read = async key => {
    if (!interrupted && fault === 'denied read' && key.startsWith('account.')) {
      interrupted = true;
      throw new DOMException('Read denied', 'SecurityError');
    }
    if (fault === 'lost claim' && key === 'device') {
      interrupted = true;
      claim.release();
    }
    return read(key);
  };
  expect(core.act(RETURN)).toBe('screen');
  await until(() => !core.shut(RETURN), 'interrupted load released Pause');
  core.step();
  expect(interrupted).toBe(true);
  expect(core.state()).toBe(ride);
  expect(b.saves.account().clears.LA1).toEqual([1]);
  expect(b.saves.account().gold).toBe(MEMORY);
  expect(live(core)).toEqual(expect.arrayContaining([...CHANGED_OFFERS, RESUME]));
  let exported: string | undefined;
  core.onExport = (code: string) => { exported = code; };
  expect(core.act('menu.save.export_btn')).toBe('screen');
  expect(exported).toBe(temporary);
  door.read = read;
  claim.take = take;
  expect(core.act(RETURN)).toBe('screen');
  await until(() => !core.shut(RETURN), 'second explicit load');
  core.step();
  expect(core.screen().id).toBe(MAIN);
  expect(b.saves.account().gold).toBe(MEANWHILE);
  expect(b.saves.account().clears.LA1 ?? []).toEqual([]);
}, TEST_MS);

it('keeps the paused ride when Load saved loses access, then drops it only after a successful retry', async () => {
  const { core, b, door, stored } = await changedOnPause('wide');
  const ride = core.state()!;
  // Let the real load acquire its claim and read the account before losing the ride slot.
  const read = door.read;
  let release!: () => void;
  const blocked = new Promise<void>(resolve => { release = resolve; });
  let readingProfile = false, waiting = false;
  door.read = async key => {
    if (key === 'device') readingProfile = true;
    if (readingProfile && key.startsWith('run.')) {
      waiting = true;
      await blocked;
      throw new Error('ride storage unavailable');
    }
    return read(key);
  };
  expect(core.act(RETURN)).toBe('screen');
  await until(() => waiting, 'Load saved reached the ride slot');
  for (const id of [RETURN, RESUME, 'run.pause.settings', 'run.pause.leave']) {
    expect(core.shut(id)).toBe(true);
    expect(core.act(id)).toBe('none');
  }
  core.step();
  expect(core.state()).toBe(ride);
  door.read = read;
  release();
  await until(() => !core.shut(RESUME), 'the failed load released Pause');
  core.step();
  expect(core.state()).toBe(ride);
  expect(core.screen().id).toBe(PAUSE);
  expect(b.saves.account().gold).toBe(MEMORY);
  expect(live(core)).toEqual(expect.arrayContaining([...CHANGED_OFFERS, RESUME]));
  const before = ride.clock.tick;
  expect(core.act(RESUME)).toBe('input');
  for (let n = 0; n < second(core); n++) core.step();
  expect(core.screen().id).toBe(HUD);
  expect(ride.clock.tick).toBeGreaterThan(before);
  expect(core.act(PAUSE)).toBe('input');
  core.step();
  expect(core.screen().id).toBe(PAUSE);
  expect(live(core)).toContain(RETURN);
  expect(core.act(RETURN)).toBe('screen');
  await until(() => b.saves.status() === 'saved' && !core.shut('run.pause.settings'), 'the stored profile has loaded');
  expect(core.state()).toBe(ride);
  // The new account is already live, but the old Pause is still on screen.
  const loaded = structuredClone(b.saves.account());
  const tick = ride.clock.tick;
  for (const id of [RESUME, 'run.pause.restart', 'run.pause.restart_btn']) {
    expect(live(core)).not.toContain(id);
    expect(core.act(id)).toBe('none');
  }
  core.press({ type: 'resume' });
  core.queueInputs([{ tick: ride.run.gateTick, type: 'prompt', prompt: 'restart', answer: 'confirm' }]);
  core.step();
  expect(ride.clock.tick).toBe(tick);
  expect(b.saves.account()).toEqual(loaded);
  expect(core.state()).toBeNull();
  expect(core.screen().id).toBe(MAIN);
  expect(b.saves.account().gold).toBe(MEANWHILE);
  expect(b.saves.account().receipts).toEqual({});
  expect(b.saves.hasRun()).toBe(false);
  expect(await stored()).toBe(MEANWHILE);
}, TEST_MS);

describe('the banner\'s changed state over a ride in memory (sb47; exact rules H7, l.131)', () => {
  for (const window of WINDOWS) {
    it(`${window}: until the return the ride is the page's as before: the Pause says the changed state with its two offers, RESUME is live and the ride rides on`, async () => {
      const at = await changedOnPause(window);
      expect(at.core.screen().id).toBe(PAUSE);
      expect(texts(at.core)).toContain(words(CHANGED_SAYS));
      expect(live(at.core)).toEqual(expect.arrayContaining([...CHANGED_OFFERS, RESUME]));
      expect(live(at.core)).not.toContain(RETRY);
      const tick = at.core.state()!.clock.tick;
      expect(at.core.act(RESUME)).not.toBe('none');
      for (let n = 0; n < second(at.core); n++) at.core.step();
      expect(at.core.state()!.run.pause).toBeNull();
      expect(at.core.state()!.clock.tick).toBeGreaterThan(tick);
      // Over live play no banner stands, and the state is told of none.
      expect(at.core.banner()).toBeNull();
      expect(at.core.saveChanged()).toBe(false);
      expect(at.b.saves.account().gold).toBe(MEMORY);
      expect(await at.stored()).toBe(MEANWHILE);
    }, TEST_MS);

    it(`${window}: Load saved pressed on the Pause: the first step after the read leaves for Main without settling or keeping the ride`, async () => {
      const at = await changedOnPause(window);
      expect(live(at.core)).toContain(RETURN);
      expect(at.core.act(RETURN), 'the press is taken').toBe('screen');
      await until(() => at.b.saves.status() === 'saved' && !at.core.shut('run.pause.settings'), 'the stored profile has loaded');
      at.core.step();
      expect(at.core.screen().id).toBe(MAIN);
      expect(at.core.state(), 'no ride of memory stands under the menu').toBeNull();
      expect(at.b.saves.account().gold, 'the stored wallet, with nothing of the ride in it').toBe(MEANWHILE);
      expect(at.b.saves.run().kind, 'no ride is kept of the one dropped').toBe('none');
      expect(await at.stored()).toBe(MEANWHILE);
      expect(at.core.banner()).toBeNull();
      expect(at.core.saveChanged()).toBe(false);
      expect(texts(at.core)).not.toContain(words(CHANGED_SAYS));
      expect(live(at.core)).not.toContain(RETURN);
      // The steps after it bring no ride back and bank nothing.
      for (let n = 0; n < second(at.core); n++) at.core.step();
      expect(at.core.screen().id).toBe(MAIN);
      expect(at.core.state()).toBeNull();
      expect(at.b.saves.account().gold).toBe(MEANWHILE);
    }, TEST_MS);
  }
});
