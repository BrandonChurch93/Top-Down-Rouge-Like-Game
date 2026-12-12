// A STORE FOUND UNREAD BY A TAKE OVER WHILE AN ENDED RIDE'S VICTORY STANDS (the keeper's row O3321, under O3130
// and O3100; ruled a fault by the lead, sb78 of Dec 12, 2026). FAILING WHEN WRITTEN: the cure is the app's.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.135, H9: "Invalid or future-version local data is not
// auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an explicit
// reset, the export first and in focus". tests/app/unread-save-other-tab.test.ts holds its measure for a Take
// over on the menus: "one of the export offers hands what can be read".
//
// THE ROAD. A page of an older build saves and rides to a lord's Victory. A page of this build takes the
// profile and writes it; the older page stands aside on its Victory and the player presses TAKE OVER. The store
// is now one the page cannot read. tests/app/unread-save-turned-rest.test.ts holds what follows once the
// Victory is LEFT by a press. Held here: the player presses nothing that leaves it. A second on, on the Victory
// or on the Upgrades opened from it, one of the two export offers the notices know hands what can be read.
//
// AS BUILT (src/app/core.ts): the view of the unread save waits for the ride to be left (`viewSettled`), a ride
// under way is left when the profile is this page's again (`cutOff`), and after LOAD SAVED every ride on hand
// is (`returned`). An ENDED ride after a Take over is left by none of these: its Victory stands for good.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. After the lord's fall and TAKE OVER the Victory stays, under
// "Progress cannot be saved". The code its EXPORT CODE copies is an empty profile's. The progress the store
// holds is copied by nothing, and on the Upgrades opened from the Victory no export is offered at all, for as
// long as the player stays there.
//
// The form of the cure is not held: the file asks that one of the two export offers hands what can be read
// once a second of the page's steps has gone by, wherever the page then stands. It does not ask it of the
// frame before the first step. The wide window alone. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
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
import { composed, quietField, SEED, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage, rules, until } from './save/web';

const WINDOW = 'wide';
/** The rules of a build one account version under this one: the store this build writes is a newer one to it. */
const OLDER = { ...rules, accountVersion: rules.accountVersion - 1 };
/** The gold a made wallet holds, the test's own. */
const MADE = 3;
/** The Title's RIDE and the results' way to the Upgrades, by their names. */
const RIDE = 'menu.title.ride';
const UPGRADES = 'run.result.upgrades';
/** The Victory, by its binder. */
const [VICTORY] = RESULT_SCREENS;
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
/** What a page of the older build, alone with a store, can read of it: the code its own save makes at launch. */
async function readableOf(kept: Map<string, string>): Promise<string | null> {
  const alone = createSaves({ door: memoryDoor(new Map(kept)), rules: OLDER });
  await alone.open();
  return alone.readableExport();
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

type At = { store: ReturnType<typeof lastingStore>; saves: Saves; core: Core; readable: string; before: Map<string, string> };
/**
 * A page of the older build that saves stands on a lord's Victory; a page of this build takes the profile, resets it
 * (the older build's store is one it cannot read, and it writes none over it otherwise: H9) and writes its own; the
 * older page takes the profile back from its Victory and finds a store it cannot read.
 */
async function tookOverOnVictory(): Promise<At> {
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
  expect(live(core)).toContain(TAKE_OVER);
  expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
  await until(() => page.saves.status() === 'saved', 'the page takes the profile over');
  expect(await page.saves.retry(), 'the store is not this page\'s to write').toEqual({ saved: false, why: 'held' });
  expect(page.saves.local()).toBe('newer');
  expect(core.state()!.run.end, 'the ride on hand is an ended one').not.toBeNull();
  return { store, saves: page.saves, core, readable: readable!, before: new Map(store.kept) };
}
/** A second of the page's steps. */
const aSecond = (core: Core): void => { for (let n = 0; n < core.data.stepHz; n++) core.step(); };

describe('a Take over on the Victory of an ended ride that finds the profile written by a newer build (exact rules l.135, H9)', () => {
  it('holds as built: neither the Take over nor a second of steps writes the store, and the save keeps the code of what can be read', async () => {
    const { store, saves, core, readable, before } = await tookOverOnVictory();
    aSecond(core);
    await saves.retry();
    expect(same(store.kept, before), 'the store is as it was').toBe(true);
    expect(saves.readableExport(), 'what can be read is as it was').toBe(readable);
    expect(await readableOf(store.kept), 'in the store too').toBe(readable);
  }, RIDES_LOOP_MS);

  it('a second on, with no press: one of the export offers hands what can be read', async () => {
    const { core, readable } = await tookOverOnVictory();
    aSecond(core);
    expect(handed(core), 'one of the export offers hands what can be read').toContain(readable);
  }, RIDES_LOOP_MS);

  it('the Upgrades opened from that Victory, a second on: one of the export offers hands what can be read', async () => {
    const { core, readable } = await tookOverOnVictory();
    expect(live(core), 'the Victory offers the Upgrades').toContain(UPGRADES);
    expect(core.act(UPGRADES), 'the press is taken').toBe('screen');
    aSecond(core);
    expect(handed(core), 'one of the export offers hands what can be read').toContain(readable);
  }, RIDES_LOOP_MS);
});
