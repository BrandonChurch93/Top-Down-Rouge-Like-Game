// ROWS O2870 AND O3034 (the lead's fr8r191 and fr8r192 of Dec 11, 2026, 1:06 and 1:21 AM MT): THE PAUSE OF A
// PAGE THAT LOST THE CLAIM TO ANOTHER PAGE (the old tab after a Take over). Row O2870, RULED that night, on exact
// rules H6 and the text table:
//   (a) RESUME and RESTART are dimmed, with the banner as their one reason line;
//   (b) the banner with Take over stands outside the panel (rule BN);
//   (c) LEAVE is live and leaves AT ONCE to the read-only Main: no prompt of End the run, no receipt, no word
//       of gold kept, the store not moved, and the taker still resumes the ride.
// Row O3034, the scaffold builder's PICK inside his piece (his mail of Dec 11, 2026, 1:50 AM MT; the lead's
// fr8r192 (2) gave him the pick):
//   (d) the key legend's pair of the key that resumes (the cap `Esc` and its word, of `key legend 1` in the
//       Pause's files) is LEFT OUT while RESUME takes no press; the other pairs of the legend stand where
//       composed, nothing moved into its place. His grounds: LR242 (5), "the key legend names the key with the
//       word"; there the key does nothing (H6); a dim pair would be a second dimmed thing owing a reason line
//       (DR); SCREENS-menus.md l.544, "not a disabled Resume".
//
// THE PLAN (READ on main caf5e0f3, the lines unchanged on the head under this file):
//   game-plan/GAME-PLAN-exact-rules.md l.129, H6: "Other tabs show `Dusk Knight is open in another tab` and can
//     view the last saved menu and settings read-only; starting, resuming, buying, importing, exporting new
//     progress or deleting is disabled there. ... Losing the claim pauses the run and prevents any later change
//     to its shared profile, including a second settlement."; l.226, J20: "A is paused and its click cannot
//     write, pay or mutate the shared profile";
//   game-plan/GAME-PLAN-text.md l.393, `menu.save.other_tab`, and game-plan/LEAD-RULINGS.md l.445, rule DR as
//     changed by LR500: "on a view where the banner of rule BN stands, the banner is the one reason line for
//     everything its condition dims, and the sentence is not drawn a second time";
//   game-plan/SCREENS-menus.md l.511, rule BN: "Over a prompt it stands outside the prompt (LR365)".
// THE CODE (READ, src/app/core.ts): `RIDES_ON` (RESUME and RESTART "drawn dead and take no press" on a page
// that reads only); `run.pause.leave` asks the Leave prompt on every page.
//
// HELD HERE, on the real core and the screens composed as the page composes them (tests/app/helpers.ts
// `composed`), in every window, on two pages of one browser over one store (tests/app/banner-laid.test.ts, the
// same making): page A rides the first ride to the HUD, page B takes the profile over, A steps once and stands
// on its Pause.
//   CONTROL  A reads only, stands on the Pause, and the banner with its offer stands on it;
//   (a)      RESUME and RESTART are drawn dead and take no press: the screen stays, the ride's clock stands;
//            the banner's sentence is drawn once and no more;
//   (b)      held in tests/app/banner-over-frame.test.ts (row O3033, the app builder's, with row O3019): the
//            banner's plate meets no piece of the panel's frame; moved there so that row has one file;
//   (c) 1    LEAVE is drawn live;
//   (c) 2    OWED: one press of LEAVE and the next step show Main, read-only (what H6 shuts there is dead, the
//            banner stands), with no control of the Leave prompt or of End the run offered and none of their
//            words drawn on the way;
//   (c) 3    by whatever road the page reaches Main (today: END THE RUN and its confirm), the store holds what
//            it held byte for byte, the profile holds no receipt and the gold it held, and Main draws no word
//            of gold kept;
//   (c) 4    and the taker still resumes that ride: its Main offers the card, the panel's RESUME brings its
//            Pause at the tick the old page stood at, and its RESUME rides on.
//   (d) CONTROL  in a window that has its keyboard (not a touch window: src/app/core.ts l.1338), the Pause of
//            a page that holds the claim draws the legend: the pair of RESUME and one pair more at the least;
//   (d) OWED there the old page draws no cap of the key that resumes and no legend word of RESUME; the other
//            pairs are the ones a page that holds the claim draws, the same caps and words in their order
//            (not how far across: since Dec 11, 2026 the old page is laid from the Pause's file composed with
//            the room under the banner, src/ui/binders/g2/banner-room.ts, and the holder's from the calm file);
//   (d) touch    in a touch window told of a keyboard (`setAttached`) the old page draws no pair of RESUME.
// MEASURED on the scaffold builder's 249cff96 (agent/signs-b-b319; the head under this file), Dec 11, 2026:
//   (c) 2 red in all four windows: LEAVE opens the Leave prompt (SAVE AND LEAVE dead, END THE RUN live), END THE
//         RUN opens "END THE RUN?" with the line of gold kept, and only its confirm goes to Main;
//   (d) red on the computer, the one window with its own keyboard: the old page draws the cap `Esc` and the
//         word of RESUME as a page that holds the claim does, under a RESUME that takes no press; green in the
//         three touch windows, where a Pause told of a keyboard draws no cap of the legend at all, on either
//         page (MEASURED; whether one is owed there by the layouts' note is not this row's);
//   the rest green: plain tests, so a cure that moves the store, pays, or shuts the taker out is caught.
// (c) 2 IS CURED (the scaffold builder, src/app/core.ts `leftAtOnce`, in the sha that made it a plain test and
// took its row out): what is said of (c) 2 as OWED and red, above and below, is of the head before that cure.
// (d) IS CURED (the scaffold builder, src/ui/compose.ts `shutPairs`, lines lent by the screens and app builder,
// in the sha that made it a plain test and took its row out): what is said of (d) as OWED and red, above and
// below, is of the head before that cure.
// Each red is an expected fail with its row in tests/tools/skips.list.ts. The cures of (c) 2 and of (d) are the
// scaffold builder's (the line of (d) is the Pause's laying in src/ui: he asks its owner's yes). (b) is the app
// builder's, row O3033: the room under the banner is owed by the composer of the panel (the lead's sb43 and his
// fr8r192).
// NOT HELD HERE: how far DOWN the legend stands (row O3033's cure may move the panel under the banner); the
// tab keys' caps; a controller's legend; the crest and the words of the Pause under the banner (row O3019,
// tests/app/banner-over-head.test.ts); real taps and keys; the built page. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { RESUME_CARD, SHUT_READ_ONLY } from '../../src/ui/binders/main_menu';
import { OFFERS, SAYS } from '../../src/ui/binders/save_notices';
import type { Control, Item } from '../../src/ui/compose';
import { BANNER_PART } from '../../src/ui/save-banner';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';
import type { Page } from './save/web';

/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const HUD = 'hud';
const MAIN = 'main_menu';
const OTHER_TAB = 'other_tab';
const RESUME = 'run.pause.resume';
const RESTART = 'run.pause.restart';
const LEAVE = 'run.pause.leave';
/** The controls of the Leave prompt and of End the run (src/ui/binders/pause.ts; the text table's keys). */
const ASKS = ['run.pause.leave_save_btn', 'run.pause.leave_end_btn', 'run.pause.leave_cancel'] as const;
const END_THE_RUN = 'run.pause.leave_end_btn';
/** The head words of the two prompts (the text table's keys). */
const ASK_HEADS = ['run.pause.leave_title', 'run.pause.end_title'] as const;
/** The taker's road from its Title to the ride (the controls' names). */
const TAKER_ROAD = ['menu.title.main_menu', RESUME_CARD, 'menu.resume.resume'] as const;
/** The presses the road of today takes from LEAVE to Main, and one over (a count of this file: the prompt's END THE RUN, its confirm). */
const ROAD_PRESSES = ['end the run', 'its confirm', 'one over'].length;

const partOf = (item: Item): string | undefined => (item.kind === 'text' ? undefined : item.piece?.part);
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : []));
const controls = (core: Core): Control[] => composed(core).controls;
const control = (core: Core, id: string): Control | undefined => controls(core).find((c) => c.id === id);
const SENTENCE = words(SAYS[OTHER_TAB]!);
/** The store as it lies: each key with its bytes. */
const lies = (kept: Map<string, string>): [string, string][] => [...kept.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
/** The first figure of a drawn line: the line of gold kept is the text table's `run.pause.leave_end_desc` with a sum in it. */
const digits = /\d+/;

/**
 * The pairs of the key legend as drawn: a cap (a piece of the kit with its letters in the same box) and the
 * bare word that follows it on the cap's rows, to its right.
 */
interface Pair { cap: string; word: string; x: number }
function legend(core: Core): Pair[] {
  const items = composed(core).items;
  return items.flatMap((plate, i) => {
    const letters = items[i + 1];
    const word = items[i + 2];
    if (partOf(plate) === undefined || letters?.kind !== 'text' || word?.kind !== 'text') return [];
    const same = (['x', 'y', 'width', 'height'] as const).every((side) => letters.rect[side] === plate.rect[side]);
    const onRows = word.rect.y === plate.rect.y && word.rect.height === plate.rect.height && word.rect.x >= plate.rect.x + plate.rect.width;
    return same && onRows ? [{ cap: letters.text, word: word.text, x: plate.rect.x }] : [];
  });
}
const RESUMES = words(RESUME);
/** The windows that have their own keyboard (src/app/core.ts l.1338: "a touch window has what was told it"). */
const KEYED = WINDOWS.filter((name) => !windowOf(name).touch);

interface At { core: Core; a: Page; b: Page; store: ReturnType<typeof lastingStore>; window: string }
/**
 * The old page on its Pause: page A rides to the HUD, page B takes the profile, A steps once (tests/app/
 * banner-laid.test.ts `fresh`, `toHud`, `taken`; tests/app/banner-grounds.test.ts l.196, floor reader 6's road).
 * With `taken: false` page B opens and takes nothing: the Pause of a page that holds the claim, by the same road.
 */
async function oldPause(window: string, with_: { keyboard?: boolean; taken?: boolean } = {}): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const a = await openPage(faultyDoor(store.door()), web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
  if (with_.keyboard === true) core.setAttached({ keyboard: true });
  expect(core.act(RIDE)).not.toBe('none');
  let steps = 0;
  while (core.screen().id !== HUD && steps < core.data.stepHz * core.data.stepHz) { core.step(); steps += 1; }
  expect(core.screen().id).toBe(HUD);
  core.step();
  const b = await openPage(store.door(), web.tab());
  if (with_.taken !== false) {
    expect((await within(b.saves.takeOver())).status).toBe('saved');
    expect(a.saves.status()).toBe('elsewhere');
  }
  core.step();
  if (core.screen().id !== PAUSE) { expect(core.act(PAUSE)).toBe('input'); core.step(); }
  expect(core.screen().id).toBe(PAUSE);
  return { core, a, b, store, window };
}
/** Main as H6 leaves it to a page that reads only: what it shuts is dead, and the banner stands. */
function readOnlyMain(core: Core): void {
  expect(core.screen().id).toBe(MAIN);
  expect(control(core, RESUME_CARD), 'the card of the saved ride is drawn').toBeDefined();
  for (const id of SHUT_READ_ONLY) { const c = control(core, id); if (c !== undefined) expect(c.enabled, `${id} is dead on a page that reads only`).toBe(false); }
  expect(texts(core), 'the banner stands on Main').toContain(SENTENCE);
}
/** LEAVE pressed, and on to Main by the road the page offers: END THE RUN wherever it is live, no more presses than today's road. */
function leaveToMain(core: Core): void {
  expect(core.act(LEAVE)).not.toBe('none');
  core.step();
  for (let n = 0; core.screen().id !== MAIN && n < ROAD_PRESSES; n += 1) { core.act(END_THE_RUN); core.step(); }
  expect(core.screen().id).toBe(MAIN);
}

describe('row O2870: the Pause of a page that lost the profile to another page', () => {
  for (const window of WINDOWS) {
    it(`${window}: CONTROL: the old page reads only, stands on its Pause, and the banner with its offer stands on it`, async () => {
      const at = await oldPause(window);
      expect(at.core.saveStands()).toBe('elsewhere');
      expect(texts(at.core)).toContain(SENTENCE);
      for (const offer of OFFERS[OTHER_TAB]) expect(control(at.core, offer)?.enabled, `${offer} is offered live`).toBe(true);
      expect(composed(at.core).items.some((item) => partOf(item) === BANNER_PART)).toBe(true);
    }, RIDES_LOOP_MS);

    it(`${window}: (a) RESUME and RESTART are drawn dead and take no press; the banner is their one reason line, drawn once`, async () => {
      const at = await oldPause(window);
      const tick = at.core.state()!.clock.tick;
      for (const id of [RESUME, RESTART]) {
        expect(control(at.core, id)?.enabled, `${id} is drawn dead`).toBe(false);
        expect(at.core.act(id), `${id} takes no press`).toBe('none');
        at.core.step();
        expect(at.core.screen().id).toBe(PAUSE);
      }
      for (let n = 0; n < at.core.data.stepHz; n += 1) at.core.step();
      expect(at.core.state()!.clock.tick, 'the ride of the old page stands').toBe(tick);
      expect(texts(at.core).filter((text) => text === SENTENCE), 'DR by LR500: "the sentence is not drawn a second time"').toHaveLength(1);
    }, RIDES_LOOP_MS);

    it(`${window}: (c) 1: LEAVE is drawn live`, async () => {
      const at = await oldPause(window);
      expect(control(at.core, LEAVE)?.enabled).toBe(true);
    }, RIDES_LOOP_MS);

    it(`${window}: (c) 2: LEAVE leaves at once to the read-only Main: no prompt asked, no word of End the run or of gold kept`, async () => {
      const at = await oldPause(window);
      expect(at.core.act(LEAVE)).not.toBe('none');
      at.core.step();
      const offered = controls(at.core).map((c) => c.id);
      for (const ask of ASKS) expect(offered, `${ask} is not offered`).not.toContain(ask);
      for (const head of ASK_HEADS) expect(texts(at.core), `"${words(head)}" is not asked`).not.toContain(words(head));
      readOnlyMain(at.core);
    }, RIDES_LOOP_MS);

    it(`${window}: (c) 3: on to Main by the road the page offers: the store not moved, no receipt, the gold as it was, no word of gold kept on Main`, async () => {
      const at = await oldPause(window);
      const before = { store: lies(at.store.kept), receipts: Object.keys(at.b.saves.account().receipts), gold: at.b.saves.account().gold };
      const lineOf = (amount: string): string => words('run.pause.leave_end_desc', { amount });
      leaveToMain(at.core);
      readOnlyMain(at.core);
      expect(lies(at.store.kept), 'H6: "prevents any later change to its shared profile"').toEqual(before.store);
      expect(Object.keys(at.a.saves.account().receipts), 'H6: no "second settlement": the old page holds no receipt').toEqual(before.receipts);
      expect(Object.keys(at.b.saves.account().receipts), 'and the taker holds none').toEqual(before.receipts);
      expect(at.b.saves.account().gold, 'nothing is paid').toBe(before.gold);
      for (const text of texts(at.core)) {
        const sum = digits.exec(text)?.[0];
        expect(sum !== undefined && text === lineOf(sum), `Main draws no word of gold kept ("${text}")`).toBe(false);
      }
    }, RIDES_LOOP_MS);

    it(`${window}: (c) 4: after the old page left, the taker still resumes the ride, at the tick the old page stood at, and rides on`, async () => {
      const at = await oldPause(window);
      const tick = at.core.state()!.clock.tick;
      leaveToMain(at.core);
      expect(at.b.saves.canResume(), 'the taker can resume').toBe(true);
      const taker = createCore({ window: windowOf(window), seed: SEED, saves: at.b.saves, modules: quietField });
      for (const press of TAKER_ROAD) {
        expect(control(taker, press)?.enabled, `${press} is live on the taker's ${taker.screen().id}`).toBe(true);
        expect(taker.act(press)).not.toBe('none');
        taker.step();
      }
      expect(taker.screen().id).toBe(PAUSE);
      const resumed = taker.state()!.clock.tick;
      expect(resumed, 'the saved ride, no further than the old page rode it').toBeLessThanOrEqual(tick);
      expect(control(taker, RESUME)?.enabled, 'RESUME is live on the taker').toBe(true);
      expect(taker.act(RESUME)).toBe('input');
      for (let n = 0; n < taker.data.stepHz; n += 1) taker.step();
      expect(taker.screen().id).toBe(HUD);
      expect(taker.state()!.clock.tick, 'the ride goes on').toBeGreaterThan(resumed);
    }, RIDES_LOOP_MS);

    if (!KEYED.includes(window)) {
      it(`${window}: (d) a touch window told of a keyboard: the old page draws no legend pair of the key that resumes`, async () => {
        const at = await oldPause(window, { keyboard: true });
        expect(control(at.core, RESUME)?.enabled, 'RESUME is drawn dead').toBe(false);
        expect(legend(at.core).filter((pair) => pair.word === RESUMES), `no legend word "${RESUMES}"`).toEqual([]);
      }, RIDES_LOOP_MS);
      continue;
    }

    it(`${window}: (d) CONTROL: the Pause of a page that holds the claim draws the legend: the pair of RESUME and one more at the least`, async () => {
      const calm = await oldPause(window, { taken: false });
      expect(calm.core.saveStands()).not.toBe('elsewhere');
      expect(control(calm.core, RESUME)?.enabled, 'RESUME is live there').toBe(true);
      const pairs = legend(calm.core);
      expect(pairs.filter((pair) => pair.word === RESUMES), `the pair of "${RESUMES}"`).toHaveLength(1);
      expect(pairs.filter((pair) => pair.word !== RESUMES).length, 'the other pairs').toBeGreaterThan(0);
    }, RIDES_LOOP_MS);

    it(`${window}: (d) OWED (row O3034): while RESUME takes no press the legend's pair of the key that resumes is left out; the other pairs stand as on a page that holds the claim`, async () => {
      const calm = legend((await oldPause(window, { taken: false })).core);
      const key = calm.find((pair) => pair.word === RESUMES)!.cap;
      const at = await oldPause(window);
      expect(control(at.core, RESUME)?.enabled, 'RESUME is drawn dead').toBe(false);
      const old = legend(at.core);
      expect(old.filter((pair) => pair.word === RESUMES), `no legend word "${RESUMES}"`).toEqual([]);
      expect(old.filter((pair) => pair.cap === key), `no cap "${key}"`).toEqual([]);
      // The old page is laid from the Pause's file composed with the room under the banner (src/ui/binders/g2/
      // banner-room.ts), the holder's page from the calm file: where a pair stands is each file's composer's. That
      // no pair moves into the place of the one left out is held on the files (tests/app/legend-pair-shut.test.ts (1)).
      const said = (pairs: Pair[]): string[] => pairs.map((pair) => `${pair.cap} ${pair.word}`);
      expect(said(old), 'the other pairs: the same caps and words, in their order').toEqual(said(calm.filter((pair) => pair.word !== RESUMES)));
    }, RIDES_LOOP_MS);
  }
});
