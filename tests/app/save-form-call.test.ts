// THE SETTINGS' SAVE GROUP SHOWS THE FORM COMPOSED FOR EVERY WAY THE SAVE STANDS (the keeper's rows O2799, what
// is left of it, and O2812; the app's builder's word of Dec 10, 2026, 5:36 PM MT: "The line that opens a form is
// in the save places of core.ts (settingsMoment, exported) ... you lay the call over it, with its test").
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. With no ride saved the Save group says nothing of it. Under the
// banner of a storage that refuses he presses Export, the code is copied, and nothing says so. Where the line
// "Save code copied." does come, the line of no ride goes and the buttons step up under his finger.
//
// THE PLAN. game-plan/SCREENS-menus.md l.544: "`No saved run.` in Settings only"; game-plan/GAME-PLAN-settings.md
// l.67 (the Save status under a trouble) and l.68 (Export "Generates and copies the portable account code").
// The second screens' helper composed the forms that hold two of them at once and names the form of each way
// (src/ui/binders/g2/save-forms.ts, `saveForm`); the call is the core's.
//
// THE WAYS, each in every window of the showcase at every Text size, on a page that saves: a ride kept or none;
// no trouble, the storage refusing, another page writing. ASKED of each:
// - the form shown is the one the helper's call names for the way (where it names the plain group, the plain
//   group as the core lays it); the line of no ride is said once where none is kept and not at all where one
//   is; the trouble's word is said;
// - the banner's offer takes its press in the form (Retry save while the storage refuses; Take over, after which
//   the form is the one of a page that saves);
// - Export takes a press exactly where the helper's `tipStands` says a tip is laid; the code copied, the form is
//   the call's for the way with the code copied, and it TAKES NO LINE AWAY AND ADDS ONE: the words shown are the
//   words before with "Save code copied." once more; the controls and which of them take a press are as before;
// - THE TIP LEAVES BY THE CORE'S DOOR (`Core.tipLeaves`, the keeper's row O2852; LR508 l.23 (h): "a tip never
//   lies on a control other than the one it speaks of"): the carried file of the form with the tip holds it
//   outside every window that moves (the page's word `tipOverPage`), the door puts the form away and the group
//   stands as before the press, and asked again it answers no. Where no tip stands the door answers no.
// NOT ASKED HERE, and NOT MEASURED by this file: that the page asks the door when a list is moved (src/app/game.ts
// `standAt`, READ; tests/app/reason-tip-list-page-check.mjs asks it of the built page for Import's tip alone). A
// page that reads only and holds progress the store lacks keeps the plain group (the scaffold builder's row
// O2531; tests/app/settings-save-moments.test.ts, its last describe). A page with no save at all.
// No name of a moment and no number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore, SETTINGS, SETTINGS_TAB } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { tipOverPage } from '../../src/app/paused-reason';
import type { Saves } from '../../src/app/save/index';
import { NOTICE_DEED } from '../../src/app/trouble';
import { PLAIN, saveForm, tipStands } from '../../src/ui/binders/g2/save-forms';
import type { SaveStands } from '../../src/ui/binders/g2/save-forms';
import { BANNERS } from '../../src/ui/binders/g2/trouble';
import type { Banner } from '../../src/ui/binders/g2/trouble';
import { OFFERS, SAYS, press as pressNotice } from '../../src/ui/binders/save_notices';
import { RIDE } from '../../src/ui/binders/title';
import { pctOf } from '../../src/ui/chest-extras';
import { layoutMoments } from '../../src/ui/layouts';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, layoutFile, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, until, within } from './save/web';

/** The limit of a test of this file: it reads carried files and rides the app's steps to Pause and to Main. */
const TEST_MS = RIDES_LOOP_MS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCALES = textScales();
const TEXT_SIZE = 'text_size_pct';
const NO_RUN = words('menu.settings.no_saved_run');
const COPIED = words('menu.save.export_done');
const EXPORT = 'menu.settings.export';
const GEAR = 'settings';
const LEAVE = 'run.pause.leave', SAVE_AND_LEAVE = 'run.pause.leave_save_btn';
/** The made wallet of a change the storage refuses, the test's own (tests/app/save/tabs.test.ts has the same). */
const BEYOND = 2;
/** The offer of a trouble's banner that asks a deed of the save, as the notices' own reducer answers it on the Settings. */
function offerOf(trouble: Banner, deed: string): string {
  const found = OFFERS[trouble].filter((id) => {
    const step = pressNotice({ trouble, ground: 'settings' }, id);
    return step !== null && step.kind === 'deed' && step.deed.type === deed;
  });
  expect(found, `${trouble}: one offer asks ${deed}`).toHaveLength(1);
  return found[0]!;
}
/** What each trouble's banner offers against it. */
const AGAINST: Readonly<Record<Banner, string>> = { storage: offerOf('storage', NOTICE_DEED.retry), other_tab: offerOf('other_tab', NOTICE_DEED.takeOver) };

type Door = ReturnType<typeof faultyDoor>;
interface At { core: Core; saves: Saves; door: Door; store: ReturnType<typeof lastingStore>; web: ReturnType<typeof browser> }
/** A way the save stands before any press of Export. */
interface Way { kept: boolean; trouble?: Banner }
const WAYS: Way[] = [false, true].flatMap((kept) => [undefined, ...BANNERS].map((trouble) => ({ kept, ...(trouble === undefined ? {} : { trouble }) })));
const told = (way: Way): string => `${way.kept ? 'a ride kept' : 'no ride kept'}, ${way.trouble ?? 'no trouble'}`;
const stands = (way: Way, copied: boolean): SaveStands => ({ ...way, copied });

/** Everything asked of the store so far has been answered (tests/app/trouble.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** The troubles, each brought on a page that saves. */
const BRING: Readonly<Record<Banner, (at: At) => Promise<void>>> = {
  storage: async (at) => {
    at.door.failWrites = true;
    expect((await at.saves.changeAccount((draft) => { draft.gold = BEYOND; })).saved).toBe(false);
    expect(at.saves.status()).toBe('cannotSave');
  },
  other_tab: async (at) => {
    const b = await openPage(at.store.door(), at.web.tab());
    expect((await within(b.saves.takeOver())).status).toBe('saved');
    expect(at.saves.status()).toBe('elsewhere');
  },
};
/** A page that saves, at a Text size, brought to a way: the ride begun, paused, saved and left where one is kept; then the trouble. */
async function page(window: string, size: number, way: Way): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const door = faultyDoor(store.door());
  const a = await openPage(door, web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
  core.store.setSetting(TEXT_SIZE, size);
  await settled(a.saves);
  expect(a.saves.status()).toBe('saved');
  if (way.kept) {
    expect(core.act(RIDE)).toBe('screen');
    core.step();
    core.act('pause');
    core.step();
    await settled(a.saves);
    core.act(LEAVE);
    core.step();
    expect(core.act(SAVE_AND_LEAVE), 'Save and leave takes the press').not.toBe('none');
    await settled(a.saves);
    core.step();
    expect(core.state(), 'the ride is left').toBeNull();
  }
  expect(a.saves.hasRun()).toBe(way.kept);
  const at = { core, saves: a.saves, door, store, web };
  if (way.trouble !== undefined) await BRING[way.trouble](at);
  return at;
}
/** The Settings with the Save group open, reached from the gear of the screen that stands. */
function openSave(core: Core): void {
  expect(core.act(GEAR)).toBe('screen');
  expect(core.screen().id).toBe(SETTINGS);
  for (const tab of composed(core).controls.map((c) => c.id).filter((id) => SETTINGS_TAB.test(id))) {
    if (composed(core).controls.some((c) => c.id === EXPORT)) break;
    core.act(tab);
  }
  expect(composed(core).controls.some((c) => c.id === EXPORT), 'the group that holds Export').toBe(true);
}
const texts = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' ? [item.text] : [])).sort();
const times = (all: readonly string[], one: string): number => all.filter((text) => text === one).length;
const shown = (core: Core): string[] => composed(core).controls.map((c) => c.id);
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** What a list of words holds that another does not, each as often as it holds it more. */
function beyond(all: readonly string[], than: readonly string[]): string[] {
  const left = [...than];
  return all.filter((text) => {
    const at = left.indexOf(text);
    if (at < 0) return true;
    left.splice(at, 1);
    return false;
  });
}
/** The moments of the Settings this window's family carries. */
const held = (core: Core): string[] => layoutMoments(core.layout().family).filter((m) => m.startsWith(`${SETTINGS}/`)).map((m) => m.slice(SETTINGS.length + 1));

describe("the Settings' Save group shows the form composed for every way the save stands (SCREENS-menus.md l.544; GAME-PLAN-settings.md l.67, l.68; the keeper's rows O2799 and O2812)", () => {
  for (const window of WINDOWS) for (const scale of SCALES) for (const way of WAYS) {
    const size = pctOf(scale);
    it(`${window}, Text ${size}: ${told(way)}: the form the call names, the banner's offer at work, Export's line beside every line that stood, and the tip put away by the door`, async () => {
      const at = await page(window, size, way);
      const core = at.core;
      openSave(core);
      const family = core.layout().family;
      const named = saveForm(stands(way, false), held(core));
      expect(named, 'the family carries a form for the way').not.toBeNull();
      if (named !== PLAIN) expect(core.screen().moment).toBe(named);
      expect(times(texts(core), NO_RUN), `"${NO_RUN}"`).toBe(way.kept ? 0 : 1);
      if (way.trouble !== undefined) expect(texts(core)).toContain(words(SAYS[way.trouble]!));
      // The banner's offer takes its press in the form.
      if (way.trouble === 'storage') {
        const form = core.screen();
        expect(live(core)).toContain(AGAINST.storage);
        expect(core.act(AGAINST.storage), 'Retry save is taken while the storage refuses').toBe('screen');
        await settled(at.saves);
        expect(at.saves.status()).toBe('cannotSave');
        expect(core.screen(), 'the form stays').toEqual(form);
      }
      const before = { screen: core.screen(), texts: texts(core), shown: shown(core), live: live(core) };
      const tip = tipStands(stands(way, true));
      expect(before.live.includes(EXPORT), 'Export takes a press where a tip is laid for it, and nowhere else').toBe(tip);
      if (!tip) {
        expect(core.act(EXPORT)).toBe('none');
        expect(core.tipLeaves(), 'no tip stands').toBe(false);
        expect(core.screen()).toEqual(before.screen);
        if (way.trouble === 'other_tab') {
          expect(before.live).toContain(AGAINST.other_tab);
          expect(core.act(AGAINST.other_tab), 'Take over is taken').toBe('screen');
          await until(() => at.saves.status() === 'saved', 'the Take over answered');
          const after = saveForm(stands({ kept: way.kept }, false), held(core));
          if (after !== PLAIN) expect(core.screen().moment, 'the form of a page that saves').toBe(after);
          expect(times(texts(core), NO_RUN)).toBe(way.kept ? 0 : 1);
          expect(live(core)).toContain(EXPORT);
        }
        return;
      }
      expect(core.act(EXPORT)).toBe('screen');
      core.exported(true);
      const copied = saveForm(stands(way, true), held(core));
      expect(copied, 'the family carries a form for the way with the code copied').not.toBeNull();
      expect(core.screen().moment).toBe(copied);
      console.log(`save-form-call: ${window}, Text ${size}: ${told(way)}: ${before.screen.moment} -> ${core.screen().moment}`);
      expect(beyond(before.texts, texts(core)), 'no line is taken away').toEqual([]);
      expect(beyond(texts(core), before.texts), 'one line is added').toEqual([COPIED]);
      expect(shown(core), 'the controls').toEqual(before.shown);
      expect(live(core), 'the controls that take a press').toEqual(before.live);
      if (way.trouble === 'storage') {
        expect(core.act(AGAINST.storage), 'Retry save is taken under the tip').toBe('screen');
        await settled(at.saves);
        expect(core.screen().moment, 'the tip stays while the save stands as it stood').toBe(copied);
      }
      // The tip leaves by the core's door.
      expect(tipOverPage(layoutFile(SETTINGS, copied!, family, scale).elements), 'the tip lies outside every window that moves').toBe(true);
      expect(tipOverPage(layoutFile(SETTINGS, before.screen.moment!, family, scale).elements), 'the form before holds none').toBe(false);
      expect(core.tipLeaves(), 'the door answers that a form was put away').toBe(true);
      expect(core.screen()).toEqual(before.screen);
      expect(texts(core)).toEqual(before.texts);
      expect(core.tipLeaves(), 'asked again').toBe(false);
      expect(core.screen()).toEqual(before.screen);
    }, TEST_MS);
  }
});
