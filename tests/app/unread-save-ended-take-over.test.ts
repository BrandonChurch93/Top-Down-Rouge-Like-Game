// A STORE FOUND UNREAD BY A TAKE OVER WHILE AN ENDED RIDE'S RESULTS STAND (the keeper's row O3321, under O3130
// and O3100; ruled a fault by the lead, sb78 of Dec 12, 2026). FAILING WHEN WRITTEN: the cure is the app's.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135, H9: "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset, the export first and in focus". tests/app/unread-save-other-tab.test.ts holds its measure for a Take
// over on the menus: "one of the export offers hands what can be read".
//
// THE ROAD. A page that saves rides to the end of its ride: a lord's Victory, or a Defeat. Another page takes
// the profile and writes it; the first page stands aside on its results and the player presses TAKE OVER. The
// store is now one the page cannot read, in one of two ways:
//   a NEWER store: the first page is of a build one account version older, and the store reads to it as a
//     newer build's. What can be read of it is a code;
//   a DAMAGED store: both pages are of this build, and every copy the save keeps of the account was cut in
//     half after the other page's writes (tests/app/unread-save-turned-damaged.test.ts, `cutAccount`). Nothing
//     of it reads.
// tests/app/unread-save-turned-rest.test.ts holds what follows a newer store once a Victory is LEFT by a press.
// Held here: the player presses nothing that leaves the results.
//
// THE CLAUSES, in every window of config/showcase.json, for each of the two ends and each of the two stores:
//   FAILING WHEN WRITTEN (two a window, an end and a store):
//     a second on, on the results, with no press;
//     a second on, on the Upgrades opened from the results.
//   Asked of each: where a code of the store can be read, one of the two export offers the notices know hands
//   it; where nothing reads, H9's two other ways on (playing in memory, the explicit reset) are offered, by the
//   names the notices' binder gives them.
//   CONTROLS, green when written and green with the cure (one an end and a store, in the first window alone):
//   neither the Take over nor a second of steps writes the store, the save keeps what can be read as it was,
//   and once the results are LEFT (by their way to the Main menu where they stand yet, by the page itself where
//   it has left them) the view of the unread save stands with its three offers live and its export hands what
//   can be read, or nothing where nothing reads.
//
// AS BUILT (src/app/core.ts): the view of the unread save waits for the ride to be left (`viewSettled`), a ride
// under way is left when the profile is this page's again (`cutOff`), and after LOAD SAVED every ride on hand
// is (`returned`). An ENDED ride after a Take over is left by none of these: its results stand for good.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. After the end of the ride and TAKE OVER the results stay, under
// "Progress cannot be saved" with RETRY SAVE and EXPORT CODE. The code that EXPORT CODE copies is of the page's
// own memory, not of the store. Of a newer store, the progress it holds is copied by nothing; of a damaged
// one, nothing says that it is damaged, Retry save saves nothing and no reset is offered. On the Upgrades
// opened from the results no export is offered at all. So it stays for as long as the player stays there.
//
// The form of the cure is not held: the file asks what is offered once a second of the page's steps has gone
// by, wherever the page then stands. It does not ask it of the frame before the first step. No number and no
// word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { NOTICE_DEED } from '../../src/app/trouble';
import { firstRideStart } from '../../src/sim/index';
import { WON, landOfMount } from '../../src/ui/binders/mount_won';
import { screens as RESULT_SCREENS } from '../../src/ui/binders/results';
import { OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { LANDS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, toDefeat, WINDOW_NAMES, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage, rules, unanswered, until } from './save/web';
import type { Page, Web } from './save/web';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The rules of a build one account version under this one: the store this build writes is a newer one to it. */
const OLDER = { ...rules, accountVersion: rules.accountVersion - 1 };
/** The two stores a page cannot read, by the notices' names; the build of the page that finds each, and how its save reads it. */
const UNREAD = ['newer', 'damaged'] as const;
type Unread = (typeof UNREAD)[number];
const BUILD = { newer: OLDER, damaged: rules } as const;
const READS = { newer: 'newer', damaged: 'invalid' } as const;
/** The gold a made wallet holds, the test's own; each write after it holds one more. */
const MADE = 3;
/** The writes after which a copy not yet written is looked for no more: a test's patience, not a number of the game. */
const WRITES = 8;
/** The Title's RIDE, and the results' ways to the Upgrades and to the Main menu, by their names. */
const RIDE = 'menu.title.ride';
const UPGRADES = 'run.result.upgrades';
const MAIN = 'run.result.main_menu';
/** The two ends of a ride, by the results' binder. */
const [VICTORY, DEFEAT] = RESULT_SCREENS;
/** A banner's offer, by the deed the notices' own reducer answers it with on the Title. */
const offerOf = (trouble: 'storage' | 'other_tab', deed: string): string => OFFERS[trouble].filter((id) => {
  const step = pressNotice({ trouble, ground: 'title', changed: false }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === deed;
})[0]!;
const TAKE_OVER = offerOf('other_tab', NOTICE_DEED.takeOver);
/** The two export offers the notices know: the view's own, and the storage banner's. */
const EXPORTS = [OFFERS.newer[0]!, offerOf('storage', NOTICE_DEED.exportCode)];

const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const same = (a: Map<string, string>, b: Map<string, string>): boolean => JSON.stringify([...a]) === JSON.stringify([...b]);
/** Every code the page hands when each export offer that is live is pressed. */
function handed(core: Core): string[] {
  const got: string[] = [];
  core.onExport = (code) => { got.push(code); };
  for (const id of EXPORTS) if (live(core).includes(id)) core.act(id);
  return got;
}
/** What a page of the finding page's build, alone with a store, can read of it: the code its own save makes at launch. */
async function readableOf(kept: Map<string, string>, unread: Unread): Promise<string | null> {
  const alone = createSaves({ door: memoryDoor(new Map(kept)), rules: BUILD[unread] });
  await alone.open();
  expect(alone.local(), 'a page alone with the store cannot read it').toBe(READS[unread]);
  return alone.readableExport();
}
/**
 * The page writes its account until a write lays no text on a key not yet written by these writes: every copy
 * the save keeps of the account is then written. Each of those texts is cut in half.
 */
async function cutAccount(kept: Map<string, string>, writer: Page): Promise<void> {
  const written = new Set<string>();
  for (let n = 1; n <= WRITES; n++) {
    const was = new Map(kept);
    expect((await writer.saves.changeAccount((draft) => { draft.gold = MADE + n; })).saved, 'the other page saves').toBe(true);
    const now = [...kept].filter(([key, text]) => was.get(key) !== text).map(([key]) => key);
    expect(now.length, 'the account was written').toBeGreaterThan(0);
    if (now.every((key) => written.has(key))) break;
    for (const key of now) written.add(key);
  }
  for (const key of written) { const text = kept.get(key)!; kept.set(key, text.slice(0, Math.floor(text.length / 2))); }
}

/** The first ride of the page on a quiet field, to a Clear with a lord's victory laid (tests/app/mount-road.test.ts, `wonPage`). */
async function rideToVictory(core: Core, saves: Saves): Promise<void> {
  expect(core.act(RIDE)).not.toBe('none');
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  // The mount the ride's land gives where it gives one, else the first a lord gives; the land after the ride's.
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  // The ride's level stands for the lord's: the land's other levels are laid as cleared, so that this Clear completes the land.
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  const level = core.data.level(firstRideStart().level);
  const limit = level.lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
  expect(core.screen().id, 'the ride ends in a Victory').toBe(VICTORY);
  await saves.retry();
}

/** The first ride of the page to its Defeat (tests/app/helpers.ts, `toDefeat`). */
async function rideToDefeat(core: Core, saves: Saves): Promise<void> {
  expect(core.act(RIDE)).not.toBe('none');
  toDefeat(core);
  expect(core.screen().id, 'the ride ends in a Defeat').toBe(DEFEAT);
  await saves.retry();
}
const ENDS = [[VICTORY, rideToVictory], [DEFEAT, rideToDefeat]] as const;

type At = { store: ReturnType<typeof lastingStore>; web: Web; saves: Saves; core: Core; readable: string | null; before: Map<string, string> };
/**
 * A page that saves stands on the results of its ended ride; another page of this build takes the profile and
 * writes its own (over a reset where the first page is of the older build: that build's store is one this build
 * cannot read, and it writes none over it otherwise: H9), and its account is then cut where the store is to be a
 * damaged one; the first page takes the profile back from its results and finds a store it cannot read.
 */
async function tookOver(window: string, end: (typeof ENDS)[number], unread: Unread): Promise<At> {
  const [results, ride] = end;
  const store = lastingStore();
  const web = browser();
  const page = await openPage(store.door(), web.tab(), BUILD[unread]);
  const core = createCore({ window: windowOf(window), seed: SEED, saves: page.saves, modules: quietField });
  await ride(core, page.saves);
  const other = await openPage(store.door(), web.tab());
  await other.saves.takeOver();
  if (BUILD[unread] !== rules) expect((await other.saves.deleteAll()).saved).toBe(true);
  expect((await other.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
  await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
  if (BUILD[unread] === rules) await cutAccount(store.kept, other);
  expect(core.screen().id, 'on its results still').toBe(results);
  const readable = await readableOf(store.kept, unread);
  expect(live(core)).toContain(TAKE_OVER);
  expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
  await until(() => page.saves.status() === 'saved', 'the page takes the profile over');
  expect(await unanswered(web, page.saves.retry()), 'the store is not this page\'s to write').toEqual({ saved: false, why: 'held' });
  expect(page.saves.local()).toBe(READS[unread]);
  expect(page.saves.readableExport(), 'the save holds what can be read of the store').toBe(readable);
  expect(core.state()!.run.end, 'the ride on hand is an ended one').not.toBeNull();
  return { store, web, saves: page.saves, core, readable, before: new Map(store.kept) };
}
/** A second of the page's steps. */
const aSecond = (core: Core): void => { for (let n = 0; n < core.data.stepHz; n++) core.step(); };
/** H9, of the page as it stands: the code of what can be read is handed, or, where nothing reads, its two other ways on are offered. */
function offered(core: Core, at: At, unread: Unread): void {
  if (at.readable !== null) expect(handed(core), 'one of the export offers hands what can be read').toContain(at.readable);
  else expect(live(core), 'nothing reads: playing in memory and the explicit reset are offered').toEqual(expect.arrayContaining(OFFERS[unread].filter((id) => !EXPORTS.includes(id))));
}

describe('a Take over on the results of an ended ride that finds a store the page cannot read (exact rules l.135, H9)', () => {
  for (const end of ENDS) for (const unread of UNREAD) {
    const [results] = end;
    const [window] = WINDOWS;
    it(`CONTROL, ${window}, ${results}, a ${unread} store: nothing writes the store, and the view stands once the results are left`, async () => {
      const at = await tookOver(window!, end, unread);
      const { store, web, saves, core, readable, before } = at;
      aSecond(core);
      await unanswered(web, saves.retry());
      expect(same(store.kept, before), 'the store is as it was').toBe(true);
      expect(saves.readableExport(), 'what can be read is as it was').toBe(readable);
      // The results are left: by their way to the Main menu where they stand yet, by the page where it left them.
      if (core.screen().id === results) {
        expect(live(core), 'the results offer the Main menu').toContain(MAIN);
        expect(core.act(MAIN), 'the press is taken').toBe('screen');
        aSecond(core);
      } else {
        expect(core.state(), 'the page left the ended ride by itself: none is on hand').toBeNull();
        expect(RESULT_SCREENS, 'and it stands on no result').not.toContain(core.screen().id);
      }
      expect(live(core), 'the three offers of the view are live').toEqual(expect.arrayContaining([...OFFERS[unread]]));
      expect(handed(core), 'the export hands what can be read, or nothing').toEqual(readable === null ? [] : [readable]);
      await unanswered(web, saves.retry());
      expect(same(store.kept, before), 'the store is as it was').toBe(true);
      expect(await readableOf(store.kept, unread), 'and reads as it did').toBe(readable);
    }, RIDES_LOOP_MS);
  }

  for (const window of WINDOWS) for (const end of ENDS) for (const unread of UNREAD) {
    const [results] = end;
    it(`${window}, ${results}, a ${unread} store: a second on, with no press`, async () => {
      const at = await tookOver(window, end, unread);
      aSecond(at.core);
      offered(at.core, at, unread);
    }, RIDES_LOOP_MS);

    it(`${window}, ${results}, a ${unread} store: the Upgrades opened from the results, a second on`, async () => {
      const at = await tookOver(window, end, unread);
      expect(live(at.core), 'the results offer the Upgrades').toContain(UPGRADES);
      expect(at.core.act(UPGRADES), 'the press is taken').toBe('screen');
      aSecond(at.core);
      offered(at.core, at, unread);
    }, RIDES_LOOP_MS);
  }
});
