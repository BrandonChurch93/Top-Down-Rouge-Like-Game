// A SAVE THIS BUILD CANNOT READ, WHERE THE PAGE IS NOT ALONE WITH IT AT LAUNCH (the keeper's row O3130, under
// O3100): the two roads the scaffold builder named NOT MEASURED when the view before the Title was built.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.129, H6: "Other tabs show `Dusk Knight is open in another
// tab` and can view the last saved menu and settings read-only; starting, resuming, buying, importing,
// exporting new progress or deleting is disabled there." l.135, H9: "Invalid or future-version local data is
// not auto-replaced: show recovery, if any; offer an export of what can be read, playing in memory, or an
// explicit reset, the export first and in focus". game-plan/SCREENS-menus.md l.550: "A save this build cannot
// read (too new, or broken) opens a full view before the Title".
//
// (1) A PAGE THAT READS ONLY, LAUNCHED ON SUCH A STORE (another page writes the profile). It stands on the view,
//     which says nothing of the other tab and offers no Take over: H6's notice comes only after PLAY WITHOUT
//     SAVING. RED here. What holds already, and is held here green: nothing the view or the Delete it opens
//     takes on such a page changes the store, and the page that writes saves on.
// (2) A STORE THAT TURNS UNREAD WHILE THE PAGE IS OPEN: a Take over, or the return to the saved profile, reads
//     the store again and finds it written by a newer build. The page then stands under the storage banner,
//     whose Export code hands the account the page holds in memory; the save holds a code of what can be read
//     (src/app/save/saves.ts, `readableExport`) and nothing on the page hands it. RED here.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. (1) A second tab opens on a full view of a save that cannot be
// read, with a DELETE SAVE that walks two steps to a button that takes no press, and no word that the game is
// open in another tab. (2) After Take over the tab says "Progress cannot be saved"; Retry save never saves; the
// code it copies is an empty profile's, while the progress the store holds is copied by nothing until the page
// is opened again.
//
// The form of the cure is not held here: (1) asks for the notice and its Take over, on the view or in its
// place; (2) asks that one of the two export offers the notices know hands what can be read.
// The wide window alone. No number and no word of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { NOTICE_DEED } from '../../src/app/trouble';
import { GO_ON, STEPS } from '../../src/ui/binders/delete_save';
import { CHANGED_OFFERS, OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { composed, quietField, SEED, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, rules, until } from './save/web';

const WINDOW = 'wide';
/** The rules of a build one account version under this one: the store this build writes is a newer one to it. */
const OLDER = { ...rules, accountVersion: rules.accountVersion - 1 };
/** The gold a made wallet holds, the test's own. */
const MADE = 3;
/** A banner's offer, by the deed the notices' own reducer answers it with on the Title. */
const offerOf = (trouble: 'storage' | 'other_tab', deed: string, changed = false): string => (changed ? CHANGED_OFFERS : OFFERS[trouble]).filter((id) => {
  const step = pressNotice({ trouble, ground: 'title', changed }, id);
  return step !== null && step.kind === 'deed' && step.deed.type === deed;
})[0]!;
const RETRY = offerOf('storage', NOTICE_DEED.retry);
const TAKE_OVER = offerOf('other_tab', NOTICE_DEED.takeOver);
const RETURN = offerOf('storage', NOTICE_DEED.loadSaved, true);
/** The two export offers the notices know: the view's own, and the storage banner's. */
const EXPORTS = [OFFERS.newer[0]!, offerOf('storage', NOTICE_DEED.exportCode)];
/** The two troubles of a save that cannot be read. */
const TROUBLES: readonly Trouble[] = ['newer', 'damaged'];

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

/** A store a page of this build writes and holds, and a second page opened beside it that cannot read it. */
async function beside(trouble: Trouble) {
  const store = lastingStore();
  const web = browser();
  const writer = await openPage(store.door(), web.tab());
  expect((await writer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
  if (trouble === 'damaged') for (const [key, value] of [...store.kept]) store.kept.set(key, value.slice(0, Math.floor(value.length / 2)));
  const before = new Map(store.kept);
  const reader = await openPage(store.door(), web.tab(), trouble === 'newer' ? OLDER : rules);
  expect(reader.saves.status(), 'the second page reads only').toBe('elsewhere');
  expect(reader.saves.local(), 'and cannot read the store').toBe(trouble === 'newer' ? 'newer' : 'invalid');
  const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: reader.saves, modules: quietField });
  return { store, before, writer, reader, core };
}

describe('a page that reads only, launched on a save it cannot read (exact rules l.129, H6; l.135, H9)', () => {
  for (const trouble of TROUBLES) {
    it(`${trouble}: it says the game is open in another tab, and Take over is live`, async () => {
      const { core } = await beside(trouble);
      expect(core.banner(), 'the notice of the other tab stands').toBe('other_tab');
      expect(live(core)).toContain(TAKE_OVER);
    });

    it(`${trouble}: nothing the view and the Delete it opens take changes the store, and the page that writes saves on`, async () => {
      const { store, before, writer, reader, core } = await beside(trouble);
      const [, , erase] = OFFERS[trouble];
      // The export, then the Delete walked to its last step: each press as the page takes it or does not.
      handed(core);
      core.act(erase!);
      for (const step of STEPS) core.act(GO_ON[step]);
      await reader.saves.retry();
      expect(same(store.kept, before), 'the store is as it was').toBe(true);
      expect(reader.saves.status()).toBe('elsewhere');
      expect(writer.saves.status(), 'the page that writes still does').toBe('saved');
    });
  }
});

describe('a store that turns unread while the page is open: the export of what can be read is offered (exact rules l.135, H9)', () => {
  it('a Take over that finds the profile written by a newer build', async () => {
    const store = lastingStore();
    const web = browser();
    const page = await openPage(store.door(), web.tab(), OLDER);
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: page.saves, modules: quietField });
    expect(page.saves.local(), 'a first launch').toBe('new');
    const newer = await openPage(store.door(), web.tab());
    await newer.saves.takeOver();
    expect((await newer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
    await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
    const readable = await readableOf(store.kept);
    expect(readable, 'the older build reads a code of that store').not.toBeNull();
    expect(live(core)).toContain(TAKE_OVER);
    expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
    await until(() => page.saves.status() === 'saved', 'the page takes the profile over');
    expect(await page.saves.retry(), 'the store is not this page\'s to write').toEqual({ saved: false, why: 'held' });
    expect(page.saves.local()).toBe('newer');
    expect(page.saves.readableExport(), 'what can be read is as it was').toBe(readable);
    expect(await readableOf(store.kept), 'in the store too').toBe(readable);
    expect(handed(core), 'one of the export offers hands what can be read').toContain(readable);
  });

  it('the return to the saved profile that finds it written by a newer build', async () => {
    const store = lastingStore();
    const web = browser();
    const door = faultyDoor(store.door());
    door.failWrites = true;
    const page = await openPage(door, web.tab(), OLDER);
    expect(page.saves.status()).toBe('cannotSave');
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: page.saves, modules: quietField });
    const newer = await openPage(store.door(), web.tab());
    expect((await newer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
    newer.tab.end();
    const readable = await readableOf(store.kept);
    expect(readable, 'the older build reads a code of that store').not.toBeNull();
    door.failWrites = false;
    expect(core.act(RETRY), 'the press is taken').toBe('screen');
    expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(live(core)).toContain(RETURN);
    expect(core.act(RETURN), 'the press is taken').toBe('screen');
    await until(() => page.saves.status() === 'saved', 'the page stands on the stored profile');
    expect(await page.saves.retry(), 'the store is not this page\'s to write').toEqual({ saved: false, why: 'held' });
    expect(page.saves.local()).toBe('newer');
    expect(page.saves.readableExport(), 'what can be read is as it was').toBe(readable);
    expect(await readableOf(store.kept), 'in the store too').toBe(readable);
    expect(handed(core), 'one of the export offers hands what can be read').toContain(readable);
  });
});
