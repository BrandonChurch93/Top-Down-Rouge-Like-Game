// A STORE THAT TURNS UNREAD WHILE THE PAGE IS OPEN: THE TWO ROADS LEFT NOT MEASURED (the keeper's row O3130,
// under O3100). tests/app/unread-save-other-tab.test.ts holds the view that is owed when a Take over, or the
// return to the saved profile, finds the store written by a newer build. Two roads of that page were named
// NOT MEASURED when it was cured, and are measured and held here; the file was green when it was written.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135, H9: "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset, the export first and in focus". l.133, H8: Delete "clears the local profile, active ride and
// receipts". game-plan/SCREENS-menus.md l.550: "Playing on puts the banner of rule BN on every menu".
//
// (1) THE SETTINGS' DELETE ON SUCH A PAGE. The player plays on without saving and opens the Settings: the row
//     of Delete is live, its two steps are walked, and the reset is the explicit one of H9: the store is
//     written again, the page saves, no banner stands, nothing unread is left, and the next launch of this
//     build and of the older one is a first launch.
// (2) THE WAYS OFF A LORD'S VICTORY WHILE THE VIEW IS OWED. The ride ended in a lord's Victory, whose Continue
//     goes by the mount to the World Map. Once the store was found unread, each way off the Victory leaves the
//     ride, and one of the two export offers the notices know then hands what can be read; the mount's own
//     Continue takes no press there. A Continue pressed BEFORE the save has answered the Take over goes the
//     lord's road to the map, and the offer stands there when the save answers.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. (1) After PLAY WITHOUT SAVING the Settings' Delete is dim, or its
// last step leaves "Progress cannot be saved" standing over a store no build can use. (2) After a lord's fall
// the map opens over a save the page cannot read, and the code the page copies is an empty profile's.
//
// NOT HELD HERE (measured, and named to the keeper as a row of its own): while the Victory itself still
// stands after the Take over, and on the Upgrades opened from it, the storage banner's Export hands the
// account in memory and nothing hands what can be read.
//
// The form of the cure is not held: (2) asks that one of the two export offers hands what can be read.
// The wide window alone. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { SETTINGS, SETTINGS_TAB, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { SETTINGS_OPENS } from '../../src/app/roads';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { NOTICE_DEED } from '../../src/app/trouble';
import { firstRideStart } from '../../src/sim/index';
import { GO_ON, STEPS, screens as DELETE_SCREENS } from '../../src/ui/binders/delete_save';
import { CONTINUE as MOUNT_CONTINUE, WON, landOfMount, screens as MOUNT_SCREENS } from '../../src/ui/binders/mount_won';
import { CONTINUE, screens as RESULT_SCREENS } from '../../src/ui/binders/results';
import { CHANGED_OFFERS, OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { LANDS, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, rules, until } from './save/web';

const WINDOW = 'wide';
/** The rules of a build one account version under this one: the store this build writes is a newer one to it. */
const OLDER = { ...rules, accountVersion: rules.accountVersion - 1 };
/** The gold a made wallet holds, the test's own. */
const MADE = 3;
/** The Title's RIDE and the results' ways off beside Continue, by their names. */
const RIDE = 'menu.title.ride';
const MAIN = 'run.result.main_menu';
const AGAIN = 'run.result.retry';
/** The screens of the road, by their binders. */
const [VICTORY] = RESULT_SCREENS;
const [MOUNT] = MOUNT_SCREENS;
const [MAP] = MAP_SCREENS;
const [DELETE] = DELETE_SCREENS;
/** The Settings' row that opens the Delete (src/app/roads.ts). */
const SETTINGS_DELETE = Object.keys(SETTINGS_OPENS).find((id) => SETTINGS_OPENS[id] === DELETE)!;
/** A banner's offer, by the deed the notices' own reducer answers it with on the Title. */
const offerOf = (trouble: 'storage' | 'other_tab', deed: string, changed = false): string => (changed ? CHANGED_OFFERS : OFFERS[trouble]).filter((id) => {
  const step = pressNotice({ trouble, ground: 'title', changed }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === deed;
})[0]!;
const RETRY = offerOf('storage', NOTICE_DEED.retry);
const TAKE_OVER = offerOf('other_tab', NOTICE_DEED.takeOver);
const RETURN = offerOf('storage', NOTICE_DEED.loadSaved, true);
/** The view's three offers (H9), and the two export offers the notices know: the view's own, and the storage banner's. */
const [VIEW_EXPORT, PLAY, ERASE] = OFFERS.newer;
const EXPORTS = [VIEW_EXPORT!, offerOf('storage', NOTICE_DEED.exportCode)];

const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const shown = (core: Core): string[] => [...new Set(composed(core).controls.map((c) => c.id))];
const same = (a: Map<string, string>, b: Map<string, string>): boolean => JSON.stringify([...a]) === JSON.stringify([...b]);
/** Every code the page hands when each export offer that is live is pressed. */
function handed(core: Core): string[] {
  const got: string[] = [];
  core.onExport = (code) => { got.push(code); };
  for (const id of EXPORTS) if (live(core).includes(id)) core.act(id);
  return got;
}
/** A launch of a build alone with a copy of a store: the older build's, or this one's. */
async function launched(kept: Map<string, string>, older = true): Promise<Saves> {
  const alone = createSaves(older ? { door: memoryDoor(new Map(kept)), rules: OLDER } : { door: memoryDoor(new Map(kept)) });
  await alone.open();
  return alone;
}
/** What a page of the older build, alone with a store, can read of it: the code its own save makes at launch. */
const readableOf = async (kept: Map<string, string>): Promise<string | null> => (await launched(kept)).readableExport();

type At = { store: ReturnType<typeof lastingStore>; saves: Saves; core: Core };

/** A page of the older build that saves; a page of this build takes the profile and writes it; the older page takes it back. */
async function tookOver(): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const page = await openPage(store.door(), web.tab(), OLDER);
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: page.saves, modules: quietField });
  const newer = await openPage(store.door(), web.tab());
  await newer.saves.takeOver();
  expect((await newer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
  await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
  expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
  await until(() => page.saves.status() === 'saved', 'the page takes the profile over');
  await page.saves.retry();
  return { store, saves: page.saves, core };
}
/** A page of the older build that cannot save; a page of this build writes the profile and ends; the older page returns to what is saved. */
async function cameBack(): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  door.failWrites = true;
  const page = await openPage(door, web.tab(), OLDER);
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: page.saves, modules: quietField });
  const newer = await openPage(store.door(), web.tab());
  expect((await newer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
  newer.tab.end();
  door.failWrites = false;
  expect(core.act(RETRY), 'the press is taken').toBe('screen');
  expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
  expect(core.act(RETURN), 'the press is taken').toBe('screen');
  await until(() => page.saves.status() === 'saved', 'the page stands on the stored profile');
  await page.saves.retry();
  return { store, saves: page.saves, core };
}

/** The Settings with the group that holds Delete open, reached from the gear of the screen that stands. */
function openSave(core: Core): void {
  expect(core.act(SETTINGS)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (shown(core).includes(SETTINGS_DELETE)) break;
    core.act(tab);
  }
  expect(shown(core), 'the group that holds Delete').toContain(SETTINGS_DELETE);
}

describe('the Settings\' Delete on a store that turned unread while the page is open: the explicit reset (exact rules l.135, H9; l.133, H8)', () => {
  for (const [way, turned] of [['a Take over', tookOver], ['the return to the saved profile', cameBack]] as const) {
    it(`${way} found the profile written by a newer build: playing on, the Settings' Delete is live and resets the store`, async () => {
      const { store, saves, core } = await turned();
      const before = new Map(store.kept);
      expect(saves.local()).toBe('newer');
      expect(await readableOf(store.kept), 'the older build reads a code of that store').not.toBeNull();
      expect(live(core)).toContain(PLAY);
      expect(core.act(PLAY!), 'playing on is taken').toBe('screen');
      expect(core.banner(), 'and puts the banner on the menus').toBe('storage');
      openSave(core);
      expect(live(core), 'the row of Delete takes a press').toContain(SETTINGS_DELETE);
      expect(core.act(SETTINGS_DELETE)).toBe('screen');
      expect(core.screen().id).toBe(DELETE);
      for (const step of STEPS) expect(core.act(GO_ON[step]), `the ${step} step is taken`).toBe('screen');
      expect(await saves.retry(), 'the page saves').toEqual({ saved: true });
      expect(saves.local(), 'on a new profile').toBe('new');
      expect(saves.status()).toBe('saved');
      expect(saves.readableExport(), 'nothing unread is left').toBeNull();
      expect(core.banner(), 'no banner stands').toBeNull();
      expect(live(core), 'the Title offers a first ride').toContain(RIDE);
      expect(same(store.kept, before), 'the store was written').toBe(false);
      for (const older of [true, false]) {
        const next = await launched(store.kept, older);
        expect(next.local(), `the next launch of ${older ? 'the older' : 'this'} build is a first launch`).toBe('new');
        expect(next.status()).toBe('saved');
        expect(next.account().gold, 'of a wallet that holds nothing of the newer build\'s').not.toBe(MADE);
      }
    }, RIDES_LOOP_MS);
  }
});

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
  expect(saves.account().pending.length, 'with a mount owed its showing').toBeGreaterThan(0);
}
/**
 * A page of the older build that saves stands on a lord's Victory; a page of this build takes the profile, resets it
 * (the older build's store is one it cannot read, and it writes none over it otherwise: H9) and writes its own.
 */
async function wonAside(): Promise<At & { readable: string }> {
  const store = lastingStore();
  const web = browser();
  const page = await openPage(store.door(), web.tab(), OLDER);
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: page.saves, modules: quietField });
  await rideToVictory(core, page.saves);
  const newer = await openPage(store.door(), web.tab());
  await newer.saves.takeOver();
  expect((await newer.saves.deleteAll()).saved).toBe(true);
  expect((await newer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
  await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
  expect(core.screen().id, 'on its Victory still').toBe(VICTORY);
  const readable = await readableOf(store.kept);
  expect(readable, 'the older build reads a code of that store').not.toBeNull();
  return { store, saves: page.saves, core, readable: readable! };
}
/** The ride is left, the three offers of H9 are live, and one of the export offers hands what can be read; the store is as it was. */
async function offerStands(at: At & { readable: string }, before: Map<string, string>): Promise<void> {
  const { store, saves, core } = at;
  expect(core.state(), 'the ride is left').toBeNull();
  expect(saves.local()).toBe('newer');
  expect(live(core), 'playing on is offered').toContain(PLAY);
  expect(live(core), 'and the reset').toContain(ERASE);
  expect(handed(core), 'one of the export offers hands what can be read').toContain(at.readable);
  expect(core.act(MOUNT_CONTINUE), 'the mount\'s Continue takes no press').toBe('none');
  for (let n = 0; n < core.data.stepHz; n++) core.step();
  expect(handed(core), 'and a second on').toContain(at.readable);
  await saves.retry();
  expect(same(store.kept, before), 'the store is as it was').toBe(true);
  expect(await readableOf(store.kept), 'and what can be read of it').toBe(at.readable);
}

describe('the ways off a lord\'s Victory while the view of a save that cannot be read is owed (exact rules l.135, H9)', () => {
  for (const way of [CONTINUE, MAIN, AGAIN]) {
    it(`a Take over on the Victory found the profile written by a newer build: after ${way} the export of what can be read is offered`, async () => {
      const at = await wonAside();
      const { store, saves, core } = at;
      expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
      await until(() => saves.status() === 'saved', 'the page takes the profile over');
      expect(await saves.retry(), 'the store is not this page\'s to write').toEqual({ saved: false, why: 'held' });
      const before = new Map(store.kept);
      expect(core.screen().id, 'the Victory stands until it is left').toBe(VICTORY);
      expect(live(core)).toContain(way);
      expect(core.act(way), 'the press is taken').toBe('screen');
      await offerStands(at, before);
    }, RIDES_LOOP_MS);
  }

  it('Continue pressed before the save has answered the Take over: the lord\'s road goes to the map, and the offer stands there once the save answers', async () => {
    const at = await wonAside();
    const { store, saves, core } = at;
    expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
    expect(core.act(CONTINUE)).toBe('screen');
    expect(core.screen().id, 'the mount is shown').toBe(MOUNT);
    expect(core.act(MOUNT_CONTINUE)).toBe('screen');
    expect(core.screen().id, 'then the map').toBe(MAP);
    expect(core.state(), 'the ride is left').toBeNull();
    await until(() => saves.status() === 'saved', 'the page takes the profile over');
    expect(await saves.retry()).toEqual({ saved: false, why: 'held' });
    await offerStands(at, new Map(store.kept));
  }, RIDES_LOOP_MS);

  it('the return to the saved profile on the Victory of a page that could not save: Continue pressed before a step, and the offer stands', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const page = await openPage(door, web.tab(), OLDER);
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: page.saves, modules: quietField });
    const newer = await openPage(store.door(), web.tab());
    expect((await newer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
    newer.tab.end();
    const readable = await readableOf(store.kept);
    expect(readable, 'the older build reads a code of that store').not.toBeNull();
    await rideToVictory(core, page.saves);
    door.failWrites = false;
    expect(core.act(RETRY), 'the press is taken').toBe('screen');
    expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(live(core)).toContain(RETURN);
    expect(core.act(RETURN), 'the press is taken').toBe('screen');
    await until(() => page.saves.status() === 'saved', 'the page stands on the stored profile');
    await page.saves.retry();
    const before = new Map(store.kept);
    expect(core.screen().id, 'the Victory stands until a step or a press').toBe(VICTORY);
    expect(core.act(CONTINUE), 'the press is taken').toBe('screen');
    await offerStands({ store, saves: page.saves, core, readable: readable! }, before);
  }, RIDES_LOOP_MS);
});
