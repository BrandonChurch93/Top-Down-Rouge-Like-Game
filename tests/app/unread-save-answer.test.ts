// THE VIEW OF A SAVE THIS BUILD CANNOT READ ANSWERS A PRESS ON EXPORT CODE IN WORDS (the keeper's row O3134; the
// lead's ruling sb59 (2) of Dec 11, 2026, 8:00 AM MT, on floor reader 4's reading of the four picks of row O3100:
// "picks 1, 3 and 4 stand as built; pick 2 is cured: the button stays as drawn and the press on EXPORT CODE is
// answered in words on the view (the line of menu.save.export_done where a code was made, one new sentence where
// nothing reads; his sentence is a working pick of words)").
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.135, H9: "offer an export of what can be read, playing in
// memory, or an explicit reset, the export first and in focus". game-plan/GAME-PLAN-text.md l.383:
// `menu.save.export_done`, "Save code copied.", "After Export". game-plan/SCREENS-menus.md l.550: the view's one
// sentence and its three worded buttons.
//
// BEFORE THE CURE (pick 2 of O3100, tests/app/unread-save-road.test.ts): where nothing of the store reads the
// press did nothing and the view said nothing; where a code was made and copied the view said nothing either.
//
// WHAT IS HELD HERE: what the page shows after the press, as the page composes it. Where a code was made the
// line stands when the page says the copy was made (`Core.exported`, as the Settings' line does), and not before:
// "copied" is said of a copy. Where nothing reads the sentence stands at the press. The two stores are made as
// in tests/app/unread-save-road.test.ts. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { NOTICE_DEED, unreadOf } from '../../src/app/trouble';
import { CANCEL, GO_ON, STEPS, screens as DELETE_SCREENS } from '../../src/ui/binders/delete_save';
import { GROUNDS, OFFERS, SAYS, noticeMoment, press as pressNotice, screens as NOTICE_SCREENS } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { Focus } from '../../src/app/inputs/intents';
import { hasWords, words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, handLimit, quietField, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage, rules, unanswered, until } from './save/web';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The time one case may take, in ms: a short ride and two pages; a test's patience, not a number of the game. */
const CASE_MS = RIDES_LOOP_MS;
const TITLE = 'title';
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
const NOTICE = NOTICE_SCREENS[0];
const GROUND = GROUNDS[0];
const DELETE = DELETE_SCREENS[0];
/** The line after an Export (GAME-PLAN-text.md l.383), and the sentence where nothing of the store reads (the data's marked pick, row O3134). */
const COPIED = 'menu.save.export_done';
const NOTHING = 'menu.save.export_none';
const TROUBLES_UNREAD: readonly Trouble[] = ['newer', 'damaged'];

const offersOf = (trouble: Trouble): { exportCode: string; playOn: string; erase: string } => {
  const [exportCode, playOn, erase] = OFFERS[trouble];
  return { exportCode: exportCode!, playOn: playOn!, erase: erase! };
};
const says = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(key));
/** Every control of the screen as it is composed: where it lies, whether it takes a press. */
const controls = (core: Core): unknown => composed(core).controls;
/** Everything drawn that is no word: the panel, the buttons' plates, the backdrop. */
const drawn = (core: Core): unknown => composed(core).items.filter((item) => item.kind !== 'text');
/** The words on the screen but the view's own sentence and the answers: the head and the three buttons' words. */
const otherWords = (core: Core, trouble: Trouble): unknown => {
  const own = [SAYS[trouble]!, COPIED, NOTHING].map((key) => words(key));
  return composed(core).items.filter((item) => item.kind === 'text' && !own.includes(item.text));
};
const focus = (core: Core): string | null => new Focus().on(core.screen(), composed(core).controls);

/** A store a first page left: its first ride paused, so the account and the ride are written. */
async function leftStore(window: string): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  const first = createSaves({ door: memoryDoor(map) });
  await first.open();
  const rider = createCore({ window: windowOf(window), seed: SEED, saves: first });
  rider.act(RIDE);
  for (let n = 0; rider.screen().id !== HUD && n < handLimit(); n++) rider.step();
  rider.step();
  rider.act(PAUSE);
  rider.step();
  await first.retry();
  expect(map.size, 'the first page wrote its save').toBeGreaterThan(0);
  return map;
}
/** A page opened on a store it cannot read: one a build one version up wrote (`newer`), or one whose records are cut short (`damaged`). */
async function pageOn(window: string, trouble: Trouble): Promise<{ map: Map<string, string>; before: Map<string, string>; saves: Saves; core: Core; handed: string[] }> {
  const map = await leftStore(window);
  if (trouble === 'damaged') for (const [key, value] of [...map]) map.set(key, value.slice(0, Math.floor(value.length / 2)));
  const before = new Map(map);
  const rules = readSaveRules();
  const saves = createSaves(trouble === 'newer' ? { door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion - 1 } } : { door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  const handed: string[] = [];
  core.onExport = (code) => { handed.push(code); };
  return { map, before, saves, core, handed };
}
const viewOf = (trouble: Trouble): { id: string; moment: string | null } => ({ id: NOTICE, moment: noticeMoment(trouble, GROUND) });

describe('the words of the two answers are the data\'s', () => {
  it('the line after an Export and the sentence where nothing reads are each a line of the data, and neither is a sentence the view says of itself', () => {
    for (const key of [COPIED, NOTHING]) {
      expect(hasWords(key), key).toBe(true);
      for (const trouble of TROUBLES_UNREAD) expect(words(key), key).not.toBe(words(SAYS[trouble]!));
    }
    expect(words(NOTHING)).not.toBe(words(COPIED));
  });
});

describe('a code was made (a save of a newer version): the view says the line after an Export when the page says the copy was made', () => {
  for (const window of WINDOWS) {
    it(`${window}: the press hands the code and the view is as it was; the copy made, "${words(COPIED)}" stands on the view, the three buttons as drawn and the export in focus; the store is as it was`, async () => {
      const { before, map, saves, core, handed } = await pageOn(window, 'newer');
      const offers = offersOf('newer');
      expect(core.screen()).toEqual(viewOf('newer'));
      expect(says(core, SAYS.newer!), 'what the test stands on: the view says why').toBe(true);
      expect(says(core, COPIED), 'nothing is said of a copy before a press').toBe(false);
      const was = { controls: controls(core), drawn: drawn(core), words: otherWords(core, 'newer'), focus: focus(core) };
      expect(was.focus).toBe(offers.exportCode);
      // The press: the code is handed to the page, which lays it on the clipboard. Nothing is copied yet.
      expect(core.act(offers.exportCode)).toBe('screen');
      expect(handed).toEqual([saves.readableExport()]);
      expect(says(core, COPIED), 'nothing is said of a copy before the page says it was made').toBe(false);
      expect(says(core, SAYS.newer!)).toBe(true);
      // The page says the copy was made.
      core.exported(true);
      expect(core.screen(), 'the view stays').toEqual(viewOf('newer'));
      expect(says(core, COPIED), `the view says "${words(COPIED)}"`).toBe(true);
      expect(says(core, NOTHING)).toBe(false);
      // The button stays as drawn, and so does all else of the view: its panel, its head, its three buttons, the focus.
      expect(controls(core), 'every control as it was').toEqual(was.controls);
      expect(drawn(core), 'everything drawn that is no word as it was').toEqual(was.drawn);
      expect(otherWords(core, 'newer'), 'the head and the buttons\' words as they were').toEqual(was.words);
      expect(focus(core), 'the export in focus').toBe(was.focus);
      // A second press hands the code again, and the line stands.
      expect(core.act(offers.exportCode)).toBe('screen');
      expect(handed).toEqual([saves.readableExport(), saves.readableExport()]);
      expect(says(core, COPIED)).toBe(true);
      // Back is no way on still.
      expect(core.act(BACK)).toBe('none');
      expect(core.screen()).toEqual(viewOf('newer'));
      await saves.retry();
      expect(map, 'the store is as it was').toEqual(before);
    }, CASE_MS);
  }

  it('the copy refused: the view says nothing of a copy', async () => {
    const { core, handed } = await pageOn(WINDOWS[0]!, 'newer');
    expect(core.act(offersOf('newer').exportCode)).toBe('screen');
    expect(handed).toHaveLength(1);
    core.exported(false);
    expect(core.screen()).toEqual(viewOf('newer'));
    expect(says(core, COPIED)).toBe(false);
    expect(says(core, NOTHING)).toBe(false);
    expect(says(core, SAYS.newer!)).toBe(true);
  }, CASE_MS);
});

describe('nothing of the store reads (a damaged save): the press is answered at once, in the sentence of its own', () => {
  for (const window of WINDOWS) {
    it(`${window}: no code is handed; "${words(NOTHING)}" stands on the view, the three buttons as drawn and live, the export in focus; the store is as it was`, async () => {
      const { before, map, saves, core, handed } = await pageOn(window, 'damaged');
      const offers = offersOf('damaged');
      expect(saves.readableExport(), 'what the test stands on: nothing of the cut records reads').toBeNull();
      expect(core.screen()).toEqual(viewOf('damaged'));
      expect(says(core, SAYS.damaged!), 'what the test stands on: the view says why').toBe(true);
      expect(says(core, NOTHING), 'nothing is said before a press').toBe(false);
      const was = { controls: controls(core), drawn: drawn(core), words: otherWords(core, 'damaged'), focus: focus(core) };
      expect(was.focus).toBe(offers.exportCode);
      expect(core.act(offers.exportCode), 'the press changes what the screen shows').toBe('screen');
      expect(handed, 'no code is handed').toEqual([]);
      expect(core.screen(), 'the view stays').toEqual(viewOf('damaged'));
      expect(says(core, NOTHING), `the view says "${words(NOTHING)}"`).toBe(true);
      expect(says(core, COPIED), 'nothing was copied, and nothing says so').toBe(false);
      expect(controls(core), 'every control as it was: the button stays as drawn, and live').toEqual(was.controls);
      expect(drawn(core), 'everything drawn that is no word as it was').toEqual(was.drawn);
      expect(otherWords(core, 'damaged'), 'the head and the buttons\' words as they were').toEqual(was.words);
      expect(focus(core), 'the export in focus').toBe(was.focus);
      // The page's word of a copy is of no code of this view: the sentence stands.
      core.exported(true);
      expect(says(core, NOTHING)).toBe(true);
      expect(says(core, COPIED)).toBe(false);
      // A second press: the same answer.
      expect(core.act(offers.exportCode)).toBe('screen');
      expect(handed).toEqual([]);
      expect(says(core, NOTHING)).toBe(true);
      await saves.retry();
      expect(map, 'the store is as it was').toEqual(before);
    }, CASE_MS);
  }
});

describe('the answer is the view\'s alone, and stands while the view does', () => {
  for (const trouble of TROUBLES_UNREAD) {
    const answer = trouble === 'newer' ? COPIED : NOTHING;
    const answered = async (): Promise<Awaited<ReturnType<typeof pageOn>>> => {
      const page = await pageOn(WINDOWS[0]!, trouble);
      expect(page.core.act(offersOf(trouble).exportCode)).toBe('screen');
      if (trouble === 'newer') page.core.exported(true);
      expect(says(page.core, answer), 'what the test stands on: the view has answered').toBe(true);
      return page;
    };

    it(`${trouble}: the Delete opened over the view does not say it, and shows each of its steps as over a view that answered nothing; back on the view it stands still`, async () => {
      const { core } = await answered();
      const { core: plain } = await pageOn(WINDOWS[0]!, trouble);
      expect(core.act(offersOf(trouble).erase)).toBe('screen');
      expect(plain.act(offersOf(trouble).erase)).toBe('screen');
      expect(core.screen().id).toBe(DELETE);
      expect(says(core, answer), 'the Delete says none of it').toBe(false);
      const first = composed(core).items;
      expect(first, 'step one as over a view that answered nothing').toEqual(composed(plain).items);
      expect(core.view(), 'the Delete is handed its own view, none of the answer').toEqual(plain.view());
      expect(core.act(GO_ON[STEPS[0]!])).toBe('screen');
      expect(plain.act(GO_ON[STEPS[0]!])).toBe('screen');
      expect(composed(core).items, 'what the test stands on: step two is not step one').not.toEqual(first);
      expect(composed(core).items, 'step two as over a view that answered nothing').toEqual(composed(plain).items);
      expect(core.view()).toEqual(plain.view());
      // Cancel leads a step back, and from the first step to the view.
      expect(core.act(CANCEL)).toBe('screen');
      expect(core.screen().id).toBe(DELETE);
      expect(composed(core).items, 'step one again').toEqual(first);
      expect(core.act(CANCEL)).toBe('screen');
      expect(core.screen()).toEqual(viewOf(trouble));
      expect(says(core, answer), 'the view says it still').toBe(true);
    }, CASE_MS);

    it(`${trouble}: after PLAY WITHOUT SAVING the Title says none of it, and a copy told there shows nothing on it`, async () => {
      const { core } = await answered();
      expect(core.act(offersOf(trouble).playOn)).toBe('screen');
      expect(core.screen().id).toBe(TITLE);
      expect(says(core, answer)).toBe(false);
      const was = composed(core).items;
      core.exported(true);
      expect(core.screen().id).toBe(TITLE);
      expect(composed(core).items, 'the Title as it was').toEqual(was);
    }, CASE_MS);

    it(`${trouble}: the view shown anew from outside has answered nothing, from the answered view and after PLAY WITHOUT SAVING`, async () => {
      for (const left of [false, true]) {
        const { core } = await answered();
        if (left) expect(core.act(offersOf(trouble).playOn)).toBe('screen');
        core.openLive(NOTICE, noticeMoment(trouble, GROUND)!);
        expect(core.screen(), `${left}`).toEqual(viewOf(trouble));
        expect(says(core, SAYS[trouble]!), `${left}: its own sentence`).toBe(true);
        expect(says(core, answer), `${left}: and no answer`).toBe(false);
      }
    }, CASE_MS);

    it(`${trouble}: the next launch on the same store opens the view with its own sentence, and no answer`, async () => {
      const { map, saves } = await answered();
      await saves.retry();
      const rules = readSaveRules();
      const again = createSaves(trouble === 'newer' ? { door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion - 1 } } : { door: memoryDoor(map) });
      await again.open();
      const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves: again });
      expect(core.screen()).toEqual(viewOf(trouble));
      expect(says(core, SAYS[trouble]!)).toBe(true);
      expect(says(core, answer)).toBe(false);
    }, CASE_MS);
  }

  it('a copy told while the Delete stands over the view (the page\'s answer came late): the view, come back to, says nothing of a copy', async () => {
    const { core, handed } = await pageOn(WINDOWS[0]!, 'newer');
    const offers = offersOf('newer');
    expect(core.act(offers.exportCode)).toBe('screen');
    expect(handed).toHaveLength(1);
    expect(core.act(offers.erase)).toBe('screen');
    expect(core.screen().id).toBe(DELETE);
    core.exported(true);
    expect(core.screen().id).toBe(DELETE);
    expect(core.act(CANCEL)).toBe('screen');
    expect(core.screen()).toEqual(viewOf('newer'));
    expect(says(core, COPIED)).toBe(false);
    expect(says(core, SAYS.newer!)).toBe(true);
  }, CASE_MS);

  it('a view that stands anew after the launch has answered nothing: the answer of the view that gave way is not said on it', async () => {
    // The page alone with a damaged store stands on the view and is answered; the profile goes to another page
    // and the view gives way; this page takes the profile back, finds the store unread, and the view stands anew.
    const store = lastingStore();
    const web = browser();
    const writer = await openPage(store.door(), web.tab());
    expect((await writer.saves.changeAccount((draft) => { draft.gold = 1; })).saved).toBe(true);
    writer.tab.end();
    for (const [key, value] of [...store.kept]) store.kept.set(key, value.slice(0, Math.floor(value.length / 2)));
    const page = await openPage(store.door(), web.tab(), rules);
    expect(page.saves.status(), 'the page is alone with the store').toBe('saved');
    const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves: page.saves, modules: quietField });
    expect(core.screen()).toEqual(viewOf('damaged'));
    expect(core.act(offersOf('damaged').exportCode)).toBe('screen');
    expect(says(core, NOTHING), 'what the test stands on: the view has answered').toBe(true);
    const other = await openPage(store.door(), web.tab(), rules);
    await unanswered(web, other.saves.takeOver());
    await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
    expect(core.banner(), 'the view gave way to the other tab\'s notice').toBe('other_tab');
    expect(core.screen().id).toBe(TITLE);
    const takeOver = OFFERS.other_tab.find((id) => { const step = pressNotice({ trouble: 'other_tab', ground: GROUND }, id); return step !== null && step.kind === 'deed' && step.deed.type === NOTICE_DEED.takeOver; })!;
    expect(core.act(takeOver), 'Take over is taken').toBe('screen');
    await until(() => page.saves.status() === 'saved', 'the page takes the profile back');
    await page.saves.retry();
    expect(core.screen(), 'the view stands anew').toEqual(viewOf('damaged'));
    expect(says(core, SAYS.damaged!), 'with its own sentence').toBe(true);
    expect(says(core, NOTHING), 'and no answer').toBe(false);
  }, CASE_MS);

  it('a page with no save, a notice shown from outside: a copy told there is no copy of the view\'s, and nothing of it is said', () => {
    const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED });
    core.openLive(NOTICE, noticeMoment('newer', GROUND)!);
    expect(core.screen()).toEqual(viewOf('newer'));
    const was = composed(core).items;
    core.exported(true);
    expect(composed(core).items).toEqual(was);
    expect(says(core, SAYS.newer!)).toBe(true);
    expect(says(core, COPIED)).toBe(false);
  }, CASE_MS);

  it('the Delete done from an answered view: on the new profile a notice shown from outside says its own sentence', async () => {
    const { saves, core } = await pageOn(WINDOWS[0]!, 'damaged');
    expect(core.act(offersOf('damaged').exportCode)).toBe('screen');
    expect(says(core, NOTHING), 'what the test stands on: the view has answered').toBe(true);
    expect(core.act(offersOf('damaged').erase)).toBe('screen');
    for (const step of STEPS) expect(core.act(GO_ON[step]), step).toBe('screen');
    await saves.retry();
    expect(core.screen().id).toBe(TITLE);
    expect(unreadOf(saves.local()), 'the save holds no store it cannot read').toBeNull();
    core.openLive(NOTICE, noticeMoment('damaged', GROUND)!);
    expect(core.screen()).toEqual(viewOf('damaged'));
    expect(says(core, SAYS.damaged!), 'the file\'s own sentence').toBe(true);
    expect(says(core, NOTHING)).toBe(false);
  }, CASE_MS);
});
