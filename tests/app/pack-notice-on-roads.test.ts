// ROW O3869 OF THE KEEPER'S LIST (rev 342; the apps' builder's): THE PACKS' NOTICE ON EVERY ROAD FROM THE END OF A
// RUN TO ITS FIRST MENU SCREEN. A FAILING TEST FIRST (the lead's kp155 (3)), green since the cure; nothing built.
//
// THE PLAN: game-plan/PACKS.md l.170, "The notices of states 8 and 10 stand on the first menu screen after the
// run. They never stand over a run or over a pause (P2C-189 c)"; l.157, state 8, "then the pack is granted with
// the notice of state 5"; l.346, `packs_run_in_flight_keeps_its_owned_set`, both ways.
//
// THE LEAD'S WORDS ON THE ROW (each a working pick of his, undone by one line of the row):
//   kp163 (iv): Victory and Defeat are screens of the run and bear no such notice.
//   kp165 (1): Mount won, the map opening, the Campaign ending and the Credits bear NO packs notice; "The notice
//     stands on the first screen after them where the player chooses: the World Map, the Loadout or Main."
//   kp165 (2): the row holds BOTH notices, of a pack come and of a pack gone, on the same roads.
//   kp165 (3): one row holds every road from the end of a run to its first menu screen; the won run left for
//     Main is walked here too, for neither test file of row O206 walks it (READ by me: both leave a Defeat).
//
// THE ROADS, as floor reader 10 read them in src/app/core.ts (the letters are his): into the Loadout, (a) RETRY
// on a Victory or a Defeat and (b) NEXT LEVEL on an ordinary Victory; into the World Map, (c) the lord's
// CONTINUE, (d) CONTINUE on the mount shown over that Victory where no ending is owed, (e) the ending seen.
//
// WHAT STOOD ON 0f41ae11 WHEN THIS FILE WAS WRITTEN (READ by me, Dec 14, 2026, in src/app/core.ts): the run was
// left for Main with the notice by `leaveRun()` alone; the Loadout's road (`toLoadout`) and the World Map's
// (`toMap`) left it by `leaveRun(false)`, which took no notice of the pages, so the roads (a) to (e) were RED.
// NOT SO SINCE THE CURE: `leaveRun(false)` gives back the notice of the pages and each of the two roads holds it
// for its first menu screen. On every road, as on the road to Main, the notice is now looked for GREEN.
//
// WHAT THIS FILE HOLDS, as tests/app/pack-notice-on-menus.test.ts (row O206) holds Main: the real pack pages on
// the test adapter's store behind the real core, the screen read as the page composes it (./helpers
// `composed`). The WORDS alone are asserted: no plate, no place, no size, no stay. The Pause, the second
// sentence of l.170, is not asked here: row O206's file asks it.
//
// THE PICKS OF THIS TEST (mine; the owner may turn each):
// PICK 1 (kp165 (1), "the map opening" bears no notice, against "the first screen after them where the player
//   chooses: the World Map"): in the build the map opening is no screen of its own. It is the World Map with
//   the fog lifting (src/ui/binders/world_map.ts, `momentOf`), on which the lands take a press, and "the lifting
//   is over at the first land picked" (the same file, `press`). NO READING IS CHOSEN HERE: on that road the
//   notice is looked for on the World Map as it first stands and again once the first land is picked: it must
//   stand at one of the two reads at the least, in one word where it stands. A notice that stands at both, kept
//   over the pick, passes too, for its stay is not asserted (PICK 2). Undo: drop one of the two reads in `walked`.
// PICK 2 (PACKS.md l.154 and l.159, "One notice"): ONE word of the screen holds the notice's words. How long
//   it stays is not asserted, nor whether a Main reached by Back tells it again (not in the row's opening).
// PICK 3 (PACKS.md l.170, "stand on"): what stands on a screen is read by ./helpers `composed`, as row O206's
//   file reads it (its PICK 4).
// PICK 4 (no line of the row says how a lord's ride is come by in a test): the lord's rides are made as
//   tests/app/mount-road.test.ts and tests/app/ending-road.test.ts make them, a ride of a field with nothing in
//   it whose state is told a lord fell. Undo: a real lord's fight in `LORD_FIRST`, `LORD_AGAIN`, `LAST_LORD`.
//
// No number of the game is typed here: the windows are config/showcase.json's, the words the text table's, the
// packs the test adapter's sample list, the levels, lands, lords and mounts the data's.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { NOTICE_ADDED, NOTICE_REMOVED } from '../../src/packs/owned';
import { CONTROL } from '../../src/packs/view';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { CONTINUE as ENDING_CONTINUE, screens as ENDING_SCREENS } from '../../src/ui/binders/campaign_ending';
import { TO_MAP, screens as CREDITS_SCREENS } from '../../src/ui/binders/credits';
import { screens as LOADOUT_SCREENS } from '../../src/ui/binders/loadout';
import { screens as MAIN_SCREENS } from '../../src/ui/binders/main_menu';
import { CONTINUE as MOUNT_CONTINUE, WON, landOfMount, screens as MOUNT_SCREENS } from '../../src/ui/binders/mount_won';
import { CONTINUE, NEXT, screens as RESULT_SCREENS } from '../../src/ui/binders/results';
import { LANDS, landControl, screens as MAP_SCREENS } from '../../src/ui/binders/world_map';
import type { MapView } from '../../src/ui/binders/world_map';
import { words } from '../../src/ui/words';
import { A, B, SHAPES, launched, pack, toPack } from '../packs/helpers';
import type { Phone } from '../packs/helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, quietField, toDefeat, windowOf } from './helpers';

/** Let what was asked of the store come back as far as it can (tests/packs/wired-door.test.ts, `turn`). */
const turn = (): Promise<void> => new Promise((done) => setTimeout(done));
/** The save's writes are through (tests/app/mount-road.test.ts, `settled`). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** The presses of a result that are no binder's name (src/app/core.ts, `actInRun`). */
const RETRY = 'run.result.retry', TO_MENUS = 'run.result.main_menu';
/** The test's own count of steps a ride takes after the store's word came (row O206's file): no number of the game. */
const STEPS_AFTER_THE_WORD = 3;
/** The test's own bound of a ride to its Clear, in lengths of its level (tests/app/next-open.test.ts rides so): no number of the game. */
const LEVELS_LONG = 2;
/** The four windows by their names in config/showcase.json. */
const WINDOWS = SHAPES.map((shape) => shape.window);
/** The screens by their binders' own names. */
const [VICTORY, DEFEAT] = RESULT_SCREENS;
const LOADOUT = LOADOUT_SCREENS[0], MAP = MAP_SCREENS[0], MAIN = MAIN_SCREENS[0];
const MOUNT_WON = MOUNT_SCREENS[0], ENDING = ENDING_SCREENS[0], CREDITS = CREDITS_SCREENS[0];

/** The words of the notice of a pack added, and of a pack taken away, as the text table fills them. */
const addedWords = (id: string): string => words(NOTICE_ADDED, { pack: pack(id).name });
const removedWords = (id: string): string => words(NOTICE_REMOVED, { pack: pack(id).name });
/** Every word the screen that stands shows, as the page composes it. */
const wordsShown = (core: Core): string[] =>
  composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
/** How many of the screen's words hold the notice's words. */
const told = (core: Core, notice: string): number => wordsShown(core).filter((w) => w.includes(notice)).length;

interface Page { p: Phone; core: Core; saves: Saves }
/**
 * The real pages behind a core on an empty store. `whole`: the pages are handed whole, as the page hands them
 * (src/app/game.ts); else the run's two words alone, as tests/packs/wired-door.test.ts hands them, to a core
 * that so takes no notice. `quiet`: a field with nothing in it, which a ride outlives to its Clear.
 */
async function page(p: Phone, window: string, quiet: boolean, whole = true): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const pages = p.pages;
  const packs = whole ? pages : { runStarts: () => pages.runStarts(), runEnds: () => pages.runEnds() };
  return { p, saves, core: createCore({ window: windowOf(window), seed: SEED, saves, packs, ...(quiet ? { modules: quietField } : {}) }) };
}

/** A phone on which pack A waits for approval (state 8) and pack B is owned, back out of the pack pages. */
async function waitingForApproval(): Promise<Phone> {
  const p = await launched();
  await toPack(p, A);
  p.store.next('pending');
  p.pages.act(CONTROL.buy);
  await p.pages.settled();
  p.pages.back();
  p.pages.back();
  return p;
}
/** The approval of pack A comes while the ride is in flight. */
async function approvedInFlight(p: Phone, core: Core): Promise<void> {
  p.store.approve(A);
  await turn();
  await p.pages.returned();
  for (let i = 0; i < STEPS_AFTER_THE_WORD; i++) core.step();
}
/** Pack B is refunded while the ride is in flight. */
async function refundedInFlight(p: Phone, core: Core): Promise<void> {
  p.store.refund(B);
  await p.pages.returned();
  for (let i = 0; i < STEPS_AFTER_THE_WORD; i++) core.step();
}

/** The first ride, begun from the Title. */
function firstRide({ core }: Page): void {
  expect(core.act('menu.title.ride')).not.toBe('none');
  core.step();
}
/**
 * The first ride, told that the lord of its land fell: his mount and the land after, the land's other levels
 * laid as cleared (tests/app/mount-road.test.ts, `wonPage`). `again`: the level was cleared before, so nothing
 * is won and nothing owed (src/app/settle.ts, `lordWon`).
 */
async function lordOfTheFirstLand(at: Page, again: boolean): Promise<void> {
  firstRide(at);
  const state = at.core.state()!;
  const land = landCode(state.meta.level.land)!;
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  if (again) state.meta.start.clearedBefore = true;
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await at.saves.changeAccount((draft) => { draft.clears[land] = others; });
}
/** The last level of the last land, every other level laid as cleared, told that its lord fell: the ending is owed (tests/app/ending-road.test.ts, `lastWon`). */
async function lastLord({ core, saves }: Page): Promise<void> {
  const last = LANDS[LANDS.length - 1]!;
  const lastLevel = last.levels[last.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
  core.rideAt(levelId({ land: last.number, level: lastLevel }), true);
  const lord = lordSection(core.data, last.number);
  core.state()!.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
}

interface Road {
  name: string;
  /** The ride, begun. */
  begin(at: Page): void | Promise<void>;
  /** The screen of the run its end opens. */
  ends: string;
  /** The presses from there, each with the screen it opens: the last is the first screen where the player chooses. */
  presses: readonly (readonly [control: string, opens: string])[];
  /** Whether the World Map it opens stands with the fog lifting (PICK 1). */
  lifts: boolean;
}
const ROADS: readonly Road[] = [
  { name: '(a) a Defeat, RETRY', begin: firstRide, ends: DEFEAT, presses: [[RETRY, LOADOUT]], lifts: false },
  { name: '(a) an ordinary Victory, RETRY', begin: firstRide, ends: VICTORY, presses: [[RETRY, LOADOUT]], lifts: false },
  { name: '(b) an ordinary Victory, NEXT LEVEL', begin: firstRide, ends: VICTORY, presses: [[NEXT, LOADOUT]], lifts: false },
  { name: '(c) a lord beaten again, CONTINUE', begin: (at) => lordOfTheFirstLand(at, true), ends: VICTORY, presses: [[CONTINUE, MAP]], lifts: false },
  { name: '(c), (d) a lord\'s first fall, CONTINUE and the mount\'s CONTINUE', begin: (at) => lordOfTheFirstLand(at, false), ends: VICTORY, presses: [[CONTINUE, MOUNT_WON], [MOUNT_CONTINUE, MAP]], lifts: true },
  { name: '(e) the last lord\'s first fall, the mount, the ending and the Credits seen', begin: lastLord, ends: VICTORY, presses: [[CONTINUE, MOUNT_WON], [MOUNT_CONTINUE, ENDING], [ENDING_CONTINUE, CREDITS], [TO_MAP, MAP]], lifts: false },
  { name: 'a won run left for Main (kp165 (3))', begin: firstRide, ends: VICTORY, presses: [[TO_MENUS, MAIN]], lifts: false },
];

/** A word that stands on the screen is counted (the control of every read), and the notice is on it no time. */
function bearsNone(core: Core, notice: string): void {
  const at = core.screen().id;
  expect(wordsShown(core).length, `the words of ${at} are read`).toBeGreaterThan(0);
  expect(told(core, wordsShown(core)[0]!), `a word of ${at} is counted`).toBeGreaterThan(0);
  expect(told(core, notice), `over ${at}`).toBe(0);
}

/**
 * A road walked whole: the ride begun, the store's word come in flight, the ride to its end, and every press
 * to the first screen where the player chooses. The notice is on no screen before that one. Returns how many
 * words of that screen hold the notice at each read of it (PICK 1: two reads where the fog lifts, else one).
 */
async function walked(road: Road, at: Page, change: (p: Phone, core: Core) => Promise<void>, notice: string): Promise<number[]> {
  const { p, core, saves } = at;
  await road.begin(at);
  expect(core.state()?.run.end, 'a ride stands').toBeNull();
  await change(p, core);
  expect(core.state()!.run.end, 'the word came in flight').toBeNull();
  expect(wordsShown(core).length, 'the words over the ride are read').toBeGreaterThan(0);
  expect(told(core, notice), 'over the ride').toBe(0);
  if (road.ends === DEFEAT) toDefeat(core);
  else {
    const limit = core.data.level(levelId(core.state()!.meta.level)).lengthS * core.data.stepHz * LEVELS_LONG;
    for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
    expect(core.state()!.run.end?.route).toBe(CLEAR);
  }
  await settled(saves);
  expect(core.screen().id).toBe(road.ends);
  for (const [control, opens] of road.presses) {
    bearsNone(core, notice); // a screen of the run (kp163 (iv)) or of the show that closes a lord's fight (kp165 (1))
    expect(core.act(control), `${control} on ${core.screen().id}`).toBe('screen');
    await settled(saves);
    expect(core.screen().id, `${control} opens`).toBe(opens);
  }
  expect(core.state(), 'no run stands: a screen of the menus').toBeNull();
  expect(wordsShown(core).length).toBeGreaterThan(0); // the control: the screen's words are read
  expect(told(core, wordsShown(core)[0]!)).toBeGreaterThan(0); // and a word that stands on it is counted
  const reads = [told(core, notice)];
  const lifting = core.screen().id === MAP ? (core.view() as MapView).lifting : null;
  expect(lifting !== null, 'the fog lifts over a land').toBe(road.lifts);
  if (lifting !== null) {
    expect(core.act(landControl(LANDS.find((l) => l.number === lifting)!.code)), 'the first land picked').not.toBe('none');
    expect((core.view() as MapView).lifting, 'the lifting is over').toBeNull();
    reads.push(told(core, notice));
  }
  return reads;
}

interface Case { name: string; begin(): Promise<Phone>; change(p: Phone, core: Core): Promise<void>; notice: string; key: string; of: string }
const CASES: readonly Case[] = [
  { name: 'a pack approved while a ride is in flight (state 8, then 5)', begin: waitingForApproval, change: approvedInFlight, notice: addedWords(A), key: NOTICE_ADDED, of: A },
  { name: 'a pack refunded while a ride is in flight (state 10)', begin: () => launched(), change: refundedInFlight, notice: removedWords(B), key: NOTICE_REMOVED, of: B },
];

describe('O3869: the packs\' notices on every road from the end of a run to its first menu screen (game-plan/PACKS.md l.170)', () => {
  it('the control: the two notices have words, and the roads end on the Loadout, on the World Map and on Main', () => {
    expect(addedWords(A)).toContain(pack(A).name);
    expect(removedWords(B)).toContain(pack(B).name);
    expect(addedWords(A)).not.toBe(removedWords(A));
    expect(WINDOWS.length).toBeGreaterThan(0);
    expect([...new Set(ROADS.map((road) => road.presses[road.presses.length - 1]![1]))].sort()).toEqual([LOADOUT, MAP, MAIN].sort());
  }, READS_FILES_MS);

  for (const c of CASES) {
    describe(c.name, () => {
      it('the control: after a road into the Loadout the pages still owe the notice to a core that takes none', async () => {
        const at = await page(await c.begin(), WINDOWS[0]!, false, false);
        const reads = await walked(ROADS[0]!, at, c.change, c.notice);
        expect(reads).toEqual([0]);
        expect(at.p.pages.takeNotices()).toEqual([{ key: c.key, vars: { pack: pack(c.of).name } }]);
      }, RIDES_LOOP_MS);

      for (const road of ROADS) {
        for (const window of WINDOWS) {
          it(`${window}: ${road.name}: no notice on the way, and THE NOTICE STANDS ON THE FIRST SCREEN WHERE THE PLAYER CHOOSES, one time`, async () => {
            const at = await page(await c.begin(), window, road.ends === VICTORY);
            const reads = await walked(road, at, c.change, c.notice);
            const where = `"${c.notice}" among the words of ${at.core.screen().id}`;
            for (const read of reads) expect(read, where).toBeLessThanOrEqual(1); // "One notice" (PACKS.md l.154, l.159)
            expect(Math.max(...reads), where).toBe(1);
          }, RIDES_LOOP_MS);
        }
      }
    });
  }
});
