// A STORE THAT TURNS DAMAGED WHILE THE PAGE IS OPEN (the keeper's row O3130, what its cure left NOT MEASURED:
// "a damaged store on the two mid-session roads (the Take over and the return are ridden on the newer store
// alone)"; "any window but the wide"). tests/app/unread-save-other-tab.test.ts holds the two roads on a store a
// newer build wrote, in the wide window; this file rides them on a store of which no copy of the account reads
// whole, in every window.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135, H9: "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset, the export first and in focus". l.131, H7: "If shared progress changed while blocked, do not overwrite
// it automatically; offer export of temporary progress or return to stored profile". game-plan/SCREENS-menus.md
// l.550: "A save this build cannot read (too new, or broken) opens a full view before the Title".
//
// THE STORE. Another page writes its account until every copy the save keeps of it is written, and each of
// those texts is then cut in half: what a store holds whose writes were cut short. The holder's token and the
// mark of the account's name stand whole. A page alone with that store reads it `invalid`.
//
// (1) THE TAKE OVER. A page that reads only takes the profile over and finds it damaged: the view of the
//     damaged save stands in the menus' place, its three offers live, EXPORT CODE in focus, no banner; the
//     texts that do not read whole stand in the store letter for letter, under whatever name.
// (2) RETRY SAVE ON A PAGE THAT KNEW NO PROFILE. The page was launched on an empty store that took no write
//     (H7), and holds its progress in memory. Another page then leaves a profile that turned damaged. Retry
//     save finds the store answering: the profile there is another than the one the page knew (none), so
//     nothing is written over it, the banner stays and offers the return to the saved profile, and the return
//     shows the view. RED before the cure: the save told "changed" by a record that reads whole alone
//     (src/app/save/saves.ts, `movedSince`), so the Retry said saved, the banner went, and the page's next
//     write of its account lay over a damaged copy: at the next launch the store read whole, as this page's.
// (3) RETRY SAVE ON A PAGE THAT KNEW A PROFILE, the same road where the page had read a whole profile at its
//     launch: the same answers.
// (4) RETRY SAVE ON A PAGE THAT WAS LAUNCHED ON THE DAMAGED STORE and played on: the store is as that page found
//     it, so nothing changed: the Retry answers that the store holds a record that is not replaced, and the
//     banner offers no return (pick 3 of row O3100, as built). Held green before the cure and after it.
// (5) RETRY SAVE WHERE ONE COPY OF THE ACCOUNT DOES NOT READ WHOLE AND ANOTHER DOES, the store as the page read
//     it at its launch: nothing changed, and the Retry saves. Held green before the cure and after it: a torn
//     copy beside a whole record is no change of the profile.
//
// What the view says after a press on EXPORT CODE is row O3134's (tests/app/unread-save-answer.test.ts); it is
// asked here on these roads too. No number and no word of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { SaveDoor } from '../../src/app/save/index';
import { NOTICE_DEED, RECOVERY_ANSWER } from '../../src/app/trouble';
import { CHANGED_OFFERS, OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { words } from '../../src/ui/words';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, unanswered, until } from './save/web';
import type { Page, Web } from './save/web';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The gold a made wallet holds, the test's own; each write after it holds one more. */
const MADE = 3;
/** The writes after which a copy not yet written is looked for no more: a test's patience, not a number of the game. */
const WRITES = 8;
/** A banner's offer, by the deed the notices' own reducer answers it with on the Title. */
const offerOf = (trouble: 'storage' | 'other_tab', deed: string, changed = false): string => (changed ? CHANGED_OFFERS : OFFERS[trouble]).filter((id) => {
  const step = pressNotice({ trouble, ground: 'title', changed }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === deed;
})[0]!;
const RETRY = offerOf('storage', NOTICE_DEED.retry);
const TAKE_OVER = offerOf('other_tab', NOTICE_DEED.takeOver);
const RETURN = offerOf('storage', NOTICE_DEED.loadSaved, true);
const [EXPORT] = OFFERS.damaged;

const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const says = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(key));
const focus = (core: Core): string | null => new Focus().on(core.screen(), composed(core).controls);
const coreOf = (window: string, page: Page): Core => createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: quietField });

/** What a page of this build, alone with a store, reads of it at launch, and the code it can make of it. */
async function alone(kept: Map<string, string>): Promise<{ local: string; readable: string | null }> {
  const saves = createSaves({ door: memoryDoor(new Map(kept)) });
  await saves.open();
  return { local: saves.local(), readable: saves.readableExport() };
}

/**
 * The page writes its account until a write lays no text on a key not yet written by these writes: every copy
 * the save keeps of the account is then one of them. Each of those texts is cut in half. The cut texts.
 */
async function cutAccount(kept: Map<string, string>, writer: Page): Promise<string[]> {
  const written = new Set<string>();
  for (let n = 1; n <= WRITES; n++) {
    const was = new Map(kept);
    expect((await writer.saves.changeAccount((draft) => { draft.gold = MADE + n; })).saved, 'the other page saves').toBe(true);
    const now = [...kept].filter(([key, text]) => was.get(key) !== text).map(([key]) => key);
    if (now.every((key) => written.has(key))) break;
    for (const key of now) written.add(key);
  }
  expect(written.size, 'the account was written').toBeGreaterThan(0);
  const cut: string[] = [];
  for (const key of written) {
    const text = kept.get(key)!;
    cut.push(text.slice(0, Math.floor(text.length / 2)));
    kept.set(key, cut[cut.length - 1]!);
  }
  expect((await alone(kept)).local, 'a page alone with it cannot read it').toBe('invalid');
  return cut;
}
/** The page writes its account once more and the texts of that write alone are cut in half: an older copy reads whole. */
async function cutNewest(kept: Map<string, string>, writer: Page): Promise<void> {
  const was = new Map(kept);
  expect((await writer.saves.changeAccount((draft) => { draft.gold = MADE + MADE; })).saved, 'the other page saves').toBe(true);
  const now = [...kept].filter(([key, text]) => was.get(key) !== text);
  expect(now.length, 'the account was written').toBeGreaterThan(0);
  for (const [key, text] of now) kept.set(key, text.slice(0, Math.floor(text.length / 2)));
  expect((await alone(kept)).local, 'a page alone with it reads the copy before').toBe('loaded');
}
/** Every cut text stands in the store, letter for letter. */
const stands = (kept: Map<string, string>, cut: readonly string[]): boolean => cut.every((text) => [...kept.values()].includes(text));

/** The view of the damaged save stands, as at a launch (SCREENS-menus l.550; exact rules l.135, H9), and answers its Export. */
async function onTheView(core: Core, page: Page, kept: Map<string, string>, cut: readonly string[]): Promise<void> {
  expect(page.saves.local(), 'the page read the store and cannot read it').toBe('invalid');
  expect(live(core), 'the three offers are live').toEqual(expect.arrayContaining([...OFFERS.damaged]));
  expect(core.banner(), 'no banner on the view').toBeNull();
  expect(says(core, SAYS.damaged!), 'the view says its sentence').toBe(true);
  expect(focus(core), 'the export first and in focus').toBe(EXPORT);
  // The press on EXPORT CODE: what can be read is handed, and where nothing reads the view says so (row O3134).
  const readable = page.saves.readableExport();
  const got: string[] = [];
  core.onExport = (code) => { got.push(code); };
  expect(core.act(EXPORT!), 'the press is taken').toBe('screen');
  expect(got).toEqual(readable === null ? [] : [readable]);
  if (readable === null) expect(says(core, RECOVERY_ANSWER.none), 'the view says nothing of the save reads').toBe(true);
  expect(stands(kept, cut), 'the texts that do not read whole stand, letter for letter').toBe(true);
  expect((await alone(kept)).local, 'and the next launch cannot read the store either').toBe('invalid');
}

/** A page launched on a store that takes no write, and the door that can be opened again. */
async function blocked(store: { door(): SaveDoor }, web: Web) {
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const page = await openPage(door, web.tab());
  expect(page.saves.status(), 'the page cannot save').toBe('cannotSave');
  return { door, page };
}

describe('row O3130: a store that turns damaged while the page is open (exact rules l.135, H9; l.131, H7)', () => {
  for (const window of WINDOWS) {
    it(`${window}: a Take over that finds the profile damaged: the view stands, and the damaged texts stand`, async () => {
      const store = lastingStore();
      const web = browser();
      const page = await openPage(store.door(), web.tab());
      const core = coreOf(window, page);
      const other = await openPage(store.door(), web.tab());
      await other.saves.takeOver();
      expect((await other.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
      await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
      const cut = await cutAccount(store.kept, other);
      expect(live(core)).toContain(TAKE_OVER);
      expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
      await until(() => page.saves.status() === 'saved', 'the page takes the profile over');
      expect(await unanswered(web, page.saves.retry()), 'the store is not this page\'s to write').toEqual({ saved: false, why: 'held' });
      await onTheView(core, page, store.kept, cut);
    });

    it(`${window}: Retry save on a page that knew no profile, the store since damaged: nothing is written over it, and the return shows the view`, async () => {
      const store = lastingStore();
      const web = browser();
      const { door, page } = await blocked(store, web);
      const core = coreOf(window, page);
      const other = await openPage(store.door(), web.tab());
      expect((await other.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
      const cut = await cutAccount(store.kept, other);
      other.tab.end();
      door.failWrites = false;
      expect(live(core)).toContain(RETRY);
      expect(core.act(RETRY), 'the press is taken').toBe('screen');
      expect(await page.saves.retry(), 'the stored profile is another than the page knew').toEqual({ saved: false, why: 'moved' });
      expect(core.banner(), 'the banner stays').toBe('storage');
      // What the page holds is not laid over the damaged profile, by the Retry or by a write after it.
      expect((await page.saves.changeAccount((draft) => { draft.gold = MADE; })).saved, 'a write of the page').toBe(false);
      expect(stands(store.kept, cut), 'the texts that do not read whole stand, letter for letter').toBe(true);
      expect((await alone(store.kept)).local, 'the next launch cannot read the store').toBe('invalid');
      expect(live(core), 'the return to the saved profile is offered').toContain(RETURN);
      expect(core.act(RETURN), 'the press is taken').toBe('screen');
      await until(() => page.saves.local() === 'invalid', 'the page stands on the stored profile');
      await page.saves.retry();
      await onTheView(core, page, store.kept, cut);
    });

    it(`${window}: Retry save on a page launched on the damaged store, which played on: the store is as the page knew it, and the banner offers no return`, async () => {
      const store = lastingStore();
      const web = browser();
      const first = await openPage(store.door(), web.tab());
      expect((await first.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
      const cut = await cutAccount(store.kept, first);
      first.tab.end();
      const { door, page } = await blocked(store, web);
      expect(page.saves.local(), 'the page could not read the profile').toBe('invalid');
      const core = coreOf(window, page);
      const [, play] = OFFERS.damaged;
      expect(core.act(play!), 'playing on').toBe('screen');
      door.failWrites = false;
      expect(live(core)).toContain(RETRY);
      expect(core.act(RETRY), 'the press is taken').toBe('screen');
      expect(await page.saves.retry(), 'the store holds a record that is not replaced').toEqual({ saved: false, why: 'held' });
      expect(core.banner(), 'the banner stays').toBe('storage');
      expect(live(core), 'and offers no return: the stored profile is the one this page found').not.toContain(RETURN);
      expect(live(core)).toContain(RETRY);
      expect(stands(store.kept, cut), 'the texts that do not read whole stand, letter for letter').toBe(true);
      expect((await alone(store.kept)).local, 'the next launch cannot read the store').toBe('invalid');
    });

    it(`${window}: Retry save where one copy of the account does not read whole and another does, the store as the page read it: nothing changed, and it saves`, async () => {
      const store = lastingStore();
      const web = browser();
      const first = await openPage(store.door(), web.tab());
      expect((await first.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
      await cutNewest(store.kept, first);
      first.tab.end();
      const { door, page } = await blocked(store, web);
      expect(page.saves.local(), 'the page read the copy that reads whole').toBe('loaded');
      const core = coreOf(window, page);
      door.failWrites = false;
      expect(live(core)).toContain(RETRY);
      expect(core.act(RETRY), 'the press is taken').toBe('screen');
      expect(await page.saves.retry(), 'the store is as the page knew it').toEqual({ saved: true });
      expect(core.banner(), 'the banner is gone').toBeNull();
      expect((await alone(store.kept)).local, 'the next launch reads the profile').toBe('loaded');
    });

    it(`${window}: Retry save on a page that knew a whole profile, the store since damaged: the same`, async () => {
      const store = lastingStore();
      const web = browser();
      const first = await openPage(store.door(), web.tab());
      expect((await first.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
      first.tab.end();
      const { door, page } = await blocked(store, web);
      expect(page.saves.local(), 'the page read the profile').toBe('loaded');
      const core = coreOf(window, page);
      const other = await openPage(store.door(), web.tab());
      const cut = await cutAccount(store.kept, other);
      other.tab.end();
      door.failWrites = false;
      expect(live(core)).toContain(RETRY);
      expect(core.act(RETRY), 'the press is taken').toBe('screen');
      expect(await page.saves.retry(), 'the stored profile is another than the page knew').toEqual({ saved: false, why: 'moved' });
      expect(core.banner(), 'the banner stays').toBe('storage');
      expect((await page.saves.changeAccount((draft) => { draft.gold = MADE; })).saved, 'a write of the page').toBe(false);
      expect(stands(store.kept, cut), 'the texts that do not read whole stand, letter for letter').toBe(true);
      expect(live(core), 'the return to the saved profile is offered').toContain(RETURN);
      expect(core.act(RETURN), 'the press is taken').toBe('screen');
      await until(() => page.saves.local() === 'invalid', 'the page stands on the stored profile');
      await page.saves.retry();
      await onTheView(core, page, store.kept, cut);
    });
  }
});
