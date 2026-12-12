// THE ROAD OF A SAVE THIS BUILD CANNOT READ (the keeper's row O3100): what the view before the Title takes, and
// where each of its three offers leads.
//
// THE PLAN: game-plan/SCREENS-menus.md l.550: "A save this build cannot read (too new, or broken) opens a full
// view before the Title ... then three worded buttons: `EXPORT CODE` (`menu.save.export_code`; main, in focus),
// `PLAY WITHOUT SAVING` (second; `menu.save.play_unsaved`) (LR509), `DELETE SAVE` (`button.warn`, which opens the
// two-step Delete). Playing on puts the banner of rule BN on every menu". game-plan/GAME-PLAN-exact-rules.md
// l.135, H9: "Invalid or future-version local data is not auto-replaced: show recovery, if any; offer an export
// of what can be read, playing in memory, or an explicit reset, the export first and in focus; the reset does
// not wait for an export (LR409)". l.186, the row of Back: "Save cannot be read | Nothing; it opens before the
// Title | Does nothing; `EXPORT CODE`, `PLAY WITHOUT SAVING` and `DELETE SAVE` are the only ways on, and Back
// defaults to none of them (LR409)".
//
// That the view opens at all is floor reader 7's test (tests/app/unread-save-view.test.ts), whose two stores are
// made here the same way: a page of a build one version under the store's, and a store whose records are cut
// short. This file holds what follows a press on the view. No number and no word of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { BACK, SETTINGS, SETTINGS_TAB, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor, readSaveRules } from '../../src/app/save/index';
import type { LocalAccount, Saves } from '../../src/app/save/index';
import { RECOVERY_DEED, unreadOf } from '../../src/app/trouble';
import { CANCEL, GO_ON, STEPS, deleteMoment, screens as DELETE_SCREENS } from '../../src/ui/binders/delete_save';
import { GROUNDS, OFFERS, SAYS, TROUBLES, noticeMoment, press as pressNotice, screens as NOTICE_SCREENS } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { saveForm } from '../../src/ui/binders/g2/save-forms';
import { STORAGE, momentOf as titleMoment } from '../../src/ui/binders/title';
import { layoutMoments } from '../../src/ui/layouts';
import { PLAIN_MOMENT, SCOPE_KEYS, STATUS_SAYS } from '../../src/ui/save-status-row';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, composed, handLimit, windowOf } from './helpers';
import { shutDoor } from './stand-ins';

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The time one case may take, in ms: a short ride and two or three pages; a test's patience, not a number of the game. */
const CASE_MS = RIDES_LOOP_MS;
const TITLE = 'title';
const RIDE = 'menu.title.ride';
const HUD = 'hud';
const PAUSE = 'pause';
/** The view, by its binder's folder, and the ground it lies on: it stands before the Title. */
const NOTICE = NOTICE_SCREENS[0];
const GROUND = GROUNDS[0];
const DELETE = DELETE_SCREENS[0];
/** The two troubles of a save that cannot be read, and what the save says of each at launch (src/app/save/saves.ts, LocalAccount). */
const CASES: readonly { trouble: Trouble; local: LocalAccount }[] = [{ trouble: 'newer', local: 'newer' }, { trouble: 'damaged', local: 'invalid' }];
/** The offers of the view in the plan's order: the export, playing on, the delete. */
const offersOf = (trouble: Trouble): { exportCode: string; playOn: string; erase: string } => {
  const [exportCode, playOn, erase] = OFFERS[trouble];
  return { exportCode: exportCode!, playOn: playOn!, erase: erase! };
};

const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const says = (core: Core, key: string): boolean => composed(core).items.some((item) => item.kind === 'text' && item.text === words(key));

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
/** A save opened on a store: by a build one version under the store's (`newer`), or by this build. */
async function opened(map: Map<string, string>, trouble: Trouble): Promise<Saves> {
  const rules = readSaveRules();
  const saves = createSaves(trouble === 'newer' ? { door: memoryDoor(map), rules: { ...rules, accountVersion: rules.accountVersion - 1 } } : { door: memoryDoor(map) });
  await saves.open();
  return saves;
}
/** A page opened on a store it cannot read, with the store as it stood before the page read it. */
async function pageOn(window: string, trouble: Trouble): Promise<{ map: Map<string, string>; before: Map<string, string>; saves: Saves; core: Core }> {
  const map = await leftStore(window);
  if (trouble === 'damaged') for (const [key, value] of [...map]) map.set(key, value.slice(0, Math.floor(value.length / 2)));
  const before = new Map(map);
  const saves = await opened(map, trouble);
  return { map, before, saves, core: createCore({ window: windowOf(window), seed: SEED, saves }) };
}
const viewOf = (trouble: Trouble): { id: string; moment: string | null } => ({ id: NOTICE, moment: noticeMoment(trouble, GROUND) });

describe('the table between what the save says of the store and the view (src/app/trouble.ts)', () => {
  it('a store of a newer version and a store that does not read are each a trouble of the notices with a view on the Title\'s ground; every other launch is none', () => {
    const all: Record<LocalAccount, true> = { new: true, loaded: true, migrated: true, invalid: true, newer: true, unreachable: true };
    for (const { trouble, local } of CASES) {
      expect(unreadOf(local)).toBe(trouble);
      expect(TROUBLES).toContain(trouble);
      expect(noticeMoment(trouble, GROUND)).not.toBeNull();
    }
    for (const local of Object.keys(all) as LocalAccount[]) if (!CASES.some((c) => c.local === local)) expect(unreadOf(local), local).toBeNull();
  });
  it('the deeds the app answers on the view are the ones its offers ask, and its third offer opens the Delete', () => {
    for (const { trouble } of CASES) {
      const steps = OFFERS[trouble].map((control) => pressNotice({ trouble, ground: GROUND }, control));
      expect(steps).not.toContain(null);
      expect(steps.flatMap((s) => (s !== null && s.kind === 'deed' ? [s.deed.type] : [])).sort()).toEqual(Object.values(RECOVERY_DEED).sort());
      expect(steps.flatMap((s) => (s !== null && s.kind === 'open' ? [s.screen] : []))).toEqual([DELETE]);
    }
  });
});

describe('the view of a save this build cannot read takes its three offers and nothing else (exact rules l.186)', () => {
  for (const window of WINDOWS) {
    for (const { trouble } of CASES) {
      it(`${window}, ${trouble}: no banner stands on it; Back, the gear and RIDE do nothing`, async () => {
        const { before, map, saves, core } = await pageOn(window, trouble);
        expect(core.screen()).toEqual(viewOf(trouble));
        // The view says the trouble itself: the banner of rule BN comes with playing on (l.550).
        expect(core.banner()).toBeNull();
        for (const control of [BACK, SETTINGS, RIDE]) {
          expect(core.act(control), control).toBe('none');
          expect(core.screen(), control).toEqual(viewOf(trouble));
        }
        expect(core.state(), 'no ride is begun').toBeNull();
        await saves.retry();
        expect(map, 'the store is as it was').toEqual(before);
      }, CASE_MS);
    }
  }
});

describe('EXPORT CODE on the view hands what can be read of the store (H9)', () => {
  it('a save of a newer version: the code is the stored account\'s, the build that wrote it reads it, this page stays on the view and the store is as it was', async () => {
    const { before, map, saves, core } = await pageOn(WINDOWS[0]!, 'newer');
    const handed: string[] = [];
    core.onExport = (code) => { handed.push(code); };
    expect(saves.readableExport(), 'what the test stands on: the save holds a code of what it read').not.toBeNull();
    expect(core.act(offersOf('newer').exportCode)).toBe('screen');
    expect(handed).toEqual([saves.readableExport()]);
    // Not the account this page plays with in memory, which is a new one.
    expect(handed[0]).not.toBe(saves.exportCode());
    // The build that wrote the store takes the code back; this page's build refuses it as the store's own.
    expect(createSaves({ door: memoryDoor(new Map()) }).previewCode(handed[0]!)).toMatchObject({ ok: true });
    expect(saves.previewCode(handed[0]!)).toMatchObject({ ok: false, reason: 'newer' });
    expect(core.screen()).toEqual(viewOf('newer'));
    await saves.retry();
    expect(map, 'the store is as it was').toEqual(before);
  }, CASE_MS);

  // TURNED by the lead's ruling sb59 (2) of Dec 11, 2026, 8:00 AM MT (the keeper's row O3134: pick 2 of row O3100,
  // "the press does nothing", is cured): the press is answered in words on the view. What the view then says is
  // held by tests/app/unread-save-answer.test.ts; here, as before: no code is handed and the store is as it was.
  it('a damaged save of which nothing reads: no code is handed, and the press is answered on the view', async () => {
    const { before, map, saves, core } = await pageOn(WINDOWS[0]!, 'damaged');
    const handed: string[] = [];
    core.onExport = (code) => { handed.push(code); };
    expect(saves.readableExport(), 'what the test stands on: nothing of the cut records reads').toBeNull();
    expect(core.act(offersOf('damaged').exportCode)).toBe('screen');
    expect(handed).toEqual([]);
    expect(core.screen()).toEqual(viewOf('damaged'));
    await saves.retry();
    expect(map, 'the store is as it was').toEqual(before);
  }, CASE_MS);
});

describe('PLAY WITHOUT SAVING goes to the Title, the banner of rule BN on every menu, and writes nothing (l.550; H9)', () => {
  for (const window of WINDOWS) {
    for (const { trouble, local } of CASES) {
      it(`${window}, ${trouble}: the Title of a first launch under the storage banner; a ride begins in memory; the store is as it was and opens the view again`, async () => {
        const { before, map, saves, core } = await pageOn(window, trouble);
        expect(core.act(offersOf(trouble).playOn)).toBe('screen');
        // The Title of a profile that never rode (the page plays a new account in memory), under the banner.
        expect(core.screen()).toEqual({ id: TITLE, moment: titleMoment({ fresh: true, run: false, trouble: STORAGE }) });
        expect(core.banner()).toBe(STORAGE);
        expect(says(core, SAYS[STORAGE]!), `the Title says "${words(SAYS[STORAGE]!)}"`).toBe(true);
        expect(live(core)).toEqual(expect.arrayContaining([...OFFERS[STORAGE], RIDE]));
        // The Title has no way back to the view.
        expect(core.act(BACK)).toBe('none');
        expect(core.screen().id).toBe(TITLE);
        // The Settings' Save group says it too, where this window holds the form composed for the trouble.
        // THE SEAM OF THE JOIN (the app's builder, Dec 11, 2026, 12:14 PM MT; the lead's sa62 (b) and sa99 (3)): a
        // profile that never rode keeps no ride, and the Save group shows the form composed for that way of the
        // save, named by the helper's call (src/ui/binders/g2/save-forms.ts), not the form of a ride kept.
        const held = layoutMoments(core.layout().family).filter((m) => m.startsWith(`${SETTINGS}/`)).map((m) => m.slice(SETTINGS.length + 1));
        const form = saveForm({ kept: false, trouble: STORAGE, copied: false }, held);
        expect(form, 'the window holds the Save group composed for the storage trouble with no ride kept').not.toBeNull();
        expect(core.act(SETTINGS)).toBe('screen');
        expect(core.act(`menu.settings.${PLAIN_MOMENT}`), 'the Save group\'s tab').toBe('screen');
        expect(SETTINGS_TAB.test(`menu.settings.${PLAIN_MOMENT}`)).toBe(true);
        expect(core.screen()).toEqual({ id: SETTINGS, moment: form });
        expect(says(core, STATUS_SAYS[STORAGE])).toBe(true);
        for (const key of SCOPE_KEYS) expect(says(core, key), `the group does not say "${words(key)}"`).toBe(false);
        expect(core.act(BACK)).toBe('screen');
        // A ride begins and is played in memory; on its Pause the banner stands again.
        expect(core.act(RIDE)).toBe('screen');
        for (let n = 0; core.screen().id !== HUD && n < handLimit(); n++) core.step();
        expect(core.screen().id).toBe(HUD);
        expect(core.banner(), 'none over live play').toBeNull();
        core.step();
        core.act(PAUSE);
        core.step();
        expect(core.screen().id).toBe(PAUSE);
        expect(core.banner()).toBe(STORAGE);
        await saves.retry();
        // "Invalid or future-version local data is not auto-replaced" (H9).
        expect(map, 'the store is as it was').toEqual(before);
        const again = await opened(map, trouble);
        expect(again.local()).toBe(local);
        expect(createCore({ window: windowOf(window), seed: SEED, saves: again }).screen()).toEqual(viewOf(trouble));
      }, CASE_MS);
    }
  }
});

describe('DELETE SAVE opens the two-step Delete, whose way back is the view; the delete does not wait for an export (l.550; H9)', () => {
  for (const window of WINDOWS) {
    for (const { trouble } of CASES) {
      it(`${window}, ${trouble}: step one, Cancel to the view; step one, step two, DELETE: the Title of a new profile that saves, and the next launch reads the store`, async () => {
        const { before, map, saves, core } = await pageOn(window, trouble);
        const [first, second] = STEPS;
        const handed: string[] = [];
        core.onExport = (code) => { handed.push(code); };
        expect(core.act(offersOf(trouble).erase)).toBe('screen');
        expect(core.screen()).toEqual({ id: DELETE, moment: deleteMoment(first) });
        // The view is not played on yet: no banner on the prompt opened from it.
        expect(core.banner()).toBeNull();
        expect(core.act(CANCEL)).toBe('screen');
        expect(core.screen()).toEqual(viewOf(trouble));
        expect(core.act(offersOf(trouble).erase)).toBe('screen');
        expect(core.act(GO_ON[first])).toBe('screen');
        expect(core.screen()).toEqual({ id: DELETE, moment: deleteMoment(second) });
        expect(core.act(CANCEL)).toBe('screen');
        expect(core.screen()).toEqual({ id: DELETE, moment: deleteMoment(first) });
        await saves.retry();
        expect(map, 'nothing is deleted before the second step\'s press').toEqual(before);
        expect(core.act(GO_ON[first])).toBe('screen');
        expect(core.act(GO_ON[second])).toBe('screen');
        // The Title of a new profile, with no banner: the page saves again.
        expect(core.screen()).toEqual({ id: TITLE, moment: titleMoment({ fresh: true, run: false }) });
        expect(core.banner()).toBeNull();
        expect(core.act(BACK)).toBe('none');
        await saves.retry();
        expect(unreadOf(saves.local()), 'the save holds no store it cannot read').toBeNull();
        expect(saves.status()).toBe('saved');
        expect(handed, 'no export was asked for or made').toEqual([]);
        // The next launch reads the store, by the same build, and stands on the Title.
        const again = await opened(map, trouble);
        expect(unreadOf(again.local())).toBeNull();
        expect(createCore({ window: windowOf(window), seed: SEED, saves: again }).screen().id).toBe(TITLE);
      }, CASE_MS);
    }
  }
});

describe('a window that changes under the view keeps the view', () => {
  for (const { trouble } of CASES) {
    it(`${trouble}: from each window to the next, the view of the trouble stands with its three offers`, async () => {
      const { core } = await pageOn(WINDOWS[0]!, trouble);
      for (const window of [...WINDOWS.slice(1), WINDOWS[0]!]) {
        core.setWindow(windowOf(window));
        expect(core.screen(), window).toEqual(viewOf(trouble));
        expect(live(core), window).toEqual(expect.arrayContaining([...OFFERS[trouble]]));
      }
    }, CASE_MS);
  }
});

describe('on a page whose store reads, a notice shown from outside is a screen as every other (Core.openLive)', () => {
  const MAIN = 'main_menu';
  for (const { trouble } of CASES) {
    it(`${trouble}: its way back is Main, as of every screen opened so, and its offers take no press`, async () => {
      const saves = createSaves({ door: memoryDoor(new Map()) });
      await saves.open();
      expect(unreadOf(saves.local()), 'what the test stands on: the store reads').toBeNull();
      const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves });
      core.openLive(NOTICE, noticeMoment(trouble, GROUND)!);
      expect(core.screen()).toEqual(viewOf(trouble));
      for (const offer of OFFERS[trouble]) expect(core.act(offer), offer).toBe('none');
      expect(core.screen()).toEqual(viewOf(trouble));
      expect(core.act(BACK)).toBe('screen');
      expect(core.screen().id).toBe(MAIN);
    }, CASE_MS);
  }
  it('on a page that cannot save, the storage banner stands on a notice shown so, as on every menu', async () => {
    const saves = createSaves({ door: shutDoor(new Map()).door });
    await saves.open();
    expect(saves.status()).toBe('cannotSave');
    expect(unreadOf(saves.local()), 'what the test stands on: no store was read, and none is one the build cannot read').toBeNull();
    const core = createCore({ window: windowOf(WINDOWS[0]!), seed: SEED, saves });
    core.openLive(NOTICE, noticeMoment(CASES[0]!.trouble, GROUND)!);
    expect(core.screen()).toEqual(viewOf(CASES[0]!.trouble));
    expect(core.banner()).toBe(STORAGE);
  }, CASE_MS);
});
