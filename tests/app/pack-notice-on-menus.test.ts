// ROW O206 OF THE KEEPER'S LIST (work/OWED.md rev 242 l.2270, the apps' builder's): the notices of the packs,
// `menu.packs.added` and `menu.packs.removed`, on a screen OUTSIDE the pack pages.
//
// THE PLAN: game-plan/PACKS.md l.170, "The notices of states 8 and 10 stand on the first menu screen after the
// run. They never stand over a run or over a pause (P2C-189 c)"; l.154, state 5, "One notice: `{pack} added.`";
// l.159, state 10, "One notice: `{pack} is no longer owned and was removed.`"; l.346, the test the plan names
// `packs_run_in_flight_keeps_its_owned_set`: "no notice stands over the run or over a pause, the menus show the
// pack at once after the run, the notice stands on the first menu screen after the run".
//
// WHAT STANDS ON MAIN 57b00891 (READ by me, Dec 10, 2026): the door declares `takeNotices()`
// (src/app/doorways/pack-pages.ts l.85) and no file of src outside src/packs calls it; the core takes of the pages
// `runStarts` and `runEnds` alone (src/app/core.ts l.108). tests/packs/wired-door.test.ts and
// tests/packs/rules.test.ts take the notice themselves "on the first menu screen after the run": the test takes
// it, no screen does. So a pack approved or taken away while a ride is in flight is told on no menu screen.
//
// WHAT THIS FILE HOLDS, by the owner's yes of 6:43 AM MT, Dec 10, 2026 ("the words on the first menu screen and
// none over the ride or the Pause, no place asserted"): the real pack pages on the test adapter's store behind
// the real core, as wired-door has them, and the screen read as the page composes it (tests/app/helpers.ts
// `composed`). The WORDS alone are asserted: no plate, no place, no size, no stay.
//
// THE PICKS OF THIS TEST (mine; the owner may turn each):
// PICK 1 (game-plan/PACKS.md l.170, "the first menu screen after the run"): the results of the ended run are held
//   to be of the run, not a screen of the menus: no notice over them. As tests/packs/wired-door.test.ts has it
//   ("The results stand over the ended run: still the run's things, still no notice").
// PICK 2 (game-plan/PACKS.md l.154 and l.159, "One notice"): ONE word of the first menu screen holds the notice's
//   words, and the notice is not on the first menu screen after the NEXT run (src/app/doorways/pack-pages.ts
//   l.84, "each given once"). How long it stays on the first is not asserted.
// PICK 3 (game-plan/GAME-PLAN-text.md l.532 and l.533, the two keys' words): the words are looked for INSIDE a
//   word of the screen, whole and with the pack's name as the text table fills them; a plate that sets them
//   beside other words in one line passes.
// PICK 4 (game-plan/PACKS.md l.170, "stand on"): what stands on a screen is read by tests/app/helpers.ts
//   `composed`, the core's view through the screen's binder and the composer. A notice laid by the page over
//   the core (src/app/game.ts) and not through the core's view is not seen by this file.
//
// No number of the game is typed here: the windows are config/showcase.json's, the words are the text table's,
// the packs are the test adapter's sample list.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { NOTICE_ADDED, NOTICE_REMOVED } from '../../src/packs/owned';
import { CONTROL } from '../../src/packs/view';
import { words } from '../../src/ui/words';
import { A, B, SHAPES, launched, pack, toPack } from '../packs/helpers';
import type { Phone } from '../packs/helpers';
import { READS_FILES_MS, RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, composed, toDefeat, windowOf } from './helpers';

/** Let what was asked of the store come back as far as it can (tests/packs/wired-door.test.ts, `turn`). */
const turn = (): Promise<void> => new Promise((done) => setTimeout(done));
/** The press that leaves a ride's results for the menus. */
const TO_MENUS = 'run.result.main_menu';
/** The press that pauses a ride (src/app/core.ts, `act`). */
const PAUSE = 'pause';
/** The test's own count of steps a ride takes after the store's word came, before the screen is read: no number of the game. */
const STEPS_AFTER_THE_WORD = 3;
/** The four windows by their names in config/showcase.json. */
const WINDOWS = SHAPES.map((shape) => shape.window);

/** The words of the notice of a pack added, and of a pack taken away, as the text table fills them. */
const addedWords = (id: string): string => words(NOTICE_ADDED, { pack: pack(id).name });
const removedWords = (id: string): string => words(NOTICE_REMOVED, { pack: pack(id).name });

/**
 * The real pages behind the real core. The pages go to the core WHOLE, as the page hands them
 * (src/app/game.ts: `packs: doors.packPages`), through a name and not a literal, so that the core may take of
 * them what it will: on main 57b00891 it takes `runStarts` and `runEnds` alone.
 */
function wired(p: Phone, window: string): Core {
  const pages = p.pages;
  return createCore({ window: windowOf(window), seed: SEED, packs: pages });
}
function ride(core: Core): void {
  core.openScreen('title', 'first_ride');
  expect(core.act('menu.title.ride')).toBeTruthy();
  core.step();
  expect(core.state()).not.toBeNull();
}
/** Every word the screen that stands shows, as the page composes it. */
const wordsShown = (core: Core): string[] =>
  composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
/** How many of the screen's words hold the notice's words. */
const told = (core: Core, notice: string): number => wordsShown(core).filter((w) => w.includes(notice)).length;

/** A phone on which pack A waits for approval (state 8) and pack B is owned, back on Main, behind a core. */
async function waitingForApproval(window: string): Promise<{ p: Phone; core: Core }> {
  const p = await launched();
  await toPack(p, A);
  p.store.next('pending');
  p.pages.act(CONTROL.buy);
  await p.pages.settled();
  p.pages.back();
  p.pages.back();
  return { p, core: wired(p, window) };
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
/** The ride to its Defeat, and its results left for the menus: the first menu screen after the run stands. */
function toFirstMenuScreen(core: Core): void {
  toDefeat(core);
  expect(core.state()!.run.end).not.toBeNull();
  core.act(TO_MENUS);
  expect(core.state()).toBeNull(); // no run stands: a screen of the menus
  expect(wordsShown(core).length).toBeGreaterThan(0); // the control: the screen's words are read
  expect(told(core, wordsShown(core)[0]!)).toBeGreaterThan(0); // and a word that stands on it is counted
}

interface Case { name: string; begin(window: string): Promise<{ p: Phone; core: Core }>; change(p: Phone, core: Core): Promise<void>; notice: string; key: string }
const CASES: Case[] = [
  { name: 'a pack approved while a ride is in flight (state 8, then 5)', begin: waitingForApproval, change: approvedInFlight, notice: addedWords(A), key: NOTICE_ADDED },
  { name: 'a pack refunded while a ride is in flight (state 10)', begin: async (window) => { const p = await launched(); return { p, core: wired(p, window) }; }, change: refundedInFlight, notice: removedWords(B), key: NOTICE_REMOVED },
];

describe('O206: the packs\' notices on a screen outside the pack pages (game-plan/PACKS.md l.170)', () => {
  it('the control: the two notices have words, with the pack\'s name in them', () => {
    expect(addedWords(A)).toContain(pack(A).name);
    expect(removedWords(B)).toContain(pack(B).name);
    expect(addedWords(A)).not.toBe(removedWords(A));
    expect(WINDOWS.length).toBeGreaterThan(0);
  }, READS_FILES_MS);

  for (const c of CASES) {
    describe(c.name, () => {
      it('the control: the pages owe the notice at the first menu screen after the run, to a core that takes none', async () => {
        const { p } = await c.begin(WINDOWS[0]!);
        // A core that is handed the run's two words alone, as tests/packs/wired-door.test.ts hands them.
        const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, packs: { runStarts: () => p.pages.runStarts(), runEnds: () => p.pages.runEnds() } });
        ride(core);
        await c.change(p, core);
        toFirstMenuScreen(core);
        expect(p.pages.takeNotices()).toEqual([{ key: c.key, vars: { pack: pack(c.key === NOTICE_ADDED ? A : B).name } }]);
      }, RIDES_LOOP_MS);

      for (const window of WINDOWS) {
        it(`${window}: NO notice stands over the ride, over the Pause, or over the results of the ended run`, async () => {
          const { p, core } = await c.begin(window);
          ride(core);
          expect(told(core, c.notice)).toBe(0);
          await c.change(p, core);
          expect(core.state()!.run.end).toBeNull(); // the ride is in flight
          expect(told(core, c.notice), 'over the ride').toBe(0);
          core.act(PAUSE);
          core.step();
          expect(core.state()!.run.pause).not.toBeNull(); // the control: the Pause stands
          expect(told(core, wordsShown(core)[0]!)).toBeGreaterThan(0); // the control: a word of the Pause is counted
          expect(told(core, c.notice), 'over the Pause').toBe(0);
          toDefeat(core); // resumes the Pause first
          expect(core.state()!.run.end).not.toBeNull();
          expect(told(core, wordsShown(core)[0]!)).toBeGreaterThan(0); // the control: a word of the results is counted
          expect(told(core, c.notice), 'over the results').toBe(0);
        }, RIDES_LOOP_MS);

        it(`${window}: THE NOTICE STANDS ON THE FIRST MENU SCREEN AFTER THE RUN, one time`, async () => {
          const { p, core } = await c.begin(window);
          ride(core);
          await c.change(p, core);
          toFirstMenuScreen(core);
          expect(wordsShown(core).some((w) => w.includes(c.notice)), `"${c.notice}" among the words of ${core.screen().id}`).toBe(true);
          expect(told(core, c.notice)).toBe(1); // "One notice" (PACKS.md l.154, l.159)
        }, RIDES_LOOP_MS);

        it(`${window}: the notice is told once: it is not on the first menu screen after the NEXT run`, async () => {
          const { p, core } = await c.begin(window);
          ride(core);
          await c.change(p, core);
          toFirstMenuScreen(core);
          expect(told(core, c.notice), 'after the run in which the word came').toBe(1);
          ride(core);
          toFirstMenuScreen(core);
          expect(told(core, c.notice), 'after the next run').toBe(0);
        }, RIDES_LOOP_MS);
      }
    });
  }
});
