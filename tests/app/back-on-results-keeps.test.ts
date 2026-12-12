// BACK ON THE VICTORY AND ON THE DEFEAT LEAVES WHAT THE RIDE EARNED WHERE MAIN MENU LEAVES IT.
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.171, "Victory | Main menu as a return route | Goes to Main;
// keeps an unread mount or ending continuation"; l.173, "Defeat | Main menu as a return route | Goes to Main;
// receipt stays paid"; l.147 (I4), "Back is never a synonym for Buy, Fall, Abandon, Skip or Collect"; l.89
// (F6), "Main and Upgrades do not throw away an unseen earned reveal or ending. Main shows View victory for an
// unfinished presentation".
//
// tests/app/back-on-results.test.ts holds that Back goes where the press of MAIN MENU goes, on a core with no
// save. This file holds the rest of the two rows, on a core WITH a save (a store in memory), by the door every
// Back input of the page takes (`takeIntent`; the word each input says: MENDED, below; the controller's B
// outside a ride is the intent `back`), in the four windows:
//   THE DEFEAT (a real death, ./helpers `toDefeat`): the save holds the ride's receipt, a death's, before Back;
//     after Back the Main menu stands, no run is held, and the account is the account as it was: the receipt
//     stays, the gold is not spent and nothing is bought, given up or collected by it.
//   THE VICTORY OVER A LORD WHO GIVES A MOUNT (as tests/app/mount-road.test.ts rides it): the Victory is owed
//     with its mount before Back; after Back the Main menu stands, the account is as it was, the mount is still
//     owed, and Main's VIEW VICTORY is live and opens the mount's reveal.
//   THE VICTORY OVER THE LAST LORD (as tests/app/ending-road.test.ts rides it): the same, the Victory owed with
//     its ending.
// RED AT ITS MAKING on the screens and app builder's line 5cd29e73 with the first Defeat's cure over it: Back
// answered `none` and the result stood. A FAILING TEST made before its cure.
// MENDED Dec 11, 2026 (a fault of this file): its first case sent the Pause's word and named it "Escape and the
// phone's Back". Since row O3166 (the lead's ruling fr7zw (2); tests/app/pause-key-is-no-back-after-a-ride.test.ts)
// the Pause's word is nothing on the Victory and on the Defeat, and Escape and the phone's Back say Back there
// (src/app/inputs/keyboard.ts `keyIntent`, row O3027; src/app/game.ts `wireDoorways`,
// tests/app/phone-back-word.test.ts). MEASURED red on 5ed8cb02 by that one case, as floor reader 3 found it. Each
// Back input is now asked by the word the page says for it, as his mended tests/app/back-on-results.test.ts does.
// NOT ASKED HERE: the Mount won (l.172), Upgrades over a result (l.174), the built page.
// No number of the game is typed: the windows are the showcase's, the levels, the lords and the mounts the data's.
import '../ui/fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import { createSaves, landCode, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { CLEAR } from '../../src/app/settle';
import { lordSection } from '../../src/sim/boss/lords/numbers';
import { levelId } from '../../src/sim/contract/data';
import { firstRideStart } from '../../src/sim/index';
import { VIEW_VICTORY } from '../../src/ui/binders/main_menu';
import { WON, landOfMount } from '../../src/ui/binders/mount_won';
import { LANDS } from '../../src/ui/binders/world_map';
import { widths } from '../../src/ui/own-words';
import { WINDOWS } from '../ui/binders/screens3_helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, quietField, toDefeat, windowOf } from './helpers';

const MAIN = 'main_menu';
const MOUNT_WON = 'mount_won';
/** The route of a ride ended by a death, as the receipt keeps it (src/app/core.ts `EndRoute`). */
const DEATH = 'death';
/** The Back inputs of the page, by the intent each sends. */
const BACKS: readonly { name: string; intent: Intent | null }[] = [
  { name: 'Escape (the word the keyboard says for it off a ride: `keyIntent`)', intent: keyIntent('Escape', 'page') },
  { name: 'the phone\'s Back (the intent `back` with `pauses`)', intent: { kind: 'back', pauses: true } },
  { name: 'the controller\'s B (the intent `back`)', intent: { kind: 'back' } },
];
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];

interface Page { saves: Saves; core: Core }
async function page(window: string, quiet: boolean): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  return { saves, core: createCore({ window: windowOf(window), seed: SEED, saves, ...(quiet ? { modules: quietField } : {}) }) };
}
/** The ride held is stepped to its end; the wait is twice the level's length. */
function toTheEnd(core: Core, level: Parameters<Core['data']['level']>[0]): void {
  const limit = core.data.level(level).lengthS * core.data.stepHz * 2;
  for (let n = 0; core.state()!.run.end === null && n < limit; n += 1) if (!core.step()) break;
}
/** A ride of the first level ended by a real death, settled: the Defeat. */
async function lost(window: string): Promise<Page> {
  const made = await page(window, false);
  made.core.act('menu.title.ride');
  made.core.step();
  toDefeat(made.core);
  await settled(made.saves);
  return made;
}
/** The first level won with a lord's victory laid in the state, the land's other levels cleared (tests/app/mount-road.test.ts `wonPage`). */
async function wonAMount(window: string): Promise<Page> {
  const made = await page(window, true);
  const { saves, core } = made;
  core.act('menu.title.ride');
  const state = core.state()!;
  const land = landCode(state.meta.level.land)!;
  const mount = WON.find((m) => landOfMount(m) === land) ?? WON[0]!;
  const next = LANDS[LANDS.findIndex((l) => l.code === land) + 1]!;
  state.stats.lordKilled = { card: 'a lord of a test', mount, opensLand: next.number };
  const others = LANDS.find((l) => l.code === land)!.levels.map((l) => l.level).filter((l) => l !== state.meta.level.level);
  await saves.changeAccount((draft) => { draft.clears[land] = others; });
  toTheEnd(core, firstRideStart().level);
  await settled(saves);
  return made;
}
/** The last level of the last land won for the first time, its lord's victory laid in the state (tests/app/ending-road.test.ts `lastWon`). */
async function wonTheLast(window: string): Promise<Page> {
  const made = await page(window, true);
  const { saves, core } = made;
  const last = LANDS[LANDS.length - 1]!;
  const lastLevel = last.levels[last.levels.length - 1]!.level;
  await saves.changeAccount((draft) => { for (const land of LANDS) draft.clears[land.code] = land.levels.map((l) => l.level).filter((l) => land !== last || l !== lastLevel); });
  const level = levelId({ land: last.number, level: lastLevel });
  core.rideAt(level, true);
  const lord = lordSection(core.data, last.number);
  core.state()!.stats.lordKilled = { card: lord.name, mount: lord.mount, opensLand: lord.opensLand };
  toTheEnd(core, level);
  await settled(saves);
  return made;
}

/** Back by one input of the page; what must hold of every result after it: the Main menu, no run, the account as it was. */
async function backed({ saves, core }: Page, intent: Intent | null): Promise<void> {
  const before = structuredClone(saves.account());
  expect(intent, 'the input says a word').not.toBeNull();
  const took = takeIntent(core, new Focus(), composed(core).controls, intent!);
  core.step();
  await settled(saves);
  expect(took, `the Back input is taken (the screen is ${JSON.stringify(core.screen())})`).toBe('screen');
  expect(core.screen().id).toBe(MAIN);
  expect(core.state(), 'no run held').toBeNull();
  expect(saves.account(), 'the account is as it was before Back: nothing bought, spent, given up or collected').toEqual(before);
}

describe('Back on a result keeps what the ride earned (exact-rules l.171, l.173; l.147 I4)', () => {
  beforeAll(async () => { await widths(); }, READS_FILES_MS);

  for (const window of WINDOWS) {
    for (const back of BACKS) {
      it(`${window}, Defeat, ${back.name}: goes to Main and the receipt stays paid`, async () => {
        const made = await lost(window);
        const { saves, core } = made;
        expect(core.screen().id).toBe('defeat');
        const receipts = Object.values(saves.account().receipts);
        expect(receipts.map((r) => r.route), 'the control: the ride is settled, one receipt, a death\'s').toEqual([DEATH]);
        const gold = saves.account().gold;
        await backed(made, back.intent);
        expect(Object.values(saves.account().receipts)).toEqual(receipts);
        expect(saves.account().gold).toBe(gold);
      }, RIDES_LOOP_MS);

      it(`${window}, a lord's Victory, ${back.name}: goes to Main and the unread mount stays owed`, async () => {
        const made = await wonAMount(window);
        const { saves, core } = made;
        expect(core.state()!.run.end?.route).toBe(CLEAR);
        expect(core.screen().id).toBe('victory');
        const owed = structuredClone(saves.account().pending);
        expect(owed.length, 'the control: one Victory is owed').toBe(1);
        expect(owed[0]!.mount, 'the control: it is owed with its mount').not.toBeNull();
        expect(owed[0]!.ending).toBe(false);
        await backed(made, back.intent);
        expect(saves.account().pending).toEqual(owed);
        expect(live(core), 'Main shows VIEW VICTORY').toContain(VIEW_VICTORY);
        expect(core.act(VIEW_VICTORY)).toBe('screen');
        expect(core.screen().id).toBe(MOUNT_WON);
      }, RIDES_LOOP_MS);

      it(`${window}, the last lord's Victory, ${back.name}: goes to Main and the unread ending stays owed`, async () => {
        const made = await wonTheLast(window);
        const { saves, core } = made;
        expect(core.state()!.run.end?.route).toBe(CLEAR);
        expect(core.screen().id).toBe('victory');
        const owed = structuredClone(saves.account().pending);
        expect(owed.length, 'the control: one Victory is owed').toBe(1);
        expect(owed[0]!.ending, 'the control: it is owed with its ending').toBe(true);
        await backed(made, back.intent);
        expect(saves.account().pending).toEqual(owed);
        expect(live(core), 'Main shows VIEW VICTORY').toContain(VIEW_VICTORY);
      }, RIDES_LOOP_MS);
    }
  }
});
