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
// (3) THE SAME TWO WHERE THE CLAIM MOVES LATER (added with the cure, each red before it): the page that stands on
//     the view and loses the profile to another page says so as every page that reads only does; the page that
//     reads only and takes the profile over is then offered the export of what can be read; and a ride on hand
//     at the return to the saved profile is left as every such ride is, and the offer stands on the screen it is left for.
//
// The form of the cure is not held here: (1) asks for the notice and its Take over, on the view or in its
// place; (2) asks that one of the two export offers the notices know hands what can be read.
// The wide window alone. No number and no word of the game is typed here.
import '../ui/fit/limit-files';
import { describe, expect, it } from 'vitest';
import { BACK, PAUSE_SETTINGS, SETTINGS, createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { NOTICE_DEED } from '../../src/app/trouble';
import { GO_ON, STEPS } from '../../src/ui/binders/delete_save';
import { CHANGED_OFFERS, OFFERS, press as pressNotice } from '../../src/ui/binders/save_notices';
import type { Trouble } from '../../src/ui/binders/save_notices';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, quietField, SEED, windowOf } from './helpers';
import { faultyDoor, lastingStore } from './save/kit';
import { browser, openPage, rules, unanswered, until } from './save/web';

const WINDOW = 'wide';
/** The rules of a build one account version under this one: the store this build writes is a newer one to it. */
const OLDER = { ...rules, accountVersion: rules.accountVersion - 1 };
/** The gold a made wallet holds, the test's own. */
const MADE = 3;
/** The Title's RIDE, the ride's Pause and the screens of a ride, by their names. */
const RIDE = 'menu.title.ride';
const PAUSE = 'pause';
const HUD = 'hud';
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
    // Playing on is still a way on, once: the page then stands under the storage banner, and stays there.
    const [, play] = OFFERS.newer;
    expect(live(core)).toContain(play);
    expect(core.act(play!), 'the press is taken').toBe('screen');
    expect(live(core)).toContain(RETRY);
    expect(core.banner()).toBe('storage');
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

describe('the claim moves after the launch (exact rules l.129, H6; l.135, H9)', () => {
  for (const trouble of TROUBLES) {
    it(`${trouble}: a page that stands on the view and loses the profile to another page says the game is open in another tab, and Take over is live`, async () => {
      const store = lastingStore();
      const web = browser();
      const writer = await openPage(store.door(), web.tab());
      expect((await writer.saves.changeAccount((draft) => { draft.gold = MADE; })).saved).toBe(true);
      writer.tab.end();
      if (trouble === 'damaged') for (const [key, value] of [...store.kept]) store.kept.set(key, value.slice(0, Math.floor(value.length / 2)));
      const page = await openPage(store.door(), web.tab(), trouble === 'newer' ? OLDER : rules);
      expect(page.saves.status(), 'the page is alone with the store').toBe('saved');
      const core = createCore({ window: windowOf(WINDOW), seed: SEED, saves: page.saves, modules: quietField });
      expect(live(core), 'it stands on the view').toEqual(expect.arrayContaining([...OFFERS[trouble]]));
      expect(core.banner()).toBeNull();
      // The Delete is opened from the view, which is its way back, and stands when the profile goes.
      const [, , erase] = OFFERS[trouble];
      expect(core.act(erase!), 'the Delete opens').toBe('screen');
      expect(live(core)).toContain(GO_ON[STEPS[0]!]);
      const other = await openPage(store.door(), web.tab(), trouble === 'newer' ? OLDER : rules);
      await unanswered(web, other.saves.takeOver());
      await until(() => page.saves.status() === 'elsewhere', 'the page stands aside');
      expect(core.banner(), 'the notice of the other tab stands').toBe('other_tab');
      expect(live(core)).toContain(TAKE_OVER);
      expect(live(core), 'the Delete is gone').not.toContain(GO_ON[STEPS[0]!]);
      expect(core.act(BACK), 'and the screen that stands has no way back to it').toBe('none');
      expect(live(core)).toContain(TAKE_OVER);
      // H6: "can view the last saved menu and settings read-only": the Settings open from there, and stand.
      expect(core.act(SETTINGS), 'the gear opens the Settings').toBe('screen');
      expect(core.screen().id).toBe(SETTINGS);
    });
  }

  it('a page that reads only, launched beside a newer store: after its Take over one of the export offers hands what can be read', async () => {
    const { store, reader, core } = await beside('newer');
    const readable = await readableOf(store.kept);
    expect(readable, 'the older build reads a code of that store').not.toBeNull();
    expect(live(core)).toContain(TAKE_OVER);
    expect(core.act(TAKE_OVER), 'the press is taken').toBe('screen');
    await until(() => reader.saves.status() === 'saved', 'the page takes the profile over');
    expect(await reader.saves.retry(), 'the store is not this page\'s to write').toEqual({ saved: false, why: 'held' });
    expect(reader.saves.local()).toBe('newer');
    expect(await readableOf(store.kept), 'what can be read is as it was').toBe(readable);
    expect(handed(core), 'one of the export offers hands what can be read').toContain(readable);
  });

  it('RIDE pressed before the save has answered the return: the wait for the land stands as it stood, and the offer stands once the wait is left', async () => {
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
    door.failWrites = false;
    expect(core.act(RETRY), 'the press is taken').toBe('screen');
    expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(core.act(RETURN), 'the press is taken').toBe('screen');
    // The page asks its door for the land and waits: nothing takes a press but the way back.
    let asked = 0;
    core.onLandAsk = () => { asked++; };
    expect(core.act(RIDE)).not.toBe('none');
    expect(asked, 'the land is asked for').toBe(1);
    const waiting = core.screen();
    await until(() => page.saves.status() === 'saved', 'the page stands on the stored profile');
    await page.saves.retry();
    expect(page.saves.local()).toBe('newer');
    expect(core.screen(), 'the wait stands as it stood').toEqual(waiting);
    expect(core.act(BACK), 'the way back out of the wait').toBe('screen');
    expect(handed(core), 'one of the export offers hands what can be read').toContain(readable);
  });

  it('a ride on hand at the return to the saved profile that finds it written by a newer build: the ride is left, and one of the export offers hands what can be read', async () => {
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
    expect(core.act(RIDE), 'a page that cannot save rides in memory (H7)').not.toBe('none');
    while (core.screen().id !== HUD) core.step();
    for (let n = 0; n < core.data.stepHz; n++) core.step();
    expect(core.act(PAUSE)).toBe('input');
    core.step();
    expect(core.screen().id).toBe(PAUSE);
    door.failWrites = false;
    expect(core.act(RETRY), 'the press is taken').toBe('screen');
    expect(await page.saves.retry()).toEqual({ saved: false, why: 'moved' });
    expect(live(core)).toContain(RETURN);
    expect(core.act(RETURN), 'the press is taken').toBe('screen');
    await until(() => page.saves.status() === 'saved', 'the page stands on the stored profile');
    await page.saves.retry();
    // Until the ride is left nothing stands over it but what the player opens: the Settings, from its Pause.
    expect(core.act(PAUSE_SETTINGS), 'the Settings open over the paused ride').toBe('screen');
    expect(core.screen().id).toBe(SETTINGS);
    expect(core.state(), 'the ride is on hand still').not.toBeNull();
    core.step();
    expect(core.state(), 'the ride is left').toBeNull();
    expect(page.saves.local()).toBe('newer');
    expect(await readableOf(store.kept), 'what can be read is as it was').toBe(readable);
    expect(handed(core), 'one of the export offers hands what can be read').toContain(readable);
  }, RIDES_LOOP_MS);
});
